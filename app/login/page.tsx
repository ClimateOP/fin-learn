"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { logIn, cleanFirebaseError } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await logIn(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(cleanFirebaseError(err));
      setBusy(false);
    }
  }

  return (
    <>
      <Navbar>
        <li><Link href="/signup">Sign up</Link></li>
      </Navbar>

      <section style={{ paddingTop: "10rem" }}>
        <div className="container">
          <div className="glass-card auth-card reveal">
            <span className="section-label">Welcome back</span>
            <h2 className="section-title" style={{ marginBottom: "1.5rem" }}>Log in</h2>
            <form onSubmit={onSubmit}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input id="password" type="password" required placeholder="Your password"
                  value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="form-error">{error}</div>
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? (
                  <><i className="fa-solid fa-spinner fa-spin"></i> Logging in...</>
                ) : (
                  <><i className="fa-solid fa-right-to-bracket"></i> Log in</>
                )}
              </button>
            </form>
            <p className="auth-switch">New here? <Link href="/signup">Create an account</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
