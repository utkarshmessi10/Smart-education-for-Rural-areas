import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../store/store';
import {
  LayoutDashboard, BookOpen, Bot, Users, Shield,
  LogOut, Menu, X, Wifi, WifiOff, GraduationCap
} from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { lowBandwidth, toggleLowBandwidth, sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/resources', icon: BookOpen, label: 'Resources' },
    { to: '/ai-assistant', icon: Bot, label: 'AI Assistant' },
  ];

  if (user?.role === 'TEACHER' || user?.role === 'ADMIN') {
    navItems.push({ to: '/teacher', icon: Users, label: 'Teacher Panel' });
  }
  if (user?.role === 'ADMIN') {
    navItems.push({ to: '/admin', icon: Shield, label: 'Admin Panel' });
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-0 md:w-20'
        } bg-white border-r border-slate-200 transition-all duration-300 flex flex-col overflow-hidden fixed md:relative h-full z-30`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          {!lowBandwidth && <GraduationCap className="w-8 h-8 text-primary-600 flex-shrink-0" />}
          {sidebarOpen && (
            <div className="min-w-0">
              <h1 className="font-bold text-lg text-slate-800 truncate">SmartEdu</h1>
              <p className="text-xs text-slate-400">Rural Learning</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Low Bandwidth Toggle */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={toggleLowBandwidth}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              lowBandwidth
                ? 'bg-amber-50 text-amber-700'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {lowBandwidth ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
            {sidebarOpen && <span>{lowBandwidth ? 'Low Data ON' : 'Low Data Mode'}</span>}
          </button>
        </div>

        {/* User & Logout */}
        <div className="p-3 border-t border-slate-100">
          {sidebarOpen && (
            <div className="px-3 py-2 mb-2">
              <p className="text-sm font-semibold text-slate-700 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-4 flex-shrink-0">
          <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-slate-100 transition">
            {sidebarOpen ? <X className="w-5 h-5 text-slate-500" /> : <Menu className="w-5 h-5 text-slate-500" />}
          </button>
          <div className="flex-1" />
          {lowBandwidth && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full">
              <WifiOff className="w-3.5 h-3.5" />
              Low Data Mode
            </span>
          )}
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
            {user?.name?.charAt(0)}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}
    </div>
  );
}
