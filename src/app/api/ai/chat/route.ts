import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      locale?: string;
      messages?: { role: "user" | "assistant" | "system"; content: string }[];
    };

    const locale = body.locale === "pt" || body.locale === "ch" ? body.locale : "en";
    const { streamAssistantResponse } = await import("@/lib/ai/stream");

    const stream = await streamAssistantResponse({
      locale,
      messages: body.messages ?? [],
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
