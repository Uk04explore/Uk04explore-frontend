'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { BellRing, Eye, EyeOff, Loader2, RotateCw, Send, Smartphone, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import SingleImageField from '@/components/SingleImageField';
import { api, apiErrorMessage } from '@/lib/api';
import type { AppNotification, TourPackage, ReligiousTour } from '@/lib/types';

const empty = { title: '', body: '', image: '', type: 'offer', target: '' };

const PUSH_BADGE: Record<AppNotification['pushStatus'], string> = {
  sent: 'bg-green-50 text-green-700',
  failed: 'bg-red-50 text-red-600',
  skipped: 'bg-slate-100 text-slate-500',
};

export default function NotificationsPage() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const [fcm, setFcm] = useState<{ enabled: boolean; requested: boolean; error?: string } | null>(null);
  const [devices, setDevices] = useState<number | null>(null);
  const [trips, setTrips] = useState<{ id: string; label: string; refType: string }[]>([]);

  const load = () => api.get('/notifications?limit=100').then((r) => setItems(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));

  useEffect(() => {
    load();
    api.get('/site/status').then((r) => setFcm(r.data.data.fcm)).catch(() => {});
    api.get('/notifications/devices/stats').then((r) => setDevices(r.data.data.total)).catch(() => {});
    Promise.all([api.get('/tour-packages'), api.get('/religious-tours')])
      .then(([p, t]) =>
        setTrips([
          ...p.data.data.map((x: TourPackage) => ({ id: x._id, label: `Package · ${x.title}`, refType: 'TourPackage' })),
          ...t.data.data.map((x: ReligiousTour) => ({ id: x._id, label: `Yatra · ${x.title}`, refType: 'ReligiousTour' })),
        ])
      )
      .catch(() => {});
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const trip = trips.find((t) => t.id === form.target);
    try {
      await api.post('/notifications', {
        title: form.title,
        body: form.body,
        image: form.image,
        type: form.type,
        refType: trip?.refType || '',
        refId: trip?.id || '',
      });
      toast.success(fcm?.enabled ? 'Sent to all app users' : 'Published — visible in the website and app bell');
      setForm(empty);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      toast.success(ok);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-brand-950">Notifications</h1>
        <p className="text-sm text-slate-500">
          Every new tour package or religious tour you add is announced automatically. Use this page for offers and updates.
        </p>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className={clsx('card flex items-start gap-3 p-4', fcm?.enabled ? 'border-green-200' : 'border-amber-200')}>
          <BellRing className={fcm?.enabled ? 'text-green-600' : 'text-amber-500'} />
          <div className="text-sm">
            <p className="font-semibold text-slate-700">Phone push (Firebase): {fcm?.enabled ? 'On' : 'Off'}</p>
            <p className="text-slate-500">
              {fcm?.enabled
                ? 'Notifications also pop up on every phone with the app installed.'
                : fcm?.requested
                ? `Firebase is switched on but not working: ${fcm.error}`
                : 'In-app only for now (bell icon on website + app, plus the app checks for new trips in the background). Add the Firebase key on Render to enable instant push.'}
            </p>
          </div>
        </div>
        <div className="card flex items-start gap-3 p-4">
          <Smartphone className="text-brand-600" />
          <div className="text-sm">
            <p className="font-semibold text-slate-700">Registered app installs: {devices ?? '—'}</p>
            <p className="text-slate-500">Phones that have opened the app at least once with push support.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <form onSubmit={send} className="card h-fit space-y-4 p-5">
          <h2 className="font-semibold text-slate-700">New notification</h2>
          <div>
            <label className="label-field">Title</label>
            <input required maxLength={120} className="input-field" value={form.title} placeholder="Diwali offer: 10% off Char Dham" onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Message</label>
            <textarea maxLength={500} rows={3} className="input-field" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="offer">Offer</option>
                <option value="new-trip">New trip</option>
                <option value="update">Update</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <label className="label-field">Opens</label>
              <select className="input-field" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}>
                <option value="">Tour packages list</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
          <SingleImageField label="Image (optional)" folder="notifications" value={form.image} onChange={(image) => setForm({ ...form, image })} />
          <button className="btn-primary w-full" disabled={sending}>
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send notification
          </button>
        </form>

        <div className="space-y-3">
          {items.length === 0 && <p className="text-slate-400">Nothing sent yet.</p>}
          {items.map((n) => (
            <div key={n._id} className={clsx('card flex gap-4 p-4', !n.isActive && 'opacity-50')}>
              {n.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={n.image} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <BellRing size={20} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">{n.title}</p>
                {n.body && <p className="text-sm text-slate-500">{n.body}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="badge bg-brand-50 text-brand-700">{n.type}</span>
                  <span className={clsx('badge', PUSH_BADGE[n.pushStatus])} title={n.pushInfo}>
                    push: {n.pushStatus}
                  </span>
                  <span className="text-slate-400">{new Date(n.createdAt).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" title="Send push again" onClick={() => act(() => api.post(`/notifications/${n._id}/resend`), 'Push retried')}>
                  <RotateCw size={15} />
                </button>
                <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" title={n.isActive ? 'Hide from bell' : 'Show in bell'} onClick={() => act(() => api.patch(`/notifications/${n._id}`, { isActive: !n.isActive }), n.isActive ? 'Hidden' : 'Visible again')}>
                  {n.isActive ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
                <button className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" title="Delete" onClick={() => confirm('Delete this notification?') && act(() => api.delete(`/notifications/${n._id}`), 'Deleted')}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
