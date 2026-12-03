import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { machinesApi } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import {
  Search, Monitor, RefreshCw, ChevronRight,
  Wifi, WifiOff
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

const STATUS_FILTERS = ['all', 'active', 'trial', 'inactive', 'revoked'];

export default function MachinesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [machines,   setMachines]   = useState([]);
  const [allMachines, setAllMachines] = useState([]); // full list for permanent filter
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState(searchParams.get('search') || '');
  const [status,     setStatus]     = useState(searchParams.get('status') || 'all');
  const [permanent,  setPermanent]  = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (search.trim()) params.search = search.trim();
      if (status && status !== 'all') params.status = status;
      const { ok, data } = await machinesApi.list(params);
      if (ok) {
        const list = data.machines || [];
        setAllMachines(list);
        setTotal(data.total || 0);
      }
    } finally { setLoading(false); }
  }, [search, status]);

  // Apply permanent filter on top of list
  useEffect(() => {
    if (permanent) {
      setMachines(allMachines.filter(m => m.is_permanent === 1));
    } else {
      setMachines(allMachines);
    }
  }, [allMachines, permanent]);

  useEffect(() => { load(); }, [status]);
  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search]);

  function handleStatusFilter(s) {
    setStatus(s);
    setPermanent(false); // permanent reset when status changes
    setSearchParams(p => {
      if (s === 'all') p.delete('status'); else p.set('status', s);
      return p;
    });
  }

  function handlePermanentFilter() {
    setPermanent(p => !p);
    if (!permanent && status !== 'all') {
      setStatus('all');
      setSearchParams(p => { p.delete('status'); return p; });
    }
  }

  const isOnline = (last_seen) => last_seen && (Date.now() - last_seen) < 5 * 60 * 1000;

  return (
    <div className="page-bg min-h-screen p-4 sm:p-6 max-w-7xl mx-auto animate-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-5 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold leading-tight truncate text-main">Machines</h1>
          <p className="text-xs sm:text-sm mt-0.5 text-sub">{total} registered stores</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border card-bg text-xs sm:text-sm text-sub transition-colors flex-shrink-0 ml-3 hover:opacity-80"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-sub" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by store name, owner, city, or HWID..."
            className="input-cls w-full border rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-2">
          {/* Status filters */}
          <div className="flex-1 card-bg flex items-center gap-0.5 border rounded-xl p-1">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => handleStatusFilter(s)}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors text-center ${
                  status === s && !permanent
                    ? 'bg-brand-600 text-white'
                    : 'text-sub hover:opacity-80'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          {/* Permanent filter button */}
          <button
            onClick={handlePermanentFilter}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${
              permanent
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'card-bg text-sub hover:opacity-80'
            }`}
          >
            ♾ Permanent
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="card-bg border rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          </div>
        ) : machines.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Monitor size={32} className="text-sub mx-auto mb-3" />
            <p className="font-medium text-sub">No machines found</p>
            <p className="text-sm mt-1 text-sub">Try adjusting your search or filter</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b divider bg-slate-50 dark:bg-slate-800/60">
                    <th className="text-left text-xs font-bold uppercase tracking-wider px-5 py-3.5 text-slate-500 dark:text-slate-300">Store</th>
                    <th className="text-left text-xs font-bold uppercase tracking-wider px-5 py-3.5 text-slate-500 dark:text-slate-300 hidden md:table-cell">HWID</th>
                    <th className="text-left text-xs font-bold uppercase tracking-wider px-5 py-3.5 text-slate-500 dark:text-slate-300">Status</th>
                    <th className="text-left text-xs font-bold uppercase tracking-wider px-5 py-3.5 text-slate-500 dark:text-slate-300 hidden lg:table-cell">Expiry</th>
                    <th className="text-left text-xs font-bold uppercase tracking-wider px-5 py-3.5 text-slate-500 dark:text-slate-300 hidden lg:table-cell">Last Seen</th>
                    <th className="px-5 py-3.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divider">
                  {machines.map(m => {
                    const online = isOnline(m.last_seen);
                    const daysLeft = m.license_expiry && !m.is_permanent
                      ? Math.ceil((m.license_expiry - Date.now()) / 86400000) : null;
                    return (
                      <tr key={m.hwid}
                        onClick={() => navigate(`/machines/${encodeURIComponent(m.hwid)}`)}
                        className="row-hover cursor-pointer transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative flex-shrink-0">
                              <div className="card-bg2 w-9 h-9 rounded-lg border flex items-center justify-center">
                                <Monitor size={16} className="text-sub" />
                              </div>
                              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
                                online ? 'bg-emerald-400' : 'bg-slate-400'
                              }`} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate max-w-[160px] text-main">{m.shop_name}</p>
                              <p className="text-xs truncate text-sub">{m.owner_name || m.city || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="text-xs font-mono px-2 py-1 rounded card-bg2 border text-sub">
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
                                daysLeft !== null && daysLeft < 0 ? 'text-red-500' : 'text-main'
                              }`}>
                                {daysLeft !== null && daysLeft < 0 ? 'Expired' : daysLeft !== null ? `${daysLeft}d left` : '—'}
                              </p>
                              <p className="text-xs text-sub">{format(new Date(m.license_expiry), 'dd MMM yyyy')}</p>
                            </div>
                          ) : <span className="text-xs text-sub">—</span>}
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell">
                          {m.last_seen ? (
                            <div className="flex items-center gap-1.5">
                              {online
                                ? <Wifi size={13} className="text-emerald-500" />
                                : <WifiOff size={13} className="text-sub" />
                              }
                              <span className="text-xs text-sub">
                                {formatDistanceToNow(new Date(m.last_seen), { addSuffix: true })}
                              </span>
                            </div>
                          ) : <span className="text-xs text-sub">Never</span>}
                        </td>
                        <td className="px-5 py-4">
                          <ChevronRight size={16} className="text-sub" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divider">
              {machines.map(m => {
                const online = isOnline(m.last_seen);
                const daysLeft = m.license_expiry && !m.is_permanent
                  ? Math.ceil((m.license_expiry - Date.now()) / 86400000) : null;
                return (
                  <div key={m.hwid}
                    onClick={() => navigate(`/machines/${encodeURIComponent(m.hwid)}`)}
                    className="flex items-center gap-3 px-4 py-3.5 row-hover cursor-pointer transition-colors">
                    <div className="relative flex-shrink-0">
                      <div className="card-bg2 border w-9 h-9 rounded-lg flex items-center justify-center">
                        <Monitor size={15} className="text-sub" />
                      </div>
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border-2 border-white dark:border-slate-900 ${
                        online ? 'bg-emerald-400' : 'bg-slate-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate text-main">{m.shop_name}</p>
                      <div className="flex flex-wrap gap-2 mt-0.5 text-xs text-sub">
                        {m.owner_name && <span>{m.owner_name}</span>}
                        {daysLeft !== null && (
                          <span className={daysLeft < 0 ? 'text-red-500' : daysLeft <= 7 ? 'text-amber-500' : 'text-sub'}>
                            {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`}
                          </span>
                        )}
                        {m.is_permanent && <span className="text-emerald-500">Permanent</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge status={m.status} />
                      <ChevronRight size={14} className="text-sub" />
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
