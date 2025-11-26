import React from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Menu,
  X,
  BarChart3,
  Calendar,
  Users,
  Settings,
  LogOut,
  FileText,
  LayoutDashboard,
  Award,
  QrCode,
  DollarSign,
  UserCheck
} from 'lucide-react';
import { useState } from 'react';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'Kelola Event',
      path: '/admin/events',
      icon: Calendar
    },
    {
      name: 'Peserta',
      path: '/admin/participants',
      icon: Users
    },
    {
      name: 'Pengaturan',
      path: '/admin/settings',
      icon: Settings
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login/admin');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-8">
          <div className="space-y-1 px-4">
            <Link
              to="/admin/dashboard"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/dashboard'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <BarChart3 className="mr-3 h-4 w-4" />
              Dashboard
            </Link>

            <Link
              to="/admin/events"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname.startsWith('/admin/events')
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <Calendar className="mr-3 h-4 w-4" />
              Kelola Event
            </Link>

            <Link
              to="/admin/users"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/users'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <Users className="mr-3 h-4 w-4" />
              Manajemen Pengguna
            </Link>

            <Link
              to="/admin/participants"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/participants'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <UserCheck className="mr-3 h-4 w-4" />
              Data Peserta
            </Link>

            <Link
              to="/admin/certificates"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/certificates'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <Award className="mr-3 h-4 w-4" />
              Sertifikat
            </Link>

            <Link
              to="/admin/attendance"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/attendance'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <QrCode className="mr-3 h-4 w-4" />
              Kehadiran
            </Link>

            <Link
              to="/admin/payments"
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${location.pathname === '/admin/payments'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <DollarSign className="mr-3 h-4 w-4" />
              Pembayaran
            </Link>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200 px-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-md text-gray-400 hover:text-gray-600"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Admin Panel</h1>
            <div className="w-8"></div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
