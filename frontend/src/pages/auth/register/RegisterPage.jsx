import { Link } from 'react-router-dom';
import RegisterFormSubPage from './subpages/RegisterFormSubPage';

export default function RegisterPage() {
  return (
    <div className="container" style={{ paddingBlock: '3rem', display: 'grid', placeItems: 'center' }}>
      <div className="surface-card" style={{ width: '100%', maxWidth: 540, padding: '2rem' }}>
        <RegisterFormSubPage />

        <p style={{ marginTop: '1.25rem', marginBottom: 0, textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--brand-navy)', fontWeight: 700, textDecoration: 'underline' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
