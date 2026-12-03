'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { AuroraHeroCanvas } from '@/components/webgl/AuroraHeroCanvas';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

type ServiceCategoryId = 'umkm' | 'company' | 'webapp';

interface ServicePackage {
  id: string;
  name: string;
  price: string;
  priceEn?: string;
  popular?: boolean;
  ctaId: string;
  ctaEn: string;
  featuresId: string[];
  featuresEn: string[];
}

interface ServiceCategory {
  id: ServiceCategoryId;
  labelId: string;
  labelEn: string;
  packages: ServicePackage[];
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'umkm',
    labelId: 'UMKM & Personal',
    labelEn: 'SME & Personal',
    packages: [
      {
        id: 'launch',
        name: 'Launch',
        price: 'Rp 3.000.000',
        priceEn: '$190',
        ctaId: 'Pilih Launch',
        ctaEn: 'Choose Launch',
        featuresId: [
          'Landing page profesional untuk bisnis atau personal brand',
          'Tampilan optimal di mobile & desktop',
          'Integrasi WhatsApp dan sosial media',
          'Optimasi dasar agar mudah ditemukan di Google',
          'Loading website cepat & ringan',
          'Gratis domain .com 1 tahun',
          '1x revisi desain',
          'Garansi maintenance 14 hari',
        ],
        featuresEn: [
          'Professional landing page for business or personal brand',
          'Responsive & optimal display across mobile and desktop',
          'WhatsApp and social media integration',
          'Foundational SEO setup for Google discoverability',
          'Fast & lightweight page loading speed',
          'Free .com domain for 1 year',
          '1x design revision',
          '14-day maintenance warranty',
        ],
      },
      {
        id: 'growth',
        name: 'Growth',
        price: 'Rp 5.000.000',
        priceEn: '$315',
        popular: true,
        ctaId: 'Pilih Growth',
        ctaEn: 'Choose Growth',
        featuresId: [
          'Website profesional hingga 5 halaman',
          'Desain lebih modern & eksklusif',
          'Section interaktif untuk meningkatkan engagement',
          'Optimasi SEO lebih lanjut',
          'Integrasi Google Maps, form, dan sosial media lainnya',
          '3x revisi desain',
          'Garansi maintenance 1 bulan',
        ],
        featuresEn: [
          'Professional multi-page website (up to 5 pages)',
          'Modern & exclusive custom visual design',
          'Interactive sections built to boost user engagement',
          'Enhanced on-page SEO optimization',
          'Google Maps, inquiry forms, and social media integration',
          '3x design revisions',
          '1-month maintenance warranty',
        ],
      },
      {
        id: 'business',
        name: 'Business',
        price: 'Rp 8.000.000',
        priceEn: '$500',
        ctaId: 'Pilih Business',
        ctaEn: 'Choose Business',
        featuresId: [
          'Website premium untuk meningkatkan kredibilitas bisnis',
          'Custom visual',
          'Animasi modern dan interaktif',
          'Pengalaman pengguna lebih premium',
          'Google Analytics & insight pengunjung',
          'Optimasi performa & kecepatan',
          '5x revisi desain',
          'Garansi maintenance 2 bulan',
        ],
        featuresEn: [
          'Premium website crafted to elevate business credibility',
          'Bespoke visual art direction',
          'Modern interactive motion & transitions',
          'Refined, elevated user experience',
          'Google Analytics & visitor insight integration',
          'Core Web Vitals performance & speed tuning',
          '5x design revisions',
          '2-month maintenance warranty',
        ],
      },
    ],
  },
  {
    id: 'company',
    labelId: 'Company & Premium',
    labelEn: 'Company & Premium',
    packages: [
      {
        id: 'premium',
        name: 'Premium',
        price: 'Rp 10.000.000',
        priceEn: '$625',
        ctaId: 'Pilih Premium',
        ctaEn: 'Choose Premium',
        featuresId: [
          'Website company profile premium',
          'Visual modern dengan kesan eksklusif',
          'Animasi interaktif premium untuk meningkatkan keunikan dan ciri khas',
          'Optimasi SEO & performa website',
          'Struktur halaman lebih conversion-focused',
          '3x revisi desain',
          'Garansi maintenance 2 bulan',
        ],
        featuresEn: [
          'Executive company profile website',
          'Modern visual direction with an exclusive feel',
          'Signature interactive animations for brand distinction',
          'Comprehensive SEO & speed optimization',
          'Conversion-focused page architecture',
          '3x design revisions',
          '2-month maintenance warranty',
        ],
      },
      {
        id: 'advanced',
        name: 'Advanced',
        price: 'Rp 18.000.000',
        priceEn: '$1,125',
        popular: true,
        ctaId: 'Pilih Advanced',
        ctaEn: 'Choose Advanced',
        featuresId: [
          'Website interaktif premium',
          'Smooth animation & advanced interaction',
          'Storytelling untuk memperkuat branding',
          'Custom responsive layout',
          'Integrasi analytics & tracking',
          'Optimasi kecepatan dan UX tingkat lanjut',
          '5x revisi desain',
          'Garansi maintenance 3 bulan',
        ],
        featuresEn: [
          'High-craft interactive flagship website',
          'Smooth motion choreography & advanced micro-interactions',
          'Editorial storytelling to strengthen brand identity',
          'Bespoke responsive grid & layout engineering',
          'Analytics & event tracking integration',
          'Advanced performance & UX engineering',
          '5x design revisions',
          '3-month maintenance warranty',
        ],
      },
      {
        id: 'signature',
        name: 'Signature',
        price: 'Rp 25.000.000',
        priceEn: '$1,560',
        ctaId: 'Pilih Signature',
        ctaEn: 'Choose Signature',
        featuresId: [
          'Creative website experience untuk brand premium',
          'High-end animation & immersive interaction',
          'Full custom visual direction',
          'Website dirancang untuk meningkatkan brand perception',
          'Custom functionality sesuai kebutuhan bisnis',
          'Performance optimization tingkat lanjut',
          'Prioritas support & konsultasi project',
          'Garansi maintenance 6 bulan',
        ],
        featuresEn: [
          'Bespoke creative web experience for flagship brands',
          'High-end WebGL/motion & immersive interaction',
          'Full custom visual direction & typography',
          'Tailored to elevate overall brand perception',
          'Custom functionality built around business goals',
          'Deep performance & security optimization',
          'Priority support & direct project consultation',
          '6-month maintenance warranty',
        ],
      },
    ],
  },
  {
    id: 'webapp',
    labelId: 'Web App & System',
    labelEn: 'Web App & System',
    packages: [
      {
        id: 'mvp',
        name: 'MVP',
        price: 'Rp 15.000.000',
        priceEn: '$940',
        ctaId: 'Pilih MVP',
        ctaEn: 'Choose MVP',
        featuresId: [
          'Sistem web app custom sesuai kebutuhan bisnis',
          'Sistem akun pengguna & autentikasi',
          'Dashboard admin untuk mengelola data',
          'Desain responsive untuk semua device',
          'Penyimpanan data terintegrasi',
          'Support & maintenance 1 bulan',
        ],
        featuresEn: [
          'Custom web application tailored to business workflows',
          'User account system & secure authentication',
          'Admin dashboard for operational data management',
          'Responsive interface across desktop & mobile devices',
          'Integrated cloud database storage',
          '1-month technical support & maintenance',
        ],
      },
      {
        id: 'scale',
        name: 'Scale',
        price: 'Rp 25.000.000',
        priceEn: '$1,560',
        popular: true,
        ctaId: 'Pilih Scale',
        ctaEn: 'Choose Scale',
        featuresId: [
          'Web app dengan fitur bisnis menengah',
          'Sistem transaksi / pembayaran online',
          'Integrasi API pihak ketiga',
          'Dashboard admin advanced',
          'Sistem role & manajemen pengguna',
          'Optimasi performa & keamanan',
          'Support prioritas',
          'Maintenance 3 bulan',
        ],
        featuresEn: [
          'Scalable web app with mid-tier business modules',
          'Online transaction & payment gateway workflow',
          'Third-party REST / webhook API integrations',
          'Advanced analytics & operations admin dashboard',
          'Role-based access control (RBAC) & user management',
          'Security hardening & performance tuning',
          'Priority technical support',
          '3-month maintenance coverage',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        price: 'Custom Pricing',
        priceEn: 'Custom Pricing',
        ctaId: 'Pilih Enterprise',
        ctaEn: 'Choose Enterprise',
        featuresId: [
          'Sistem web app kompleks & scalable',
          'Arsitektur untuk traffic dan data besar',
          'Custom fitur sesuai kebutuhan operasional',
          'Keamanan & performa tingkat lanjut',
          'Integrasi penuh dengan sistem bisnis',
          'Konsultasi dan pengembangan intensif',
          'Prioritas support tertinggi',
          'Maintenance hingga 6 bulan',
        ],
        featuresEn: [
          'Complex, high-availability enterprise web architecture',
          'Engineered for high traffic & large-scale datasets',
          'Bespoke operational features & internal tooling',
          'Defense-in-depth security & performance SLAs',
          'End-to-end integration with existing business systems',
          'Dedicated architecture consulting & iterative sprints',
          'Top-priority SLA support',
          'Up to 6 months maintenance & monitoring',
        ],
      },
    ],
  },
];

export function ServicesPageView() {
  const { language } = useLanguage();
  const { ref: mainRef, isActive } = useViewportActive<HTMLElement>();
  const isId = language === 'id';
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('umkm');

  const currentCategory =
    SERVICE_CATEGORIES.find((cat) => cat.id === activeCategory) ?? SERVICE_CATEGORIES[0];

  const waNumber = (siteConfig.links.whatsapp || '6285842925273').replace(/\D/g, '');

  const getPackageWhatsAppHref = (pkgName: string) => {
    const text = `Permisi Kak, saya tertarik dengan paket website ini (${pkgName})`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };

  const getConsultWhatsAppHref = () => {
    const text =
      'Permisi Kak, saya ingin konsultasi gratis mengenai paket website yang sesuai untuk kebutuhan saya.';
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <main
      ref={mainRef}
      id="main-content"
      className="services-page-main"
      data-frame-active={isActive ? 'true' : 'false'}
    >
      {/* Subtle Top Aurora Crown + Signature Orange Ambient Glow */}
      <div className="services-page-aurora" aria-hidden="true">
        <AuroraHeroCanvas />
      </div>
      <div className="services-page-orange-glow" aria-hidden="true" />

      <div className="services-page-container">
        {/* Header Block */}
        <header className="services-page-header bento-anim" style={{ '--bento-delay': '40ms' } as React.CSSProperties}>
          <span className="services-page-eyebrow">
            <SplitText text="PRICELIST ANDM" step={28} />
          </span>
          <h1 className="services-page-title">
            <SplitText
              text={
                isId
                  ? 'Pilih Paket Website Sesuai\nKebutuhan Bisnis Anda'
                  : 'Choose the Website Package\nThat Fits Your Business'
              }
              delay={80}
              step={22}
            />
          </h1>
        </header>

        {/* Segmented 3-Tab Category Switcher */}
        <div className="services-tabs-wrap">
          <div className="services-tabs-track" role="tablist" aria-label="Service categories">
            {SERVICE_CATEGORIES.map((category) => {
              const isActive = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={(e) => {
                    setActiveCategory(category.id);
                    e.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                      inline: 'center',
                    });
                  }}
                  className={`services-tab-btn${isActive ? ' is-active' : ''}`}
                >
                  {isId ? category.labelId : category.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Pricing Packages Grid */}
        <section
          key={currentCategory.id}
          aria-label={isId ? currentCategory.labelId : currentCategory.labelEn}
          className="services-cards-grid"
        >
          {currentCategory.packages.map((pkg, idx) => {
            const features = isId ? pkg.featuresId : pkg.featuresEn;
            const cardDelay = Math.min(130 + idx * 55, 295);
            return (
              <article
                key={pkg.id}
                className={`service-tier-card bento-anim${pkg.popular ? ' is-popular' : ''}`}
                style={{ '--bento-delay': `${cardDelay}ms` } as React.CSSProperties}
              >
                {pkg.popular && (
                  <span className="service-tier-badge">
                    <SplitText text={isId ? 'TERPOPULER' : 'MOST POPULAR'} delay={cardDelay} step={22} />
                  </span>
                )}

                <div className="service-tier-head">
                  <h2 className="service-tier-name">
                    <SplitText text={pkg.name} delay={cardDelay + 20} step={24} />
                  </h2>
                  <div className="service-tier-start">
                    <SplitText text="START FROM" delay={cardDelay + 50} step={20} />
                  </div>
                  <div className="service-tier-price">
                    <SplitText
                      text={isId ? pkg.price : pkg.priceEn ?? pkg.price}
                      delay={cardDelay + 80}
                      step={22}
                    />
                  </div>
                </div>

                <ul className="service-tier-features">
                  {features.map((feat, fIdx) => (
                    <li key={fIdx} className="service-tier-feature">
                      <svg
                        className="service-tier-check"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>
                        <SplitText
                          text={feat}
                          delay={cardDelay + 90 + fIdx * 24}
                          step={24}
                          maxSweep={280}
                          mode="words"
                          ghost={false}
                        />
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="service-tier-footer">
                  <a
                    href={getPackageWhatsAppHref(pkg.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`service-tier-cta${pkg.popular ? ' is-primary' : ''}`}
                  >
                    {isId ? pkg.ctaId : pkg.ctaEn}
                  </a>
                </div>
              </article>
            );
          })}
        </section>

        {/* Bottom Consultation & Portfolio Card */}
        <section
          className="services-consult-card bento-anim"
          style={{ '--bento-delay': '300ms' } as React.CSSProperties}
        >
          <h2 className="services-consult-title">
            <SplitText
              text={isId ? 'Bingung Menentukan Pilihan?' : 'Not Sure Which Package Fits?'}
              delay={60}
            />
          </h2>
          <p className="services-consult-sub">
            <SplitText
              text={
                isId
                  ? 'Kita diskusikan dulu aja yuk! Biaya konsultasi gratis kok!'
                  : "Let's discuss your goals first — initial consultation is completely free!"
              }
              delay={120}
            />
          </p>

          <div className="services-consult-actions">
            <a
              href={getConsultWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="services-consult-btn is-primary"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
              </svg>
              <span>{isId ? 'Konsultasi via WhatsApp' : 'Free Consultation'}</span>
            </a>
          </div>

          <div className="services-consult-divider" />

          <div className="services-consult-portfolio">
            <p className="services-consult-portfolio-note">
              <SplitText
                text={
                  isId
                    ? 'Ingin melihat kualitas hasil kerja kami?'
                    : 'Want to see the quality of our work?'
                }
                delay={200}
              />
            </p>
            <Link href="/projects" className="services-portfolio-link">
              <span>
                <SplitText text={isId ? 'Lihat Portofolio Kami' : 'View Our Portfolio'} delay={240} />
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
