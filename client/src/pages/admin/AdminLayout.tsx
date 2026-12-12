import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSiteConfig } from '../../context/SiteConfigContext';
import {
  LayoutDashboard,
  Home,
  MessageSquare,
  Sliders,
  ExternalLink,
  LogOut,
  Menu,
  X,
  User,
  ShieldCheck,
  Upload
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { config } = useSiteConfig();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Propiedades', path: '/admin/propiedades', icon: Home },
    { name: 'Importar WhatsApp', path: '/admin/importar', icon: Upload },
    { name: 'Consultas & Tasaciones', path: '/admin/consultas', icon: MessageSquare },
    { name: 'Editor del Sitio (CMS)', path: '/admin/configuracion', icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-[#F0EEE9] flex flex-col font-sans">
      {/* Topbar Superior */}
      <header className="bg-charcoal text-white border-b border-[#262626] h-16 flex items-center justify-between px-4 sm:px-6 z-30 sticky top-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-1.5 text-stone-light hover:text-white"
            aria-label="Toggle menú"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold tracking-[0.14em] uppercase text-white">
              {config?.name || 'HORACIO LORIA'}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] bg-bronze px-2 py-0.5 text-white font-medium">
              CMS Admin
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-stone-light hover:text-white transition-colors border border-white/20 px-3 py-1.5"
          >
            <span>Ver sitio web</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>

          <div className="flex items-center gap-2 text-xs text-stone-light border-l border-white/10 pl-4">
            <div className="w-7 h-7 rounded-full bg-bronze text-white flex items-center justify-center font-bold text-xs uppercase">
              {user?.name ? user.name.charAt(0) : 'A'}
            </div>
            <span className="hidden md:inline font-medium text-white">{user?.name || 'Admin'}</span>
          </div>

          <button
            onClick={handleLogout}
            title="Cerrar sesión"
            className="p-1.5 text-stone-light hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar Lateral */}
        <aside
          className={`fixed inset-y-0 left-0 pt-16 z-20 w-64 bg-charcoal border-r border-[#262626] transform transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 flex flex-col justify-between h-full">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C8C88] px-3 py-2 font-medium">
                Gestión Integral
              </span>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors ${
                      active
                        ? 'bg-bronze text-white font-semibold'
                        : 'text-stone-light hover:bg-[#262626] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="p-3 border-t border-[#262626] text-[11px] text-[#8C8C88]">
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-bronze" />
                <span className="font-medium text-stone-tag">Sesión Segura JWT</span>
              </div>
              <p className="truncate">{user?.email}</p>
            </div>
          </div>
        </aside>

        {/* Overlay Mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-10 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Contenido Principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
