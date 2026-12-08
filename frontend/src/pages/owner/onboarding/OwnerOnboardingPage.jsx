import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OnboardingWelcomeSubPage, OnboardingPlansSubPage } from './subpages/OwnerOnboardingSubPages';

export default function OwnerOnboardingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'grid', gap: '1.75rem', maxWidth: 1080, marginInline: 'auto' }}>
      <OnboardingWelcomeSubPage />
      <OnboardingPlansSubPage />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          You can also upgrade or pay via Easypaisa anytime from the Subscriptions page.
        </span>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/owner/dashboard')}>
          Skip to Owner Dashboard <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
