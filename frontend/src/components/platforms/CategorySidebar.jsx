import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Folder } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi } from '../../api/category.api';
import { extractErrorMessage } from '../../api/client';

const COLORS = [
  '#4f46e5','#7c3aed','#db2777','#dc2626','#ea580c',
  '#d97706','#16a34a','#0891b2','#0284c7','#64748b',
];

function ColorDot({ color, selected, onClick }) {
  return (
    <button type="button" onClick={onClick}
      className={`h-5 w-5 rounded-full ring-offset-1 transition ${selected ? 'ring-2 ring-slate-700 dark:ring-white' : ''}`}
      style={{ backgroundColor: color }} />
  );
}

export default function CategorySidebar({ selectedId, onSelect }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', color: COLORS[0] });

  const load = useCallback(async () => {
    try {
      const data = await categoryApi.list();
      setCategories(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load categories'));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    try {
      const created = await categoryApi.create({ name: form.name.trim(), color: form.color });
      setCategories(prev => [...prev, created]);
      setForm({ name: '', color: COLORS[0] });
      setAdding(false);
      toast.success('Category created');
    } catch (err) { toast.error(extractErrorMessage(err, 'Failed')); }
  };

  const handleUpdate = async (id) => {
    if (!form.name.trim()) return;
    try {
      const updated = await categoryApi.update(id, { name: form.name.trim(), color: form.color });
      setCategories(prev => prev.map(c => c.id === id ? updated : c));
      setEditingId(null);
      toast.success('Category updated');
    } catch (err) { toast.error(extractErrorMessage(err, 'Failed')); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"? All platforms will become uncategorized.`)) return;
    try {
      await categoryApi.remove(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      if (selectedId === id) onSelect(null);
      toast.success('Category deleted');
    } catch (err) { toast.error(extractErrorMessage(err, 'Failed')); }
  };

  return (
    <div className="w-56 shrink-0">
      <div className="sticky top-20 space-y-1">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Categories</p>

        <button onClick={() => onSelect(null)}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
            !selectedId ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'}`}>
          <Folder className="h-4 w-4" /> All Platforms
        </button>

        {!loading && categories.map((cat) =>
          editingId === cat.id ? (
            <div key={cat.id} className="rounded-xl border border-indigo-200 bg-indigo-50 p-2 dark:border-indigo-900 dark:bg-indigo-950/30">
              <input autoFocus value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                onKeyDown={e => { if (e.key === 'Enter') handleUpdate(cat.id); if (e.key === 'Escape') setEditingId(null); }} />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {COLORS.map(c => <ColorDot key={c} color={c} selected={form.color === c} onClick={() => setForm(f => ({ ...f, color: c }))} />)}
              </div>
              <div className="mt-2 flex gap-1.5">
                <button onClick={() => handleUpdate(cat.id)} className="flex-1 rounded-lg bg-indigo-600 py-1 text-xs text-white hover:bg-indigo-700"><Check className="mx-auto h-3.5 w-3.5" /></button>
                <button onClick={() => setEditingId(null)} className="flex-1 rounded-lg bg-slate-200 py-1 text-xs dark:bg-slate-700"><X className="mx-auto h-3.5 w-3.5" /></button>
              </div>
            </div>
          ) : (
            <div key={cat.id} className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
              selectedId === cat.id ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'}`}>
              <button onClick={() => onSelect(cat.id)} className="flex flex-1 items-center gap-2 truncate">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="truncate">{cat.name}</span>
                <span className="ml-auto text-xs text-slate-400">{cat.platformCount || 0}</span>
              </button>
              <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
                <button onClick={() => { setEditingId(cat.id); setForm({ name: cat.name, color: cat.color }); }}
                  className="rounded p-0.5 hover:text-indigo-600 dark:hover:text-indigo-400"><Edit2 className="h-3 w-3" /></button>
                <button onClick={() => handleDelete(cat.id, cat.name)}
                  className="rounded p-0.5 hover:text-red-600 dark:hover:text-red-400"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          )
        )}

        {adding ? (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-2 dark:border-indigo-900 dark:bg-indigo-950/30">
            <input autoFocus value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              placeholder="Category name"
              onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setAdding(false); }} />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {COLORS.map(c => <ColorDot key={c} color={c} selected={form.color === c} onClick={() => setForm(f => ({ ...f, color: c }))} />)}
            </div>
            <div className="mt-2 flex gap-1.5">
              <button onClick={handleCreate} className="flex-1 rounded-lg bg-indigo-600 py-1 text-xs text-white hover:bg-indigo-700"><Check className="mx-auto h-3.5 w-3.5" /></button>
              <button onClick={() => setAdding(false)} className="flex-1 rounded-lg bg-slate-200 py-1 text-xs dark:bg-slate-700"><X className="mx-auto h-3.5 w-3.5" /></button>
            </div>
          </div>
        ) : (
          <button onClick={() => { setAdding(true); setForm({ name: '', color: COLORS[0] }); }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-500 dark:hover:bg-slate-800/60">
            <Plus className="h-4 w-4" /> Add Category
          </button>
        )}
      </div>
    </div>
  );
}
