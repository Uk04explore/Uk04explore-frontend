'use client';

import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { IndianRupee, CalendarCheck, Car, Route as RouteIcon, Users, MessageSquare } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { api, apiErrorMessage } from '@/lib/api';
import toast from 'react-hot-toast';

interface Summary {
  totalBookings: number;
  totalRevenue: number;
  activeVehicles: number;
  totalRoutes: number;
  totalUsers: number;
  unreadMessages: number;
  recentBookings: any[];
  statusBreakdown: { _id: string; count: number }[];
}

const STATUS_COLORS: Record<string, string> = {
  Pending: '#f59e0b',
  Confirmed: '#22c55e',
  Cancelled: '#ef4444',
  Completed: '#64748b',
};

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="font-display text-xl font-bold text-brand-950">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [trend, setTrend] = useState<{ _id: string; revenue: number; bookings: number }[]>([]);

  useEffect(() => {
    api.get('/dashboard/summary').then((r) => setSummary(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
    api.get('/dashboard/earnings-trend').then((r) => setTrend(r.data.data)).catch(() => {});
  }, []);

  return (
    <DashboardShell>
      <h1 className="mb-6 font-display text-2xl font-bold text-brand-950">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard icon={CalendarCheck} label="Total Bookings" value={summary?.totalBookings ?? '—'} />
        <StatCard icon={IndianRupee} label="Total Revenue" value={summary ? `₹${summary.totalRevenue.toLocaleString('en-IN')}` : '—'} />
        <StatCard icon={Car} label="Active Vehicles" value={summary?.activeVehicles ?? '—'} />
        <StatCard icon={RouteIcon} label="Total Routes" value={summary?.totalRoutes ?? '—'} />
        <StatCard icon={Users} label="Customers" value={summary?.totalUsers ?? '—'} />
        <StatCard icon={MessageSquare} label="Unread Messages" value={summary?.unreadMessages ?? '—'} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-700">Earnings (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1b5ef5" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#1b5ef5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#1b5ef5" fill="url(#revenue)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-semibold text-slate-700">Booking Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={summary?.statusBreakdown || []}
                dataKey="count"
                nameKey="_id"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
              >
                {(summary?.statusBreakdown || []).map((s) => (
                  <Cell key={s._id} fill={STATUS_COLORS[s._id] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {(summary?.statusBreakdown || []).map((s) => (
              <span key={s._id} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[s._id] || '#94a3b8' }} />
                {s._id} ({s.count})
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-6 overflow-x-auto p-5">
        <h2 className="mb-4 font-semibold text-slate-700">Recent Bookings</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
              <th className="pb-2">Ref</th>
              <th className="pb-2">Customer</th>
              <th className="pb-2">Type</th>
              <th className="pb-2">Amount</th>
              <th className="pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {(summary?.recentBookings || []).map((b) => (
              <tr key={b._id} className="border-b border-slate-50">
                <td className="py-2 font-medium text-brand-700">{b.bookingRef}</td>
                <td className="py-2">{b.user?.name || '-'}</td>
                <td className="py-2">{b.bookingType}</td>
                <td className="py-2">₹{b.totalAmount}</td>
                <td className="py-2">
                  <span className="badge bg-slate-100 text-slate-600">{b.status}</span>
                </td>
              </tr>
            ))}
            {summary && summary.recentBookings.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">No bookings yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
