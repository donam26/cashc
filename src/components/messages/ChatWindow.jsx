import React, { useEffect, useRef } from 'react';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import { useMessaging } from '../../contexts/MessagingContext';
import { useAuth } from '../../contexts/AuthContext';
import { Phone, Video, MoreVertical, Check, CheckCheck, Clock, AlertCircle } from 'lucide-react';

const ChatWindow = () => {
  const { user } = useAuth();
  const { activeConversation, messages, loading, typingUsers, sendMessage } = useMessaging();
  const messagesEndRef = useRef(null);

  // Messages are now fetched by the context when a conversation is selected
  // useEffect(() => {
  //   fetchMessages();
  // }, [activeConversation.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (messageData) => {
    if (!activeConversation) return;

    try {
      await sendMessage(activeConversation.id, messageData);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatMessageTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const MessageBubble = ({ message }) => {
    const isOwnMessage = message.sender_id === user.id;
    const statusIcon = () => {
      switch (message.status) {
        case 'sent': return <Check className="h-3 w-3" />;
        case 'delivered': return <CheckCheck className="h-3 w-3" />;
        case 'read': return <CheckCheck className="h-3 w-3 text-blue-500" />;
        case 'sending': return <Clock className="h-3 w-3 animate-spin" />;
        case 'failed': return <AlertCircle className="h-3 w-3 text-red-500" />;
        default: return <Check className="h-3 w-3" />;
      }
    };

    const renderMessageContent = () => {
      if (message.type === 'image' && message.attachments?.length > 0) {
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm whitespace-pre-wrap">{message.content}</p>}
            <div className="grid grid-cols-2 gap-2 max-w-xs">
              {message.attachments.map((attachment, index) => (
                <img
                  key={index}
                  src={attachment.url}
                  alt={attachment.name}
                  className="rounded-lg max-h-48 object-cover cursor-pointer hover:opacity-90"
                  onClick={() => window.open(attachment.url, '_blank')}
                />
              ))}
            </div>
          </div>
        );
      } else if (message.type === 'file' && message.attachments?.length > 0) {
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm whitespace-pre-wrap">{message.content}</p>}
            {message.attachments.map((attachment, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:opacity-90 ${
                  isOwnMessage ? 'bg-primary-400' : 'bg-secondary-100'
                }`}
                onClick={() => window.open(attachment.url, '_blank')}
              >
                <div className={`p-1 rounded ${isOwnMessage ? 'bg-primary-300' : 'bg-secondary-200'}`}>
                  📎
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{attachment.name}</p>
                  <p className={`text-xs ${isOwnMessage ? 'text-primary-100' : 'text-secondary-500'}`}>
                    {attachment.size ? `${(attachment.size / 1024).toFixed(1)} KB` : 'File'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        );
      } else {
        return <p className="text-sm whitespace-pre-wrap">{message.content}</p>;
      }
    };

    return (
      <div className={`flex items-end gap-2 ${isOwnMessage ? 'justify-end' : ''}`}>
        {!isOwnMessage && (
          <img
            src={activeConversation.participant?.avatar || '/default-avatar.png'}
            alt="avatar"
            className="w-6 h-6 rounded-full"
          />
        )}
        <div
          className={`max-w-md p-3 rounded-2xl ${isOwnMessage
            ? 'bg-primary-500 text-white rounded-br-sm'
            : 'bg-white text-secondary-900 rounded-bl-sm shadow-sm'
          }`}
        >
          {renderMessageContent()}
          <div className={`flex items-center gap-1 text-xs mt-2 ${isOwnMessage ? 'text-primary-100' : 'text-secondary-400'}`}>
            <span>{formatMessageTime(message.created_at)}</span>
            {isOwnMessage && statusIcon()}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-secondary-100">
      {/* Chat Header */}
      <header className="flex items-center justify-between p-4 bg-white border-b border-secondary-200">
        <div className="flex items-center gap-3">
          <img
            src={activeConversation.participant?.avatar || '/default-avatar.png'}
            alt={activeConversation.participant?.name || 'User'}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h2 className="font-semibold text-secondary-900">{activeConversation.participant?.name || 'Unknown User'}</h2>
            <p className="text-sm text-secondary-500">
              {activeConversation.participant?.is_online ? 'Đang hoạt động' : 'Ngoại tuyến'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon"><Phone className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon"><Video className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5" /></Button>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {/* Typing Indicator */}
            {activeConversation && typingUsers[activeConversation.id] && typingUsers[activeConversation.id].length > 0 && (
              <TypingIndicator userName={typingUsers[activeConversation.id][0].name} />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Message Input */}
      <MessageInput onSendMessage={handleSendMessage} disabled={loading} />
    </div>
  );
};

export default ChatWindow;
