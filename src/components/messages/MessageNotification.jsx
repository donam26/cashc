import React, { useState, useEffect } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';

const MessageNotification = ({ message, onClose, onNavigate }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, 5000); // Auto close after 5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Wait for animation to complete
  };

  const handleClick = () => {
    onNavigate(message.conversation_id);
    handleClose();
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div 
        className="bg-white rounded-lg shadow-lg border border-secondary-200 p-4 max-w-sm cursor-pointer hover:shadow-xl transition-shadow"
        onClick={handleClick}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <img
              src={message.sender?.avatar || '/default-avatar.png'}
              alt={message.sender?.name || 'User'}
              className="w-10 h-10 rounded-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm font-semibold text-secondary-900 truncate">
                {message.sender?.name || 'Unknown User'}
              </h4>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-secondary-400 hover:text-secondary-600"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-secondary-600 truncate">
              {message.type === 'image' ? '📷 Gửi một hình ảnh' :
               message.type === 'file' ? '📎 Gửi một tệp đính kèm' :
               message.content}
            </p>
            <div className="flex items-center gap-1 mt-2">
              <MessageCircle className="h-3 w-3 text-primary-500" />
              <span className="text-xs text-primary-500">Nhấn để trả lời</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageNotification;
