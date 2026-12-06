import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CurrentYear from '@/components/CurrentYear';

export default function Home() {
  return (
    <>
      <Navbar>
        <li>
          <a href="#features">Features</a>
        </li>
        <li>
          <a href="#how">How it works</a>
        </li>
        <li>
          <Link href="/login">Log in</Link>
        </li>
        <li>
          <Link
            href="/signup"
            className="btn btn-primary"
            style={{ padding: '.6rem 1.2rem' }}
          >
            Get started
          </Link>
        </li>
      </Navbar>

      <section className="hero">
        <div className="container hero-inner reveal">
          <h1>
            Finance, finally explained
            <br />
            for your age group.
          </h1>
          <p>
            AI-generated courses and quizzes, tailored to Kids, Teens, and
            Adults.
          </p>
          <div className="hero-actions">
            <Link href="/signup" className="btn btn-primary">
              <i className="fa-solid fa-graduation-cap"></i> Start learning free
            </Link>
            <a href="#how" className="btn btn-ghost">
              <i className="fa-solid fa-play"></i> See how it works
            </a>
          </div>
        </div>
      </section>

      <section id="features">
        <div className="container">
          <div
            className="reveal"
            style={{ textAlign: 'center', marginBottom: '2rem' }}
          >
            <br></br>
            <span className="section-label">Why FinLearn</span>
            <h2 className="section-title">One place, not fifty tabs.</h2>
          </div>
          <div className="feature-grid">
            <div className="glass-card feature-card reveal d1">
              <i className="fa-solid fa-child-reaching"></i>
              <h3>Age-matched content</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '.9rem' }}>
                Courses written at the right level — from pocket money to
                portfolios.
              </p>
            </div>
            <div className="glass-card feature-card reveal d2">
              <i className="fa-solid fa-sliders"></i>
              <h3>AI lessons + live simulators</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '.9rem' }}>
                Read fresh AI lessons, then immediately practice with hands-on
                budget, investing, and debt simulators.
              </p>
            </div>
            <div className="glass-card feature-card reveal d3">
              <i className="fa-solid fa-list-check"></i>
              <h3>Instant quizzes</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '.9rem' }}>
                10 unique MCQs after every course to actually test
                understanding.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how">
        <div className="container">
          <div
            className="reveal"
            style={{ textAlign: 'center', marginBottom: '2rem' }}
          >
            <span className="section-label">How it works</span>
            <h2 className="section-title">
              Four steps to financially literate.
            </h2>
          </div>
          <div className="steps">
            {[
              ['1', 'Sign up', 'Tell us your age group.', 'd1'],
              ['2', 'Pick a course', 'Choose a topic & difficulty.', 'd2'],
              [
                '3',
                'Learn & practice',
                'AI lesson + hands-on simulator.',
                'd3',
              ],
              ['4', 'Get quizzed', '10 MCQs, instant score.', 'd4'],
            ].map(([n, title, desc, d]) => (
              <div key={n} className={`glass-card step reveal ${d}`}>
                <div className="num">{n}</div>
                <h4>{title}</h4>
                <p style={{ color: 'var(--text-faint)', fontSize: '.85rem' }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div
            className="glass-card reveal"
            style={{ textAlign: 'center', padding: '3rem 2rem' }}
          >
            <h2 className="section-title" style={{ marginBottom: '1rem' }}>
              Ready to actually understand money?
            </h2>
            <Link href="/signup" className="btn btn-primary">
              <i className="fa-solid fa-arrow-right"></i> Create free account
            </Link>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          FinLearn — built for every age · © {<CurrentYear />}
        </div>
      </footer>
    </>
  );
}
