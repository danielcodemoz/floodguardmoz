import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return NextResponse.json({ groups: [] });

  const memberships = await prisma.familyMember.findMany({
    where: { userId },
    include: {
      group: {
        include: {
          members: { include: { user: true } },
        },
      },
    },
  });

  const groups = memberships.map((m) => m.group);
  return NextResponse.json({ groups });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ groups: [] });
  }
}
