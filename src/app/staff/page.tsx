'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { PERMISSION_MODULES, type Staff, type PermissionModule } from '@/lib/types';

const MODULE_LABELS: Record<PermissionModule, string> = {
  dashboard: 'Dashboard', vehicles: 'Fleet / Vehicles', routes: 'Daily Services', privateCab: 'Private Cab',
  tourPackages: 'Tour Packages', religiousTours: 'Religious Tours', hotels: 'Hotels', bookings: 'Bookings & Trip Requests',
  messages: 'Messages', staff: 'Staff & Access', reports: 'Reports', settings: 'Settings',
  content: 'Website & App Content', gallery: 'Gallery', notifications: 'Notifications',
};

const empty = { name: '', email: '', phone: '', password: '', permissions: [] as PermissionModule[], isActive: true };

export default function StaffPage() {
  const { staff: me } = useAuth();
  const [list, setList] = useState<Staff[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/staff').then((r) => setList(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (s: Staff) => {
    setEditing(s);
    setForm({ name: s.name, email: s.email, phone: s.phone || '', password: '', permissions: s.permissions, isActive: s.isActive });
    setOpen(true);
  };

  const togglePermission = (m: PermissionModule) =>
    setForm((f) => ({ ...f, permissions: f.permissions.includes(m) ? f.permissions.filter((p) => p !== m) : [...f.permissions, m] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const payload: any = { name: form.name, phone: form.phone, permissions: form.permissions, isActive: form.isActive };
        if (form.password) payload.password = form.password;
        await api.patch(`/staff/${editing._id}`, payload);
      } else {
        await api.post('/staff', form);
      }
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
    if (!confirm('Remove this staff member?')) return;
    await api.delete(`/staff/${id}`).then(() => { toast.success('Removed'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-950">Staff &amp; Access</h1>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Staff</button>
      </div>

      <div className="card divide-y divide-slate-100">
        {list.map((s) => (
          <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-brand-950">{s.name} {s.role === 'superadmin' && <span className="badge ml-1 bg-accent-500/10 text-accent-600">Super Admin</span>}</p>
              <p className="text-xs text-slate-500">{s.email}{s.phone ? ` · ${s.phone}` : ''}</p>
              {s.role === 'staff' && (
                <p className="mt-1 text-xs text-slate-400">
                  Access: {s.permissions.length ? s.permissions.map((p) => MODULE_LABELS[p]).join(', ') : 'No modules assigned'}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${s.isActive ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>{s.isActive ? 'Active' : 'Disabled'}</span>
              {s.role !== 'superadmin' && (
                <>
                  <button onClick={() => openEdit(s)} className="btn-outline !py-1.5 text-xs"><Pencil size={13} /></button>
                  {me?._id !== s._id && <button onClick={() => remove(s._id)} className="btn-danger"><Trash2 size={13} /></button>}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Staff Member' : 'Add Staff Member'} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Name</label>
              <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Phone</label>
              <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Email</label>
              <input type="email" required disabled={!!editing} className="input-field disabled:bg-slate-50" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label-field">{editing ? 'New Password (optional)' : 'Password'}</label>
              <input type="password" required={!editing} minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label-field">Module Access</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PERMISSION_MODULES.map((m) => (
                <label key={m} className="flex items-center gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.permissions.includes(m)} onChange={() => togglePermission(m)} />
                  {MODULE_LABELS[m]}
                </label>
              ))}
            </div>
          </div>

          {editing && (
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Account active
            </label>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Saving…' : 'Save Staff Member'}</button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
