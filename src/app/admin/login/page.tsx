"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, User } from "lucide-react";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<{ email: string; password: string }>({
    email: "",
    password: "",
  });

  function handleChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setFields((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const parsed = loginSchema.safeParse({
        email: fields.email,
        password: fields.password,
      });
      if (!parsed.success) {
        setError("Please check your credentials.");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: { message?: string } };
        setError(body.error?.message || "The email or password is incorrect.");
        setLoading(false);
        return;
      }

      router.push("/admin");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <Link href="/" className="admin-back-link">
              <ArrowLeft size={16} strokeWidth={1.5} />
              Back to site
            </Link>
            <div className="admin-brand-mark">
              <img
                src="/images/the-guys-logo.png"
                alt="The Guys — Marketing Agency"
                width={120}
                height={28}
                loading="eager"
                decoding="async"
                className="brand-logo"
                draggable={false}
              />
            </div>
          </div>

          <h1 className="admin-login-title">Sign in</h1>
          <p className="admin-login-subtitle">
            Access the content management dashboard for The Guys.
          </p>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-login-form">
            <div className="form-field">
              <User size={18} strokeWidth={1.5} className="field-icon" />
              <input
                name="email"
                type="email"
                placeholder="Work email…"
                value={fields.email}
                onChange={handleChange}
                required
                autoComplete="email"
                spellCheck={false}
              />
            </div>

            <div className="form-field">
              <Lock size={18} strokeWidth={1.5} className="field-icon" />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={fields.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary admin-login-button"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="admin-login-footer">
            Not an administrator? Contact the site owner for access.
          </p>
        </div>
      </div>
    </div>
  );
}
