import type { Metadata } from 'next';
import React from 'react';
import { notFound } from 'next/navigation';
import { ALL_PROJECTS, getProjectById } from '@/data/projectsData';
import { ProjectDetailPageView } from '@/components/pages/ProjectDetailPageView';
import { Footer } from '@/components/layout/Footer';

export function generateStaticParams() {
  return ALL_PROJECTS.map((project) => ({
    id: project.id,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { id: string };
}): Metadata {
  const project = getProjectById(params.id);
  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  return {
    title: project.title,
    description: project.description,
  };
}

export default function ProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const project = getProjectById(params.id);
  if (!project) {
    notFound();
  }

  return (
    <>
      <ProjectDetailPageView project={project} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Footer showLanyard={false} />
      </div>
    </>
  );
}
