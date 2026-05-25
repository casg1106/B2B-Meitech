import { NextResponse } from "next/server";
import { getCompanyProfileByEmail } from "@/lib/repos/perfilesRepo";

export const runtime = "nodejs";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const email = (searchParams.get("mail") || searchParams.get("email") || "")
    .toLowerCase()
    .trim();

  if (!email) {
    return NextResponse.json({ error: "Falta email" }, { status: 400 });
  }

  try {
    const perfil = await getCompanyProfileByEmail(email);
    if (!perfil) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, perfil });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
