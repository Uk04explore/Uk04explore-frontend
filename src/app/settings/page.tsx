'use client';

import DashboardShell from '@/components/DashboardShell';
import { useAuth } from '@/lib/auth-context';

export default function SettingsPage() {
  const { staff } = useAuth();

  return (
    <DashboardShell>
      <h1 className="mb-6 font-display text-2xl font-bold text-brand-950">Settings</h1>

      <div className="card max-w-xl p-6">
        <h2 className="mb-4 font-semibold text-slate-700">My Profile</h2>
        <div className="space-y-3 text-sm">
          <div><span className="text-slate-400">Name:</span> <span className="font-medium text-slate-800">{staff?.name}</span></div>
          <div><span className="text-slate-400">Email:</span> <span className="font-medium text-slate-800">{staff?.email}</span></div>
          <div><span className="text-slate-400">Role:</span> <span className="font-medium text-slate-800">{staff?.role === 'superadmin' ? 'Super Admin' : 'Staff'}</span></div>
        </div>
      </div>

      <div className="card mt-6 max-w-xl p-6">
        <h2 className="mb-2 font-semibold text-slate-700">About this dashboard</h2>
        <p className="text-sm leading-relaxed text-slate-500">
          This admin console manages everything shown on the customer website: fleet &amp; vehicles, daily service
          routes, tour packages, religious tours, hotel listings, bookings, customer messages and plan-your-trip
          leads. Super admins can create staff accounts under &quot;Staff &amp; Access&quot; and grant them access to
          only the modules they need.
        </p>
      </div>
    </DashboardShell>
  );
}
