import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEvent } from "@/lib/events/eventHelpers";
import { registrationSegmentLabel } from "@/lib/auth/registrationSegment";
import * as XLSX from "xlsx";

export const runtime = "nodejs";

// Formatear fecha en zona horaria de México
function formatDate(date) {
    if (!date) return "";
    return new Date(date).toLocaleString("es-MX", {
        timeZone: "America/Mexico_City",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatDateOnly(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("es-MX", {
        timeZone: "America/Mexico_City",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
}

// Construir dirección completa
function buildAddress(profile) {
    if (!profile) return "";
    const parts = [
        profile.address,
        profile.city,
        profile.state,
        profile.postalCode,
    ].filter(Boolean);
    return parts.join(", ");
}

export async function GET() {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const event = await getActiveEvent();
    const eventId = event?.id || null;
    const eventName = event?.name || "Sin evento activo";

    // ==========================================
    // CONSULTAS DE DATOS
    // ==========================================

    // Compradores con sus búsquedas, citas e invitaciones
    const buyers = await prisma.user.findMany({
        where: { role: "BUYER" },
        include: {
            Event: { select: { name: true } },
            CompanyProfile: true,
            Response: {
                where: eventId ? { eventId } : {},
                orderBy: { createdAt: "desc" },
                include: {
                    ResponseTop: {
                        orderBy: { rank: "asc" },
                        take: 3,
                    },
                },
            },
            Invitations: {
                where: eventId ? { eventId } : {},
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // Obtener citas de compradores (por email)
    const buyerEmails = buyers.map((b) => b.email.toLowerCase());
    const buyerAppointments = await prisma.appointment.findMany({
        where: {
            buyerEmail: { in: buyerEmails },
            ...(eventId ? { eventId } : {}),
        },
        include: {
            AvailabilitySlot: {
                include: {
                    VendorOffering: {
                        include: {
                            CompanyProfile: true,
                        },
                    },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // Agrupar citas por email de comprador
    const appointmentsByBuyer = {};
    buyerAppointments.forEach((apt) => {
        const email = apt.buyerEmail.toLowerCase();
        if (!appointmentsByBuyer[email]) appointmentsByBuyer[email] = [];
        appointmentsByBuyer[email].push(apt);
    });

    // Exhibidores con empresa, offerings, slots, citas e invitaciones
    const exhibitors = await prisma.user.findMany({
        where: { role: "EXHIBITOR" },
        include: {
            Event: { select: { name: true } },
            CompanyProfile: {
                include: {
                    VendorOffering: {
                        where: eventId ? { eventId } : {},
                        include: {
                            AvailabilitySlot: {
                                include: {
                                    Appointment: true,
                                },
                            },
                        },
                    },
                    Invitations: {
                        where: eventId ? { eventId } : {},
                    },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // Proveedores externos con empresa, offerings, slots, citas e invitaciones
    const externalVendors = await prisma.user.findMany({
        where: { role: "EXTERNAL_VENDOR" },
        include: {
            Event: { select: { name: true } },
            CompanyProfile: {
                include: {
                    VendorOffering: {
                        where: eventId ? { eventId } : {},
                        include: {
                            AvailabilitySlot: {
                                include: {
                                    Appointment: true,
                                },
                            },
                        },
                    },
                    Invitations: {
                        where: eventId ? { eventId } : {},
                    },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // ==========================================
    // GENERAR HOJAS DE EXCEL
    // ==========================================

    const workbook = XLSX.utils.book_new();

    // --- HOJA 1: COMPRADORES ---
    const buyersData = buyers.map((buyer) => {
        const responses = buyer.Response || [];
        const lastResponse = responses[0];
        const invitations = buyer.Invitations || [];
        const appointments = appointmentsByBuyer[buyer.email.toLowerCase()] || [];

        // Top 3 resultados de la última búsqueda
        const top3 = lastResponse?.ResponseTop?.map((r) => r.catalogTag).join(", ") || "";

        // Detalle de citas
        const citasDetalle = appointments
            .map((apt) => {
                const slot = apt.AvailabilitySlot;
                const vendor = slot?.VendorOffering?.CompanyProfile?.companyName || "N/A";
                const horario = formatDate(slot?.startsAt);
                return `${horario} - ${vendor} (Mesa ${apt.tableNumber || "N/A"})`;
            })
            .join(" | ");

        return {
            "Nombre": buyer.name || "",
            "Email": buyer.email,
            "Verificado": buyer.emailVerified ? "Sí" : "No",
            "Fecha Registro": formatDateOnly(buyer.createdAt),
            "Evento": buyer.Event?.name || eventName,
            "Segmento": registrationSegmentLabel(buyer.registrationSegment),
            "Empresa": buyer.CompanyProfile?.companyName || "",
            "Teléfono Empresa": buyer.CompanyProfile?.phone || "",
            "Sector Empresa": buyer.CompanyProfile?.sector || "",
            "Volumen Empresa": buyer.CompanyProfile?.volume || "",
            "Dirección Empresa": buildAddress(buyer.CompanyProfile),
            "Total Búsquedas": responses.length,
            "Última Búsqueda": formatDate(lastResponse?.createdAt),
            "Industria Buscada": lastResponse?.industry || "",
            "Proceso Buscado": lastResponse?.process || "",
            "Volumen": lastResponse?.volume || "",
            "Certificación Requerida": lastResponse?.certified ? "Sí" : "No",
            "Ubicación": lastResponse?.location || "",
            "Top 3 Resultados": top3,
            "Descripción de Demanda": lastResponse?.details ?? "",
            "Total Citas": appointments.length,
            "Detalle Citas": citasDetalle,
            "Invitaciones Pendientes": invitations.filter((i) => i.status === "PENDING").length,
            "Invitaciones Aceptadas": invitations.filter((i) => i.status === "ACCEPTED").length,
            "Invitaciones Rechazadas": invitations.filter((i) => i.status === "REJECTED").length,
        };
    });

    const buyersSheet = XLSX.utils.json_to_sheet(buyersData);
    setColumnWidths(buyersSheet, buyersData);
    XLSX.utils.book_append_sheet(workbook, buyersSheet, "Compradores");

    // --- HOJA 2: EXHIBIDORES ---
    const exhibitorsData = buildProviderData(exhibitors, false, eventName);
    const exhibitorsSheet = XLSX.utils.json_to_sheet(exhibitorsData);
    setColumnWidths(exhibitorsSheet, exhibitorsData);
    XLSX.utils.book_append_sheet(workbook, exhibitorsSheet, "Exhibidores");

    // --- HOJA 3: PROVEEDORES EXTERNOS ---
    const vendorsData = buildProviderData(externalVendors, true, eventName);
    const vendorsSheet = XLSX.utils.json_to_sheet(vendorsData);
    setColumnWidths(vendorsSheet, vendorsData);
    XLSX.utils.book_append_sheet(workbook, vendorsSheet, "Proveedores Externos");

    // --- HOJA 4: RESUMEN LOGÍSTICO ---
    const allAppointments = await prisma.appointment.findMany({
        where: eventId ? { eventId } : {},
        include: {
            AvailabilitySlot: true,
        },
    });

    // Citas por día
    const appointmentsByDay = {};
    allAppointments.forEach((apt) => {
        const day = formatDateOnly(apt.AvailabilitySlot?.startsAt);
        if (day) {
            appointmentsByDay[day] = (appointmentsByDay[day] || 0) + 1;
        }
    });

    // Horarios más ocupados
    const slotCounts = {};
    allAppointments.forEach((apt) => {
        const slot = apt.AvailabilitySlot;
        if (slot) {
            const time = new Date(slot.startsAt).toLocaleTimeString("es-MX", {
                timeZone: "America/Mexico_City",
                hour: "2-digit",
                minute: "2-digit",
            });
            slotCounts[time] = (slotCounts[time] || 0) + 1;
        }
    });
    const topSlots = Object.entries(slotCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([time, count]) => `${time} (${count} citas)`)
        .join(", ");

    const summaryData = [
        { "Métrica": "Evento Activo", "Valor": eventName },
        { "Métrica": "Total Compradores", "Valor": buyers.length },
        { "Métrica": "Compradores con Búsquedas", "Valor": buyers.filter((b) => b.Response?.length > 0).length },
        { "Métrica": "Total Exhibidores", "Valor": exhibitors.length },
        { "Métrica": "Total Proveedores Externos", "Valor": externalVendors.length },
        { "Métrica": "Proveedores con Perfil Completo", "Valor": [...exhibitors, ...externalVendors].filter((p) => p.profileOk).length },
        { "Métrica": "Total Citas Programadas", "Valor": allAppointments.length },
        { "Métrica": "Horarios Más Ocupados", "Valor": topSlots || "N/A" },
        { "Métrica": "", "Valor": "" },
        { "Métrica": "--- Citas por Día ---", "Valor": "" },
        ...Object.entries(appointmentsByDay).map(([day, count]) => ({
            "Métrica": day,
            "Valor": `${count} citas`,
        })),
    ];

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    setColumnWidths(summarySheet, summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumen Logístico");

    // ==========================================
    // GENERAR Y RETORNAR ARCHIVO
    // ==========================================

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    const headers = new Headers();
    headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    headers.set(
        "Content-Disposition",
        `attachment; filename="reporte-usuarios-${new Date().toISOString().split("T")[0]}.xlsx"`
    );

    return new NextResponse(buffer, { headers });
}

// ==========================================
// HELPERS
// ==========================================

function buildProviderData(providers, includeSubscription, eventName) {
    return providers.map((provider) => {
        const profile = provider.CompanyProfile;
        const offerings = profile?.VendorOffering || [];
        const invitations = profile?.Invitations || [];

        // Calcular slots y citas
        let totalSlots = 0;
        let bookedSlots = 0;
        const allAppointments = [];

        offerings.forEach((offering) => {
            const slots = offering.AvailabilitySlot || [];
            totalSlots += slots.length;
            slots.forEach((slot) => {
                if (slot.booked > 0) bookedSlots++;
                slot.Appointment?.forEach((apt) => {
                    allAppointments.push({
                        ...apt,
                        startsAt: slot.startsAt,
                        catalogTag: offering.catalogTag,
                    });
                });
            });
        });

        // Servicios/productos
        const services = offerings.map((o) => o.catalogTag).join(", ");

        // Detalle de citas recibidas
        const citasDetalle = allAppointments
            .map((apt) => {
                const horario = formatDate(apt.startsAt);
                return `${horario} - ${apt.buyerName || apt.buyerEmail} (Mesa ${apt.tableNumber || "N/A"})`;
            })
            .join(" | ");

        const baseData = {
            "Nombre Contacto": provider.name || "",
            "Email": provider.email,
            "Segmento": registrationSegmentLabel(provider.registrationSegment),
            "Teléfono": profile?.phone || "",
            "Empresa": profile?.companyName || "",
            "Descripción de Oferta": profile?.details ?? "",
            "Dirección": buildAddress(profile),
            "Sector": profile?.sector || "",
            "Volumen Producción": profile?.volume || "",
            "Servicios/Productos": services,
            "Perfil Completo": provider.profileOk ? "Sí" : "No",
            "Fecha Registro": formatDateOnly(provider.createdAt),
            "Evento": provider.Event?.name || eventName,
            "Slots Totales": totalSlots,
            "Slots Ocupados": bookedSlots,
            "Slots Disponibles": totalSlots - bookedSlots,
            "Total Citas": allAppointments.length,
            "Detalle Citas": citasDetalle,
            "Invitaciones Enviadas": invitations.length,
            "Inv. Aceptadas": invitations.filter((i) => i.status === "ACCEPTED").length,
            "Inv. Rechazadas": invitations.filter((i) => i.status === "REJECTED").length,
            "Inv. Pendientes": invitations.filter((i) => i.status === "PENDING").length,
        };

        if (includeSubscription) {
            return {
                ...baseData,
                "Suscripción Activa": provider.subscribed ? "Sí" : "No",
            };
        }

        return baseData;
    });
}

function setColumnWidths(sheet, data) {
    if (!data || data.length === 0) return;

    const keys = Object.keys(data[0]);
    const widths = keys.map((key) => {
        // Calcular ancho basado en el contenido
        const maxLength = Math.max(
            key.length,
            ...data.map((row) => String(row[key] || "").length)
        );
        return { wch: Math.min(Math.max(maxLength + 2, 10), 50) };
    });

    sheet["!cols"] = widths;
}

