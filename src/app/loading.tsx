'use client';

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '100vh',
        background: '#161617',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '1.15rem',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: '44px',
          height: '44px',
          border: '2.5px solid rgba(255, 255, 255, 0.1)',
          borderTopColor: '#ffffff',
          borderRightColor: '#ffffff',
          borderBottomColor: '#ffffff',
          borderRadius: '50%',
          animation: 'minimalSpin 0.85s linear infinite',
        }}
      />
      <span
        style={{
          color: 'rgba(255, 255, 255, 0.5)',
          fontFamily: 'var(--font-sans), system-ui, sans-serif',
          fontSize: '0.78rem',
          letterSpacing: '0.02em',
        }}
      >
        Loading Assets...
      </span>
      <style>{`
        @keyframes minimalSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
