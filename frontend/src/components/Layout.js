import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Clock, BookOpen, CheckSquare,
  BarChart3, LogOut, Zap, Users
} from 'lucide-react';

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
    <Icon size={18} />
    {label}
  </NavLink>
);

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon">⚡</div>
            <span className="logo-text">Study<span>Pulse</span></span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Main</div>
          <NavItem to="/home" icon={Users} label="Team" />
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/sessions" icon={Clock} label="Study Sessions" />
          <NavItem to="/subjects" icon={BookOpen} label="Subjects" />
          <NavItem to="/tasks" icon={CheckSquare} label="Tasks" />

          <div className="nav-section-label" style={{ marginTop: 16 }}>Insights</div>
          <NavItem to="/analytics" icon={BarChart3} label="Analytics" />
        </nav>

        <div className="sidebar-footer">
          <div className="user-card" onClick={handleLogout}>
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Click to logout</div>
            </div>
            <LogOut size={15} color="var(--text-3)" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
