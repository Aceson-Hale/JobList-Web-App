"use client";

import { useEffect, useRef, useState } from "react";
import type { Tip } from "@/lib/types";
import styles from "./TipWidget.module.css";

// The widget is always in exactly one of these four states.
type TipState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "data"; tip: Tip };

// What the demo buttons ask for. "data" is the normal request.
type DemoMode = "loading" | "error" | "empty" | "data";

const demoButtons: { mode: DemoMode; label: string }[] = [
  { mode: "loading", label: "Show loading" },
  { mode: "error", label: "Show error" },
  { mode: "empty", label: "Show empty" },
  { mode: "data", label: "Show data" },
];

// Calls /api/tips and turns the response into the next state. "error" and
// "empty" add ?state=..., so those states come from real server responses.
async function fetchTipState(mode: "error" | "empty" | "data"): Promise<TipState> {
  const url = mode === "data" ? "/api/tips" : `/api/tips?state=${mode}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return {
        status: "error",
        message: `The server answered ${res.status}.`,
      };
    }
    const tips = (await res.json()) as Tip[];
    if (tips.length === 0) return { status: "empty" };
    // Picked after the fetch, in the browser, so the server render and the
    // first browser render match (both show "loading").
    const tip = tips[Math.floor(Math.random() * tips.length)];
    return { status: "data", tip };
  } catch {
    return { status: "error", message: "Check your connection." };
  }
}

export default function TipWidget() {
  const [state, setState] = useState<TipState>({ status: "loading" });
  // Counts requests, so a slow older response can't overwrite a newer one
  // when the demo buttons are clicked quickly.
  const requestId = useRef(0);

  // On mount: load a tip. The state already starts as "loading", so the
  // effect only sets state after the fetch finishes.
  useEffect(() => {
    const id = ++requestId.current;
    fetchTipState("data").then((next) => {
      if (id === requestId.current) setState(next);
    });
  }, []);

  async function run(mode: DemoMode) {
    const id = ++requestId.current;
    setState({ status: "loading" });
    // "Show loading" stops here and holds the skeleton until another button.
    if (mode === "loading") return;
    const next = await fetchTipState(mode);
    if (id === requestId.current) setState(next);
  }

  return (
    <section className={styles.widget} aria-labelledby="tip-heading">
      <h2 id="tip-heading" className={styles.heading}>
        Handyman Tip of the Day
      </h2>

      {/* aria-live: screen readers hear each new state as it appears. */}
      <div className={styles.body} aria-live="polite">
        {state.status === "loading" && (
          <div aria-busy="true">
            <span className={styles.srOnly}>Loading tip…</span>
            <span className={styles.skeleton} aria-hidden="true" />
            <span
              className={`${styles.skeleton} ${styles.skeletonShort}`}
              aria-hidden="true"
            />
          </div>
        )}

        {state.status === "error" && (
          <div className={styles.error} role="alert">
            <p>Couldn&apos;t load a tip. {state.message}</p>
            <button
              type="button"
              className="button button--primary"
              onClick={() => run("data")}
            >
              Try again
            </button>
          </div>
        )}

        {state.status === "empty" && (
          <p className={styles.muted}>No tips yet.</p>
        )}

        {state.status === "data" && (
          <p className={styles.tip}>{state.tip.text}</p>
        )}
      </div>

      {/* Demo controls: let a reviewer see every state on demand. */}
      <div className={styles.demo} role="group" aria-label="Demo states">
        <span className={styles.demoLabel}>Demo</span>
        {demoButtons.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            className={styles.demoButton}
            onClick={() => run(mode)}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
