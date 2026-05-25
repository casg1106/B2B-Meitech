import { redirect } from "next/navigation";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import AdminNav from "@/components/admin/AdminNav";

export default async function AdminLayout({ children }) {
    const guard = await requireAdminGuard();

    if (!guard.ok) {
        redirect("/signin");
    }

    const user = guard.user;

    const pendingCount = await prisma.user.count({
        where: {
            role: { in: ["EXHIBITOR", "EXTERNAL_VENDOR"] },
            subscribed: false,
        },
    });

    return (
        <div className="min-h-screen bg-gray-100">
            <AdminNav
                userName={user.name}
                userEmail={user.email}
                pendingCount={pendingCount}
            />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}

