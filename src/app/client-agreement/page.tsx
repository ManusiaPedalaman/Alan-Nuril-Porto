import type { Metadata } from 'next';
import React from 'react';
import { ClientAgreementPageView } from '@/components/pages/ClientAgreementPageView';

export const metadata: Metadata = {
  title: 'Perjanjian Kerja Sama Klien',
  description:
    'Dokumen perjanjian kerja sama pengembangan website dan aplikasi web — ANDM Studio.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function ClientAgreementPage() {
  return <ClientAgreementPageView />;
}
