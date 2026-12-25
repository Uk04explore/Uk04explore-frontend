'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardShell from '@/components/DashboardShell';
import { api, apiErrorMessage } from '@/lib/api';
import type { Booking } from '@/lib/types';

const statusColor: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  Confirmed: 'bg-green-50 text-green-700',
  Cancelled: 'bg-red-50 text-red-700',
  Completed: 'bg-slate-100 text-slate-600',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/bookings', { params: filterStatus ? { status: filterStatus } : {} })
      .then((r) => setBookings(r.data.data))
      .catch((e) => toast.error(apiErrorMessage(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filterStatus]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      toast.success('Updated');
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-brand-950">Bookings</h1>
        <select className="input-field w-48" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['Pending', 'Confirmed', 'Cancelled', 'Completed'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
              <th className="p-3">Ref</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Type</th>
              <th className="p-3">Travel Date</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id} className="border-b border-slate-50">
                <td className="p-3 font-medium text-brand-700">{b.bookingRef}</td>
                <td className="p-3">
                  <p>{b.contactName}</p>
                  <p className="text-xs text-slate-400">{b.contactPhone}</p>
                </td>
                <td className="p-3">{b.bookingType}</td>
                <td className="p-3">{new Date(b.travelDate).toLocaleDateString('en-IN')}</td>
                <td className="p-3">₹{b.totalAmount}</td>
                <td className="p-3">{b.paymentStatus}</td>
                <td className="p-3"><span className={`badge ${statusColor[b.status]}`}>{b.status}</span></td>
                <td className="p-3">
                  <select
                    className="input-field !py-1 text-xs"
                    value={b.status}
                    onChange={(e) => updateStatus(b._id, e.target.value)}
                  >
                    {['Pending', 'Confirmed', 'Cancelled', 'Completed'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {!loading && bookings.length === 0 && (
              <tr><td colSpan={8} className="p-6 text-center text-slate-400">No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

// pushed by yatin