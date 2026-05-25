"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchJson } from "@/lib/core/http";

export default function CompanyEditForm({ userId, companyProfile }) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        companyName: companyProfile?.companyName || "",
        address: companyProfile?.address || "",
        postalCode: companyProfile?.postalCode || "",
        city: companyProfile?.city || "",
        state: companyProfile?.state || "",
        phone: companyProfile?.phone || "",
        sector: companyProfile?.sector || "",
        volume: companyProfile?.volume || "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.companyName.trim()) {
            setError("El nombre de la empresa es requerido");
            return;
        }

        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            const { profile } = await fetchJson(
                `/api/admin/usuarios/${userId}/empresa`,
                {
                    method: "PATCH",
                    body: JSON.stringify(formData),
                }
            );

            if (profile) {
                setSuccess(true);
                router.refresh();
                setTimeout(() => setSuccess(false), 3000);
            }
        } catch (err) {
            console.error(err);
            setError("Error al actualizar información de empresa");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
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
                        Información de empresa actualizada correctamente
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label
                        htmlFor="companyName"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Nombre de la Empresa *
                    </label>
                    <input
                        type="text"
                        name="companyName"
                        id="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label
                        htmlFor="address"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Dirección
                    </label>
                    <input
                        type="text"
                        name="address"
                        id="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="city"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Ciudad
                    </label>
                    <input
                        type="text"
                        name="city"
                        id="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="state"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Estado
                    </label>
                    <input
                        type="text"
                        name="state"
                        id="state"
                        value={formData.state}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="postalCode"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Código Postal
                    </label>
                    <input
                        type="text"
                        name="postalCode"
                        id="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="phone"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Teléfono
                    </label>
                    <input
                        type="tel"
                        name="phone"
                        id="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="sector"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Sector
                    </label>
                    <input
                        type="text"
                        name="sector"
                        id="sector"
                        value={formData.sector}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label
                        htmlFor="volume"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Volumen
                    </label>
                    <input
                        type="text"
                        name="volume"
                        id="volume"
                        value={formData.volume}
                        onChange={handleChange}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {loading ? "Guardando..." : "Guardar Información de Empresa"}
                </button>
            </div>
        </form>
    );
}

