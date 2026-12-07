"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminRoutes = [
  { href: "/admin", label: "Create game" },
  { href: "/admin/games", label: "Manage games" },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="admin-navigation" aria-label="Admin operations">
      {adminRoutes.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            className={active ? "btn" : "btn secondary"}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
