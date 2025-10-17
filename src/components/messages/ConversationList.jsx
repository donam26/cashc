import React, { useState } from 'react';
import { Search, MessageCircle, Clock, Filter } from 'lucide-react';
import SearchMessages from './SearchMessages';
import { Button } from '../ui/Button';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

const ConversationList = ({ conversations, selectedConversation, onSelectConversation }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  const filteredConversations = conversations.filter(conversation =>
    conversation.participant?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInHours = (now - date) / (1000 * 60 * 60);
      
      if (diffInHours < 24) {
        return formatDistanceToNow(date, { addSuffix: true, locale: vi });
      } else {
        return date.toLocaleDateString('vi-VN', { 
          day: '2-digit', 
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
    } catch (error) {
      return '';
    }
  };

  const truncateMessage = (message, maxLength = 50) => {
    if (!message) return 'Không có tin nhắn';
    return message.length > maxLength ? `${message.substring(0, maxLength)}...` : message;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-secondary-200">
        <h1 className="text-xl font-semibold text-secondary-900 mb-3">Tin nhắn</h1>
        
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Tìm kiếm cuộc trò chuyện..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowAdvancedSearch(true)}
            className="flex-shrink-0"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <MessageCircle className="h-12 w-12 text-secondary-300 mb-3" />
            <p className="text-secondary-500">
              {searchTerm ? 'Không tìm thấy cuộc trò chuyện nào' : 'Chưa có cuộc trò chuyện nào'}
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => onSelectConversation(conversation)}
              className={`flex items-center p-4 hover:bg-secondary-50 cursor-pointer border-b border-secondary-100 transition-colors ${
                selectedConversation?.id === conversation.id ? 'bg-primary-50 border-primary-200' : ''
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0 mr-3">
                <img
                  src={conversation.participant?.avatar || '/default-avatar.png'}
                  alt={conversation.participant?.name || 'User'}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {/* Online Status Indicator */}
                {conversation.participant?.is_online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>

              {/* Conversation Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-medium text-secondary-900 truncate">
                    {conversation.participant?.name || 'Unknown User'}
                  </h3>
                  <div className="flex items-center text-xs text-secondary-500">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTime(conversation.last_message?.created_at)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <p className="text-sm text-secondary-600 truncate">
                    {conversation.last_message?.type === 'image' ? '📷 Hình ảnh' :
                     conversation.last_message?.type === 'file' ? '📎 Tệp đính kèm' :
                     truncateMessage(conversation.last_message?.content)}
                  </p>
                  
                  {/* Unread Count */}
                  {conversation.unread_count > 0 && (
                    <span className="bg-primary-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                      {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Advanced Search Modal */}
      <SearchMessages
        isOpen={showAdvancedSearch}
        onClose={() => setShowAdvancedSearch(false)}
      />
    </div>
  );
};

export default ConversationList;
