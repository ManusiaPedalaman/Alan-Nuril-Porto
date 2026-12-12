'use client';

import React, { useEffect, useState } from 'react';
import Link from '@/components/ui/AppLink';
import { siteConfig } from '@/config/site';
import { AuroraHeroCanvas } from '@/components/webgl/AuroraHeroCanvas';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

type MainServiceTab = 'website' | 'kerjasama' | 'ebook';
type ServiceCategoryId = 'umkm' | 'company' | 'webapp';
type KerjasamaSubTab = 'medsos' | 'uiux' | 'desain';
type MedsosPlanId = '1m' | '3m' | '1y';

// Isi link produk Lynk.id kamu di sini nanti saat Ebook siap dipublikasikan.
// Selama masih kosong (''), tombol di preview localhost otomatis diarahkan ke WhatsApp.
const LYNK_EBOOK_URLS = {
  aiVideo: '',
  aiUiux: '',
  bundle: '',
};

interface MedsosPlan {
  id: MedsosPlanId;
  labelId: string;
  labelEn: string;
  subId: string;
  subEn: string;
  price: string;
  badgeId?: string;
  badgeEn?: string;
}

const MEDSOS_PLANS: MedsosPlan[] = [
  {
    id: '1m',
    labelId: '1 bulan',
    labelEn: '1 month',
    subId: 'Coba dulu',
    subEn: 'Try first',
    price: 'Rp49.000',
  },
  {
    id: '3m',
    labelId: '3 bulan',
    labelEn: '3 months',
    subId: 'Rp39.700 per bulan',
    subEn: 'Rp39.700 / month',
    price: 'Rp119.000',
    badgeId: 'Hemat 19%',
    badgeEn: 'Save 19%',
  },
  {
    id: '1y',
    labelId: '1 tahun',
    labelEn: '1 year',
    subId: 'Rp33.300 per bulan',
    subEn: 'Rp33.300 / month',
    price: 'Rp399.000',
    badgeId: 'Hemat 32%',
    badgeEn: 'Save 32%',
  },
];

const MEDSOS_BENEFITS = {
  id: [
    'Cocok untuk yang ingin bangun channel video / konten gambar tapi sibuk kerja, sekolah, atau kuliah',
    'Dibantu produksi materi visual & video pendek AI sesuai konsep atau niche channel kamu',
    'Arahan ide konten, hook, dan caption siap upload agar channel tetap aktif konsisten',
    'Jadwal pengisian konten teratur dengan komunikasi ringan langsung via WhatsApp',
    'Bisa mulai dari paket 1 bulan dulu untuk uji coba sebelum lanjut ke paket hemat jangka panjang',
  ],
  en: [
    'Built for creators and business owners building video/image channels while juggling work, school, or college',
    'Regular AI-assisted short video & visual post production tailored to your channel niche',
    'Content ideas, hooks, and upload-ready captions to keep your channel active consistently',
    'Scheduled content delivery with lightweight coordination via WhatsApp',
    'Start with a 1-month trial first or lock in deeper savings on 3-month and 1-year plans',
  ],
};

const UIUX_PACKAGE = {
  price: 'Rp49.000',
  badgeId: 'KONSEP CEPAT // AI-ASSISTED',
  badgeEn: 'RAPID CONCEPT // AI-ASSISTED',
  titleId: 'UI/UX Desain Awal Website',
  titleEn: 'Initial Website UI/UX Concept',
  descId:
    'Solusi cepat bagi klien yang ingin melihat gambaran visual desain awal website sebelum masuk tahap pemrograman—tanpa proses desain manual yang lama dan mahal.',
  descEn:
    'Fast-turnaround visual website concept for clients who want to preview layout and style before coding—without slow or costly manual mockups.',
  benefitsId: [
    '1 konsep desain UI/UX halaman utama (Landing Page / Homepage) sebagai gambaran awal website',
    'Tampilan responsif untuk ukuran Desktop dan Mobile agar langsung terbayang di semua layar',
    'Rekomendasi palet warna & kombinasi tipografi yang selaras dengan karakter brand kamu',
    'Pengerjaan cepat (1–2 hari kerja) dengan alur eksplorasi modern berbantuan AI',
    'File preview resolusi tinggi (PNG / PDF) siap dipresentasikan ke tim atau dijadikan acuan coding',
    '1x revisi minor (penyesuaian teks, warna aksen, atau susunan ringan)',
    'Bonus Cashback Rp49.000 (potongan penuh) apabila lanjut membuat Website di ANDM Studio',
  ],
  benefitsEn: [
    '1 complete Landing Page / Homepage UI/UX concept to visualize your website early',
    'Responsive layout preview covering both Desktop and Mobile screens',
    'Curated color palette and typography pairing tailored to your brand identity',
    'Fast 1–2 business day turnaround powered by modern AI-assisted design workflows',
    'High-resolution preview files (PNG / PDF) ready for team review or development handoff',
    '1x minor revision (copy tweaks, accent colors, or light spacing adjustments)',
    'Full Rp49.000 Cashback credit applied if you proceed to full Website development with ANDM Studio',
  ],
};

interface DesainItem {
  id: string;
  nameId: string;
  nameEn: string;
  price: string;
  unitId: string;
  unitEn: string;
  descId: string;
  descEn: string;
  featuresId: string[];
  featuresEn: string[];
}

const DESAIN_ITEMS: DesainItem[] = [
  {
    id: 'stiker',
    nameId: 'Stiker',
    nameEn: 'Sticker',
    price: 'Rp5.000',
    unitId: '/ desain',
    unitEn: '/ design',
    descId: 'Desain stiker produk, kemasan UMKM, atau komunitas siap cetak & potong.',
    descEn: 'Product packaging, SME labels, or community sticker designs ready for print & cut.',
    featuresId: [
      'File digital PNG transparan & PDF siap cetak (belum termasuk cetak fisik)',
      'Ukuran custom sesuai kemasan/kebutuhan (materi teks & foto dari klien)',
      'Estimasi pengerjaan 1–2 hari kerja (opsi kilat biaya tambahan)',
      '1x revisi minor (teks/warna; ganti konsep total dihitung pesanan baru)',
    ],
    featuresEn: [
      'Digital transparent PNG & print-ready PDF only (physical printing excluded)',
      'Custom dimensions for packaging (copy & product photos provided by client)',
      'Estimated 1–2 business days turnaround (rush delivery extra)',
      '1x minor revision (copy/colors; full concept change counts as new order)',
    ],
  },
  {
    id: 'poster',
    nameId: 'Poster',
    nameEn: 'Poster',
    price: 'Rp10.000',
    unitId: '/ desain',
    unitEn: '/ design',
    descId: 'Desain poster promosi, pengumuman acara, atau konten feed/story media sosial.',
    descEn: 'Promotional posters, event announcements, or social media feed/story visuals.',
    featuresId: [
      'File digital PNG / JPG / PDF resolusi tinggi (belum termasuk cetak fisik)',
      '1 ukuran & 1 variasi desain (materi teks & foto disiapkan klien)',
      'Estimasi pengerjaan 1–2 hari kerja (opsi kilat biaya tambahan)',
      '1x revisi minor (teks/warna; ganti konsep total dihitung pesanan baru)',
    ],
    featuresEn: [
      'High-resolution digital PNG / JPG / PDF only (physical printing excluded)',
      '1 size & 1 design variation (copy & photos provided by client)',
      'Estimated 1–2 business days turnaround (rush delivery extra)',
      '1x minor revision (copy/colors; full concept change counts as new order)',
    ],
  },
  {
    id: 'banner',
    nameId: 'Banner',
    nameEn: 'Banner',
    price: 'Rp15.000',
    unitId: '/ desain',
    unitEn: '/ design',
    descId: 'Desain spanduk usaha, X-Banner event, atau header toko online & medsos.',
    descEn: 'Shop banners, event X-banners, or marketplace/channel header graphics.',
    featuresId: [
      'File digital resolusi cetak tajam siap kirim percetakan (non-cetak)',
      '1 sisi & 1 ukuran custom (materi teks & foto disiapkan klien)',
      'Estimasi pengerjaan 1–2 hari kerja (opsi kilat biaya tambahan)',
      '1x revisi minor (teks/warna; ganti konsep total dihitung pesanan baru)',
    ],
    featuresEn: [
      'Print-ready crisp digital file ready for local print shops (non-print)',
      '1 side & 1 custom dimension (copy & photos provided by client)',
      'Estimated 1–2 business days turnaround (rush delivery extra)',
      '1x minor revision (copy/colors; full concept change counts as new order)',
    ],
  },
  {
    id: 'ppt',
    nameId: 'PPT Presentasi',
    nameEn: 'PPT Presentation',
    price: 'Rp20.000',
    unitId: '/ maks. 10 slide',
    unitEn: '/ up to 10 slides',
    descId: 'Desain slide presentasi kuliah, sekolah, seminar, atau pitch deck bisnis.',
    descEn: 'Modern, structured presentation decks for school, college, or business pitches.',
    featuresId: [
      'Maksimal 10 slide (+Rp2.000 / slide tambahan bila lebih dari 10)',
      'File editable PPTX + versi PDF (materi/teks slide dari klien)',
      'Estimasi pengerjaan 1–2 hari kerja (opsi kilat biaya tambahan)',
      '1x revisi minor (teks/warna; ganti tema total dihitung pesanan baru)',
    ],
    featuresEn: [
      'Up to 10 slides (+Rp2.000 per extra slide beyond 10 slides)',
      'Editable PPTX + PDF export (slide copy/outline provided by client)',
      'Estimated 1–2 business days turnaround (rush delivery extra)',
      '1x minor revision (copy/colors; full theme change counts as new order)',
    ],
  },
];

interface EbookProduct {
  id: 'aiVideo' | 'aiUiux' | 'bundle';
  popular?: boolean;
  titleId: string;
  titleEn: string;
  price: string;
  badgeId: string;
  badgeEn: string;
  descId: string;
  descEn: string;
  featuresId: string[];
  featuresEn: string[];
}

const EBOOK_PRODUCTS: EbookProduct[] = [
  {
    id: 'aiVideo',
    titleId: 'Ebook: Bikin Video dari AI',
    titleEn: 'Ebook: Create Videos with AI',
    price: 'Rp25.000',
    badgeId: 'PEMULA // VIA LYNK.ID',
    badgeEn: 'BEGINNER // VIA LYNK.ID',
    descId:
      'Panduan lengkap langkah demi langkah membuat konten video berbasis AI dari nol hingga siap upload untuk YouTube, TikTok, dan Reels.',
    descEn:
      'Step-by-step guide to creating AI-powered videos from scratch to upload-ready clips for YouTube, TikTok, and Reels.',
    featuresId: [
      'Alur riset ide, script, & teknik prompting AI video yang efektif',
      'Tips merapikan hasil video agar tampak profesional tanpa PC mahal',
      'Transaksi & penyimpanan file otomatis aman via Lynk.id',
      'Termasuk E-Sertifikat kelulusan resmi dari ANDM Studio',
    ],
    featuresEn: [
      'Complete workflow from ideation and scripting to effective AI video prompting',
      'Optimization tips without needing expensive hardware',
      'Secure automated payment & file delivery via Lynk.id',
      'Includes an official E-Certificate from ANDM Studio',
    ],
  },
  {
    id: 'aiUiux',
    titleId: 'Ebook: Bikin UI/UX dari AI',
    titleEn: 'Ebook: Design UI/UX with AI',
    price: 'Rp29.000',
    badgeId: 'PRAKTIS // VIA LYNK.ID',
    badgeEn: 'PRACTICAL // VIA LYNK.ID',
    descId:
      'Belajar merancang tampilan awal website & aplikasi modern menggunakan bantuan AI lebih cepat dan terstruktur.',
    descEn:
      'Learn how to craft modern website & web app UI/UX concepts rapidly with structured AI workflows.',
    featuresId: [
      'Cara menyusun wireframe, tata letak, warna, & tipografi dengan AI',
      'Studi kasus langsung membuat tampilan landing page siap tawarkan ke klien',
      'Transaksi & penyimpanan file otomatis aman via Lynk.id',
      'Termasuk E-Sertifikat kelulusan resmi dari ANDM Studio',
    ],
    featuresEn: [
      'Generate structured wireframes, layouts, palettes, and typography with AI',
      'Real-world landing page case study ready for client pitching',
      'Secure automated payment & file delivery via Lynk.id',
      'Includes an official E-Certificate from ANDM Studio',
    ],
  },
  {
    id: 'bundle',
    popular: true,
    titleId: 'Bundling Ebook + Peluang Remote',
    titleEn: 'Complete Bundle + Remote Path',
    price: 'Rp39.000',
    badgeId: 'PALING HEMAT',
    badgeEn: 'BEST VALUE',
    descId:
      'Dapatkan kedua Ebook sekaligus dengan harga sangat terjangkau, lengkap dengan kesempatan seleksi kerjasama kerja remote bersama ANDM Studio.',
    descEn:
      'Get both Ebooks together at an accessible price, plus direct evaluation for remote collaboration with ANDM Studio.',
    featuresId: [
      'Akses penuh Ebook AI Video + Ebook AI UI/UX + Bank Prompt siap pakai',
      'Harga jauh lebih hemat agar tetap terjangkau bagi pelajar & yang kesulitan ekonomi',
      'Mendapatkan E-Sertifikat resmi ANDM Studio',
      'Peluang bergabung kerjasama proyek remote bersama ANDM Studio (seleksi portofolio karya)',
    ],
    featuresEn: [
      'Full access to AI Video + AI UI/UX Ebooks plus curated Prompt Library',
      'Significantly more affordable than 1-on-1 services for learners on a budget',
      'Official ANDM Studio E-Certificate included',
      'Priority pathway for remote project collaboration with ANDM Studio',
    ],
  },
];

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

  const [activeMainTab, setActiveMainTab] = useState<MainServiceTab>('website');
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('umkm');
  const [activeKerjasamaTab, setActiveKerjasamaTab] = useState<KerjasamaSubTab>('medsos');
  const [selectedMedsosPlan, setSelectedMedsosPlan] = useState<MedsosPlanId>('1y');
  const [isLocalhostEnv, setIsLocalhostEnv] = useState(
    () => Boolean(typeof import.meta !== 'undefined' && import.meta.env?.DEV)
  );

  useEffect(() => {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      setIsLocalhostEnv(true);
    }
  }, []);

  const currentCategory =
    SERVICE_CATEGORIES.find((cat) => cat.id === activeCategory) ?? SERVICE_CATEGORIES[0];

  const currentMedsosPlan =
    MEDSOS_PLANS.find((plan) => plan.id === selectedMedsosPlan) ?? MEDSOS_PLANS[2];

  const waNumber = (siteConfig.links.whatsapp || '6285842925273').replace(/\D/g, '');

  const getWhatsAppHref = (text: string) =>
    `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

  const getPackageWhatsAppHref = (pkgName: string) =>
    getWhatsAppHref(`Permisi Kak, saya tertarik dengan paket website ini (${pkgName})`);

  const getMedsosWhatsAppHref = () => {
    const planLabel = isId ? currentMedsosPlan.labelId : currentMedsosPlan.labelEn;
    return getWhatsAppHref(
      `Permisi Kak, saya tertarik dengan kerjasama Konten Medsos paket ${planLabel} (${currentMedsosPlan.price}).`
    );
  };

  const getUiUxWhatsAppHref = () =>
    getWhatsAppHref(
      `Permisi Kak, saya tertarik membuat UI/UX Desain Awal Website (${UIUX_PACKAGE.price}).`
    );

  const getDesainWhatsAppHref = (item: DesainItem) =>
    getWhatsAppHref(
      `Permisi Kak, saya ingin pesan layanan Desain ${item.nameId} (${item.price} ${item.unitId}).`
    );

  const getEbookActionHref = (product: EbookProduct) => {
    const lynkUrl = LYNK_EBOOK_URLS[product.id];
    if (lynkUrl) return lynkUrl;
    return getWhatsAppHref(
      `Permisi Kak, saya tertarik membeli ${product.titleId} (${product.price}) dan ingin info link Lynk.id-nya.`
    );
  };

  const getConsultWhatsAppHref = () =>
    getWhatsAppHref(
      'Permisi Kak, saya ingin konsultasi gratis mengenai layanan ANDM yang sesuai untuk kebutuhan saya.'
    );

  const headerTitleText =
    activeMainTab === 'website'
      ? isId
        ? 'Pilih Paket Website Sesuai\nKebutuhan Bisnis Anda'
        : 'Choose the Website Package\nThat Fits Your Business'
      : activeMainTab === 'kerjasama'
      ? isId
        ? 'Paket Kerjasama Konten,\nUI/UX & Desain Grafis'
        : 'Flexible Collaboration for\nContent, UI/UX & Design'
      : isId
      ? 'Belajar AI Video & UI/UX\ndengan Harga Terjangkau'
      : 'Learn AI Video & UI/UX\nat an Accessible Price';

  const MAIN_TABS: { id: MainServiceTab; labelId: string; labelEn: string }[] = [
    { id: 'website', labelId: 'Website', labelEn: 'Website' },
    { id: 'kerjasama', labelId: 'Kerjasama', labelEn: 'Collaboration' },
    { id: 'ebook', labelId: 'Ebook', labelEn: 'Ebook' },
  ];

  const KERJASAMA_TABS: { id: KerjasamaSubTab; labelId: string; labelEn: string }[] = [
    { id: 'medsos', labelId: 'Medsos', labelEn: 'Social Media' },
    { id: 'uiux', labelId: 'UI/UX', labelEn: 'UI/UX' },
    { id: 'desain', labelId: 'Desain', labelEn: 'Design' },
  ];

  const KERJASAMA_COMING_SOON: Record<
    KerjasamaSubTab,
    { titleId: string; titleEn: string; descId: string; descEn: string; waText: string }
  > = {
    medsos: {
      titleId: 'Kerjasama Konten Medsos — Segera Hadir',
      titleEn: 'Social Media Content Partner — Coming Soon',
      descId:
        'Layanan kerjasama produksi konten video & gambar rutin bagi kamu yang ingin membangun channel meski sedang sibuk kerja, sekolah, atau kuliah saat ini sedang disiapkan.',
      descEn:
        'Recurring video and visual content production partnership for busy professionals and students is currently being finalized.',
      waText:
        'Permisi Kak, tolong kabari saya kalau layanan Kerjasama Medsos sudah resmi dibuka ya!',
    },
    uiux: {
      titleId: 'Kerjasama UI/UX Desain Awal — Segera Hadir',
      titleEn: 'Rapid Website UI/UX Concept — Coming Soon',
      descId:
        'Layanan pembuatan konsep desain awal UI/UX website cepat tanpa proses manual yang lama sedang disiapkan agar bisa segera kamu gunakan.',
      descEn:
        'Rapid initial website UI/UX design concept service is currently being prepared for launch.',
      waText:
        'Permisi Kak, tolong kabari saya kalau layanan Kerjasama UI/UX sudah resmi dibuka ya!',
    },
    desain: {
      titleId: 'Kerjasama Desain Grafis — Segera Hadir',
      titleEn: 'Graphic Design Services — Coming Soon',
      descId:
        'Layanan desain digital untuk Stiker, Poster, Banner, hingga PPT Presentasi saat ini sedang kami matangkan dan akan segera dibuka.',
      descEn:
        'Digital design services covering Stickers, Posters, Banners, and Presentation decks are launching soon.',
      waText:
        'Permisi Kak, tolong kabari saya kalau layanan Kerjasama Desain Grafis sudah resmi dibuka ya!',
    },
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
          <h1 key={activeMainTab} className="services-page-title">
            <SplitText text={headerTitleText} delay={60} step={20} />
          </h1>
        </header>

        {/* Primary 3-Button Pillar Switcher (Website | Kerjasama | Ebook) */}
        <div className="services-main-tabs-wrap">
          <div className="services-main-tabs" role="tablist" aria-label="Main service categories">
            {MAIN_TABS.map((tab) => {
              const isTabActive = tab.id === activeMainTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => setActiveMainTab(tab.id)}
                  className={`services-main-tab-btn${isTabActive ? ' is-active' : ''}`}
                >
                  <span>{isId ? tab.labelId : tab.labelEn}</span>
                  {(tab.id === 'kerjasama' || tab.id === 'ebook') && !isLocalhostEnv && (
                    <span className="services-main-tab-soon">Soon</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== 1. WEBSITE TAB ==================== */}
        {activeMainTab === 'website' && (
          <>
            {/* Segmented 3-Tab Website Category Switcher */}
            <div className="services-tabs-wrap">
              <div className="services-tabs-track" role="tablist" aria-label="Website categories">
                {SERVICE_CATEGORIES.map((category) => {
                  const isTabActive = category.id === activeCategory;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isTabActive}
                      onClick={(e) => {
                        setActiveCategory(category.id);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          block: 'nearest',
                          inline: 'center',
                        });
                      }}
                      className={`services-tab-btn${isTabActive ? ' is-active' : ''}`}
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
          </>
        )}

        {/* ==================== 2. KERJASAMA TAB ==================== */}
        {activeMainTab === 'kerjasama' && (
          <>
            {/* Segmented 3-Tab Kerjasama Sub-Switcher (Medsos | UI/UX | Desain) */}
            <div className="services-tabs-wrap">
              <div className="services-tabs-track" role="tablist" aria-label="Collaboration categories">
                {KERJASAMA_TABS.map((subTab) => {
                  const isTabActive = subTab.id === activeKerjasamaTab;
                  return (
                    <button
                      key={subTab.id}
                      type="button"
                      role="tab"
                      aria-selected={isTabActive}
                      onClick={(e) => {
                        setActiveKerjasamaTab(subTab.id);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          block: 'nearest',
                          inline: 'center',
                        });
                      }}
                      className={`services-tab-btn${isTabActive ? ' is-active' : ''}`}
                    >
                      {isId ? subTab.labelId : subTab.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2A–2C Content: Localhost shows full UI for review; Deploy shows Coming Soon per sub-tab */}
            {!isLocalhostEnv ? (
              <section className="svc-panel" aria-label="Kerjasama Coming Soon">
                <div className="svc-coming-soon-card">
                  <span className="svc-coming-soon-pill">COMING SOON</span>
                  <h2 className="svc-coming-soon-title">
                    {isId
                      ? KERJASAMA_COMING_SOON[activeKerjasamaTab].titleId
                      : KERJASAMA_COMING_SOON[activeKerjasamaTab].titleEn}
                  </h2>
                  <p className="svc-coming-soon-desc">
                    {isId
                      ? KERJASAMA_COMING_SOON[activeKerjasamaTab].descId
                      : KERJASAMA_COMING_SOON[activeKerjasamaTab].descEn}
                  </p>
                  <a
                    href={getWhatsAppHref(KERJASAMA_COMING_SOON[activeKerjasamaTab].waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="services-consult-btn is-primary"
                  >
                    {isId ? 'Kabari Saya Saat Rilis' : 'Notify Me on Launch'}
                  </a>
                </div>
              </section>
            ) : (
              <>
                <div className="svc-ebook-preview-banner">
                  <span className="svc-ebook-preview-dot" aria-hidden="true" />
                  <span>
                    LOCALHOST PREVIEW — Ketiga sub-tab Kerjasama (Medsos, UI/UX, Desain) tampil sebagai &ldquo;Coming Soon&rdquo; saat di-deploy ke Vercel.
                  </span>
                </div>

                {/* 2A. Kerjasama Medsos (Subscription Stack per Gambar 3) */}
                {activeKerjasamaTab === 'medsos' && (
              <section className="svc-panel svc-medsos-panel" aria-label="Kerjasama Medsos">
                <div className="svc-medsos-intro">
                  <span className="svc-panel-badge">
                    {isId ? 'KERJASAMA KONTEN CHANNEL' : 'CHANNEL CONTENT PARTNER'}
                  </span>
                  <h2 className="svc-panel-title">
                    {isId
                      ? 'Bangun Channel Video & Gambar Tanpa Terkendala Waktu'
                      : 'Grow Your Video & Visual Channel Without Time Limits'}
                  </h2>
                  <p className="svc-panel-desc">
                    {isId
                      ? 'Ingin rutin upload konten di channel video atau gambar tapi terhalang kesibukan kerja, sekolah, atau kuliah? Tim ANDM Studio bantu buatkan dan siapkan kontennya agar channel kamu tetap jalan.'
                      : 'Want to grow a video or visual channel consistently despite work, school, or college schedules? ANDM Studio produces upload-ready content so your channel keeps moving.'}
                  </p>
                </div>

                <div className="svc-medsos-grid">
                  {/* Interactive Subscription Options matching Gambar 3 */}
                  <div className="svc-subplan-list" role="radiogroup" aria-label="Durasi Kerjasama Medsos">
                    {MEDSOS_PLANS.map((plan) => {
                      const isSelected = plan.id === selectedMedsosPlan;
                      const badgeText = isId ? plan.badgeId : plan.badgeEn;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedMedsosPlan(plan.id)}
                          className={`svc-subplan-option${isSelected ? ' is-selected' : ''}`}
                        >
                          <span className="svc-subplan-left">
                            <span className="svc-subplan-radio" aria-hidden="true">
                              <span className="svc-subplan-radio-dot" />
                            </span>
                            <span className="svc-subplan-label-group">
                              <strong className="svc-subplan-title">
                                {isId ? plan.labelId : plan.labelEn}
                              </strong>
                              <span className="svc-subplan-sub">
                                {isId ? plan.subId : plan.subEn}
                              </span>
                            </span>
                          </span>

                          <span className="svc-subplan-right">
                            <strong className="svc-subplan-price">{plan.price}</strong>
                            {badgeText && <span className="svc-subplan-save">{badgeText}</span>}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Benefits + Direct CTA Card */}
                  <div className="svc-medsos-summary">
                    <h3 className="svc-summary-heading">
                      {isId ? 'Yang Kamu Dapatkan' : 'What You Get'}
                    </h3>
                    <ul className="service-tier-features">
                      {(isId ? MEDSOS_BENEFITS.id : MEDSOS_BENEFITS.en).map((feat, idx) => (
                        <li key={idx} className="service-tier-feature">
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
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href={getMedsosWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="service-tier-cta is-primary"
                    >
                      {isId
                        ? `Pilih Paket ${currentMedsosPlan.labelId} (${currentMedsosPlan.price})`
                        : `Choose ${currentMedsosPlan.labelEn} Plan (${currentMedsosPlan.price})`}
                    </a>
                  </div>
                </div>
              </section>
            )}

            {/* 2B. Kerjasama UI/UX (Rp49.000 Rapid Initial Website Design) */}
            {activeKerjasamaTab === 'uiux' && (
              <section className="svc-panel svc-uiux-wrap" aria-label="Kerjasama UI/UX">
                <article className="svc-uiux-card">
                  <div className="svc-uiux-top">
                    <div>
                      <span className="svc-panel-badge">
                        {isId ? UIUX_PACKAGE.badgeId : UIUX_PACKAGE.badgeEn}
                      </span>
                      <h2 className="svc-panel-title">
                        {isId ? UIUX_PACKAGE.titleId : UIUX_PACKAGE.titleEn}
                      </h2>
                    </div>
                    <div className="svc-uiux-price-box">
                      <span className="service-tier-start">FIXED PRICE</span>
                      <div className="service-tier-price">{UIUX_PACKAGE.price}</div>
                    </div>
                  </div>

                  <p className="svc-panel-desc">
                    {isId ? UIUX_PACKAGE.descId : UIUX_PACKAGE.descEn}
                  </p>

                  <ul className="service-tier-features svc-uiux-features">
                    {(isId ? UIUX_PACKAGE.benefitsId : UIUX_PACKAGE.benefitsEn).map((feat, idx) => (
                      <li key={idx} className="service-tier-feature">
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
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={getUiUxWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="service-tier-cta is-primary"
                  >
                    {isId ? 'Buat Konsep UI/UX Sekarang (Rp49.000)' : 'Order UI/UX Concept (Rp49.000)'}
                  </a>
                </article>
              </section>
            )}

            {/* 2C. Kerjasama Desain (Poster, Stiker, Banner, PPT Rp5.000 - Rp20.000) */}
            {activeKerjasamaTab === 'desain' && (
              <section className="svc-panel" aria-label="Kerjasama Desain Grafis">
                <p className="svc-desain-notice">
                  {isId
                    ? 'Harga berlaku untuk jasa desain file digital saja (belum termasuk biaya cetak fisik & file mentah PSD/AI). Materi teks/foto disiapkan klien.'
                    : 'Prices cover digital design files only (physical printing & raw PSD/AI source files excluded). Copy & photos provided by client.'}
                </p>

                <div className="svc-desain-grid">
                  {DESAIN_ITEMS.map((item) => (
                    <article key={item.id} className="service-tier-card">
                      <div className="service-tier-head">
                        <h2 className="service-tier-name">
                          {isId ? item.nameId : item.nameEn}
                        </h2>
                        <div className="service-tier-start">START AT</div>
                        <div className="service-tier-price">
                          {item.price}
                          <span className="svc-desain-unit">
                            {isId ? item.unitId : item.unitEn}
                          </span>
                        </div>
                      </div>

                      <p className="svc-desain-desc">
                        {isId ? item.descId : item.descEn}
                      </p>

                      <ul className="service-tier-features">
                        {(isId ? item.featuresId : item.featuresEn).map((feat, fIdx) => (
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
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="service-tier-footer">
                        <a
                          href={getDesainWhatsAppHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="service-tier-cta is-primary"
                        >
                          {isId ? `Pesan ${item.nameId}` : `Order ${item.nameEn}`}
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
              </>
            )}
          </>
        )}

        {/* ==================== 3. EBOOK TAB ==================== */}
        {activeMainTab === 'ebook' && (
          <section className="svc-panel" aria-label="Ebook ANDM">
            {!isLocalhostEnv ? (
              /* Production Deploy: Coming Soon State */
              <div className="svc-coming-soon-card">
                <span className="svc-coming-soon-pill">COMING SOON</span>
                <h2 className="svc-coming-soon-title">
                  {isId
                    ? 'Ebook Belajar AI Video & UI/UX Segera Hadir'
                    : 'AI Video & UI/UX Learning Ebooks Coming Soon'}
                </h2>
                <p className="svc-coming-soon-desc">
                  {isId
                    ? 'Sedang menyiapkan materi panduan lengkap dengan harga ramah pelajar/ekonomi sulit, sistem transaksi & file aman via Lynk.id, lengkap dengan E-Sertifikat serta peluang kerjasama remote bersama ANDM Studio.'
                    : 'Preparing accessible step-by-step guides with secure delivery via Lynk.id, official E-Certificates, and remote collaboration opportunities at ANDM Studio.'}
                </p>
                <a
                  href={getWhatsAppHref(
                    'Permisi Kak, tolong kabari saya kalau Ebook AI Video & UI/UX di Lynk.id sudah rilis ya!'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="services-consult-btn is-primary"
                >
                  {isId ? 'Kabari Saya Saat Rilis' : 'Notify Me on Launch'}
                </a>
              </div>
            ) : (
              /* Localhost Preview UI for User Review */
              <>
                <div className="svc-ebook-preview-banner">
                  <span className="svc-ebook-preview-dot" aria-hidden="true" />
                  <span>
                    LOCALHOST PREVIEW — Halaman ini tampil sebagai &ldquo;Coming Soon&rdquo; saat di-deploy ke Vercel.
                  </span>
                </div>

                {/* Mission, E-Certificate & Remote Collaboration Card */}
                <div className="svc-ebook-mission">
                  <div className="svc-ebook-mission-head">
                    <span className="svc-panel-badge">
                      {isId ? 'AKSESIBLE // VIA LYNK.ID' : 'ACCESSIBLE // VIA LYNK.ID'}
                    </span>
                    <h2 className="svc-panel-title">
                      {isId
                        ? 'Belajar Praktis, Dapat E-Sertifikat & Peluang Kerja Remote'
                        : 'Practical Skills, E-Certificate & Remote Work Pathway'}
                    </h2>
                    <p className="svc-panel-desc">
                      {isId
                        ? 'Dirancang lebih murah daripada biaya kerjasama jasa agar tetap terjangkau bagi yang sedang berjuang secara ekonomi. Semua file & pembayaran dikelola aman lewat Lynk.id.'
                        : 'Priced far below service fees so anyone on a tight budget can learn. All downloads and payments are securely handled via Lynk.id.'}
                    </p>
                  </div>

                  <div className="svc-ebook-pillars">
                    <div className="svc-ebook-pillar">
                      <strong>{isId ? 'Harga Terjangkau' : 'Budget Friendly'}</strong>
                      <span>
                        {isId
                          ? 'Jauh lebih hemat dari jasa kerjasama, membantu yang terkendala biaya.'
                          : 'Significantly cheaper than 1-on-1 services for learners.'}
                      </span>
                    </div>
                    <div className="svc-ebook-pillar">
                      <strong>{isId ? 'Aman via Lynk.id' : 'Secured via Lynk.id'}</strong>
                      <span>
                        {isId
                          ? 'Checkout otomatis, QRIS/ewallet aman, dan akses file langsung.'
                          : 'Verified checkout and safe file storage via Lynk.id.'}
                      </span>
                    </div>
                    <div className="svc-ebook-pillar">
                      <strong>{isId ? 'E-Sertifikat Resmi' : 'Official E-Certificate'}</strong>
                      <span>
                        {isId
                          ? 'Pembeli mendapatkan E-Sertifikat penyelesaian dari ANDM Studio.'
                          : 'Buyers receive an official ANDM Studio E-Certificate.'}
                      </span>
                    </div>
                    <div className="svc-ebook-pillar">
                      <strong>{isId ? 'Kerjasama Remote' : 'Remote Collaboration'}</strong>
                      <span>
                        {isId
                          ? 'Pembuka jalan lapangan kerja remote langsung bersama ANDM Studio.'
                          : 'Pathway to join ANDM Studio remote creative projects.'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3-Column Ebook Product Cards */}
                <div className="services-cards-grid">
                  {EBOOK_PRODUCTS.map((product) => {
                    const hasLynk = Boolean(LYNK_EBOOK_URLS[product.id]);
                    return (
                      <article
                        key={product.id}
                        className={`service-tier-card${product.popular ? ' is-popular' : ''}`}
                      >
                        {product.popular && (
                          <span className="service-tier-badge">
                            {isId ? product.badgeId : product.badgeEn}
                          </span>
                        )}

                        <div className="service-tier-head">
                          <h2 className="service-tier-name">
                            {isId ? product.titleId : product.titleEn}
                          </h2>
                          <div className="service-tier-start">
                            {isId ? product.badgeId : product.badgeEn}
                          </div>
                          <div className="service-tier-price">{product.price}</div>
                        </div>

                        <p className="svc-desain-desc">
                          {isId ? product.descId : product.descEn}
                        </p>

                        <ul className="service-tier-features">
                          {(isId ? product.featuresId : product.featuresEn).map((feat, fIdx) => (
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
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="service-tier-footer">
                          <a
                            href={getEbookActionHref(product)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`service-tier-cta${product.popular ? ' is-primary' : ''}`}
                          >
                            {hasLynk
                              ? isId
                                ? 'Beli via Lynk.id →'
                                : 'Buy via Lynk.id →'
                              : isId
                              ? 'Beli via Lynk.id (Tanya Link) →'
                              : 'Get Lynk.id Link →'}
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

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
