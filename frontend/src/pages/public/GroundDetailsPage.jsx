import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import {
  bookingsApi,
  chatApi,
  dealsApi,
  followsApi,
  groundsApi,
  reviewsApi,
  slotsApi,
} from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR, formatTime12h, getTodayISO } from '../../utils/format';
import ImageGallery from '../../components/marketplace/ImageGallery';
import { RatingDisplay, ReviewCard } from '../../components/marketplace/RatingDisplay';
import BookingCalendar from '../../components/booking/BookingCalendar';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function GroundDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedSportId, setSelectedSportId] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [activeAnchor, setActiveAnchor] = useState('overview');

  const {
    data: ground,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['ground-detail', id],
    queryFn: () => groundsApi.getGround(id),
  });

  useEffect(() => {
    if (ground?.ground_sports?.length > 0 && !selectedSportId) {
      setSelectedSportId(ground.ground_sports[0].sport);
    }
  }, [ground, selectedSportId]);

  const {
    data: slots = [],
    isLoading: loadingSlots,
    refetch: refetchSlots,
  } = useQuery({
    queryKey: ['public-slots', id, selectedDate, selectedSportId],
    queryFn: () =>
      slotsApi.listPublicSlots(id, {
        date: selectedDate,
        ...(selectedSportId ? { sport_id: selectedSportId } : {}),
      }),
    enabled: Boolean(id && selectedDate),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['ground-reviews', id],
    queryFn: () => reviewsApi.listGroundReviews(id),
    enabled: Boolean(id),
  });

  const { data: dealsRes } = useQuery({
    queryKey: ['ground-deals', id],
    queryFn: () => dealsApi.listPublicDeals({ ground: id }),
    enabled: Boolean(id),
  });

  const followMutation = useMutation({
    mutationFn: () => followsApi.toggleFollow(Number(id)),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['ground-detail', id] });
      pushToast(res.followed ? 'Following this ground.' : 'Unfollowed ground.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Sign in as a Player to follow grounds.'), 'error'),
  });

  const bookMutation = useMutation({
    mutationFn: () =>
      bookingsApi.createBooking({
        slot_id: selectedSlots[0].id,
        slot_ids: selectedSlots.map((s) => s.id),
        sport_id: selectedSportId,
      }),
    onSuccess: (booking) => {
      navigate(`/checkout/${booking.id}`);
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Could not reserve selected slots.'), 'error');
      setSelectedSlots([]);
      refetchSlots();
    },
  });

  const handleToggleSlot = (slot) => {
    setSelectedSlots((prev) => {
      const exists = prev.some((s) => s.id === slot.id);
      if (exists) {
        return prev.filter((s) => s.id !== slot.id);
      }
      if (prev.length >= 3) {
        pushToast('You can book up to 3 hours in a single reservation.', 'error');
        return prev;
      }
      return [...prev, slot].sort((a, b) => a.start_time.localeCompare(b.start_time));
    });
  };

  const chatMutation = useMutation({
    mutationFn: () =>
      chatApi.startThread({
        ground_id: Number(id),
        message: `Hi! I'm interested in booking ${ground?.name} and would like to discuss pricing or timing.`,
      }),
    onSuccess: (thread) => {
      navigate('/player/messages', { state: { threadId: thread.id } });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start chat.'), 'error'),
  });

  const handleStartChat = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${id}` } });
      return;
    }
    if (user?.role !== 'player') {
      pushToast('Negotiation chats can only be started from a Player account.', 'error');
      return;
    }
    chatMutation.mutate();
  };

  const handleProceedToBooking = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${id}` } });
      return;
    }
    if (user?.role !== 'player') {
      pushToast('Bookings can only be created from a Player account.', 'error');
      return;
    }
    if (selectedSlots.length === 0) return;
    bookMutation.mutate();
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      pushToast('Venue link copied to clipboard.', 'success');
    }
  };

  const scrollToSection = (sectionId) => {
    setActiveAnchor(sectionId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return (
      <div className="container" style={{ paddingBlock: '2rem', display: 'grid', gap: '1.25rem' }}>
        <LoadingSkeleton height={340} />
        <LoadingSkeleton height={160} />
      </div>
    );
  }

  if (isError || !ground) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }}>
        <ErrorState
          title="Ground unavailable"
          message="This ground could not be loaded or is not currently approved for public booking."
          onRetry={refetch}
        />
      </div>
    );
  }

  const activeGroundSport =
    ground.ground_sports?.find((gs) => gs.sport === selectedSportId) || ground.ground_sports?.[0];
  const deals = dealsRes?.results || [];
  const startingPrice = activeGroundSport?.effective_price || ground.starting_price;

  return (
    <div style={{ background: 'var(--bg-secondary)', paddingBottom: '4rem' }}>
      {/* Top Full-Width Gallery Container */}
      <div className="container" style={{ paddingTop: '1.5rem' }}>
        <ImageGallery images={ground.images} groundName={ground.name} />
      </div>

      {/* DreamSports-Style Venue Header Card */}
      <div style={{ background: '#ffffff', borderBottom: '1px solid var(--border-neutral)', marginTop: '1.25rem' }}>
        <div className="container" style={{ paddingBlock: '1.5rem', display: 'grid', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', margin: 0 }}>{ground.name}</h1>
                <CheckCircle2 size={22} color="#16a34a" fill="#dcfce7" aria-label="Verified Venue" />
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem' }}>
                <MapPin size={15} color="var(--brand-lime-active)" />
                {ground.address} ({ground.area}, {ground.city})
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleShare}>
                <Share2 size={15} /> Share
              </button>
              <button
                type="button"
                className={`btn ${ground.is_followed ? 'btn-primary' : 'btn-outline'} btn-sm`}
                disabled={followMutation.isPending}
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate('/login', { state: { from: `/grounds/${id}` } });
                    return;
                  }
                  followMutation.mutate();
                }}
              >
                <Heart size={15} fill={ground.is_followed ? 'var(--brand-navy)' : 'none'} />
                {ground.is_followed ? 'Following' : 'Add to Favourite'}
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-neutral)',
                  background: 'var(--bg-secondary)',
                }}
              >
                <span
                  style={{
                    background: '#16a34a',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    padding: '0.25rem 0.55rem',
                    borderRadius: '6px',
                  }}
                >
                  {Number(ground.average_rating || 0).toFixed(1)}
                </span>
                <div>
                  <div style={{ display: 'flex', gap: '0.1rem' }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={12} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {ground.review_count || 0} Reviews
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-neutral)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'var(--brand-lime-soft)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Building2 size={18} color="var(--brand-navy)" />
                </span>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Venue Type</span>
                  <strong style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>{ground.venue_type}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'var(--bg-secondary)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Users size={18} color="var(--brand-navy)" />
                </span>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Community</span>
                  <strong style={{ fontSize: '0.9rem' }}>{ground.followers_count || 0} Followers</strong>
                </div>
              </div>
            </div>

            <div>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>
                Starts From :
              </span>
              <strong style={{ fontSize: '1.35rem', color: '#16a34a' }}>
                {startingPrice ? formatPKR(startingPrice) : 'Select sport'}
              </strong>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}> / hr</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sticky Sidebar */}
      <div className="container" style={{ paddingTop: '1.75rem' }}>
        <div className="as-detail-grid">
          <div style={{ display: 'grid', gap: '1.5rem', minWidth: 0 }}>
            {/* Section Anchor Tabs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'amenities', label: 'Amenities' },
                { id: 'booking-slots', label: 'Available Slots' },
                ...(deals.length > 0 ? [{ id: 'deals', label: 'Deals' }] : []),
                { id: 'reviews', label: 'Reviews' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  className={`btn btn-sm ${activeAnchor === tab.id ? 'btn-navy' : 'btn-outline'}`}
                  style={{ background: activeAnchor === tab.id ? 'var(--brand-navy)' : '#ffffff' }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Overview */}
            <section id="overview" className="surface-card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontSize: '1.12rem', marginBottom: '0.65rem' }}>Overview</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.65 }}>
                {ground.description}
              </p>
            </section>

            {/* Amenities */}
            {ground.facilities?.length > 0 && (
              <section id="amenities" className="surface-card" style={{ padding: '1.35rem' }}>
                <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>Amenities</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  {ground.facilities.map((fac) => (
                    <span
                      key={fac}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '8px',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-neutral)',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 size={15} color="#16a34a" />
                      {fac}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Slot Calendar */}
            <section id="booking-slots" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '1.1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Select Sport, Date &amp; Time Slot</h2>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Live slot availability synchronized with the facility schedule (PKT).
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <div>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.4rem' }}>Supported Sports</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(ground.ground_sports || []).map((gs) => {
                      const active = gs.sport === selectedSportId;
                      return (
                        <button
                          key={gs.id}
                          type="button"
                          onClick={() => {
                            setSelectedSportId(gs.sport);
                            setSelectedSlots([]);
                          }}
                          className={`btn btn-sm ${active ? 'btn-navy' : 'btn-outline'}`}
                        >
                          {gs.sport_name} · {formatPKR(gs.effective_price)}/hr
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-group" style={{ minWidth: 190 }}>
                  <label htmlFor="detail-date" className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} /> Booking Date
                  </label>
                  <input
                    id="detail-date"
                    type="date"
                    min={getTodayISO()}
                    className="form-control"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedSlots([]);
                    }}
                  />
                </div>
              </div>

              <BookingCalendar
                slots={slots}
                selectedSlotIds={selectedSlots.map((s) => s.id)}
                onSelectSlot={handleToggleSlot}
                loading={loadingSlots}
              />
            </section>

            {/* Deals */}
            {deals.length > 0 && (
              <section id="deals" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.85rem' }}>
                <h2 style={{ fontSize: '1.12rem', margin: 0 }}>Venue Deals &amp; Updates</h2>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {deals.map((d) => (
                    <div key={d.id} style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-neutral)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            padding: '0.18rem 0.5rem',
                            borderRadius: '5px',
                            background: 'var(--brand-lime-soft)',
                            color: 'var(--brand-navy)',
                          }}
                        >
                          <Tag size={11} style={{ marginRight: 3, verticalAlign: '-1px' }} />
                          {d.promo_badge || d.post_type}
                        </span>
                        <strong style={{ fontSize: '0.95rem', color: 'var(--brand-navy)' }}>{d.title}</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{d.content}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            <section id="reviews" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '1.12rem', margin: 0 }}>Player Ratings &amp; Reviews</h2>
                <RatingDisplay rating={ground.average_rating} count={ground.review_count} />
              </div>
              {reviews.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No verified player reviews yet. Players can submit reviews after completing a booking.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {reviews.map((rev) => (
                    <ReviewCard key={rev.id} review={rev} />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sticky Booking Card (DreamSports Style) */}
          <aside className="as-sticky-booking" style={{ display: 'grid', gap: '1rem' }} aria-label="Booking summary">
            <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ width: 42, height: 42, borderRadius: '10px', background: '#ecfdf3', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Calendar size={20} color="#16a34a" />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--brand-navy)' }}>Availability</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Check live slots on your convenient time</span>
              </div>
            </div>

            <div className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem' }}>Book A Court</h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {ground.name}, available for instant booking
                </p>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-neutral)' }}>
                <strong style={{ fontSize: '1.4rem', color: '#16a34a', display: 'block' }}>
                  {startingPrice ? formatPKR(startingPrice) : 'Select sport'}
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}> / hr</span>
                </strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {activeGroundSport ? activeGroundSport.sport_name : 'Standard hourly rate'}
                </span>
              </div>

              {selectedSlots.length > 0 ? (
                <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.86rem', padding: '0.75rem', borderRadius: '8px', background: 'var(--brand-lime-soft)', border: '1px solid var(--brand-lime-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Date</span>
                    <strong>{selectedSlots[0].date}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Hours ({selectedSlots.length}/3 max)</span>
                    <strong>
                      {selectedSlots.map((s) => `${formatTime12h(s.start_time)}`).join(', ')}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.25rem', borderTop: '1px solid var(--brand-lime-border)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                    <strong>
                      {formatPKR(selectedSlots.reduce((acc, s) => acc + Number(s.effective_price || startingPrice || 0), 0))}
                    </strong>
                  </div>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Select 1 to 3 time slots from the schedule to reserve your court.
                </p>
              )}

              <button
                type="button"
                disabled={selectedSlots.length === 0 || bookMutation.isPending}
                onClick={handleProceedToBooking}
                className="btn btn-navy btn-lg"
                style={{ width: '100%' }}
              >
                <Calendar size={16} />
                {bookMutation.isPending
                  ? 'Reserving Slots...'
                  : selectedSlots.length > 1
                    ? `Book ${selectedSlots.length} Hours`
                    : 'Book Now'}
              </button>

              <button
                type="button"
                disabled={chatMutation.isPending}
                onClick={handleStartChat}
                className="btn btn-outline btn-sm"
                style={{ width: '100%' }}
              >
                <MessageSquare size={15} />
                {chatMutation.isPending ? 'Opening Chat...' : 'Chat & Negotiate with Owner'}
              </button>

              <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={14} color="var(--brand-lime-active)" />
                15-minute slot hold with Easypaisa checkout.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .as-detail-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (min-width: 980px) {
          .as-detail-grid {
            grid-template-columns: minmax(0, 1fr) 340px;
          }
          .as-sticky-booking {
            position: sticky;
            top: 90px;
          }
        }
      `}</style>
    </div>
  );
}
