import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'A network or server error occurred while loading this section.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      style={{
        padding: '2rem 1.5rem',
        borderRadius: 'var(--radius-md)',
        background: 'var(--error-bg)',
        border: '1px solid var(--error-border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '0.65rem',
      }}
    >
      <AlertTriangle size={26} color="var(--error-text)" />
      <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--error-text)' }}>{title}</h3>
      <p style={{ margin: 0, maxWidth: '460px', fontSize: '0.9rem', color: '#7a271a' }}>{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RotateCcw size={15} />
          Try Again
        </button>
      ) : null}
    </div>
  );
}
