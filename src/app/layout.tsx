import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Analytics } from "@vercel/analytics/next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Who's This? — Daily Person Guessing Game",
    template: "%s | Who's This?",
  },
  description:
    "Solve a daily mystery with seven clues. Guess the person, challenge your knowledge, and compete on the leaderboard.",
  applicationName: "Who's This?",
  keywords: [
    "daily mystery",
    "person guessing game",
    "daily quiz",
    "trivia game",
    "guess the person",
  ],
  authors: [{ name: "Who's This?" }],
  creator: "Who's This?",
  publisher: "Who's This?",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Who's This?",
    title: "Who's This? — Daily Person Guessing Game",
    description:
      "Seven clues. One person. Can you guess today's mystery person?",
  },
  twitter: {
    card: "summary",
    title: "Who's This? — Daily Person Guessing Game",
    description:
      "Solve a daily mystery with seven clues and compete on the leaderboard.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Who's This?",
              url: siteUrl,
              description:
                "A daily person guessing game with seven clues.",
              inLanguage: "en",
            }),
          }}
        />
      </head>
      <body>
        <header className="nav">
          <Link href="/" style={{ fontWeight: 900, fontSize: 21 }}>
            WHO&apos;S <span style={{ color: "#c4b5fd" }}>THIS?</span>
          </Link>
          <nav style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <Link href="/">Play</Link>
            <Link href="/leaderboard">Leaderboard</Link>
            {/* <Link href="/archive">Archive</Link> */}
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
