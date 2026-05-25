import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export const runtime = "nodejs";

export async function GET(req) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    try {
        // Obtener usuarios proveedores y exhibidores con perfil completo
        // EXTERNAL_VENDOR además debe tener suscripción activa
        const users = await prisma.user.findMany({
            where: {
                role: { in: ["EXHIBITOR", "EXTERNAL_VENDOR"] },
                profileOk: true,
                OR: [
                    { role: "EXHIBITOR" },
                    { role: "EXTERNAL_VENDOR", subscribed: true },
                ],
            },
            include: {
                CompanyProfile: true,
            },
            orderBy: {
                createdAt: "asc",
            },
        });

        if (users.length === 0) {
            return NextResponse.json(
                { error: "No hay usuarios para generar PDF" },
                { status: 404 }
            );
        }

        // Crear PDF con jsPDF
        const doc = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
        });

        // Obtener URL base para los QR codes
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

        let isFirstPage = true;

        // Generar una página por usuario
        for (let i = 0; i < users.length; i++) {
            const user = users[i];
            const profile = user.CompanyProfile;

            if (!isFirstPage) {
                doc.addPage();
            }
            isFirstPage = false;

            // URL del perfil
            const profileUrl = `${baseUrl}/perfil/${user.id}`;

            // Generar QR code como Data URL
            const qrDataUrl = await QRCode.toDataURL(profileUrl, {
                width: 300,
                margin: 2,
                color: {
                    dark: "#000000",
                    light: "#FFFFFF",
                },
            });

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            // Título - Nombre de la empresa
            doc.setFontSize(24);
            doc.setFont("helvetica", "bold");
            const companyName = profile?.companyName || user.name || "Sin nombre";
            const titleWidth = doc.getTextWidth(companyName);
            doc.text(companyName, (pageWidth - titleWidth) / 2, 30);

            // Tipo de usuario
            doc.setFontSize(14);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(100, 100, 100);
            const roleText = user.role === "EXHIBITOR" ? "Exhibidor" : "Proveedor Externo";
            const roleWidth = doc.getTextWidth(roleText);
            doc.text(roleText, (pageWidth - roleWidth) / 2, 40);

            // QR Code centrado
            const qrSize = 80; // 80mm
            const qrX = (pageWidth - qrSize) / 2;
            const qrY = 50;
            doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);

            // Información de contacto
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(12);
            doc.setFont("helvetica", "normal");

            let currentY = qrY + qrSize + 15;

            if (profile) {
                if (profile.phone) {
                    const phoneText = `Teléfono: ${profile.phone}`;
                    const phoneWidth = doc.getTextWidth(phoneText);
                    doc.text(phoneText, (pageWidth - phoneWidth) / 2, currentY);
                    currentY += 7;
                }
                if (profile.sector) {
                    const sectorText = `Sector: ${profile.sector}`;
                    const sectorWidth = doc.getTextWidth(sectorText);
                    doc.text(sectorText, (pageWidth - sectorWidth) / 2, currentY);
                    currentY += 7;
                }
                if (profile.city || profile.state) {
                    const location = [profile.city, profile.state]
                        .filter(Boolean)
                        .join(", ");
                    const locationText = `Ubicación: ${location}`;
                    const locationWidth = doc.getTextWidth(locationText);
                    doc.text(locationText, (pageWidth - locationWidth) / 2, currentY);
                    currentY += 7;
                }
            }

            currentY += 10;

            // URL para escanear manualmente
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            const instructionText = "Escanea el código QR para ver el perfil completo";
            const instructionWidth = doc.getTextWidth(instructionText);
            doc.text(instructionText, (pageWidth - instructionWidth) / 2, currentY);
            currentY += 6;

            doc.setFontSize(8);
            // Dividir URL si es muy larga
            const urlMaxWidth = pageWidth - 40;
            const urlLines = doc.splitTextToSize(profileUrl, urlMaxWidth);
            urlLines.forEach((line) => {
                const lineWidth = doc.getTextWidth(line);
                doc.text(line, (pageWidth - lineWidth) / 2, currentY);
                currentY += 4;
            });

            // Footer con número de página
            doc.setFontSize(10);
            doc.setTextColor(150, 150, 150);
            const footerText = `Usuario ${i + 1} de ${users.length}`;
            const footerWidth = doc.getTextWidth(footerText);
            doc.text(footerText, (pageWidth - footerWidth) / 2, pageHeight - 15);
        }

        // Generar el PDF como buffer
        const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

        // Configurar headers para descarga
        const headers = new Headers();
        headers.set("Content-Type", "application/pdf");
        headers.set(
            "Content-Disposition",
            `attachment; filename="usuarios-expo-${new Date().toISOString().split("T")[0]}.pdf"`
        );

        return new NextResponse(pdfBuffer, { headers });
    } catch (error) {
        console.error("Error generando PDF:", error);
        return NextResponse.json(
            { error: "Error al generar PDF" },
            { status: 500 }
        );
    }
}
