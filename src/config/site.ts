import type { SiteConfig } from '@/types/portfolio';
import { assetUrl } from '@/lib/assets';

const appUrl =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.PUBLIC_APP_URL || import.meta.env?.NEXT_PUBLIC_APP_URL)) ||
  'https://andm-portfolio.example.com';

export const siteConfig: SiteConfig = {
  name: 'Alan Nuril D.M',
  title: 'Alan Nuril D.M | Web Dev & Designer Dreamer',
  description:
    'Minimalist Creative Developer Portfolio of ANDM — blending Typographic Brutalism, Interactive WebGL Shaders, Modern Web Engineering, and Enterprise-grade Security.',
  url: String(appUrl).replace(/\/+$/, ''),
  ogImage: assetUrl('/brand/logoxnama-singkat1.svg'),
  links: {
    github: 'https://github.com/ManusiaPedalaman',
    linkedin: 'https://www.linkedin.com/in/alan-nuril-09b925399',
    pinterest: 'https://pin.it/498HndE4M',
    instagram: 'https://www.instagram.com/sungguh.si_alan?jplx=MXZ2Zm4xNGhwMXlpeA==',
    discord: 'https://discord.com',
    saweria: 'https://saweria.co/ANDM',
    whatsapp: '6285842925273',
    email: '04.alanuril@gmail.com',
  },
};

export const navigationLinks = [
  { label: 'About', href: '#about' },
  { label: 'Works', href: '#projects' },
  { label: 'Quote', href: '#quote' },
  { label: 'Contact', href: '#contact' },
];
