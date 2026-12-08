import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import Game, { type GameState } from "@/components/Game";
import GuestSession from "@/components/GuestSession";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Today's Daily Mystery",
  description:
    "Play today's Who's This? challenge. Unlock seven clues and guess the mystery person.",
  alternates: { canonical: "/" },
  verification: {
    google:
      "9vY4acIIjs7qm4dNOlEOqhT6HTK-kBUN_eIhc9eAKR4"
  },
};

export default async function Home() {
  const supabase = await createClient();
  const user = await getUser();
  let initialState: GameState | null = null;
  if (user) {
    const { data, error } = await supabase.rpc("get_today_game");
    if (error) {
      throw new Error(`Unable to load today's game: ${error.message}`);
    }
    initialState = data as GameState | null;
  }
  const game = initialState?.game ?? null;
  return (
    <main className="shell">
      <section className="home-hero">
        <span className="tag">DAILY MYSTERY · 7 CLUES</span>
        <h1 className="home-title">
          Who&apos;s the <span className="hero-highlight">person</span>
          <br />
          of the day?
        </h1>
        <p className="muted">Unlock the clues. Make your best guess.</p>
      </section>
      {!user ? (
        <GuestSession />
      ) : game ? (
        <Game
          gameId={game.id}
          title={game.title || "Person of the Day"}
          initialState={initialState}
          signedIn
        />
      ) : (
        <section
          className="panel"
          style={{ textAlign: "center", maxWidth: 650, margin: "auto" }}
        >
          <h2>No active game yet</h2>
          <p className="muted">
            Today's mystery is being prepared. Check back soon!
          </p>
        </section>
      )}
    </main>
  );
}
