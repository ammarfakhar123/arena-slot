import { Tag } from 'lucide-react';

export default function CheckoutCouponSection({ couponCode, onCouponCodeChange, onApply, pending }) {
  return (
    <div className="surface-card" style={{ padding: '1.15rem 1.4rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Tag size={18} color="var(--brand-lime-active)" />
        <div>
          <strong style={{ fontSize: '0.92rem', display: 'block' }}>Have a Negotiated Discount Coupon?</strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Enter the coupon code issued by the Ground Owner in chat.
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-control"
          style={{ width: 175, textTransform: 'uppercase' }}
          placeholder="AS-XXXXXX"
          value={couponCode}
          onChange={(e) => onCouponCodeChange(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-navy btn-sm"
          disabled={!couponCode.trim() || pending}
          onClick={onApply}
        >
          {pending ? 'Applying...' : 'Apply Coupon'}
        </button>
      </div>
    </div>
  );
}
