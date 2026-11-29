import {
  Briefcase,
  ChevronRight,
  Edit2,
  Film,
  Folder,
  GraduationCap,
  Landmark,
  Share2,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';

const ICON_MAP = {
  folder: Folder,
  share: Share2,
  landmark: Landmark,
  'shopping-bag': ShoppingBag,
  film: Film,
  briefcase: Briefcase,
  user: User,
  'graduation-cap': GraduationCap,
};

export function CategoryIcon({ icon, className = 'h-5 w-5', style }) {
  const Icon = ICON_MAP[icon] || Folder;
  return <Icon className={className} style={style} />;
}

export default function CategoryCard({ category, onOpen, onEdit, onDelete }) {
  const color = category.color || '#4f46e5';

  return (
    <div
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
    >
      <div
        onClick={() => onOpen?.(category)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen?.(category);
          }
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${color}18`, color }}
          >
            <CategoryIcon icon={category.icon} className="h-5 w-5" />
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {category.platformCount ?? 0} {category.platformCount === 1 ? 'Platform' : 'Platforms'}
          </span>
        </div>

        <div className="mt-4">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
            {category.name}
          </h3>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Open category <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
        {onEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        )}
      </div>
    </div>
  );
}
