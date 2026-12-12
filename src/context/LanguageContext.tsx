'use client';

import React, { useEffect, useState } from 'react';

export type Language = 'en' | 'id';

export interface Translations {
  // Nav & Top Bar
  nav_home: string;
  nav_about: string;
  nav_projects: string;
  nav_theme: string;
  nav_your_time: string;

  // Hero / Marquee
  hero_scroll: string;
  hero_scroll_aria: string;
  hero_row1_1: string;
  hero_row1_2: string;
  hero_row1_3: string;
  hero_row1_4: string;
  hero_row2_1: string;
  hero_row2_2: string;
  hero_row2_3: string;
  hero_row2_4: string;

  // About Section (Home)
  about_more_btn: string;

  // Works Section (Home)
  works_watermark: string;
  works_selected: string;
  works_all_projects_btn: string;
  works_find_me: string;
  works_visit_site: string;
  works_github_repo: string;
  works_close: string;
  works_all_projects_modal: string;

  // Quote Section
  quote_watermark: string;
  quote_quote: string;
  quote_author: string;

  // Contact Section & Modal
  contact_watermark: string;
  contact_headline_top: string;
  contact_headline_cta: string;
  contact_cursor_open: string;
  contact_subtitle: string;
  contact_write_btn: string;
  contact_copied: string;
  contact_modal_tag: string;
  contact_modal_title: string;
  contact_name_label: string;
  contact_name_placeholder: string;
  contact_email_label: string;
  contact_email_placeholder: string;
  contact_subject_label: string;
  contact_subject_placeholder: string;
  contact_project_label: string;
  contact_project_placeholder: string;
  contact_security_badge: string;
  contact_send_btn: string;
  contact_sending: string;
  contact_success: string;
  contact_error: string;
  contact_validation_error: string;
  contact_network_error: string;

  // Footer & 3D Lanyard Badge
  footer_rights: string;
  footer_viewer_single: string;
  footer_viewer_plural: string;
  lanyard_cursor_drag: string;
  lanyard_greeting: string;
  lanyard_role: string;
  lanyard_back_tag: string;
  lanyard_back_title: string;
  lanyard_back_desc: string;
  lanyard_prompt: string;

  // Dedicated Projects Page
  projects_page_title: string;
  filter_all: string;
  filter_webapp: string;
  filter_website: string;
  filter_uiux: string;
  filter_design: string;
  project_visit_site: string;
  project_read_more: string;

  // Dedicated About Page
  about_page_hero_heading: string;
  about_page_hero_sub: string;
  about_cv_btn: string;
  about_contact_btn: string;
  about_narrative_lead: string;
  about_narrative_body: string;
  about_exp_title: string;
  about_location: string;
  about_memory_eyebrow: string;
  about_memory_title: string;
  about_cv_modal_title: string;
  about_cv_modal_sub: string;
  about_cv_modal_desc: string;
  about_cv_modal_email_btn: string;
  about_services_title: string;
  about_services_sub: string;
  about_services_btn: string;
  about_saweria_title: string;
  about_saweria_sub: string;
  about_saweria_btn: string;

  // Floating WhatsApp Chat Widget
  wa_prompt_prefix: string;
  wa_prompt_cta: string;
  wa_header_title: string;
  wa_header_sub: string;
  wa_reply_note: string;
  wa_role: string;
  wa_prefill: string;
  wa_aria_open: string;
  wa_aria_close: string;

  // Prayer Times & Full-Screen Adzan Alert
  prayer_subuh: string;
  prayer_terbit: string;
  prayer_dzuhur: string;
  prayer_ashar: string;
  prayer_maghrib: string;
  prayer_isya: string;
  prayer_loading_loc: string;
  prayer_toggle_grid: string;
  prayer_test_btn: string;
  prayer_reenable_btn: string;
  prayer_unit_h: string;
  prayer_unit_m: string;
  prayer_unit_s: string;
  adzan_eyebrow: string;
  adzan_title_prefix: string;
  adzan_desc: string;
  adzan_dua_arabic: string;
  adzan_audio_playing: string;
  adzan_audio_tap: string;
  adzan_audio_missing: string;
  adzan_audio_play: string;
  adzan_audio_mute: string;
  adzan_confirm_btn: string;
  adzan_non_muslim_btn: string;
  adzan_auto_close_hint: string;
  adzan_missing_countdown: string;
  adzan_close_test: string;
}

const DICTIONARY: Record<Language, Translations> = {
  en: {
    nav_home: 'Home',
    nav_about: 'About',
    nav_projects: 'Projects',
    nav_theme: 'Theme',
    nav_your_time: 'Your time',

    hero_scroll: 'Scroll',
    hero_scroll_aria: 'Scroll to About section',
    hero_row1_1: 'DESIGN DREAMER',
    hero_row1_2: 'FRONTEND ARCHITECT',
    hero_row1_3: 'CREATIVE DEVELOPER',
    hero_row1_4: 'VISUAL ENGINEER',
    hero_row2_1: 'BACKEND SURVIVOR',
    hero_row2_2: 'FRONTEND WIZARD',
    hero_row2_3: 'SECURITY CRAFTSMAN',
    hero_row2_4: 'WEBGL EXPLORER',

    about_more_btn: 'MORE ABOUT ME',

    works_watermark: 'MY WORKS',
    works_selected: 'SELECTED',
    works_all_projects_btn: 'MORE PROJECTS',
    works_find_me: 'Find me on',
    works_visit_site: 'Visit Site →',
    works_github_repo: 'GitHub Repo ↗',
    works_close: 'Close',
    works_all_projects_modal: 'All Projects',

    quote_watermark: 'QUOTE',
    quote_quote: "If you don't want to be replaced,\nlearn to take control.",
    quote_author: 'Alan Nuril',

    contact_watermark: 'CONTACT',
    contact_headline_top: "LET'S MAKE SOMETHING GREAT",
    contact_headline_cta: 'CONTACT ME',
    contact_cursor_open: 'OPEN',
    contact_subtitle:
      "Feel free to reach out if you're looking for a creative developer, have a project in mind, or simply want to connect and build something memorable.",
    contact_write_btn: 'Write a Message',
    contact_copied: 'Copied to Clipboard ✓',
    contact_modal_tag: '// SECURE TRANSMISSION',
    contact_modal_title: 'Start a Conversation',
    contact_name_label: 'Name *',
    contact_name_placeholder: 'Your Name',
    contact_email_label: 'Email *',
    contact_email_placeholder: 'you@domain.com',
    contact_subject_label: 'Subject',
    contact_subject_placeholder: 'Creative Web / Full-Stack Collaboration',
    contact_project_label: 'Message *',
    contact_project_placeholder: 'Tell me about your vision, timeline, or idea...',
    contact_security_badge: 'Rate-Limited • XSS Sanitized',
    contact_send_btn: 'Send Secure Message →',
    contact_sending: 'Sending...',
    contact_success: 'Your message has been securely delivered!',
    contact_error: 'Unable to send message right now. Please try again later.',
    contact_validation_error: 'Please review the highlighted fields below.',
    contact_network_error: 'Network error. Please verify your internet connection.',

    footer_rights: 'All rights reserved.',
    footer_viewer_single: 'View',
    footer_viewer_plural: 'Views',
    lanyard_cursor_drag: 'DRAG',
    lanyard_greeting: "Hi, I'm",
    lanyard_role: 'Creative Developer',
    lanyard_back_tag: 'PASS // VERIFIED STUDIO ID',
    lanyard_back_title: 'FULL-STACK & WEBGL',
    lanyard_back_desc:
      'Engineered with Next.js App Router, Custom GLSL Shaders & Defense-in-Depth Security.',
    lanyard_prompt: '[ Drag Badge to Swing • Tap to Flip ]',

    projects_page_title: 'MY PROJECTS',
    filter_all: 'ALL',
    filter_webapp: 'WEBAPP',
    filter_website: 'WEBSITE',
    filter_uiux: 'UI/UX',
    filter_design: 'DESIGN',
    project_visit_site: 'Visit Site',
    project_read_more: 'Read More',

    about_page_hero_heading: "Hi, I'm Alan Nuril D.M.",
    about_page_hero_sub: 'I bring ideas to life with\ncode and design.',
    about_cv_btn: 'Resume / CV',
    about_contact_btn: 'Contact Me',
    about_narrative_lead: "I'm a Web Developer and Designer",
    about_narrative_body:
      'While I primarily develop websites with coding, my role has led me to explore modern frameworks and interactive visual tools to complement my development process. In the past, I also took on freelance graphic design projects, working on social media content, posters, and other creative assets. Lately, I’ve also been diving into WebGL, AI, and security — always looking for new challenges to push my skills further.',
    about_exp_title: 'Experience',
    about_location: 'Jawa Timur, Indonesia',
    about_memory_eyebrow: 'Memories',
    about_memory_title: 'Experience',
    about_cv_modal_title: 'Alan Nuril D.M — Curriculum Vitae',
    about_cv_modal_sub: 'Web Developer & Visual Designer • West Surabaya, East Java, Indonesia',
    about_cv_modal_desc:
      'Focused on modern full-stack web engineering (Next.js, React, TypeScript, Tailwind CSS), interactive WebGL shaders, graphic design, and resilient web security. Reach out directly for a tailored PDF copy or project collaboration.',
    about_cv_modal_email_btn: 'Collaborate →',
    about_services_title: 'Web & Digital Services',
    about_services_sub: 'Custom websites, company profiles & web applications.',
    about_services_btn: 'My Services',
    about_saweria_title: 'Voluntary Support',
    about_saweria_sub: 'Optional voluntary tip to support my personal creative work via Saweria.',
    about_saweria_btn: 'Support / Saweria',

    wa_prompt_prefix: 'Need Help?',
    wa_prompt_cta: 'Chat with us',
    wa_header_title: 'Start a Conversation',
    wa_header_sub: 'Hi! Click below to chat directly with Alan Nuril on WhatsApp.',
    wa_reply_note: 'Typically replies within a few minutes.',
    wa_role: 'Web Developer & Visual Designer',
    wa_prefill:
      'Hello Alan, I visited your ANDM portfolio website and would like to discuss a project or collaboration.',
    wa_aria_open: 'Open WhatsApp chat',
    wa_aria_close: 'Close WhatsApp chat',

    prayer_subuh: 'Fajr',
    prayer_terbit: 'Sunrise',
    prayer_dzuhur: 'Dhuhr',
    prayer_ashar: 'Asr',
    prayer_maghrib: 'Maghrib',
    prayer_isya: 'Isha',
    prayer_loading_loc: 'Detecting location...',
    prayer_toggle_grid: 'Toggle prayer schedule',
    prayer_test_btn: 'Test Adzan',
    prayer_reenable_btn: 'Enable Adzan Alert',
    prayer_unit_h: 'h',
    prayer_unit_m: 'm',
    prayer_unit_s: 's',
    adzan_eyebrow: 'PRAYER TIME REMINDER',
    adzan_title_prefix: "It's Time for",
    adzan_desc:
      'Take a brief pause from your screen and perform your prayer first. May Allah grant you safety, ease & blessings.',
    adzan_dua_arabic: 'الحمد لله جز كم الله خيره',
    adzan_audio_playing: 'Adzan audio playing',
    adzan_audio_tap: 'Tap to play Adzan audio',
    adzan_audio_missing: 'Adzan audio file not uploaded yet',
    adzan_audio_play: 'Play Audio',
    adzan_audio_mute: 'Mute',
    adzan_confirm_btn: "Okay, I'll Pray First",
    adzan_non_muslim_btn: "I'm non-Muslim 🙏",
    adzan_auto_close_hint: 'Closes automatically once the Adzan finishes.',
    adzan_missing_countdown: 'Auto-closing in',
    adzan_close_test: 'Close Test Preview',
  },
  id: {
    nav_home: 'Beranda',
    nav_about: 'Tentang',
    nav_projects: 'Proyek',
    nav_theme: 'Tema',
    nav_your_time: 'Waktu Anda',

    hero_scroll: 'Gulir',
    hero_scroll_aria: 'Gulir ke bagian Tentang',
    hero_row1_1: 'PEMIMPI DESAIN',
    hero_row1_2: 'ARSITEK FRONTEND',
    hero_row1_3: 'PENGEMBANG KREATIF',
    hero_row1_4: 'INSINYUR VISUAL',
    hero_row2_1: 'PEJUANG BACKEND',
    hero_row2_2: 'AHLI FRONTEND',
    hero_row2_3: 'PERAJIN KEAMANAN',
    hero_row2_4: 'PENJELAJAH WEBGL',

    about_more_btn: 'LEBIH BANYAK TENTANG SAYA',

    works_watermark: 'KARYA SAYA',
    works_selected: 'KARYA PILIHAN',
    works_all_projects_btn: 'LEBIH BANYAK PROYEK',
    works_find_me: 'Temukan saya di',
    works_visit_site: 'Kunjungi Situs →',
    works_github_repo: 'Repositori GitHub ↗',
    works_close: 'Tutup',
    works_all_projects_modal: 'Semua Proyek',

    quote_watermark: 'KUTIPAN',
    quote_quote: 'Jika tidak ingin tergantikan,\nbelajarlah mengendalikan.',
    quote_author: 'Alan Nuril',

    contact_watermark: 'KONTAK',
    contact_headline_top: 'MARI BUAT KARYA LUAR BIASA',
    contact_headline_cta: 'HUBUNGI SAYA',
    contact_cursor_open: 'BUKA',
    contact_subtitle:
      'Jangan ragu untuk menghubungi saya jika Anda mencari pengembang kreatif, memiliki ide proyek, atau sekadar ingin terhubung dan membangun sesuatu yang berkesan.',
    contact_write_btn: 'Tulis Pesan',
    contact_copied: 'Disalin ke Papan Klip ✓',
    contact_modal_tag: '// TRANSMISI AMAN',
    contact_modal_title: 'Mulai Percakapan',
    contact_name_label: 'Nama *',
    contact_name_placeholder: 'Nama Anda',
    contact_email_label: 'Email *',
    contact_email_placeholder: 'anda@domain.com',
    contact_subject_label: 'Subjek',
    contact_subject_placeholder: 'Kolaborasi Web Kreatif / Full-Stack',
    contact_project_label: 'Pesan *',
    contact_project_placeholder: 'Ceritakan tentang visi, estimasi waktu, atau ide Anda...',
    contact_security_badge: 'Batas Laju Aktif • Sanitasi XSS',
    contact_send_btn: 'Kirim Pesan Aman →',
    contact_sending: 'Mengirim...',
    contact_success: 'Pesan Anda telah berhasil dikirim dengan aman!',
    contact_error: 'Tidak dapat mengirim pesan saat ini. Silakan coba lagi nanti.',
    contact_validation_error: 'Mohon periksa kembali kolom yang ditandai di bawah.',
    contact_network_error: 'Kesalahan jaringan. Mohon periksa koneksi internet Anda.',

    footer_rights: 'Semua hak dilindungi.',
    footer_viewer_single: 'Pengunjung',
    footer_viewer_plural: 'Pengunjung',
    lanyard_cursor_drag: 'GESER',
    lanyard_greeting: 'Halo, saya',
    lanyard_role: 'Pengembang Kreatif',
    lanyard_back_tag: 'KARTU // ID STUDIO TERVERIFIKASI',
    lanyard_back_title: 'FULL-STACK & WEBGL',
    lanyard_back_desc:
      'Dirancang dengan Next.js App Router, Shader GLSL Kustom & Keamanan Berlapis.',
    lanyard_prompt: '[ Geser Kartu untuk Mengayun • Ketuk untuk Membalik ]',

    projects_page_title: 'PROYEK SAYA',
    filter_all: 'SEMUA',
    filter_webapp: 'APLIKASI WEB',
    filter_website: 'SITUS WEB',
    filter_uiux: 'UI/UX',
    filter_design: 'DESAIN',
    project_visit_site: 'Kunjungi Situs',
    project_read_more: 'Selengkapnya',

    about_page_hero_heading: 'Halo, saya Alan Nuril D.M.',
    about_page_hero_sub: 'Mewujudkan berbagai ide menjadi nyata\nmelalui kode dan desain.',
    about_cv_btn: 'Resume / CV',
    about_contact_btn: 'Hubungi Saya',
    about_narrative_lead: 'Saya seorang Pengembang Web dan Desainer',
    about_narrative_body:
      'Fokus utama saya adalah membangun situs web melalui pemrograman, memadukan framework modern dan eksplorasi visual interaktif untuk melengkapi proses pengembangan. Sebelumnya, saya juga mengerjakan berbagai proyek desain grafis lepas seperti konten media sosial, poster, dan aset kreatif lainnya. Belakangan ini, saya mendalami WebGL, AI, dan keamanan siber — selalu mencari tantangan baru untuk terus mengasah keahlian saya.',
    about_exp_title: 'Pengalaman',
    about_location: 'Jawa Timur, Indonesia',
    about_memory_eyebrow: 'Memori',
    about_memory_title: 'Pengalaman',
    about_cv_modal_title: 'Alan Nuril D.M — Curriculum Vitae',
    about_cv_modal_sub: 'Pengembang Web & Desainer Visual • Surabaya Barat, Jawa Timur, Indonesia',
    about_cv_modal_desc:
      'Berfokus pada rekayasa web modern full-stack (Next.js, React, TypeScript, Tailwind CSS), shader WebGL interaktif, desain grafis, dan keamanan sistem web yang tangguh. Hubungi langsung untuk salinan PDF atau kolaborasi proyek.',
    about_cv_modal_email_btn: 'Kolaborasi →',
    about_services_title: 'Layanan Pembuatan Website',
    about_services_sub: 'Paket pembuatan website bisnis, company profile & web app.',
    about_services_btn: 'Jasa Saya',
    about_saweria_title: 'Dukungan Sukarela',
    about_saweria_sub: 'Dukungan sukarela (opsional) untuk karya kreatif pribadi saya melalui Saweria.',
    about_saweria_btn: 'Dukung / Saweria',

    wa_prompt_prefix: 'Butuh Bantuan?',
    wa_prompt_cta: 'Chat kami',
    wa_header_title: 'Mulai Percakapan',
    wa_header_sub: 'Halo! Klik di bawah untuk langsung chat dengan Alan Nuril di WhatsApp.',
    wa_reply_note: 'Biasanya membalas dalam beberapa menit.',
    wa_role: 'Pengembang Web & Desainer Visual',
    wa_prefill:
      'Halo Alan, saya melihat website portofolio ANDM Anda dan ingin berdiskusi mengenai proyek atau kolaborasi.',
    wa_aria_open: 'Buka chat WhatsApp',
    wa_aria_close: 'Tutup chat WhatsApp',

    prayer_subuh: 'Subuh',
    prayer_terbit: 'Terbit',
    prayer_dzuhur: 'Dzuhur',
    prayer_ashar: 'Ashar',
    prayer_maghrib: 'Maghrib',
    prayer_isya: 'Isya',
    prayer_loading_loc: 'Mendeteksi lokasi...',
    prayer_toggle_grid: 'Buka/tutup jadwal sholat',
    prayer_test_btn: 'Test Adzan',
    prayer_reenable_btn: 'Aktifkan Pengingat Adzan',
    prayer_unit_h: 'j',
    prayer_unit_m: 'm',
    prayer_unit_s: 'd',
    adzan_eyebrow: 'PENGINGAT WAKTU SHOLAT',
    adzan_title_prefix: 'Sudah Masuk Waktu',
    adzan_desc:
      'Yuk tinggalkan sejenak aktivitasmu dan tunaikan sholat terlebih dahulu. Semoga Allah paring selamet, lancar & barokah.',
    adzan_dua_arabic: 'الحمد لله جز كم الله خيره',
    adzan_audio_playing: 'Audio adzan diputar',
    adzan_audio_tap: 'Ketuk untuk memutar audio adzan',
    adzan_audio_missing: 'File audio adzan belum ditambahkan',
    adzan_audio_play: 'Putar Adzan',
    adzan_audio_mute: 'Bisukan',
    adzan_confirm_btn: 'Oke, Saya Sholat Dulu',
    adzan_non_muslim_btn: 'Saya non muslim bg 🙏',
    adzan_auto_close_hint: 'Tertutup otomatis setelah adzan selesai.',
    adzan_missing_countdown: 'Menutup otomatis dalam',
    adzan_close_test: 'Tutup Preview',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

// Shared reactive store so independent Astro React islands stay 100% synced
// when the user toggles EN / ID from the persistent Navbar.
let currentGlobalLanguage: Language = 'en';
const languageListeners = new Set<() => void>();

function readSavedLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem('andm_language');
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // storage unavailable
  }
  return currentGlobalLanguage;
}

function setGlobalLanguage(lang: Language) {
  currentGlobalLanguage = lang;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem('andm_language', lang);
    } catch {
      // storage unavailable
    }
    window.dispatchEvent(new CustomEvent('andm-lang-change', { detail: { language: lang } }));
  }
  languageListeners.forEach((listener) => listener());
}

function useSharedLanguage(): LanguageContextType {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const syncFromStore = () => {
      const next = readSavedLanguage();
      currentGlobalLanguage = next;
      setLanguageState(next);
      document.documentElement.lang = next;
    };

    syncFromStore();

    const onCustomEvent = (e: Event) => {
      const detailLang = (e as CustomEvent<{ language?: Language }>).detail?.language;
      if (detailLang === 'en' || detailLang === 'id') {
        currentGlobalLanguage = detailLang;
        setLanguageState(detailLang);
      } else {
        syncFromStore();
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'andm_language') {
        syncFromStore();
      }
    };

    languageListeners.add(syncFromStore);
    window.addEventListener('andm-lang-change', onCustomEvent);
    window.addEventListener('storage', onStorage);
    document.addEventListener('astro:page-load', syncFromStore);

    return () => {
      languageListeners.delete(syncFromStore);
      window.removeEventListener('andm-lang-change', onCustomEvent);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('astro:page-load', syncFromStore);
    };
  }, []);

  const t = (key: keyof Translations): string => {
    return DICTIONARY[language]?.[key] || DICTIONARY.en[key] || '';
  };

  return { language, setLanguage: setGlobalLanguage, t };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useLanguage(): LanguageContextType {
  return useSharedLanguage();
}
