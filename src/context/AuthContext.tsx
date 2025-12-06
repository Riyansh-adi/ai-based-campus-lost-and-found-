"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import type { SafeUser } from "@/types";

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  error?: string;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const fetcher = async (url: string) => {
  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Unable to load session");
  }
  return (await response.json()) as { user: SafeUser | null };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | undefined>();
  const { data, error, isLoading, mutate } = useSWR("/api/auth/me", fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const login = useCallback(async (payload: { email: string; password: string }) => {
    setAuthError(undefined);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const { message } = await response.json();
      setAuthError(message ?? "Invalid credentials");
      throw new Error(message ?? "Invalid credentials");
    }

    const payloadData = (await response.json()) as { user: SafeUser };
    await mutate(payloadData, { revalidate: false });
  }, [mutate]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await mutate({ user: null }, { revalidate: false });
    router.push("/");
  }, [mutate, router]);

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data?.user ?? null,
      loading: isLoading,
      error: authError ?? error?.message,
      login,
      logout,
      refresh,
    }),
    [authError, data?.user, error?.message, isLoading, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
