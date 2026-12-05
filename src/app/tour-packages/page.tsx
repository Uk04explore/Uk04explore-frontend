'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import ImageUploader from '@/components/ImageUploader';
import { api, apiErrorMessage } from '@/lib/api';
import type { TourPackage } from '@/lib/types';

const empty = {
  title: '', category: 'Friends & Family', nights: 1, days: 2, price: 0, discountPrice: 0,
  destinations: '', inclusions: '', exclusions: '', description: '', images: [] as string[],
  isFeatured: false, isActive: true,
};

export default function TourPackagesPage() {
  const [items, setItems] = useState<TourPackage[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/tour-packages').then((r) => setItems(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: TourPackage) => {
    setEditing(p);
    setForm({
      title: p.title, category: p.category, nights: p.nights, days: p.days, price: p.price, discountPrice: p.discountPrice || 0,
      destinations: p.destinations.join(', '), inclusions: p.inclusions.join(', '), exclusions: p.exclusions.join(', '),
      description: p.description, images: p.images, isFeatured: p.isFeatured, isActive: p.isActive,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      destinations: form.destinations.split(',').map((s) => s.trim()).filter(Boolean),
      inclusions: form.inclusions.split(',').map((s) => s.trim()).filter(Boolean),
      exclusions: form.exclusions.split(',').map((s) => s.trim()).filter(Boolean),
      discountPrice: form.discountPrice || undefined,
    };
    try {
      if (editing) await api.patch(`/tour-packages/${editing._id}`, payload);
      else await api.post('/tour-packages', payload);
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
    if (!confirm('Delete this package?')) return;
    await api.delete(`/tour-packages/${id}`).then(() => { toast.success('Deleted'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Tour Packages</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Package</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <div key={p._id} className="card overflow-hidden">
            <div className="h-36 w-full bg-slate-100">{p.images[0] && <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />}</div>
            <div className="p-4">
              <p className="font-semibold text-brand-950">{p.title}</p>
              <p className="text-xs text-slate-500">{p.days}D/{p.nights}N · {p.category}</p>
              <p className="mt-1 font-semibold text-brand-700">₹{p.discountPrice || p.price}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(p)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Edit</button>
                <button onClick={() => remove(p._id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-slate-400">No packages yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Package' : 'Add Package'} wide>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-field">Title</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Category</label>
            <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['Friends & Family', 'Trekking', 'Adventure', 'Honeymoon', 'Weekend Getaway'].map((c) => <option key={c}>{c}</option>)}
            </select>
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
          <div>
            <label className="label-field">Discount Price (₹, optional)</label>
            <input type="number" className="input-field" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: +e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Destinations (comma separated)</label>
            <input className="input-field" value={form.destinations} onChange={(e) => setForm({ ...form, destinations: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Inclusions (comma separated)</label>
            <input className="input-field" value={form.inclusions} onChange={(e) => setForm({ ...form, inclusions: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Exclusions (comma separated)</label>
            <input className="input-field" value={form.exclusions} onChange={(e) => setForm({ ...form, exclusions: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader folder="tour-packages" images={form.images} onChange={(images) => setForm({ ...form, images })} />
          </div>
          <div className="flex gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured on homepage
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible on website
            </label>
          </div>
          <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">{saving ? 'Saving…' : 'Save Package'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
