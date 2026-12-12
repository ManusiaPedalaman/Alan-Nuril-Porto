import { assetUrl } from '@/lib/assets';

export type ProjectCategory = 'WEBAPP' | 'WEBSITE' | 'UI/UX' | 'DESIGN';

export interface ProjectItem {
  id: string;
  title: string;
  titleId?: string;
  shortSubtitle: string;
  shortSubtitleId: string;
  description: string;
  descriptionId: string;
  fullStory: string;
  fullStoryId: string;
  categories: ProjectCategory[];
  year: string;
  code: string;
  statusLabel: string;
  statusLabelId: string;
  statusColor: string;
  tags: string[];
  liveUrl: string;
  repoUrl: string;
  imageSrc?: string;
}

export function getLocalizedProject(project: ProjectItem, language: 'en' | 'id') {
  const isId = language === 'id';
  return {
    ...project,
    title: isId && project.titleId ? project.titleId : project.title,
    shortSubtitle: isId ? project.shortSubtitleId : project.shortSubtitle,
    description: isId ? project.descriptionId : project.description,
    fullStory: isId ? project.fullStoryId : project.fullStory,
    statusLabel: isId ? project.statusLabelId : project.statusLabel,
  };
}

export const ALL_PROJECTS: ProjectItem[] = [
  {
    id: 'archevastu-architecture',
    title: 'Archevastu Architecture',
    shortSubtitle: 'Interactive Architecture Portfolio & Showcase',
    shortSubtitleId: 'Portofolio & Ruang Pamer Arsitektur Interaktif',
    description:
      'An exploration of architectural masterpieces wrapped in interactive visuals that synergize physical spatial design with modern web technology.',
    descriptionId:
      'Eksplorasi mahakarya arsitektur dalam balutan visual interaktif yang mensinergikan desain ruang fisik dan teknologi web modern.',
    fullStory:
      'Archevastu serves as an immersive digital showroom blending architectural art with modern interface interactions. Built with Next.js, TypeScript, Tailwind CSS, and fluid animation choreography powered by Framer Motion and Lenis smooth scroll.',
    fullStoryId:
      'Archevastu hadir sebagai ruang pamer digital imersif yang memadukan seni arsitektur dengan interaksi antarmuka modern. Dibangun menggunakan Next.js, TypeScript, Tailwind CSS, serta koreografi animasi halus berbasis Framer Motion dan Lenis smooth scroll.',
    categories: ['WEBSITE', 'UI/UX'],
    year: '2026',
    code: 'PRJ-01',
    statusLabel: 'IN DEVELOPMENT',
    statusLabelId: 'DALAM PENGEMBANGAN',
    statusColor: '#FACC15',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Lenis'],
    liveUrl: 'https://archevastu-architecture.my.id/',
    repoUrl: 'https://github.com/ManusiaPedalaman/Archevastu-Architecture',
    imageSrc: assetUrl('/projects/archevastu.jpg'),
  },
  {
    id: 'databel',
    title: 'DaTabel',
    shortSubtitle: 'AI Photo-to-Excel Table Converter Web App',
    shortSubtitleId: 'Aplikasi Web Konversi Foto Tabel ke Excel Berbasis AI',
    description:
      'Turn photos of printed tables, invoices, or reports into ready-to-use Excel (.xlsx) spreadsheets in seconds using AI.',
    descriptionId:
      'Ubah foto kertas tabel, faktur, atau laporan cetak menjadi file Excel (.xlsx) siap pakai dalam hitungan detik menggunakan AI.',
    fullStory:
      'DaTabel automates data entry by converting photos of printed table documents directly into structured Excel spreadsheets without manual typing, powered by Google Gemini AI, ExcelJS, Next.js, and TypeScript.',
    fullStoryId:
      'DaTabel mengotomatiskan proses entri data dengan mengubah foto dokumen tabel cetak langsung menjadi spreadsheet Excel terstruktur tanpa ketik manual, ditenagai integrasi Google Gemini AI, ExcelJS, Next.js, dan TypeScript.',
    categories: ['WEBAPP', 'UI/UX'],
    year: '2026',
    code: 'PRJ-02',
    statusLabel: 'APPROVED',
    statusLabelId: 'MENYETUJUI',
    statusColor: '#22C55E',
    tags: ['Next.js', 'TypeScript', 'Gemini AI', 'ExcelJS', 'Tailwind CSS'],
    liveUrl: 'https://da-tabel.vercel.app',
    repoUrl: 'https://github.com/ManusiaPedalaman/DaTabel',
    imageSrc: assetUrl('/projects/databel.jpg'),
  },
  {
    id: 'ambalan-smkn2-surabaya',
    title: 'Ambalan SMKN 2 Surabaya',
    shortSubtitle: 'Official Scout Organization Portal of SMKN 2 Surabaya',
    shortSubtitleId: 'Situs Resmi Ambalan Pramuka SMKN 2 Surabaya',
    description:
      'Official digital portal & information platform for Ambalan Gajah Mada - Tribuana Tungga Dewi (16.041 - 16.042) at SMKN 2 Surabaya.',
    descriptionId:
      'Portal resmi & platform informasi digital Ambalan Gajah Mada - Tribuana Tungga Dewi (16.041 - 16.042) SMKN 2 Surabaya.',
    fullStory:
      'The official website and organization management system for the Scout movement of SMKN 2 Surabaya, featuring member authentication, interactive Recharts analytics dashboards, report exports, and an integrated Supabase & Prisma database.',
    fullStoryId:
      'Situs resmi dan sistem manajemen organisasi untuk Ambalan Pramuka SMKN 2 Surabaya, dilengkapi fitur autentikasi anggota, dashboard analitik interaktif Recharts, ekspor laporan, serta database terintegrasi Supabase & Prisma.',
    categories: ['WEBAPP', 'WEBSITE'],
    year: '2026',
    code: 'PRJ-03',
    statusLabel: 'IN DEVELOPMENT',
    statusLabelId: 'DALAM PENGEMBANGAN',
    statusColor: '#FACC15',
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Prisma', 'Framer Motion'],
    liveUrl: 'https://demo-ambalan-smkn-2-surabaya.vercel.app/',
    repoUrl: 'https://github.com/ManusiaPedalaman/Demo_Ambalan_SMKN_2_Surabaya',
    imageSrc: assetUrl('/projects/ambalan.jpg'),
  },
  {
    id: 'bacold-frozen-food',
    title: 'Bacold Frozen Food',
    shortSubtitle: 'E-Commerce Frozen Food Storefront',
    shortSubtitleId: 'Toko Online E-Commerce Makanan Beku',
    description:
      'The first e-commerce website I developed to showcase curated product catalogs and online ordering for Bacold Frozen Food.',
    descriptionId:
      'Website e-commerce pertama yang saya kembangkan untuk menampilkan katalog produk pilihan dan pemesanan Bacold Frozen Food.',
    fullStory:
      'The very first website I built as a foundation in front-end development: a responsive e-commerce storefront for the Bacold Frozen Food brand complete with category catalog pages, interactive product sliders, a shopping cart, and scroll animations.',
    fullStoryId:
      'Website pertama yang saya bangun sebagai fondasi pengembangan front-end: toko online e-commerce responsif untuk brand Bacold Frozen Food lengkap dengan halaman katalog kategori, slider produk interaktif, keranjang belanja, dan animasi gulir.',
    categories: ['WEBSITE', 'UI/UX'],
    year: '2025',
    code: 'PRJ-04',
    statusLabel: 'APPROVED',
    statusLabelId: 'MENYETUJUI',
    statusColor: '#22C55E',
    tags: ['HTML5', 'CSS3', 'SCSS', 'JavaScript'],
    liveUrl: 'https://website-e-commerse-bacold-frozen-fo.vercel.app/index.html',
    repoUrl: 'https://github.com/ManusiaPedalaman/Website_E-commerse-Bacold-Frozen-Food',
  },
];

export const HOME_SELECTED_WORKS: ProjectItem[] = ALL_PROJECTS;

export function getProjectById(id: string): ProjectItem | undefined {
  return ALL_PROJECTS.find((project) => project.id === id);
}
