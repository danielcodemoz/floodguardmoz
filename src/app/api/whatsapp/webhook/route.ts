import { NextResponse } from "next/server";
import { verifyWhatsAppWebhook } from "@/lib/whatsapp";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const result = verifyWhatsAppWebhook(mode, token, challenge);
  if (!result.verified || !result.challenge) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  return new NextResponse(result.challenge, { status: 200 });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            messages?: Array<{ from?: string; text?: { body?: string } }>;
          };
        }>;
      }>;
    };

    const messages =
      body.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];

    for (const msg of messages) {
      if (msg.text?.body) {
        console.info("[WhatsApp inbound]", msg.from, msg.text.body.slice(0, 120));
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: true });
  }
}
