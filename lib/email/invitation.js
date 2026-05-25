// lib/email/invitation.js
import { sendMail } from "./mail";

function formatDate(date) {
    return new Date(date).toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export async function sendInvitationEmail({
    buyerEmail,
    buyerName,
    companyName,
    slotStartsAt,
    slotEndsAt,
    message,
    invitationId,
}) {
    const dateStr = formatDate(slotStartsAt);
    const timeStr = `${formatTime(slotStartsAt)} - ${formatTime(slotEndsAt)}`;
    const portalUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const basePortal = String(portalUrl).replace(/\/$/, "");
    const compradorBase = `${basePortal}/comprador`;
    const inviteQs = invitationId
        ? `?invitation=${encodeURIComponent(invitationId)}`
        : "";
    const hrefVer = invitationId
        ? `${compradorBase}${inviteQs}`
        : compradorBase;
    const hrefAccept = invitationId
        ? `${compradorBase}?invitation=${encodeURIComponent(invitationId)}&respond=accept`
        : compradorBase;
    const hrefReject = invitationId
        ? `${compradorBase}?invitation=${encodeURIComponent(invitationId)}&respond=reject`
        : compradorBase;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #1a1a1a 0%, #333 100%); padding: 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: #FFD700; margin: 0; font-size: 24px;">
            ¡Tienes una invitación!
        </h1>
    </div>
    
    <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; margin-bottom: 20px;">
            Hola${buyerName ? ` <strong>${buyerName}</strong>` : ""},
        </p>
        
        <p style="font-size: 16px; margin-bottom: 20px;">
            <strong>${companyName}</strong> te ha invitado a una reunión de negocios en el evento DieCasting Expo México.
        </p>
        
        <div style="background: #f8f9fa; border-left: 4px solid #FFD700; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <p style="margin: 0 0 10px 0; font-weight: 600; color: #1a1a1a;">
                📅 ${dateStr}
            </p>
            <p style="margin: 0; font-weight: 600; color: #1a1a1a;">
                🕐 ${timeStr}
            </p>
        </div>
        
        ${message ? `
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <p style="margin: 0; font-style: italic; color: #856404;">
                "${message}"
            </p>
        </div>
        ` : ""}
        
        <p style="font-size: 16px; margin-bottom: 16px;">
            Usa los botones de abajo para <strong>aceptar o rechazar</strong>. Debes iniciar sesión en el portal con el mismo correo al que te llegó esta invitación.
        </p>
        
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 24px auto;">
            <tr>
                <td style="padding: 6px;">
                    <a href="${hrefAccept}" 
                       style="display: inline-block; background: #198754; color: #ffffff; padding: 14px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
                        Aceptar
                    </a>
                </td>
                <td style="padding: 6px;">
                    <a href="${hrefReject}" 
                       style="display: inline-block; background: #6c757d; color: #ffffff; padding: 14px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
                        Rechazar
                    </a>
                </td>
                <td style="padding: 6px;">
                    <a href="${hrefVer}" 
                       style="display: inline-block; background: #FFD700; color: #1a1a1a; padding: 14px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
                        Ver en portal
                    </a>
                </td>
            </tr>
        </table>
        
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 30px 0;">
        
        <p style="font-size: 12px; color: #666; text-align: center;">
            Este correo fue enviado desde la plataforma de Matchmaking de DieCasting Expo México.
            <br>Si no reconoces esta invitación, puedes ignorar este mensaje.
        </p>
    </div>
</body>
</html>
    `.trim();

    const text = `
¡Tienes una invitación!

Hola${buyerName ? ` ${buyerName}` : ""},

${companyName} te ha invitado a una reunión de negocios en el evento DieCasting Expo México.

📅 ${dateStr}
🕐 ${timeStr}

${message ? `Mensaje: "${message}"` : ""}

Aceptar (abre el portal): ${hrefAccept}

Rechazar: ${hrefReject}

Ver en portal: ${hrefVer}

---
DieCasting Expo México - Matchmaking
    `.trim();

    await sendMail({
        to: buyerEmail,
        subject: `${companyName} te invita a una reunión - DieCasting Expo`,
        html,
        text,
    });
}

export async function sendInvitationAcceptedEmail({
    vendorEmail,
    vendorName,
    buyerName,
    buyerEmail: buyerEmailAddr,
    slotStartsAt,
    slotEndsAt,
}) {
    const dateStr = formatDate(slotStartsAt);
    const timeStr = `${formatTime(slotStartsAt)} - ${formatTime(slotEndsAt)}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 24px;">
            ✅ ¡Invitación aceptada!
        </h1>
    </div>
    
    <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px;">
            Hola${vendorName ? ` <strong>${vendorName}</strong>` : ""},
        </p>
        
        <p style="font-size: 16px;">
            <strong>${buyerName || buyerEmailAddr}</strong> ha aceptado tu invitación a reunirse.
        </p>
        
        <div style="background: #d4edda; border-left: 4px solid #28a745; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <p style="margin: 0 0 10px 0; font-weight: 600;">
                📅 ${dateStr}
            </p>
            <p style="margin: 0; font-weight: 600;">
                🕐 ${timeStr}
            </p>
        </div>
        
        <p style="font-size: 14px; color: #666;">
            La cita ha sido agendada automáticamente en tu calendario de disponibilidad.
        </p>
    </div>
</body>
</html>
    `.trim();

    await sendMail({
        to: vendorEmail,
        subject: `${buyerName || "Un comprador"} aceptó tu invitación - DieCasting Expo`,
        html,
        text: `¡Invitación aceptada!\n\n${buyerName || buyerEmailAddr} ha aceptado tu invitación.\n\n📅 ${dateStr}\n🕐 ${timeStr}`,
    });
}

