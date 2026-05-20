import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function assertOwner(groupId: string, ownerId: string) {
  return prisma.familyGroup.findFirst({ where: { id: groupId, ownerId } });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      groupId: string;
      ownerId: string;
      displayName: string;
    };
    if (!body.groupId || !body.ownerId || !body.displayName?.trim()) {
      return NextResponse.json({ error: "groupId, ownerId, displayName required" }, { status: 400 });
    }

    if (!(await assertOwner(body.groupId, body.ownerId))) {
      return NextResponse.json({ error: "Not owner" }, { status: 403 });
    }

    const memberId = `member-${randomUUID().slice(0, 8)}`;
    await prisma.user.upsert({
      where: { id: memberId },
      create: { id: memberId, displayName: body.displayName.trim(), safeStatus: "UNKNOWN" },
      update: { displayName: body.displayName.trim() },
    });

    await prisma.familyMember.upsert({
      where: { groupId_userId: { groupId: body.groupId, userId: memberId } },
      create: { groupId: body.groupId, userId: memberId },
      update: {},
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to add member" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      groupId: string;
      ownerId: string;
      userId: string;
      safeStatus?: string;
      displayName?: string;
    };
    if (!body.groupId || !body.ownerId || !body.userId) {
      return NextResponse.json({ error: "groupId, ownerId, userId required" }, { status: 400 });
    }

    if (!(await assertOwner(body.groupId, body.ownerId))) {
      return NextResponse.json({ error: "Not owner" }, { status: 403 });
    }

    await prisma.user.update({
      where: { id: body.userId },
      data: {
        ...(body.safeStatus ? { safeStatus: body.safeStatus } : {}),
        ...(body.displayName?.trim() ? { displayName: body.displayName.trim() } : {}),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update member" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const groupId = searchParams.get("groupId");
    const ownerId = searchParams.get("ownerId");
    const userId = searchParams.get("userId");
    if (!groupId || !ownerId || !userId) {
      return NextResponse.json({ error: "groupId, ownerId, userId required" }, { status: 400 });
    }

    if (!(await assertOwner(groupId, ownerId))) {
      return NextResponse.json({ error: "Not owner" }, { status: 403 });
    }

    await prisma.familyMember.deleteMany({ where: { groupId, userId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to remove member" }, { status: 500 });
  }
}
