// app/postlogin/page.jsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { upsertUser } from "@/lib/repos/usersRepo";
import { prisma } from "@/lib/clients/prisma";

export default async function PostLogin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/signin");

  const email = session.user.email.toLowerCase();

  // Fetch all user data in ONE query to avoid multiple DB hits
  const dbUser = await prisma.user.findUnique({ 
    where: { email },
    include: {
      CompanyProfile: true,
    },
  });
  
  const existedBefore = !!dbUser;

  // Asegura fila mínima, sin tocar role
  await upsertUser({ email, name: session.user.name });

  // Si es PRIMER login con Google -> elige rol
  if (!existedBefore) {
    redirect("/elige-rol");
  }

  // Get role and profile status from DB
  const role = dbUser?.role || "BUYER";
  const perfil_ok = !!dbUser?.profileOk;
  const subscribed = !!dbUser?.subscribed;

  // Admin users -> redirect to admin dashboard
  if (role === "ADMIN") {
    redirect("/admin");
  }

  if (!dbUser?.registrationSegment) {
    redirect("/elige-segmento");
  }

  // Paywall: proveedor externo sin suscripción -> no pasa a /registro
  if (role === "EXTERNAL_VENDOR" && !subscribed) {
    redirect("/suscripcion"); // Página de pago/suscripción
  }

  // Proveedores (externo suscrito o expositor):
  // si no tienen perfil de empresa aún -> /registro, si ya lo tienen -> /proveedor
  if (role === "EXTERNAL_VENDOR" || role === "EXHIBITOR") {
    redirect(perfil_ok ? "/proveedor" : "/registro");
  }

  // Buyers van directo a su portal
  redirect("/comprador");
}
