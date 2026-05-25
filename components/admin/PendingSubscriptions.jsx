"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

export default function PendingSubscriptions({ initialUsers }) {
    const router = useRouter();
    const [users, setUsers] = useState(initialUsers);
    const [loading, setLoading] = useState(null);

    const activateSubscription = async (userId, userName, userEmail) => {
        if (!confirm(`¿Activar suscripción para ${userName || userEmail}?`)) {
            return;
        }

        setLoading(userId);
        try {
            const { ok } = await fetchJson(`/api/admin/usuarios/${userId}/suscripcion`, {
                method: "POST",
            });

            if (ok) {
                setUsers((prev) => prev.filter((u) => u.id !== userId));
                router.refresh();
            } else {
                alert("Error al activar suscripción");
            }
        } catch (err) {
            alert("Error al activar suscripción");
        } finally {
            setLoading(null);
        }
    };

    const getRoleBadge = (role) => {
        if (role === "EXHIBITOR") {
            return (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                    Expositor
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                Proveedor Externo
            </span>
        );
    };

    if (users.length === 0) {
        return (
            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                        🎉 Suscripciones Pendientes
                    </h3>
                    <div className="text-center py-6 text-gray-500">
                        No hay suscripciones pendientes de activación
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white shadow rounded-lg border-2 border-orange-200">
            <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            ⚠️ Suscripciones Pendientes
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Exhibidores y proveedores que requieren activación de suscripción
                        </p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                        {users.length} pendiente{users.length !== 1 ? "s" : ""}
                    </span>
                </div>
                <div className="flow-root mt-6">
                    <ul className="-my-5 divide-y divide-gray-200">
                        {users.map((user) => (
                            <li key={user.id} className="py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {user.name || "Sin nombre"}
                                                </p>
                                                <p className="text-sm text-gray-500 truncate">
                                                    {user.email}
                                                </p>
                                                {user.CompanyProfile?.companyName && (
                                                    <p className="text-xs text-gray-400 truncate mt-0.5">
                                                        {user.CompanyProfile.companyName}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex-shrink-0">
                                                {getRoleBadge(user.role)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <button
                                            onClick={() =>
                                                activateSubscription(
                                                    user.id,
                                                    user.name,
                                                    user.email
                                                )
                                            }
                                            disabled={loading === user.id}
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                                        >
                                            {loading === user.id ? (
                                                "Activando..."
                                            ) : (
                                                <>
                                                    <svg
                                                        className="-ml-1 mr-2 h-4 w-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M5 13l4 4L19 7"
                                                        />
                                                    </svg>
                                                    Activar Suscripción
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

