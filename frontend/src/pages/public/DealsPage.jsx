import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dealsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FilterBar from '../../components/home/FilterBar';
import FeedComposer from '../../components/deals/FeedComposer';
import FeedPostCard from '../../components/deals/FeedPostCard';
import DealsPromoGrid from '../../components/deals/DealsPromoGrid';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function DealsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [sectionTab, setSectionTab] = useState('feed'); // 'feed' | 'deals'
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'ground_owner' | 'player' | 'media' | 'poll'
  const [postType, setPostType] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: groundsApi.listLocations });

  const { data: groundsRes } = useQuery({
    queryKey: ['feed-ground-options', user?.role],
    queryFn: () =>
      user?.role === 'ground_owner' || user?.role === 'host'
        ? groundsApi.listMyGrounds()
        : groundsApi.searchGrounds({ page_size: 40 }),
  });
  const availableGrounds = Array.isArray(groundsRes) ? groundsRes : groundsRes?.results || [];

  const { data: feedPosts = [], isLoading: loadingFeed } = useQuery({
    queryKey: ['community-feed', feedFilter],
    queryFn: () => {
      const params = {};
      if (feedFilter === 'ground_owner') params.author_role = 'ground_owner';
      if (feedFilter === 'player') params.author_role = 'player';
      if (feedFilter === 'poll') params.post_format = 'poll';
      return dealsApi.listFeed(params);
    },
  });

  const displayedFeed =
    feedFilter === 'media'
      ? feedPosts.filter((p) => p.post_format === 'reel' || p.post_format === 'photo')
      : feedPosts;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['all-public-deals', postType],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 24, ...(postType ? { post_type: postType } : {}) }),
  });

  const rawPosts = data?.results || [];
  const posts = cityFilter ? rawPosts.filter((p) => p.ground_city === cityFilter) : rawPosts;
  const cities = locations?.cities || ['Rawalpindi', 'Islamabad', 'Lahore', 'Peshawar', 'Karachi'];

  const createFeedMutation = useMutation({
    mutationFn: ({ payload }) => dealsApi.createFeedPost(payload),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      pushToast('Posted to ArenaSlot Feed!', 'success');
    },
    onError: (err) => {
      const detail = err?.response?.data;
      const msg =
        (typeof detail === 'object' && Object.values(detail).flat()[0]) ||
        'Could not publish post. Check your inputs.';
      pushToast(String(msg), 'error');
    },
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const deleteFeedMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Members-Only ArenaSlot Hub</span>
          <h1 className="section-title">Feed, Ground Updates &amp; Hot Deals</h1>
          <p className="section-subtitle">
            Watch ground reels, vote on polls, share match updates, react to posts, and grab 2+1 &amp; loyalty deals.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${sectionTab === 'feed' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setSectionTab('feed')}
          >
            Feed (Posts, Reels &amp; Polls)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${sectionTab === 'deals' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setSectionTab('deals')}
          >
            Ground Deals &amp; Offers
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.75rem' }}>
        <FilterBar sports={sports} cities={cities} />
      </div>

      {sectionTab === 'feed' ? (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <FeedComposer
            userRole={user?.role}
            availableGrounds={availableGrounds}
            isPending={createFeedMutation.isPending}
            onSubmitPost={(payload, onDone) => createFeedMutation.mutate({ payload, onDone })}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
            {[
              { key: 'all', label: 'All Feed' },
              { key: 'ground_owner', label: 'Ground Owner Posts' },
              { key: 'player', label: 'Player Posts' },
              { key: 'media', label: 'Reels & Photos' },
              { key: 'poll', label: 'Polls' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm ${feedFilter === f.key ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setFeedFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loadingFeed ? (
            <LoadingSkeleton height={220} />
          ) : displayedFeed.length === 0 ? (
            <EmptyState
              title="No Feed posts yet"
              description="Be the first Ground Owner or Player to share a reel, update, or poll!"
            />
          ) : (
            <div style={{ display: 'grid', gap: '1.15rem' }}>
              {displayedFeed.map((item) => (
                <FeedPostCard
                  key={item.id}
                  item={item}
                  currentUserId={user?.id}
                  onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
                  onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
                  onDelete={(id) => deleteFeedMutation.mutate(id)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <DealsPromoGrid
          posts={posts}
          cities={cities}
          postType={postType}
          cityFilter={cityFilter}
          onPostTypeChange={setPostType}
          onCityFilterChange={setCityFilter}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
        />
      )}
    </div>
  );
}
