import React from 'react';
import { Button } from '../ui/Button';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/Avatar';
import { useSocial } from '../../contexts/SocialContext';
import { 
  Heart, 
  MessageCircle, 
  UserPlus, 
  Share, 
  Bell,
  X,
  Check
} from 'lucide-react';

const SocialNotifications = () => {
  const { realtimeNotifications, markAsRead, clearNotifications } = useSocial();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'reaction': return Heart;
      case 'comment': return MessageCircle;
      case 'follow': return UserPlus;
      case 'share': return Share;
      default: return Bell;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'reaction': return 'text-red-500 bg-red-50 border-red-200';
      case 'comment': return 'text-blue-500 bg-blue-50 border-blue-200';
      case 'follow': return 'text-green-500 bg-green-50 border-green-200';
      case 'share': return 'text-purple-500 bg-purple-50 border-purple-200';
      default: return 'text-secondary-600 bg-secondary-50 border-secondary-200';
    }
  };

  const getNotificationMessage = (notification) => {
    const { type, data } = notification;
    
    switch (type) {
      case 'reaction':
        return `${data.user?.name} đã thích bài đăng của bạn`;
      case 'comment':
        return `${data.user?.name} đã bình luận về bài đăng của bạn`;
      case 'follow':
        return `${data.user?.name} đã bắt đầu theo dõi bạn`;
      case 'share':
        return `${data.user?.name} đã chia sẻ bài đăng của bạn`;
      case 'new_post':
        return `${data.user?.name} đã đăng bài mới`;
      default:
        return 'Bạn có thông báo mới';
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));

    if (diffInMinutes < 1) return 'Vừa xong';
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} ngày trước`;
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    
    // Navigate to relevant content based on notification type
    const { type, data } = notification;
    
    switch (type) {
      case 'reaction':
      case 'comment':
      case 'share':
        if (data.post_id) {
          window.location.href = `/social/posts/${data.post_id}`;
        }
        break;
      case 'follow':
        if (data.user?.id) {
          window.location.href = `/profile/${data.user.id}`;
        }
        break;
      case 'new_post':
        window.location.href = '/social';
        break;
      default:
        break;
    }
  };

  if (realtimeNotifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg border border-secondary-200 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="h-4 w-4 text-secondary-600" />
            <span className="font-medium text-secondary-900">
              Thông báo ({realtimeNotifications.filter(n => !n.read).length})
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearNotifications}
              className="text-xs h-6 px-2"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {realtimeNotifications.slice(0, 5).map((notification) => {
        const Icon = getNotificationIcon(notification.type);
        const colorClasses = getNotificationColor(notification.type);

        return (
          <div
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
            className={`border rounded-lg p-4 shadow-lg backdrop-blur-sm cursor-pointer hover:shadow-xl transition-all ${colorClasses} ${
              notification.read ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {notification.data.user?.avatar ? (
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={notification.data.user.avatar} alt={notification.data.user.name} />
                    <AvatarFallback>{notification.data.user.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-current bg-opacity-20 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-current mb-1">
                  {getNotificationMessage(notification)}
                </p>
                
                {notification.data.content && (
                  <p className="text-xs opacity-75 line-clamp-2 mb-2">
                    "{notification.data.content}"
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <p className="text-xs opacity-75">
                    {formatTime(notification.timestamp)}
                  </p>
                  
                  {!notification.read && (
                    <div className="w-2 h-2 bg-current rounded-full"></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Show More */}
      {realtimeNotifications.length > 5 && (
        <div className="text-center">
          <Button
            variant="outline"
            size="sm"
            className="bg-white shadow-sm"
            onClick={() => window.location.href = '/notifications'}
          >
            Xem tất cả ({realtimeNotifications.length})
          </Button>
        </div>
      )}
    </div>
  );
};

export default SocialNotifications;
