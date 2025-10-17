import React from 'react';

const TypingIndicator = ({ userName }) => {
  return (
    <div className="flex items-end gap-2 mb-4">
      <img 
        src="/default-avatar.png" 
        alt="avatar" 
        className="w-6 h-6 rounded-full"
      />
      <div className="bg-white text-secondary-900 rounded-2xl rounded-bl-sm shadow-sm p-3 max-w-md">
        <div className="flex items-center gap-1">
          <span className="text-sm text-secondary-600">{userName} đang nhập</span>
          <div className="flex gap-1 ml-2">
            <div className="w-2 h-2 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-secondary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
