import { ChevronRight, Edit2, ExternalLink, FolderInput, Globe, KeyRound, Layers, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';

export default function PlatformCard({
  platform,
  onOpen,
  onEdit,
  onMove,
  onDelete,
  onRestore,
  isTrash = false,
}) {
  const safeHref = platform.websiteUrl
    ? platform.websiteUrl.startsWith('http')
      ? platform.websiteUrl
      : `https://${platform.websiteUrl}`
    : null;

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700">
      <div
        onClick={() => !isTrash && onOpen?.(platform)}
        className={!isTrash ? 'cursor-pointer' : ''}
        role={!isTrash ? 'button' : undefined}
        tabIndex={!isTrash ? 0 : undefined}
        onKeyDown={(e) => {
          if (!isTrash && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onOpen?.(platform);
          }
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
              {platform.websiteUrl ? <Globe className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                {platform.platformName}
              </h3>
              {safeHref ? (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex max-w-full items-center gap-1 truncate text-xs text-slate-500 hover:text-brand-600 hover:underline dark:text-slate-400 dark:hover:text-brand-400"
                >
                  <span className="truncate">{platform.websiteUrl}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              ) : (
                <p className="text-xs italic text-slate-400">No URL set</p>
              )}
            </div>
          </div>

          {platform.category && (
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: `${platform.category.color || '#4f46e5'}18`,
                color: platform.category.color || '#4f46e5',
              }}
            >
              {platform.category.name}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Layers className="h-3.5 w-3.5 text-brand-500" />
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {platform.bucketCount ?? 0}
              </strong>{' '}
              {platform.bucketCount === 1 ? 'Bucket' : 'Buckets'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {platform.customFieldCount ?? 0}
              </strong>{' '}
              {platform.customFieldCount === 1 ? 'Field' : 'Fields'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        {isTrash ? (
          <button
            type="button"
            onClick={() => onRestore?.(platform)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onOpen?.(platform)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/40"
            >
              Open <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-1">
              {onMove && (
                <button
                  type="button"
                  onClick={() => onMove(platform)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title="Move to another category"
                >
                  <FolderInput className="h-3.5 w-3.5" />
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(platform)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title="Edit platform"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(platform)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  title="Delete platform"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
