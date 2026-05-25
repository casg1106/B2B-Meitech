// app/api/invitations/[id]/respond/route.js
import "server-only";
import { NextResponse } from "next/server";
import { requireSessionGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { sendInvitationAcceptedEmail } from "@/lib/email/invitation";

export const runtime = "nodejs";

// POST - Responder a una invitación (aceptar o rechazar)
export async function POST(req, { params }) {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const { id } = await params;
    const body = await req.json();
    const { action } = body; // "accept" or "reject"

    if (!["accept", "reject"].includes(action)) {
        return NextResponse.json(
            { error: "Acción inválida. Usa 'accept' o 'reject'" },
            { status: 400 }
        );
    }

    const email = session.user.email.toLowerCase();

    // Get user
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        return NextResponse.json(
            { error: "Usuario no encontrado" },
            { status: 404 }
        );
    }

    // Get the invitation
    const invitation = await prisma.invitation.findUnique({
        where: { id },
        include: {
            CompanyProfile: {
                include: {
                    User: true,
                },
            },
            AvailabilitySlot: {
                include: {
                    VendorOffering: true,
                },
            },
        },
    });

    if (!invitation) {
        return NextResponse.json(
            { error: "Invitación no encontrada" },
            { status: 404 }
        );
    }

    // Check that the invitation belongs to this user
    if (invitation.buyerId !== user.id) {
        return NextResponse.json(
            { error: "No tienes permiso para responder a esta invitación" },
            { status: 403 }
        );
    }

    // Check that the invitation is still pending
    if (invitation.status !== "PENDING") {
        return NextResponse.json(
            { error: "Esta invitación ya fue respondida" },
            { status: 409 }
        );
    }

    // Check that the slot is still available (for accept)
    if (action === "accept") {
        const slot = invitation.AvailabilitySlot;
        if (!slot.isOpen || slot.booked > 0) {
            // Mark invitation as rejected since slot is no longer available
            await prisma.invitation.update({
                where: { id },
                data: {
                    status: "REJECTED",
                    respondedAt: new Date(),
                },
            });
            return NextResponse.json(
                { error: "Este horario ya no está disponible" },
                { status: 409 }
            );
        }
    }

    if (action === "accept") {
        // Create appointment
        const appointment = await prisma.appointment.create({
            data: {
                id: crypto.randomUUID(),
                eventId: invitation.eventId,
                slotId: invitation.slotId,
                buyerEmail: user.email,
                buyerName: user.name,
                note: invitation.message,
            },
        });

        // Mark slot as booked
        await prisma.availabilitySlot.update({
            where: { id: invitation.slotId },
            data: {
                booked: 1,
                isOpen: false,
            },
        });

        // Update invitation status
        await prisma.invitation.update({
            where: { id },
            data: {
                status: "ACCEPTED",
                respondedAt: new Date(),
            },
        });

        // Reject any other pending invitations for this same slot
        await prisma.invitation.updateMany({
            where: {
                slotId: invitation.slotId,
                id: { not: id },
                status: "PENDING",
            },
            data: {
                status: "REJECTED",
                respondedAt: new Date(),
            },
        });

        // Send email to vendor
        try {
            const vendorUser = invitation.CompanyProfile.User;
            if (vendorUser?.email) {
                await sendInvitationAcceptedEmail({
                    vendorEmail: vendorUser.email,
                    vendorName: vendorUser.name,
                    buyerName: user.name,
                    buyerEmail: user.email,
                    slotStartsAt: invitation.AvailabilitySlot.startsAt,
                    slotEndsAt: invitation.AvailabilitySlot.endsAt,
                });
            }
        } catch (emailErr) {
            console.error("Error sending acceptance email:", emailErr);
        }

        return NextResponse.json({
            success: true,
            action: "accepted",
            appointment: {
                id: appointment.id,
                slotStartsAt: invitation.AvailabilitySlot.startsAt,
                slotEndsAt: invitation.AvailabilitySlot.endsAt,
            },
        });
    } else {
        // Reject invitation
        await prisma.invitation.update({
            where: { id },
            data: {
                status: "REJECTED",
                respondedAt: new Date(),
            },
        });

        return NextResponse.json({
            success: true,
            action: "rejected",
        });
    }
}

