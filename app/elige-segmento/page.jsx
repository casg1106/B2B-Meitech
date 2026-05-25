"use client";

import { useState } from "react";

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 inline-block align-[-2px]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

export default function EligeSegmentoPage() {
  const [enviando, setEnviando] = useState(false);
  const [seleccion, setSeleccion] = useState(null);
  const [err, setErr] = useState("");

  async function guardar() {
    setErr("");
    if (!seleccion) {
      setErr("Selecciona una opción para continuar.");
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/auth/registration-segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ registrationSegment: seleccion }),
      });

      if (!res.ok) {
        const j = await res.text();
        let msg = "No se pudo guardar";
        try {
          const data = j ? JSON.parse(j) : null;
          msg = data?.error || msg;
        } catch {}
        throw new Error(msg);
      }

      window.location.href = "/postlogin";
    } catch (e) {
      setErr(e.message || "Error al guardar");
      setEnviando(false);
    }
  }

  return (
    <main className="bg-[var(--bg)] text-[var(--text)]">
      <section
        className="max-w-3xl mx-auto px-4 md:px-6 py-12"
        aria-busy={enviando}
      >
        <h1 className="font-extrabold text-3xl md:text-5xl mb-2 text-center">
          Segmento del evento
        </h1>
        <p className="text-center text-[var(--muted)] mb-8 max-w-xl mx-auto text-sm md:text-base">
          Indica en cuál de estas dos vertientes participas. Lo usamos para
          orientar el matchmaking y la logística.
        </p>

        {err && (
          <div
            role="alert"
            className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-800 px-3 py-2 text-sm"
          >
            {err}
          </div>
        )}

        {enviando ? (
          <div
            className="rounded-2xl ring-1 ring-[var(--border)] bg-white/70 p-6 text-center shadow-sm"
            aria-live="polite"
          >
            <div className="inline-flex items-center gap-2 text-base font-medium">
              <Spinner />
              Guardando…
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <SegmentCard
                label="Piezas inyectadas"
                active={seleccion === "INJECTED_PARTS"}
                onClick={() => setSeleccion("INJECTED_PARTS")}
              />
              <SegmentCard
                label="Casting"
                active={seleccion === "CASTING"}
                onClick={() => setSeleccion("CASTING")}
              />
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={guardar}
                className="px-8 py-3 rounded-xl bg-black text-white font-semibold text-sm hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                Continuar
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function SegmentCard({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-xl ring-1 ring-[var(--border)] bg-white/70 p-6 transition text-left min-h-[5rem]",
        "hover:bg-[var(--accent)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]",
        active ? "ring-[var(--accent)] bg-[var(--accent)]/50" : "",
      ].join(" ")}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-lg">{label}</span>
        {active ? (
          <span className="text-xs px-2 py-0.5 rounded-full bg-black/80 text-white">
            Seleccionado
          </span>
        ) : null}
      </div>
    </button>
  );
}
