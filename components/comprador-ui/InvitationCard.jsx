// components/comprador-ui/InvitationCard.jsx
"use client";

import { useState } from "react";

function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
}

function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function InvitationCard({ invitation, onRespond }) {
    const [responding, setResponding] = useState(false);
    const [error, setError] = useState("");

    const handleRespond = async (action) => {
        setResponding(true);
        setError("");

        try {
            const res = await fetch(`/api/invitations/${invitation.id}/respond`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al responder");
            }

            onRespond?.(action, invitation.id);
        } catch (err) {
            setError(err.message);
        } finally {
            setResponding(false);
        }
    };

    return (
        <div
            id={`invitation-card-${invitation.id}`}
            className="relative overflow-hidden rounded-xl border-2 border-[var(--accent)] bg-gradient-to-br from-[var(--accent)]/5 to-white shadow-lg"
        >
            {/* Badge de invitación */}
            <div className="absolute top-0 right-0 bg-[var(--accent)] text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
                ✉️ Invitación
            </div>

            <div className="p-6 pt-8">
                {/* Empresa */}
                <h3 className="text-xl font-extrabold text-gray-900 mb-1">
                    {invitation.vendor.companyName}
                </h3>

                {/* Ubicación */}
                {(invitation.vendor.city || invitation.vendor.state) && (
                    <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-3">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>
                            {invitation.vendor.city}
                            {invitation.vendor.city && invitation.vendor.state && ", "}
                            {invitation.vendor.state}
                        </span>
                    </div>
                )}

                {/* Horario propuesto */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                    <div className="text-sm font-semibold text-gray-600 mb-2">
                        Horario propuesto
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-2xl">📅</div>
                        <div>
                            <div className="font-bold text-gray-900 capitalize">
                                {formatDate(invitation.slot.startsAt)}
                            </div>
                            <div className="text-sm text-gray-600">
                                {formatTime(invitation.slot.startsAt)} - {formatTime(invitation.slot.endsAt)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Servicio */}
                {invitation.slot.catalogTag && (
                    <div className="mb-4">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium capitalize">
                            {invitation.slot.catalogTag.replaceAll("_", " ")}
                        </span>
                    </div>
                )}

                {/* Mensaje del proveedor */}
                {invitation.message && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                        <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
                            Mensaje del proveedor
                        </div>
                        <p className="text-sm text-gray-700 italic">
                            "{invitation.message}"
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                        {error}
                    </div>
                )}

                {/* Botones de acción */}
                <div className="flex gap-3">
                    <button
                        onClick={() => handleRespond("reject")}
                        disabled={responding}
                        className="flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition disabled:opacity-50"
                    >
                        Rechazar
                    </button>
                    <button
                        onClick={() => handleRespond("accept")}
                        disabled={responding}
                        className="flex-1 px-4 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {responding ? "Procesando..." : "Aceptar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

