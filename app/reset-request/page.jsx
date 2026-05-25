// app/reset-request/page.jsx
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResetRequestPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!r.ok) {
        setErr("No se pudo procesar la solicitud. Intenta más tarde.");
        return;
      }
      setSent(true);
    } catch {
      setErr("Ocurrió un error. Vuelve a intentar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section className="max-w-5xl mx-auto px-4 md:px-6 min-h-[calc(100vh-96px)] pt-10 md:pt-16 grid place-items-start md:place-items-center">
        <div className="w-full text-center">
          {/* Título (mismo estilo que signin) */}
          <h1 className="font-extrabold tracking-tight mb-2 md:mb-3 text-3xl md:text-5xl leading-tight">
            <span className="relative inline-block pb-1">
              Restablece tu contraseña
              <span
                aria-hidden
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[4px] w-48 bg-[var(--accent)] rounded-sm"
              />
            </span>
          </h1>

          <p className="mx-auto max-w-[18rem] md:max-w-xl text-sm md:text-base text-[var(--muted)] mb-6 md:mb-8">
            Te enviaremos un enlace a tu correo para crear una nueva contraseña.
          </p>

          {/* Card central con mismos estilos */}
          <div className="max-w-sm mx-auto text-left rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
            {sent ? (
              <div
                role="status"
                aria-live="polite"
                className="mb-2 text-sm rounded-md bg-green-50 border border-green-200 text-green-800 px-3 py-2"
              >
                Te enviamos un enlace a tu correo para restablecerla.
              </div>
            ) : null}

            {err ? (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-2 text-sm rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2"
              >
                {err}
              </div>
            ) : null}

            {!sent ? (
              <form onSubmit={onSubmit} className="space-y-2.5">
                <input
                  className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
                  type="email"
                  placeholder="Tu correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button
                  disabled={loading}
                  className="w-full p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
                >
                  {loading ? "Enviando..." : "Enviar enlace"}
                </button>

                <p className="text-xs text-[var(--muted)] mt-1">
                  Volver a{" "}
                  <Link
                    href="/signin"
                    className="underline underline-offset-2 hover:opacity-80"
                  >
                    iniciar sesión
                  </Link>
                  .
                </p>
              </form>
            ) : (
              <div className="text-sm text-[var(--muted)]">
                <p className="mb-3">
                  Si no ves el correo en unos minutos, intenta nuevamente o
                  verifica la carpeta de spam.
                </p>
                <Link
                  href="/signin"
                  className="inline-block px-3 py-2 rounded-xl ring-1 ring-[var(--border)] hover:bg-[var(--accent)] transition"
                >
                  Volver al inicio de sesión
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
