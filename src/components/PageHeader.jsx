import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function PageHeader({ icon: Icon, title, subtitle, color = 'sky', onRefresh, loading, children }) {
  const colors = {
    sky:     'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-700/40 text-sky-600 dark:text-sky-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700/40 text-emerald-600 dark:text-emerald-400',
    amber:   'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700/40 text-amber-600 dark:text-amber-400',
    red:     'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700/40 text-red-600 dark:text-red-400',
    slate:   'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300',
  };

  const titleColors = {
    sky:     'text-sky-700 dark:text-sky-300',
    emerald: 'text-emerald-700 dark:text-emerald-300',
    amber:   'text-amber-700 dark:text-amber-300',
    red:     'text-red-700 dark:text-red-300',
    slate:   'text-slate-800 dark:text-white',
  };

  return (
    <div className="mb-5 sm:mb-6">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 mt-0.5 ${colors[color]}`}>
          <Icon size={18} />
        </div>

        {/* Title block */}
        <div className="flex-1 min-w-0">
          <h1 className={`text-lg sm:text-xl font-bold leading-tight ${titleColors[color] || titleColors.slate}`}>
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{subtitle}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
          {children}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shadow-sm"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span className="hidden xs:inline">Refresh</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
