import React from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAppointment } from '../../contexts/AppointmentContext';
import { 
  CheckCircle, 
  AlertCircle, 
  Info, 
  X, 
  Bell,
  Calendar,
  Clock
} from 'lucide-react';

const NotificationSystem = () => {
  const { 
    notifications, 
    removeNotification, 
    markNotificationAsRead,
    clearAllNotifications 
  } = useAppointment();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return CheckCircle;
      case 'error': return AlertCircle;
      case 'warning': return AlertCircle;
      case 'info': return Info;
      default: return Bell;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success': return 'text-green-600 bg-green-100 border-green-200';
      case 'error': return 'text-red-600 bg-red-100 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-secondary-600 bg-secondary-100 border-secondary-200';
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

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.slice(0, 5).map((notification) => {
        const Icon = getNotificationIcon(notification.type);
        const colorClasses = getNotificationColor(notification.type);

        return (
          <div
            key={notification.id}
            className={`border rounded-lg p-4 shadow-lg backdrop-blur-sm ${colorClasses} ${
              notification.read ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm mb-1">
                    {notification.title}
                  </h4>
                  <p className="text-sm opacity-90 line-clamp-2">
                    {notification.message}
                  </p>
                  <p className="text-xs opacity-75 mt-2">
                    {formatTime(notification.timestamp)}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-60 hover:opacity-100"
                onClick={() => removeNotification(notification.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {notification.appointmentId && (
              <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7 px-2"
                  onClick={() => {
                    window.location.href = `/appointments/${notification.appointmentId}`;
                  }}
                >
                  Xem chi tiết
                </Button>
              </div>
            )}
          </div>
        );
      })}

      {notifications.length > 5 && (
        <div className="text-center">
          <Button
            variant="outline"
            size="sm"
            className="bg-white shadow-sm"
            onClick={clearAllNotifications}
          >
            Xóa tất cả ({notifications.length})
          </Button>
        </div>
      )}
    </div>
  );
};

export default NotificationSystem;
