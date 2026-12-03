'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrandMark } from '@/components/ui/BrandMark';
import { siteConfig } from '@/config/site';

type DocLang = 'id' | 'en';

type ClauseId =
  | 'dp_50'
  | 'handover_100'
  | 'scope_revision'
  | 'material_ghosting'
  | 'portfolio_ip'
  | 'binding_digital';

interface AgreementClauseSection {
  num: string;
  titleId: string;
  titleEn: string;
  bodyId: string[];
  bodyEn: string[];
}

interface ApprovalCheckboxItem {
  id: ClauseId;
  labelId: string;
  labelEn: string;
}

interface ConfirmedAgreement {
  docId: string;
  agreedAtIso: string;
  agreedAtWib: string;
  docHash: string;
  persisted: 'redis' | 'local-fallback';
  signatureDataUrl: string;
}

function formatLocalAndUtcTimestamp(isoString: string, isId: boolean): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  try {
    const localFormatted = new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
      hour12: false,
    }).format(date);
    const utcHH = String(date.getUTCHours()).padStart(2, '0');
    const utcMM = String(date.getUTCMinutes()).padStart(2, '0');
    return `${localFormatted} (${utcHH}:${utcMM} UTC)`;
  } catch {
    return isoString;
  }
}

const PACKAGE_OPTIONS = [
  { value: 'Launch (Rp 3.000.000)', labelId: 'Launch — Mulai Rp 3.000.000', labelEn: 'Launch — From Rp 3.000.000 ($190)' },
  { value: 'Growth (Rp 5.000.000)', labelId: 'Growth — Mulai Rp 5.000.000', labelEn: 'Growth — From Rp 5.000.000 ($315)' },
  { value: 'Business (Rp 8.000.000)', labelId: 'Business — Mulai Rp 8.000.000', labelEn: 'Business — From Rp 8.000.000 ($500)' },
  { value: 'Premium (Rp 10.000.000)', labelId: 'Premium — Mulai Rp 10.000.000', labelEn: 'Premium — From Rp 10.000.000 ($625)' },
  { value: 'Advanced (Rp 18.000.000)', labelId: 'Advanced — Mulai Rp 18.000.000', labelEn: 'Advanced — From Rp 18.000.000 ($1,125)' },
  { value: 'Signature (Rp 25.000.000)', labelId: 'Signature — Mulai Rp 25.000.000', labelEn: 'Signature — From Rp 25.000.000 ($1,560)' },
  { value: 'MVP Web App (Rp 15.000.000)', labelId: 'MVP Web App — Mulai Rp 15.000.000', labelEn: 'MVP Web App — From Rp 15.000.000 ($940)' },
  { value: 'Scale Web App (Rp 25.000.000)', labelId: 'Scale Web App — Mulai Rp 25.000.000', labelEn: 'Scale Web App — From Rp 25.000.000 ($1,560)' },
  { value: 'Enterprise (Custom Pricing)', labelId: 'Enterprise — Custom Pricing', labelEn: 'Enterprise — Custom Pricing' },
  { value: 'Custom Project', labelId: 'Custom Project (Sesuai Kesepakatan Chat)', labelEn: 'Custom Project (Per Written Quote)' },
];

const LEGAL_CLAUSES: AgreementClauseSection[] = [
  {
    num: '01',
    titleId: 'Pasal 1 — Ruang Lingkup Pekerjaan (Scope of Work)',
    titleEn: 'Article 1 — Scope of Work',
    bodyId: [
      'Pihak Pertama (ANDM Studio) berkewajiban merancang, membangun, dan menguji website atau aplikasi web sesuai paket serta rincian fitur yang telah disepakati secara tertulis (melalui WhatsApp/proposal) bersama Pihak Kedua (Klien).',
      'Segala permintaan fitur baru, penambahan halaman, integrasi API pihak ketiga di luar kesepakatan awal, atau perombakan konsep desain setelah tahap produksi dimulai dianggap sebagai pekerjaan tambahan (Change Request) dengan penyesuaian biaya dan estimasi waktu tersendiri.',
    ],
    bodyEn: [
      'First Party (ANDM Studio) agrees to design, develop, and test the website or web application strictly according to the selected package and written scope agreed with Second Party (Client).',
      'Any new feature requests, extra pages, third-party API integrations outside the initial scope, or complete design overhauls requested after production begins constitute a Change Request subject to separate quotation and timeline adjustment.',
    ],
  },
  {
    num: '02',
    titleId: 'Pasal 2 — Skema Pembayaran & Uang Muka (DP 50%)',
    titleEn: 'Article 2 — Payment Schedule & 50% Upfront Deposit',
    bodyId: [
      'Pembayaran awal (Down Payment / DP) sebesar 50% dari total nilai proyek wajib dilunasi oleh Pihak Kedua sebelum Pihak Pertama memulai pengerjaan desain maupun penulisan kode. Proyek masuk antrean produksi terhitung sejak dana DP diterima.',
      'Uang muka (DP 50%) bersifat Non-Refundable (tidak dapat dikembalikan) apabila Pihak Kedua membatalkan proyek secara sepihak setelah pengerjaan dimulai, sebagai kompensasi atas alokasi waktu, riset, dan sumber daya Pihak Pertama.',
      'Sisa pembayaran sebesar 50% (pelunasan) wajib diselesaikan setelah hasil akhir ditinjau melalui preview/staging dan disetujui siap tayang (go-live).',
    ],
    bodyEn: [
      'An upfront Down Payment (DP) of 50% of the total project fee must be paid by the Client before design or development begins. Production officially starts once deposit payment is verified.',
      'The 50% upfront deposit is strictly Non-Refundable if the Client unilaterally cancels the project once work has commenced, compensating the Developer for reserved schedule, research, and engineering time.',
      'The remaining 50% balance is due upon completion and Client review on the preview/staging environment prior to final deployment.',
    ],
  },
  {
    num: '03',
    titleId: 'Pasal 3 — Kuota Revisi & Persetujuan Tahap',
    titleEn: 'Article 3 — Revision Quota & Stage Sign-Off',
    bodyId: [
      'Revisi meliputi penyempurnaan minor pada tata letak, teks, warna, atau detail visual sesuai kuota pada paket yang dipilih, dan tidak mencakup pergantian tema/konsep total setelah desain disetujui.',
      'Setiap tahap yang telah mendapat persetujuan (ACC) dari Pihak Kedua dianggap final agar proses integrasi dan pemrograman berjalan tepat waktu.',
    ],
    bodyEn: [
      'Included revisions cover minor adjustments to layout, copy, colors, or visual polish within the chosen package quota, and exclude full concept pivots after layout sign-off.',
      'Once a milestone or layout is approved by the Client, it is considered locked so engineering can proceed on schedule.',
    ],
  },
  {
    num: '04',
    titleId: 'Pasal 4 — Penyediaan Materi & Klausul Anti-Ghosting (14 Hari Kerja)',
    titleEn: 'Article 4 — Client Materials & 14-Business-Day Inactivity Clause',
    bodyId: [
      'Pihak Kedua bertanggung jawab menyerahkan materi proyek (logo, teks, foto/video produk, akun terkait) tepat waktu. Keterlambatan pengiriman materi dari jadwal yang disepakati otomatis menggeser tenggat penyelesaian proyek.',
      'Apabila Pihak Kedua tidak memberikan respons, umpan balik, atau materi lanjutan selama lebih dari 14 (empat belas) hari kerja berturut-turut tanpa pemberitahuan tertulis, Pihak Pertama berhak menghentikan sementara pengerjaan atau menyatakan proyek selesai pada progres terakhir tanpa kewajiban pengembalian DP. Pelanjutan kembali dapat dikenakan biaya aktivasi ulang sesuai kondisi proyek.',
    ],
    bodyEn: [
      'The Client is responsible for supplying project assets (brand logo, copy, photos/media, required credentials) on time. Delays in asset delivery shift the completion deadline accordingly.',
      'If the Client becomes unresponsive for more than 14 (fourteen) consecutive business days without written notice, the Developer reserves the right to pause or close the engagement at its latest completed milestone without deposit refund.',
    ],
  },
  {
    num: '05',
    titleId: 'Pasal 5 — Link Preview Remote & Serah Terima Penuh Setelah Lunas 100%',
    titleEn: 'Article 5 — Remote Preview Link & Full Handover Upon 100% Payment',
    bodyId: [
      'Selama masa pengembangan dan peninjauan, progres proyek dibagikan melalui tautan pratinjau sementara (link preview online dari akun/server Developer sendiri) agar Klien dapat mengecek hasil secara jarak jauh (remote) sebelum dipindahkan ke domain atau hosting milik Klien.',
      'Penyerahan penuh source code, pemindahan ke domain/hosting produksi milik Pihak Kedua, dan penyerahan akses administrator penuh baru dilakukan setelah Pihak Pertama menerima pelunasan pembayaran 100%.',
    ],
    bodyEn: [
      'During active development and review, work-in-progress is shared remotely via a temporary online preview link hosted on the Developer’s own account prior to transfer to the Client’s domain or hosting.',
      'Full source code delivery, production domain/hosting deployment, and full administrator credentials are transferred only after 100% of the agreed project fee has been paid.',
    ],
  },
  {
    num: '06',
    titleId: 'Pasal 6 — Garansi Maintenance Pasca-Peluncuran',
    titleEn: 'Article 6 — Post-Launch Maintenance Warranty',
    bodyId: [
      'Pihak Pertama memberikan garansi perbaikan bug teknis sesuai durasi pada paket yang dipilih (14 hari hingga 6 bulan setelah tanggal serah terima/go-live).',
      'Garansi gugur atau dikecualikan apabila kerusakan disebabkan oleh modifikasi kode oleh pihak lain di luar ANDM Studio, kesalahan penggunaan panel admin oleh Klien, atau gangguan layanan hosting/domain/API pihak ketiga.',
    ],
    bodyEn: [
      'The Developer provides a technical bug-fix warranty matching the selected package duration (14 days up to 6 months from final handover/launch date).',
      'The warranty excludes issues caused by third-party code modifications outside ANDM Studio, Client misconfiguration in admin panels, or external hosting/domain/API outages.',
    ],
  },
  {
    num: '07',
    titleId: 'Pasal 7 — Kerahasiaan Data & Hak Portofolio',
    titleEn: 'Article 7 — Confidentiality & Portfolio Display Rights',
    bodyId: [
      'Kedua belah pihak menjaga kerahasiaan kredensial server, kunci API, dan data bisnis sensitif yang dibagikan selama kerja sama.',
      'Pihak Pertama berhak menampilkan visual proyek, cuplikan antarmuka, dan studi kasus hasil karya di portofolio ANDM Studio (termasuk situs web dan media sosial profesional), kecuali disepakati perjanjian kerahasiaan (NDA) tertulis terpisah sebelum proyek dimulai.',
    ],
    bodyEn: [
      'Both parties agree to keep server credentials, API keys, and sensitive commercial materials confidential throughout the engagement.',
      'The Developer retains the right to showcase project visuals and non-sensitive case studies in the ANDM Studio portfolio, unless a separate written NDA is executed prior to project kickoff.',
    ],
  },
];

const APPROVAL_CHECKBOXES: ApprovalCheckboxItem[] = [
  {
    id: 'dp_50',
    labelId:
      'Saya menyetujui pembayaran awal (DP) sebesar 50% sebelum pengerjaan dimulai, dan memahami bahwa DP bersifat Non-Refundable apabila proyek dibatalkan sepihak oleh Klien.',
    labelEn:
      'I agree to pay the 50% upfront Deposit (DP) before work begins, and acknowledge that the deposit is Non-Refundable if the project is unilaterally cancelled by the Client.',
  },
  {
    id: 'handover_100',
    labelId:
      'Saya menyetujui bahwa source code, akses administrator penuh, pemindahan domain/hosting produksi, dan go-live hanya diserahkan setelah pelunasan 100% diterima.',
    labelEn:
      'I agree that full source code, administrator credentials, production domain/hosting transfer, and final go-live occur only after 100% payment is received.',
  },
  {
    id: 'scope_revision',
    labelId:
      'Saya memahami ruang lingkup pekerjaan dan kuota revisi sesuai paket; permintaan fitur baru atau ubah konsep di luar kesepakatan awal dihitung sebagai biaya & jadwal tambahan.',
    labelEn:
      'I understand the initial scope and revision quota; any extra features or full concept changes outside the initial brief require separate quotation and schedule.',
  },
  {
    id: 'material_ghosting',
    labelId:
      'Saya bersedia mengirimkan materi proyek tepat waktu dan menyetujui ketentuan jeda/penutupan progres apabila tanpa respons selama lebih dari 14 hari kerja.',
    labelEn:
      'I commit to providing required materials on time and accept the 14-business-day inactivity pause/closure terms.',
  },
  {
    id: 'portfolio_ip',
    labelId:
      'Saya menyetujui hak tampil karya pada portofolio resmi ANDM Studio (kecuali terdapat NDA tertulis terpisah) serta menjaga kerahasiaan kredensial bersama.',
    labelEn:
      'I grant ANDM Studio the right to display completed work in its portfolio (unless covered by a separate written NDA) and agree to mutual credential confidentiality.',
  },
  {
    id: 'binding_digital',
    labelId:
      'Saya menyatakan seluruh data identitas yang saya isi adalah benar, sah, dan persetujuan digital beserta tanda tangan ini mengikat kedua belah pihak.',
    labelEn:
      'I confirm all submitted identity details are accurate and that this digital sign-off and signature are binding upon both parties.',
  },
];

export function ClientAgreementPageView() {
  const [docLang, setDocLang] = useState<DocLang>('id');
  const isId = docLang === 'id';

  const [todayLabel, setTodayLabel] = useState('');
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [packageName, setPackageName] = useState(PACKAGE_OPTIONS[0].value);
  const [projectNotes, setProjectNotes] = useState('');
  const [honeypotWebsite, setHoneypotWebsite] = useState('');

  const [checkedMap, setCheckedMap] = useState<Record<ClauseId, boolean>>({
    dp_50: false,
    handover_100: false,
    scope_revision: false,
    material_ghosting: false,
    portfolio_ip: false,
    binding_digital: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasSignature, setHasSignature] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedAgreement | null>(null);

  useEffect(() => {
    try {
      const formatted = new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZoneName: 'short',
      }).format(new Date());
      setTodayLabel(formatted);
    } catch {
      setTodayLabel(new Date().toISOString().slice(0, 10));
    }
  }, [isId]);

  const initSignatureCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    initSignatureCanvas();
  }, [initSignatureCanvas]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (confirmed || submitting) return;
    const canvas = canvasRef.current;
    const pt = getCanvasPoint(e);
    if (!canvas || !pt) return;

    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.3, 0, Math.PI * 2);
    ctx.fill();

    isDrawingRef.current = true;
    lastPointRef.current = pt;
    setHasSignature(true);
    if (errorMessage) setErrorMessage('');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || confirmed || submitting) return;
    const canvas = canvasRef.current;
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current;
    if (!canvas || !pt || !prev) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const handleClearSignature = () => {
    if (confirmed || submitting) return;
    initSignatureCanvas();
    setHasSignature(false);
  };

  const toggleClause = (id: ClauseId) => {
    if (confirmed || submitting) return;
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
    if (errorMessage) setErrorMessage('');
  };

  const checkedCount = Object.values(checkedMap).filter(Boolean).length;
  const allClausesChecked = checkedCount === APPROVAL_CHECKBOXES.length;

  const isNameValid =
    clientName.trim().length >= 2 &&
    (clientName.match(/\p{L}/gu) || []).length >= 2 &&
    /^[\p{L}\s.,'-]{2,100}$/u.test(clientName.trim());
  const isWhatsappValid = /^\d{9,15}$/.test(whatsapp);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const isPackageValid = packageName.trim().length >= 2;
  const isSignatureValid = hasSignature;
  const isClausesValid = allClausesChecked;

  const showNameError = clientName.trim().length > 0 && !isNameValid;
  const showWhatsappError = whatsapp.length > 0 && !isWhatsappValid;
  const showEmailError = email.trim().length > 0 && !isEmailValid;

  const missingItems: string[] = [];
  if (!isNameValid) missingItems.push(isId ? 'Nama Lengkap' : 'Full Name');
  if (!isWhatsappValid) missingItems.push(isId ? 'Nomor WhatsApp' : 'WhatsApp Number');
  if (!isEmailValid) missingItems.push(isId ? 'Alamat Email' : 'Email Address');
  if (!isPackageValid) missingItems.push(isId ? 'Paket / Proyek' : 'Package / Project');
  if (!isSignatureValid) missingItems.push(isId ? 'Tanda Tangan Digital' : 'Digital Signature');
  if (!isClausesValid) {
    missingItems.push(
      isId
        ? `6 Centang Persetujuan (${checkedCount}/${APPROVAL_CHECKBOXES.length})`
        : `All 6 Checkboxes (${checkedCount}/${APPROVAL_CHECKBOXES.length})`
    );
  }
  const isFormComplete = missingItems.length === 0;
  const confirmedTimestamp = confirmed
    ? formatLocalAndUtcTimestamp(confirmed.agreedAtIso, isId)
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmed || submitting) return;

    const trimmedName = clientName.trim();
    const trimmedWa = whatsapp.trim();
    const trimmedEmail = email.trim();

    if (!isNameValid) {
      setErrorMessage(
        isId
          ? 'Nama Lengkap hanya boleh huruf dan tanda baca nama yang wajar (min. 2 huruf).'
          : 'Full Name must contain valid letters only (min. 2 letters).'
      );
      return;
    }

    if (!isWhatsappValid) {
      setErrorMessage(
        isId
          ? 'Nomor WhatsApp harus berupa angka 9–15 digit.'
          : 'WhatsApp number must be 9–15 digits.'
      );
      return;
    }

    if (!isEmailValid) {
      setErrorMessage(
        isId ? 'Mohon isi alamat Email yang valid.' : 'Please enter a valid Email address.'
      );
      return;
    }

    if (!hasSignature || !canvasRef.current) {
      setErrorMessage(
        isId
          ? 'Mohon bubuhkan tanda tangan digital pada kotak yang tersedia.'
          : 'Please draw your digital signature inside the signature box.'
      );
      return;
    }

    if (!allClausesChecked) {
      setErrorMessage(
        isId
          ? `Silakan baca dan centang seluruh 6 poin persetujuan (${checkedCount}/6 tercentang).`
          : `Please read and check all 6 approval clauses (${checkedCount}/6 checked).`
      );
      return;
    }

    const signatureDataUrl = canvasRef.current.toDataURL('image/png');
    const agreedClauses = APPROVAL_CHECKBOXES.filter((c) => checkedMap[c.id]).map((c) => c.id);

    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/agreements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: docLang,
          clientName: trimmedName,
          companyName: companyName.trim(),
          whatsapp: trimmedWa,
          email: trimmedEmail,
          packageName,
          projectNotes: projectNotes.trim(),
          agreedClauses,
          signatureDataUrl,
          website: honeypotWebsite,
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        docId?: string;
        agreedAtIso?: string;
        agreedAtWib?: string;
        docHash?: string;
        persisted?: 'redis' | 'local-fallback';
      };

      if (!res.ok || !data.success || !data.docId) {
        setErrorMessage(
          data.error ||
            (isId
              ? 'Terjadi kesalahan saat menyimpan persetujuan.'
              : 'An error occurred while saving the agreement.')
        );
        return;
      }

      setConfirmed({
        docId: data.docId,
        agreedAtIso: data.agreedAtIso || new Date().toISOString(),
        agreedAtWib: data.agreedAtWib || todayLabel,
        docHash: data.docHash || '',
        persisted: data.persisted === 'redis' ? 'redis' : 'local-fallback',
        signatureDataUrl,
      });
    } catch {
      setErrorMessage(
        isId
          ? 'Gagal terhubung ke server. Periksa koneksi internet Anda dan coba lagi.'
          : 'Network error while connecting to the server. Please retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppConfirmationHref = () => {
    if (!confirmed) return '#';
    const waTarget = (siteConfig.links.whatsapp || '6285842925273').replace(/\D/g, '');
    const companyText = companyName.trim() || 'Personal';
    const signedTimeText = formatLocalAndUtcTimestamp(confirmed.agreedAtIso, isId);
    const lines = isId
      ? [
          'Halo ANDM Studio, saya telah membaca & MENYETUJUI Dokumen Perjanjian Kerja Sama:',
          '',
          `• Kode Dokumen: ${confirmed.docId}`,
          `• Nama Klien: ${clientName.trim()}`,
          `• Usaha/Instansi: ${companyText}`,
          `• Paket/Proyek: ${packageName}`,
          `• No. WA Klien: ${whatsapp.trim()}`,
          `• Email Klien: ${email.trim()}`,
          `• Waktu Sah: ${signedTimeText}`,
          '',
          'Saya menyetujui seluruh 6 poin persetujuan termasuk pembayaran DP 50% (Non-Refundable) sebelum pengerjaan dimulai dan pelunasan 50% sebelum serah terima penuh.',
          'Saya siap melakukan pembayaran DP 50%. Mohon info nomor rekening/QRIS tujuannya ya.',
        ]
      : [
          'Hello ANDM Studio, I have reviewed and AGREED to the Client Service Agreement:',
          '',
          `• Document ID: ${confirmed.docId}`,
          `• Client Name: ${clientName.trim()}`,
          `• Company/Brand: ${companyText}`,
          `• Package/Project: ${packageName}`,
          `• Client WhatsApp: ${whatsapp.trim()}`,
          `• Client Email: ${email.trim()}`,
          `• Signed At: ${signedTimeText}`,
          '',
          'I agree to all 6 clauses including the 50% Non-Refundable upfront deposit prior to development and remaining 50% prior to full handover.',
        ];
    return `https://wa.me/${waTarget}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <main id="main-content" className="agr-page-main">
      <div className="agr-container">
        {/* Top Utility & Document Header */}
        <div className="agr-topbar agr-no-print">
          <div className="agr-topbar-brand">
            <BrandMark
              variant="horizontal"
              tone="accent"
              glitch={false}
              height={20}
              ariaLabel="ANDM Studio"
            />
            <span className="agr-confidential-pill">
              {isId ? 'DOKUMEN PRIVAT // KHUSUS KLIEN' : 'PRIVATE DOCUMENT // CLIENT ONLY'}
            </span>
          </div>

          <div className="agr-lang-switch" role="group" aria-label="Document language">
            <button
              type="button"
              className={`agr-lang-btn${docLang === 'id' ? ' is-active' : ''}`}
              onClick={() => setDocLang('id')}
              disabled={Boolean(confirmed)}
            >
              ID
            </button>
            <button
              type="button"
              className={`agr-lang-btn${docLang === 'en' ? ' is-active' : ''}`}
              onClick={() => setDocLang('en')}
              disabled={Boolean(confirmed)}
            >
              EN
            </button>
          </div>
        </div>

        {/* Official Printable Document Card */}
        <article className="agr-document-card">
          <header className="agr-doc-header">
            <div className="agr-doc-header-top">
              <div className="agr-print-only-brand">
                <BrandMark
                  variant="horizontal"
                  tone="dark"
                  glitch={false}
                  height={22}
                  ariaLabel="ANDM Studio"
                />
              </div>
              <span className="agr-doc-badge">
                {confirmed ? confirmed.docId : 'ANDM-AGR // VER 1.0'}
              </span>
              <span className="agr-doc-date">
                {confirmed ? confirmedTimestamp : todayLabel || 'Local Time'}
              </span>
            </div>

            <h1 className="agr-doc-title">
              {isId
                ? 'Perjanjian Kerja Sama Pengembangan Website & Aplikasi Web'
                : 'Website & Web Application Development Agreement'}
            </h1>
            <p className="agr-doc-subtitle">
              {isId
                ? 'Dokumen ini mengatur hak, kewajiban, perlindungan pekerjaan, serta skema pembayaran antara Programmer (Pihak Pertama) dan Klien (Pihak Kedua) agar proyek berjalan adil, jelas, dan profesional.'
                : 'This agreement establishes clear scope, deliverables, intellectual property protection, and payment milestones between the Developer (First Party) and Client (Second Party).'}
            </p>
          </header>

          {/* Parties Strip */}
          <section className="agr-parties-grid" aria-label={isId ? 'Para Pihak' : 'Contracting Parties'}>
            <div className="agr-party-box">
              <span className="agr-party-role">
                {isId ? 'PIHAK PERTAMA // PROGRAMMER' : 'FIRST PARTY // DEVELOPER'}
              </span>
              <h2 className="agr-party-name">Alan Nuril D.M — ANDM Studio</h2>
              <p className="agr-party-meta">
                Surabaya, Jawa Timur, Indonesia
                <br />
                WhatsApp: +62 858-4292-5273
                <br />
                Email: {siteConfig.links.email}
              </p>
            </div>

            <div className="agr-party-box">
              <span className="agr-party-role">
                {isId ? 'PIHAK KEDUA // KLIEN' : 'SECOND PARTY // CLIENT'}
              </span>
              <h2 className="agr-party-name">
                {clientName.trim() ||
                  (isId ? '(Nama Klien — isi di formulir bawah)' : '(Client Name — fill below)')}
              </h2>
              <p className="agr-party-meta">
                {isId ? 'Usaha / Instansi' : 'Business / Brand'}:{' '}
                {companyName.trim() || 'Personal'}
                <br />
                WhatsApp: {whatsapp.trim() || '—'}
                <br />
                {isId ? 'Paket / Proyek' : 'Package / Project'}: {packageName}
              </p>
            </div>
          </section>

          {/* Clauses */}
          <section className="agr-clauses-section" aria-label={isId ? 'Pasal Perjanjian' : 'Clauses'}>
            {LEGAL_CLAUSES.map((clause) => (
              <div key={clause.num} className="agr-clause-item">
                <div className="agr-clause-head">
                  <span className="agr-clause-num">{clause.num}</span>
                  <h3 className="agr-clause-title">
                    {isId ? clause.titleId : clause.titleEn}
                  </h3>
                </div>
                <div className="agr-clause-body">
                  {(isId ? clause.bodyId : clause.bodyEn).map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <hr className="agr-divider" />

          {/* Identity Form, Digital Signature, and Mandatory Consent Checkboxes */}
          <form onSubmit={handleSubmit} noValidate className="agr-form">
            {/* Hidden Honeypot */}
            <div className="agr-honeypot" aria-hidden="true">
              <label htmlFor="agr-website">Website</label>
              <input
                id="agr-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypotWebsite}
                onChange={(e) => setHoneypotWebsite(e.target.value)}
              />
            </div>

            <div className="agr-section-heading">
              <span className="agr-section-kicker">
                {isId ? 'IDENTITAS & PENGESAHAN PIHAK KEDUA' : 'SECOND PARTY IDENTITY & SIGN-OFF'}
              </span>
              <h2 className="agr-section-title">
                {isId ? 'Lengkapi Data, Tanda Tangan & Centang Persetujuan' : 'Complete Details, Sign & Confirm Agreement'}
              </h2>
            </div>

            <div className="agr-form-grid">
              <div className="agr-field">
                <label htmlFor="agr-client-name" className="agr-label">
                  {isId ? 'Nama Lengkap Klien' : 'Client Full Name'} <span className="agr-req">*</span>
                </label>
                <input
                  id="agr-client-name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  disabled={Boolean(confirmed) || submitting}
                  value={clientName}
                  onChange={(e) => {
                    const cleanName = e.target.value.replace(/[^\p{L}\s.,'-]/gu, '').slice(0, 100);
                    setClientName(cleanName);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={isId ? 'Contoh: Budi Santoso' : 'e.g., Budi Santoso'}
                  className={`agr-input${showNameError ? ' is-invalid' : ''}`}
                />
                {showNameError && (
                  <span className="agr-field-error agr-no-print">
                    {isId ? 'Minimal 2 huruf, tanpa angka/simbol.' : 'Minimum 2 letters, no digits/symbols.'}
                  </span>
                )}
              </div>

              <div className="agr-field">
                <label htmlFor="agr-company-name" className="agr-label">
                  {isId ? 'Nama Usaha / Perusahaan / Instansi' : 'Business / Company / Brand'}
                </label>
                <input
                  id="agr-company-name"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  disabled={Boolean(confirmed) || submitting}
                  value={companyName}
                  onChange={(e) => {
                    const cleanCompany = e.target.value
                      .replace(/[^\p{L}\p{N}\s&.,'\/()-]/gu, '')
                      .slice(0, 120);
                    setCompanyName(cleanCompany);
                  }}
                  placeholder={isId ? 'Opsional (kosongkan jika Personal)' : 'Optional (leave blank if Personal)'}
                  className="agr-input"
                />
              </div>

              <div className="agr-field">
                <label htmlFor="agr-whatsapp" className="agr-label">
                  {isId ? 'Nomor WhatsApp Aktif' : 'Active WhatsApp Number'} <span className="agr-req">*</span>
                </label>
                <input
                  id="agr-whatsapp"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="tel"
                  required
                  maxLength={15}
                  disabled={Boolean(confirmed) || submitting}
                  value={whatsapp}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 15);
                    setWhatsapp(digitsOnly);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="08xxxxxxxxxx / 628xxxxxxxxxx"
                  className={`agr-input${showWhatsappError ? ' is-invalid' : ''}`}
                />
                {showWhatsappError && (
                  <span className="agr-field-error agr-no-print">
                    {isId ? 'Masukkan 9–15 digit angka saja.' : 'Enter 9–15 digits only.'}
                  </span>
                )}
              </div>

              <div className="agr-field">
                <label htmlFor="agr-email" className="agr-label">
                  {isId ? 'Alamat Email' : 'Email Address'} <span className="agr-req">*</span>
                </label>
                <input
                  id="agr-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  maxLength={120}
                  disabled={Boolean(confirmed) || submitting}
                  value={email}
                  onChange={(e) => {
                    const cleanEmail = e.target.value.replace(/[^a-zA-Z0-9._%+@\-]/g, '').slice(0, 120);
                    setEmail(cleanEmail);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="nama@domain.com"
                  className={`agr-input${showEmailError ? ' is-invalid' : ''}`}
                />
                {showEmailError && (
                  <span className="agr-field-error agr-no-print">
                    {isId ? 'Format email belum valid (contoh: nama@domain.com).' : 'Enter a valid email address.'}
                  </span>
                )}
              </div>

              <div className="agr-field agr-field-full">
                <label htmlFor="agr-package" className="agr-label">
                  {isId ? 'Paket / Proyek yang Disepakati' : 'Agreed Package / Project'} <span className="agr-req">*</span>
                </label>
                <select
                  id="agr-package"
                  disabled={Boolean(confirmed) || submitting}
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="agr-input agr-select"
                >
                  {PACKAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isId ? opt.labelId : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="agr-field agr-field-full">
                <label htmlFor="agr-notes" className="agr-label">
                  {isId ? 'Catatan Kesepakatan Khusus (Harga Final / Timeline)' : 'Special Agreement Notes (Final Price / Timeline)'}
                </label>
                <textarea
                  id="agr-notes"
                  rows={2}
                  maxLength={600}
                  disabled={Boolean(confirmed) || submitting}
                  value={projectNotes}
                  onChange={(e) => {
                    const cleanNotes = e.target.value.replace(/[<>`~^{}\[\]\\|]/g, '').slice(0, 600);
                    setProjectNotes(cleanNotes);
                  }}
                  placeholder={
                    isId
                      ? 'Opsional — contoh: Estimasi waktu pengerjaan sesuai kesepakatan chat, total biaya Rp ..., DP 50% Rp ....'
                      : 'Optional — e.g., Agreed delivery schedule per chat, total fee ..., 50% deposit ....'
                  }
                  className="agr-input agr-textarea"
                />
              </div>
            </div>

            {/* Digital Signature Pad */}
            <div className="agr-signature-section">
              <div className="agr-signature-header">
                <label className="agr-label" style={{ marginBottom: 0 }}>
                  {isId ? 'Tanda Tangan Digital Klien (Pihak Kedua)' : 'Client Digital Signature (Second Party)'}{' '}
                  <span className="agr-req">*</span>
                </label>
                {!confirmed && (
                  <button
                    type="button"
                    onClick={handleClearSignature}
                    disabled={!hasSignature || submitting}
                    className="agr-clear-sig-btn agr-no-print"
                  >
                    {isId ? 'Hapus Tanda Tangan' : 'Clear Signature'}
                  </button>
                )}
              </div>

              <div className={`agr-signature-pad-wrap${confirmed ? ' is-locked' : ''}`}>
                {confirmed ? (
                  <img
                    src={confirmed.signatureDataUrl}
                    alt={isId ? 'Tanda Tangan Klien' : 'Client Signature'}
                    className="agr-signature-saved-img"
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    width={600}
                    height={200}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    className="agr-signature-canvas"
                    aria-label={isId ? 'Area tanda tangan digital' : 'Digital signature canvas'}
                  />
                )}
                <div className="agr-signature-baseline" aria-hidden="true" />
                {!hasSignature && !confirmed && (
                  <span className="agr-signature-placeholder agr-no-print">
                    {isId ? 'Tanda tangan di sini menggunakan mouse / sentuhan layar' : 'Sign here using mouse or touch'}
                  </span>
                )}
              </div>

              <div className="agr-signature-caption">
                <span>
                  {clientName.trim() || (isId ? 'Pihak Kedua (Klien)' : 'Second Party (Client)')}
                </span>
                <span>{confirmed ? confirmedTimestamp : todayLabel}</span>
              </div>
            </div>

            {/* 6 Mandatory Checkboxes */}
            <div className="agr-check-section">
              <div className="agr-check-header">
                <span className="agr-label" style={{ marginBottom: 0 }}>
                  {isId ? 'Pernyataan Persetujuan Wajib' : 'Mandatory Consent Checklist'} <span className="agr-req">*</span>
                </span>
                <span className={`agr-check-counter${allClausesChecked ? ' is-complete' : ''}`}>
                  {checkedCount} / {APPROVAL_CHECKBOXES.length}{' '}
                  {isId ? 'Disetujui' : 'Checked'}
                </span>
              </div>

              <div className="agr-check-list">
                {APPROVAL_CHECKBOXES.map((item) => {
                  const isChecked = checkedMap[item.id];
                  const isDpItem = item.id === 'dp_50';
                  return (
                    <label
                      key={item.id}
                      className={`agr-check-item${isChecked ? ' is-checked' : ''}${isDpItem ? ' is-highlighted' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={Boolean(confirmed) || submitting}
                        onChange={() => toggleClause(item.id)}
                        className="agr-check-input"
                      />
                      <span className="agr-check-box" aria-hidden="true">
                        {isChecked && (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </span>
                      <span className="agr-check-text">
                        {isId ? item.labelId : item.labelEn}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {errorMessage && (
              <div role="alert" className="agr-error-banner agr-no-print">
                {errorMessage}
              </div>
            )}

            {!confirmed ? (
              <div className="agr-submit-wrap agr-no-print">
                <div className="agr-submit-row">
                  <button
                    type="submit"
                    disabled={!isFormComplete || submitting}
                    className="agr-submit-btn"
                  >
                    {submitting
                      ? isId
                        ? 'Menyimpan Persetujuan...'
                        : 'Saving Agreement...'
                      : isId
                      ? 'Setujui & Sahkan Perjanjian'
                      : 'Approve & Confirm Agreement'}
                  </button>
                </div>
                {!isFormComplete && (
                  <p className="agr-submit-hint">
                    {isId
                      ? `Lengkapi terlebih dahulu agar tombol aktif: ${missingItems.join(', ')}.`
                      : `Complete all required fields to enable: ${missingItems.join(', ')}.`}
                  </p>
                )}
              </div>
            ) : (
              <div className="agr-confirmed-card">
                <div className="agr-confirmed-top">
                  <span className="agr-confirmed-badge">
                    {isId ? 'SAH & TERVERIFIKASI' : 'VERIFIED & SIGNED'}
                  </span>
                </div>

                <h3 className="agr-confirmed-title">
                  {isId
                    ? 'Persetujuan Perjanjian Kerja Sama Berhasil Disahkan'
                    : 'Client Service Agreement Successfully Confirmed'}
                </h3>

                <div className="agr-confirmed-meta">
                  <div>
                    <span>{isId ? 'Kode Dokumen' : 'Document ID'}</span>
                    <strong>{confirmed.docId}</strong>
                  </div>
                  <div>
                    <span>{isId ? 'Waktu Pengesahan' : 'Signed Timestamp'}</span>
                    <strong>{confirmedTimestamp}</strong>
                  </div>
                </div>

                <div className="agr-confirmed-actions agr-no-print">
                  <a
                    href={buildWhatsAppConfirmationHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="agr-action-btn is-primary"
                  >
                    {isId
                      ? 'Kirim Konfirmasi ke WhatsApp ANDM'
                      : 'Send Confirmation via WhatsApp'}
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="agr-action-btn"
                  >
                    {isId ? 'Simpan / Cetak PDF' : 'Save / Print PDF'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </article>
      </div>
    </main>
  );
}
