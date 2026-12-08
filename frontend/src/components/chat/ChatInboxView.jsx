import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import LoadingSkeleton from '../ui/LoadingSkeleton';

import ConversationSidebar from './ConversationSidebar';
import ConversationHeader from './ConversationHeader';
import MessageBubbleList from './MessageBubbleList';
import MessageComposerBar from './MessageComposerBar';
import NewDirectChatModal from './NewDirectChatModal';
import NewCommunityGroupModal from './NewCommunityGroupModal';
import IssueCouponModal from './IssueCouponModal';

export default function ChatInboxView({ initialThreadId = null }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('chats');
  const [activeThreadId, setActiveThreadId] = useState(initialThreadId);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [draft, setDraft] = useState('');
  const [searchPeople, setSearchPeople] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: '', sport: 'Futsal', description: '' });

  const [couponOpen, setCouponOpen] = useState(false);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('15');
  const [couponNote, setCouponNote] = useState('');

  const bottomRef = useRef(null);
  const isOwner = user?.role === 'ground_owner';

  const { data: threads = [], isLoading: loadingThreads } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: chatApi.listThreads,
    refetchInterval: 5000,
  });

  const { data: groups = [], isLoading: loadingGroups } = useQuery({
    queryKey: ['community-groups'],
    queryFn: chatApi.listGroups,
    refetchInterval: 8000,
  });

  const { data: people = [] } = useQuery({
    queryKey: ['chat-people', searchPeople],
    queryFn: () => chatApi.searchPeople(searchPeople),
    enabled: newChatOpen,
  });

  useEffect(() => {
    if (initialThreadId) {
      setTab('chats');
      setActiveThreadId(initialThreadId);
    }
  }, [initialThreadId]);

  useEffect(() => {
    if (!activeThreadId && threads.length > 0) setActiveThreadId(threads[0].id);
  }, [threads, activeThreadId]);

  useEffect(() => {
    if (!activeGroupId && groups.length > 0) setActiveGroupId(groups[0].id);
  }, [groups, activeGroupId]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const activeGroup = groups.find((g) => g.id === activeGroupId) || null;

  const { data: messages = [] } = useQuery({
    queryKey: ['chat-messages', activeThreadId],
    queryFn: () => chatApi.listMessages(activeThreadId),
    enabled: Boolean(tab === 'chats' && activeThreadId),
    refetchInterval: 4000,
  });

  const { data: groupMessages = [] } = useQuery({
    queryKey: ['group-messages', activeGroupId],
    queryFn: () => chatApi.listGroupMessages(activeGroupId),
    enabled: Boolean(tab === 'groups' && activeGroupId),
    refetchInterval: 4000,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, groupMessages.length, tab]);

  const sendMutation = useMutation({
    mutationFn: (text) =>
      tab === 'chats'
        ? chatApi.sendMessage(activeThreadId, text)
        : chatApi.sendGroupMessage(activeGroupId, text),
    onSuccess: () => {
      setDraft('');
      if (tab === 'chats') {
        queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
        queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['group-messages', activeGroupId] });
      }
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not send message.'), 'error'),
  });

  const startDirectMutation = useMutation({
    mutationFn: (recipientId) => chatApi.startThread({ recipient_id: recipientId }),
    onSuccess: (thread) => {
      setNewChatOpen(false);
      setTab('chats');
      setActiveThreadId(thread.id);
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start chat.'), 'error'),
  });

  const createGroupMutation = useMutation({
    mutationFn: () => chatApi.createGroup(groupForm),
    onSuccess: (grp) => {
      setNewGroupOpen(false);
      setGroupForm({ name: '', sport: 'Futsal', description: '' });
      setTab('groups');
      setActiveGroupId(grp.id);
      queryClient.invalidateQueries({ queryKey: ['community-groups'] });
      pushToast(`Group "${grp.name}" created!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not create group.'), 'error'),
  });

  const joinGroupMutation = useMutation({
    mutationFn: (id) => chatApi.toggleJoinGroup(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-groups'] }),
  });

  const issueCouponMutation = useMutation({
    mutationFn: () =>
      chatApi.issueCoupon(activeThreadId, {
        discount_type: discountType,
        discount_value: discountValue,
        note: couponNote,
      }),
    onSuccess: (res) => {
      setCouponOpen(false);
      setCouponNote('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
      pushToast(`Coupon ${res.coupon.code} sent!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not issue coupon.'), 'error'),
  });

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    pushToast(`Copied coupon code ${code}`, 'success');
  };

  if (loadingThreads || loadingGroups) return <LoadingSkeleton height={360} />;

  const activeItems = tab === 'chats' ? messages : groupMessages;

  return (
    <div className="surface-card as-chat-shell">
      <ConversationSidebar
        tab={tab}
        onTabChange={setTab}
        threads={threads}
        groups={groups}
        activeThreadId={activeThreadId}
        activeGroupId={activeGroupId}
        currentUserId={user?.id}
        onSelectThread={setActiveThreadId}
        onSelectGroup={setActiveGroupId}
        onOpenNewChat={() => setNewChatOpen(true)}
        onOpenNewGroup={() => setNewGroupOpen(true)}
      />

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: 540 }}>
        {(tab === 'chats' && activeThread) || (tab === 'groups' && activeGroup) ? (
          <>
            <ConversationHeader
              tab={tab}
              activeThread={activeThread}
              activeGroup={activeGroup}
              currentUserId={user?.id}
              isOwner={isOwner}
              onOpenCouponModal={() => setCouponOpen(true)}
              onToggleJoinGroup={(id) => joinGroupMutation.mutate(id)}
            />

            <MessageBubbleList
              items={activeItems}
              currentUserId={user?.id}
              onCopyCode={handleCopyCode}
              bottomRef={bottomRef}
            />

            <MessageComposerBar
              draft={draft}
              onDraftChange={setDraft}
              onSend={(text) => sendMutation.mutate(text)}
              sending={sendMutation.isPending}
            />
          </>
        ) : (
          <div style={{ margin: 'auto', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Select a chat or click <strong>New Direct Message</strong> / <strong>Create Group</strong> to begin.
          </div>
        )}
      </div>

      <NewDirectChatModal
        isOpen={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        searchPeople={searchPeople}
        onSearchChange={setSearchPeople}
        people={people}
        onStartDirect={(id) => startDirectMutation.mutate(id)}
      />

      <NewCommunityGroupModal
        isOpen={newGroupOpen}
        onClose={() => setNewGroupOpen(false)}
        groupForm={groupForm}
        onChangeForm={setGroupForm}
        onSubmit={() => createGroupMutation.mutate()}
        pending={createGroupMutation.isPending}
      />

      <IssueCouponModal
        isOpen={couponOpen}
        onClose={() => setCouponOpen(false)}
        discountType={discountType}
        onDiscountTypeChange={setDiscountType}
        discountValue={discountValue}
        onDiscountValueChange={setDiscountValue}
        couponNote={couponNote}
        onCouponNoteChange={setCouponNote}
        onSubmit={() => issueCouponMutation.mutate()}
        pending={issueCouponMutation.isPending}
      />
    </div>
  );
}
