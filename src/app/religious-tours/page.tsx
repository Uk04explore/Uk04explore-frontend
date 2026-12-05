'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import ImageUploader from '@/components/ImageUploader';
import { api, apiErrorMessage } from '@/lib/api';
import type { ReligiousTour } from '@/lib/types';

const empty = {
  title: '', temples: '', nights: 1, days: 2, price: 0, discountPrice: 0,
  inclusions: '', description: '', images: [] as string[], isFeatured: false, isActive: true,
};

export default function ReligiousToursPage() {
  const [items, setItems] = useState<ReligiousTour[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ReligiousTour | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/religious-tours').then((r) => setItems(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (t: ReligiousTour) => {
    setEditing(t);
    setForm({
      title: t.title, temples: t.temples.join(', '), nights: t.nights, days: t.days, price: t.price, discountPrice: t.discountPrice || 0,
      inclusions: t.inclusions.join(', '), description: t.description, images: t.images, isFeatured: t.isFeatured, isActive: t.isActive,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      temples: form.temples.split(',').map((s) => s.trim()).filter(Boolean),
      inclusions: form.inclusions.split(',').map((s) => s.trim()).filter(Boolean),
      discountPrice: form.discountPrice || undefined,
    };
    try {
      if (editing) await api.patch(`/religious-tours/${editing._id}`, payload);
      else await api.post('/religious-tours', payload);
      toast.success('Saved');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this tour?')) return;
    await api.delete(`/religious-tours/${id}`).then(() => { toast.success('Deleted'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Religious Tours</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Tour</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <div key={t._id} className="card overflow-hidden">
            <div className="h-36 w-full bg-slate-100">{t.images[0] && <img src={t.images[0]} alt={t.title} className="h-full w-full object-cover" />}</div>
            <div className="p-4">
              <p className="font-semibold text-brand-950">{t.title}</p>
              <p className="truncate text-xs text-slate-500">{t.temples.join(', ')}</p>
              <p className="mt-1 font-semibold text-brand-700">₹{t.discountPrice || t.price}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(t)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Edit</button>
                <button onClick={() => remove(t._id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-slate-400">No religious tours yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Tour' : 'Add Tour'} wide>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-field">Title</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Temples (comma separated)</label>
            <input required className="input-field" value={form.temples} onChange={(e) => setForm({ ...form, temples: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Days</label>
              <input type="number" required className="input-field" value={form.days} onChange={(e) => setForm({ ...form, days: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">Nights</label>
              <input type="number" required className="input-field" value={form.nights} onChange={(e) => setForm({ ...form, nights: +e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-field">Price (₹)</label>
            <input type="number" required className="input-field" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Inclusions (comma separated)</label>
            <input className="input-field" value={form.inclusions} onChange={(e) => setForm({ ...form, inclusions: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader folder="religious-tours" images={form.images} onChange={(images) => setForm({ ...form, images })} />
          </div>
          <div className="flex gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured on homepage
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible on website
            </label>
          </div>
          <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">{saving ? 'Saving…' : 'Save Tour'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
