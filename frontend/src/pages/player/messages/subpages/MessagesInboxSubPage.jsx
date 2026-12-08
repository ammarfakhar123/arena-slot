import { useLocation } from 'react-router-dom';
import ChatInboxView from '../../../../components/chat/ChatInboxView';

export default function MessagesInboxSubPage() {
  const location = useLocation();
  const initialThreadId = location.state?.threadId || null;

  return <ChatInboxView initialThreadId={initialThreadId} />;
}
