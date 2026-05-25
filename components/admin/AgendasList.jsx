"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AgendasDayCalendar from "./AgendasDayCalendar";

const ROLE_LABELS = {
    BUYER: "Comprador",
    EXTERNAL_VENDOR: "Proveedor",
    EXHIBITOR: "Expositor",
};

function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString("es-MX", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatDateShort(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
        month: "short",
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
                label: formatDateShort(slot.startsAt),
                slots: [],
            };
        }
        groups[dateKey].slots.push(slot);
    });
    return Object.values(groups).sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    );
}

// Group appointments by date for reminder message
function groupAppointmentsByDate(appointments) {
    const groups = {};
    appointments.forEach((apt) => {
        const date = new Date(apt.slotStartsAt);
        const dateKey = date.toDateString();
        if (!groups[dateKey]) {
            groups[dateKey] = {
                date: apt.slotStartsAt,
                label: date.toLocaleDateString("es-MX", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    timeZone: "America/Mexico_City",
                }),
                appointments: [],
            };
        }
        groups[dateKey].appointments.push(apt);
    });
    return Object.values(groups).sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    );
}

// Generate reminder message for WhatsApp
function generateReminderMessage(provider) {
    const { companyName, appointments } = provider;
    
    if (!appointments || appointments.length === 0) {
        return `Hola ${companyName},\n\nNo tienes citas agendadas por el momento.\n\nSaludos.`;
    }

    const groupedAppointments = groupAppointmentsByDate(appointments);
    
    let message = `Hola *${companyName}*,\n\n`;
    message += `Te recordamos tus citas agendadas para *Die Casting Expo México 2026*:\n\n`;

    groupedAppointments.forEach((group) => {
        // Capitalize first letter
        const dateLabel = group.label.charAt(0).toUpperCase() + group.label.slice(1);
        message += `📅 *${dateLabel}:*\n`;
        
        group.appointments.forEach((apt) => {
            const time = new Date(apt.slotStartsAt).toLocaleTimeString("es-MX", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "America/Mexico_City",
            });
            const buyerName = apt.buyerName || "Sin nombre";
            const mesa = apt.tableNumber ? ` (Mesa ${apt.tableNumber})` : "";
            message += `  • ${time} - ${buyerName}${mesa}\n`;
        });
        message += `\n`;
    });

    message += `📊 *Total: ${appointments.length} cita${appointments.length !== 1 ? "s" : ""} confirmada${appointments.length !== 1 ? "s" : ""}*\n\n`;
    message += `📍 Te esperamos en el Centro de Congresos QCC, Querétaro.\n\n`;
    message += `¿Dudas? Contáctanos.`;

    return message;
}

export default function AgendasList({
    providers,
    totalAppointments,
    totalSlots,
    totalBooked,
}) {
    const router = useRouter();
    const [resetting, setResetting] = useState(false);
    const [expandedProvider, setExpandedProvider] = useState(null);
    const [selectedProviderId, setSelectedProviderId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [copiedProvider, setCopiedProvider] = useState(null);
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
    });

    const copyReminder = async (e, provider) => {
        e.stopPropagation(); // Prevent expanding the row
        const message = generateReminderMessage(provider);
        
        try {
            await navigator.clipboard.writeText(message);
            setCopiedProvider(provider.id);
            setTimeout(() => setCopiedProvider(null), 2000);
        } catch (err) {
            // Fallback for older browsers
            const textarea = document.createElement("textarea");
            textarea.value = message;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
            setCopiedProvider(provider.id);
            setTimeout(() => setCopiedProvider(null), 2000);
        }
    };

    const handleReset = async () => {
        if (
            !confirm(
                "⚠️ ADVERTENCIA: Esto eliminará TODAS las citas agendadas y regenerará los slots de disponibilidad.\n\n¿Estás seguro de continuar?"
            )
        ) {
            return;
        }

        if (
            !confirm(
                "Esta acción NO se puede deshacer. Los compradores perderán sus citas.\n\n¿Confirmar reinicio total?"
            )
        ) {
            return;
        }

        setResetting(true);
        try {
            const res = await fetch("/api/admin/agendas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "reset" }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al reiniciar");
            }

            alert(
                `✅ Reinicio completado:\n- ${data.deletedAppointments} citas eliminadas\n- ${data.deletedSlots} slots eliminados\n- ${data.regeneratedOfferings} proveedores actualizados`
            );
            router.refresh();
        } catch (err) {
            alert("Error: " + err.message);
        } finally {
            setResetting(false);
        }
    };

    const filteredProviders = providers.filter(
        (p) =>
            p.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <span className="text-2xl">👥</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Proveedores
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        {providers.length}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <span className="text-2xl">📅</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Citas Agendadas
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        {totalAppointments}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <span className="text-2xl">⏰</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Slots Totales
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        {totalSlots}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <span className="text-2xl">✅</span>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Ocupación
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        {totalSlots > 0
                                            ? Math.round((totalBooked / totalSlots) * 100)
                                            : 0}
                                        %
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-white shadow rounded-lg p-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex-1 w-full sm:max-w-md">
                        <input
                            type="text"
                            placeholder="Buscar por empresa o email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <a
                            href="/api/admin/excel/cronograma"
                            download
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Descargar cronograma Excel
                        </a>
                        <button
                        onClick={handleReset}
                        disabled={resetting}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                    >
                        {resetting ? (
                            <>
                                <svg
                                    className="animate-spin h-4 w-4"
                                    viewBox="0 0 24 24"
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
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                    />
                                </svg>
                                Reiniciando...
                            </>
                        ) : (
                            <>
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                </svg>
                                Reiniciar Toda la Disponibilidad
                            </>
                        )}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-4">
                    <AgendasDayCalendar
                        providers={filteredProviders}
                        selectedProviderId={selectedProviderId}
                        selectedDate={selectedDate}
                        onChangeDate={setSelectedDate}
                        onSelectProvider={(providerId) => {
                            setSelectedProviderId(providerId);
                            setExpandedProvider(providerId);
                        }}
                    />
                </div>

                {/* Providers List */}
                <div className="bg-white shadow rounded-lg overflow-hidden xl:col-span-8">
                    <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                        <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                            <div className="text-sm text-gray-700">
                                {selectedProviderId
                                    ? `Viendo detalle: ${
                                          filteredProviders.find(
                                              (p) => p.id === selectedProviderId
                                          )?.companyName || "Proveedor"
                                      }`
                                    : "Sin proveedor seleccionado"}
                            </div>
                            <div className="text-xs text-gray-500">
                                Selecciona proveedor para resaltar sus bloques en el calendario.
                            </div>
                        </div>
                    </div>
                    <div className="divide-y divide-gray-200">
                    {filteredProviders.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No se encontraron proveedores
                        </div>
                    ) : (
                        filteredProviders.map((provider) => (
                            <div key={provider.id} className="hover:bg-gray-50">
                                {/* Provider Header */}
                                <button
                                    onClick={() => {
                                        const next =
                                            expandedProvider === provider.id
                                                ? null
                                                : provider.id;
                                        setExpandedProvider(next);
                                        setSelectedProviderId(next);
                                    }}
                                    className="w-full px-6 py-4 flex items-center justify-between text-left"
                                >
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <div className="font-medium text-gray-900">
                                                {provider.companyName}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {provider.user.email}
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                                provider.user.role === "EXHIBITOR"
                                                    ? "bg-orange-100 text-orange-800"
                                                    : "bg-purple-100 text-purple-800"
                                            }`}
                                        >
                                            {ROLE_LABELS[provider.user.role]}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {/* Copy Reminder Button */}
                                        {provider.appointments.length > 0 && (
                                            <button
                                                onClick={(e) => copyReminder(e, provider)}
                                                className={`p-2 rounded-lg transition-colors ${
                                                    copiedProvider === provider.id
                                                        ? "bg-green-100 text-green-600"
                                                        : "bg-gray-100 hover:bg-blue-100 text-gray-600 hover:text-blue-600"
                                                }`}
                                                title="Copiar recordatorio para WhatsApp"
                                            >
                                                {copiedProvider === provider.id ? (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                    </svg>
                                                )}
                                            </button>
                                        )}
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-gray-900">
                                                {provider.appointments.length} citas
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {provider.bookedSlots}/{provider.totalSlots}{" "}
                                                slots ocupados
                                            </div>
                                        </div>
                                        <svg
                                            className={`w-5 h-5 text-gray-400 transition-transform ${
                                                expandedProvider === provider.id
                                                    ? "rotate-180"
                                                    : ""
                                            }`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </div>
                                </button>

                                {/* Expanded Detail: Slots Grid + Appointments Table */}
                                {expandedProvider === provider.id && (
                                    <div className="px-6 pb-4 bg-gray-50 space-y-4">
                                        {/* Descripción de oferta */}
                                        {provider.details && (
                                            <div>
                                                <h4 className="text-sm font-medium text-gray-700 mb-2">
                                                    Descripción (qué ofrece)
                                                </h4>
                                                <p className="text-sm text-gray-600 whitespace-pre-wrap" title={provider.details}>
                                                    {provider.details.length > 200
                                                        ? `${provider.details.slice(0, 200)}…`
                                                        : provider.details}
                                                </p>
                                            </div>
                                        )}
                                        {/* Slots Grid */}
                                        {provider.slots && provider.slots.length > 0 && (
                                            <div>
                                                <h4 className="text-sm font-medium text-gray-700 mb-3">
                                                    Disponibilidad de Slots
                                                </h4>
                                                <div className="space-y-3">
                                                    {groupSlotsByDate(provider.slots).map((group) => (
                                                        <div key={group.date}>
                                                            <div className="text-xs font-semibold text-gray-500 mb-2 capitalize">
                                                                {group.label}
                                                            </div>
                                                            <div className="flex flex-wrap gap-1">
                                                                {group.slots.map((slot) => (
                                                                    <div
                                                                        key={slot.id}
                                                                        className={`px-2 py-1 rounded text-xs font-medium ${
                                                                            slot.isBooked
                                                                                ? "bg-red-100 text-red-700 border border-red-200"
                                                                                : "bg-green-100 text-green-700 border border-green-200"
                                                                        }`}
                                                                        title={slot.isBooked ? "Ocupado" : "Disponible"}
                                                                    >
                                                                        {formatTime(slot.startsAt)}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        <div className="w-3 h-3 rounded bg-green-100 border border-green-200"></div>
                                                        Disponible
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <div className="w-3 h-3 rounded bg-red-100 border border-red-200"></div>
                                                        Ocupado
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Appointments Table */}
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 mb-3">
                                                Citas Agendadas
                                            </h4>
                                            {provider.appointments.length === 0 ? (
                                                <p className="text-sm text-gray-500 py-2">
                                                    Sin citas agendadas
                                                </p>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full divide-y divide-gray-200">
                                                        <thead>
                                                            <tr>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Horario
                                                                </th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Comprador
                                                                </th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Servicio
                                                                </th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Mesa
                                                                </th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Nota
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-200 bg-white">
                                                            {provider.appointments.map((apt) => (
                                                                <tr key={apt.id}>
                                                                    <td className="px-3 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                                        <div className="font-medium">
                                                                            {formatDateTime(
                                                                                apt.slotStartsAt
                                                                            )}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            {formatTime(
                                                                                apt.slotStartsAt
                                                                            )}{" "}
                                                                            -{" "}
                                                                            {formatTime(
                                                                                apt.slotEndsAt
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-3 py-2 text-sm">
                                                                        <div className="font-medium text-gray-900">
                                                                            {apt.buyerName ||
                                                                                "Sin nombre"}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            {apt.buyerEmail}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-3 py-2 text-sm text-gray-700 capitalize">
                                                                        {apt.catalogTag?.replaceAll(
                                                                            "_",
                                                                            " "
                                                                        ) || "-"}
                                                                    </td>
                                                                    <td className="px-3 py-2 text-sm text-gray-700">
                                                                        {apt.tableNumber || "-"}
                                                                    </td>
                                                                    <td className="px-3 py-2 text-sm text-gray-500 max-w-xs truncate">
                                                                        {apt.note || "-"}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                    </div>
                </div>
            </div>
        </div>
    );
}

