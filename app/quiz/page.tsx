"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { db } from "@/lib/firebase";
import { generateQuiz, type QuizQuestion } from "@/lib/api";

function QuizInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useRequireAuth();

  const [topic, setTopic] = useState(params.get("topic") || "Finance");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const started = useRef(false);

  useEffect(() => {
    if (!user || started.current) return;
    started.current = true;
    const t = sessionStorage.getItem("currentCourseTopic") || params.get("topic") || "Finance";
    const courseText = sessionStorage.getItem("currentCourseText") || "";
    setTopic(t);
    generateQuiz(courseText, t)
      .then((q) => setQuestions(q))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [user, params]);

  function choose(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === questions[current].correctIndex) setScore((s) => s + 1);
  }

  async function next() {
    if (current + 1 < questions.length) {
      setCurrent((c) => c + 1);
      setPicked(null);
      return;
    }
    if (user) {
      try {
        await updateDoc(doc(db, "users", user.uid), {
          completedCourses: arrayUnion({ topic, score, total: questions.length, date: Date.now() }),
        });
      } catch (e) {
        console.warn("Could not save score:", e);
      }
    }
    sessionStorage.setItem("lastScore", String(score));
    sessionStorage.setItem("lastTotal", String(questions.length));
    router.push(`/results?topic=${encodeURIComponent(topic)}`);
  }

  const q = questions[current];
  const isLast = current + 1 === questions.length;

  return (
    <>
      <Navbar logoHref="/dashboard">
        <li>
          <Link href="/dashboard"><i className="fa-solid fa-xmark"></i> Exit quiz</Link>
        </li>
      </Navbar>

      <section style={{ paddingTop: "8rem" }}>
        <div className="container course-body">
          <span className="section-label">Quiz — {topic}</span>

          {loading && (
            <div className="loading-block">
              <div className="spinner"></div>
              <p>Generating 10 unique questions...</p>
            </div>
          )}

          {error && (
            <div className="loading-block">
              <p style={{ color: "var(--error)" }}>Couldn&apos;t generate the quiz: {error}</p>
            </div>
          )}

          {q && (
            <div>
              <div className="quiz-progress">
                <span>Question {current + 1} / {questions.length}</span>
                <span>Score: {score}</span>
              </div>
              <div className="glass-card">
                <div className="quiz-question">{q.question}</div>
                <div className="quiz-options">
                  {q.options.map((opt, i) => {
                    let cls = "quiz-option";
                    if (picked !== null) {
                      if (i === q.correctIndex) cls += " correct";
                      else if (i === picked) cls += " incorrect";
                    }
                    return (
                      <button key={i} className={cls} onClick={() => choose(i)}>{opt}</button>
                    );
                  })}
                </div>
              </div>
              <div style={{ marginTop: "1.5rem", textAlign: "right" }}>
                <button className="btn btn-primary" disabled={picked === null} onClick={next}>
                  {isLast ? "Finish" : "Next"} <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function QuizPage() {
  return (
    <Suspense>
      <QuizInner />
    </Suspense>
  );
}
