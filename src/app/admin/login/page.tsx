"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import AdminBackdrop from "@/components/admin/AdminBackdrop";
import s from "@/components/admin/admin.module.css";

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
    <div className={`${s.shell} flex items-center justify-center px-4`}>
      <AdminBackdrop />
      <form onSubmit={handleSubmit} className="plate lit w-full max-w-sm p-7 sm:p-8">
        <h1 className="d3 metal lit">Sign in</h1>
        <p className="mt-2 text-mist">Manage links for bvpoptica.com</p>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          autoComplete="current-password"
          className={`${s.field} mt-7 !rounded-[10.5px] sm:!rounded-[9px] md:!rounded-[14.2px]`}
        />

        {error && (
          <p role="alert" className={`mt-3 text-sm ${s.error}`}>
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading || !password} className="mt-5 w-full">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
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
