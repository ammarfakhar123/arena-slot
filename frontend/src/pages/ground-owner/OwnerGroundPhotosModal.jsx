import { Trash2, Upload } from 'lucide-react';
import Modal from '../../components/ui/Modal';

export default function OwnerGroundPhotosModal({
  photoGround,
  onClose,
  imageUrl,
  onImageUrlChange,
  onImageFileChange,
  onUpload,
  uploadPending,
  onDeleteImage,
}) {
  return (
    <Modal isOpen={Boolean(photoGround)} onClose={onClose} title={`Manage Photos — ${photoGround?.name || ''}`}>
      {photoGround && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.6rem' }}>
            {(photoGround.images || []).map((img) => (
              <div key={img.id} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-neutral)' }}>
                <img src={img.resolved_url || img.image_url} alt={img.caption || photoGround.name} style={{ width: '100%', height: 85, objectFit: 'cover' }} />
                <button
                  type="button"
                  aria-label="Delete photo"
                  onClick={() => onDeleteImage({ groundId: photoGround.id, imageId: img.id })}
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: 'rgba(180,35,24,0.9)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 4,
                    padding: '2px 5px',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpload();
            }}
            style={{ display: 'grid', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-neutral)' }}
          >
            <div className="form-group">
              <label className="form-label">Upload Image File (JPG / PNG / WebP)</label>
              <input type="file" accept="image/*" className="form-control" onChange={(e) => onImageFileChange(e.target.files?.[0] || null)} />
            </div>
            <div className="form-group">
              <label className="form-label">Or Add Image URL</label>
              <input type="url" className="form-control" placeholder="https://..." value={imageUrl} onChange={(e) => onImageUrlChange(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={uploadPending}>
              <Upload size={15} /> {uploadPending ? 'Uploading...' : 'Add Photograph'}
            </button>
          </form>
        </div>
      )}
    </Modal>
  );
}
