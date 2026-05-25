import { NextResponse } from "next/server";
import { requireSessionGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET() {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const email = session.user.email.toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, role: true, CompanyProfile: true },
    });

    if (!user || user.role !== "BUYER") {
        return NextResponse.json(
            { error: "Solo los compradores pueden consultar datos de empresa" },
            { status: 403 }
        );
    }

    return NextResponse.json({
        ok: true,
        companyProfile: user.CompanyProfile ?? null,
    });
}

export async function PATCH(req) {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const email = session.user.email.toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, role: true },
    });

    if (!user || user.role !== "BUYER") {
        return NextResponse.json(
            { error: "Solo los compradores pueden actualizar datos de empresa" },
            { status: 403 }
        );
    }

    const body = await req.json();
    const companyName = body.companyName != null ? String(body.companyName).trim() : "";
    if (!companyName) {
        return NextResponse.json(
            { error: "El nombre de la empresa es requerido" },
            { status: 400 }
        );
    }

    const companyData = {
        companyName,
        address: body.address ? String(body.address).trim() || null : null,
        postalCode: body.postalCode ? String(body.postalCode).trim() || null : null,
        city: body.city ? String(body.city).trim() || null : null,
        state: body.state ? String(body.state).trim() || null : null,
        phone: body.phone ? String(body.phone).trim() || null : null,
        sector: body.sector ? String(body.sector).trim() || null : null,
        volume: body.volume ? String(body.volume).trim() || null : null,
    };

    const profile = await prisma.companyProfile.upsert({
        where: { userId: user.id },
        update: companyData,
        create: {
            id: crypto.randomUUID(),
            userId: user.id,
            ...companyData,
        },
    });

    return NextResponse.json({ ok: true, profile });
}
