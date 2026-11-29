import { isValidElement } from 'react';

export default function DashboardCard({ label, title, value, subtitle, icon: Icon, color = 'indigo' }) {
  const displayLabel = label || title;
  const colorMap = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
    green: 'bg-green-50 text-green-600 dark:bg-green-950/60 dark:text-green-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  };

  // Icon can be: a JSX element (<KeyRound className="..." />), a component (KeyRound), or null
  const renderIcon = () => {
    if (!Icon) return null;
    if (isValidElement(Icon)) return Icon; // already JSX like <KeyRound className="h-5 w-5" />
    if (typeof Icon === 'function' || (typeof Icon === 'object' && Icon.$$typeof)) {
      // It's a component reference or forwardRef — render it
      return <Icon className="h-5 w-5" />;
    }
    return null;
  };

  const iconContent = renderIcon();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{displayLabel}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {iconContent && (
          <div className={`rounded-xl p-3 ${colorMap[color] || colorMap.indigo}`}>
            {iconContent}
          </div>
        )}
      </div>
    </div>
  );
}
