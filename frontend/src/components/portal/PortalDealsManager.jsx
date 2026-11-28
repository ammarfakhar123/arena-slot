import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { dealsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort } from '../../utils/format';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import Modal from '../ui/Modal';
import StatusBadge from '../ui/StatusBadge';

export default function PortalDealsManager({ grounds = [] }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    ground: grounds[0]?.id || '',
    post_type: 'deal',
    title: '',
    content: '',
    promo_badge: '',
    valid_until: '',
    is_published: true,
  });

  const { data: posts = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['managed-deals'],
    queryFn: () => dealsApi.listManagedDeals(),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        ground: Number(form.ground),
        valid_until: form.valid_until || null,
      };
      return editing ? dealsApi.updateDeal(editing.id, payload) : dealsApi.createDeal(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-deals'] });
      pushToast(editing ? 'Post updated.' : 'Deal / update published.', 'success');
      setModalOpen(false);
      setEditing(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not save post.'), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteDeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-deals'] });
      pushToast('Post removed.', 'success');
    },
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      ground: grounds[0]?.id || '',
      post_type: 'deal',
      title: '',
      content: '',
      promo_badge: '',
      valid_until: '',
      is_published: true,
    });
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      ground: post.ground,
      post_type: post.post_type,
      title: post.title,
      content: post.content,
      promo_badge: post.promo_badge || '',
      valid_until: post.valid_until || '',
      is_published: post.is_published,
    });
    setModalOpen(true);
  };

  if (!grounds.length) {
    return (
      <EmptyState
        title="No grounds available"
        description="You need an owned or assigned ground before publishing deals and updates."
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.15rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Published updates appear on your ground profile and followed-ground feeds. Note: Promotional posts cannot override Admin-approved live slot prices.
        </p>
        <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
          <Plus size={15} /> New Deal or Update
        </button>
      </div>

      {isLoading ? (
        <LoadingSkeleton height={200} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : posts.length === 0 ? (
        <EmptyState title="No deals or updates yet" description="Share court upgrades, weekend slot openings, or facility notices with players." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {posts.map((p) => (
            <div key={p.id} className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.55rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <StatusBadge status={p.is_published ? 'active' : 'suspended'} label={p.is_published ? 'Published' : 'Draft'} />
                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{formatDateShort(p.created_at)}</span>
              </div>
              <strong style={{ fontSize: '1.02rem', color: 'var(--brand-navy)' }}>{p.title}</strong>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brand-lime-active)' }}>
                {p.ground_name} · {p.promo_badge || p.post_type}
              </span>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{p.content}</p>
              <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteMutation.mutate(p.id)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Post' : 'Create Deal or Update'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div className="form-group">
            <label className="form-label">Ground</label>
            <select className="form-control" value={form.ground} onChange={(e) => setForm({ ...form, ground: e.target.value })}>
              {grounds.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Post Type</label>
              <select className="form-control" value={form.post_type} onChange={(e) => setForm({ ...form, post_type: e.target.value })}>
                <option value="deal">Deal</option>
                <option value="update">Ground Update</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Badge Label</label>
              <input type="text" className="form-control" placeholder="e.g. Weekend Schedule" value={form.promo_badge} onChange={(e) => setForm({ ...form, promo_badge: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input type="text" required className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea rows={4} required className="form-control" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
            <div className="form-group">
              <label className="form-label">Valid Until (Optional)</label>
              <input type="date" className="form-control" value={form.valid_until} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', fontWeight: 600, fontSize: '0.88rem' }}>
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              Publish immediately
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : 'Save Post'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
