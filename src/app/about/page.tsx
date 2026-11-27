import type { Metadata } from 'next';
import React from 'react';
import { AboutPageView } from '@/components/pages/AboutPageView';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn more about Alan Nuril D.M — Web Developer, Graphic Designer, and Creative Technologist based in Surabaya Barat, Indonesia.',
};

export default function AboutPage() {
  return (
    <>
      <AboutPageView />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Footer showLanyard={false} />
      </div>
    </>
  );
}

