import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Edit3, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { groundsApi, slotsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR, formatTime12h, getTodayISO } from '../../utils/format';
import StatusBadge from '../ui/StatusBadge';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import Modal from '../ui/Modal';

export default function PortalSlotManager({ grounds = [], isHost = false }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedGroundId, setSelectedGroundId] = useState(grounds[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [createOpen, setCreateOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const [formState, setFormState] = useState({
    sport: '',
    slot_date: getTodayISO(),
    start_time: '18:00',
    end_time: '19:00',
    status: 'available',
    notes: '',
  });

  const [bulkState, setBulkState] = useState({
    sport: '',
    start_date: getTodayISO(),
    end_date: getTodayISO(),
    open_hour: 16,
    close_hour: 23,
    duration_minutes: 60,
  });

  useEffect(() => {
    if (!selectedGroundId && grounds.length > 0) {
      setSelectedGroundId(grounds[0].id);
    }
  }, [grounds, selectedGroundId]);

  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });

  const { data: slots = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['managed-slots', selectedGroundId, selectedDate],
    queryFn: () => slotsApi.listManagedSlots({ ground: selectedGroundId, date: selectedDate }),
    enabled: Boolean(selectedGroundId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      slotsApi.createSlot({
        ground: Number(selectedGroundId),
        sport: formState.sport ? Number(formState.sport) : null,
        slot_date: formState.slot_date,
        start_time: formState.start_time,
        end_time: formState.end_time,
        status: formState.status,
        notes: formState.notes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-slots'] });
      pushToast('Time slot created.', 'success');
      setCreateOpen(false);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not create slot.'), 'error'),
  });

  const bulkMutation = useMutation({
    mutationFn: () =>
      slotsApi.bulkGenerateSlots({
        ground: Number(selectedGroundId),
        sport: bulkState.sport ? Number(bulkState.sport) : null,
        start_date: bulkState.start_date,
        end_date: bulkState.end_date,
        open_hour: Number(bulkState.open_hour),
        close_hour: Number(bulkState.close_hour),
        duration_minutes: Number(bulkState.duration_minutes),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['managed-slots'] });
      pushToast(`Generated ${res.created_count} slots (${res.skipped_count} overlapping skipped).`, 'success');
      setBulkOpen(false);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Bulk generation failed.'), 'error'),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => slotsApi.updateSlot(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-slots'] });
      pushToast('Slot availability updated.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Cannot update slot.'), 'error'),
  });

  const editTimeMutation = useMutation({
    mutationFn: () =>
      slotsApi.updateSlot(editingSlot.id, {
        slot_date: editingSlot.slot_date,
        start_time: editingSlot.start_time.slice(0, 5),
        end_time: editingSlot.end_time.slice(0, 5),
        notes: editingSlot.notes || '',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-slots'] });
      pushToast('Slot timing updated successfully.', 'success');
      setEditingSlot(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not update slot timing.'), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => slotsApi.deleteSlot(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-slots'] });
      pushToast('Slot deleted.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Cannot delete slot.'), 'error'),
  });

  if (!grounds.length) {
    return (
      <EmptyState
        title={isHost ? 'No Assigned Grounds' : 'No Grounds Registered'}
        description={
          isHost
            ? 'A ground owner must assign a ground to your Host account before you can manage slots.'
            : 'Register your first sports ground to start creating bookable time slots.'
        }
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="surface-card" style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ minWidth: 230 }}>
            <label htmlFor="slot-ground" className="form-label">Select Ground</label>
            <select
              id="slot-ground"
              className="form-control"
              value={selectedGroundId}
              onChange={(e) => setSelectedGroundId(e.target.value)}
            >
              {grounds.map((g) => (
                <option key={g.id} value={g.id}>{g.name} ({g.city})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="slot-date" className="form-label">Schedule Date</label>
            <input
              id="slot-date"
              type="date"
              className="form-control"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDate('')}>
            All Dates
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Add Slot
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setBulkOpen(true)}>
            <CalendarPlus size={15} /> Bulk Generate
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton height={240} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : slots.length === 0 ? (
        <EmptyState
          title="No slots for this selection"
          description="Create an individual slot or bulk-generate hourly slots for this ground."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.85rem' }}>
          {slots.map((slot) => {
            const locked = slot.status === 'booked' || slot.status === 'reserved';
            return (
              <div key={slot.id} className="surface-card" style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--brand-navy)' }}>
                    {formatTime12h(slot.start_time)} – {formatTime12h(slot.end_time)}
                  </strong>
                  <StatusBadge status={slot.status} />
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{slot.slot_date} · {slot.sport_name || 'All Sports'}</span>
                  <strong style={{ color: 'var(--brand-navy)' }}>{formatPKR(slot.effective_price)}</strong>
                </div>
                {slot.notes && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{slot.notes}</div>
                )}
                <div style={{ display: 'flex', gap: '0.45rem', paddingTop: '0.4rem', borderTop: '1px solid var(--border-neutral)' }}>
                  {!locked && (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          toggleStatusMutation.mutate({
                            id: slot.id,
                            status: slot.status === 'available' ? 'blocked' : 'available',
                          })
                        }
                      >
                        {slot.status === 'available' ? <><Lock size={13} /> Block</> : <><Unlock size={13} /> Open</>}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        aria-label="Edit slot timing"
                        onClick={() => setEditingSlot({ ...slot })}
                      >
                        <Edit3 size={13} /> Edit Time
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        aria-label="Delete slot"
                        onClick={() => deleteMutation.mutate(slot.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                  {locked && (
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Locked by active booking
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Time Slot">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div className="form-group">
            <label className="form-label">Sport (Optional)</label>
            <select className="form-control" value={formState.sport} onChange={(e) => setFormState({ ...formState, sport: e.target.value })}>
              <option value="">All Supported Sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input type="date" required className="form-control" value={formState.slot_date} onChange={(e) => setFormState({ ...formState, slot_date: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input type="time" required className="form-control" value={formState.start_time} onChange={(e) => setFormState({ ...formState, start_time: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">End Time</label>
              <input type="time" required className="form-control" value={formState.end_time} onChange={(e) => setFormState({ ...formState, end_time: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Initial Status</label>
            <select className="form-control" value={formState.status} onChange={(e) => setFormState({ ...formState, status: e.target.value })}>
              <option value="available">Available</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>Create Slot</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Generate Slots">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            bulkMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div className="form-group">
            <label className="form-label">Sport (Optional)</label>
            <select className="form-control" value={bulkState.sport} onChange={(e) => setBulkState({ ...bulkState, sport: e.target.value })}>
              <option value="">All Supported Sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" required className="form-control" value={bulkState.start_date} onChange={(e) => setBulkState({ ...bulkState, start_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" required className="form-control" value={bulkState.end_date} onChange={(e) => setBulkState({ ...bulkState, end_date: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
            <div className="form-group">
              <label className="form-label">Open Hour (0-23)</label>
              <input type="number" min="0" max="23" className="form-control" value={bulkState.open_hour} onChange={(e) => setBulkState({ ...bulkState, open_hour: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Close Hour (1-24)</label>
              <input type="number" min="1" max="24" className="form-control" value={bulkState.close_hour} onChange={(e) => setBulkState({ ...bulkState, close_hour: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <select className="form-control" value={bulkState.duration_minutes} onChange={(e) => setBulkState({ ...bulkState, duration_minutes: e.target.value })}>
                <option value={60}>60 mins</option>
                <option value={90}>90 mins</option>
                <option value={120}>120 mins</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setBulkOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={bulkMutation.isPending}>
              {bulkMutation.isPending ? 'Generating...' : 'Generate Slots'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(editingSlot)} onClose={() => setEditingSlot(null)} title="Edit Day / Night Slot Timing">
        {editingSlot && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              editTimeMutation.mutate();
            }}
            style={{ display: 'grid', gap: '0.9rem' }}
          >
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                required
                className="form-control"
                value={editingSlot.slot_date}
                onChange={(e) => setEditingSlot({ ...editingSlot, slot_date: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Start Time (Day / Night)</label>
                <input
                  type="time"
                  required
                  className="form-control"
                  value={(editingSlot.start_time || '').slice(0, 5)}
                  onChange={(e) => setEditingSlot({ ...editingSlot, start_time: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">End Time</label>
                <input
                  type="time"
                  required
                  className="form-control"
                  value={(editingSlot.end_time || '').slice(0, 5)}
                  onChange={(e) => setEditingSlot({ ...editingSlot, end_time: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Night floodlights timing"
                value={editingSlot.notes || ''}
                onChange={(e) => setEditingSlot({ ...editingSlot, notes: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditingSlot(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={editTimeMutation.isPending}>
                {editTimeMutation.isPending ? 'Saving...' : 'Save Timing'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
