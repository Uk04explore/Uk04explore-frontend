'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import ImageUploader from '@/components/ImageUploader';
import { api, apiErrorMessage } from '@/lib/api';
import type { Vehicle } from '@/lib/types';

const empty = {
  name: '', type: 'SUV', seatingCapacity: 4, pricePerKm: 0, pricePerDay: 0,
  features: '', description: '', images: [] as string[], isActive: true,
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/vehicles').then((r) => setVehicles(r.data.data)).catch((e) => toast.error(apiErrorMessage(e))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setForm({ name: v.name, type: v.type, seatingCapacity: v.seatingCapacity, pricePerKm: v.pricePerKm, pricePerDay: v.pricePerDay, features: v.features.join(', '), description: v.description, images: v.images, isActive: v.isActive });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, features: form.features.split(',').map((f) => f.trim()).filter(Boolean) };
    try {
      if (editing) await api.patch(`/vehicles/${editing._id}`, payload);
      else await api.post('/vehicles', payload);
      toast.success(editing ? 'Vehicle updated' : 'Vehicle added');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Fleet / Vehicles</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Vehicle</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((v) => (
          <div key={v._id} className="card overflow-hidden">
            <div className="h-36 w-full bg-slate-100">
              {v.images[0] && <img src={v.images[0]} alt={v.name} className="h-full w-full object-cover" />}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-brand-950">{v.name}</p>
                  <p className="text-xs text-slate-500">{v.type} · {v.seatingCapacity} seater</p>
                </div>
                <span className={`badge ${v.isActive ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>{v.isActive ? 'Active' : 'Hidden'}</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-brand-700">₹{v.pricePerDay}/day · ₹{v.pricePerKm}/km</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(v)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Edit</button>
                <button onClick={() => remove(v._id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
        {!loading && vehicles.length === 0 && <p className="text-slate-400">No vehicles yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Vehicle' : 'Add Vehicle'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Name</label>
              <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {['Tempo Traveller', 'SUV', 'Sedan', 'Hatchback', 'Bus', 'Other'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-field">Seats</label>
              <input type="number" required className="input-field" value={form.seatingCapacity} onChange={(e) => setForm({ ...form, seatingCapacity: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">₹/km</label>
              <input type="number" className="input-field" value={form.pricePerKm} onChange={(e) => setForm({ ...form, pricePerKm: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">₹/day</label>
              <input type="number" className="input-field" value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: +e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-field">Features (comma separated)</label>
            <input className="input-field" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea className="input-field" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <ImageUploader folder="vehicles" images={form.images} onChange={(images) => setForm({ ...form, images })} />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible on website
          </label>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Saving…' : 'Save Vehicle'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
