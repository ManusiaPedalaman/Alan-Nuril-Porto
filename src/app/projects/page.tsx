import type { Metadata } from 'next';
import React from 'react';
import { ProjectsPageView } from '@/components/pages/ProjectsPageView';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore selected web applications, websites, UI/UX case studies, and graphic design works crafted by Alan Nuril D.M (ANDM).',
};

export default function ProjectsPage() {
  return (
    <>
      <ProjectsPageView />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Footer showLanyard={false} />
      </div>
    </>
  );
}

