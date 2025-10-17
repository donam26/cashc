// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
  },
  CLASSES: {
    LIST: '/classes',
    ENROLL: (id) => `/classes/${id}/enroll`,
    UNENROLL: (id) => `/classes/${id}/unenroll`,
    TEACHING: '/classes/teaching',
    ENROLLED: '/classes/enrolled',
  },
  APPOINTMENTS: {
    LIST: '/appointments',
    CREATE: '/appointments',
    UPDATE: (id) => `/appointments/${id}`,
    DELETE: (id) => `/appointments/${id}`,
    AVAILABLE_SLOTS: (providerId) => `/providers/${providerId}/available-slots`,
  },
  MESSAGING: {
    CONVERSATIONS: '/conversations',
    MESSAGES: '/messages',
    SEND: '/messages',
  },
  CHAT: {
    ROOMS: '/chat/rooms',
    MESSAGES: (roomId) => `/chat/rooms/${roomId}/messages`,
    SEND_MESSAGE: (roomId) => `/chat/rooms/${roomId}/messages`,
  },
};

// User Roles
export const USER_ROLES = {
  GUEST: 'guest',
  MEMBER: 'member',
  PT: 'pt',
  ADMIN: 'admin',
};

// Class Status
export const CLASS_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

// Appointment Status
export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

// Message Types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  CLASS_ENROLLMENT: 'class_enrollment',
  APPOINTMENT_BOOKING: 'appointment_booking',
  MESSAGE_RECEIVED: 'message_received',
  SYSTEM: 'system',
};
