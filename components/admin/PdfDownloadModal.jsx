"use client";

import { useState } from "react";
import { fetchJson } from "@/lib/core/http";

export default function PdfDownloadModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);
    const [showAllReady, setShowAllReady] = useState(false);

    const openModal = async () => {
        setLoading(true);
        setIsOpen(true);
        
        const { ok, data: statusData } = await fetchJson("/api/admin/pdf/status");
        
        if (ok) {
            setData(statusData);
        }
        setLoading(false);
    };

    const closeModal = () => {
        setIsOpen(false);
        setData(null);
        setShowAllReady(false);
    };

    const downloadPdf = () => {
        window.open("/api/admin/pdf", "_blank");
        closeModal();
    };

    const totalPending = data
        ? data.pendingProfile.count + data.pendingSubscription.count + data.exhibitorsPending.count
        : 0;

    const getRoleLabel = (role) => {
        const labels = {
            EXHIBITOR: "Exhibidor",
            EXTERNAL_VENDOR: "Proveedor Externo",
        };
        return labels[role] || role;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("es-MX", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <>
            <button
                onClick={openModal}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
                <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                </svg>
                Generar PDF con QR
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                Generar PDF con Códigos QR
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            ) : data ? (
                                <div className="space-y-6">
                                    {/* Usuarios listos */}
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <h3 className="font-semibold text-green-800">
                                                {data.ready.count} usuario{data.ready.count !== 1 ? "s" : ""} listo{data.ready.count !== 1 ? "s" : ""} para PDF
                                            </h3>
                                        </div>
                                        {data.ready.count > 0 && (
                                            <div className="text-sm text-green-700">
                                                {(showAllReady ? data.ready.users : data.ready.users.slice(0, 5)).map((u) => (
                                                    <div key={u.id} className="flex items-center gap-2 py-1">
                                                        <span className="font-medium">{u.companyName || u.name}</span>
                                                        <span className="text-green-600 text-xs px-1.5 py-0.5 bg-green-100 rounded">
                                                            {getRoleLabel(u.role)}
                                                        </span>
                                                    </div>
                                                ))}
                                                {data.ready.count > 5 && (
                                                    <button
                                                        onClick={() => setShowAllReady(!showAllReady)}
                                                        className="text-green-600 hover:text-green-800 mt-1 flex items-center gap-1 transition-colors"
                                                    >
                                                        <svg
                                                            className={`w-4 h-4 transition-transform ${showAllReady ? "rotate-180" : ""}`}
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                        </svg>
                                                        {showAllReady ? "Ver menos" : `+ ${data.ready.count - 5} más...`}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Usuarios pendientes */}
                                    {totalPending > 0 && (
                                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                </svg>
                                                <h3 className="font-semibold text-amber-800">
                                                    {totalPending} usuario{totalPending !== 1 ? "s" : ""} pendiente{totalPending !== 1 ? "s" : ""}
                                                </h3>
                                            </div>

                                            <div className="space-y-4">
                                                {/* Proveedores sin suscripción */}
                                                {data.pendingSubscription.count > 0 && (
                                                    <div>
                                                        <h4 className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                                            </svg>
                                                            Sin suscripción ({data.pendingSubscription.count})
                                                        </h4>
                                                        <div className="bg-white rounded border border-amber-100 divide-y divide-amber-100">
                                                            {data.pendingSubscription.users.map((u) => (
                                                                <div key={u.id} className="px-3 py-2 text-sm flex items-center justify-between">
                                                                    <div>
                                                                        <div className="font-medium text-gray-900">{u.name || "Sin nombre"}</div>
                                                                        <div className="text-gray-500 text-xs">{u.email}</div>
                                                                    </div>
                                                                    <div className="text-xs text-gray-400">
                                                                        {formatDate(u.createdAt)}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Proveedores suscritos sin perfil */}
                                                {data.pendingProfile.count > 0 && (
                                                    <div>
                                                        <h4 className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                            </svg>
                                                            Suscritos sin perfil completo ({data.pendingProfile.count})
                                                        </h4>
                                                        <div className="bg-white rounded border border-amber-100 divide-y divide-amber-100">
                                                            {data.pendingProfile.users.map((u) => (
                                                                <div key={u.id} className="px-3 py-2 text-sm flex items-center justify-between">
                                                                    <div>
                                                                        <div className="font-medium text-gray-900">{u.name || "Sin nombre"}</div>
                                                                        <div className="text-gray-500 text-xs">{u.email}</div>
                                                                    </div>
                                                                    <div className="text-xs text-gray-400">
                                                                        {formatDate(u.createdAt)}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Exhibidores sin perfil */}
                                                {data.exhibitorsPending.count > 0 && (
                                                    <div>
                                                        <h4 className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                            </svg>
                                                            Exhibidores sin perfil ({data.exhibitorsPending.count})
                                                        </h4>
                                                        <div className="bg-white rounded border border-amber-100 divide-y divide-amber-100">
                                                            {data.exhibitorsPending.users.map((u) => (
                                                                <div key={u.id} className="px-3 py-2 text-sm flex items-center justify-between">
                                                                    <div>
                                                                        <div className="font-medium text-gray-900">{u.name || "Sin nombre"}</div>
                                                                        <div className="text-gray-500 text-xs">{u.email}</div>
                                                                    </div>
                                                                    <div className="text-xs text-gray-400">
                                                                        {formatDate(u.createdAt)}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {data.ready.count === 0 && (
                                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                                            <svg className="w-12 h-12 text-red-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <p className="text-red-800 font-medium">No hay usuarios listos para generar el PDF</p>
                                            <p className="text-red-600 text-sm mt-1">
                                                Contacta a los usuarios pendientes para que completen sus perfiles.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : null}
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={downloadPdf}
                                disabled={loading || !data || data.ready.count === 0}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Descargar PDF ({data?.ready.count || 0})
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

