// lib/email/adminNotify.js
import { sendMail } from "@/lib/email/mail";
import { getAdminEmails } from "@/lib/repos/usersRepo";

export async function notifyAdminNewUser({ email, name, provider }) {
  const to = await getAdminEmails(); // ← solo BD
  if (!to.length) {
    console.warn("[notify] No hay admins en BD");
    return;
  }
  const subject = `🔔 Nuevo usuario registrado (${provider})`;
  const html = `
    <h2>Nuevo usuario</h2>
    <ul>
      <li><b>Email:</b> ${email}</li>
      <li><b>Nombre:</b> ${name || "—"}</li>
      <li><b>Proveedor:</b> ${provider}</li>
      <li><b>Fecha:</b> ${new Date().toLocaleString()}</li>
    </ul>
  `;
  await sendMail({ to, subject, html, text: html.replace(/<[^>]+>/g, "") });
}
