import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

const SocialContext = createContext();

export const useSocial = () => {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
};

export const SocialProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [echo, setEcho] = useState(null);
  const [realtimeNotifications, setRealtimeNotifications] = useState([]);

  useEffect(() => {
    if (isAuthenticated && user && !echo) {
      const echoInstance = new Echo({
        broadcaster: 'reverb',
        key: process.env.REACT_APP_REVERB_APP_KEY,
        wsHost: process.env.REACT_APP_REVERB_HOST,
        wsPort: process.env.REACT_APP_REVERB_PORT,
        wssPort: process.env.REACT_APP_REVERB_PORT,
        forceTLS: (process.env.REACT_APP_REVERB_SCHEME || 'https') === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: `${process.env.REACT_APP_API_URL}/broadcasting/auth`,
        auth: {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        },
      });

      setEcho(echoInstance);

      // Listen on private user channel for notifications
      echoInstance.private(`notifications.${user.id}`)
        .listen('NewPostReaction', (e) => {
          handleRealtimeEvent('reaction', e);
        })
        .listen('NewPostComment', (e) => {
          handleRealtimeEvent('comment', e);
        })
        .listen('UserFollowed', (e) => {
          handleRealtimeEvent('follow', e);
        });

      // Listen on public channel for new posts (optional)
      echoInstance.channel('social-feed')
        .listen('NewPostCreated', (e) => {
          handleRealtimeEvent('new_post', e);
        });

      return () => {
        echoInstance.disconnect();
      };
    }
  }, [isAuthenticated, user, echo]);

  const handleRealtimeEvent = (type, data) => {
    const notification = {
      id: Date.now() + Math.random(),
      type,
      data,
      timestamp: new Date(),
      read: false,
    };
    setRealtimeNotifications(prev => [notification, ...prev]);
  };

  const markAsRead = (notificationId) => {
    setRealtimeNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const clearNotifications = () => {
    setRealtimeNotifications([]);
  };

  const value = {
    echo,
    realtimeNotifications,
    markAsRead,
    clearNotifications,
  };

  return (
    <SocialContext.Provider value={value}>
      {children}
    </SocialContext.Provider>
  );
};
