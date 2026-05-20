import Groq from "groq-sdk";
import type { Locale } from "@/lib/i18n";
import { tryContextualReply } from "@/lib/ai/contextual-reply";
import { cannedAssistantReply } from "@/lib/ai/fallback";

const FORMAT_RULES = `
Respond using EXACTLY these three English headings in this order (keep the colons), even if you write Portuguese or Changana under each heading:
SUMMARY:
WHAT TO DO NOW:
WHEN TO SEEK HELP:

WHAT TO DO NOW must use bullet lines starting with "- ".
No markdown stars, no hashtags, no tables.
Keep every line short and practical for families.`;

export async function streamAssistantResponse(params: {
  locale: Locale;
  messages: { role: "user" | "assistant" | "system"; content: string }[];
}) {
  const lastUser = [...params.messages].reverse().find((m) => m.role === "user");
  const contextual = lastUser ? await tryContextualReply(params.locale, lastUser.content) : null;

  if (contextual) {
    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(contextual));
        controller.close();
      },
    });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    const text = cannedAssistantReply(params.locale, lastUser?.content ?? "");
    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(text));
        controller.close();
      },
    });
  }

  const groq = new Groq({ apiKey });

  const localeLine =
    params.locale === "pt"
      ? "Write in clear European/African Portuguese suitable for families."
      : params.locale === "ch"
        ? "Respond in concise Changana/Tsonga-inspired phrasing people can read quickly."
        : "Write in simple English for households (no jargon).";

  const system = `You are FloodGuard Mozambique — a calm, practical emergency tutor.
${localeLine}
${FORMAT_RULES}
Answer direct questions with specific place names when the user names a city (Maputo, Beira, etc.).
For shelters, mention the Shelters page and tell users to confirm with local authorities.
If you are unsure about an exact location, say what to do generically and urge checking local radio/authorities.
When you mention a specific hospital or shelter with known coordinates, append on its own line after the three sections:
MAP_LINKS:[{"name":"Place name","lat":-25.97,"lng":32.58}]
Use real Mozambique coordinates when you know them.`;

  const completionStream = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "system", content: system }, ...params.messages],
    temperature: 0.25,
    max_tokens: 512,
    stream: true,
  });

  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of completionStream) {
          const token = chunk.choices[0]?.delta?.content ?? "";
          if (token) controller.enqueue(encoder.encode(token));
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
