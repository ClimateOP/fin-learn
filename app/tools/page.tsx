'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import SimulatorRenderer from '@/components/tools/SimulatorRenderer';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { usePracticedTools } from '@/hooks/useToolState';
import { getUserProfile, logOut, type AgeGroup } from '@/lib/auth';
import {
  AGE_TRACK_LABEL,
  TOOLS,
  getToolById,
  type ToolId,
} from '@/lib/courses';

type FilterTrack = 'all' | AgeGroup;

function ToolsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading } = useRequireAuth();
  const practiced = usePracticedTools();

  const [userTrack, setUserTrack] = useState<AgeGroup>('adults');
  const [filter, setFilter] = useState<FilterTrack>('all');
  const [selectedTool, setSelectedTool] = useState<ToolId>('compound-interest');
  const [profileLoaded, setProfileLoaded] = useState(false);

  const toolParam = params.get('tool');
  const trackParam = params.get('track') as FilterTrack | null;

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid).then((p) => {
      const group = p?.ageGroup || 'adults';
      setUserTrack(group);
      if (trackParam === 'kids' || trackParam === 'teens' || trackParam === 'adults' || trackParam === 'all') {
        setFilter(trackParam);
      } else {
        setFilter('all');
      }
      const requested = getToolById(toolParam);
      if (requested) {
        setSelectedTool(requested.id);
      } else {
        const firstForUser = TOOLS.find((t) => t.ageGroup === group) || TOOLS[0];
        setSelectedTool(firstForUser.id);
      }
      setProfileLoaded(true);
    });
  }, [user, toolParam, trackParam]);

  async function onLogout(e: React.MouseEvent) {
    e.preventDefault();
    await logOut();
    router.push('/login');
  }

  const visibleTools =
    filter === 'all' ? TOOLS : TOOLS.filter((t) => t.ageGroup === filter);

  function selectTool(id: ToolId) {
    setSelectedTool(id);
    router.replace(`/tools?tool=${encodeURIComponent(id)}`, { scroll: false });
  }

  return (
    <>
      <Navbar logoHref="/dashboard">
        <li>
          <Link href="/dashboard">
            <i className="fa-solid fa-house"></i> Dashboard
          </Link>
        </li>
        <li style={{ color: 'var(--text-faint)', fontSize: '.9rem' }}>
          {user?.email}
        </li>
        <li>
          <a href="#" onClick={onLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Log out
          </a>
        </li>
      </Navbar>

      <section style={{ paddingTop: '7.5rem' }}>
        <div className="container">
          <div className="sim-page-top">
            <div>
              <span className="section-label">
                Hands-On Finance Lab · {practiced.size}/{TOOLS.length} Practiced
              </span>
              <h2 className="section-title">Practice money decisions live</h2>
              <p className="section-sub">
                Reading explains the rules—simulators let you test real numbers,
                compare strategies, and see consequences instantly.
              </p>
            </div>
            <Link href="/dashboard" className="btn btn-ghost sim-sm-btn">
              <i className="fa-solid fa-arrow-left"></i> Back to Courses
            </Link>
          </div>

          <div className="sim-filter-row" role="tablist" aria-label="Filter simulators by track">
            {(
              [
                ['all', 'All Simulators (8)'],
                ['kids', `Kids (8–12)${userTrack === 'kids' ? ' ★' : ''}`],
                ['teens', `Teens (13–19)${userTrack === 'teens' ? ' ★' : ''}`],
                ['adults', `Adults (20+)${userTrack === 'adults' ? ' ★' : ''}`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`sim-chip${filter === key ? ' active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {!loading && profileLoaded && (
            <>
              <div className="sim-picker-grid">
                {visibleTools.map((tool) => {
                  const active = selectedTool === tool.id;
                  const done = practiced.has(tool.id);
                  const isRecommended = tool.ageGroup === userTrack;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      className={`sim-picker-card${active ? ' active' : ''}`}
                      onClick={() => selectTool(tool.id)}
                    >
                      <div className="sim-picker-top">
                        <span className="sim-picker-emoji">{tool.emoji}</span>
                        <div className="sim-picker-badges">
                          {isRecommended && (
                            <span className="sim-pill-rec">Your track</span>
                          )}
                          {done && (
                            <span className="sim-pill-done">
                              <i className="fa-solid fa-check"></i> Tried
                            </span>
                          )}
                        </div>
                      </div>
                      <h4>{tool.shortTitle}</h4>
                      <span className="sim-picker-track">
                        {AGE_TRACK_LABEL[tool.ageGroup]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: '1.75rem' }}>
                <SimulatorRenderer toolId={selectedTool} mode="standalone" />
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function ToolsPage() {
  return (
    <Suspense>
      <ToolsInner />
    </Suspense>
  );
}
