"use client";
import { Suspense, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getToolForTopic } from "@/lib/courses";

const subscribe = () => () => {};

function ResultsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const topic = params.get("topic") || "Course";
  useRequireAuth();

  const score = useSyncExternalStore(
    subscribe,
    () => parseInt(sessionStorage.getItem("lastScore") || "0", 10),
    () => 0,
  );
  const total = useSyncExternalStore(
    subscribe,
    () => parseInt(sessionStorage.getItem("lastTotal") || "10", 10),
    () => 10,
  );

  const pct = total ? Math.round((score / total) * 100) : 0;
  let verdict: string, feedback: string;
  if (pct >= 80) {
    verdict = "Excellent work! 🎉";
    feedback = "You've got a strong grasp of this topic. Ready for the next one?";
  } else if (pct >= 50) {
    verdict = "Good effort!";
    feedback = "You're getting there — a retake could push your score even higher.";
  } else {
    verdict = "Keep going!";
    feedback = "This topic needs another pass. Retaking the course will help it stick.";
  }

  const tool = getToolForTopic(topic);

  return (
    <>
      <Navbar logoHref="/dashboard">
        <li>
          <Link href="/tools"><i className="fa-solid fa-flask"></i> Hands-On Lab</Link>
        </li>
        <li>
          <Link href="/dashboard"><i className="fa-solid fa-house"></i> Dashboard</Link>
        </li>
      </Navbar>

      <section style={{ paddingTop: "10rem" }}>
        <div className="container">
          <div className="glass-card auth-card reveal" style={{ maxWidth: 520 }}>
            <span className="section-label">{topic}</span>
            <h2 className="section-title">{verdict}</h2>
            <div className="result-stats">
              <div className="result-stat"><div className="num">{score}</div><div className="lbl">Correct</div></div>
              <div className="result-stat"><div className="num">{total}</div><div className="lbl">Total</div></div>
              <div className="result-stat"><div className="num">{pct}%</div><div className="lbl">Score</div></div>
            </div>
            <p style={{ color: "var(--text-dim)", marginBottom: "1.5rem" }}>{feedback}</p>
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", justifyContent: "center" }}>
              <button className="btn btn-ghost"
                onClick={() => router.push(`/course?topic=${encodeURIComponent(topic)}&difficulty=Beginner`)}>
                <i className="fa-solid fa-rotate"></i> Retake course
              </button>
              <Link className="btn btn-ghost" href={`/tools?tool=${encodeURIComponent(tool.id)}`}>
                <i className="fa-solid fa-sliders"></i> Practice in Lab
              </Link>
              <Link className="btn btn-primary" href="/dashboard">
                <i className="fa-solid fa-arrow-right"></i> More courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ResultsPage() {
  return (
    <Suspense>
      <ResultsInner />
    </Suspense>
  );
}
