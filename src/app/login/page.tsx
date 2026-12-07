"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });
    if (error) setError(error.message);
    else window.location.assign("/");
    setBusy(false);
  }
  return (
    <main className="shell">
      <form
        className="panel"
        style={{ maxWidth: 440, margin: "60px auto" }}
        onSubmit={go}
      >
        <h1>Welcome back</h1>
        <p className="muted">Sign in to play today's game.</p>
        <input
          className="field"
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <input
          className="field"
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: 14 }}
        />
        <button className="btn" disabled={busy} style={{ width: "100%" }}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        {error && <p className="error">{error}</p>}
        <p className="muted">
          New here?{" "}
          <Link className="link" href="/signup">
            Create an account
          </Link>
        </p>
      </form>
    </main>
  );
}
