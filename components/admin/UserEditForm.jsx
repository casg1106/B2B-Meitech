"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

export default function UserEditForm({ user }) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "BUYER",
        subscribed: user.subscribed || false,
        profileOk: user.profileOk || false,
        emailVerified: !!user.emailVerified,
        registrationSegment: user.registrationSegment || "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            const { ok, data } = await fetchJson(`/api/admin/usuarios/${user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (ok) {
                setSuccess(true);
                setTimeout(() => {
                    router.push("/admin/usuarios");
                }, 1500);
            } else {
                setError(data?.error || "Error al actualizar usuario");
            }
        } catch (err) {
            setError("Error al actualizar usuario");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="rounded-md bg-red-50 p-4">
                    <p className="text-sm text-red-800">{error}</p>
                </div>
            )}

            {success && (
                <div className="rounded-md bg-green-50 p-4">
                    <p className="text-sm text-green-800">
                        Usuario actualizado correctamente. Redirigiendo...
                    </p>
                </div>
            )}

            <div>
                <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                >
                    Nombre
                </label>
                <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
            </div>

            <div>
                <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                >
                    Email
                </label>
                <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
            </div>

            <div>
                <label
                    htmlFor="role"
                    className="block text-sm font-medium text-gray-700"
                >
                    Rol
                </label>
                <select
                    name="role"
                    id="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                    <option value="BUYER">Comprador</option>
                    <option value="EXHIBITOR">Expositor</option>
                    <option value="EXTERNAL_VENDOR">Proveedor Externo</option>
                    <option value="ADMIN">Admin</option>
                </select>
            </div>

            <div>
                <label
                    htmlFor="registrationSegment"
                    className="block text-sm font-medium text-gray-700"
                >
                    Segmento (piezas inyectadas / casting)
                </label>
                <select
                    name="registrationSegment"
                    id="registrationSegment"
                    value={formData.registrationSegment}
                    onChange={handleChange}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                    <option value="">Sin definir</option>
                    <option value="INJECTED_PARTS">Piezas inyectadas</option>
                    <option value="CASTING">Casting</option>
                </select>
                <p className="mt-1 text-xs text-gray-500">
                    Obligatorio para usuarios que no sean admin; si queda vacío,
                    al iniciar sesión se pedirá elegir segmento.
                </p>
            </div>

            <div className="space-y-4">
                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            type="checkbox"
                            name="subscribed"
                            id="subscribed"
                            checked={formData.subscribed}
                            onChange={handleChange}
                            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label
                            htmlFor="subscribed"
                            className="font-medium text-gray-700"
                        >
                            Suscripción activa
                        </label>
                        <p className="text-gray-500">
                            Marcar si el usuario ha pagado su suscripción (solo para
                            expositores y proveedores externos)
                        </p>
                    </div>
                </div>

                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            type="checkbox"
                            name="profileOk"
                            id="profileOk"
                            checked={formData.profileOk}
                            onChange={handleChange}
                            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label
                            htmlFor="profileOk"
                            className="font-medium text-gray-700"
                        >
                            Perfil completo
                        </label>
                        <p className="text-gray-500">
                            Indica si el perfil de empresa está completo
                        </p>
                    </div>
                </div>

                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            type="checkbox"
                            name="emailVerified"
                            id="emailVerified"
                            checked={formData.emailVerified}
                            onChange={handleChange}
                            className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label
                            htmlFor="emailVerified"
                            className="font-medium text-gray-700"
                        >
                            Email verificado
                        </label>
                        <p className="text-gray-500">
                            Marcar si el email del usuario está verificado
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-3">
                <button
                    type="button"
                    onClick={() => router.push("/admin/usuarios")}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {loading ? "Guardando..." : "Guardar cambios"}
                </button>
            </div>
        </form>
    );
}

