import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Layouts
import AuthLayout from '../components/layout/AuthLayout';
import DashboardLayout from '../components/layout/DashboardLayout';

// Page Components (we will create these next)
// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// General Pages
import HomePage from '../pages/HomePage';
import ClassesPage from '../pages/classes/ClassesPage';
import AppointmentsPage from '../pages/appointments/AppointmentsPage';
import BookAppointmentPage from '../pages/appointments/BookAppointmentPage';
import BookWithTrainerPage from '../pages/appointments/BookWithTrainerPage';
import AppointmentPaymentPage from '../pages/appointments/AppointmentPaymentPage';
import AppointmentConfirmationPage from '../pages/appointments/AppointmentConfirmationPage';
import MessagesPage from '../pages/messages/MessagesPage';
import SocialPage from '../pages/social/SocialPage';
import VideoCallPage from '../pages/video-calls/VideoCallPage';
import PaymentsPage from '../pages/payments/PaymentsPage';

// Role-based Pages
import MemberDashboard from '../pages/dashboard/MemberDashboard';
import PtDashboard from '../pages/pt/PtDashboard';
import PtSchedule from '../pages/pt/PtSchedule';
import PtStudents from '../pages/pt/PtStudents';
import PtEarnings from '../pages/pt/PtEarnings';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminPTs from '../pages/admin/AdminPTs';
import AdminFinancial from '../pages/admin/AdminFinancial';
import AdminSettings from '../pages/admin/AdminSettings';

import ProtectedRoute from './ProtectedRoute';

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/classes" element={<ClassesPage />} />
      <Route path="/appointments/book" element={<BookAppointmentPage />} />
      <Route path="/appointments/book/:trainerId" element={<BookWithTrainerPage />} />

      {/* Authentication Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route 
        element={
          <ProtectedRoute isAllowed={isAuthenticated}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<MemberDashboard />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/appointments/:appointmentId/payment" element={<AppointmentPaymentPage />} />
        <Route path="/appointments/:appointmentId/confirmation" element={<AppointmentConfirmationPage />} />
        <Route path="/messaging" element={<MessagingPage />} />
        <Route path="/social" element={<SocialPage />} />
        <Route path="/video-calls" element={<VideoCallPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        
        {/* PT Routes */}
        <Route
          path="/pt/dashboard"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'pt'}>
              <PtDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pt/schedule"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'pt'}>
              <PtSchedule />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pt/students"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'pt'}>
              <PtStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pt/earnings"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'pt'}>
              <PtEarnings />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'admin'}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'admin'}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pts"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'admin'}>
              <AdminPTs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/financial"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'admin'}>
              <AdminFinancial />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute isAllowed={!!user && user.role === 'admin'}>
              <AdminSettings />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
