import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Bell, User, LogOut, Search, Dumbbell, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/" className="flex items-center space-x-2">
            <Dumbbell className="h-8 w-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-primary-900">Healthy</h1>
          </Link>
        </div>

        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search for classes, trainers..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-secondary-200 bg-secondary-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-6 w-6" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
          </Button>

          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center space-x-2 p-2 rounded-full hover:bg-secondary-100 transition-colors"
            >
              <User className="h-8 w-8 rounded-full bg-secondary-200 text-secondary-600 p-1" />
              <span className="hidden md:inline text-sm font-medium text-secondary-900">
                {user?.name || 'User'}
              </span>
              <ChevronDown className={`h-4 w-4 text-secondary-600 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                <Link to="/profile" className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100">My Profile</Link>
                <Link to="/settings" className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100">Settings</Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-secondary-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
