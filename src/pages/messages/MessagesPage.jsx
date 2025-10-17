import React from 'react';
import ConversationList from '../../components/messages/ConversationList';
import ChatWindow from '../../components/messages/ChatWindow';
import { useMessaging } from '../../contexts/MessagingContext';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { MessageSquare } from 'lucide-react';

const MessagesPage = () => {
  const {
    conversations,
    activeConversation,
    selectConversation,
    loading
  } = useMessaging();

  if (loading && conversations.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-secondary-50 font-sans">
      {/* Conversation List Sidebar */}
      <div className="w-1/3 border-r border-secondary-200 bg-white flex flex-col">
        <ConversationList
          conversations={conversations}
          selectedConversation={activeConversation}
          onSelectConversation={selectConversation}
        />
      </div>

      {/* Chat Window */}
      <div className="w-2/3 flex flex-col">
        {activeConversation ? (
          <ChatWindow
            key={activeConversation.id} // Re-mount component when conversation changes
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-secondary-500">
            <MessageSquare className="h-24 w-24 mb-4" />
            <h2 className="text-2xl font-semibold text-secondary-800">Chào mừng đến với Tin nhắn</h2>
            <p className="max-w-sm mt-2">
              Chọn một cuộc trò chuyện từ danh sách bên trái để bắt đầu nhắn tin, hoặc tìm kiếm PT và bắt đầu kết nối.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesPage;
