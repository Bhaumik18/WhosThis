"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export type GameState = {
  game: {
    id: string;
    date: string;
    title: string;
    status: string;
  };
  progress: {
    unlocked_hints: number;
    attempts: number;
    incorrect_guesses: number;
    remaining_incorrect_guesses: number;
    score: number;
    status: string;
    guessed_at: string | null;
    completed_at: string | null;
  } | null;
  hints: { hint_number: number; hint_text: string }[];
  result: {
    name: string;
    description: string | null;
    profession: string | null;
    image_path: string | null;
  } | null;
};

export default function Game({
  gameId,
  title,
  initialState,
  signedIn,
}: {
  gameId: string;
  title: string;
  initialState: GameState | null;
  signedIn: boolean;
}) {
  const [progress, setProgress] = useState(initialState?.progress ?? null);
  const [hints, setHints] = useState(initialState?.hints ?? []);
  const [result, setResult] = useState(initialState?.result ?? null);
  const [resultPopupOpen, setResultPopupOpen] = useState(false);
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(signedIn);
  const resultSeenRef = useRef(Boolean(initialState?.result));
  const closeResultButtonRef = useRef<HTMLButtonElement>(null);
  const count = progress?.unlocked_hints ?? 0;
  const finished =
    Boolean(result) ||
    progress?.status === "won" ||
    progress?.status === "lost";
  const resultImageUrl = result?.image_path
    ? createClient()
        .storage.from("person-images")
        .getPublicUrl(result.image_path).data.publicUrl
    : null;

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/game/${gameId}/hints`);
      const data = await response.json();
      if (response.status === 401) {
        setIsSignedIn(false);
        return;
      }
      if (!response.ok) {
        setMessage(data.error || "Could not load your game progress.");
        return;
      }
      setIsSignedIn(true);
      setProgress(data.progress ?? null);
      setHints(Array.isArray(data.hints) ? data.hints : []);
      setResult(data.result ?? null);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load your game progress.",
      );
    }
  }, [gameId]);

  useEffect(() => {
    if (signedIn) void load();
  }, [load, signedIn]);

  useEffect(() => {
    if (result && !resultSeenRef.current) {
      setResultPopupOpen(true);
    }
    resultSeenRef.current = Boolean(result);
  }, [result]);

  useEffect(() => {
    if (!resultPopupOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setResultPopupOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    closeResultButtonRef.current?.focus();
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [resultPopupOpen]);

  async function reveal() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/game/${gameId}/hint`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Could not reveal hint");
      } else {
        await load();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not reveal hint",
      );
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!guess.trim()) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/game/${gameId}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Could not submit guess");
        return;
      }
      setMessage(
        data.correct
          ? `Correct! You scored ${data.score} points.`
          : "Not quite. Try another answer, or reveal the next hint.",
      );
      if (data.correct) setGuess("");
      await load();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not submit guess",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
    <section className="game-panel panel">
      <header className="game-header">
        <div className="game-heading">
          <span className="tag">TODAY&apos;S PERSON</span>
          <h2>{title}</h2>
          <p className="muted">
            Unlock clues one by one. Fewer clues means more points.
          </p>
        </div>
        <div className="game-score" aria-label={`${progress?.score ?? 0} points`}>
          <div className="stat">{progress?.score ?? 0}</div>
          <span className="muted">POINTS</span>
        </div>
      </header>
      {!isSignedIn ? (
        <div className="hint game-auth-message">
          <p>Sign in to play and save your score.</p>
          <Link className="btn" href="/login">
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="game-hints">
            {hints.map((hint) => (
              <div className="hint game-hint" key={hint.hint_number}>
                <div className="game-hint-number">
                  HINT {hint.hint_number}
                </div>
                {hint.hint_text}
              </div>
            ))}
          </div>
          {finished ? (
            <div className="hint game-result-inline">
              <div
                className={progress?.status === "won" ? "success" : "muted"}
                style={{ fontWeight: 800 }}
              >
                {progress?.status === "won"
                  ? "Mystery solved!"
                  : progress?.status === "lost"
                    ? "Game over"
                    : "Game completed"}
              </div>
              {result && (
                <>
                  {resultImageUrl && (
                    <img
                      className="result-image"
                      src={resultImageUrl}
                      alt={`Portrait of ${result.name}`}
                    />
                  )}
                  <p>
                    Answer: <strong>{result.name}</strong>
                  </p>
                  {result.profession && <p>{result.profession}</p>}
                  {result.description && <p>{result.description}</p>}
                </>
              )}
              {progress && <p>Your score: {progress.score} points</p>}
              {result && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => setResultPopupOpen(true)}
                >
                  View result
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="game-actions">
                <button
                  className="btn secondary"
                  onClick={reveal}
                  disabled={busy || count >= 7}
                >
                  {busy
                    ? "Please wait…"
                    : count === 0
                      ? "Reveal first hint"
                      : count >= 7
                        ? "All hints revealed"
                        : "Reveal next hint"}
                </button>
                <span className="muted game-hint-count">
                  {count} of 7 hints revealed
                </span>
              </div>
              {progress && (
                <p className="muted game-remaining">
                  {progress.remaining_incorrect_guesses} incorrect guesses
                  remaining
                </p>
              )}
              <form
                className="game-guess-form"
                onSubmit={submit}
              >
                <input
                  className="field"
                  value={guess}
                  onChange={(event) => setGuess(event.target.value)}
                  placeholder="Who do you think it is?"
                />
                <button className="btn" disabled={busy || !guess.trim()}>
                  Submit guess
                </button>
              </form>
            </>
          )}
          {message && (
            <p
              className={`game-message ${message.startsWith("Correct") ? "success" : "muted"}`}
            >
              {message}
            </p>
          )}
        </>
      )}
    </section>
    {result && resultPopupOpen && (
      <div
        className="result-modal-backdrop"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setResultPopupOpen(false);
          }
        }}
      >
        <section
          className="result-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-modal-title"
        >
          <button
            ref={closeResultButtonRef}
            className="result-modal-close"
            type="button"
            aria-label="Close result"
            onClick={() => setResultPopupOpen(false)}
          >
            &times;
          </button>
          <span className="tag">
            {progress?.status === "won" ? "MYSTERY SOLVED" : "THE ANSWER"}
          </span>
          <h2 id="result-modal-title">{result.name}</h2>
          {resultImageUrl && (
            <img
              className="result-image"
              src={resultImageUrl}
              alt={`Portrait of ${result.name}`}
            />
          )}
          {result.profession && (
            <p className="result-modal-profession">{result.profession}</p>
          )}
          {result.description && <p>{result.description}</p>}
          {progress && (
            <p className="success">Your score: {progress.score} points</p>
          )}
          <button
            className="btn"
            type="button"
            onClick={() => setResultPopupOpen(false)}
          >
            Continue
          </button>
        </section>
      </div>
    )}
    </>
  );
}
