'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import SimulatorRenderer from '@/components/tools/SimulatorRenderer';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getUserProfile, type AgeGroup } from '@/lib/auth';
import { generateCourse } from '@/lib/api';
import { getToolForTopic } from '@/lib/courses';
import ReactMarkdown from 'react-markdown';

function CourseInner() {
  const router = useRouter();
  const params = useSearchParams();
  const topic = params.get('topic') || 'Personal finance basics';
  const difficulty = params.get('difficulty') || 'Beginner';

  const { user } = useRequireAuth();
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('adults');
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showLab, setShowLab] = useState(true);
  const started = useRef(false);

  useEffect(() => {
    if (!user || started.current) return;
    started.current = true;
    (async () => {
      try {
        const profile = await getUserProfile(user.uid);
        const group = profile?.ageGroup || 'adults';
        setAgeGroup(group);
        const courseText = await generateCourse(topic, group, difficulty);
        sessionStorage.setItem('currentCourseText', courseText);
        sessionStorage.setItem('currentCourseTopic', topic);
        setText(courseText);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    })();
  }, [user, topic, difficulty]);

  const matchedTool = getToolForTopic(topic, ageGroup);

  return (
    <>
      <Navbar logoHref="/dashboard">
        <li>
          <Link href="/tools">
            <i className="fa-solid fa-flask"></i> Hands-On Lab
          </Link>
        </li>
        <li>
          <Link href="/dashboard">
            <i className="fa-solid fa-arrow-left"></i> Dashboard
          </Link>
        </li>
      </Navbar>

      <section style={{ paddingTop: '8rem' }}>
        <div className="container course-body">
          <span className="section-label">{difficulty}</span>
          <h2>{topic}</h2>

          {text === null && !error && (
            <div className="loading-block">
              <div className="spinner"></div>
              <p>Generating your course with AI...</p>
            </div>
          )}

          {error && (
            <div className="loading-block">
              <p style={{ color: 'var(--error)' }}>
                Couldn&apos;t generate the course: {error}
              </p>
              <p style={{ fontSize: '.85rem', marginTop: '.5rem' }}>
                Check that GROQ_API_KEY is set in .env.local and restart the dev
                server.
              </p>
            </div>
          )}

          {text !== null && (
            <div className="course-content">
              <ReactMarkdown>{text}</ReactMarkdown>
            </div>
          )}
        </div>

        {text !== null && (
          <div className="container" style={{ maxWidth: 1020, marginTop: '2.5rem' }}>
            <div className="sim-course-bridge">
              <div>
                <span className="section-label" style={{ marginBottom: '0.25rem' }}>
                  Reading → Doing
                </span>
                <h3 style={{ margin: 0 }}>
                  Practice &ldquo;{topic}&rdquo; in the Hands-On Lab
                </h3>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  Test what you just learned with live numbers before taking the quiz.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost sim-sm-btn"
                onClick={() => setShowLab((s) => !s)}
              >
                <i className={`fa-solid ${showLab ? 'fa-chevron-up' : 'fa-flask'}`}></i>{' '}
                {showLab ? 'Hide Simulator' : 'Open Simulator'}
              </button>
            </div>

            {showLab && (
              <div style={{ marginTop: '1rem' }}>
                <SimulatorRenderer toolId={matchedTool.id} mode="embedded" />
              </div>
            )}

            <div
              className="course-body"
              style={{
                marginTop: '2rem',
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <button
                className="btn btn-primary"
                onClick={() =>
                  router.push(`/quiz?topic=${encodeURIComponent(topic)}`)
                }
              >
                <i className="fa-solid fa-list-check"></i> Take the 10-question quiz
              </button>
              <Link href="/dashboard" className="btn btn-ghost">
                <i className="fa-solid fa-arrow-left"></i> Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export default function CoursePage() {
  return (
    <Suspense>
      <CourseInner />
    </Suspense>
  );
}
