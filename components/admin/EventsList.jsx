"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

export default function EventsList({ initialEvents }) {
    const router = useRouter();
    const [events, setEvents] = useState(initialEvents);
    const [loading, setLoading] = useState(null);

    const activateEvent = async (eventId, eventName) => {
        if (!confirm(`¿Activar el evento "${eventName}"? Esto desactivará el evento actual.`)) {
            return;
        }

        setLoading(eventId);
        try {
            const { ok } = await fetchJson(`/api/admin/eventos/${eventId}/activar`, {
                method: "POST",
            });

            if (ok) {
                router.refresh();
            } else {
                alert("Error al activar evento");
            }
        } catch (err) {
            alert("Error al activar evento");
        } finally {
            setLoading(null);
        }
    };

    const archiveEvent = async (eventId, eventName) => {
        if (!confirm(`¿Archivar el evento "${eventName}"?`)) {
            return;
        }

        setLoading(eventId);
        try {
            const { ok } = await fetchJson(`/api/admin/eventos/${eventId}/archivar`, {
                method: "POST",
            });

            if (ok) {
                router.refresh();
            } else {
                alert("Error al archivar evento");
            }
        } catch (err) {
            alert("Error al archivar evento");
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Evento
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fechas
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Estado
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usuarios
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acciones
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {events.map((event) => (
                        <tr key={event.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                    {event.name}
                                </div>
                                <div className="text-sm text-gray-500">{event.location}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                    {new Date(event.startDate).toLocaleDateString("es-MX")}
                                </div>
                                <div className="text-sm text-gray-500">
                                    al {new Date(event.endDate).toLocaleDateString("es-MX")}
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                {event.isActive ? (
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        Activo
                                    </span>
                                ) : (
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                        Inactivo
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {event._count.Users} usuarios
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex justify-end space-x-2">
                                    {!event.isActive && (
                                        <button
                                            onClick={() => activateEvent(event.id, event.name)}
                                            disabled={loading === event.id}
                                            className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                        >
                                            Activar
                                        </button>
                                    )}
                                    {!event.isActive && (
                                        <button
                                            onClick={() => archiveEvent(event.id, event.name)}
                                            disabled={loading === event.id}
                                            className="text-orange-600 hover:text-orange-900 disabled:opacity-50"
                                        >
                                            Archivar
                                        </button>
                                    )}
                                    <button
                                        onClick={() => router.push(`/admin/eventos/${event.id}/migrar`)}
                                        className="text-purple-600 hover:text-purple-900"
                                    >
                                        Migrar
                                    </button>
                                    <button
                                        onClick={() => router.push(`/admin/eventos/${event.id}/editar`)}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        Editar
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {events.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No hay eventos creados
                </div>
            )}
        </div>
    );
}

