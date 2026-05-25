"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { fetchJson } from "@/lib/core/http";
import ScheduleModal from "@/components/matchmaking-ui/ScheduleModal";

export default function PerfilPage() {
    const params = useParams();
    const userId = params.id;

    const [loading, setLoading] = useState(true);
    const [perfil, setPerfil] = useState(null);
    const [err, setErr] = useState("");
    const [showSchedule, setShowSchedule] = useState(false);
    const [selectedOffering, setSelectedOffering] = useState(null);

    useEffect(() => {
        let ignore = false;
        (async () => {
            setLoading(true);
            setErr("");
            try {
                if (!userId) {
                    setErr("ID de usuario no válido.");
                    setLoading(false);
                    return;
                }

                const { ok, data } = await fetchJson(`/api/perfil/${userId}`);

                if (!ok) {
                    const msg = (data && data.error) || "No encontrado";
                    if (!ignore) setErr(msg);
                    return;
                }

                if (!ignore) setPerfil(data?.perfil || null);
            } catch {
                if (!ignore) setErr("Error al cargar el perfil.");
            } finally {
                if (!ignore) setLoading(false);
            }
        })();
        return () => {
            ignore = true;
        };
    }, [userId]);

    const productosUnicos = useMemo(() => {
        const arr = perfil?.productosServicios || [];
        return Array.from(new Set(arr.filter(Boolean)));
    }, [perfil]);

    const direccionFmt = `${perfil?.direccion || ""}${
        perfil?.cp ? `, CP ${perfil.cp}` : ""
    }`.trim();

    function handleScheduleClick() {
        // Si hay offerings, usar el primero por defecto
        if (perfil?.offerings && perfil.offerings.length > 0) {
            setSelectedOffering(perfil.offerings[0]);
            setShowSchedule(true);
        }
    }

    const roleText =
        perfil?.role === "EXHIBITOR" ? "Exhibidor" : "Proveedor Externo";

    return (
        <main className="bg-[var(--bg)] text-[var(--text)] min-h-screen">
            <section className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
                <h1 className="font-extrabold tracking-tight mb-8 text-3xl md:text-5xl leading-tight text-center md:text-left">
                    <span className="relative inline-block pb-1">
                        Perfil de la empresa
                        <span
                            aria-hidden
                            className="absolute bottom-0 left-1/2 md:left-0 -translate-x-1/2 md:translate-x-0 h-[4px] w-48 md:w-64 bg-[var(--accent)] rounded-sm"
                        />
                    </span>
                </h1>

                {loading ? (
                    <div className="max-w-3xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
                        Cargando…
                    </div>
                ) : err ? (
                    <div className="max-w-3xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/60 backdrop-blur p-4 md:p-5 shadow-sm">
                        {err}
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto rounded-2xl ring-1 ring-[var(--border)] bg-white/70 backdrop-blur shadow-md overflow-hidden">
                        {/* Header con avatar + chips + botón de agendar */}
                        <div className="px-5 md:px-6 py-4 border-b border-[var(--border)] bg-white/60">
                            <div className="flex items-start gap-3">
                                <div className="h-12 w-12 rounded-full bg-[var(--accent)] text-black font-bold grid place-items-center text-xl">
                                    {getInitials(perfil?.empresa)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xl font-bold leading-tight capitalize">
                                        {perfil?.empresa || "—"}
                                    </p>
                                    <p className="text-sm text-[var(--muted)] mt-1">
                                        {roleText}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2 items-center">
                                <Pill>{perfil?.sector || "—"}</Pill>
                                <Pill>{perfil?.volumen || "—"}</Pill>
                                {perfil?.offerings &&
                                    perfil.offerings.length > 0 && (
                                        <button
                                            onClick={handleScheduleClick}
                                            className="ml-auto px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-black font-semibold rounded-lg transition-colors"
                                        >
                                            Agendar Cita
                                        </button>
                                    )}
                            </div>
                        </div>

                        {/* Cuerpo en dos columnas */}
                        <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
                            <div className="space-y-4 pr-0 md:pr-6 pb-4 md:pb-0">
                                <Field label="Teléfono" value={perfil?.telefono} />
                                <Field label="Dirección" value={direccionFmt || "—"} />
                                <Field label="Ciudad" value={perfil?.ciudad} />
                            </div>
                            <div className="space-y-4 pl-0 md:pl-6 pt-4 md:pt-0">
                                <Field label="Sector" value={perfil?.sector} cap />
                                <Field
                                    label="Volumen de producción"
                                    value={perfil?.volumen}
                                    cap
                                />
                                <Field label="Estado" value={perfil?.estado} />
                            </div>
                        </div>

                        {/* Productos / Servicios */}
                        <div className="px-5 md:px-6 pb-5">
                            <p className="text-xs text-[var(--muted)] mb-2">
                                Productos / Servicios
                            </p>
                            {productosUnicos.length ? (
                                <div className="flex flex-wrap gap-2">
                                    {productosUnicos.map((s) => (
                                        <Pill key={s} soft>
                                            {s}
                                        </Pill>
                                    ))}
                                </div>
                            ) : (
                                <p>—</p>
                            )}
                        </div>

                        {/* Descripción (qué ofrece) */}
                        {perfil?.details && (
                            <div className="px-5 md:px-6 pb-5 border-t border-[var(--border)] pt-5">
                                <p className="text-xs text-[var(--muted)] mb-2">
                                    Descripción (qué ofrece)
                                </p>
                                <p className="text-sm text-[var(--text)] whitespace-pre-wrap">
                                    {perfil.details}
                                </p>
                            </div>
                        )}

                        {/* Información de contacto de offerings */}
                        {perfil?.offerings && perfil.offerings.length > 0 && (
                            <div className="px-5 md:px-6 pb-5 border-t border-[var(--border)] pt-5">
                                <p className="text-sm font-semibold mb-3">
                                    Contacto para citas
                                </p>
                                {perfil.offerings.map((offering, idx) => (
                                    <div key={offering.id} className={idx > 0 ? "mt-3 pt-3 border-t border-[var(--border)]" : ""}>
                                        {offering.contactName && (
                                            <p className="text-sm">
                                                <span className="text-[var(--muted)]">
                                                    Nombre:
                                                </span>{" "}
                                                {offering.contactName}
                                            </p>
                                        )}
                                        {offering.contactEmail && (
                                            <p className="text-sm">
                                                <span className="text-[var(--muted)]">
                                                    Email:
                                                </span>{" "}
                                                {offering.contactEmail}
                                            </p>
                                        )}
                                        {offering.contactPhone && (
                                            <p className="text-sm">
                                                <span className="text-[var(--muted)]">
                                                    Teléfono:
                                                </span>{" "}
                                                {offering.contactPhone}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>

            {showSchedule && selectedOffering && (
                <ScheduleModal
                    vendorOfferingId={selectedOffering.id}
                    companyName={perfil?.empresa}
                    contactName={selectedOffering.contactName}
                    onClose={() => setShowSchedule(false)}
                />
            )}
        </main>
    );
}

function Field({ label, value, strong, mono, cap }) {
    return (
        <div>
            <p className="text-xs text-[var(--muted)] mb-1">{label}</p>
            <p
                className={[
                    strong ? "font-semibold text-lg" : "",
                    mono ? "font-mono text-sm" : "",
                    cap ? "capitalize" : "",
                ].join(" ")}
            >
                {value || "—"}
            </p>
        </div>
    );
}

function Pill({ children, soft }) {
    return (
        <span
            className={
                "inline-flex items-center rounded-full px-2.5 py-1 text-xs " +
                (soft
                    ? "bg-[var(--accent)]/40 text-black"
                    : "bg-[var(--accent)] text-black font-medium")
            }
        >
            {children}
        </span>
    );
}

function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "EQ";
    const first = parts[0][0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
}

