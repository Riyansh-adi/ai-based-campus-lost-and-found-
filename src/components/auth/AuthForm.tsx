"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface AuthFormProps {
  mode: "sign-in" | "sign-up";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { login } = useAuth();
  const [formState, setFormState] = useState({
    name: "",
    universityName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === "sign-up";
  const fieldClass =
    "mt-1 w-full rounded-2xl border border-slate-300 bg-white px-4 py-2 text-base text-black placeholder-slate-500 shadow-sm transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand/60";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const requestBody = {
          name: formState.name.trim(),
          universityName: formState.universityName.trim(),
          email: formState.email.trim(),
          password: formState.password,
        };

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message ?? "Unable to sign up");
        }
      } else {
        await login({ email: formState.email, password: formState.password });
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isSignUp && (
        <>
          <div>
            <label className="text-sm font-medium text-slate-600">
              Full name
            </label>
            <input
              type="text"
              required
              className={fieldClass}
              value={formState.name}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, name: event.target.value }))
              }
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600">
              University name
            </label>
            <input
              type="text"
              required
              className={fieldClass}
              value={formState.universityName}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  universityName: event.target.value,
                }))
              }
            />
          </div>
        </>
      )}
      <div>
        <label className="text-sm font-medium text-slate-600">
          University email
        </label>
        <input
          type="email"
          required
          className={fieldClass}
          value={formState.email}
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, email: event.target.value }))
          }
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Password</label>
        <input
          type="password"
          required
          minLength={8}
          className={fieldClass}
          value={formState.password}
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, password: event.target.value }))
          }
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="mt-2 w-full rounded-full bg-brand px-4 py-2 font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-80"
      >
        {loading ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
      </button>
      <p className="text-center text-sm text-slate-500">
        {isSignUp ? "Already have an account?" : "New to the portal?"}{" "}
        <Link
          className="font-semibold text-brand"
          href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}
        >
          {isSignUp ? "Sign in" : "Create one"}
        </Link>
      </p>
    </form>
  );
}
