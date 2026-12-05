'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, ArrowRight } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import { api, apiErrorMessage } from '@/lib/api';
import type { RouteItem, Vehicle } from '@/lib/types';

const empty = {
  from: '', to: '', departureTime: '', serviceType: 'Shared', vehicle: '',
  totalSeats: 12, pricePerSeat: 0, distanceKm: 0, durationHrs: 0, isActive: true,
};

export default function RoutesPage() {
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RouteItem | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get('/routes').then((r) => setRoutes(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
    api.get('/vehicles').then((r) => setVehicles(r.data.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r: RouteItem) => {
    setEditing(r);
    setForm({
      from: r.from, to: r.to, departureTime: r.departureTime, serviceType: r.serviceType,
      vehicle: typeof r.vehicle === 'string' ? r.vehicle : r.vehicle?._id || '',
      totalSeats: r.totalSeats, pricePerSeat: r.pricePerSeat, distanceKm: r.distanceKm || 0, durationHrs: r.durationHrs || 0, isActive: r.isActive,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await api.patch(`/routes/${editing._id}`, form);
      else await api.post('/routes', form);
      toast.success(editing ? 'Route updated' : 'Route added');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this route?')) return;
    await api.delete(`/routes/${id}`).then(() => { toast.success('Deleted'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Daily Services (Routes)</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Route</button>
      </div>

      <div className="card divide-y divide-slate-100">
        {routes.map((r) => (
          <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="flex items-center gap-2 font-semibold text-brand-950">{r.from} <ArrowRight size={14} /> {r.to}</p>
              <p className="text-xs text-slate-500">{r.departureTime} · {r.serviceType} · {r.totalSeats} seats</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-brand-700">₹{r.pricePerSeat}/seat</span>
              <span className={`badge ${r.isActive ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>{r.isActive ? 'Active' : 'Hidden'}</span>
              <button onClick={() => openEdit(r)} className="btn-outline !py-1.5 text-xs"><Pencil size={13} /></button>
              <button onClick={() => remove(r._id)} className="btn-danger"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
        {routes.length === 0 && <p className="p-6 text-center text-slate-400">No routes yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Route' : 'Add Route'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">From</label>
              <input required className="input-field" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
            </div>
            <div>
              <label className="label-field">To</label>
              <input required className="input-field" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Departure Time</label>
              <input required placeholder="05:00 AM" className="input-field" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Service Type</label>
              <select className="input-field" value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })}>
                <option>Shared</option>
                <option>Seat Booking</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Vehicle</label>
            <select required className="input-field" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })}>
              <option value="">Select vehicle</option>
              {vehicles.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="label-field">Total Seats</label>
              <input type="number" required className="input-field" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">₹/seat</label>
              <input type="number" required className="input-field" value={form.pricePerSeat} onChange={(e) => setForm({ ...form, pricePerSeat: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">Dist (km)</label>
              <input type="number" className="input-field" value={form.distanceKm} onChange={(e) => setForm({ ...form, distanceKm: +e.target.value })} />
            </div>
            <div>
              <label className="label-field">Duration (hrs)</label>
              <input type="number" className="input-field" value={form.durationHrs} onChange={(e) => setForm({ ...form, durationHrs: +e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible on website
          </label>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Saving…' : 'Save Route'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
