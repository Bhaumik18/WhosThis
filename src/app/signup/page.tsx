"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name.trim(),
          username: username.trim().toLowerCase(),
        },
      },
    });
    if (error) setError(error.message);
    else if (data.session) window.location.assign("/");
    else {
      setError(
        "Supabase did not start a session. Disable email confirmations in Supabase Auth settings to allow direct sign-up.",
      );
    }
  }
  return (
    <main className="shell">
      <form
        className="panel"
        style={{ maxWidth: 440, margin: "60px auto" }}
        onSubmit={go}
      >
        <h1>Create account</h1>
        <p className="muted">Save your daily scores and build a streak.</p>
        <input
          className="field"
          required
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9_]+"
          title="Use 3–24 letters, numbers, or underscores."
          placeholder="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <input
          className="field"
          required
          placeholder="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ marginBottom: 12 }}
        />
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
          minLength={8}
          required
          placeholder="Password (8+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: 14 }}
        />
        <button className="btn" style={{ width: "100%" }}>
          Create account
        </button>
        {error && <p className="error">{error}</p>}
        <p className="muted">
          Already registered?{" "}
          <Link className="link" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
