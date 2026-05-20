import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      id: string;
      displayName?: string;
      safeStatus?: string;
      shareLocation?: boolean;
      lastLat?: number | null;
      lastLng?: number | null;
      emergencyContacts?: Prisma.InputJsonValue | null;
    };

    if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const updateData: Prisma.UserUpdateInput = {
      displayName: body.displayName,
      safeStatus: body.safeStatus,
      shareLocation: body.shareLocation,
      lastLat: body.lastLat ?? undefined,
      lastLng: body.lastLng ?? undefined,
    };

    if (body.emergencyContacts !== undefined) {
      updateData.emergencyContacts =
        body.emergencyContacts === null ? Prisma.JsonNull : body.emergencyContacts;
    }

    const user = await prisma.user.upsert({
      where: { id: body.id },
      update: updateData,
      create: {
        id: body.id,
        displayName: body.displayName ?? "Community Member",
        safeStatus: body.safeStatus ?? "UNKNOWN",
        shareLocation: body.shareLocation ?? false,
        lastLat: body.lastLat ?? undefined,
        lastLng: body.lastLng ?? undefined,
        emergencyContacts:
          body.emergencyContacts === undefined
            ? undefined
            : body.emergencyContacts === null
              ? Prisma.JsonNull
              : body.emergencyContacts,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to sync profile" }, { status: 500 });
  }
}
