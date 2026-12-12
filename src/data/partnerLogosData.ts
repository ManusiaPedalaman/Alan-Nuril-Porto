import { assetUrl } from '@/lib/assets';

export interface PartnerLogoItem {
  id: string;
  alt: string;
  darkDefault: string;
  darkHover: string;
  lightDefault: string;
  lightHover: string;
}

const logoPath = (fileName: string) => assetUrl(`/brand/logo/${encodeURI(fileName)}`);

export const PARTNER_LOGO_ITEMS: PartnerLogoItem[] = [
  {
    id: 'jatim-emblem',
    alt: 'Logo Jawa Timur',
    darkDefault: logoPath('Logo-2.svg'),
    darkHover: logoPath('Logo.svg'),
    lightDefault: logoPath('Logo-3.svg'),
    lightHover: logoPath('Logo-1.svg'),
  },
  {
    id: 'komdigi',
    alt: 'Logo Komdigi',
    darkDefault: `${logoPath('Komdigi1 1.svg')}?v=2`,
    darkHover: logoPath('Komdigi 2.svg'),
    lightDefault: logoPath('Komdigi3 1.svg'),
    lightHover: logoPath('Komdigi2 1.svg'),
  },
  {
    id: 'frame-a',
    alt: 'Partner Logo 1',
    darkDefault: logoPath('Frame 1171275902.svg'),
    darkHover: logoPath('Frame 40.svg'),
    lightDefault: logoPath('Frame 1171275915.svg'),
    lightHover: logoPath('Frame 1171275914.svg'),
  },
  {
    id: 'frame-c',
    alt: 'Partner Logo 2',
    darkDefault: logoPath('Frame 1171275908.svg'),
    darkHover: logoPath('Frame 1171275907.svg'),
    lightDefault: logoPath('Frame 1171275912.svg'),
    lightHover: logoPath('Frame 1171275911.svg'),
  },
  {
    id: 'qiblat',
    alt: 'Logo Qiblat',
    darkDefault: logoPath('Qiblat1 1.svg'),
    darkHover: logoPath('Qiblat 2.svg'),
    lightDefault: logoPath('Qiblat3 1.svg'),
    lightHover: logoPath('Qiblat2 1.svg'),
  },
  {
    id: 'emblem-3',
    alt: 'Partner Logo 3',
    darkDefault: `${logoPath('Logo-10.svg')}?v=2`,
    darkHover: `${logoPath('Logo-8.svg')}?v=2`,
    lightDefault: `${logoPath('Logo-11.svg')}?v=2`,
    lightHover: `${logoPath('Logo-9.svg')}?v=2`,
  },
  {
    id: 'mi',
    alt: 'Logo MI',
    darkDefault: logoPath('MI1 1.svg'),
    darkHover: logoPath('MI 3.svg'),
    lightDefault: logoPath('MI3 1.svg'),
    lightHover: logoPath('MI2 1.svg'),
  },
  {
    id: 'emblem-5',
    alt: 'Partner Logo 4',
    darkDefault: `${logoPath('Logo-16.svg')}?v=2`,
    darkHover: `${logoPath('Logo-18.svg')}?v=2`,
    lightDefault: logoPath('Logo-17.svg'),
    lightHover: logoPath('Logo-19.svg'),
  },
  {
    id: 'jh',
    alt: 'Logo JH',
    darkDefault: logoPath('JH1 1.svg'),
    darkHover: `${logoPath('JH 3.svg')}?v=2`,
    lightDefault: logoPath('JH3 1.svg'),
    lightHover: logoPath('JH2 1.svg'),
  },
  {
    id: 'emblem-2',
    alt: 'Partner Logo 5',
    darkDefault: logoPath('Logo-4.svg'),
    darkHover: logoPath('Logo-6.svg'),
    lightDefault: logoPath('Logo-5.svg'),
    lightHover: logoPath('Logo-7.svg'),
  },
  {
    id: 'gs',
    alt: 'Logo GS',
    darkDefault: `${logoPath('GS1 1.svg')}?v=2`,
    darkHover: logoPath('GS 2.svg'),
    lightDefault: logoPath('GS3 1.svg'),
    lightHover: logoPath('GS2 1.svg'),
  },
  {
    id: 'icjh',
    alt: 'Logo ICJH',
    darkDefault: logoPath('ICJH1 1.svg'),
    darkHover: logoPath('ICJH 2.svg'),
    lightDefault: logoPath('ICJH3 1.svg'),
    lightHover: logoPath('ICJH2 1.svg'),
  },
  {
    id: 'frame-b',
    alt: 'Partner Logo 6',
    darkDefault: logoPath('Frame 1171275904.svg'),
    darkHover: logoPath('Frame 1171275905.svg'),
    lightDefault: logoPath('Frame 1171275916.svg'),
    lightHover: logoPath('Frame 1171275917.svg'),
  },
  {
    id: 'dyfa',
    alt: 'Logo Dyfa',
    darkDefault: logoPath('dyfa 3.svg'),
    darkHover: logoPath('logo depan 2 (2) 1.svg'),
    lightDefault: logoPath('dyfa2-3 1.svg'),
    lightHover: logoPath('dyfa2-3 2.svg'),
  },
  {
    id: 'frame-d',
    alt: 'Partner Logo 7',
    darkDefault: logoPath('Frame 1171275909.svg'),
    darkHover: logoPath('Frame 1171275906.svg'),
    lightDefault: logoPath('Frame 1171275913.svg'),
    lightHover: logoPath('Frame 1171275910.svg'),
  },
  {
    id: 'emblem-4',
    alt: 'Partner Logo 8',
    darkDefault: logoPath('Logo-14.svg'),
    darkHover: logoPath('Logo-12.svg'),
    lightDefault: logoPath('Logo-15.svg'),
    lightHover: logoPath('Logo-13.svg'),
  },
];
