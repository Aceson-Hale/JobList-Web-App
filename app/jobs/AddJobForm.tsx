"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Job } from "@/lib/jobs";
import styles from "./AddJobForm.module.css";

// Wait-for-server: nothing is added to the list until the API has saved the
// job and sent it back with its real id.
export default function AddJobForm({ onAdd }: { onAdd: (job: Job) => void }) {
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [price, setPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // The homepage's "Add a job" button links to /jobs#add-job: when we arrive
  // that way, put the cursor straight into the Title field.
  useEffect(() => {
    if (window.location.hash === "#add-job") {
      titleRef.current?.focus();
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          client,
          price: price === "" ? undefined : Number(price),
        }),
      });
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const job = (await res.json()) as Job;
      onAdd(job);
      setTitle("");
      setClient("");
      setPrice("");
    } catch {
      setError("Could not create job. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form id="add-job" className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.heading}>Add a job</h2>
      {/* A disabled fieldset disables every input and button inside it. */}
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <label className={styles.field}>
          <span>Title</span>
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Client</span>
          <input
            type="text"
            value={client}
            onChange={(event) => setClient(event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.priceField}`}>
          <span>Price ($)</span>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <button type="submit" className={styles.submit}>
          {isSubmitting ? "Adding…" : "Add job"}
        </button>
      </fieldset>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
