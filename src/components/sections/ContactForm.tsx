'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { siteConfig } from '@/config/site';
import { GlitchIcon } from '@/components/ui/GlitchIcon';
import { SplitText } from '@/components/ui/SplitText';
import { useLanguage } from '@/context/LanguageContext';
import { useViewportActive } from '@/hooks/useViewportActive';

export function ContactForm() {
  const { language, t } = useLanguage();
  const { ref: sectionRef, isActive } = useViewportActive<HTMLElement>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // Honeypot anti-bot trap
  });

  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[e.target.name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading' });
    setFieldErrors({});

    const mailRecipient = siteConfig.links.email || '04.alanuril@gmail.com';
    const mailSubject = encodeURIComponent(
      formData.subject
        ? `[Portofolio] ${formData.subject}`
        : `[Portofolio] Pesan dari ${formData.name || 'Pengunjung'}`
    );
    const mailBody = encodeURIComponent(
      `Nama: ${formData.name}\nEmail Pengirim: ${formData.email}\nSubjek: ${formData.subject || '-'}\n\nIsi Pesan:\n${formData.message}\n\n---\nDikirim melalui Formulir Kontak Portofolio Alan Nuril D.M`
    );
    const mailtoUrl = `mailto:${mailRecipient}?subject=${mailSubject}&body=${mailBody}`;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lang: language }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 422 && result.details) {
          setFieldErrors(result.details);
          setStatus({
            type: 'error',
            message: t('contact_validation_error'),
          });
        } else {
          setStatus({
            type: 'error',
            message: result.error || t('contact_error'),
          });
        }
        return;
      }

      // Secara otomatis memicu pengiriman email ke 04.alanuril@gmail.com via client mailto
      try {
        const link = document.createElement('a');
        link.href = mailtoUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch {
        window.location.href = mailtoUrl;
      }

      setStatus({
        type: 'success',
        message:
          result.message ||
          (language === 'id'
            ? 'Pesan Anda telah berhasil dikirim ke 04.alanuril@gmail.com. Terima kasih!'
            : 'Your message has been successfully sent to 04.alanuril@gmail.com. Thank you!'),
      });
      setFormData({ name: '', email: '', subject: '', message: '', website: '' });
    } catch {
      // Fallback tetap mengarahkan ke 04.alanuril@gmail.com
      try {
        window.location.href = mailtoUrl;
      } catch {
        // no-op
      }
      setStatus({
        type: 'error',
        message: t('contact_network_error'),
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="perf-lazy-section"
      data-frame-active={isActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        paddingTop: '6.5rem',
        paddingBottom: '7.5rem',
        overflow: 'hidden',
      }}
    >
      {/* Giant Full-Bleed Brutalist Watermark: CONTACT */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          className="brutalist-watermark"
          aria-hidden="true"
          style={{
            fontSize: 'clamp(3.6rem, 15.6vw, 15rem)',
            lineHeight: 1.05,
            padding: '0.1em 0',
          }}
        >
          <SplitText text={t('contact_watermark')} ghost={false} step={36} duration={640} />
        </div>

        {/* Overlaid Brutalist Headline Lockup (Matching Reference Slice 3 Top) */}
        <div
          className="container-narrow"
          style={{
            marginTop: 'clamp(-2.4rem, -5.2vw, -4.5rem)',
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-grotesk)',
              fontSize: 'clamp(1.45rem, 3.5vw, 2.75rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 1.08,
              textTransform: 'uppercase',
              color: 'var(--text-primary)',
              marginBottom: '1.35rem',
              transition: 'color 0.25s ease',
            }}
          >
            <SplitText text={t('contact_headline_top')} delay={40} step={24} />
            <br />
            <button
              type="button"
              data-cursor={t('contact_cursor_open')}
              className="contact-headline-trigger"
              onClick={() => setIsModalOpen(true)}
            >
              <SplitText text={t('contact_headline_cta')} delay={140} step={24} />
            </button>
          </h2>

          <p
            style={{
              fontSize: '0.82rem',
              lineHeight: 1.65,
              color: 'var(--text-subtle)',
              maxWidth: '470px',
              margin: '0 auto 2rem',
              transition: 'color 0.25s ease',
            }}
          >
            <SplitText text={t('contact_subtitle')} delay={220} />
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              className="pill-btn"
              onClick={() => setIsModalOpen(true)}
              style={{
                fontWeight: 700,
              }}
            >
              <span>
                <SplitText text={t('contact_write_btn')} delay={280} />
              </span>
              <GlitchIcon>&rarr;</GlitchIcon>
            </button>
          </div>
        </div>
      </div>

      {/* Hardened Theme-Adaptive Contact Modal (Connected to /api/contact) */}
      {isModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-drawer-title"
            onClick={() => setIsModalOpen(false)}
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
                <div>
                  <div
                    className="andm-modal-meta"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <SplitText text={t('contact_modal_tag')} immediate step={20} />
                  </div>
                  <h3
                    id="contact-drawer-title"
                    className="andm-modal-title"
                    style={{
                      fontFamily: 'var(--font-grotesk)',
                      fontSize: '1.5rem',
                      fontWeight: 800,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    <SplitText text={t('contact_modal_title')} immediate delay={40} step={22} />
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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

              <form
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                {/* BOT HONEYPOT TRAP */}
                <div
                  tabIndex={-1}
                  style={{
                    position: 'absolute',
                    left: '-9999px',
                    opacity: 0,
                    pointerEvents: 'none',
                  }}
                  aria-hidden="true"
                >
                  <label htmlFor="website">Do not fill this field</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    autoComplete="off"
                  />
                </div>

                {status.type === 'success' && (
                  <div className="andm-modal-status-success">✓ {status.message}</div>
                )}

                {status.type === 'error' && (
                  <div className="andm-modal-status-error">⚠ {status.message}</div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '0.85rem',
                  }}
                >
                  <div>
                    <label htmlFor="name" className="andm-modal-label">
                      <SplitText text={t('contact_name_label')} immediate delay={80} />
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      maxLength={80}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={t('contact_name_placeholder')}
                      className={`andm-modal-input${fieldErrors.name ? ' is-error' : ''}`}
                    />
                    {fieldErrors.name && (
                      <span className="andm-modal-field-error">{fieldErrors.name}</span>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="andm-modal-label">
                      <SplitText text={t('contact_email_label')} immediate delay={100} />
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      maxLength={254}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t('contact_email_placeholder')}
                      className={`andm-modal-input${fieldErrors.email ? ' is-error' : ''}`}
                    />
                    {fieldErrors.email && (
                      <span className="andm-modal-field-error">{fieldErrors.email}</span>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="andm-modal-label">
                    <SplitText text={t('contact_subject_label')} immediate delay={120} />
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    maxLength={120}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={t('contact_subject_placeholder')}
                    className="andm-modal-input"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="andm-modal-label">
                    <SplitText text={t('contact_project_label')} immediate delay={140} />
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    minLength={10}
                    maxLength={3000}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t('contact_project_placeholder')}
                    className={`andm-modal-input${fieldErrors.message ? ' is-error' : ''}`}
                    style={{ resize: 'vertical' }}
                  />
                  {fieldErrors.message && (
                    <span className="andm-modal-field-error">{fieldErrors.message}</span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    marginTop: '0.4rem',
                  }}
                >
                  <span
                    className="andm-modal-meta"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                    }}
                  >
                    <SplitText text={t('contact_security_badge')} immediate delay={160} />
                  </span>

                  <button
                    type="submit"
                    disabled={status.type === 'loading'}
                    className="pill-btn"
                    style={{
                      fontWeight: 700,
                      opacity: status.type === 'loading' ? 0.65 : 1,
                    }}
                  >
                    <SplitText
                      text={status.type === 'loading' ? t('contact_sending') : t('contact_send_btn')}
                      immediate
                      delay={190}
                    />
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
