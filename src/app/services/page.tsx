import type { Metadata } from 'next';
import React from 'react';
import { ServicesPageView } from '@/components/pages/ServicesPageView';

export const metadata: Metadata = {
  title: 'Services & Pricelist',
  description:
    'Web development, interactive UI/UX, company profile, and custom full-stack web application packages by Alan Nuril D.M (ANDM).',
};

export default function ServicesPage() {
  return <ServicesPageView />;
}
