import type { Metadata } from "next";
import styles from "../jobs/jobs.module.css";

export const metadata: Metadata = {
  title: "About · FixList",
};

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <div className="container">
        <h1 className={styles.heading}>About FixList</h1>
        <p className="about__text">
          FixList is a simple job tracker for handymen and small repair
          businesses. It keeps every job in one place, from the first quote
          through scheduling and the work itself to done, along with the
          client, the price and who is assigned, so nothing slips through the
          cracks.
        </p>
      </div>
    </main>
  );
}
