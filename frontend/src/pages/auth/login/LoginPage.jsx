import { Link } from 'react-router-dom';
import LoginFormSubPage from './subpages/LoginFormSubPage';

export default function LoginPage() {
  return (
    <div className="container" style={{ paddingBlock: '3.5rem', display: 'grid', placeItems: 'center' }}>
      <div className="surface-card" style={{ width: '100%', maxWidth: 460, padding: '2rem' }}>
        <LoginFormSubPage />

        <p style={{ marginTop: '1.25rem', marginBottom: 0, textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          New to ArenaSlot?{' '}
          <Link to="/register" style={{ color: 'var(--brand-navy)', fontWeight: 700, textDecoration: 'underline' }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
