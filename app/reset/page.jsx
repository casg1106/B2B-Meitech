"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";
import { fetchJson } from "@/lib/core/http";

function ResetForm() {
  const search = useSearchParams();
  const router = useRouter();
  const token = search.get("token") || "";
  const [password, setPassword] = useState("");
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { ok, data } = await fetchJson("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      if (!ok) {
        throw new Error(data?.error || "No se pudo restablecer.");
      }

      setOk(true);
      // redirige después de un momento
      setTimeout(() => router.push("/signin?reset=ok"), 1000);
    } catch (e) {
      setErr(e.message || "No se pudo restablecer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section
        className="
    reset-mobile-center
    max-w-5xl mx-auto px-4 md:px-6
    min-h-[calc(100vh-96px)]
    pt-10 md:pt-16
    grid place-items-start md:place-items-center
  "
      >
        <div className="w-full text-center">
          {/* Título */}
          <h1 className="font-extrabold tracking-tight mb-2 md:mb-3 text-3xl md:text-5xl leading-tight">
            <span className="relative inline-block pb-1">
              Nueva contraseña
              <span
                aria-hidden
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[4px] w-48 bg-[var(--accent)] rounded-sm"
              />
            </span>
          </h1>

          <p className="mx-auto max-w-[18rem] md:max-w-xl text-sm md:text-base text-[var(--muted)] mb-6 md:mb-8">
            Escribe tu nueva contraseña (mínimo 8 caracteres).
          </p>

          {/* Card */}
          <div className="max-w-sm mx-auto text-left rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
            {!token ? (
              <div className="space-y-3">
                <p
                  role="alert"
                  className="text-sm rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2"
                >
                  Token inválido o faltante.
                </p>
                <Link
                  href="/reset-request"
                  className="inline-block w-full text-center p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
                >
                  Pedir un nuevo enlace
                </Link>
              </div>
            ) : ok ? (
              <div className="space-y-3">
                <p
                  role="status"
                  className="text-sm rounded-md bg-green-50 border border-green-200 text-green-800 px-3 py-2"
                >
                  Contraseña actualizada. Ya puedes iniciar sesión.
                </p>
                <Link
                  href="/signin"
                  className="inline-block w-full text-center p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
                >
                  Ir a iniciar sesión
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-3">
                <input
                  className="w-full p-2.5 rounded-xl ring-1 ring-[var(--border)] bg-transparent text-sm"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {err && (
                  <p
                    role="alert"
                    className="text-sm rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2"
                  >
                    {err}
                  </p>
                )}
                <button
                  disabled={loading}
                  className="w-full p-2.5 rounded-xl bg-black text-white font-semibold text-sm"
                >
                  {loading ? "Guardando..." : "Guardar"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ResetPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetForm />
    </Suspense>
  );
}
