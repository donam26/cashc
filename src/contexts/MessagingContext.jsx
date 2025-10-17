import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { messagingAPI } from '../services/api';
import Echo from 'laravel-echo';

const MessagingContext = createContext();

export const useMessaging = () => {
  const context = useContext(MessagingContext);
  if (!context) {
    throw new Error('useMessaging must be used within a MessagingProvider');
  }
  return context;
};

export const MessagingProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [echo, setEcho] = useState(null);
  const [typingUsers, setTypingUsers] = useState({}); // { conversationId: [user1, user2] }

  // Initialize WebSocket connection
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

      // Listen for incoming messages on the user's private channel
      echoInstance.private(`user.${user.id}`)
        .listen('.message.sent', (event) => {
          handleIncomingMessage(event.message);
        })
        .listen('.user.typing', (event) => {
          handleTypingEvent(event);
        })
        .listen('.user.stopped-typing', (event) => {
          handleStoppedTypingEvent(event);
        });

      return () => {
        echoInstance.disconnect();
      };
    }
  }, [isAuthenticated, user, echo]);

  // Fetch initial conversations
  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await messagingAPI.getConversations();
      setConversations(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
    }
  }, [isAuthenticated, fetchConversations]);

  const handleIncomingMessage = (message) => {
    // Update conversation list
    setConversations(prev => {
      const convoIndex = prev.findIndex(c => c.id === message.conversation_id);
      if (convoIndex > -1) {
        const updatedConvo = { ...prev[convoIndex], last_message: message, unread_count: (prev[convoIndex].unread_count || 0) + 1 };
        const restConvos = prev.filter(c => c.id !== message.conversation_id);
        return [updatedConvo, ...restConvos];
      } else {
        // If it's a new conversation, fetch it and add to the list
        fetchConversations();
        return prev;
      }
    });

    // If the message belongs to the active conversation, add it to the messages state
    if (activeConversation && activeConversation.id === message.conversation_id) {
      setMessages(prev => [...prev, message]);
    }
  };

  const handleTypingEvent = (event) => {
    const { conversation_id, user: typingUser } = event;
    setTypingUsers(prev => ({
      ...prev,
      [conversation_id]: [...(prev[conversation_id] || []), typingUser]
    }));
  };

  const handleStoppedTypingEvent = (event) => {
    const { conversation_id, user: stoppedUser } = event;
    setTypingUsers(prev => ({
      ...prev,
      [conversation_id]: (prev[conversation_id] || []).filter(u => u.id !== stoppedUser.id)
    }));
  };

  const sendTypingIndicator = (conversationId) => {
    if (echo && activeConversation) {
      echo.private(`conversation.${conversationId}`)
        .whisper('typing', { user });
    }
  };

  const stopTypingIndicator = (conversationId) => {
    if (echo && activeConversation) {
      echo.private(`conversation.${conversationId}`)
        .whisper('stopped-typing', { user });
    }
  };

  const selectConversation = async (conversation) => {
    try {
      setLoading(true);
      setActiveConversation(conversation);
      const response = await messagingAPI.getMessages(conversation.id);
      setMessages(response.data.data || []);
      
      // Mark as read
      await messagingAPI.markAsRead(conversation.id);
      setConversations(prev => 
        prev.map(c => c.id === conversation.id ? { ...c, unread_count: 0 } : c)
      );
    } catch (error) {
      console.error('Failed to select conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (conversationId, messageData) => {
    try {
      const response = await messagingAPI.sendMessage(conversationId, messageData);
      const sentMessage = response.data.data;
      setMessages(prev => [...prev, sentMessage]);
      // Update conversation list with the new last message
      setConversations(prev => 
        prev.map(c => c.id === conversationId ? { ...c, last_message: sentMessage } : c)
      );
      return sentMessage;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  };

  const value = {
    conversations,
    activeConversation,
    messages,
    loading,
    typingUsers,
    selectConversation,
    sendMessage,
    sendTypingIndicator,
    stopTypingIndicator,
  };

  return (
    <MessagingContext.Provider value={value}>
      {children}
    </MessagingContext.Provider>
  );
};
