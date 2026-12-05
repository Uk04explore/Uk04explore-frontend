'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardShell from '@/components/DashboardShell';
import { api, apiErrorMessage } from '@/lib/api';
import type { PlanTripRequest } from '@/lib/types';

const statusColor: Record<string, string> = {
  New: 'bg-blue-50 text-blue-700',
  Contacted: 'bg-amber-50 text-amber-700',
  QuoteSent: 'bg-purple-50 text-purple-700',
  Converted: 'bg-green-50 text-green-700',
  Closed: 'bg-slate-100 text-slate-500',
};

export default function TripRequestsPage() {
  const [requests, setRequests] = useState<PlanTripRequest[]>([]);

  const load = () => api.get('/plan-trip').then((r) => setRequests(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await api.patch(`/plan-trip/${id}`, { status }).then(load).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <h1 className="mb-6 font-display text-2xl font-bold text-brand-950">Plan Your Trip - Requests</h1>
      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r._id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-brand-950">{r.name} <span className="text-xs font-normal text-slate-400">· {r.phone}{r.email ? ` · ${r.email}` : ''}</span></p>
                <p className="mt-1 text-xs text-slate-500">
                  {r.destinations.join(', ') || 'No destinations specified'} · {r.travellers} traveller(s){r.budget ? ` · Budget ₹${r.budget}` : ''}
                </p>
                {r.message && <p className="mt-2 text-sm text-slate-600">{r.message}</p>}
              </div>
              <select
                value={r.status}
                onChange={(e) => updateStatus(r._id, e.target.value)}
                className={`badge border-0 ${statusColor[r.status]}`}
              >
                {['New', 'Contacted', 'QuoteSent', 'Converted', 'Closed'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        ))}
        {requests.length === 0 && <p className="text-center text-slate-400">No trip requests yet.</p>}
      </div>
    </DashboardShell>
  );
}
