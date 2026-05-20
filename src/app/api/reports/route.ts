import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const flood = await prisma.floodReport.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  const blackout = await prisma.blackoutReport.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json({ flood, blackout });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const type = String(formData.get("type") ?? "flood");
    const userId = formData.get("userId") ? String(formData.get("userId")) : null;
    const lat = Number(formData.get("lat"));
    const lng = Number(formData.get("lng"));

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ error: "lat/lng required" }, { status: 400 });
    }

    const file = formData.get("photo");
    let photoUrl: string | undefined;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const ext = path.extname(file.name || "") || ".jpg";
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadsDir, { recursive: true });
      const diskPath = path.join(uploadsDir, name);
      await writeFile(diskPath, buffer);
      photoUrl = `/uploads/${name}`;
    }

    if (type === "blackout") {
      const created = await prisma.blackoutReport.create({
        data: {
          userId: userId ?? undefined,
          description: String(formData.get("description") ?? ""),
          severity: formData.get("severity") ? String(formData.get("severity")) : undefined,
          lat,
          lng,
          estimatedRestore: formData.get("estimatedRestore")
            ? String(formData.get("estimatedRestore"))
            : undefined,
        },
      });
      return NextResponse.json({ report: created });
    }

    const created = await prisma.floodReport.create({
      data: {
        userId: userId ?? undefined,
        category: String(formData.get("category") ?? "flood"),
        title: String(formData.get("title") ?? "Community report"),
        description: String(formData.get("description") ?? ""),
        severity: String(formData.get("severity") ?? "moderate"),
        lat,
        lng,
        photoUrl,
      },
    });

    return NextResponse.json({ report: created });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to persist report" }, { status: 500 });
  }
}
