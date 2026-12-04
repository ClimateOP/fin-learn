"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { usePracticedTools } from "@/hooks/useToolState";
import { getUserProfile, logOut, type AgeGroup } from "@/lib/auth";
import { COURSES, TOOLS, getToolById } from "@/lib/courses";

const AGE_LABEL: Record<AgeGroup, string> = {
  kids: "Kids track",
  teens: "Teens track",
  adults: "Adults track",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useRequireAuth();
  const practicedTools = usePracticedTools();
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

  const trackTools = TOOLS.filter((t) => t.ageGroup === ageGroup);

  return (
    <>
      <Navbar logoHref="/">
        <li>
          <Link href="/tools">
            <i className="fa-solid fa-flask"></i> Hands-On Lab
          </Link>
        </li>
        <li style={{ color: "var(--text-faint)", fontSize: ".9rem" }}>{user?.email}</li>
        <li>
          <a href="#" onClick={onLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Log out
          </a>
        </li>
      </Navbar>

      <section style={{ paddingTop: "8rem" }}>
        <div className="container">
          <div className="sim-page-top reveal" style={{ marginBottom: "1rem" }}>
            <div>
              <span className="section-label">{ready ? AGE_LABEL[ageGroup] : "Loading..."}</span>
              <h2 className="section-title">Pick a course to start</h2>
              <p className="section-sub">
                Each course pairs an AI lesson with a hands-on simulator and a 10-question quiz.
              </p>
            </div>
            <Link href="/tools" className="btn btn-ghost sim-sm-btn">
              <i className="fa-solid fa-flask"></i> Open Hands-On Lab
            </Link>
          </div>

          <div className="course-grid">
            {!loading && ready &&
              COURSES[ageGroup].map((c) => {
                const done = completed.has(c.topic);
                const tool = getToolById(c.toolId);
                return (
                  <div key={c.topic} className="glass-card course-card">
                    <div className="sim-card-top-row">
                      <div className="difficulty-tag" style={{ marginBottom: 0 }}>{c.difficulty}</div>
                      {tool && (
                        <Link
                          href={`/tools?tool=${encodeURIComponent(tool.id)}`}
                          className="sim-inline-lab-link"
                          title={`Practice with ${tool.title}`}
                        >
                          {tool.emoji} {tool.shortTitle}
                        </Link>
                      )}
                    </div>
                    <h4 style={{ marginTop: "0.8rem" }}>{c.emoji} {c.topic}</h4>
                    <p>
                      {done
                        ? "Completed — retake anytime to improve your score."
                        : c.summary}
                    </p>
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

          {!loading && ready && (
            <div style={{ marginTop: "4rem" }}>
              <div className="sim-page-top" style={{ marginBottom: "1rem" }}>
                <div>
                  <span className="section-label">Reading → Doing</span>
                  <h3 className="section-title" style={{ fontSize: "clamp(1.4rem, 3vw, 2rem)" }}>
                    Interactive Simulators for Your Track
                  </h3>
                  <p className="section-sub">
                    Experiment with budgets, compound growth, debt payoff, and savings goals in real time.
                  </p>
                </div>
                <Link href="/tools" className="btn btn-primary sim-sm-btn">
                  All 8 Simulators <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>

              <div className="course-grid">
                {trackTools.map((tool) => {
                  const tried = practicedTools.has(tool.id);
                  return (
                    <div key={tool.id} className="glass-card course-card">
                      <div className="sim-card-top-row">
                        <span className="difficulty-tag" style={{ marginBottom: 0 }}>
                          <i className={`fa-solid ${tool.icon}`}></i> Simulator
                        </span>
                        {tried && (
                          <span className="sim-pill-done">
                            <i className="fa-solid fa-check"></i> Practiced
                          </span>
                        )}
                      </div>
                      <h4 style={{ marginTop: "0.8rem" }}>{tool.emoji} {tool.title}</h4>
                      <p>{tool.description}</p>
                      <Link
                        className="btn btn-ghost btn-block"
                        href={`/tools?tool=${encodeURIComponent(tool.id)}`}
                      >
                        <i className="fa-solid fa-sliders"></i> Launch Simulator
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
