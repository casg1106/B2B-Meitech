"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

export default function MigrationForm({ targetEvent, sourceEvents }) {
    const router = useRouter();
    const [sourceEventId, setSourceEventId] = useState("");
    const [includeUsers, setIncludeUsers] = useState(true);
    const [includeOfferings, setIncludeOfferings] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!sourceEventId) {
            setError("Selecciona un evento origen");
            return;
        }

        if (!includeUsers && !includeOfferings) {
            setError("Selecciona al menos una opción para migrar");
            return;
        }

        if (
            !confirm(
                `¿Confirmar migración? Esto ${
                    includeUsers ? "moverá usuarios" : ""
                }${includeUsers && includeOfferings ? " y " : ""}${
                    includeOfferings ? "copiará ofertas" : ""
                } al evento ${targetEvent.name}`
            )
        ) {
            return;
        }

        setLoading(true);
        try {
            const { ok, data } = await fetchJson(
                `/api/admin/eventos/${targetEvent.id}/migrar`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        sourceEventId,
                        includeUsers,
                        includeOfferings,
                    }),
                }
            );

            if (ok) {
                setSuccess(data.message || "Migración completada exitosamente");
                setTimeout(() => {
                    router.push("/admin/eventos");
                    router.refresh();
                }, 2000);
            } else {
                setError(data?.error || "Error al realizar la migración");
            }
        } catch (err) {
            setError("Error al realizar la migración");
        } finally {
            setLoading(false);
        }
    };

    const selectedEvent = sourceEvents.find((e) => e.id === sourceEventId);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="rounded-md bg-red-50 p-4">
                    <p className="text-sm text-red-800">{error}</p>
                </div>
            )}

            {success && (
                <div className="rounded-md bg-green-50 p-4">
                    <p className="text-sm text-green-800">{success}</p>
                </div>
            )}

            <div>
                <label
                    htmlFor="sourceEvent"
                    className="block text-sm font-medium text-gray-700"
                >
                    Evento Origen
                </label>
                <select
                    id="sourceEvent"
                    value={sourceEventId}
                    onChange={(e) => setSourceEventId(e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    disabled={loading}
                >
                    <option value="">Selecciona un evento...</option>
                    {sourceEvents.map((event) => (
                        <option key={event.id} value={event.id}>
                            {event.name} - {event._count.Users} usuarios, {event._count.VendorOfferings} ofertas
                        </option>
                    ))}
                </select>
            </div>

            {selectedEvent && (
                <div className="bg-gray-50 p-4 rounded-md">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">
                        Datos del evento origen:
                    </h4>
                    <dl className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <dt className="text-gray-500">Usuarios</dt>
                            <dd className="font-medium text-gray-900">
                                {selectedEvent._count.Users}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-gray-500">Ofertas de vendedores</dt>
                            <dd className="font-medium text-gray-900">
                                {selectedEvent._count.VendorOfferings}
                            </dd>
                        </div>
                    </dl>
                </div>
            )}

            <div className="space-y-4">
                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            type="checkbox"
                            id="includeUsers"
                            checked={includeUsers}
                            onChange={(e) => setIncludeUsers(e.target.checked)}
                            disabled={loading}
                            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label
                            htmlFor="includeUsers"
                            className="font-medium text-gray-700"
                        >
                            Migrar usuarios
                        </label>
                        <p className="text-gray-500">
                            Todos los usuarios del evento origen se moverán a este evento
                        </p>
                    </div>
                </div>

                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            type="checkbox"
                            id="includeOfferings"
                            checked={includeOfferings}
                            onChange={(e) => setIncludeOfferings(e.target.checked)}
                            disabled={loading}
                            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label
                            htmlFor="includeOfferings"
                            className="font-medium text-gray-700"
                        >
                            Copiar ofertas de vendedores
                        </label>
                        <p className="text-gray-500">
                            Se copiarán las ofertas de los vendedores que estén en este
                            evento
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-3">
                <button
                    type="button"
                    onClick={() => router.push("/admin/eventos")}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {loading ? "Migrando..." : "Iniciar Migración"}
                </button>
            </div>
        </form>
    );
}

