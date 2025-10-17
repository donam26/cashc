import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Home, Calendar, MessageSquare, Dumbbell, User, Shield, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';

const navLinks = {
  member: [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/classes', icon: Dumbbell, label: 'Classes' },
    { to: '/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/messaging', icon: MessageSquare, label: 'Messages' },
  ],
  pt: [
    { to: '/pt/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/pt/schedule', icon: Calendar, label: 'My Schedule' },
    { to: '/pt/students', icon: User, label: 'My Students' },
  ],
  admin: [
    { to: '/admin/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/admin/users', icon: User, label: 'Users' },
    { to: '/admin/classes', icon: Dumbbell, label: 'Classes' },
    { to: '/admin/settings', icon: Shield, label: 'Settings' },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role || 'member'; // Default to member for display
  const links = navLinks[role] || navLinks.member;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-secondary-200 flex flex-col">
      <div className="flex-1 py-6">
        <nav className="px-4 space-y-2">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center space-x-3 px-4 py-2 rounded-md text-sm font-medium',
                  isActive
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="p-4 border-t border-secondary-200">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-4 py-2 rounded-md text-sm font-medium text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
