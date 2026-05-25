import { prisma } from "@/lib/clients/prisma";
import MetricsCard from "@/components/admin/MetricsCard";
import PendingSubscriptions from "@/components/admin/PendingSubscriptions";
import Link from "next/link";

export default async function AdminDashboard() {
    const [
        totalUsers,
        buyers,
        exhibitors,
        externalVendors,
        subscribedExhibitors,
        subscribedVendors,
        totalAppointments,
        pendingSubscriptions,
        recentUsers,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "BUYER" } }),
        prisma.user.count({ where: { role: "EXHIBITOR" } }),
        prisma.user.count({ where: { role: "EXTERNAL_VENDOR" } }),
        prisma.user.count({
            where: { role: "EXHIBITOR", subscribed: true },
        }),
        prisma.user.count({
            where: { role: "EXTERNAL_VENDOR", subscribed: true },
        }),
        prisma.appointment.count(),
        prisma.user.findMany({
            where: {
                role: { in: ["EXHIBITOR", "EXTERNAL_VENDOR"] },
                subscribed: false,
            },
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                subscribed: true,
                CompanyProfile: {
                    select: {
                        companyName: true,
                    },
                },
            },
        }),
        prisma.user.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                subscribed: true,
                createdAt: true,
            },
        }),
    ]);

    const totalProviders = exhibitors + externalVendors;
    const subscribedProviders = subscribedExhibitors + subscribedVendors;
    const subscriptionRate =
        totalProviders > 0
            ? Math.round((subscribedProviders / totalProviders) * 100)
            : 0;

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
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Panel de Administración
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Vista general de la plataforma y estadísticas clave
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                <MetricsCard
                    label="Total Usuarios"
                    value={totalUsers}
                    icon="👥"
                    description="Todos los usuarios registrados"
                />
                <MetricsCard
                    label="Compradores"
                    value={buyers}
                    icon="🛒"
                    description="Usuarios tipo BUYER"
                />
                <MetricsCard
                    label="Expositores"
                    value={exhibitors}
                    icon="🏢"
                    description={`${subscribedExhibitors} suscritos`}
                />
                <MetricsCard
                    label="Proveedores Externos"
                    value={externalVendors}
                    icon="🔧"
                    description={`${subscribedVendors} suscritos`}
                />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
                <MetricsCard
                    label="Total Proveedores"
                    value={totalProviders}
                    icon="📊"
                    description="Expositores + Proveedores Externos"
                />
                <MetricsCard
                    label="Proveedores Suscritos"
                    value={subscribedProviders}
                    icon="✅"
                    description={`${subscriptionRate}% del total`}
                />
                <MetricsCard
                    label="Citas Agendadas"
                    value={totalAppointments}
                    icon="📅"
                    description="Total de appointments"
                />
            </div>

            <div className="mb-8">
                <PendingSubscriptions initialUsers={pendingSubscriptions} />
            </div>

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Usuarios Recientes
                        </h3>
                        <Link
                            href="/admin/usuarios"
                            className="text-sm font-medium text-blue-600 hover:text-blue-500"
                        >
                            Ver todos →
                        </Link>
                    </div>
                    <div className="flow-root">
                        <ul className="-my-5 divide-y divide-gray-200">
                            {recentUsers.map((user) => (
                                <li key={user.id} className="py-4">
                                    <div className="flex items-center space-x-4">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {user.name || "Sin nombre"}
                                            </p>
                                            <p className="text-sm text-gray-500 truncate">
                                                {user.email}
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {getRoleLabel(user.role)}
                                            </span>
                                        </div>
                                        <div className="flex-shrink-0 text-sm text-gray-500">
                                            {new Date(user.createdAt).toLocaleDateString(
                                                "es-MX"
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

