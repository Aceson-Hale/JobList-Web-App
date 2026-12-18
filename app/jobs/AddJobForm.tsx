"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { Job } from "@/lib/types";
import { addJob, type AddJobResult } from "./actions";
import styles from "./AddJobForm.module.css";

// Adds a job through the addJob Server Action (actions.ts). Wait-for-server:
// nothing is added to the list until the action has saved the job and sent
// it back with its real id.
export default function AddJobForm({ onAdd }: { onAdd: (job: Job) => void }) {
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [price, setPrice] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  // useActionState runs the action, tracks isPending while it's on the
  // server, and keeps its last result (so an error can be shown below).
  const [result, submitAction, isPending] = useActionState(
    async (_previous: AddJobResult | null, formData: FormData) => {
      let next: AddJobResult;
      try {
        next = await addJob(formData);
      } catch {
        // The action couldn't be reached at all (offline, server down).
        next = { ok: false, error: "Could not create job. Try again." };
      }
      if (next.ok) {
        onAdd(next.job);
        setTitle("");
        setClient("");
        setPrice("");
      }
      return next;
    },
    null,
  );

  // The homepage's "Add a job" button links to /jobs#add-job: when we arrive
  // that way, put the cursor straight into the Title field.
  useEffect(() => {
    if (window.location.hash === "#add-job") {
      titleRef.current?.focus();
    }
  }, []);

  // Sends the form's fields to the action. Called from onSubmit (not the
  // form's action prop) so React doesn't reset these controlled inputs when
  // the server returns a validation error: the user's text stays to fix.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => submitAction(formData));
  }

  const error = !isPending && result && !result.ok ? result.error : null;

  return (
    <form id="add-job" className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.heading}>Add a job</h2>
      {/* A disabled fieldset disables every input and button inside it. */}
      <fieldset className={styles.fields} disabled={isPending}>
        <label className={styles.field}>
          <span>Title</span>
          <input
            ref={titleRef}
            type="text"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Client</span>
          <input
            type="text"
            name="client"
            value={client}
            onChange={(event) => setClient(event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.priceField}`}>
          <span>Price ($)</span>
          <input
            type="number"
            name="price"
            min="0"
            step="1"
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <button type="submit" className={styles.submit}>
          {isPending ? "Adding…" : "Add job"}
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
