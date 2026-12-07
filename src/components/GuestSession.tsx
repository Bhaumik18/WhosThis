"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function createGuestUsername() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return `guest_${suffix}`;
}

export default function GuestSession() {
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const sessionPromise = useRef<Promise<void> | null>(null);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function startSession() {
      setBusy(true);
      setError("");

      if (!sessionPromise.current) {
        sessionPromise.current = (async () => {
          const supabase = createClient();
          const {
            data: { session },
            error: sessionError,
          } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;

          if (!session) {
            const username = createGuestUsername();
            const { data, error: signInError } =
              await supabase.auth.signInAnonymously({
                options: {
                  data: {
                    username,
                    display_name: username,
                    role: "guest",
                  },
                },
              });
            if (signInError) throw signInError;
            if (!data.user) {
              throw new Error("Supabase did not create a guest account.");
            }
          }
        })();
      }

      try {
        await sessionPromise.current;
        if (!cancelled) router.refresh();
      } catch (sessionError) {
        sessionPromise.current = null;
        if (!cancelled) {
          setError(
            sessionError instanceof Error
              ? sessionError.message
              : "Could not start a guest session.",
          );
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }

    void startSession();
    return () => {
      cancelled = true;
    };
  }, [attempt, router]);

  return (
    <section
      className="panel"
      style={{ textAlign: "center", maxWidth: 650, margin: "auto" }}
    >
      <h2>
        {busy
          ? "Starting your guest session..."
          : error
            ? "Guest session unavailable"
            : "Loading today's game..."}
      </h2>
      {error && <p className="error">{error}</p>}
      {!busy && error && (
        <>
          <button
            className="btn"
            onClick={() => setAttempt((current) => current + 1)}
          >
            Try again
          </button>{" "}
          <Link className="link" href="/login">
            Sign in
          </Link>
        </>
      )}
    </section>
  );
}
