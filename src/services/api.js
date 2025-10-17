import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Public API methods (no authentication required)
export const publicAPI = {
  getClasses: (params = {}) => api.get('/classes', { params }),
  getInstructors: (params = {}) => api.get('/instructors', { params }),
  getClass: (id) => api.get(`/classes/${id}`),
  getInstructor: (id) => api.get(`/instructors/${id}`),
};

// Classes API methods
export const classesAPI = {
  getClasses: (params = {}) => api.get('/classes', { params }),
  getMyClasses: () => api.get('/user/classes'),
  enrollClass: (classId) => api.post(`/classes/${classId}/enroll`),
  unenrollClass: (classId) => api.delete(`/classes/${classId}/enroll`),
  getClass: (id) => api.get(`/classes/${id}`),
};

// Video Call API methods
export const videoCallAPI = {
  getCallHistory: () => api.get('/video-calls/history'),
  initiateCall: (data) => api.post('/video-calls/initiate', data),
  acceptCall: (callId) => api.post(`/video-calls/${callId}/accept`),
  rejectCall: (callId) => api.post(`/video-calls/${callId}/reject`),
  endCall: (callId) => api.post(`/video-calls/${callId}/end`),
  getAgoraToken: (channelName, userId) => api.post('/video-calls/agora-token', {
    channel_name: channelName,
    user_id: userId
  }),
};

// Appointments API methods
export const appointmentsAPI = {
  getAppointments: (params = {}) => api.get('/appointments', { params }),
  getAppointment: (id) => api.get(`/appointments/${id}`),
  createAppointment: (data) => api.post('/appointments', data),
  updateAppointment: (id, data) => api.put(`/appointments/${id}`, data),
  cancelAppointment: (id) => api.delete(`/appointments/${id}`),
  getAvailableSlots: (instructorId, date) =>
    api.get(`/appointments/available-slots/${instructorId}/${date}`),
  rescheduleAppointment: (id, data) => api.post(`/appointments/${id}/reschedule`, data),
  confirmAppointment: (id) => api.post(`/appointments/${id}/confirm`),
  completeAppointment: (id, data) => api.post(`/appointments/${id}/complete`, data),
  markNoShow: (id) => api.post(`/appointments/${id}/no-show`),
};

// Authenticated API methods
export const authAPI = {
  // Auth endpoints
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),

  // User-specific endpoints
  getMyClasses: () => api.get('/user/classes'),
  enrollInClass: (classId) => api.post(`/classes/${classId}/enroll`),
  unenrollFromClass: (classId) => api.delete(`/classes/${classId}/enroll`),

  // Booking endpoints
  getBookings: () => api.get('/bookings'),
  createBooking: (data) => api.post('/bookings', data),
  cancelBooking: (id) => api.delete(`/bookings/${id}`),

  // Chat endpoints
  getMessages: (chatId) => api.get(`/chats/${chatId}/messages`),
  sendMessage: (chatId, message) => api.post(`/chats/${chatId}/messages`, message),
};

// Payment API methods
export const paymentAPI = {
  getPayments: (params = {}) => api.get('/payments', { params }),
  createPayment: (data) => api.post('/payments', data),
  getPaymentMethods: () => api.get('/payment-methods'),
  addPaymentMethod: (data) => api.post('/payment-methods', data),
  deletePaymentMethod: (id) => api.delete(`/payment-methods/${id}`),
  applyPromoCode: (data) => api.post('/promo-codes/apply', data),
  getPaymentHistory: (params = {}) => api.get('/payments/history', { params }),
};

// Social API methods
export const socialAPI = {
  // Posts
  getFeed: (params = {}) => api.get('/social/feed', { params }),
  createPost: (data) => api.post('/social/posts', data),
  updatePost: (id, data) => api.put(`/social/posts/${id}`, data),
  deletePost: (id) => api.delete(`/social/posts/${id}`),
  getPost: (id) => api.get(`/social/posts/${id}`),

  // Reactions
  addReaction: (postId, data) => api.post(`/social/posts/${postId}/reactions`, data),
  removeReaction: (postId) => api.delete(`/social/posts/${postId}/reactions`),

  // Comments
  getComments: (postId, params = {}) => api.get(`/social/posts/${postId}/comments`, { params }),
  createComment: (postId, data) => api.post(`/social/posts/${postId}/comments`, data),
  updateComment: (commentId, data) => api.put(`/social/comments/${commentId}`, data),
  deleteComment: (commentId) => api.delete(`/social/comments/${commentId}`),

  // Social Actions
  sharePost: (postId) => api.post(`/social/posts/${postId}/share`),
  savePost: (postId) => api.post(`/social/posts/${postId}/save`),
  unsavePost: (postId) => api.delete(`/social/posts/${postId}/save`),

  // Follow System
  followUser: (userId) => api.post(`/social/users/${userId}/follow`),
  unfollowUser: (userId) => api.delete(`/social/users/${userId}/follow`),
  getFollowers: (userId, params = {}) => api.get(`/social/users/${userId}/followers`, { params }),
  getFollowing: (userId, params = {}) => api.get(`/social/users/${userId}/following`, { params }),

  // Stories (future feature)
  getStories: (params = {}) => api.get('/social/stories', { params }),
  createStory: (data) => api.post('/social/stories', data),

  // Search & Discovery
  searchPosts: (query, params = {}) => api.get('/social/search/posts', { params: { q: query, ...params } }),
  searchUsers: (query, params = {}) => api.get('/social/search/users', { params: { q: query, ...params } }),
  getTrendingTopics: () => api.get('/social/trending'),
  getSuggestedUsers: (params = {}) => api.get('/social/suggestions/users', { params }),
};

// Messaging API methods
export const messagingAPI = {
  // Get all conversations for the current user
  getConversations: () => api.get('/conversations'),

  // Get messages for a specific conversation
  getMessages: (conversationId, page = 1) =>
    api.get(`/conversations/${conversationId}/messages?page=${page}`),

  // Send a new message
  sendMessage: (conversationId, messageData) =>
    api.post(`/conversations/${conversationId}/messages`, messageData),

  // Create a new conversation
  createConversation: (participantId) =>
    api.post('/conversations', { participant_id: participantId }),

  // Mark messages as read
  markAsRead: (conversationId) =>
    api.patch(`/conversations/${conversationId}/read`),

  // Upload file/image for message
  uploadMessageFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/messages/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Search conversations
  searchConversations: (query) =>
    api.get(`/conversations/search?q=${encodeURIComponent(query)}`),

  // Get online status of users
  getOnlineStatus: (userIds) =>
    api.post('/users/online-status', { user_ids: userIds })
};

export default api;
