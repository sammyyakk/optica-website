"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// robots.ts already disallows /admin; metadata export isn't available in a
// client component here, so there's nothing further to add for indexing.

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Login failed");
      setLoading(false);
      return;
    }

    router.replace(searchParams.get("from") || "/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[var(--radius-card)] border border-white/10 bg-ink/70 p-6"
      >
        <p className="eyebrow text-violet">Admin</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-paper">Sign in</h1>
        <p className="mt-1 text-sm text-fog">Manage links for bvpoptica.com</p>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          autoComplete="current-password"
          className="mt-5 min-h-12 w-full rounded-xl border border-white/10 bg-ink-deep px-4 text-paper placeholder:text-fog focus:border-violet focus:outline-none"
        />

        {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading || !password}
          className="mt-4 min-h-12 w-full rounded-full bg-violet px-4 font-semibold text-void transition-colors hover:bg-paper disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
