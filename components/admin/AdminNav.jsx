"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({ userName, userEmail, pendingCount = 0 }) {
    const pathname = usePathname();

    const navItems = [
        { href: "/admin", label: "Dashboard", exact: true, badge: pendingCount },
        { href: "/admin/eventos", label: "Eventos", exact: false },
        { href: "/admin/usuarios", label: "Usuarios", exact: false },
        { href: "/admin/agendas", label: "Agendas", exact: false },
    ];

    const isActive = (href, exact) => {
        if (exact) return pathname === href;
        return pathname.startsWith(href);
    };

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <h1 className="text-xl font-bold text-gray-900">
                                Admin Panel
                            </h1>
                        </div>
                        <div className="ml-6 flex space-x-8">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                                        isActive(item.href, item.exact)
                                            ? "border-blue-500 text-gray-900"
                                            : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                                    }`}
                                >
                                    {item.label}
                                    {item.badge > 0 && (
                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="text-sm text-gray-700">
                            <div className="font-medium">{userName}</div>
                            <div className="text-gray-500">{userEmail}</div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}

