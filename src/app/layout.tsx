import type { Metadata } from "next";
// @ts-expect-error Next.js loads this stylesheet at runtime; no module types are needed.
import "./globals.css";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Who's This? | Person of the Day",
  description: "Seven clues. One person. Can you guess who's this?",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  let showAccountControls = Boolean(user);
  let isAdmin = false;

  if (user) {
    const supabase = await createClient();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      throw new Error(`Unable to load user role: ${error.message}`);
    }

    showAccountControls = profile?.role !== "guest";
    isAdmin = profile?.role === "admin";
  }

  return (
    <html lang="en">
      <body>
        <header className="nav">
          <Link href="/" style={{ fontWeight: 900, fontSize: 21 }}>
            WHO&apos;S <span style={{ color: "#c4b5fd" }}>THIS?</span>
          </Link>
          <nav style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <Link href="/">Play</Link>
            <Link href="/leaderboard">Leaderboard</Link>
            <Link href="/archive">Archive</Link>
            {isAdmin && <Link href="/admin">Admin</Link>}
            {showAccountControls ? (
              <>
                <Link href="/profile">Profile</Link>
                <form action="/auth/signout" method="post">
                  <button
                    className="btn secondary"
                    style={{ padding: "7px 12px" }}
                  >
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link href="/login">Sign in</Link>
            )}
          </nav>
        </header>
        {children}
        <footer
          className="shell muted"
          style={{ textAlign: "center", fontSize: 12 }}
        >
          A new person. Seven clues. Every day.
        </footer>
      </body>
    </html>
  );
}
