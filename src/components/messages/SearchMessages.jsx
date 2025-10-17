import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Clock, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { messagingAPI } from '../../services/api';
import { useMessaging } from '../../contexts/MessagingContext';

const SearchMessages = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { selectConversation } = useMessaging();
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  const performSearch = async () => {
    try {
      setLoading(true);
      const response = await messagingAPI.searchConversations(searchQuery);
      setSearchResults(response.data.data || []);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (conversation) => {
    selectConversation(conversation);
    onClose();
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-secondary-200">
          <Search className="h-5 w-5 text-secondary-400" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Tìm kiếm tin nhắn, người dùng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 text-lg outline-none"
          />
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-96">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="divide-y divide-secondary-100">
              {searchResults.map((result) => (
                <div
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className="p-4 hover:bg-secondary-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={result.participant?.avatar || '/default-avatar.png'}
                      alt={result.participant?.name || 'User'}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <User className="h-4 w-4 text-secondary-400" />
                        <h3 className="font-medium text-secondary-900 truncate">
                          {result.participant?.name || 'Unknown User'}
                        </h3>
                      </div>
                      {result.matched_message && (
                        <p className="text-sm text-secondary-600 truncate">
                          {result.matched_message.content}
                        </p>
                      )}
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3 text-secondary-400" />
                        <span className="text-xs text-secondary-500">
                          {formatTime(result.last_message?.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : searchQuery.trim() && !loading ? (
            <div className="flex flex-col items-center justify-center py-8 text-secondary-500">
              <Search className="h-12 w-12 mb-3" />
              <p>Không tìm thấy kết quả nào</p>
              <p className="text-sm">Thử tìm kiếm với từ khóa khác</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-secondary-500">
              <Search className="h-12 w-12 mb-3" />
              <p>Nhập từ khóa để tìm kiếm</p>
              <p className="text-sm">Tìm kiếm tin nhắn, tên người dùng...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchMessages;
