import { NextResponse } from "next/server";
import { formatBrandTitle } from "@/lib/brand-display";
import { getBrandSettings } from "@/lib/brand-settings";
import { formatAlertForWhatsApp, isWhatsAppConfigured, sendWhatsAppText } from "@/lib/whatsapp";

export async function GET() {
  return NextResponse.json({
    configured: isWhatsAppConfigured(),
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID ? "set" : "missing",
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      to: string;
      message?: string;
      title?: string;
      severity?: string;
    };

    if (!body.to) {
      return NextResponse.json({ error: "Missing recipient (to)" }, { status: 400 });
    }

    const brand = await getBrandSettings();
    const appName = formatBrandTitle(brand);
    const text =
      body.message?.trim() ||
      (body.title
        ? formatAlertForWhatsApp(
            body.title,
            (body as { body?: string }).body ?? "",
            body.severity ?? "info",
            appName,
          )
        : "");

    if (!text.trim()) {
      return NextResponse.json({ error: "Missing message body" }, { status: 400 });
    }

    const result = await sendWhatsAppText(body.to, text);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, configured: result.configured },
        { status: result.configured ? 502 : 503 },
      );
    }

    return NextResponse.json({ ok: true, messageId: result.messageId });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Send failed" }, { status: 500 });
  }
}
