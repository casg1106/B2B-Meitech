"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

const ROLE_LABELS = {
    BUYER: "Comprador",
    EXTERNAL_VENDOR: "Proveedor",
    EXHIBITOR: "Expositor",
};

export default function EventCreateForm({ users }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        slug: "",
        startDate: "",
        endDate: "",
        location: "",
        description: "",
    });
    const [selectedUsers, setSelectedUsers] = useState(new Set());
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    // Filter users based on search and role
    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesSearch =
                !searchTerm ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.CompanyProfile?.companyName?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, roleFilter]);

    // Group users by role for display
    const groupedUsers = useMemo(() => {
        const groups = {
            BUYER: [],
            EXTERNAL_VENDOR: [],
            EXHIBITOR: [],
        };
        filteredUsers.forEach((user) => {
            if (groups[user.role]) {
                groups[user.role].push(user);
            }
        });
        return groups;
    }, [filteredUsers]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/admin/eventos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    userIds: Array.from(selectedUsers),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al crear evento");
            }

            alert("Evento creado exitosamente");
            router.push("/admin/eventos");
            router.refresh();
        } catch (err) {
            console.error(err);
            alert(err.message || "Error al crear evento");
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

        // Auto-generate slug from name
        if (name === "name") {
            const slug = value
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");
            setFormData((prev) => ({ ...prev, slug }));
        }
    };

    const toggleUser = (userId) => {
        setSelectedUsers((prev) => {
            const next = new Set(prev);
            if (next.has(userId)) {
                next.delete(userId);
            } else {
                next.add(userId);
            }
            return next;
        });
    };

    const selectAllFiltered = () => {
        setSelectedUsers((prev) => {
            const next = new Set(prev);
            filteredUsers.forEach((user) => next.add(user.id));
            return next;
        });
    };

    const deselectAllFiltered = () => {
        setSelectedUsers((prev) => {
            const next = new Set(prev);
            filteredUsers.forEach((user) => next.delete(user.id));
            return next;
        });
    };

    const selectByRole = (role) => {
        setSelectedUsers((prev) => {
            const next = new Set(prev);
            users.filter((u) => u.role === role).forEach((u) => next.add(u.id));
            return next;
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Event Details Section */}
            <div>
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                    Información del Evento
                </h3>
                <div className="space-y-6">
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Nombre del Evento
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Ej: DieCasting Expo 2026"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="slug"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Slug (URL amigable)
                        </label>
                        <input
                            type="text"
                            id="slug"
                            name="slug"
                            value={formData.slug}
                            onChange={handleChange}
                            required
                            pattern="[a-z0-9-]+"
                            title="Solo letras minúsculas, números y guiones"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <p className="mt-1 text-sm text-gray-500">
                            Se genera automáticamente desde el nombre
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="startDate"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Fecha de Inicio
                            </label>
                            <input
                                type="date"
                                id="startDate"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="endDate"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Fecha de Fin
                            </label>
                            <input
                                type="date"
                                id="endDate"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="location"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Ubicación
                        </label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Ej: Guadalajara, México"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="description"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Descripción
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Descripción del evento (opcional)"
                        />
                    </div>
                </div>
            </div>

            {/* User Selection Section */}
            <div className="border-t pt-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                            Seleccionar Usuarios
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {selectedUsers.size} usuario(s) seleccionado(s)
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={selectAllFiltered}
                            className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100"
                        >
                            Seleccionar todos
                        </button>
                        <button
                            type="button"
                            onClick={deselectAllFiltered}
                            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                        >
                            Deseleccionar todos
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Buscar por nombre, email o empresa..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="ALL">Todos los roles</option>
                            <option value="BUYER">Compradores</option>
                            <option value="EXTERNAL_VENDOR">Proveedores</option>
                            <option value="EXHIBITOR">Expositores</option>
                        </select>
                    </div>
                </div>

                {/* Quick select by role */}
                <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-sm text-gray-500">Selección rápida:</span>
                    <button
                        type="button"
                        onClick={() => selectByRole("BUYER")}
                        className="px-2 py-1 text-xs font-medium text-green-700 bg-green-50 rounded hover:bg-green-100"
                    >
                        + Todos compradores
                    </button>
                    <button
                        type="button"
                        onClick={() => selectByRole("EXTERNAL_VENDOR")}
                        className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-50 rounded hover:bg-purple-100"
                    >
                        + Todos proveedores
                    </button>
                    <button
                        type="button"
                        onClick={() => selectByRole("EXHIBITOR")}
                        className="px-2 py-1 text-xs font-medium text-orange-700 bg-orange-50 rounded hover:bg-orange-100"
                    >
                        + Todos expositores
                    </button>
                </div>

                {/* User List */}
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                    {filteredUsers.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                            No se encontraron usuarios
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="w-12 px-4 py-3">
                                        <span className="sr-only">Seleccionar</span>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Usuario
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rol
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Estado
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className={`cursor-pointer hover:bg-gray-50 ${
                                            selectedUsers.has(user.id) ? "bg-blue-50" : ""
                                        }`}
                                        onClick={() => toggleUser(user.id)}
                                    >
                                        <td className="px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedUsers.has(user.id)}
                                                onChange={() => toggleUser(user.id)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.name || "Sin nombre"}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {user.email}
                                                </div>
                                                {user.CompanyProfile?.companyName && (
                                                    <div className="text-xs text-gray-400">
                                                        {user.CompanyProfile.companyName}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                                    user.role === "BUYER"
                                                        ? "bg-green-100 text-green-800"
                                                        : user.role === "EXTERNAL_VENDOR"
                                                        ? "bg-purple-100 text-purple-800"
                                                        : "bg-orange-100 text-orange-800"
                                                }`}
                                            >
                                                {ROLE_LABELS[user.role] || user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {user.profileOk && (
                                                    <span className="inline-flex px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                                                        Perfil OK
                                                    </span>
                                                )}
                                                {user.subscribed && (
                                                    <span className="inline-flex px-1.5 py-0.5 text-xs bg-green-100 text-green-700 rounded">
                                                        Suscrito
                                                    </span>
                                                )}
                                                {user.eventId && (
                                                    <span className="inline-flex px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded">
                                                        En evento
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    disabled={loading}
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Creando..." : "Crear Evento"}
                </button>
            </div>
        </form>
    );
}

