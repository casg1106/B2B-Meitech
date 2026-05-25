import { prisma } from "@/lib/clients/prisma";
import EventCreateForm from "@/components/admin/EventCreateForm";

export default async function NuevoEventoPage() {
    // Fetch all users that can be assigned to the new event
    const users = await prisma.user.findMany({
        where: {
            role: { not: "ADMIN" },
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            subscribed: true,
            profileOk: true,
            eventId: true,
            CompanyProfile: {
                select: {
                    companyName: true,
                },
            },
        },
        orderBy: [
            { role: "asc" },
            { createdAt: "desc" },
        ],
    });

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Crear Nuevo Evento
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Configura un nuevo evento y selecciona los usuarios que participarán
                </p>
            </div>

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <EventCreateForm users={users} />
                </div>
            </div>
        </div>
    );
}

