import { NextResponse } from "next/server";
import {
  brandSettingsErrorMessage,
  getBrandSettings,
  normalizeBrandInput,
  updateBrandSettings,
} from "@/lib/brand-settings";

export async function GET() {
  try {
    const brand = await getBrandSettings();
    return NextResponse.json(brand);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: brandSettingsErrorMessage(error) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { brandPrimary?: unknown; brandSecondary?: unknown };
    const input = normalizeBrandInput(body.brandPrimary, body.brandSecondary);
    if (!input) {
      return NextResponse.json({ error: "Both brand lines are required" }, { status: 400 });
    }
    const brand = await updateBrandSettings(input);
    return NextResponse.json(brand);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: brandSettingsErrorMessage(error) }, { status: 500 });
  }
}
