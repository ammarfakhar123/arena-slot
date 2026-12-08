import Modal from '../ui/Modal';

export default function IssueCouponModal({
  isOpen,
  onClose,
  discountType,
  onDiscountTypeChange,
  discountValue,
  onDiscountValueChange,
  couponNote,
  onCouponNoteChange,
  onSubmit,
  pending,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Issue Discount Coupon">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '0.9rem' }}
      >
        <div className="form-group">
          <label className="form-label">Discount Type</label>
          <select className="form-control" value={discountType} onChange={(e) => onDiscountTypeChange(e.target.value)}>
            <option value="percent">Percentage (% OFF)</option>
            <option value="fixed_pkr">Fixed Amount (PKR OFF)</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Discount Value</label>
          <input
            type="number"
            required
            min="1"
            className="form-control"
            value={discountValue}
            onChange={(e) => onDiscountValueChange(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Message Note (Optional)</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Special 15% off for your 2-hour booking!"
            value={couponNote}
            onChange={(e) => onCouponNoteChange(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Sending...' : 'Send Coupon'}
        </button>
      </form>
    </Modal>
  );
}
