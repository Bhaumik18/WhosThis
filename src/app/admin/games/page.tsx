import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import AdminGamesList from "@/components/AdminGamesList";
import AdminNavigation from "@/components/AdminNavigation";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const { user, admin } = await requireAdmin();
  if (!user) redirect("/login");
  if (!admin) redirect("/");

  const db = createAdminClient();
  const { data: games, error } = await db
    .from("daily_games")
    .select("id,game_date,title,status,people(name),game_hints(hint_number)")
    .order("game_date", { ascending: false });

  if (error) throw new Error(`Unable to load games: ${error.message}`);

  const items = (games || []).map((game) => {
    const person = Array.isArray(game.people) ? game.people[0] : game.people;

    return {
      id: game.id,
      gameDate: game.game_date,
      title: game.title || "Person of the Day",
      status: game.status,
      personName: person?.name || "Unknown person",
      hintCount: game.game_hints?.length || 0,
    };
  });

  return (
    <main className="shell">
      <h1>Manage games</h1>
      <p className="muted">Review each daily game and choose an action.</p>
      <AdminNavigation />
      <AdminGamesList games={items} />
    </main>
  );
}
