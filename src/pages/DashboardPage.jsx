import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { statsApi, machinesApi, trialRequestsApi } from '../api/client.js';
import {
  Monitor, CheckCircle2, Clock, ShieldOff, AlertTriangle,
  RefreshCw, Bell, Activity, Gift, ChevronRight,
  Phone, MapPin, Check, X, TrendingUp, Users
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats,     setStats]     = useState(null);
  const [trialReqs, setTrialReqs] = useState([]);
  const [expiring,  setExpiring]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [actioning, setActioning] = useState(null);
  const [toast,     setToast]     = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [sRes, tRes, eRes] = await Promise.all([
        statsApi.get(),
        trialRequestsApi.list('pending'),
        machinesApi.list({ status: 'active', expiring_soon: 1, limit: 5 }),
      ]);
      if (sRes.ok) setStats(sRes.data.stats);
      if (tRes.ok) setTrialReqs(tRes.data.requests || []);
      if (eRes.ok) {
        const now = Date.now();
        const soon = (eRes.data.machines || []).filter(m =>
          !m.is_permanent && m.license_expiry &&
          m.license_expiry > now &&
          m.license_expiry - now <= 7 * 86400000
        ).sort((a, b) => a.license_expiry - b.license_expiry).slice(0, 5);
        setExpiring(soon);
      }
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function showToast(msg, type = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleTrialAction(id, action) {
    setActioning(id + action);
    try {
      const fn = action === 'approve' ? trialRequestsApi.approve : trialRequestsApi.reject;
      const { ok } = await fn(id);
      if (ok) {
        showToast(action === 'approve' ? '✅ Trial approved!' : '❌ Request rejected.');
        setTrialReqs(p => p.filter(r => r.id !== id));
        load();
      }
    } finally { setActioning(null); }
  }

  if (loading && !stats) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-10 h-10 border-2 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium border ${
          toast.type === 'error'
            ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-700 dark:text-red-300'
            : 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
        }`}>{toast.msg}</div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">PharmaPlus license management</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-3 py-2 sm:px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-colors">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* FREE TRIAL SECTION */}
      <SectionLabel icon={Gift} label="Free Trial" color="emerald" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <StatCard label="Pending Requests" value={stats?.pending_trial_requests ?? 0}
          color="amber" icon={Bell} onClick={() => navigate('/trial-requests')}
          urgent={stats?.pending_trial_requests > 0} />
        <StatCard label="Active Trials" value={stats?.trial ?? 0}
          color="emerald" icon={CheckCircle2} onClick={() => navigate('/trial-approved')} />
        <StatCard label="Expired Trials" value={stats?.expired_trials ?? 0}
          color="slate" icon={Clock} onClick={() => navigate('/trial-expired')} />
        <StatCard label="New (7 days)" value={stats?.recent_reg_7d ?? 0}
          color="sky" icon={TrendingUp} sub="Fresh installs" />
      </div>

      {/* Pending Requests panel */}
      {trialReqs.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/40 rounded-2xl mb-6 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-amber-100 dark:border-amber-800/30 bg-amber-50/60 dark:bg-amber-900/10">
            <h3 className="text-sm font-bold text-amber-800 dark:text-amber-400 flex items-center gap-2">
              <Bell size={15} className="text-amber-500" />
              {trialReqs.length} Pending Request{trialReqs.length > 1 ? 's' : ''}
            </h3>
            <button onClick={() => navigate('/trial-requests')} className="text-xs text-amber-600 dark:text-amber-400 font-semibold hover:opacity-80">
              View All →
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {trialReqs.slice(0, 3).map(req => (
              <div key={req.id} className="px-4 sm:px-5 py-3 sm:py-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30 flex items-center justify-center flex-shrink-0">
                    <Bell size={16} className="text-amber-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{req.shop_name || 'Unknown Store'}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {req.phone && <span className="flex items-center gap-1"><Phone size={11} />{req.phone}</span>}
                      {req.city  && <span className="flex items-center gap-1"><MapPin size={11} />{req.city}</span>}
                      <span>{formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3 ml-12">
                  <button onClick={() => handleTrialAction(req.id, 'approve')} disabled={actioning !== null}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg disabled:opacity-50 transition-colors">
                    {actioning === req.id + 'approve' ? <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> : <Check size={12} />}
                    Approve
                  </button>
                  <button onClick={() => handleTrialAction(req.id, 'reject')} disabled={actioning !== null}
                    className="flex items-center gap-1 px-3 py-1.5 border border-red-200 dark:border-red-800/40 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 dark:text-red-400 text-xs font-semibold rounded-lg disabled:opacity-50 transition-colors">
                    <X size={12} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LICENSE SECTION */}
      <SectionLabel icon={Monitor} label="License" color="sky" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <StatCard label="Active Pharmacies" value={stats?.active ?? 0}
          color="sky" icon={CheckCircle2} onClick={() => navigate('/active')} />
        <StatCard label="Expiring Soon" value={stats?.expiring_soon ?? 0}
          color="amber" icon={AlertTriangle} onClick={() => navigate('/expiring-soon')}
          urgent={stats?.expiring_soon > 0} />
        <StatCard label="Revoked" value={stats?.revoked ?? 0}
          color="red" icon={ShieldOff} onClick={() => navigate('/revoked')} />
        <StatCard label="Total Machines" value={stats?.total ?? 0}
          color="slate" icon={Users} onClick={() => navigate('/all-machines')} />
      </div>

      {/* Bottom two-col */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Expiring Soon */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500" />
              Expiring Within 7 Days
            </h3>
            <button onClick={() => navigate('/expiring-soon')} className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:opacity-80 flex items-center gap-0.5">
              View All <ChevronRight size={13} />
            </button>
          </div>
          {expiring.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center px-5">
              <CheckCircle2 size={24} className="text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">All clear!</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">No licenses expiring soon.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {expiring.map(m => {
                const d = Math.ceil((m.license_expiry - Date.now()) / 86400000);
                return (
                  <div key={m.hwid} onClick={() => navigate(`/machines/${encodeURIComponent(m.hwid)}`)}
                    className="flex items-center gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
                    <div className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center flex-shrink-0 font-bold text-xs ${
                      d <= 2 ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40'
                             : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40'
                    }`}>
                      <span className="text-base leading-none">{d}</span>
                      <span>days</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{m.shop_name}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{m.phone || m.city || '—'}</p>
                    </div>
                    <ChevronRight size={15} className="text-slate-300 dark:text-slate-600 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Activity size={15} className="text-sky-500" />
              Quick Stats
            </h3>
          </div>
          <div className="p-4 sm:p-5 space-y-3">
            {[
              { label: 'Active in last 24 hours', value: stats?.active_24h ?? 0,    color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'New registrations (7d)',  value: stats?.recent_reg_7d ?? 0, color: 'text-sky-600 dark:text-sky-400',         bg: 'bg-sky-50 dark:bg-sky-900/20'         },
              { label: 'Inactive machines',       value: stats?.inactive ?? 0,      color: 'text-slate-600 dark:text-slate-300',     bg: 'bg-slate-100 dark:bg-slate-800'       },
              { label: 'Total machines ever',     value: stats?.total ?? 0,         color: 'text-sky-700 dark:text-sky-400',         bg: 'bg-sky-50 dark:bg-sky-900/20'         },
            ].map(({ label, value, color, bg }) => (
              <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <span className="text-sm text-slate-600 dark:text-slate-300 truncate mr-3">{label}</span>
                <span className={`text-lg font-bold flex-shrink-0 ${color} ${bg} px-3 py-0.5 rounded-lg`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ icon: Icon, label, color }) {
  const c = {
    emerald: 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40 bg-emerald-50 dark:bg-emerald-900/20',
    sky:     'text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800/40 bg-sky-50 dark:bg-sky-900/20',
  };
  return (
    <div className={`flex items-center gap-2 mb-3 px-3 py-1.5 rounded-xl border w-fit ${c[color]}`}>
      <Icon size={14} />
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </div>
  );
}

function StatCard({ label, value, color, icon: Icon, onClick, sub, urgent }) {
  const colors = {
    sky:     { bg: 'bg-sky-50 dark:bg-sky-900/20',         border: 'border-sky-200 dark:border-sky-800/40',         icon: 'text-sky-500',         val: 'text-sky-700 dark:text-sky-400'     },
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800/40', icon: 'text-emerald-500',     val: 'text-emerald-700 dark:text-emerald-400' },
    amber:   { bg: 'bg-amber-50 dark:bg-amber-900/20',     border: 'border-amber-200 dark:border-amber-800/40',     icon: 'text-amber-500',       val: 'text-amber-700 dark:text-amber-400'   },
    red:     { bg: 'bg-red-50 dark:bg-red-900/20',         border: 'border-red-200 dark:border-red-800/40',         icon: 'text-red-500',         val: 'text-red-700 dark:text-red-400'       },
    slate:   { bg: 'bg-slate-50 dark:bg-slate-800',        border: 'border-slate-200 dark:border-slate-700',        icon: 'text-slate-500',       val: 'text-slate-700 dark:text-slate-300'   },
  };
  const c = colors[color] || colors.slate;
  return (
    <div onClick={onClick} className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-5 shadow-sm cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all ${
      urgent ? 'border-amber-300 dark:border-amber-700/50 bg-amber-50/30 dark:bg-amber-900/10' : 'border-slate-200 dark:border-slate-700'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${c.bg} ${c.border}`}>
          <Icon size={17} className={c.icon} />
        </div>
        {urgent && value > 0 && (
          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
        )}
      </div>
      <p className={`text-2xl sm:text-3xl font-bold ${c.val}`}>{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium leading-tight">{label}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}
