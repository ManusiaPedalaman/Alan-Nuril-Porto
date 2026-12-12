'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from '@/components/ui/AppLink';
import { siteConfig } from '@/config/site';
import { BrandMark } from '@/components/ui/BrandMark';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { ProjectMockupArt } from '@/data/projects';
import { useViewportActive } from '@/hooks/useViewportActive';
import { assetUrl } from '@/lib/assets';
import { getPerformanceProfile, isPageActivityAllowed, subscribePageActivity } from '@/lib/performance';

interface ExperienceRow {
  id: string;
  company: string;
  companyId: string;
  role: string;
  roleId: string;
  period: string;
  periodId: string;
  badgeDark: string;
  badgeLight: string;
  previewLabel: string;
  previewLabelId: string;
  previewImage?: string;
  previewObjectPosition?: string;
  previewProjectId?: string;
  bullets: string[];
  bulletsId: string[];
}

const EXPERIENCE_ITEMS: ExperienceRow[] = [
  {
    id: 'exp-masa-magang',
    company: 'Internship Period',
    companyId: 'Masa Magang',
    role: 'UI/UX Developer',
    roleId: 'Pengembang UI/UX',
    period: 'Jul 2025 - Dec 2025',
    periodId: 'Jul 2025 - Des 2025',
    badgeDark: assetUrl('/brand/experience/masa-magang-dark.svg'),
    badgeLight: assetUrl('/brand/experience/masa-magang-light.svg'),
    previewLabel: 'Internship Photo',
    previewLabelId: 'Foto Magang',
    previewImage: assetUrl('/projects/magang-ordo.jpg'),
    previewObjectPosition: 'center 58%',
    bullets: [
      'Designed user flows, wireframes, and interactive UI prototypes in Figma for real product teams',
      'Translated interface mockups into responsive, accessible front-end components',
      'Collaborated in sprint reviews and iterated quickly based on usability feedback',
    ],
    bulletsId: [
      'Merancang alur pengguna, wireframe, dan prototipe UI interaktif di Figma untuk kebutuhan produk tim',
      'Mengimplementasikan desain antarmuka menjadi komponen front-end yang responsif dan rapi',
      'Berkolaborasi dalam sesi review desain serta melakukan iterasi berdasarkan masukan pengguna',
    ],
  },
  {
    id: 'exp-infra',
    company: 'Competition INFRA',
    companyId: 'Competition INFRA',
    role: 'School Website Developer',
    roleId: 'Pengembang Website Sekolah',
    period: '08 - 17 Nov 2025',
    periodId: '08 - 17 Nov 2025',
    badgeDark: assetUrl('/brand/experience/infra-dark.svg'),
    badgeLight: assetUrl('/brand/experience/infra-light.svg'),
    previewLabel: 'Website\nSMKN 2',
    previewLabelId: 'Website\nSMKN 2',
    previewImage: assetUrl('/projects/smkn2-infra.jpg'),
    bullets: [
      'Designed and built an official school information website representing SMKN 2 Surabaya for Competition INFRA',
      'Structured clear academic profiles, news highlights, and student-friendly navigation under tight sprint deadlines',
      'Delivered responsive performance and cohesive visual identity within a 10-day competition window',
    ],
    bulletsId: [
      'Merancang dan membangun website resmi sekolah SMKN 2 Surabaya untuk ajang Competition INFRA',
      'Menyusun informasi profil sekolah, berita kegiatan, dan navigasi yang jelas dalam tenggat kompetisi 10 hari',
      'Mengoptimalkan tampilan responsif dan identitas visual yang rapi di desktop maupun mobile',
    ],
  },
  {
    id: 'exp-ambalan',
    company: 'Ambalan Website',
    companyId: 'Website Ambalan',
    role: 'SMKN 2 Surabaya Scout Website Developer | UKK',
    roleId: 'Pengembang Website Pramuka SMKN 2 Surabaya | UKK',
    period: 'Nov 2025 - Feb 2026',
    periodId: 'Nov 2025 - Feb 2026',
    badgeDark: assetUrl('/brand/experience/ambalan-dark.svg'),
    badgeLight: assetUrl('/brand/experience/ambalan-light.svg'),
    previewLabel: 'Website\nAmbalan',
    previewLabelId: 'Website\nAmbalan',
    previewImage: assetUrl('/projects/ambalan.jpg'),
    bullets: [
      'Engineered the official digital portal for Ambalan Gajah Mada - Tribuana Tungga Dewi SMKN 2 Surabaya',
      'Built member authentication, Recharts analytics dashboards, report exports, and Supabase + Prisma integration',
      'Delivered as the flagship UKK project bridging organizational workflow with modern web tooling',
    ],
    bulletsId: [
      'Membangun portal digital resmi untuk Ambalan Gajah Mada - Tribuana Tungga Dewi SMKN 2 Surabaya',
      'Menghadirkan sistem autentikasi anggota, dashboard analitik Recharts, ekspor laporan, serta database Supabase & Prisma',
      'Diselesaikan sebagai proyek UKK dengan integrasi sistem manajemen organisasi modern',
    ],
  },
  {
    id: 'exp-test-praktik',
    company: 'Practical Test',
    companyId: 'Test Praktik',
    role: 'E-commerce Website Development',
    roleId: 'Membuat Website E-commerce',
    period: 'Dec 2025 - Jan 2026',
    periodId: 'Des 2025 - Jan 2026',
    badgeDark: assetUrl('/brand/experience/test-praktik-dark.svg'),
    badgeLight: assetUrl('/brand/experience/test-praktik-light.svg'),
    previewLabel: 'Website\nBacold',
    previewLabelId: 'Website\nBacold',
    previewProjectId: 'bacold-frozen-food',
    bullets: [
      'Developed the Bacold e-commerce storefront with product catalog filtering, cart state, and checkout flow',
      'Structured clean product cards, responsive navigation, and streamlined mobile shopping interactions',
      'Completed technical assessment criteria covering both visual polish and core store functionality',
    ],
    bulletsId: [
      'Mengembangkan platform e-commerce Bacold lengkap dengan katalog produk, keranjang belanja, dan alur checkout',
      'Menyusun tata letak kartu produk yang bersih serta pengalaman belanja yang responsif di berbagai ukuran layar',
      'Memenuhi standar uji praktik teknis dari sisi kerapian kode, fungsi toko, dan presentasi UI',
    ],
  },
  {
    id: 'exp-archevastu',
    company: 'Archevastu Website',
    companyId: 'Website Archevastu',
    role: 'Home Interior Company Website Developer',
    roleId: 'Pengembang Website Perusahaan Interior Rumah',
    period: 'Jan 2026 - Oct 2026',
    periodId: 'Jan 2026 - Okt 2026',
    badgeDark: assetUrl('/brand/experience/archevastu-dark.svg'),
    badgeLight: assetUrl('/brand/experience/archevastu-light.svg'),
    previewLabel: 'Website\nArchevastu',
    previewLabelId: 'Website\nArchevastu',
    previewImage: assetUrl('/projects/archevastu.jpg'),
    bullets: [
      'Built the company profile and interactive project showcase website for Archevastu home interior studio',
      'Crafted refined typography and smooth scroll galleries highlighting architectural and interior spaces',
      'Optimized image delivery, SEO metadata, and mobile responsiveness across devices',
    ],
    bulletsId: [
      'Membangun website company profile dan galeri proyek interaktif untuk studio interior rumah Archevastu',
      'Merancang tampilan visual elegan yang menonjolkan portofolio desain ruang dan arsitektur hunian',
      'Mengoptimalkan performa muat gambar, struktur SEO, dan tampilan responsif di desktop maupun ponsel',
    ],
  },
  {
    id: 'exp-sales-marketing',
    company: 'Sales Marketing',
    companyId: 'Seles Marketing',
    role: 'DYFA Fashion Product Sales',
    roleId: 'Jual Beli Produk Fashion DYFA',
    period: 'Jun 2026 - Oct 2026',
    periodId: 'Jun 2026 - Okt 2026',
    badgeDark: assetUrl('/brand/experience/sales-marketing-dark.svg'),
    badgeLight: assetUrl('/brand/experience/sales-marketing-light.svg'),
    previewLabel: 'Work Photo',
    previewLabelId: 'Foto Kerja',
    previewImage: assetUrl('/projects/sales-dyfa.jpg'),
    previewObjectPosition: 'center',
    bullets: [
      'Handled direct customer inquiries, fashion product sales, and order fulfillment for DYFA',
      'Coordinated promotional product launches and maintained responsive buyer communication',
      'Tracked product demand trends to inform visual merchandising and seasonal offers',
    ],
    bulletsId: [
      'Menangani transaksi jual beli produk fashion DYFA secara langsung maupun melalui kanal digital',
      'Mengelola komunikasi pelanggan, pemesanan produk, dan promosi penjualan berkala',
      'Menganalisis minat pembeli untuk membantu strategi penawaran dan presentasi produk',
    ],
  },
  {
    id: 'exp-desainer-grafis',
    company: 'Graphic Designer',
    companyId: 'Desainer grafis',
    role: 'DYFA Product Designer',
    roleId: 'Desainer Produk DYFA',
    period: 'Oct 2026 - Present',
    periodId: 'Okt 2026 - Sekarang',
    badgeDark: assetUrl('/brand/experience/desainer-grafis-dark.svg'),
    badgeLight: assetUrl('/brand/experience/desainer-grafis-light.svg'),
    previewLabel: 'Work Photo',
    previewLabelId: 'Foto Kerja',
    previewImage: assetUrl('/projects/desainer-dyfa.jpg'),
    previewObjectPosition: 'center',
    bullets: [
      'Designed fashion apparel graphics, product mockups, and cohesive promotional visual assets for DYFA',
      'Prepared print-ready artwork and social media campaign creatives aligned with brand direction',
      'Maintained visual consistency across digital storefronts, lookbooks, and catalog materials',
    ],
    bulletsId: [
      'Merancang desain grafis produk fashion, mockup katalog, dan materi visual promosi brand DYFA',
      'Menyiapkan file desain siap cetak serta konten kreatif media sosial yang selaras dengan identitas merek',
      'Menjaga konsistensi visual di seluruh materi katalog produk dan etalase digital',
    ],
  },
  {
    id: 'exp-andm',
    company: 'ANDM Studio',
    companyId: 'ANDM Studio',
    role: 'Web Developer & Visual Designer',
    roleId: 'Pengembang Website & Desainer Visual',
    period: 'Dec 2026 - Present',
    periodId: 'Des 2026 - Sekarang',
    badgeDark: assetUrl('/brand/experience/andm-dark.svg'),
    badgeLight: assetUrl('/brand/experience/andm-light.svg'),
    previewLabel: 'Website\nANDM',
    previewLabelId: 'Website\nANDM',
    previewImage: assetUrl('/projects/andm-website.jpg'),
    previewObjectPosition: 'center',
    bullets: [
      'Engineered interactive WebGL shaders, kinetic typography, and bespoke web experiences with Next.js and TypeScript',
      'Designed cohesive brand identities, editorial web layouts, and custom visual systems for creative clients',
      'Delivered end-to-end full-stack web solutions with performance tuning and defense-in-depth security',
    ],
    bulletsId: [
      'Mengembangkan shader WebGL interaktif, tipografi kinetik, dan pengalaman web kustom dengan Next.js dan TypeScript',
      'Merancang identitas visual, tata letak editorial, serta sistem desain konsisten bagi klien dan portofolio',
      'Membangun solusi website full-stack end-to-end dengan optimasi performa dan keamanan berlapis',
    ],
  },
];

const INITIAL_VISIBLE_EXP = 4;

function ExperiencePreviewArt({
  item,
  language,
}: {
  item: ExperienceRow;
  language: 'en' | 'id';
}) {
  const label = language === 'id' ? item.previewLabelId : item.previewLabel;
  if (item.previewProjectId) {
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#09090B',
        }}
      >
        <div
          style={{
            width: '200%',
            height: '200%',
            transform: 'scale(0.5)',
            transformOrigin: 'top left',
            pointerEvents: 'none',
          }}
        >
          <ProjectMockupArt projectId={item.previewProjectId} />
        </div>
      </div>
    );
  }

  if (item.previewImage) {
    return (
      <img
        src={item.previewImage}
        alt={label.replace(/\n/g, ' ')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: item.previewObjectPosition ?? 'top center',
          display: 'block',
        }}
        decoding="async"
        draggable={false}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#FFFFFF',
        color: '#18181B',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontFamily: 'var(--font-grotesk)',
        fontSize: '0.96rem',
        fontWeight: 600,
        lineHeight: 1.3,
        letterSpacing: '-0.01em',
        whiteSpace: 'pre-line',
      }}
    >
      {label}
    </div>
  );
}

/**
 * Renders single-line experience text that smoothly scrolls leftward as a
 * continuous marquee whenever the label overflows its column (e.g. mobile),
 * while remaining static with SplitText when it fits cleanly.
 */
function OverflowMarqueeText({
  text,
  delay = 0,
  immediate = false,
}: {
  text: string;
  delay?: number;
  immediate?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const [isOverflow, setIsOverflow] = useState(false);
  const [durationSec, setDurationSec] = useState(10);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const measureEl = measureRef.current;
    if (!wrapEl || !measureEl) return;

    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const avail = wrapEl.clientWidth;
      const needed = measureEl.scrollWidth;
      const overflows = avail > 0 && needed > avail + 2;
      setIsOverflow(overflows);
      if (overflows) {
        setDurationSec(Math.max(7, Math.min(22, Number(((needed + 36) / 36).toFixed(2)))));
      }
    };

    measure();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(wrapEl);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [text]);

  return (
    <div
      ref={wrapRef}
      className={`exp-marquee-viewport${isOverflow ? ' is-marquee' : ''}`}
    >
      <span ref={measureRef} className="exp-marquee-measure" aria-hidden="true">
        {text}
      </span>
      {isOverflow ? (
        <span
          className="exp-marquee-track"
          style={{ '--exp-marquee-dur': `${durationSec}s` } as React.CSSProperties}
        >
          <span className="exp-marquee-copy">{text}</span>
          <span className="exp-marquee-copy" aria-hidden="true">
            {text}
          </span>
        </span>
      ) : (
        <span className="exp-marquee-static">
          <SplitText text={text} delay={delay} immediate={immediate} />
        </span>
      )}
    </div>
  );
}

const CORE_TOOLS = [
  {
    id: 'tool-react',
    label: 'React',
    labelId: 'React',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="2.1" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    id: 'tool-next',
    label: 'Next.js',
    labelId: 'Next.js',
    icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9 16V8l8.2 10.4" />
        <line x1="15.5" y1="8" x2="15.5" y2="12.5" />
      </svg>
    ),
  },
  {
    id: 'tool-tailwind',
    label: 'Tailwind CSS',
    labelId: 'Tailwind CSS',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12Z" />
      </svg>
    ),
  },
  {
    id: 'tool-webgl',
    label: 'WebGL & Motion',
    labelId: 'WebGL & Animasi',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'tool-ts',
    label: 'TypeScript',
    labelId: 'TypeScript',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <rect x="3" y="3" width="18" height="18" rx="3.5" />
        <path d="M8 10h5M10.5 10v7M17.5 11.2c-.6-.4-1.8-.4-2.2.3-.4.7.2 1.3 1.2 1.6 1.1.3 1.6.9 1.3 1.8-.3.8-1.5.9-2.4.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'tool-figma',
    label: 'Figma',
    labelId: 'Figma',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M9 3.5h3v5H9a2.5 2.5 0 0 1 0-5Z" />
        <path d="M12 3.5h3a2.5 2.5 0 0 1 0 5h-3v-5Z" />
        <path d="M12 8.5h3a2.5 2.5 0 0 1 0 5h-3v-5Z" />
        <path d="M9 8.5h3v5H9a2.5 2.5 0 0 1 0-5Z" />
        <path d="M9 13.5h3v2.5a2.5 2.5 0 1 1-2.5-2.5H9Z" />
      </svg>
    ),
  },
  {
    id: 'tool-css',
    label: 'CSS',
    labelId: 'CSS',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.2 3.2h15.6l-1.5 14.9L12 20.8l-6.3-2.7L4.2 3.2Z" />
        <path d="M8 7.6h8l-.5 4.1H9.3l.2 2.1 2.5.8 2.5-.8.2-2.1" />
      </svg>
    ),
  },
  {
    id: 'tool-html5',
    label: 'HTML5',
    labelId: 'HTML5',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.2 3.2h15.6l-1.5 14.9L12 20.8l-6.3-2.7L4.2 3.2Z" />
        <path d="M15.8 7.6H8.5l.3 3.9h6.5l-.4 3.4-2.9.9-2.9-.9-.2-1.8" />
      </svg>
    ),
  },
  {
    id: 'tool-js',
    label: 'JavaScript',
    labelId: 'JavaScript',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3.5" />
        <path d="M10.5 10v4.8a1.9 1.9 0 0 1-3.4 1.1" />
        <path d="M17.5 11.2c-.6-.4-1.8-.4-2.2.3-.4.7.2 1.3 1.2 1.6 1.1.3 1.6.9 1.3 1.8-.3.8-1.5.9-2.4.4" />
      </svg>
    ),
  },
  {
    id: 'tool-antigravity',
    label: 'Antigravity',
    labelId: 'Antigravity',
    icon: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.8 19.5C7.8 12 10.1 4.2 12 4.2s4.2 7.8 7.2 15.3c-2.3-2-4.6-3-7.2-3s-4.9 1-7.2 3Z" />
      </svg>
    ),
  },
  {
    id: 'tool-mysql',
    label: 'MySQL',
    labelId: 'MySQL',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="6" rx="7" ry="2.6" />
        <path d="M5 6v6c0 1.44 3.13 2.6 7 2.6s7-1.16 7-2.6V6" />
        <path d="M5 12v6c0 1.44 3.13 2.6 7 2.6s7-1.16 7-2.6v-6" />
      </svg>
    ),
  },
  {
    id: 'tool-laragon',
    label: 'Laragon',
    labelId: 'Laragon',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.8l7.6 4.4v8.8L12 20.4 4.4 16V7.2L12 2.8Z" />
        <path d="M9.6 8.2v7.6h5.4" />
      </svg>
    ),
  },
  {
    id: 'tool-php',
    label: 'PHP',
    labelId: 'PHP',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="12" rx="10" ry="5.6" />
        <path d="M6.2 14.5V9.5h1.8a1.35 1.35 0 0 1 0 2.7H6.2" />
        <path d="M10.8 9.2v5.6M13.4 9.2v5.6M10.8 12h2.6" />
        <path d="M15.8 14.5V9.5h1.8a1.35 1.35 0 0 1 0 2.7h-1.8" />
      </svg>
    ),
  },
  {
    id: 'tool-canva',
    label: 'Canva',
    labelId: 'Canva',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9.2" />
        <path d="M15.4 9.2c-.6-1.4-1.8-2.2-3.4-2.2-2.6 0-4.5 2.2-4.5 5.1 0 2.6 1.7 4.4 4 4.4 1.8 0 3.2-1 3.9-2.5" />
      </svg>
    ),
  },
  {
    id: 'tool-coreldraw',
    label: 'CorelDRAW',
    labelId: 'CorelDRAW',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c4.2 0 7.2 3.1 7.2 6.8 0 3.4-2.5 5.8-4.5 8.2H9.3C7.3 15.6 4.8 13.2 4.8 9.8 4.8 6.1 7.8 3 12 3Z" />
        <path d="M12 3c2 2.6 2.8 5.2 2.8 7.5 0 2.4-.9 4.8-2.8 7.5-1.9-2.7-2.8-5.1-2.8-7.5C9.2 8.2 10 5.6 12 3Z" />
        <rect x="9.6" y="18.2" width="4.8" height="2.8" rx="0.8" />
      </svg>
    ),
  },
  {
    id: 'tool-capcut',
    label: 'CapCut',
    labelId: 'CapCut',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="3.8" />
        <path d="M6.8 8.2l5.2 3.8-5.2 3.8" />
        <path d="M17.2 8.2l-5.2 3.8 5.2 3.8" />
      </svg>
    ),
  },
  {
    id: 'tool-unity',
    label: 'Unity',
    labelId: 'Unity',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3.2l7.8 4.5v8.6L12 20.8l-7.8-4.5V7.7L12 3.2Z" />
        <path d="M12 12l7.8-4.3M12 12L4.2 7.7M12 12v8.8" />
      </svg>
    ),
  },
  {
    id: 'tool-powerpoint',
    label: 'PowerPoint',
    labelId: 'PowerPoint',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="6.5" width="9.5" height="11" rx="2" />
        <path d="M6.2 14.5V9.5h2.1a1.5 1.5 0 0 1 0 3H6.2" />
        <path d="M12.5 6.2A6.8 6.8 0 1 1 12.5 17.8" />
        <path d="M14.5 5.4V12H21" />
      </svg>
    ),
  },
  {
    id: 'tool-word',
    label: 'Word',
    labelId: 'Word',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="6.5" width="9.5" height="11" rx="2" />
        <path d="M5.4 9.6l1.1 4.8 1.25-3.4 1.25 3.4 1.1-4.8" />
        <path d="M12.5 5.5h7a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-7" />
        <line x1="14.8" y1="9" x2="18.6" y2="9" />
        <line x1="14.8" y1="12" x2="18.6" y2="12" />
        <line x1="14.8" y1="15" x2="18.6" y2="15" />
      </svg>
    ),
  },
  {
    id: 'tool-excel',
    label: 'Excel',
    labelId: 'Excel',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="6.5" width="9.5" height="11" rx="2" />
        <path d="M6 9.5l3.5 5M9.5 9.5l-3.5 5" />
        <path d="M12.5 5.5h7a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-7" />
        <line x1="16.8" y1="5.5" x2="16.8" y2="18.5" />
        <line x1="12.5" y1="9.8" x2="21" y2="9.8" />
        <line x1="12.5" y1="14.2" x2="21" y2="14.2" />
      </svg>
    ),
  },
  {
    id: 'tool-claude',
    label: 'Claude AI',
    labelId: 'Claude AI',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2.8v18.4M2.8 12h18.4M5.5 5.5l13 13M18.5 5.5l-13 13M8.4 3.6l7.2 16.8M3.6 8.4l16.8 7.2M15.6 3.6L8.4 20.4M20.4 8.4L3.6 15.6" />
      </svg>
    ),
  },
  {
    id: 'tool-gemini',
    label: 'Gemini AI',
    labelId: 'Gemini AI',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 2.5C12 8.2 15.8 12 21.5 12 15.8 12 12 15.8 12 21.5 12 15.8 8.2 12 2.5 12 8.2 12 12 8.2 12 2.5Z" />
      </svg>
    ),
  },
  {
    id: 'tool-chrome',
    label: 'Chrome',
    labelId: 'Chrome',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9.2" />
        <circle cx="12" cy="12" r="3.6" />
        <line x1="12" y1="8.4" x2="20.4" y2="8.4" />
        <line x1="8.9" y1="13.8" x2="4.7" y2="6.5" />
        <line x1="15.1" y1="13.8" x2="10.9" y2="21.1" />
      </svg>
    ),
  },
  {
    id: 'tool-xampp',
    label: 'XAMPP',
    labelId: 'XAMPP',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 6.2c-.8 0-1.5.7-1.5 1.5 0 .4.2.8.5 1.1L9.6 12 6 15.2c-.3.3-.5.7-.5 1.1 0 .8.7 1.5 1.5 1.5.4 0 .8-.2 1.1-.5L12 14l3.9 3.3c.3.3.7.5 1.1.5.8 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.5-1.1L14.4 12l3.6-3.2c.3-.3.5-.7.5-1.1 0-.8-.7-1.5-1.5-1.5-.4 0-.8.2-1.1.5L12 10 8.1 6.7c-.3-.3-.7-.5-1.1-.5Z" />
      </svg>
    ),
  },
];

type MapZoomStage = 'earth' | 'indonesia' | 'jatim' | 'surabaya';

interface ZoomMapJson {
  worldPath: string;
  idPath: string;
  jatimPath: string;
  surabayaPath: string;
  transform: { sx: number; sy: number; tx: number; ty: number };
}

interface CompiledMapPaths {
  world: Path2D;
  indonesia: Path2D;
  jatim: Path2D;
  surabaya: Path2D;
  transform: { sx: number; sy: number; tx: number; ty: number };
}

let cachedMapPaths: CompiledMapPaths | null = null;
let cachedMapPromise: Promise<CompiledMapPaths | null> | null = null;

function loadCompiledMapPaths(): Promise<CompiledMapPaths | null> {
  if (cachedMapPaths) return Promise.resolve(cachedMapPaths);
  if (cachedMapPromise) return cachedMapPromise;

  cachedMapPromise = fetch(assetUrl('/maps/surabaya-zoom-map.json'))
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<ZoomMapJson>;
    })
    .then((data) => {
      const compiled: CompiledMapPaths = {
        world: new Path2D(data.worldPath),
        indonesia: new Path2D(data.idPath),
        jatim: new Path2D(data.jatimPath),
        surabaya: new Path2D(data.surabayaPath),
        transform: data.transform,
      };
      cachedMapPaths = compiled;
      return compiled;
    })
    .catch(() => {
      cachedMapPromise = null;
      return null;
    });

  return cachedMapPromise;
}

const GLOBE_CENTER_WX = 785.0;
const GLOBE_CENTER_WY = 470.0;
const GLOBE_RADIUS_WORLD = 215.0;

const STAGE_CAMERA_TARGETS: Record<MapZoomStage, { wx: number; wy: number; zoom: number }> = {
  earth: { wx: 785.0, wy: 470.0, zoom: 1.0 },
  indonesia: { wx: 807.1, wy: 470.0, zoom: 4.9 },
  jatim: { wx: 793.89, wy: 483.94, zoom: 28.0 },
  surabaya: { wx: 791.944, wy: 484.037, zoom: 155.0 },
};

const INDONESIA_LABEL_WORLD = { x: 807.1, y: 469.97 };
const JATIM_LABEL_WORLD = { x: 793.89, y: 483.94 };
const SURABAYA_PIN_WORLD = { x: 791.944, y: 484.037 };

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerpCameraState(
  from: { wx: number; wy: number; zoom: number },
  to: { wx: number; wy: number; zoom: number },
  rawT: number,
): { wx: number; wy: number; zoom: number } {
  const u = easeInOutCubic(rawT);
  const logZoom = Math.log(from.zoom) + (Math.log(to.zoom) - Math.log(from.zoom)) * u;
  const zoom = Math.exp(logZoom);

  // Reciprocal-zoom pan weight keeps the destination locked smoothly near viewport center during zoom
  const panWeight =
    Math.abs(to.zoom - from.zoom) < 1e-4
      ? u
      : clamp01((1 / from.zoom - 1 / zoom) / (1 / from.zoom - 1 / to.zoom));

  return {
    wx: from.wx + (to.wx - from.wx) * panWeight,
    wy: from.wy + (to.wy - from.wy) * panWeight,
    zoom,
  };
}

function sampleZoomTimeline(progress: number): {
  wx: number;
  wy: number;
  zoom: number;
  stage: MapZoomStage;
  indonesiaGlow: number;
  jatimGlow: number;
  surabayaGlow: number;
} {
  const p = ((progress % 1) + 1) % 1;

  let cam: { wx: number; wy: number; zoom: number };
  let stage: MapZoomStage;

  if (p < 0.118) {
    cam = STAGE_CAMERA_TARGETS.earth;
    stage = 'earth';
  } else if (p < 0.243) {
    const t = (p - 0.118) / (0.243 - 0.118);
    cam = lerpCameraState(STAGE_CAMERA_TARGETS.earth, STAGE_CAMERA_TARGETS.indonesia, t);
    stage = t < 0.45 ? 'earth' : 'indonesia';
  } else if (p < 0.354) {
    cam = STAGE_CAMERA_TARGETS.indonesia;
    stage = 'indonesia';
  } else if (p < 0.479) {
    const t = (p - 0.354) / (0.479 - 0.354);
    cam = lerpCameraState(STAGE_CAMERA_TARGETS.indonesia, STAGE_CAMERA_TARGETS.jatim, t);
    stage = t < 0.45 ? 'indonesia' : 'jatim';
  } else if (p < 0.59) {
    cam = STAGE_CAMERA_TARGETS.jatim;
    stage = 'jatim';
  } else if (p < 0.715) {
    const t = (p - 0.59) / (0.715 - 0.59);
    cam = lerpCameraState(STAGE_CAMERA_TARGETS.jatim, STAGE_CAMERA_TARGETS.surabaya, t);
    stage = t < 0.45 ? 'jatim' : 'surabaya';
  } else if (p < 0.861) {
    cam = STAGE_CAMERA_TARGETS.surabaya;
    stage = 'surabaya';
  } else {
    const t = (p - 0.861) / (1.0 - 0.861);
    cam = lerpCameraState(STAGE_CAMERA_TARGETS.surabaya, STAGE_CAMERA_TARGETS.earth, t);
    stage = t < 0.5 ? 'surabaya' : 'earth';
  }

  const indonesiaGlow =
    p >= 0.16 && p <= 0.44
      ? Math.min(clamp01((p - 0.16) / 0.08), clamp01((0.44 - p) / 0.08))
      : 0;
  const jatimGlow =
    p >= 0.4 && p <= 0.89
      ? Math.min(clamp01((p - 0.4) / 0.07), clamp01((0.89 - p) / 0.05))
      : 0;
  const surabayaGlow =
    p >= 0.63 && p <= 0.9
      ? Math.min(clamp01((p - 0.63) / 0.07), clamp01((0.9 - p) / 0.05))
      : 0;

  return { ...cam, stage, indonesiaGlow, jatimGlow, surabayaGlow };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPillLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accentColor: string,
  opacity: number,
  isLight: boolean,
  offsetY = -18,
) {
  if (opacity <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp01(opacity);
  ctx.font = '600 10.5px ui-sans-serif, system-ui, -apple-system, sans-serif';
  const textWidth = ctx.measureText(text).width;
  const padX = 8;
  const dotSpace = 10;
  const pillW = textWidth + padX * 2 + dotSpace;
  const pillH = 20;
  const px = Math.round(x - pillW / 2);
  const py = Math.round(y + offsetY - pillH);

  // Drop shadow & rounded pill
  ctx.shadowColor = isLight ? 'rgba(15, 23, 42, 0.18)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(13, 17, 26, 0.9)';
  ctx.beginPath();
  drawRoundedRectPath(ctx, px, py, pillW, pillH, 999);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Accent indicator dot
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(px + padX + 3, py + pillH / 2, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.fillStyle = isLight ? '#0f172a' : '#f8fafc';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px + padX + dotSpace, py + pillH / 2 + 0.5);
  ctx.restore();
}

function SurabayaGlobeCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const perf = getPerformanceProfile();
    const minFrameMs = perf.targetFps < 60 ? Math.floor(1000 / perf.targetFps) : 0;
    const isLiteTier = perf.tier === 'lite';

    let rafId = 0;
    let isVisible = false;
    let pageAllowed = isPageActivityAllowed();
    let disposed = false;
    let mapRequested = false;
    let mapPaths: CompiledMapPaths | null = cachedMapPaths;
    const startTime = performance.now();
    let lastDrawNow = 0;
    const CYCLE_MS = 14400;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderFrame = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const isLight = document.documentElement.dataset.theme === 'light';
      const elapsed = now - startTime;
      const progress = reducedMotion ? 0.76 : (elapsed % CYCLE_MS) / CYCLE_MS;
      const cam = sampleZoomTimeline(progress);

      const baseScale = (Math.min(w, h) * 0.375) / GLOBE_RADIUS_WORLD;
      const s = baseScale * cam.zoom;
      const cx = w * 0.5;
      const cy = h * 0.56;

      // Crossfade 0 (Earth sphere) -> 1 (full-bleed flat vector map)
      const globeBlend = clamp01((Math.log(cam.zoom) - Math.log(1.0)) / (Math.log(3.6) - Math.log(1.0)));

      // Transparent canvas backdrop so the native .bento-card background shines through
      ctx.clearRect(0, 0, w, h);

      // Compute Earth sphere center & radius in current screen space
      const globeScreenX = cx + (GLOBE_CENTER_WX - cam.wx) * s;
      const globeScreenY = cy + (GLOBE_CENTER_WY - cam.wy) * s;
      const globeScreenR = GLOBE_RADIUS_WORLD * s;

      // Outer atmospheric glow halo around the Earth sphere
      if (globeBlend < 0.95 && globeScreenR < Math.max(w, h) * 3) {
        const halo = ctx.createRadialGradient(
          globeScreenX,
          globeScreenY,
          globeScreenR * 0.88,
          globeScreenX,
          globeScreenY,
          globeScreenR * 1.22,
        );
        halo.addColorStop(
          0,
          isLight
            ? `rgba(15, 23, 42, ${(0.08 * (1 - globeBlend)).toFixed(3)})`
            : `rgba(255, 255, 255, ${(0.12 * (1 - globeBlend)).toFixed(3)})`,
        );
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(globeScreenX, globeScreenY, globeScreenR * 1.22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Clip interior of Earth sphere (naturally expands past viewport bounds when zoom > 3.2)
      ctx.save();
      if (globeScreenR < Math.max(w, h) * 3.5) {
        ctx.beginPath();
        ctx.arc(globeScreenX, globeScreenY, globeScreenR, 0, Math.PI * 2);
        ctx.clip();

        // Subtle transparent inner sphere tint (lets card surface show through cleanly)
        const oceanGrad = ctx.createRadialGradient(
          globeScreenX - globeScreenR * 0.25,
          globeScreenY - globeScreenR * 0.25,
          globeScreenR * 0.08,
          globeScreenX,
          globeScreenY,
          globeScreenR,
        );
        if (isLight) {
          oceanGrad.addColorStop(0, 'rgba(15, 23, 42, 0.02)');
          oceanGrad.addColorStop(1, 'rgba(15, 23, 42, 0.07)');
        } else {
          oceanGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
          oceanGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.015)');
          oceanGrad.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
        }
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Transform into Group.svg world space
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.translate(-cam.wx, -cam.wy);

      // Subtle latitude / longitude gridlines on globe/regional view
      if (cam.zoom < 12) {
        const gridAlpha = Math.max(0.03, 0.08 * (1 - cam.zoom / 12));
        ctx.strokeStyle = isLight
          ? `rgba(15, 23, 42, ${gridAlpha.toFixed(3)})`
          : `rgba(148, 163, 184, ${gridAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.65 / s;
        ctx.beginPath();
        for (let gx = 540; gx <= 1020; gx += 45) {
          ctx.moveTo(gx, 220);
          ctx.lineTo(gx, 720);
        }
        for (let gy = 250; gy <= 700; gy += 45) {
          ctx.moveTo(540, gy);
          ctx.lineTo(1020, gy);
        }
        ctx.stroke();
      }

      if (mapPaths) {
        // World continents (excluding Group.svg Indonesia line 103, replaced by high-res Group 33908)
        if (cam.zoom < 60) {
          ctx.fillStyle = isLight ? '#b8c4d4' : '#323c4e';
          ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.16)';
          ctx.lineWidth = 0.7 / s;
          ctx.fill(mapPaths.world);
          ctx.stroke(mapPaths.world);
        }

        // High-res Indonesia (Group 33908.svg) aligned via exact affine transform
        const { sx, sy, tx, ty } = mapPaths.transform;
        const idScale = s * sx;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(sx, sy);

        // Indonesia 38 other provinces
        ctx.fillStyle = isLight
          ? cam.zoom < 2.2
            ? '#cbd5e1'
            : '#c7d2df'
          : cam.zoom < 2.2
            ? '#64748b'
            : '#94a3b8';
        ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.7)';
        ctx.lineWidth = 0.85 / idScale;
        ctx.fill(mapPaths.indonesia);
        ctx.stroke(mapPaths.indonesia);

        // Soft coral highlight over entire Indonesia during Earth & Indonesia stages
        const earthIndonesiaTint = Math.max(cam.indonesiaGlow, globeBlend < 0.7 ? 1 - globeBlend : 0);
        if (earthIndonesiaTint > 0.05) {
          ctx.save();
          ctx.globalAlpha = 0.25 * earthIndonesiaTint;
          ctx.fillStyle = '#FF5A5F';
          ctx.fill(mapPaths.indonesia);
          ctx.restore();
        }

        // Jawa Timur province (#FFC0C0 from Group 33908 line 10)
        const jatimMix = Math.max(0.25, cam.jatimGlow);
        ctx.fillStyle = cam.jatimGlow > 0.12 ? '#FFC0C0' : isLight ? '#e2b5b5' : '#a99ba6';
        ctx.fill(mapPaths.jatim);
        ctx.strokeStyle =
          cam.jatimGlow > 0.15
            ? `rgba(254, 86, 49, ${Math.min(1, 0.45 + jatimMix * 0.55).toFixed(2)})`
            : isLight
              ? 'rgba(255, 255, 255, 0.95)'
              : 'rgba(15, 23, 42, 0.8)';
        ctx.lineWidth = (cam.jatimGlow > 0.15 ? 1.75 : 0.9) / idScale;
        ctx.stroke(mapPaths.jatim);

        // Kota Surabaya boundary (#9FFFAE from Group 33908 line 40)
        if (cam.surabayaGlow > 0.04 || cam.zoom > 18) {
          const sbyAlpha = clamp01(Math.max(cam.surabayaGlow, (cam.zoom - 18) / 28));
          ctx.save();
          ctx.globalAlpha = sbyAlpha;
          ctx.fillStyle = '#9FFFAE';
          ctx.fill(mapPaths.surabaya);
          ctx.strokeStyle = isLight ? '#059669' : '#10b981';
          ctx.lineWidth = 1.6 / idScale;
          ctx.stroke(mapPaths.surabaya);
          ctx.restore();
        }

        ctx.restore(); // exit Group 33908 space
      }

      ctx.restore(); // exit Group.svg world space

      // 3D spherical inner limb shadow + rim stroke (fades cleanly as zoom > 3)
      if (globeBlend < 0.95 && globeScreenR < Math.max(w, h) * 3.5) {
        const sphereShadow = ctx.createRadialGradient(
          globeScreenX - globeScreenR * 0.28,
          globeScreenY - globeScreenR * 0.28,
          globeScreenR * 0.25,
          globeScreenX,
          globeScreenY,
          globeScreenR,
        );
        sphereShadow.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        sphereShadow.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
        sphereShadow.addColorStop(
          1,
          isLight
            ? `rgba(15, 23, 42, ${(0.22 * (1 - globeBlend)).toFixed(3)})`
            : `rgba(0, 0, 0, ${(0.62 * (1 - globeBlend)).toFixed(3)})`,
        );
        ctx.fillStyle = sphereShadow;
        ctx.beginPath();
        ctx.arc(globeScreenX, globeScreenY, globeScreenR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore(); // release Earth sphere clip

      // Crisp sphere edge rim in space view
      if (globeBlend < 0.95 && globeScreenR < Math.max(w, h) * 3.5) {
        ctx.strokeStyle = isLight
          ? `rgba(15, 23, 42, ${(0.22 * (1 - globeBlend)).toFixed(3)})`
          : `rgba(191, 219, 254, ${(0.34 * (1 - globeBlend)).toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(globeScreenX, globeScreenY, globeScreenR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // World -> Screen projection helper for crisp UI pins & labels
      const toScreen = (wx: number, wy: number) => ({
        x: cx + (wx - cam.wx) * s,
        y: cy + (wy - cam.wy) * s,
      });

      const pulsePhase = (elapsed % 1600) / 1600;

      // Earth locator pulse dot over Indonesia during Earth stage
      if (globeBlend < 0.55) {
        const pt = toScreen(INDONESIA_LABEL_WORLD.x, INDONESIA_LABEL_WORLD.y);
        const a = 1 - globeBlend / 0.55;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#FE5631';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4 + pulsePhase * 11, 0, Math.PI * 2);
        ctx.globalAlpha = a * (1 - pulsePhase) * 0.8;
        ctx.stroke();

        ctx.globalAlpha = a;
        ctx.fillStyle = '#FE5631';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Indonesia floating label pill
      if (cam.indonesiaGlow > 0.05) {
        const pt = toScreen(INDONESIA_LABEL_WORLD.x, INDONESIA_LABEL_WORLD.y);
        drawPillLabel(ctx, pt.x, pt.y, 'Indonesia', '#FE5631', cam.indonesiaGlow, isLight, -12);
      }

      // Jawa Timur floating label pill (visible after entering Jatim, fades when fully zoomed into Surabaya)
      const jatimPillAlpha = clamp01(cam.jatimGlow * (1 - cam.surabayaGlow * 0.9));
      if (jatimPillAlpha > 0.05) {
        const pt = toScreen(JATIM_LABEL_WORLD.x, JATIM_LABEL_WORLD.y);
        drawPillLabel(ctx, pt.x, pt.y, 'Prov. Jawa Timur', '#FF5A5F', jatimPillAlpha, isLight, -18);
      }

      // Kota Surabaya beacon pin + pulsing radar + floating pill
      if (cam.surabayaGlow > 0.05) {
        const pt = toScreen(SURABAYA_PIN_WORLD.x, SURABAYA_PIN_WORLD.y);
        ctx.save();

        // Concentric emerald radar pulse
        for (let ring = 0; ring < 3; ring++) {
          const rp = (pulsePhase + ring * 0.33) % 1;
          ctx.strokeStyle = isLight ? '#059669' : '#34d399';
          ctx.lineWidth = 1.35;
          ctx.globalAlpha = cam.surabayaGlow * (1 - rp) * 0.72;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5 + rp * 20, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Google Earth style teardrop map pin at Kota Surabaya
        ctx.globalAlpha = cam.surabayaGlow;
        if (!isLiteTier) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 2;
        }
        ctx.fillStyle = '#FE5631';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.bezierCurveTo(pt.x - 8, pt.y - 9, pt.x - 8, pt.y - 19, pt.x, pt.y - 19);
        ctx.bezierCurveTo(pt.x + 8, pt.y - 19, pt.x + 8, pt.y - 9, pt.x, pt.y);
        ctx.fill();

        if (!isLiteTier) {
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - 12.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawPillLabel(ctx, pt.x, pt.y, 'Kota Surabaya', '#10B981', cam.surabayaGlow, isLight, -25);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || !pageAllowed || reducedMotion) {
        rafId = 0;
        return;
      }
      if (minFrameMs === 0 || now - lastDrawNow >= minFrameMs) {
        lastDrawNow = now;
        renderFrame(now);
      }
      rafId = requestAnimationFrame(tick);
    };

    const ensureMapLoaded = () => {
      if (mapRequested || mapPaths) return;
      mapRequested = true;
      void loadCompiledMapPaths().then((loaded) => {
        if (disposed) return;
        mapPaths = loaded;
        if (reducedMotion || isVisible) {
          renderFrame(reducedMotion ? startTime + CYCLE_MS * 0.76 : performance.now());
        }
      });
    };

    const syncLoop = () => {
      if (isVisible && pageAllowed) {
        ensureMapLoaded();
        if (reducedMotion) {
          renderFrame(startTime + CYCLE_MS * 0.76);
        } else if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion || isVisible) {
        renderFrame(reducedMotion ? startTime + CYCLE_MS * 0.76 : performance.now());
      }
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { threshold: 0, rootMargin: '20px 0px' },
    );
    visibilityObserver.observe(container);

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const unsubActivity = subscribePageActivity((allowed) => {
      pageAllowed = allowed;
      syncLoop();
    });

    return () => {
      disposed = true;
      stopLoop();
      unsubActivity();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="bento-map-stage">
      <canvas ref={canvasRef} aria-hidden="true" className="bento-map-canvas" />
    </div>
  );
}

function ToolsGlitchCard({ language }: { language: 'en' | 'id' }) {
  const { ref: cardRef, isActive } = useViewportActive<HTMLElement>();
  const [slotToolIndices, setSlotToolIndices] = useState<
    [number, number, number, number, number, number]
  >([0, 1, 2, 3, 4, 5]);
  const [glitchingToolSlots, setGlitchingToolSlots] = useState<
    [boolean, boolean, boolean, boolean, boolean, boolean]
  >([false, false, false, false, false, false]);
  const cycleRef = useRef({ step: 0, itemCursor: 6 });

  useEffect(() => {
    if (!isActive) {
      setGlitchingToolSlots([false, false, false, false, false, false]);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    setGlitchingToolSlots([true, true, true, true, true, true]);

    const initClearTimer = setTimeout(() => {
      setGlitchingToolSlots([false, false, false, false, false, false]);
    }, 680);
    timers.push(initClearTimer);

    const cycleInterval = setInterval(() => {
      const cycleSt = cycleRef.current;
      const activeSlot = cycleSt.step % 6;
      cycleSt.step += 1;

      setGlitchingToolSlots([
        activeSlot === 0,
        activeSlot === 1,
        activeSlot === 2,
        activeSlot === 3,
        activeSlot === 4,
        activeSlot === 5,
      ]);

      const swapTimer = setTimeout(() => {
        setSlotToolIndices((prev) => {
          const next = [...prev] as [number, number, number, number, number, number];
          let candidate = cycleSt.itemCursor % CORE_TOOLS.length;
          for (let attempt = 0; attempt < CORE_TOOLS.length; attempt++) {
            const probe = (cycleSt.itemCursor + attempt) % CORE_TOOLS.length;
            if (!prev.includes(probe)) {
              candidate = probe;
              cycleSt.itemCursor = (cycleSt.itemCursor + attempt + 1) % CORE_TOOLS.length;
              break;
            }
          }
          next[activeSlot] = candidate;
          return next;
        });
      }, 260);
      timers.push(swapTimer);

      const settleTimer = setTimeout(() => {
        setGlitchingToolSlots([false, false, false, false, false, false]);
      }, 680);
      timers.push(settleTimer);
    }, 2000);

    return () => {
      clearInterval(cycleInterval);
      timers.forEach((id) => clearTimeout(id));
    };
  }, [isActive]);

  return (
    <section
      ref={cardRef}
      className="bento-card bento-tools-card bento-anim"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{ '--bento-delay': '335ms' } as React.CSSProperties}
    >
      <div className="bento-tools-row" aria-label="Tools & Tech stack">
        {slotToolIndices.map((toolIdx, slotIdx) => {
          const tool = CORE_TOOLS[toolIdx] ?? CORE_TOOLS[0];
          const toolTitle = language === 'id' ? tool.labelId : tool.label;
          const isGlitching = glitchingToolSlots[slotIdx];
          return (
            <div
              key={slotIdx}
              className={`bento-tool-item tool-glitch-slot ${isGlitching ? 'is-glitching' : ''}`}
              title={toolTitle}
              aria-label={toolTitle}
            >
              <span className="tool-glitch-icon">
                <span className="tool-glitch-base">{tool.icon}</span>
                <span className="tool-glitch-layer tool-glitch-layer-a" aria-hidden="true">
                  {tool.icon}
                </span>
                <span className="tool-glitch-layer tool-glitch-layer-b" aria-hidden="true">
                  {tool.icon}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface MemoryExperienceItem {
  id: string;
  labelId: string;
  labelEn: string;
  iconDark: string;
  iconLight: string;
  image?: string;
  placeholderColor: string;
}

const MEMORY_EXPERIENCE_ITEMS: MemoryExperienceItem[] = [
  {
    id: 'organisasi',
    labelId: 'Organisasi',
    labelEn: 'Organization',
    iconDark: assetUrl('/brand/memory/organisasi-dark.svg'),
    iconLight: assetUrl('/brand/memory/organisasi-light.svg'),
    image: assetUrl('/brand/memory/card-organisasi.webp'),
    placeholderColor: '#f3f3f4',
  },
  {
    id: 'magang',
    labelId: 'Magang',
    labelEn: 'Internship',
    iconDark: assetUrl('/brand/memory/magang-dark.svg'),
    iconLight: assetUrl('/brand/memory/magang-light.svg'),
    image: assetUrl('/brand/memory/card-magang.webp'),
    placeholderColor: '#f3f3f4',
  },
  {
    id: 'lomba',
    labelId: 'Lomba',
    labelEn: 'Competition',
    iconDark: assetUrl('/brand/memory/lomba-dark.svg'),
    iconLight: assetUrl('/brand/memory/lomba-light.svg'),
    image: assetUrl('/brand/memory/card-lomba.webp'),
    placeholderColor: '#f3f3f4',
  },
  {
    id: 'sekolah',
    labelId: 'Sekolah',
    labelEn: 'School',
    iconDark: assetUrl('/brand/memory/sekolah-dark.svg'),
    iconLight: assetUrl('/brand/memory/sekolah-light.svg'),
    image: assetUrl('/brand/memory/card-sekolah.webp'),
    placeholderColor: '#f3f3f4',
  },
  {
    id: 'kerja',
    labelId: 'Kerja',
    labelEn: 'Work',
    iconDark: assetUrl('/brand/memory/kerja-dark.svg'),
    iconLight: assetUrl('/brand/memory/kerja-light.svg'),
    image: assetUrl('/brand/memory/card-kerja.webp'),
    placeholderColor: '#f3f3f4',
  },
];

type MemoryBadgePhase = 'entering' | 'visible' | 'exiting' | 'hidden';

function MemoryExperienceCard({
  language,
  eyebrow,
  title,
}: {
  language: 'en' | 'id';
  eyebrow: string;
  title: string;
}) {
  const { ref: cardRef, isActive } = useViewportActive<HTMLElement>();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [badgePhase, setBadgePhase] = useState<MemoryBadgePhase>('entering');
  const [cycleKey, setCycleKey] = useState(0);
  const [isLight, setIsLight] = useState(false);
  const [pageAllowed, setPageAllowed] = useState(() => isPageActivityAllowed());

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === 'light');
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isLight: boolean }>).detail;
      setIsLight(Boolean(detail?.isLight));
    };
    window.addEventListener('andm-theme-change', onThemeChange);
    return () => window.removeEventListener('andm-theme-change', onThemeChange);
  }, []);

  useEffect(() => {
    setPageAllowed(isPageActivityAllowed());
    return subscribePageActivity((allowed) => {
      setPageAllowed(allowed);
    });
  }, []);

  useEffect(() => {
    if (!isActive || !pageAllowed) {
      setIsSliding(false);
      return;
    }

    setIsSliding(false);
    setBadgePhase('entering');
    setCycleKey((k) => k + 1);

    const nextItem = MEMORY_EXPERIENCE_ITEMS[(activeIdx + 1) % MEMORY_EXPERIENCE_ITEMS.length];
    if (nextItem && typeof window !== 'undefined') {
      const lightNow = document.documentElement.dataset.theme === 'light';
      const preload = new window.Image();
      preload.src = lightNow ? nextItem.iconLight : nextItem.iconDark;
      if (nextItem.image) {
        const preloadPoster = new window.Image();
        preloadPoster.src = nextItem.image;
      }
    }

    const tVisible = window.setTimeout(() => setBadgePhase('visible'), 620);
    const tExit = window.setTimeout(() => setBadgePhase('exiting'), 6620);
    const tHidden = window.setTimeout(() => setBadgePhase('hidden'), 7160);
    const tSlide = window.setTimeout(() => setIsSliding(true), 8000);
    const tNext = window.setTimeout(() => {
      setIsSliding(false);
      setActiveIdx((prev) => (prev + 1) % MEMORY_EXPERIENCE_ITEMS.length);
    }, 8700);

    return () => {
      window.clearTimeout(tVisible);
      window.clearTimeout(tExit);
      window.clearTimeout(tHidden);
      window.clearTimeout(tSlide);
      window.clearTimeout(tNext);
    };
  }, [isActive, pageAllowed, activeIdx]);

  const total = MEMORY_EXPERIENCE_ITEMS.length;
  const activeItem = MEMORY_EXPERIENCE_ITEMS[activeIdx] ?? MEMORY_EXPERIENCE_ITEMS[0];
  const activeLabel = language === 'id' ? activeItem.labelId : activeItem.labelEn;
  const badgePhaseClass = `is-${badgePhase}`;

  const visibleSlots = [-1, 0, 1, 2].map((offset) => {
    const idx = (activeIdx + offset + total) % total;
    const card = MEMORY_EXPERIENCE_ITEMS[idx];
    const pos = offset - (isSliding ? 1 : 0);
    return { card, pos };
  });

  return (
    <section
      ref={cardRef}
      className="bento-card bento-memory-card bento-anim"
      data-frame-active={isActive && pageAllowed ? 'true' : 'false'}
      style={{ '--bento-delay': '65ms' } as React.CSSProperties}
      aria-label={`${eyebrow} ${title}`}
    >
      <div className="mem-card-header">
        <span className="mem-card-eyebrow">
          <SplitText text={eyebrow} step={24} />
        </span>
        <h2 className="mem-card-title">
          <SplitText text={title} delay={60} step={24} />
        </h2>
      </div>

      <div className={`mem-carousel-viewport${isSliding ? ' is-sliding' : ''}`}>
        {visibleSlots.map(({ card, pos }) => {
          const isCenter = pos === 0;
          const isOffscreen = pos <= -2 || pos >= 2;
          const cardLabel = language === 'id' ? card.labelId : card.labelEn;
          return (
            <div
              key={card.id}
              className={`mem-slide-card${isCenter ? ' is-center' : ''}${
                isOffscreen ? ' is-offscreen' : ''
              }`}
              style={
                {
                  '--slot-pos': pos,
                  background: card.image ? undefined : card.placeholderColor,
                } as React.CSSProperties
              }
              aria-hidden={!isCenter}
            >
              {card.image && (
                <img
                  src={card.image}
                  alt={cardLabel}
                  className="mem-slide-img"
                  decoding="async"
                  draggable={false}
                />
              )}
            </div>
          );
        })}

        <div className="mem-badges-anchor" aria-hidden="true">
          {/* Top-Right Logo Badge */}
          <div
            key={`icon-${activeItem.id}-${cycleKey}`}
            className={`mem-badge mem-badge-icon ${badgePhaseClass}`}
            style={{ '--badge-delay': '0ms' } as React.CSSProperties}
          >
            <div className="mem-badge-box">
              <span className="mem-handle mem-handle-tl" />
              <span className="mem-handle mem-handle-tr" />
              <span className="mem-handle mem-handle-bl" />
              <span className="mem-handle mem-handle-br" />
              <div className="mem-badge-fill">
                <img
                  src={isLight ? activeItem.iconLight : activeItem.iconDark}
                  alt={activeLabel}
                  className="mem-badge-logo-img"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          </div>

          {/* Bottom-Left Active Category Label Badge */}
          <div
            key={`label-${activeItem.id}-${cycleKey}`}
            className={`mem-badge mem-badge-label ${badgePhaseClass}`}
            style={{ '--badge-delay': '70ms' } as React.CSSProperties}
          >
            <span className="mem-badge-sizer">{activeLabel}</span>
            <div className="mem-badge-box">
              <span className="mem-handle mem-handle-tl" />
              <span className="mem-handle mem-handle-tr" />
              <span className="mem-handle mem-handle-bl" />
              <span className="mem-handle mem-handle-br" />
              <div className="mem-badge-fill">{activeLabel}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutPageView() {
  const { language, t } = useLanguage();
  const { ref: mainRef, isActive: isMainActive } = useViewportActive<HTMLElement>();
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [expandedExpId, setExpandedExpId] = useState<string | null>(null);
  const [showAllExp, setShowAllExp] = useState(false);
  const [hoveredExpId, setHoveredExpId] = useState<string | null>(null);
  const [hoveredBadgeId, setHoveredBadgeId] = useState<string | null>(null);
  const [lastBadgeId, setLastBadgeId] = useState<string>(EXPERIENCE_ITEMS[0].id);
  const [isAvatarWaving, setIsAvatarWaving] = useState(false);
  const [isLight, setIsLight] = useState(false);

  const visibleExperienceItems = showAllExp
    ? EXPERIENCE_ITEMS
    : EXPERIENCE_ITEMS.slice(0, INITIAL_VISIBLE_EXP);

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === 'light');
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isLight: boolean }>).detail;
      setIsLight(Boolean(detail?.isLight));
    };
    window.addEventListener('andm-theme-change', onThemeChange);
    return () => window.removeEventListener('andm-theme-change', onThemeChange);
  }, []);

  const expCursorRef = useRef<HTMLDivElement | null>(null);
  const expPreviewRef = useRef<HTMLDivElement | null>(null);
  const expPointerRef = useRef({
    targetX: 0,
    targetY: 0,
    currX: 0,
    currY: 0,
    initialized: false,
    active: false,
    rafId: 0,
  });

  useEffect(() => {
    if (hoveredBadgeId !== null) {
      setLastBadgeId(hoveredBadgeId);
    }
  }, [hoveredBadgeId]);

  useEffect(() => {
    const pointerState = expPointerRef.current;
    return () => {
      if (pointerState.rafId) {
        cancelAnimationFrame(pointerState.rafId);
        pointerState.rafId = 0;
      }
    };
  }, []);

  const ensureExpPointerLoop = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none), (pointer: coarse)').matches
    ) {
      return;
    }

    const st = expPointerRef.current;
    if (st.rafId) return;

    const tick = () => {
      if (!st.active) {
        st.rafId = 0;
        return;
      }
      st.rafId = requestAnimationFrame(tick);

      const dx = st.targetX - st.currX;
      const dy = st.targetY - st.currY;
      st.currX += dx * 0.24;
      st.currY += dy * 0.24;

      if (expCursorRef.current) {
        expCursorRef.current.style.transform = `translate3d(${(st.currX - 35).toFixed(1)}px, ${(st.currY - 35).toFixed(1)}px, 0)`;
      }

      if (expPreviewRef.current) {
        const px = Math.min(window.innerWidth - 220, st.currX + 14);
        const py = Math.max(12, st.currY - 138);
        const tilt = Math.max(-4, Math.min(4, dx * 0.04));
        expPreviewRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      }
    };

    st.rafId = requestAnimationFrame(tick);
  };

  const handleExpPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const st = expPointerRef.current;
    st.targetX = e.clientX;
    st.targetY = e.clientY;
    if (!st.initialized) {
      st.currX = e.clientX;
      st.currY = e.clientY;
      st.initialized = true;
      if (expCursorRef.current) {
        expCursorRef.current.style.transform = `translate3d(${(e.clientX - 35).toFixed(1)}px, ${(e.clientY - 35).toFixed(1)}px, 0)`;
      }
      if (expPreviewRef.current) {
        const px = Math.min(window.innerWidth - 220, e.clientX + 14);
        const py = Math.max(12, e.clientY - 138);
        expPreviewRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
    }
    st.active = true;
    ensureExpPointerLoop();
  };

  const handleExpListLeave = () => {
    const st = expPointerRef.current;
    st.active = false;
    st.initialized = false;
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    }
    setHoveredExpId(null);
    setHoveredBadgeId(null);
  };

  const isCursorCircleVisible = hoveredExpId !== null && hoveredBadgeId === null;
  const isHoveredRowOpen = hoveredExpId !== null && expandedExpId === hoveredExpId;
  const activePreviewExp =
    EXPERIENCE_ITEMS.find((item) => item.id === (hoveredBadgeId ?? lastBadgeId)) ??
    EXPERIENCE_ITEMS[0];

  return (
    <>
    <main
      ref={mainRef}
      id="main-content"
      data-frame-active={isMainActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        zIndex: 1,
        paddingTop: 'clamp(5.4rem, 9vh, 6.8rem)',
        paddingBottom: '4.5rem',
      }}
    >
      <div className="about-bento-container">
        {/* ROW 1: Left Intro Profile Card + Right 2x2 Social Bento Tiles */}
        <div className="about-bento-top-grid">
          {/* Left Intro Card */}
          <section
            className="bento-card bento-anim"
            style={{ '--bento-delay': '0ms' } as React.CSSProperties}
          >
            {/* Protected Avatar Badge */}
            <div
              className="about-avatar-ring"
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                setIsAvatarWaving(false);
                requestAnimationFrame(() => {
                  setIsAvatarWaving(true);
                });
              }}
              style={{
                position: 'relative',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                cursor: 'pointer',
              }}
            >
              <div
                className="about-avatar-inner"
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                }}
              >
                <img
                  src={assetUrl('/projects/alan-profile.jpg')}
                  alt="Alan Nuril D.M"
                  width={86}
                  height={86}
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 24%',
                    borderRadius: '50%',
                    display: 'block',
                    pointerEvents: 'none',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    WebkitTouchCallout: 'none',
                  }}
                />
                {/* Transparent Anti-Theft / Save-Protection Shield */}
                <div
                  aria-hidden="true"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    zIndex: 3,
                    background: 'transparent',
                    cursor: 'default',
                    pointerEvents: 'auto',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    WebkitTouchCallout: 'none',
                  }}
                />
              </div>

              {/* Waving Hand Greeting Badge */}
              <span
                className={`about-avatar-wave${isAvatarWaving ? ' is-waving-once' : ''}`}
                aria-hidden="true"
                onAnimationEnd={() => setIsAvatarWaving(false)}
                style={{ right: '-24px', bottom: '-20px' }}
              >
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 52 52"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M42.7387 36.6276C42.3479 36.8477 42.2168 37.3562 42.4459 37.7635C42.675 38.1707 43.1775 38.3224 43.5683 38.1023C46.8158 36.2732 49.9218 31.1764 46.8112 25.6469C46.5822 25.2396 46.0796 25.0879 45.6889 25.308C45.2981 25.5281 45.167 26.0367 45.3961 26.4439C47.9112 30.9149 45.4615 35.094 42.7387 36.6276Z"
                    fill="#5092FF"
                  />
                  <path
                    d="M38.3355 36.8233C38.1064 36.416 38.2375 35.9075 38.6283 35.6874C39.9148 34.9627 41.3276 33.4541 42.0587 31.5086C42.7783 29.5938 42.8341 27.2729 41.4631 24.8358C41.234 24.4286 41.3651 23.92 41.7559 23.6999C42.1467 23.4798 42.6492 23.6315 42.8783 24.0387C44.5276 26.9706 44.4679 29.8276 43.5928 32.1564C42.7291 34.4546 41.068 36.2552 39.4579 37.1621C39.0671 37.3822 38.5646 37.2305 38.3355 36.8233Z"
                    fill="#5092FF"
                  />
                  <path
                    d="M12.7387 16.1842C13.131 15.9668 13.2654 15.4592 13.0388 15.0506C12.8123 14.6419 12.3107 14.4869 11.9184 14.7043C10.3021 15.6002 8.62911 17.3893 7.7506 19.6811C6.86037 22.0035 6.78239 24.8594 8.41327 27.8016C8.6398 28.2103 9.14144 28.3653 9.53372 28.1478C9.92599 27.9304 10.0604 27.4228 9.83383 27.0142C8.4782 24.5685 8.54886 22.2485 9.28083 20.339C10.0245 18.3989 11.4472 16.9001 12.7387 16.1842Z"
                    fill="#5092FF"
                  />
                  <path
                    d="M8.63347 15.2168C9.02575 14.9994 9.16012 14.4918 8.93359 14.0832C8.70706 13.6745 8.20542 13.5195 7.81314 13.7369C4.55329 15.5439 1.41398 20.6186 4.48983 26.1676C4.71636 26.5763 5.218 26.7313 5.61028 26.5138C6.00255 26.2964 6.13692 25.7888 5.91039 25.3802C3.42337 20.8935 5.90033 16.7318 8.63347 15.2168Z"
                    fill="#5092FF"
                  />
                  <path
                    d="M38.1275 24.4905C36.809 23.0919 35.6008 23.7467 34.3942 24.6079C34.3942 24.6079 32.0935 26.6843 31.1047 26.9239C31.5486 24.6475 33.4652 18.9179 33.6484 17.8408C33.9115 16.2937 32.9625 15.4343 31.9548 15.0819C30.6319 14.6193 29.2696 15.7766 28.9052 16.9003C28.0948 19.3986 27.2447 22.1541 27.2575 21.884L27.837 15.9236C28.0172 14.2869 26.8894 12.8052 25.5705 12.7748C24.1528 12.7422 23.1127 13.9041 23.0052 15.3826C22.7778 18.5082 22.5013 21.8908 22.4862 21.602L21.849 17.5048C21.7211 16.2097 20.5675 15.2175 19.2625 15.3459C17.9674 15.4739 17.0041 16.6659 17.1326 17.971C17.4117 20.8744 17.8519 23.3326 17.8106 23.1457L17.1237 20.7878C16.7118 19.4951 15.5577 18.6594 14.2494 18.9182C12.9911 19.1744 12.1641 20.3994 12.4008 21.6687L13.9186 27.6994C14.0943 28.6521 14.4208 33.1024 15.5995 35.591C17.5197 39.6449 20.6505 40.9121 23.9202 40.8997C26.6152 40.6777 29.9235 39.0179 31.6685 35.5938C33.3325 32.3287 35.4761 30.3248 38.1777 27.8362C38.7957 27.267 39.4461 25.8891 38.1275 24.4905Z"
                    fill="#FFC83D"
                  />
                  <path
                    d="M23.9528 15.3024C23.9922 14.5256 24.1737 13.8608 24.4631 13.4107C24.7086 13.0289 25.0191 12.813 25.4115 12.7761C24.0756 12.8304 23.1087 13.9599 23.0053 15.3826C22.8296 17.7967 22.6247 20.3642 22.5336 21.2749L22.4274 22.7958C22.4082 23.0713 22.6159 23.3102 22.8914 23.3294C23.1669 23.3487 23.4058 23.1409 23.425 22.8655L23.9523 15.3119L23.9528 15.3024Z"
                    fill="#D67D00"
                  />
                  <path
                    d="M17.9131 23.5357C17.8682 23.3382 17.8209 23.1255 17.7749 22.909C17.6662 22.2305 17.3504 20.2362 17.1326 17.971C17.0186 16.8131 17.764 15.7442 18.838 15.4284L18.8467 15.4596C18.5004 15.5561 18.2538 15.9307 18.135 16.619C18.0229 17.2692 18.066 17.9938 18.1051 18.4077C18.1588 18.9762 18.2588 19.6549 18.3658 20.3805C18.4158 20.7199 18.4674 21.0696 18.5164 21.4231C18.5886 21.9435 18.7457 22.6876 18.8882 23.3139C18.9588 23.6244 19.0248 23.9014 19.0732 24.1007C19.0973 24.2003 19.1171 24.2805 19.1307 24.3356L19.1464 24.3987L19.1518 24.42C19.2193 24.6878 19.0569 24.9596 18.7892 25.0271C18.5214 25.0946 18.2496 24.9323 18.1821 24.6645L18.1763 24.6413L18.1601 24.5761C18.1461 24.5196 18.1259 24.4378 18.1013 24.3364C18.0522 24.1337 17.985 23.8519 17.9131 23.5357Z"
                    fill="#D67D00"
                  />
                  <path
                    d="M26.8631 23.3096L27.6958 20.6677C27.8438 20.2117 28.0202 19.6593 28.2108 19.0627C28.4308 18.374 28.6697 17.6261 28.9052 16.9002C29.2696 15.7766 30.6319 14.6192 31.9548 15.0819L31.9737 15.0886L31.9699 15.1024C31.522 14.979 31.1358 15.1047 30.7767 15.4547C30.3987 15.8231 30.0727 16.4277 29.844 17.1783L29.8426 17.1829L27.8169 23.6102C27.7339 23.8736 27.4531 24.0198 27.1897 23.9368C26.9264 23.8538 26.7801 23.573 26.8631 23.3096Z"
                    fill="#D67D00"
                  />
                  <path
                    d="M18.6916 28.5276C19.8482 28.3838 21.7339 28.1709 23.6505 28.1496C24.959 28.1351 26.2399 28.2111 27.3024 28.4393C26.8047 28.6361 26.2089 28.899 25.5631 29.2398C23.7896 30.1758 21.613 31.7135 20.0752 34.1099C19.9261 34.3423 19.9936 34.6516 20.226 34.8007C20.4584 34.9499 20.7677 34.8824 20.9168 34.65C22.3299 32.4481 24.3471 31.0123 26.0298 30.1242C26.869 29.6813 27.6183 29.3782 28.1562 29.1863C28.4249 29.0905 28.6402 29.0226 28.7867 28.979C28.86 28.9573 28.916 28.9416 28.9529 28.9316L28.9936 28.9208L29.0028 28.9184L29.0042 28.9181C29.2084 28.8672 29.3594 28.6938 29.3811 28.4843C29.4028 28.2748 29.2908 28.0741 29.1011 27.9825C27.6778 27.2955 25.5911 27.128 23.6394 27.1497C21.6644 27.1717 19.7332 27.3904 18.5683 27.5352C18.2942 27.5693 18.0997 27.819 18.1338 28.0931C18.1678 28.3671 18.4176 28.5616 18.6916 28.5276Z"
                    fill="#D67D00"
                  />
                </svg>
              </span>
            </div>

            <h1 className="about-hero-heading">
              <SplitText text={t('about_page_hero_heading')} step={24} />
            </h1>
            <p className="about-hero-sub" style={{ whiteSpace: 'pre-line' }}>
              <SplitText text={t('about_page_hero_sub')} delay={90} />
            </p>

            <div className="about-hero-actions">
              <button
                type="button"
                className="bento-pill-btn"
                onClick={() => setCvModalOpen(true)}
              >
                <GlitchIcon>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                  </svg>
                </GlitchIcon>
                <span>
                  <SplitText text={t('about_cv_btn')} delay={160} />
                </span>
              </button>

              <Link href="/#contact" className="bento-pill-btn">
                <span>
                  <SplitText text={t('about_contact_btn')} delay={200} />
                </span>
              </Link>
            </div>
          </section>

          {/* Right Memori / Pengalaman Carousel Card */}
          <MemoryExperienceCard
            language={language}
            eyebrow={t('about_memory_eyebrow')}
            title={t('about_memory_title')}
          />
        </div>

        {/* ROW 2: Narrative Bio Bento Card */}
        <section
          className="bento-card bento-anim"
          style={{ '--bento-delay': '215ms' } as React.CSSProperties}
        >
          <p className="about-narrative-copy">
            <strong className="about-narrative-lead">
              <SplitText text={t('about_narrative_lead')} delay={40} step={22} />
            </strong>{' '}
            <SplitText text={t('about_narrative_body')} delay={140} step={14} maxSweep={680} />
          </p>
        </section>

        {/* ROW 3: Experience Bento Card */}
        <section
          className="bento-card bento-anim"
          style={{ '--bento-delay': '255ms' } as React.CSSProperties}
        >
          <h2 className="bento-section-title">
            <SplitText text={t('about_exp_title')} step={24} />
          </h2>
          <div
            className="experience-list"
            onMouseEnter={handleExpPointerMove}
            onMouseMove={handleExpPointerMove}
            onMouseLeave={handleExpListLeave}
          >
            {visibleExperienceItems.map((exp, expIdx) => {
              const isOpen = expandedExpId === exp.id;
              const bulletsList = language === 'id' ? exp.bulletsId : exp.bullets;
              const isExtraItem = expIdx >= INITIAL_VISIBLE_EXP;
              const rowDelay = isExtraItem ? (expIdx - INITIAL_VISIBLE_EXP) * 55 : expIdx * 65;
              return (
                <div key={exp.id} className="experience-item">
                  <div
                    className="experience-row"
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedExpId((prev) => (prev === exp.id ? null : exp.id))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedExpId((prev) => (prev === exp.id ? null : exp.id));
                      }
                    }}
                    onMouseEnter={() => setHoveredExpId(exp.id)}
                    onMouseLeave={() => {
                      setHoveredExpId((prev) => (prev === exp.id ? null : prev));
                      setHoveredBadgeId((prev) => (prev === exp.id ? null : prev));
                    }}
                  >
                    <div className="experience-left">
                      <div
                        className="experience-badge"
                        aria-hidden="true"
                        onMouseEnter={() => setHoveredBadgeId(exp.id)}
                        onMouseLeave={() =>
                          setHoveredBadgeId((prev) => (prev === exp.id ? null : prev))
                        }
                      >
                        <img
                          src={isLight ? exp.badgeLight : exp.badgeDark}
                          alt={language === 'id' ? exp.companyId : exp.company}
                          className="experience-badge-img"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                      <div className="experience-text-col">
                        <div className="experience-company">
                          <OverflowMarqueeText
                            text={language === 'id' ? exp.companyId : exp.company}
                            delay={rowDelay}
                            immediate={isExtraItem}
                          />
                        </div>
                        <div className="experience-role">
                          <OverflowMarqueeText
                            text={language === 'id' ? exp.roleId : exp.role}
                            delay={rowDelay + 45}
                            immediate={isExtraItem}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="experience-period">
                      <SplitText
                        text={language === 'id' ? exp.periodId : exp.period}
                        delay={rowDelay + 75}
                        immediate={isExtraItem}
                      />
                    </div>
                  </div>

                  <div className={`experience-details-wrap${isOpen ? ' is-open' : ''}`}>
                    <div className="experience-details-inner">
                      <ul className="experience-bullets">
                        {bulletsList.map((bullet, idx) => (
                          <li key={idx}>
                            {isOpen ? (
                              <SplitText
                                text={bullet}
                                immediate
                                delay={idx * 65}
                                step={14}
                                maxSweep={440}
                              />
                            ) : (
                              bullet
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {EXPERIENCE_ITEMS.length > INITIAL_VISIBLE_EXP && (
            <div className="experience-more-wrap">
              <button
                type="button"
                className="experience-more-btn"
                aria-expanded={showAllExp}
                onClick={() => {
                  const next = !showAllExp;
                  setShowAllExp(next);
                  if (
                    !next &&
                    expandedExpId &&
                    EXPERIENCE_ITEMS.slice(INITIAL_VISIBLE_EXP).some(
                      (item) => item.id === expandedExpId,
                    )
                  ) {
                    setExpandedExpId(null);
                  }
                }}
              >
                <span>
                  {showAllExp
                    ? language === 'id'
                      ? 'Lihat Lebih Sedikit'
                      : 'Show Less'
                    : language === 'id'
                      ? 'Lihat Lebih Banyak'
                      : 'Show More'}
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`experience-more-chevron${showAllExp ? ' is-expanded' : ''}`}
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
            </div>
          )}
        </section>

        {/* ROW 4: Location Globe Card + Core Stack Icons Card */}
        <div className="about-bento-bottom-grid">
          <section
            className="bento-card bento-globe-card bento-anim"
            style={{ '--bento-delay': '295ms' } as React.CSSProperties}
          >
            <div className="bento-location-label">
              <SplitText text={t('about_location')} />
            </div>
            <SurabayaGlobeCanvas />
          </section>

          <ToolsGlitchCard language={language} />
        </div>

        {/* ROW 5: Services ("Jasa Saya") Card + Saweria Support Card */}
        <div className="about-bento-cta-grid">
          <section
            className="bento-card bento-cta-card bento-anim"
            style={{ '--bento-delay': '375ms' } as React.CSSProperties}
          >
            <div className="bento-cta-copy">
              <h2 className="bento-cta-title">
                <SplitText text={t('about_services_title')} />
              </h2>
              <p className="bento-cta-sub">
                <SplitText text={t('about_services_sub')} delay={60} />
              </p>
            </div>
            <Link href="/services" className="bento-pill-btn bento-pill-btn-orange">
              <GlitchIcon>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                </svg>
              </GlitchIcon>
              <span>
                <SplitText text={t('about_services_btn')} delay={110} />
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </section>

          <section
            className="bento-card bento-cta-card bento-anim"
            style={{ '--bento-delay': '415ms' } as React.CSSProperties}
          >
            <div className="bento-cta-copy">
              <h2 className="bento-cta-title">
                <SplitText text={t('about_saweria_title')} />
              </h2>
              <p className="bento-cta-sub">
                <SplitText text={t('about_saweria_sub')} delay={60} />
              </p>
            </div>
            <a
              href={siteConfig.links.saweria || 'https://saweria.co/ANDM'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                language === 'id'
                  ? 'Dukungan sukarela melalui Saweria (buka di tab baru)'
                  : 'Voluntary support via Saweria (opens in a new tab)'
              }
              title={
                language === 'id'
                  ? 'Dukungan sukarela melalui Saweria (tab baru)'
                  : 'Voluntary support via Saweria (new tab)'
              }
              className="bento-pill-btn"
            >
              <GlitchIcon>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </GlitchIcon>
              <span>
                <SplitText text={t('about_saweria_btn')} delay={110} />
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          </section>
        </div>
      </div>

      {/* Interactive Resume / CV Summary Sheet */}
      {cvModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-sheet-title"
            onClick={() => setCvModalOpen(false)}
            className="andm-modal-backdrop"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="andm-modal-card"
              style={{
                maxWidth: '540px',
                padding: '2.1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.25rem',
                }}
              >
                <BrandMark variant="horizontal" tone="accent" height={18} ariaLabel="ANDM" />
                <button
                  type="button"
                  onClick={() => setCvModalOpen(false)}
                  aria-label={t('works_close')}
                  className="andm-modal-close"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="2.5" y1="2.5" x2="11.5" y2="11.5" />
                    <line x1="11.5" y1="2.5" x2="2.5" y2="11.5" />
                  </svg>
                </button>
              </div>

              <h3 id="cv-sheet-title" className="andm-modal-title" style={{ fontSize: '1.45rem', marginBottom: '0.3rem' }}>
                <SplitText text={t('about_cv_modal_title')} immediate step={22} />
              </h3>
              <p className="andm-modal-sub" style={{ fontSize: '0.84rem', marginBottom: '1.25rem' }}>
                <SplitText text={t('about_cv_modal_sub')} immediate delay={60} />
              </p>
              <p className="andm-modal-body" style={{ fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
                <SplitText text={t('about_cv_modal_desc')} immediate delay={120} step={14} maxSweep={520} />
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    siteConfig.links.email || '04.alanuril@gmail.com'
                  )}&su=${encodeURIComponent(
                    language === 'id'
                      ? 'Ajakan Kolaborasi — Alan Nuril D.M'
                      : 'Collaboration Inquiry — Alan Nuril D.M'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn"
                  style={{ fontWeight: 700 }}
                >
                  <SplitText text={t('about_cv_modal_email_btn')} immediate delay={180} />
                </a>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => setCvModalOpen(false)}
                >
                  <SplitText text={t('works_close')} immediate delay={220} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>

      {/* Floating Circular OPEN / CLOSE Cursor Follower on Experience Row Hover */}
      <div
        ref={expCursorRef}
        aria-hidden="true"
        className="exp-cursor-follower"
        style={{
          opacity: isCursorCircleVisible ? 1 : 0,
        }}
      >
        <svg
          className="exp-cursor-ring-svg"
          width="70"
          height="70"
          viewBox="0 0 70 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="35"
            cy="35"
            r="34"
            fill="rgba(15, 15, 20, 0.92)"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth="1"
          />
        </svg>
        <span className="exp-cursor-center">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`exp-cursor-chevron${isHoveredRowOpen ? ' is-open' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>

      {/* Floating White-Bordered Website Preview Card on Left Badge Hover */}
      <div
        ref={expPreviewRef}
        aria-hidden="true"
        className="exp-badge-preview-card"
        style={{
          opacity: hoveredBadgeId !== null ? 1 : 0,
        }}
      >
        <ExperiencePreviewArt item={activePreviewExp} language={language} />
      </div>
    </>
  );
}

