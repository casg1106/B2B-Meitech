"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

export default function UsersFilters({
    currentRole,
    currentSubscribed,
    currentSearch,
}) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [search, setSearch] = useState(currentSearch || "");
    const [isPending, startTransition] = useTransition();

    const updateFilters = (updates) => {
        const params = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([key, value]) => {
            if (value && value !== "ALL" && value !== "") {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });
        params.delete("page");
        
        startTransition(() => {
            router.push(`/admin/usuarios?${params.toString()}`);
            router.refresh();
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        updateFilters({ search });
    };

    const handleClearSearch = () => {
        setSearch("");
        updateFilters({ search: "" });
    };

    const hasActiveFilters = currentRole !== "ALL" || currentSubscribed || currentSearch;

    const clearAllFilters = () => {
        setSearch("");
        startTransition(() => {
            router.push("/admin/usuarios");
            router.refresh();
        });
    };

    return (
        <div className="space-y-4">
            {hasActiveFilters && (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-md px-4 py-2">
                    <div className="flex items-center gap-2 text-sm text-blue-700">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        <span>Filtros activos</span>
                    </div>
                    <button
                        onClick={clearAllFilters}
                        disabled={isPending}
                        className="text-sm text-blue-600 hover:text-blue-800 underline disabled:opacity-50"
                    >
                        Limpiar todos los filtros
                    </button>
                </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <form onSubmit={handleSearchSubmit} className="relative">
                        <label htmlFor="search" className="sr-only">
                            Buscar
                        </label>
                        <input
                            type="text"
                            name="search"
                            id="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            disabled={isPending}
                            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md pr-20 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            placeholder="Buscar por email o nombre..."
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
                            {search && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    disabled={isPending}
                                    className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                    title="Limpiar búsqueda"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={isPending}
                                className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
                            >
                                {isPending ? "..." : "Buscar"}
                            </button>
                        </div>
                    </form>
                </div>
                <div>
                    <select
                        value={currentRole}
                        onChange={(e) => updateFilters({ role: e.target.value })}
                        disabled={isPending}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                        <option value="ALL">Todos los roles</option>
                        <option value="BUYER">Compradores</option>
                        <option value="EXHIBITOR">Expositores</option>
                        <option value="EXTERNAL_VENDOR">Proveedores Externos</option>
                        <option value="ADMIN">Admins</option>
                    </select>
                </div>
                <div>
                    <select
                        value={currentSubscribed || ""}
                        onChange={(e) => updateFilters({ subscribed: e.target.value })}
                        disabled={isPending}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                        <option value="">Todas las suscripciones</option>
                        <option value="true">Suscritos</option>
                        <option value="false">No suscritos</option>
                    </select>
                </div>
            </div>
            
            {isPending && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="animate-spin h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Cargando resultados...
                </div>
            )}
        </div>
    );
}

