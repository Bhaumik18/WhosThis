"use client";
import { useState } from "react";
export default function AdminPanel() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [date, setDate] = useState(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
      new Date(),
    ),
  );
  const [title, setTitle] = useState("Person of the Day");
  const [hints, setHints] = useState(["", "", "", "", "", "", ""]);
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const fd = new FormData();
      fd.set("name", name);
      fd.set("description", description);
      fd.set("answer", answer || name);
      fd.set("game_date", date);
      fd.set("title", title);
      fd.set("hints", JSON.stringify(hints));
      if (image) fd.set("image", image);

      const response = await fetch("/api/admin/game", {
        method: "POST",
        body: fd,
      });
      const result = await response.json();
      setMessage(
        response.ok
          ? "Game created and activated."
          : result.error || "Failed to create game.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to create game.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="panel"
      onSubmit={create}
      style={{ display: "grid", gap: 12 }}
    >
      <h2>Create daily game</h2>
      <input
        className="field"
        required
        placeholder="Person's name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="field"
        placeholder="Game title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="field"
        placeholder="Short description (admin only)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <label className="muted">
        Accepted answers (comma or newline separated; defaults to person's name)
        <textarea
          className="field"
          value={answer}
          placeholder="A person's name, nickname, alternate name"
          onChange={(e) => setAnswer(e.target.value)}
        />
      </label>
      <label className="muted">
        Game date
        <input
          className="field"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <label className="muted">
        Person image
        <input
          className="field"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
        />
      </label>
      <h3>Seven hints (easy to hard or hard to easy as you prefer)</h3>
      {hints.map((h, i) => (
        <input
          className="field"
          key={i}
          required
          placeholder={`Hint ${i + 1}`}
          value={h}
          onChange={(e) =>
            setHints((old) => old.map((v, n) => (n === i ? e.target.value : v)))
          }
        />
      ))}
      <button className="btn" disabled={busy}>
        {busy ? "Activating…" : "Create & activate game"}
      </button>
      {message && (
        <p className={message.startsWith("Game created") ? "success" : "error"}>
          {message}
        </p>
      )}
    </form>
  );
}
