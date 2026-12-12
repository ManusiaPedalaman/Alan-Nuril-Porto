'use client';

import React, { useMemo, useState } from 'react';
import Link from '@/components/ui/AppLink';
import {
  ALL_PROJECTS,
  getLocalizedProject,
  type ProjectCategory,
  type ProjectItem,
  ProjectMockupArt,
} from '@/data/projects';
import { AuroraHeroCanvas } from '@/components/webgl/AuroraHeroCanvas';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

type FilterTab = 'ALL' | ProjectCategory;

const FILTER_TABS: FilterTab[] = ['ALL', 'WEBAPP', 'WEBSITE', 'UI/UX', 'DESIGN'];

function ViewportProjectCard({
  rawProject,
  idx,
  language,
  visitLabel,
  readMoreLabel,
}: {
  rawProject: ProjectItem;
  idx: number;
  language: 'en' | 'id';
  visitLabel: string;
  readMoreLabel: string;
}) {
  const { ref: cardRef, isActive } = useViewportActive<HTMLElement>();
  const project = getLocalizedProject(rawProject, language);
  const cardDelay = Math.min(idx * 45, 220);
  const detailHref = `/projects/${rawProject.id}`;

  return (
    <article
      ref={cardRef}
      className="project-showcase-card bento-anim"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{ '--bento-delay': `${Math.min(idx * 45, 270)}ms` } as React.CSSProperties}
    >
      <Link
        href={detailHref}
        className="project-card-thumb"
        aria-label={`${readMoreLabel} — ${project.title}`}
      >
        <div
          className="project-card-thumb-inner"
          style={{
            opacity: isActive ? 1 : 0,
            transition: 'transform 0.48s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease',
          }}
        >
          {isActive && <ProjectMockupArt projectId={project.id} />}
        </div>
      </Link>

      <div className="project-card-body">
        <h2 className="project-card-title">
          <SplitText text={project.title} delay={cardDelay} step={22} />
        </h2>
        <p className="project-card-desc">
          <SplitText text={project.description} delay={cardDelay + 55} />
        </p>

        <div className="project-card-tags">
          {project.tags.map((tag, tagIdx) => (
            <span key={tag} className="project-card-tag">
              <SplitText text={tag} delay={cardDelay + 90 + tagIdx * 28} step={18} />
            </span>
          ))}
        </div>

        <div className="project-card-actions">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-visit-btn"
          >
            <SplitText text={visitLabel} delay={cardDelay + 120} />
          </a>

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-github-btn"
            aria-label={`GitHub — ${project.title}`}
          >
            <GlitchIcon>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1.8C6.36 1.8 1.8 6.36 1.8 12c0 4.51 2.92 8.33 6.98 9.68.51.09.7-.22.7-.49v-1.78c-2.84.62-3.44-1.37-3.44-1.37-.46-1.18-1.13-1.49-1.13-1.49-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.98.85.09-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.04 0-1.11.4-2.02 1.05-2.74-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.81 1.05a9.78 9.78 0 0 1 5.12 0c1.95-1.32 2.81-1.05 2.81-1.05.56 1.4.21 2.44.1 2.7.65.72 1.05 1.63 1.05 2.74 0 3.92-2.39 4.78-4.67 5.03.37.32.69.94.69 1.9v2.81c0 .27.18.59.71.49A10.21 10.21 0 0 0 22.2 12c0-5.64-4.56-10.2-10.2-10.2Z" />
              </svg>
            </GlitchIcon>
            <span>
              <SplitText text="GitHub" delay={cardDelay + 145} />
            </span>
          </a>

          <Link href={detailHref} className="project-readmore-btn">
            <SplitText text={readMoreLabel} delay={cardDelay + 170} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProjectsPageView() {
  const { language, t } = useLanguage();
  const { ref: mainRef, isActive: isMainActive } = useViewportActive<HTMLElement>();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'ALL') return ALL_PROJECTS;
    return ALL_PROJECTS.filter((p) => p.categories.includes(activeFilter));
  }, [activeFilter]);

  return (
    <main
      ref={mainRef}
      id="main-content"
      data-frame-active={isMainActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        zIndex: 1,
        minHeight: '100vh',
        paddingTop: 'clamp(5.4rem, 9vh, 6.8rem)',
        paddingBottom: '4.5rem',
        overflow: 'hidden',
      }}
    >
      {/* Top Ambient Aurora Crown (Left Light Grey + Right Light Orange) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '520px',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <AuroraHeroCanvas />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Page Heading */}
        <h1 className="projects-page-title">
          <SplitText text={t('projects_page_title')} step={30} />
        </h1>

        {/* Category Filter Pills (ALL | WEBAPP | WEBSITE | UI/UX) */}
        <div className="projects-filter-bar" role="tablist" aria-label="Project categories">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            const label =
              tab === 'ALL'
                ? t('filter_all')
                : tab === 'WEBAPP'
                ? t('filter_webapp')
                : tab === 'WEBSITE'
                ? t('filter_website')
                : tab === 'UI/UX'
                ? t('filter_uiux')
                : t('filter_design');
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`projects-filter-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(tab)}
              >
                <SplitText text={label} delay={40} step={22} />
              </button>
            );
          })}
        </div>

        {/* Balanced 2x2 Responsive Pinned Project Showcase Grid */}
        {filteredProjects.length > 0 ? (
          <div className="projects-card-grid">
            {filteredProjects.map((rawProject, idx) => (
              <ViewportProjectCard
                key={`${activeFilter}-${rawProject.id}`}
                rawProject={rawProject}
                idx={idx}
                language={language}
                visitLabel={t('project_visit_site')}
                readMoreLabel={t('project_read_more')}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              maxWidth: '520px',
              margin: '1.5rem auto 3rem',
              padding: '2.25rem 1.5rem',
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              letterSpacing: '0.08em',
              color: 'var(--text-subtle)',
            }}
          >
            {language === 'id'
              ? 'Belum ada karya desain — segera hadir.'
              : 'No design works yet — coming soon.'}
          </div>
        )}
      </div>
    </main>
  );
}

