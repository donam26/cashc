import React, { createContext, useContext, useState, useEffect } from 'react';
import { appointmentsAPI } from '../services/api';
import { useAuth } from './AuthContext';

const AppointmentContext = createContext();

export const useAppointment = () => {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error('useAppointment must be used within AppointmentProvider');
  }
  return context;
};

export const AppointmentProvider = ({ children }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Appointment Status Constants
  const APPOINTMENT_STATUS = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
    NO_SHOW: 'no_show',
    RESCHEDULED: 'rescheduled'
  };

  // Fetch user appointments
  const fetchAppointments = async (params = {}) => {
    try {
      setLoading(true);
      const response = await appointmentsAPI.getAppointments(params);
      setAppointments(response.data.data || []);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Create new appointment
  const createAppointment = async (appointmentData) => {
    try {
      setLoading(true);
      const response = await appointmentsAPI.createAppointment(appointmentData);
      
      // Add to local state
      setAppointments(prev => [response.data, ...prev]);
      
      // Add notification
      addNotification({
        type: 'success',
        title: 'Đặt lịch thành công',
        message: 'Lịch hẹn của bạn đã được tạo và đang chờ thanh toán.',
        appointmentId: response.data.id
      });

      return response.data;
    } catch (error) {
      console.error('Failed to create appointment:', error);
      addNotification({
        type: 'error',
        title: 'Đặt lịch thất bại',
        message: error.response?.data?.message || 'Không thể tạo lịch hẹn. Vui lòng thử lại.'
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update appointment status
  const updateAppointmentStatus = async (appointmentId, status, additionalData = {}) => {
    try {
      const response = await appointmentsAPI.updateAppointment(appointmentId, {
        status,
        ...additionalData
      });

      // Update local state
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status, ...additionalData }
            : apt
        )
      );

      // Add appropriate notification
      const statusMessages = {
        [APPOINTMENT_STATUS.CONFIRMED]: {
          type: 'success',
          title: 'Lịch hẹn đã xác nhận',
          message: 'Thanh toán thành công. Lịch hẹn của bạn đã được xác nhận.'
        },
        [APPOINTMENT_STATUS.CANCELLED]: {
          type: 'info',
          title: 'Lịch hẹn đã hủy',
          message: 'Lịch hẹn đã được hủy thành công.'
        },
        [APPOINTMENT_STATUS.COMPLETED]: {
          type: 'success',
          title: 'Buổi hẹn hoàn thành',
          message: 'Cảm ơn bạn đã tham gia buổi hẹn!'
        }
      };

      if (statusMessages[status]) {
        addNotification({
          ...statusMessages[status],
          appointmentId
        });
      }

      return response.data;
    } catch (error) {
      console.error('Failed to update appointment status:', error);
      addNotification({
        type: 'error',
        title: 'Cập nhật thất bại',
        message: 'Không thể cập nhật trạng thái lịch hẹn.'
      });
      throw error;
    }
  };

  // Cancel appointment
  const cancelAppointment = async (appointmentId, reason = '') => {
    try {
      await appointmentsAPI.cancelAppointment(appointmentId);
      
      // Update local state
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: APPOINTMENT_STATUS.CANCELLED, cancellation_reason: reason }
            : apt
        )
      );

      addNotification({
        type: 'info',
        title: 'Lịch hẹn đã hủy',
        message: 'Lịch hẹn đã được hủy thành công.',
        appointmentId
      });

      return true;
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      addNotification({
        type: 'error',
        title: 'Hủy lịch thất bại',
        message: error.response?.data?.message || 'Không thể hủy lịch hẹn.'
      });
      throw error;
    }
  };

  // Reschedule appointment
  const rescheduleAppointment = async (appointmentId, newDateTime) => {
    try {
      const response = await appointmentsAPI.rescheduleAppointment(appointmentId, {
        scheduled_at: newDateTime
      });

      // Update local state
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, scheduled_at: newDateTime, status: APPOINTMENT_STATUS.CONFIRMED }
            : apt
        )
      );

      addNotification({
        type: 'success',
        title: 'Đổi lịch thành công',
        message: 'Lịch hẹn đã được chuyển sang thời gian mới.',
        appointmentId
      });

      return response.data;
    } catch (error) {
      console.error('Failed to reschedule appointment:', error);
      addNotification({
        type: 'error',
        title: 'Đổi lịch thất bại',
        message: 'Không thể đổi lịch hẹn. Vui lòng thử lại.'
      });
      throw error;
    }
  };

  // Add notification
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      read: false,
      ...notification
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Auto remove after 5 seconds for success/info notifications
    if (notification.type === 'success' || notification.type === 'info') {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, 5000);
    }
  };

  // Remove notification
  const removeNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Mark notification as read
  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Get upcoming appointments
  const getUpcomingAppointments = () => {
    const now = new Date();
    return appointments.filter(apt => {
      const appointmentDate = new Date(apt.scheduled_at);
      return appointmentDate > now && apt.status === APPOINTMENT_STATUS.CONFIRMED;
    }).sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
  };

  // Get appointment by ID
  const getAppointmentById = (id) => {
    return appointments.find(apt => apt.id === parseInt(id));
  };

  // Check if appointment can be cancelled
  const canCancelAppointment = (appointment) => {
    if (!appointment) return false;
    
    const appointmentDate = new Date(appointment.scheduled_at);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate - now) / (1000 * 60 * 60);
    
    return (
      appointment.status === APPOINTMENT_STATUS.CONFIRMED &&
      hoursUntilAppointment >= 24 // Can cancel if more than 24 hours away
    );
  };

  // Check if appointment can be rescheduled
  const canRescheduleAppointment = (appointment) => {
    if (!appointment) return false;
    
    const appointmentDate = new Date(appointment.scheduled_at);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate - now) / (1000 * 60 * 60);
    
    return (
      appointment.status === APPOINTMENT_STATUS.CONFIRMED &&
      hoursUntilAppointment >= 2 // Can reschedule if more than 2 hours away
    );
  };

  // Auto-refresh appointments every 5 minutes
  useEffect(() => {
    if (user) {
      fetchAppointments();
      
      const interval = setInterval(() => {
        fetchAppointments();
      }, 5 * 60 * 1000); // 5 minutes

      return () => clearInterval(interval);
    }
  }, [user]);

  const value = {
    // State
    appointments,
    loading,
    notifications,
    
    // Constants
    APPOINTMENT_STATUS,
    
    // Actions
    fetchAppointments,
    createAppointment,
    updateAppointmentStatus,
    cancelAppointment,
    rescheduleAppointment,
    
    // Notifications
    addNotification,
    removeNotification,
    markNotificationAsRead,
    clearAllNotifications,
    
    // Helpers
    getUpcomingAppointments,
    getAppointmentById,
    canCancelAppointment,
    canRescheduleAppointment,
  };

  return (
    <AppointmentContext.Provider value={value}>
      {children}
    </AppointmentContext.Provider>
  );
};
