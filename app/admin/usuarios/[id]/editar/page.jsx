import { redirect } from "next/navigation";
import { prisma } from "@/lib/clients/prisma";
import UserEditForm from "@/components/admin/UserEditForm";
import CompanyEditForm from "@/components/admin/CompanyEditForm";

export default async function EditarUsuarioPage({ params }) {
    const { id } = await params;

    const user = await prisma.user.findUnique({
        where: { id },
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
            CompanyProfile: true,
        },
    });

    if (!user) {
        redirect("/admin/usuarios");
    }

    const hasCompanyRole = user.role === "EXHIBITOR" || user.role === "EXTERNAL_VENDOR";
    const showCompanySection = hasCompanyRole || user.role === "BUYER";

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Editar Usuario
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Modificar información y permisos del usuario
                </p>
            </div>

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <UserEditForm user={user} />
                </div>
            </div>

            {showCompanySection && (
                <div className="mt-6 bg-white shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-medium leading-6 text-gray-900">
                                Información de Empresa
                            </h3>
                            <p className="mt-1 text-sm text-gray-600">
                                {user.CompanyProfile 
                                    ? "Editar información de la empresa del usuario"
                                    : "Este usuario aún no ha completado su perfil de empresa"}
                            </p>
                        </div>
                        <CompanyEditForm
                            userId={user.id}
                            companyProfile={user.CompanyProfile}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

