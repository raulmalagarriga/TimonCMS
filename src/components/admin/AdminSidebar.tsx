"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Dashboard", href: "/admin" },
  { label: "Settings", href: "/admin/settings" },
  { label: "Pages", href: "/admin/pages" },
  { label: "Catalog", href: "/admin/catalog" },
  { label: "Vacancies", href: "/admin/vacancies" },
  { label: "Submissions", href: "/admin/submissions" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r border-gray-200 bg-white">
      <div className="p-4">
        <Link href="/admin" className="text-lg font-bold text-blue-600">
          Timon Admin
        </Link>
      </div>
      <nav className="mt-4">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-4 py-2 text-sm ${
                isActive
                  ? "bg-blue-50 font-medium text-blue-600"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
