// components/proveedor-ui/InviteModal.jsx
"use client";

import { useState, useEffect } from "react";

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

// Group slots by date
function groupSlotsByDate(slots) {
    const groups = {};
    slots.forEach((slot) => {
        const dateKey = new Date(slot.startsAt).toDateString();
        if (!groups[dateKey]) {
            groups[dateKey] = {
                date: slot.startsAt,
                label: formatDate(slot.startsAt),
                slots: [],
            };
        }
        groups[dateKey].slots.push(slot);
    });
    return Object.values(groups);
}

export default function InviteModal({ lead, onClose, onSuccess }) {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchSlots();
    }, []);

    const fetchSlots = async () => {
        try {
            const res = await fetch("/api/vendor/invitations");
            const data = await res.json();
            setSlots(data.slots || []);
        } catch (err) {
            setError("Error al cargar horarios disponibles");
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!selectedSlot) {
            setError("Selecciona un horario");
            return;
        }

        setSending(true);
        setError("");

        try {
            const res = await fetch("/api/vendor/invitations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    buyerId: lead.id,
                    slotId: selectedSlot.id,
                    message: message.trim() || null,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al enviar invitación");
            }

            onSuccess?.();
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    const groupedSlots = groupSlotsByDate(slots);

    return (
        <div
            className="fixed inset-0 z-[100] grid place-items-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900">
                                Invitar a reunión
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                {lead.name}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 p-1"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                    {error && (
                        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <svg className="animate-spin h-8 w-8 text-[var(--accent)]" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                            </svg>
                        </div>
                    ) : slots.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p>No tienes horarios configurados.</p>
                            <p className="text-sm mt-1">Tus slots aún no han sido generados.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Slot Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Selecciona un horario disponible
                                </label>
                                {!slots.some(s => s.isAvailable) && (
                                    <div className="mb-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
                                        Todos tus horarios están ocupados.
                                    </div>
                                )}
                                <div className="space-y-4">
                                    {groupedSlots.map((group) => (
                                        <div key={group.date}>
                                            <div className="text-sm font-semibold text-gray-600 mb-2 capitalize">
                                                {group.label}
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                {group.slots.map((slot) => {
                                                    const isAvailable = slot.isAvailable !== false;
                                                    return (
                                                        <button
                                                            key={slot.id}
                                                            type="button"
                                                            disabled={!isAvailable}
                                                            onClick={() => isAvailable && setSelectedSlot(slot)}
                                                            className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition ${
                                                                !isAvailable
                                                                    ? "border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed line-through"
                                                                    : selectedSlot?.id === slot.id
                                                                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-gray-900"
                                                                        : "border-gray-200 hover:border-[var(--accent)] text-gray-700 cursor-pointer"
                                                            }`}
                                                            title={isAvailable ? "Disponible" : "Ocupado"}
                                                        >
                                                            {formatTime(slot.startsAt)}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Message (optional) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Mensaje (opcional)
                                </label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Escribe un mensaje para el comprador..."
                                    rows={3}
                                    maxLength={500}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                                />
                                <p className="mt-1 text-xs text-gray-400">
                                    {message.length}/500 caracteres
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={sending || !selectedSlot || loading}
                        className="px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {sending ? "Enviando..." : "Enviar invitación"}
                    </button>
                </div>
            </div>
        </div>
    );
}

