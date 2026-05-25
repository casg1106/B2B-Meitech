// app/api/appointments/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { sendMail } from "@/lib/email/mail";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

// util pequeño para formatear fecha/hora en MX
function fmt(dt) {
  try {
    return new Date(dt).toLocaleString("es-MX", {
      timeZone: "America/Mexico_City",
      dateStyle: "full",
      timeStyle: "short",
    });
  } catch {
    return new Date(dt).toLocaleString();
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  const buyerEmail = session?.user?.email;
  const buyerName = session?.user?.name || "";

  const { slotId, note } = await req.json().catch(() => ({}));
  if (!slotId)
    return NextResponse.json({ error: "Falta slotId" }, { status: 400 });
  if (!buyerEmail)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  
  // Get active event
  const eventId = await getActiveEventId();
  if (!eventId) {
    return NextResponse.json(
      { error: "No hay un evento activo" },
      { status: 503 }
    );
  }

  // Trae el slot con relaciones para saber proveedor, perfil y (si existe) mesa
  const slot = await prisma.availabilitySlot.findUnique({
    where: { id: slotId },
    include: {
      VendorOffering: {
        include: {
          CompanyProfile: {
            include: {
              User: true, // para fallback al email del dueño de la cuenta
            },
          },
        },
      },
    },
  });

  if (!slot || !slot.isOpen)
    return NextResponse.json({ error: "Slot no disponible" }, { status: 400 });
  if (slot.booked >= slot.capacity)
    return NextResponse.json({ error: "Sin lugares" }, { status: 409 });

  // 🚫 evitar doble booking del mismo buyer en el mismo slot
  const already = await prisma.appointment.findFirst({
    where: { slotId, buyerEmail: buyerEmail.toLowerCase() },
  });
  if (already)
    return NextResponse.json({ error: "Ya tienes esta cita" }, { status: 409 });

  // Transaction: incrementa contador, asigna mesa y crea la cita
  const appt = await prisma
    .$transaction(async (tx) => {
      const updated = await tx.availabilitySlot.update({
        where: { id: slotId },
        data: { booked: { increment: 1 } },
      });
      if (updated.booked > updated.capacity) throw new Error("overbook");

      // 🏓 Asignar mesa automáticamente (1-10)
      // Buscar qué mesas están ocupadas en este slot
      const existingAppointments = await tx.appointment.findMany({
        where: { slotId },
        select: { tableNumber: true },
      });
      
      const occupiedTables = new Set(
        existingAppointments
          .map((a) => a.tableNumber)
          .filter((t) => t !== null)
      );

      // Encontrar primera mesa disponible
      let assignedTable = null;
      for (let i = 1; i <= 10; i++) {
        if (!occupiedTables.has(i)) {
          assignedTable = i;
          break;
        }
      }

      // Si todas las mesas están ocupadas, dejar null
      // (esto no debería pasar si capacity está bien configurado)
      
      return tx.appointment.create({
        data: {
          id: crypto.randomUUID(),
          eventId: eventId,
          slotId,
          buyerEmail: buyerEmail.toLowerCase(),
          buyerName,
          tableNumber: assignedTable,
          note: note || "",
        },
      });
    })
    .catch(() => null);

  if (!appt)
    return NextResponse.json({ error: "No se pudo reservar" }, { status: 409 });

  // =========================
  // ✉️ Envío de confirmaciones
  // =========================
  try {
    const providerCompany = slot.VendorOffering?.CompanyProfile?.companyName || "Proveedor";
    const tableNumber = appt.tableNumber;

    const whenHuman = fmt(slot.startsAt);
    const hourEnd = fmt(slot.endsAt).split(", ").pop();
    const mesaTxt = tableNumber
      ? `Mesa ${tableNumber}`
      : "Mesa por confirmar";

    // Email del proveedor: usa contactEmail de VendorOffering y si no, el dueño de la cuenta
    const providerEmail =
      slot.VendorOffering?.contactEmail || slot.VendorOffering?.CompanyProfile?.User?.email || null;

    // ---------- Correo al COMPRADOR ----------
    await sendMail({
      to: buyerEmail,
      subject: `✅ Cita confirmada - ${providerCompany}`,
      text:
        `¡Tu cita ha sido confirmada!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📍 Proveedor: ${providerCompany}\n` +
        `📅 Fecha y hora: ${whenHuman}\n` +
        `⏰ Fin: ${hourEnd}\n` +
        `🏓 ${mesaTxt}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `Nos vemos en el evento.\n` +
        `¡Gracias por usar nuestro sistema de matchmaking!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2d3748;">¡Cita confirmada! ✅</h2>
          <p style="color: #4a5568;">Tu reunión ha sido agendada exitosamente.</p>
          
          <div style="background-color: #f7fafc; border-left: 4px solid #48bb78; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #2d3748;">Detalles de la cita</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #718096;"><strong>📍 Proveedor:</strong></td>
                <td style="padding: 8px 0; color: #2d3748;">${providerCompany}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096;"><strong>📅 Fecha y hora:</strong></td>
                <td style="padding: 8px 0; color: #2d3748;">${whenHuman}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096;"><strong>⏰ Finaliza:</strong></td>
                <td style="padding: 8px 0; color: #2d3748;">${hourEnd}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096;"><strong>🏓 Mesa asignada:</strong></td>
                <td style="padding: 8px 0; color: #2d3748; font-size: 18px; font-weight: bold;">${mesaTxt}</td>
              </tr>
            </table>
          </div>
          
          <p style="color: #4a5568;">Te esperamos en el evento. ¡No olvides llegar unos minutos antes!</p>
          <p style="color: #718096; font-size: 12px; margin-top: 30px;">Si necesitas cancelar o modificar tu cita, por favor contáctanos.</p>
        </div>
      `,
    });

    // ---------- Correo al PROVEEDOR ----------
    if (providerEmail) {
      await sendMail({
        to: providerEmail,
        subject: `🔔 Nueva cita agendada - ${buyerName || buyerEmail}`,
        text:
          `Tienes una nueva cita agendada.\n\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `👤 Comprador: ${buyerName || buyerEmail}\n` +
          `📧 Email: ${buyerEmail}\n` +
          `📅 Fecha y hora: ${whenHuman}\n` +
          `⏰ Fin: ${hourEnd}\n` +
          `🏓 ${mesaTxt}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
          `Nos vemos en el evento.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2d3748;">Nueva cita agendada 🔔</h2>
            <p style="color: #4a5568;">Un comprador ha reservado una reunión contigo.</p>
            
            <div style="background-color: #f7fafc; border-left: 4px solid #4299e1; padding: 20px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #2d3748;">Detalles de la cita</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #718096;"><strong>👤 Comprador:</strong></td>
                  <td style="padding: 8px 0; color: #2d3748;">${buyerName || "Sin nombre"}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #718096;"><strong>📧 Email:</strong></td>
                  <td style="padding: 8px 0; color: #2d3748;">${buyerEmail}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #718096;"><strong>📅 Fecha y hora:</strong></td>
                  <td style="padding: 8px 0; color: #2d3748;">${whenHuman}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #718096;"><strong>⏰ Finaliza:</strong></td>
                  <td style="padding: 8px 0; color: #2d3748;">${hourEnd}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #718096;"><strong>🏓 Mesa asignada:</strong></td>
                  <td style="padding: 8px 0; color: #2d3748; font-size: 18px; font-weight: bold;">${mesaTxt}</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #4a5568;">Prepárate para recibir a tu cliente. ¡Mucho éxito en tu reunión!</p>
          </div>
        `,
      });
    }
  } catch (e) {
    // No rompemos la reserva si el correo falla: solo registramos
    console.warn("[appointments] sendMail error:", e?.message);
  }

  return NextResponse.json({
    ok: true,
    appointmentId: appt.id,
    tableNumber: appt.tableNumber,
  });
}
