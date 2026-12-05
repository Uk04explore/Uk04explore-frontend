'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import ImageUploader from '@/components/ImageUploader';
import { api, apiErrorMessage } from '@/lib/api';
import type { Hotel } from '@/lib/types';

type RoomTypeForm = { name: string; pricePerNight: number; capacity: number };
const empty = {
  name: '', location: '', pricePerNight: 0, rating: 4, amenities: '', description: '',
  images: [] as string[], roomTypes: [] as RoomTypeForm[], isActive: true,
};

export default function HotelsPage() {
  const [items, setItems] = useState<Hotel[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Hotel | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/hotels').then((r) => setItems(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (h: Hotel) => {
    setEditing(h);
    setForm({
      name: h.name, location: h.location, pricePerNight: h.pricePerNight, rating: h.rating,
      amenities: h.amenities.join(', '), description: h.description, images: h.images,
      roomTypes: h.roomTypes, isActive: h.isActive,
    });
    setOpen(true);
  };

  const addRoomType = () => setForm({ ...form, roomTypes: [...form.roomTypes, { name: '', pricePerNight: 0, capacity: 2 }] });
  const updateRoomType = (i: number, patch: Partial<RoomTypeForm>) =>
    setForm({ ...form, roomTypes: form.roomTypes.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) });
  const removeRoomType = (i: number) => setForm({ ...form, roomTypes: form.roomTypes.filter((_, idx) => idx !== i) });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean) };
    try {
      if (editing) await api.patch(`/hotels/${editing._id}`, payload);
      else await api.post('/hotels', payload);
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
    if (!confirm('Delete this hotel?')) return;
    await api.delete(`/hotels/${id}`).then(() => { toast.success('Deleted'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Hotels</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Hotel</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((h) => (
          <div key={h._id} className="card overflow-hidden">
            <div className="h-36 w-full bg-slate-100">{h.images[0] && <img src={h.images[0]} alt={h.name} className="h-full w-full object-cover" />}</div>
            <div className="p-4">
              <p className="font-semibold text-brand-950">{h.name}</p>
              <p className="text-xs text-slate-500">{h.location} · ★{h.rating}</p>
              <p className="mt-1 font-semibold text-brand-700">₹{h.pricePerNight}/night</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(h)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Edit</button>
                <button onClick={() => remove(h._id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-slate-400">No hotels yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Hotel' : 'Add Hotel'} wide>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Name</label>
            <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Location</label>
            <input required className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Base Price/night (₹)</label>
            <input type="number" required className="input-field" value={form.pricePerNight} onChange={(e) => setForm({ ...form, pricePerNight: +e.target.value })} />
          </div>
          <div>
            <label className="label-field">Rating (0-5)</label>
            <input type="number" step="0.1" min={0} max={5} className="input-field" value={form.rating} onChange={(e) => setForm({ ...form, rating: +e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Amenities (comma separated)</label>
            <input className="input-field" value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Description</label>
            <textarea className="input-field" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center justify-between">
              <label className="label-field !mb-0">Room Types</label>
              <button type="button" onClick={addRoomType} className="text-xs font-semibold text-brand-600 hover:underline">+ Add room type</button>
            </div>
            <div className="space-y-2">
              {form.roomTypes.map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input placeholder="Name (e.g. Deluxe)" className="input-field" value={r.name} onChange={(e) => updateRoomType(i, { name: e.target.value })} />
                  <input type="number" placeholder="₹/night" className="input-field w-28" value={r.pricePerNight} onChange={(e) => updateRoomType(i, { pricePerNight: +e.target.value })} />
                  <input type="number" placeholder="Capacity" className="input-field w-24" value={r.capacity} onChange={(e) => updateRoomType(i, { capacity: +e.target.value })} />
                  <button type="button" onClick={() => removeRoomType(i)} className="text-red-400 hover:text-red-600"><X size={16} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <ImageUploader folder="hotels" images={form.images} onChange={(images) => setForm({ ...form, images })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible on website
          </label>
          <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">{saving ? 'Saving…' : 'Save Hotel'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
