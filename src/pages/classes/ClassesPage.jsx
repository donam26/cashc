import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import PublicClassesPage from './PublicClassesPage';
import AuthenticatedClassesPage from './AuthenticatedClassesPage';

const ClassesPage = () => {
  const { isAuthenticated } = useAuth();

  // Show public classes page for unauthenticated users
  // Show authenticated classes page for logged-in users
  return isAuthenticated ? <AuthenticatedClassesPage /> : <PublicClassesPage />;
};

export default ClassesPage;
