import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import GuestSession from "@/components/GuestSession";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "See the top Who's This? players, scores, and all-time game results.",
  alternates: { canonical: "/leaderboard" },
};

type LeaderboardEntry = {
  rank: number;
  user_id: string;
  display_name: string;
  total_score: number;
  games_played: number;
  games_won: number;
};

export default async function Leaderboard() {
  const user = await getUser();
  let entries: LeaderboardEntry[] = [];

  if (user) {
    const db = await createClient();
    const { data, error } = await db.rpc("get_leaderboard", {
      p_daily_game_id: null,
    });

    if (error) {
      throw new Error(`Unable to load leaderboard: ${error.message}`);
    }

    entries = (data ?? []) as LeaderboardEntry[];
  }

  return (
    <main className="shell">
      <header className="leaderboard-heading">
        <span className="tag">ALL-TIME STANDINGS</span>
        <h1>Leaderboard</h1>
        <p className="muted">Top players across all daily challenges.</p>
      </header>
      {!user ? (
        <GuestSession />
      ) : (
        <div className="panel leaderboard-panel">
          <div className="leaderboard-table-scroll">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Player</th>
                  <th scope="col">Total score</th>
                  <th scope="col">Played</th>
                  <th scope="col">Won</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((player) => (
                  <tr
                    className={
                      player.rank <= 3
                        ? `leaderboard-row leaderboard-row-${player.rank}`
                        : "leaderboard-row"
                    }
                    key={player.user_id}
                  >
                    <th scope="row">
                      <span
                        className={`leaderboard-rank ${
                          player.rank <= 3
                            ? `leaderboard-rank-${player.rank}`
                            : ""
                        }`}
                      >
                        {player.rank}
                      </span>
                    </th>
                    <td className="leaderboard-player">
                      {player.display_name || "Player"}
                    </td>
                    <td className="leaderboard-score">
                      {player.total_score.toLocaleString()}
                    </td>
                    <td>{player.games_played.toLocaleString()}</td>
                    <td>{player.games_won.toLocaleString()}</td>
                  </tr>
                ))}
                {!entries.length && (
                  <tr>
                    <td className="leaderboard-empty" colSpan={5}>
                      No scores yet. Be the first!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
