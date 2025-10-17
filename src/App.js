import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { MessagingProvider } from './contexts/MessagingContext';
import { SocialProvider } from './contexts/SocialContext';
import AppRoutes from './routes/AppRoutes';
import './styles/globals.css';

function App() {
  return (
    <AuthProvider>
      <MessagingProvider>
        <SocialProvider>
          <Router>
            <div className="App">
              <AppRoutes />
            </div>
          </Router>
        </SocialProvider>
      </MessagingProvider>
    </AuthProvider>
  );
}

export default App;
