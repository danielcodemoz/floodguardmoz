import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { userId?: string; lat: number; lng: number; notes?: string };
    if (!Number.isFinite(body.lat) || !Number.isFinite(body.lng)) {
      return NextResponse.json({ error: "Coordinates missing" }, { status: 400 });
    }

    const sos = await prisma.emergencyRequest.create({
      data: {
        userId: body.userId,
        lat: body.lat,
        lng: body.lng,
        notes: body.notes,
      },
    });

    await prisma.alert.create({
      data: {
        title: `SOS ping ${sos.id.slice(0, 6)}`,
        body: `Responder dashboard flagged GPS ${body.lat.toFixed(3)}, ${body.lng.toFixed(3)}`,
        type: "broadcast",
        severity: "extreme",
        lat: body.lat,
        lng: body.lng,
      },
    });

    return NextResponse.json({ sos });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to log SOS" }, { status: 500 });
  }
}
