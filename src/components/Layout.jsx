import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  LayoutDashboard, LogOut, Menu, X,
  Bell, CheckCircle2, Clock, ShieldOff,
  Monitor, AlertTriangle, Users,
  Gift, ChevronDown, ChevronUp, Tag,
  Sun, Moon,
} from 'lucide-react';

// ── Navigation Structure ───────────────────────────────────────────────────────
const NAV = [
  {
    section: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    ]
  },
  {
    section: 'Free Trial',
    color: 'emerald',
    items: [
      { to: '/trial-requests',  label: 'Received Requests', icon: Bell },
      { to: '/trial-approved',  label: 'Approved Trials',   icon: CheckCircle2 },
      { to: '/trial-expired',   label: 'Expired Trials',    icon: Clock },
    ]
  },
  {
    section: 'License',
    color: 'sky',
    items: [
      { to: '/active',          label: 'Active Pharmacies', icon: Monitor },
      { to: '/expiring-soon',   label: 'Expiring Soon',     icon: AlertTriangle },
      { to: '/all-machines',    label: 'All Machines',      icon: Users },
      { to: '/revoked',         label: 'Revoked',           icon: ShieldOff },
    ]
  },
  {
    section: 'Settings',
    color: 'violet',
    items: [
      { to: '/pricing', label: 'Pricing & Packages', icon: Tag },
    ]
  },
];

const SECTION_COLORS = {
  emerald: 'text-emerald-600',
  sky:     'text-sky-600',
  violet:  'text-violet-600',
};

export default function Layout() {
  const { email, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSections, setOpenSections] = useState({ 'Free Trial': true, 'License': true, 'Settings': true });

  function toggleSection(section) {
    setOpenSections(p => ({ ...p, [section]: !p[section] }));
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  // Shared sidebar nav content
  function SidebarContent({ mobile = false }) {
    return (
      <>
        {/* Logo */}
        <div className={`flex items-center justify-between px-4 h-16 border-b flex-shrink-0 ${
          isDark ? 'border-slate-700' : 'border-slate-200'
        }`}>
          {(!collapsed || mobile) ? (
            <img
              src="/nameimage/pharmaplus.png"
              alt="PharmaPlus"
              onClick={() => { if (!mobile) setCollapsed(true); }}
              className={`h-32 w-auto object-contain ${!mobile ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
            />
          ) : (
            <img
              src="/logo/pharmapluslogo.png"
              alt="PharmaPlus"
              onClick={() => setCollapsed(false)}
              className="w-8 h-8 object-contain cursor-pointer hover:opacity-80 transition-opacity"
            />
          )}
          {mobile && (
            <button onClick={closeMobile} className={`p-1.5 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-100'
            }`}>
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {NAV.map(({ section, color, items }) => (
            <div key={section}>
              {(!collapsed || mobile) && (
                <button
                  onClick={() => section !== 'Overview' && toggleSection(section)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 mb-1 ${
                    section === 'Overview' ? 'cursor-default' : `cursor-pointer rounded-lg ${
                      isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'
                    }`
                  }`}
                >
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    color ? SECTION_COLORS[color] : (isDark ? 'text-slate-400' : 'text-slate-400')
                  }`}>
                    {section}
                  </span>
                  {section !== 'Overview' && (
                    openSections[section]
                      ? <ChevronUp size={13} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
                      : <ChevronDown size={13} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
                  )}
                </button>
              )}

              {(section === 'Overview' || openSections[section] || (collapsed && !mobile)) && (
                <ul className="space-y-0.5">
                  {items.map(({ to, label, icon: Icon, end }) => (
                    <li key={to}>
                      <NavLink
                        to={to} end={end}
                        title={(collapsed && !mobile) ? label : undefined}
                        onClick={mobile ? closeMobile : undefined}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            (collapsed && !mobile) ? 'justify-center' : ''
                          } ${
                            isActive
                              ? 'bg-sky-500/10 text-sky-500 border border-sky-500/20'
                              : isDark
                                ? 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-100'
                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                          }`
                        }
                      >
                        <Icon size={17} className="flex-shrink-0" />
                        {(!collapsed || mobile) && <span className="truncate">{label}</span>}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}

              {section !== 'Settings' && (!collapsed || mobile) && (
                <div className={`my-2 border-t ${isDark ? 'border-slate-700/50' : 'border-slate-100'}`} />
              )}
            </div>
          ))}
        </nav>

        {/* Theme Toggle */}
        <div className={`border-t px-3 py-2 flex-shrink-0 ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          {(!collapsed || mobile) ? (
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {isDark
                ? <><Sun size={14} className="text-amber-400" /><span>Light Mode</span></>
                : <><Moon size={14} className="text-slate-500" /><span>Dark Mode</span></>
              }
            </button>
          ) : (
            <button
              onClick={toggleTheme}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
              className={`w-full flex justify-center p-2 rounded-lg transition-colors ${
                isDark ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}
        </div>

        {/* User footer */}
        <div className={`border-t p-3 flex-shrink-0 ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          {(!collapsed || mobile) ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                {email?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{email}</p>
                <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Admin</p>
              </div>
              <button onClick={handleLogout} title="Logout" className={`p-1.5 rounded-lg transition-colors ${
                isDark ? 'text-slate-400 hover:bg-red-900/30 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'
              }`}>
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} title="Logout" className={`w-full flex justify-center p-2 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-red-900/30 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'
            }`}>
              <LogOut size={17} />
            </button>
          )}
        </div>
      </>
    );
  }

  return (
    <div className={`flex h-screen overflow-hidden ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>

      {/* ── Desktop Sidebar ──────────────────────────────────────────────────── */}
      <aside className={`hidden md:flex ${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 flex-col transition-all duration-300 shadow-sm border-r ${
        isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
      }`}>
        <SidebarContent />
      </aside>

      {/* ── Mobile Overlay ───────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeMobile} />
          <aside className={`absolute left-0 top-0 h-full w-72 shadow-2xl flex flex-col z-50 ${
            isDark ? 'bg-slate-900' : 'bg-white'
          }`}>
            <SidebarContent mobile={true} />
          </aside>
        </div>
      )}

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar — theme toggle + mobile menu */}
        <header className={`flex items-center justify-between px-4 h-12 border-b flex-shrink-0 ${
          isDark
            ? 'bg-slate-900 border-slate-700'
            : 'bg-white border-slate-200 shadow-sm'
        }`}>
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(true)}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Menu size={20} />
          </button>

          {/* Mobile logo */}
          <div className="md:hidden flex items-center gap-2">
            <img src="/logo/pharmapluslogo.png" alt="PharmaPlus" className="w-6 h-6 object-contain" />
            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>PharmaPlus</span>
          </div>

          {/* Desktop spacer */}
          <div className="hidden md:block" />

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isDark
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 border border-slate-200'
            }`}
          >
            {isDark
              ? <><Sun size={14} className="text-amber-400" /> Light Mode</>
              : <><Moon size={14} className="text-slate-600" /> Dark Mode</>
            }
          </button>
        </header>

        <main className={`flex-1 overflow-y-auto ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
