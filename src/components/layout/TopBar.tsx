import { LogoutButton } from "@/components/auth/LogoutButton";
import type { SafeUser } from "@/types";

export function TopBar({ user }: { user: SafeUser }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur">
      <div>
        <p className="text-sm text-slate-500">Signed in as</p>
        <p className="text-base font-semibold text-slate-900">{user.name}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
          {user.role}
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}
