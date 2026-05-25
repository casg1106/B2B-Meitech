import { prisma } from "@/lib/clients/prisma";
import UsersTable from "@/components/admin/UsersTable";
import UsersFilters from "@/components/admin/UsersFilters";
import PdfDownloadModal from "@/components/admin/PdfDownloadModal";

export default async function UsuariosPage({ searchParams }) {
    const params = await searchParams;
    const role = params.role || "ALL";
    const subscribed = params.subscribed;
    const search = params.search || "";
    const page = parseInt(params.page || "1");
    const limit = 50;

    const where = {};

    if (role && role !== "ALL") {
        where.role = role;
    }

    if (subscribed === "true") {
        where.subscribed = true;
    } else if (subscribed === "false") {
        where.subscribed = false;
    }

    if (search) {
        where.OR = [
            { email: { contains: search, mode: "insensitive" } },
            { name: { contains: search, mode: "insensitive" } },
        ];
    }

    const [users, total] = await Promise.all([
        prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                subscribed: true,
                emailVerified: true,
                profileOk: true,
                registrationSegment: true,
                createdAt: true,
                CompanyProfile: {
                    select: {
                        companyName: true,
                        details: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Gestión de Usuarios
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Administra usuarios, suscripciones y perfiles
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <a
                            href="/api/admin/excel"
                            download
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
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
                                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            Descargar Excel
                        </a>
                        <PdfDownloadModal />
                    </div>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <UsersFilters
                        currentRole={role}
                        currentSubscribed={subscribed}
                        currentSearch={search}
                    />

                    <div className="mt-6">
                        <UsersTable
                            users={users}
                        />
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
                            <div className="text-sm text-gray-700">
                                Mostrando{" "}
                                <span className="font-medium">
                                    {(page - 1) * limit + 1}
                                </span>{" "}
                                a{" "}
                                <span className="font-medium">
                                    {Math.min(page * limit, total)}
                                </span>{" "}
                                de <span className="font-medium">{total}</span>{" "}
                                resultados
                            </div>
                            <div className="flex gap-2">
                                {page > 1 && (
                                    <a
                                        href={`/admin/usuarios?role=${role}&subscribed=${subscribed || ""}&search=${search}&page=${page - 1}`}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                                    >
                                        Anterior
                                    </a>
                                )}
                                {page < totalPages && (
                                    <a
                                        href={`/admin/usuarios?role=${role}&subscribed=${subscribed || ""}&search=${search}&page=${page + 1}`}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                                    >
                                        Siguiente
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

