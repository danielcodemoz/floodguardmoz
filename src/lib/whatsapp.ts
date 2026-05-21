const DEFAULT_API_VERSION = "v21.0";

export type WhatsAppSendResult =
  | { ok: true; messageId: string }
  | { ok: false; error: string; configured: boolean };

export function isWhatsAppConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

function apiBase(): string {
  const version = process.env.WHATSAPP_API_VERSION ?? DEFAULT_API_VERSION;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  return `https://graph.facebook.com/${version}/${phoneId}`;
}

/** Meta Cloud API — send a plain-text template-free message (24h session window). */
export async function sendWhatsAppText(to: string, body: string): Promise<WhatsAppSendResult> {
  if (!isWhatsAppConfigured()) {
    return { ok: false, error: "WhatsApp Cloud API is not configured", configured: false };
  }

  const normalized = to.replace(/\D/g, "");
  if (!normalized) {
    return { ok: false, error: "Invalid recipient phone number", configured: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(`${apiBase()}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalized,
        type: "text",
        text: { preview_url: false, body: body.slice(0, 4096) },
      }),
      signal: controller.signal,
    });

    const json = (await res.json()) as {
      messages?: Array<{ id: string }>;
      error?: { message?: string };
    };

    if (!res.ok) {
      return {
        ok: false,
        error: json.error?.message ?? `WhatsApp API ${res.status}`,
        configured: true,
      };
    }

    const messageId = json.messages?.[0]?.id ?? "unknown";
    return { ok: true, messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "WhatsApp send failed",
      configured: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Webhook verification handshake (GET). */
export function verifyWhatsAppWebhook(
  mode: string | null,
  token: string | null,
  challenge: string | null,
): { verified: boolean; challenge?: string } {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!verifyToken || mode !== "subscribe" || token !== verifyToken) {
    return { verified: false };
  }
  return { verified: true, challenge: challenge ?? undefined };
}

/** Format an emergency bulletin for WhatsApp. */
export function formatAlertForWhatsApp(
  title: string,
  body: string,
  severity: string,
  appName = "FloodGuard Mozambique",
): string {
  return `🚨 *${appName}*\n*${title}*\n\n${body}\n\n_Severity: ${severity}_`;
}
