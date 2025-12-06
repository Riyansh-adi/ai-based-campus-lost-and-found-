import type { ReactNode } from "react";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { TopBar } from "@/components/layout/TopBar";
import type { SafeUser } from "@/types";

export function AppShell({
  user,
  children,
}: {
  user: SafeUser;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <SidebarNav user={user} />
      <div className="flex flex-1 flex-col">
        <TopBar user={user} />
        <main className="flex-1 bg-slate-50 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
