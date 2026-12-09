import Modal from '../../components/ui/Modal';

export default function AvatarCropModal({
  cropSrc,
  zoom,
  offsetX,
  offsetY,
  savingAvatar,
  onZoomChange,
  onOffsetXChange,
  onOffsetYChange,
  onClose,
  onSave,
}) {
  return (
    <Modal isOpen={Boolean(cropSrc)} onClose={onClose} title="Adjust & Set Profile Picture">
      <div style={{ display: 'grid', gap: '1rem', justifyItems: 'center' }}>
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: '50%',
            overflow: 'hidden',
            border: '3px solid var(--brand-lime)',
            background: '#010120',
            position: 'relative',
          }}
        >
          {cropSrc && (
            <img
              src={cropSrc}
              alt="Crop preview"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${zoom}) translate(${offsetX * 0.45}%, ${offsetY * 0.45}%)`,
                transformOrigin: 'center center',
              }}
            />
          )}
        </div>

        <div style={{ width: '100%', display: 'grid', gap: '0.6rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
            Zoom ({zoom.toFixed(1)}x)
            <input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={(e) => onZoomChange(Number(e.target.value))} />
          </label>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
            Horizontal Position
            <input type="range" min="-50" max="50" step="1" value={offsetX} onChange={(e) => onOffsetXChange(Number(e.target.value))} />
          </label>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
            Vertical Position
            <input type="range" min="-50" max="50" step="1" value={offsetY} onChange={(e) => onOffsetYChange(Number(e.target.value))} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', width: '100%', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={savingAvatar} onClick={onSave}>
            {savingAvatar ? 'Setting...' : 'Set Profile Picture'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
