"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";
import { registrationSegmentLabel } from "@/lib/auth/registrationSegment";

export default function UsersTable({ users }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isPending, startTransition] = useTransition();

    const toggleSubscription = async (userId, currentStatus) => {
        if (!confirm(`¿Confirmar ${currentStatus ? "desactivar" : "activar"} suscripción?`)) {
            return;
        }

        setLoading(true);
        try {
            const { ok } = await fetchJson(`/api/admin/usuarios/${userId}/suscripcion`, {
                method: "POST",
            });

            if (ok) {
                startTransition(() => {
                    router.refresh();
                });
            } else {
                alert("Error al actualizar suscripción");
            }
        } catch (err) {
            alert("Error al actualizar suscripción");
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (userId, userEmail) => {
        if (!confirm(`¿Estás seguro de eliminar al usuario "${userEmail}"?\n\nEsta acción no se puede deshacer y eliminará:\n- Perfil de empresa\n- Ofertas de vendedor\n- Respuestas de matchmaking\n- Citas agendadas`)) {
            return;
        }

        setLoading(true);
        try {
            const { ok, data } = await fetchJson(`/api/admin/usuarios/${userId}`, {
                method: "DELETE",
            });

            if (ok) {
                alert(`Usuario ${data.email} eliminado correctamente`);
                startTransition(() => {
                    router.refresh();
                });
            } else {
                alert(data?.error || "Error al eliminar usuario");
            }
        } catch (err) {
            alert("Error al eliminar usuario");
        } finally {
            setLoading(false);
        }
    };

    const getRoleBadgeColor = (role) => {
        const colors = {
            ADMIN: "bg-purple-100 text-purple-800",
            BUYER: "bg-blue-100 text-blue-800",
            EXHIBITOR: "bg-green-100 text-green-800",
            EXTERNAL_VENDOR: "bg-yellow-100 text-yellow-800",
        };
        return colors[role] || "bg-gray-100 text-gray-800";
    };

    const getRoleLabel = (role) => {
        const labels = {
            ADMIN: "Admin",
            BUYER: "Comprador",
            EXHIBITOR: "Expositor",
            EXTERNAL_VENDOR: "Proveedor Externo",
        };
        return labels[role] || role;
    };

    return (
        <div className="overflow-x-auto relative">
            {isPending && (
                <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-lg">
                        <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Actualizando...
                    </div>
                </div>
            )}
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usuario
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Rol
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Segmento
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Suscrito
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Verificado
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fecha Registro
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acciones
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td className="px-6 py-4">
                                <div className="text-sm font-medium text-gray-900">
                                    {user.name || "Sin nombre"}
                                </div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                                {user.CompanyProfile?.companyName && (
                                    <div className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        {user.CompanyProfile.companyName}
                                    </div>
                                )}
                                {user.CompanyProfile?.details && (
                                    <div
                                        className="text-xs text-gray-500 mt-1 line-clamp-2"
                                        title={user.CompanyProfile.details}
                                    >
                                        {user.CompanyProfile.details}
                                    </div>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeColor(
                                        user.role
                                    )}`}
                                >
                                    {getRoleLabel(user.role)}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {user.role === "ADMIN" ? (
                                    <span className="text-gray-400">—</span>
                                ) : registrationSegmentLabel(user.registrationSegment) ? (
                                    registrationSegmentLabel(user.registrationSegment)
                                ) : (
                                    <span className="text-amber-600" title="Pendiente al iniciar sesión">
                                        Pendiente
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                {user.role === "EXTERNAL_VENDOR" || user.role === "EXHIBITOR" ? (
                                    <span
                                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            user.subscribed
                                                ? "bg-green-100 text-green-800"
                                                : "bg-red-100 text-red-800"
                                        }`}
                                    >
                                        {user.subscribed ? "Sí" : "No"}
                                    </span>
                                ) : (
                                    <span className="text-sm text-gray-400">N/A</span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        user.emailVerified
                                            ? "bg-green-100 text-green-800"
                                            : "bg-gray-100 text-gray-800"
                                    }`}
                                >
                                    {user.emailVerified ? "Sí" : "No"}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(user.createdAt).toLocaleDateString("es-MX")}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex justify-end space-x-2">
                                    {(user.role === "EXTERNAL_VENDOR" || user.role === "EXHIBITOR") && (
                                        <button
                                            onClick={() => toggleSubscription(user.id, user.subscribed)}
                                            disabled={loading}
                                            className={`${
                                                user.subscribed
                                                    ? "text-red-600 hover:text-red-900"
                                                    : "text-green-600 hover:text-green-900"
                                            } disabled:opacity-50`}
                                        >
                                            {user.subscribed ? "Desactivar" : "Activar"}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => router.push(`/admin/usuarios/${user.id}/editar`)}
                                        disabled={loading}
                                        className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                                    >
                                        Editar
                                    </button>
                                    {user.role !== "ADMIN" && (
                                        <button
                                            onClick={() => deleteUser(user.id, user.email)}
                                            disabled={loading}
                                            className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                        >
                                            Eliminar
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {users.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No se encontraron usuarios
                </div>
            )}
        </div>
    );
}

