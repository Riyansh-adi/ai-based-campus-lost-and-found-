"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { SafeUser } from "@/types";
import {
  LayoutDashboard,
  Search,
  FilePlus2,
  BookmarkCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/reports", label: "All Reports", icon: Search },
  { href: "/matches", label: "Matches", icon: Sparkles },
  { href: "/reports/new", label: "New Report", icon: FilePlus2 },
  { href: "/my-reports", label: "My Reports", icon: BookmarkCheck },
];

export function SidebarNav({ user }: { user: SafeUser }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white/90 px-4 py-6 shadow-sm lg:flex">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-widest text-slate-400">
          Campus Lost &amp; Found
        </div>
        <p className="text-sm text-slate-500">{user.universityName}</p>
      </div>
      <nav className="space-y-1 text-sm font-medium text-slate-500">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 transition",
                active
                  ? "bg-brand text-white shadow"
                  : "hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
        {user.role === "admin" && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 transition",
              pathname === "/admin"
                ? "bg-brand text-white shadow"
                : "hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <ShieldCheck className="h-4 w-4" /> Admin Console
          </Link>
        )}
      </nav>
    </aside>
  );
}
