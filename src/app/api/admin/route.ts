import { NextResponse } from "next/server";
import { formatBrandTitle } from "@/lib/brand-display";
import { getBrandSettings } from "@/lib/brand-settings";
import { prisma } from "@/lib/prisma";
import { formatAlertForWhatsApp, isWhatsAppConfigured, sendWhatsAppText } from "@/lib/whatsapp";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      title: string;
      body: string;
      severity?: string;
      type?: string;
      province?: string;
      whatsappTo?: string;
    };

    const alert = await prisma.alert.create({
      data: {
        title: body.title,
        body: body.body,
        severity: body.severity ?? "info",
        type: body.type ?? "broadcast",
        province: body.province,
      },
    });

    let whatsapp: { sent: boolean; messageId?: string; error?: string } | undefined;
    if (body.whatsappTo && isWhatsAppConfigured()) {
      const brand = await getBrandSettings();
      const text = formatAlertForWhatsApp(
        body.title,
        body.body,
        body.severity ?? "info",
        formatBrandTitle(brand),
      );
      const result = await sendWhatsAppText(body.whatsappTo, text);
      whatsapp = result.ok
        ? { sent: true, messageId: result.messageId }
        : { sent: false, error: result.error };
    }

    return NextResponse.json({ alert, whatsapp });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Broadcast failed" }, { status: 500 });
  }
}

export async function GET() {
  const pendingReports = await prisma.floodReport.findMany({
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  const alerts = await prisma.alert.findMany({ orderBy: { createdAt: "desc" }, take: 25 });
  const sos = await prisma.emergencyRequest.findMany({ orderBy: { createdAt: "desc" }, take: 25 });

  return NextResponse.json({ pendingReports, alerts, sos });
}
