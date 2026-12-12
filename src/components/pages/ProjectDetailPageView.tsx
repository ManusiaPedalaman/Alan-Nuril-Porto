'use client';

import React from 'react';
import Link from '@/components/ui/AppLink';
import {
  ALL_PROJECTS,
  getLocalizedProject,
  type ProjectItem,
  ProjectMockupArt,
} from '@/data/projects';
import { AuroraHeroCanvas } from '@/components/webgl/AuroraHeroCanvas';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

export function ProjectDetailPageView({ project }: { project: ProjectItem }) {
  const { language, t } = useLanguage();
  const { ref: mainRef, isActive } = useViewportActive<HTMLElement>();
  const isId = language === 'id';
  const localized = getLocalizedProject(project, language);
  const otherProjects = ALL_PROJECTS.filter((item) => item.id !== project.id);

  return (
    <main
      ref={mainRef}
      id="main-content"
      className="project-detail-main"
      data-frame-active={isActive ? 'true' : 'false'}
    >
      {/* Top Ambient Aurora Crown */}
      <div className="project-detail-aurora" aria-hidden="true">
        <AuroraHeroCanvas />
      </div>

      <div className="project-detail-container">
        {/* Top Back Navigation */}
        <div className="project-detail-nav bento-anim" style={{ '--bento-delay': '20ms' } as React.CSSProperties}>
          <Link href="/projects" className="project-detail-back">
            <span aria-hidden="true">←</span>
            <span>{isId ? 'Kembali ke Proyek' : 'Back to Projects'}</span>
          </Link>
        </div>

        {/* Hero Title & Metadata Header */}
        <header className="project-detail-header bento-anim" style={{ '--bento-delay': '55ms' } as React.CSSProperties}>
          <div className="project-detail-meta-row">
            <span className="project-detail-status">
              <span
                className="project-detail-status-dot"
                style={{ backgroundColor: project.statusColor }}
                aria-hidden="true"
              />
              <span>{localized.statusLabel}</span>
            </span>
            <span className="project-detail-meta-sep" aria-hidden="true">•</span>
            <span className="project-detail-meta-text">{project.code}</span>
            <span className="project-detail-meta-sep" aria-hidden="true">•</span>
            <span className="project-detail-meta-text">{project.year}</span>
            <span className="project-detail-meta-sep" aria-hidden="true">•</span>
            <span className="project-detail-meta-text">{project.categories.join(' / ')}</span>
          </div>

          <h1 className="project-detail-title">
            <SplitText text={localized.title} immediate step={22} />
          </h1>

          <p className="project-detail-subtitle">
            <SplitText text={localized.shortSubtitle} immediate delay={70} />
          </p>

          <div className="project-detail-actions">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn"
              style={{ fontWeight: 700 }}
            >
              <SplitText text={t('works_visit_site')} immediate delay={110} />
            </a>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn"
            >
              <GlitchIcon>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 1.8C6.36 1.8 1.8 6.36 1.8 12c0 4.51 2.92 8.33 6.98 9.68.51.09.7-.22.7-.49v-1.78c-2.84.62-3.44-1.37-3.44-1.37-.46-1.18-1.13-1.49-1.13-1.49-.93-.63.07-.62.07-.62 1.03.07 1.57 1.05 1.57 1.05.91 1.56 2.39 1.11 2.98.85.09-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.04 0-1.11.4-2.02 1.05-2.74-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.81 1.05a9.78 9.78 0 0 1 5.12 0c1.95-1.32 2.81-1.05 2.81-1.05.56 1.4.21 2.44.1 2.7.65.72 1.05 1.63 1.05 2.74 0 3.92-2.39 4.78-4.67 5.03.37.32.69.94.69 1.9v2.81c0 .27.18.59.71.49A10.21 10.21 0 0 0 22.2 12c0-5.64-4.56-10.2-10.2-10.2Z" />
                </svg>
              </GlitchIcon>
              <span>
                <SplitText text={t('works_github_repo')} immediate delay={140} />
              </span>
            </a>
          </div>
        </header>

        {/* Full-Width Case Study Visual Frame */}
        <section
          aria-label={`${localized.title} visual preview`}
          className="project-detail-preview bento-anim"
          style={{ '--bento-delay': '120ms' } as React.CSSProperties}
        >
          <ProjectMockupArt projectId={project.id} />
        </section>

        {/* Two-Column Case Study Overview + Specifications & Tech Stack */}
        <section
          className="project-detail-grid bento-anim"
          style={{ '--bento-delay': '170ms' } as React.CSSProperties}
        >
          <article className="bento-card project-detail-story-card">
            <h2 className="project-detail-section-heading">
              {isId ? 'Ringkasan Proyek' : 'Project Overview'}
            </h2>
            <p className="project-detail-lead">{localized.description}</p>
            <p className="project-detail-story">{localized.fullStory}</p>
          </article>

          <aside className="bento-card project-detail-specs-card">
            <h2 className="project-detail-section-heading">
              {isId ? 'Detail & Teknologi' : 'Specifications & Stack'}
            </h2>

            <dl className="project-detail-spec-list">
              <div className="project-detail-spec-item">
                <dt>{isId ? 'Tahun' : 'Year'}</dt>
                <dd>{project.year}</dd>
              </div>
              <div className="project-detail-spec-item">
                <dt>{isId ? 'Kode' : 'Code'}</dt>
                <dd>{project.code}</dd>
              </div>
              <div className="project-detail-spec-item">
                <dt>{isId ? 'Kategori' : 'Category'}</dt>
                <dd>{project.categories.join(', ')}</dd>
              </div>
              <div className="project-detail-spec-item">
                <dt>Status</dt>
                <dd style={{ color: project.statusColor }}>{localized.statusLabel}</dd>
              </div>
            </dl>

            <div className="project-detail-stack-wrap">
              <div className="project-detail-stack-label">
                {isId ? 'Teknologi Utama' : 'Core Technologies'}
              </div>
              <div className="project-detail-tags">
                {project.tags.map((tech) => (
                  <span key={tech} className="project-detail-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* Other Projects Navigation Grid */}
        {otherProjects.length > 0 && (
          <section
            aria-label={isId ? 'Proyek lainnya' : 'Other projects'}
            className="project-detail-others bento-anim"
            style={{ '--bento-delay': '220ms' } as React.CSSProperties}
          >
            <div className="project-detail-others-head">
              <h2 className="project-detail-section-heading">
                {isId ? 'Proyek Lainnya' : 'More Projects'}
              </h2>
              <Link href="/projects" className="project-detail-view-all">
                <span>{isId ? 'Lihat Semua' : 'View All'}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="project-detail-others-grid">
              {otherProjects.map((rawOther) => {
                const other = getLocalizedProject(rawOther, language);
                return (
                  <Link
                    key={other.id}
                    href={`/projects/${other.id}`}
                    className="bento-card project-detail-other-card"
                  >
                    <div className="project-detail-other-thumb">
                      <ProjectMockupArt projectId={other.id} />
                    </div>
                    <div className="project-detail-other-body">
                      <span className="project-detail-other-meta">
                        {other.code} • {other.year}
                      </span>
                      <h3 className="project-detail-other-title">{other.title}</h3>
                      <p className="project-detail-other-sub">{other.shortSubtitle}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
