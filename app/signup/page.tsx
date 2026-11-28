"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { signUp, cleanFirebaseError, type AgeGroup } from "@/lib/auth";

const AGES: { id: AgeGroup; emoji: string; label: string; range: string }[] = [
  { id: "kids", emoji: "🧒", label: "Kids", range: "Ages 8–12" },
  { id: "teens", emoji: "🧑", label: "Teens", range: "Ages 13–19" },
  { id: "adults", emoji: "💼", label: "Adults", range: "20+" },
];

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState<AgeGroup | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!age) return setError("Please select your age group.");
    setBusy(true);
    try {
      await signUp(email.trim(), password, age);
      router.push("/dashboard");
    } catch (err) {
      setError(cleanFirebaseError(err));
      setBusy(false);
    }
  }

  return (
    <>
      <Navbar>
        <li><Link href="/login">Log in</Link></li>
      </Navbar>

      <section style={{ paddingTop: "8rem" }}>
        <div className="container">
          <div className="glass-card auth-card reveal">
            <span className="section-label">Get started</span>
            <h2 className="section-title" style={{ marginBottom: "1.5rem" }}>Create your account</h2>

            <form onSubmit={onSubmit}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input id="password" type="password" required minLength={6} placeholder="At least 6 characters"
                  value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>

              <div className="form-group">
                <label>Age group</label>
                <div className="age-grid">
                  {AGES.map((a) => (
                    <div key={a.id}
                      className={`age-card${age === a.id ? " selected" : ""}`}
                      onClick={() => setAge(a.id)}>
                      <div className="emoji">{a.emoji}</div>
                      <h3>{a.label}</h3>
                      <p>{a.range}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-error">{error}</div>
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? (
                  <><i className="fa-solid fa-spinner fa-spin"></i> Creating account...</>
                ) : (
                  <><i className="fa-solid fa-user-plus"></i> Create account</>
                )}
              </button>
            </form>
            <p className="auth-switch">Already have an account? <Link href="/login">Log in</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
