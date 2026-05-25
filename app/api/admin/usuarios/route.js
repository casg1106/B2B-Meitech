import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

export async function GET(req) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const subscribed = searchParams.get("subscribed");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where = {};

    if (role && role !== "ALL") {
        where.role = role;
    }

    if (subscribed === "true") {
        where.subscribed = true;
    } else if (subscribed === "false") {
        where.subscribed = false;
    }

    if (search) {
        where.OR = [
            { email: { contains: search, mode: "insensitive" } },
            { name: { contains: search, mode: "insensitive" } },
        ];
    }

    const [users, total] = await Promise.all([
        prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                subscribed: true,
                emailVerified: true,
                profileOk: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.user.count({ where }),
    ]);

    return NextResponse.json({
        users,
        total,
        page,
        pages: Math.ceil(total / limit),
    });
}

