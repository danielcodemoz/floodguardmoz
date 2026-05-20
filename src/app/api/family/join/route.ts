import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { userId: string; inviteCode: string };
    if (!body.userId || !body.inviteCode) {
      return NextResponse.json({ error: "userId and inviteCode required" }, { status: 400 });
    }

    await prisma.user.upsert({
      where: { id: body.userId },
      update: {},
      create: { id: body.userId, displayName: "Community Member" },
    });

    const group = await prisma.familyGroup.findUnique({
      where: { inviteCode: body.inviteCode.trim().toUpperCase() },
    });

    if (!group) return NextResponse.json({ error: "Invalid invite" }, { status: 404 });

    await prisma.familyMember.upsert({
      where: {
        groupId_userId: {
          groupId: group.id,
          userId: body.userId,
        },
      },
      update: {},
      create: {
        groupId: group.id,
        userId: body.userId,
      },
    });

    const hydrated = await prisma.familyGroup.findUnique({
      where: { id: group.id },
      include: { members: { include: { user: true } } },
    });

    return NextResponse.json({ group: hydrated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to join group" }, { status: 500 });
  }
}
