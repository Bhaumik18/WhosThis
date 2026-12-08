"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type GameListItem = {
  id: string;
  gameDate: string;
  title: string;
  status: string;
  personName: string;
  hintCount: number;
};

export default function AdminGamesList({ games }: { games: GameListItem[] }) {
  const [items, setItems] = useState(games);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  async function changeStatus(game: GameListItem) {
    setBusyId(game.id);
    setError("");
    const status = game.status === "active" ? "scheduled" : "active";
    const response = await fetch(`/api/admin/game/${game.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.error || "Unable to update this game.");
    } else {
      setItems((current) =>
        current.map((item) => item.id === game.id ? { ...item, status } : item),
      );
      router.refresh();
    }
    setBusyId(null);
  }

  async function deleteGame(game: GameListItem) {
    if (!window.confirm(`Delete "${game.title}" for ${game.gameDate}? This cannot be undone.`)) {
      return;
    }

    setBusyId(game.id);
    setError("");
    const response = await fetch(`/api/admin/game/${game.id}`, {
      method: "DELETE",
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.error || "Unable to delete this game.");
    } else {
      setItems((current) => current.filter((item) => item.id !== game.id));
      router.refresh();
    }
    setBusyId(null);
  }

  if (!items.length) {
    return (
      <section className="panel" style={{ marginTop: 24 }}>
        <h2>No games yet</h2>
        <p className="muted">Create a game to see it listed here.</p>
      </section>
    );
  }

  return (
    <section style={{ display: "grid", gap: 12, marginTop: 24 }}>
      {error && <p className="error" role="alert">{error}</p>}
      {items.map((game) => {
        const active = game.status === "active";
        const completed = game.status === "completed";
        const statusLabel =
          game.status.charAt(0).toUpperCase() + game.status.slice(1);
        const busy = busyId === game.id;

        return (
          <article
            className="panel"
            key={game.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div style={{ minWidth: 220 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="tag">{game.gameDate}</span>
                <span
                  className="tag"
                  style={{
                    color: active ? "#86efac" : "#d4d4d8",
                    borderColor: active ? "#166534" : "#52525b",
                  }}
                >
                  {statusLabel}
                </span>
              </div>
              <h2 style={{ margin: "12px 0 4px" }}>{game.title}</h2>
              <p className="muted" style={{ margin: 0 }}>
                {game.personName} · {game.hintCount} hints
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                className="btn secondary"
                type="button"
                disabled={busy || completed}
                onClick={() => changeStatus(game)}
              >
                {busy
                  ? "Working…"
                  : completed
                    ? "Completed"
                    : active
                      ? "Unschedule"
                      : "Activate"}
              </button>
              <button
                className="btn secondary"
                type="button"
                disabled={busy}
                onClick={() => deleteGame(game)}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
