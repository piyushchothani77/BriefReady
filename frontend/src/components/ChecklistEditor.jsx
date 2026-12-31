import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, CheckSquare, Square } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function ChecklistEditor({ items = [], onSave, saving = false }) {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [draft, setDraft] = useState(items);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) {
      setDraft(items);
    }
  }, [items, dirty]);

  function updateItem(index, patch) {
    setDraft((prev) => prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it)));
    setDirty(true);
  }

  function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setDraft((prev) => [
      ...prev,
      {
        id: `chk_local_${Date.now()}`,
        name: newName.trim(),
        description: newDesc.trim(),
        status: 'pending',
        completed: false,
        clarificationStatus: 'Added manually',
      },
    ]);
    setNewName('');
    setNewDesc('');
    setDirty(true);
  }

  function handleDelete(index) {
    setDraft((prev) => prev.filter((_, idx) => idx !== index));
    setDirty(true);
  }

  async function handleSave() {
    await onSave(draft);
    setDirty(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Review tracked deliverables and update statuses. Saving recalculates your readiness meter.
        </p>
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || saving}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
            dirty && !saving
              ? 'brand-btn-primary'
              : 'bg-slate-100 text-slate-400 border border-slate-200'
          }`}
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : dirty ? 'Save Checklist Changes' : 'All Changes Saved'}
        </button>
      </div>

      <div className="space-y-3">
        {draft.map((item, idx) => (
          <div
            key={item.id || idx}
            className={`brand-card p-4 transition-colors ${
              item.status === 'confirmed'
                ? 'border-emerald-200 bg-emerald-50/15'
                : item.status === 'unresolved'
                  ? 'border-[#DDD6FE]'
                  : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() =>
                  updateItem(idx, {
                    completed: !item.completed,
                    status: !item.completed ? 'confirmed' : 'pending',
                  })
                }
                className="mt-1 text-slate-400 hover:text-[#2563EB] cursor-pointer shrink-0 transition-colors"
                aria-label="Toggle completed"
              >
                {item.completed ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5" />
                )}
              </button>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(idx, { name: e.target.value })}
                    className="flex-1 text-sm font-bold text-[#0F1D40] bg-transparent border border-transparent hover:border-slate-200 focus:border-[#2563EB] focus:bg-white rounded-lg px-2 py-1 focus:outline-none"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateItem(idx, {
                          status: e.target.value,
                          completed: e.target.value === 'confirmed',
                        })
                      }
                      className="text-xs font-semibold rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[#0F1D40] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="unresolved">Unresolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                      aria-label="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={item.description || ''}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Editable description..."
                  className="w-full text-xs text-slate-600 bg-slate-50/80 border border-slate-200 focus:border-[#2563EB] focus:bg-white rounded-lg px-3 py-2 focus:outline-none resize-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={item.status} />
                  {item.clarificationStatus && (
                    <span className="text-[11px] font-medium text-slate-500">
                      {item.clarificationStatus}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Item Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-dashed border-[#C7D2FE] bg-[#F5F7FF]/70 p-5 space-y-3"
      >
        <div className="brand-eyebrow">Add Checklist Item</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Requirement name (e.g., Admin Dashboard)"
            className="text-sm px-3.5 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="text-sm px-3.5 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F1D40] hover:bg-[#1A2D5C] text-white cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Item
        </button>
      </form>
    </div>
  );
}
