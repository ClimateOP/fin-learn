'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getUserProfile } from '@/lib/auth';
import { generateCourse } from '@/lib/api';
import ReactMarkdown from 'react-markdown';

function CourseInner() {
  const router = useRouter();
  const params = useSearchParams();
  const topic = params.get('topic') || 'Personal finance basics';
  const difficulty = params.get('difficulty') || 'Beginner';

  const { user } = useRequireAuth();
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (!user || started.current) return;
    started.current = true;
    (async () => {
      try {
        const profile = await getUserProfile(user.uid);
        const courseText = await generateCourse(
          topic,
          profile?.ageGroup || 'adults',
          difficulty,
        );
        sessionStorage.setItem('currentCourseText', courseText);
        sessionStorage.setItem('currentCourseTopic', topic);
        setText(courseText);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    })();
  }, [user, topic, difficulty]);

  return (
    <>
      <Navbar logoHref="/dashboard">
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
            <>
              <div className="course-content">
                <ReactMarkdown>{text}</ReactMarkdown>
              </div>
              <div style={{ marginTop: '2rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={() =>
                    router.push(`/quiz?topic=${encodeURIComponent(topic)}`)
                  }
                >
                  <i className="fa-solid fa-list-check"></i> Take the
                  10-question quiz
                </button>
              </div>
            </>
          )}
        </div>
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
