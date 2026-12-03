import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { machinesApi } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  Search, Monitor, RefreshCw, ChevronRight,
  Clock, Phone, MapPin, Wifi, WifiOff
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

const STATUS_FILTERS = ['all', 'active', 'trial', 'inactive', 'revoked'];

export default function MachinesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDark } = useTheme();

  const [machines, setMachines] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState(searchParams.get('search') || '');
  const [status,   setStatus]   = useState(searchParams.get('status') || 'all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (search.trim()) params.search = search.trim();
      if (status && status !== 'all') params.status = status;
      const { ok, data } = await machinesApi.list(params);
      if (ok) { setMachines(data.machines || []); setTotal(data.total || 0); }
    } finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => { load(); }, [status]);
  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search]);

  function handleStatusFilter(s) {
    setStatus(s);
    setSearchParams(p => {
      if (s === 'all') p.delete('status'); else p.set('status', s);
      return p;
    });
  }

  const isOnline = (last_seen) => last_seen && (Date.now() - last_seen) < 5 * 60 * 1000;

  const bg       = isDark ? 'bg-slate-950' : 'bg-slate-50';
  const card     = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200';
  const inputBg  = isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400';
  const textMain = isDark ? 'text-white' : 'text-slate-800';
  const textSub  = isDark ? 'text-slate-400' : 'text-slate-500';
  const divider  = isDark ? 'divide-slate-800' : 'divide-slate-100';
  const hoverRow = isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50';
  const thStyle  = isDark ? 'text-slate-500 border-slate-800' : 'text-slate-400 border-slate-200';
  const iconBg   = isDark ? 'bg-slate-800' : 'bg-slate-100';

  return (
    <div className={`p-4 sm:p-6 max-w-7xl mx-auto animate-in min-h-screen ${bg}`}>

      {/* Header */}
      <div className="flex items-center justify-between mb-5 sm:mb-6">
        <div className="min-w-0">
          <h1 className={`text-lg sm:text-2xl font-bold leading-tight truncate ${textMain}`}>Machines</h1>
          <p className={`text-xs sm:text-sm mt-0.5 ${textSub}`}>{total} registered stores</p>
        </div>
        <button
          onClick={load}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs sm:text-sm transition-colors flex-shrink-0 ml-3 ${
            isDark ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="relative">
          <Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSub}`} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by store name, owner, city, or HWID..."
            className={`w-full border rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-colors ${inputBg}`}
          />
        </div>
        <div className={`flex items-center gap-0.5 border rounded-xl p-1 ${card}`}>
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => handleStatusFilter(s)}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors text-center ${
                status === s
                  ? 'bg-brand-600 text-white'
                  : `${textSub} ${isDark ? 'hover:text-white hover:bg-slate-800' : 'hover:text-slate-800 hover:bg-slate-100'}`
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className={`border rounded-2xl overflow-hidden ${card}`}>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          </div>
        ) : machines.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Monitor size={32} className={`mx-auto mb-3 ${textSub}`} />
            <p className={`font-medium ${textSub}`}>No machines found</p>
            <p className={`text-sm mt-1 ${textSub}`}>Try adjusting your search or filter</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b ${thStyle}`}>
                    {['Store', 'HWID', 'Status', 'Expiry', 'Last Seen', ''].map(h => (
                      <th key={h} className={`text-left text-xs font-medium uppercase tracking-wider px-5 py-3.5 ${thStyle} ${
                        h === 'HWID' ? 'hidden md:table-cell' : ['Expiry','Last Seen'].includes(h) ? 'hidden lg:table-cell' : ''
                      }`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${divider}`}>
                  {machines.map(m => {
                    const online = isOnline(m.last_seen);
                    const daysLeft = m.license_expiry && !m.is_permanent
                      ? Math.ceil((m.license_expiry - Date.now()) / 86400000) : null;
                    return (
                      <tr key={m.hwid} onClick={() => navigate(`/machines/${encodeURIComponent(m.hwid)}`)}
                        className={`${hoverRow} cursor-pointer transition-colors`}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative flex-shrink-0">
                              <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center`}>
                                <Monitor size={16} className={textSub} />
                              </div>
                              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 ${
                                isDark ? 'border-slate-900' : 'border-white'
                              } ${online ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                            </div>
                            <div className="min-w-0">
                              <p className={`text-sm font-medium truncate max-w-[160px] ${textMain}`}>{m.shop_name}</p>
                              <p className={`text-xs truncate ${textSub}`}>{m.owner_name || m.city || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className={`text-xs font-mono px-2 py-1 rounded ${textSub} ${iconBg}`}>
                            {m.hwid?.slice(0, 16)}...
                          </span>
                        </td>
                        <td className="px-5 py-4"><Badge status={m.status} /></td>
                        <td className="px-5 py-4 hidden lg:table-cell">
                          {m.is_permanent ? (
                            <span className="text-xs text-emerald-500 font-medium">Permanent</span>
                          ) : m.license_expiry ? (
                            <div>
                              <p className={`text-sm font-medium ${
                                daysLeft !== null && daysLeft <= 7 ? 'text-amber-500' :
                                daysLeft !== null && daysLeft < 0 ? 'text-red-500' : textMain
                              }`}>
                                {daysLeft !== null && daysLeft < 0 ? 'Expired' : daysLeft !== null ? `${daysLeft}d left` : '—'}
                              </p>
                              <p className={`text-xs ${textSub}`}>{format(new Date(m.license_expiry), 'dd MMM yyyy')}</p>
                            </div>
                          ) : <span className={`text-xs ${textSub}`}>—</span>}
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell">
                          {m.last_seen ? (
                            <div className="flex items-center gap-1.5">
                              {online ? <Wifi size={13} className="text-emerald-500" /> : <WifiOff size={13} className={textSub} />}
                              <span className={`text-xs ${textSub}`}>{formatDistanceToNow(new Date(m.last_seen), { addSuffix: true })}</span>
                            </div>
                          ) : <span className={`text-xs ${textSub}`}>Never</span>}
                        </td>
                        <td className="px-5 py-4"><ChevronRight size={16} className={textSub} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className={`sm:hidden divide-y ${divider}`}>
              {machines.map(m => {
                const online = isOnline(m.last_seen);
                const daysLeft = m.license_expiry && !m.is_permanent
                  ? Math.ceil((m.license_expiry - Date.now()) / 86400000) : null;
                return (
                  <div key={m.hwid} onClick={() => navigate(`/machines/${encodeURIComponent(m.hwid)}`)}
                    className={`flex items-center gap-3 px-4 py-3.5 ${hoverRow} cursor-pointer transition-colors`}>
                    <div className="relative flex-shrink-0">
                      <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center`}>
                        <Monitor size={15} className={textSub} />
                      </div>
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border-2 ${
                        isDark ? 'border-slate-900' : 'border-white'
                      } ${online ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${textMain}`}>{m.shop_name}</p>
                      <div className={`flex flex-wrap gap-2 mt-0.5 text-xs ${textSub}`}>
                        {m.owner_name && <span>{m.owner_name}</span>}
                        {daysLeft !== null && (
                          <span className={daysLeft < 0 ? 'text-red-500' : daysLeft <= 7 ? 'text-amber-500' : textSub}>
                            {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`}
                          </span>
                        )}
                        {m.is_permanent && <span className="text-emerald-500">Permanent</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge status={m.status} />
                      <ChevronRight size={14} className={textSub} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
