import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEvent } from "@/lib/events/eventHelpers";
import * as XLSX from "xlsx";

export const runtime = "nodejs";

const TIMEZONE = "America/Mexico_City";

function formatDateOnly(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("es-MX", {
        timeZone: TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
}

function formatTime(date) {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("es-MX", {
        timeZone: TIMEZONE,
        hour: "2-digit",
        minute: "2-digit",
    });
}

export async function GET() {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const event = await getActiveEvent();
    const eventId = event?.id || null;
    const eventName = event?.name || "Sin evento activo";

    const appointments = await prisma.appointment.findMany({
        where: eventId ? { eventId } : {},
        include: {
            AvailabilitySlot: {
                include: {
                    VendorOffering: {
                        include: {
                            CompanyProfile: {
                                include: {
                                    User: { select: { email: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
        orderBy: { createdAt: "asc" },
    });

    const rows = appointments.map((apt) => {
        const slot = apt.AvailabilitySlot;
        const offering = slot?.VendorOffering;
        const profile = offering?.CompanyProfile;
        const providerEmail = profile?.User?.email ?? "";

        return {
            Fecha: formatDateOnly(slot?.startsAt),
            "Hora inicio": formatTime(slot?.startsAt),
            "Hora fin": formatTime(slot?.endsAt),
            "Proveedor / Empresa": profile?.companyName ?? "—",
            "Email proveedor": providerEmail,
            "Servicio / Producto": offering?.catalogTag?.replace(/_/g, " ") ?? "—",
            Comprador: apt.buyerName || "—",
            "Email comprador": apt.buyerEmail || "—",
            Mesa: apt.tableNumber ?? "—",
            Nota: apt.note ?? "",
        };
    });

    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet(rows);

    if (rows.length > 0) {
        const keys = Object.keys(rows[0]);
        sheet["!cols"] = keys.map((key) => ({
            wch: Math.min(Math.max(key.length, 12), 40),
        }));
    }

    XLSX.utils.book_append_sheet(workbook, sheet, "Cronograma de Citas");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    const filename = `cronograma-citas-${eventName.replace(/\s+/g, "-").slice(0, 30)}-${new Date().toISOString().split("T")[0]}.xlsx`;

    const headers = new Headers();
    headers.set(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    headers.set("Content-Disposition", `attachment; filename="${filename}"`);

    return new NextResponse(buffer, { headers });
}
