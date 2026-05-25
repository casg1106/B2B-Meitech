"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function SuscripcionPage() {
  const { data } = useSession();
  const email = data?.user?.email;

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section className="max-w-3xl mx-auto px-4 md:px-6 pt-10 md:pt-16 pb-12">
        <div className="sticky-card text-center">
          <h1 className="text-2xl md:text-3xl font-extrabold mb-2">
            Suscripción requerida
          </h1>
          <p className="text-[var(--muted)] mb-5">
            Hola {email ? <b>{email}</b> : "👋"}, como <b>Proveedor externo</b>{" "}
            necesitas una suscripción activa para continuar.
          </p>

          <div className="flex flex-col items-center gap-3">
            <Link href="/signin" className="text-sm underline">
              Volver al formulario
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
