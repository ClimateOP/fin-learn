"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getUserProfile, logOut, type AgeGroup } from "@/lib/auth";

interface Course { topic: string; difficulty: string; emoji: string }

const COURSES: Record<AgeGroup, Course[]> = {
  kids: [
    { topic: "What is money?", difficulty: "Beginner", emoji: "🪙" },
    { topic: "Saving vs. spending", difficulty: "Beginner", emoji: "🐷" },
    { topic: "Needs vs. wants", difficulty: "Beginner", emoji: "🧠" },
  ],
  teens: [
    { topic: "Budgeting your allowance", difficulty: "Beginner", emoji: "📒" },
    { topic: "How bank accounts work", difficulty: "Intermediate", emoji: "🏦" },
    { topic: "Intro to investing", difficulty: "Intermediate", emoji: "📈" },
    { topic: "Understanding credit", difficulty: "Advanced", emoji: "💳" },
  ],
  adults: [
    { topic: "Building an emergency fund", difficulty: "Beginner", emoji: "🛟" },
    { topic: "Stocks, bonds & mutual funds", difficulty: "Intermediate", emoji: "📊" },
    { topic: "Retirement planning basics", difficulty: "Intermediate", emoji: "🧓" },
    { topic: "Taxes & deductions 101", difficulty: "Advanced", emoji: "🧾" },
    { topic: "Debt payoff strategies", difficulty: "Advanced", emoji: "⚖️" },
  ],
};

const AGE_LABEL: Record<AgeGroup, string> = {
  kids: "Kids track",
  teens: "Teens track",
  adults: "Adults track",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useRequireAuth();
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("adults");
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid).then((p) => {
      setAgeGroup(p?.ageGroup || "adults");
      setCompleted(new Set((p?.completedCourses || []).map((c) => c.topic)));
      setReady(true);
    });
  }, [user]);

  async function onLogout(e: React.MouseEvent) {
    e.preventDefault();
    await logOut();
    router.push("/login");
  }

  return (
    <>
      <Navbar logoHref="/">
        <li style={{ color: "var(--text-faint)", fontSize: ".9rem" }}>{user?.email}</li>
        <li>
          <a href="#" onClick={onLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Log out
          </a>
        </li>
      </Navbar>

      <section style={{ paddingTop: "8rem" }}>
        <div className="container">
          <div className="reveal" style={{ marginBottom: "1rem" }}>
            <span className="section-label">{ready ? AGE_LABEL[ageGroup] : "Loading..."}</span>
            <h2 className="section-title">Pick a course to start</h2>
            <p className="section-sub">
              Each course is generated fresh, then followed by a 10-question quiz.
            </p>
          </div>

          <div className="course-grid">
            {!loading && ready &&
              COURSES[ageGroup].map((c) => {
                const done = completed.has(c.topic);
                return (
                  <div key={c.topic} className="glass-card course-card">
                    <div className="difficulty-tag">{c.difficulty}</div>
                    <h4>{c.emoji} {c.topic}</h4>
                    <p>{done ? "Completed — retake anytime to improve your score." : "Not started yet."}</p>
                    <Link
                      className={`btn ${done ? "btn-ghost" : "btn-primary"} btn-block`}
                      href={`/course?topic=${encodeURIComponent(c.topic)}&difficulty=${encodeURIComponent(c.difficulty)}`}
                    >
                      <i className={`fa-solid ${done ? "fa-rotate" : "fa-play"}`}></i>{" "}
                      {done ? "Retake" : "Start course"}
                    </Link>
                  </div>
                );
              })}
          </div>
        </div>
      </section>
    </>
  );
}
