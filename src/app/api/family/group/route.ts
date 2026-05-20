import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { ownerId: string; name: string };
    if (!body.ownerId || !body.name) {
      return NextResponse.json({ error: "ownerId and name required" }, { status: 400 });
    }

    await prisma.user.upsert({
      where: { id: body.ownerId },
      update: {},
      create: { id: body.ownerId, displayName: "Community Member" },
    });

    const inviteCode = randomBytes(3).toString("hex").toUpperCase();

    const group = await prisma.familyGroup.create({
      data: {
        name: body.name,
        ownerId: body.ownerId,
        inviteCode,
        members: { create: { userId: body.ownerId } },
      },
      include: { members: { include: { user: true } } },
    });

    return NextResponse.json({ group });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to create group" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { groupId: string; ownerId: string; name: string };
    if (!body.groupId || !body.ownerId || !body.name?.trim()) {
      return NextResponse.json({ error: "groupId, ownerId, name required" }, { status: 400 });
    }

    const group = await prisma.familyGroup.findFirst({
      where: { id: body.groupId, ownerId: body.ownerId },
    });
    if (!group) return NextResponse.json({ error: "Not found or not owner" }, { status: 403 });

    const updated = await prisma.familyGroup.update({
      where: { id: body.groupId },
      data: { name: body.name.trim() },
      include: { members: { include: { user: true } } },
    });
    return NextResponse.json({ group: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update group" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const groupId = searchParams.get("groupId");
    const ownerId = searchParams.get("ownerId");
    if (!groupId || !ownerId) {
      return NextResponse.json({ error: "groupId and ownerId required" }, { status: 400 });
    }

    const group = await prisma.familyGroup.findFirst({ where: { id: groupId, ownerId } });
    if (!group) return NextResponse.json({ error: "Not found or not owner" }, { status: 403 });

    await prisma.familyGroup.delete({ where: { id: groupId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to delete group" }, { status: 500 });
  }
}
