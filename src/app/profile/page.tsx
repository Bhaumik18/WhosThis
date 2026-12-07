import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Profile() {
  const user = await getUser();
  if (!user) redirect("/login");

  const db = await createClient();
  const { data: profile, error: profileError } = await db
    .from("profiles")
    .select("display_name,username,role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load your profile: ${profileError.message}`);
  }
  if (profile?.role === "guest") redirect("/");

  const { data, error: gamesError } = await db
    .from("game_progress")
    .select("id,score,status,created_at,daily_games(game_date,title)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (gamesError) {
    throw new Error(`Unable to load your game history: ${gamesError.message}`);
  }

  const games = data ?? [];
  const displayName =
    profile?.display_name || profile?.username || user.email || "Player";
  const finishedGames = games.filter(
    (game) => game.status === "won" || game.status === "lost",
  ).length;
  const wins = games.filter((game) => game.status === "won").length;
  const recentScore = games.reduce((sum, game) => sum + (game.score || 0), 0);
  const winRate = finishedGames
    ? Math.round((wins / finishedGames) * 100)
    : 0;
  const initials = displayName.trim().charAt(0).toUpperCase() || "P";

  return (
    <main className="shell profile-page">
      <header className="profile-hero panel">
        <div className="profile-avatar" aria-hidden="true">
          {initials}
        </div>
        <div className="profile-identity">
          <span className="tag">{profile?.role || "PLAYER"} PROFILE</span>
          <h1>{displayName}</h1>
          {profile?.username && (
            <p className="profile-username">@{profile.username}</p>
          )}
          <p className="muted">{user.email}</p>
        </div>
      </header>

      <section className="profile-stats" aria-label="Recent game statistics">
        <article className="panel profile-stat-card">
          <span className="muted">Recent points</span>
          <strong>{recentScore.toLocaleString()}</strong>
        </article>
        <article className="panel profile-stat-card">
          <span className="muted">Games finished</span>
          <strong>{finishedGames}</strong>
        </article>
        <article className="panel profile-stat-card">
          <span className="muted">Games won</span>
          <strong>{wins}</strong>
        </article>
        <article className="panel profile-stat-card">
          <span className="muted">Win rate</span>
          <strong>{winRate}%</strong>
        </article>
      </section>

      <section className="panel profile-history">
        <div className="profile-section-heading">
          <div>
            <h2>Recent games</h2>
            <p className="muted">Your latest 30 daily challenges.</p>
          </div>
        </div>
        {games.length ? (
          <div className="profile-table-scroll">
            <table className="profile-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Challenge</th>
                  <th scope="col">Result</th>
                  <th scope="col">Score</th>
                </tr>
              </thead>
              <tbody>
                {games.map((game) => {
                  const dailyGame = Array.isArray(game.daily_games)
                    ? game.daily_games[0]
                    : game.daily_games;

                  return (
                    <tr key={game.id}>
                      <td className="muted">
                        {dailyGame?.game_date || "—"}
                      </td>
                      <td className="profile-challenge">
                        {dailyGame?.title || "Daily challenge"}
                      </td>
                      <td>
                        <span
                          className={
                            game.status === "won"
                              ? "profile-result profile-result-won"
                              : game.status === "lost"
                                ? "profile-result profile-result-lost"
                                : "profile-result profile-result-unfinished"
                          }
                        >
                          {game.status === "won"
                            ? "Won"
                            : game.status === "lost"
                              ? "Lost"
                              : "In progress"}
                        </span>
                      </td>
                      <td className="profile-score">
                        {game.score.toLocaleString()} pts
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="profile-empty">
            <span className="profile-empty-icon" aria-hidden="true">
              ✦
            </span>
            <h3>No games played yet</h3>
            <p className="muted">
              Play today&apos;s challenge and your history will show up here.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
