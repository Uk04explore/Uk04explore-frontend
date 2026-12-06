'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import Image from 'next/image';
import {
  LayoutDashboard,
  Car,
  Route as RouteIcon,
  Package,
  Landmark,
  Hotel,
  CalendarCheck,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  Map,
  UserCheck,
  LayoutTemplate,
  Images,
  BellRing,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import type { PermissionModule } from '@/lib/types';

const navItems: { href: string; label: string; icon: any; module: PermissionModule }[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard' },
  { href: '/bookings', label: 'Bookings', icon: CalendarCheck, module: 'bookings' },
  { href: '/trip-requests', label: 'Trip Requests', icon: Map, module: 'bookings' },
  { href: '/vehicles', label: 'Fleet / Vehicles', icon: Car, module: 'vehicles' },
  { href: '/routes', label: 'Daily Services', icon: RouteIcon, module: 'routes' },
  { href: '/tour-packages', label: 'Tour Packages', icon: Package, module: 'tourPackages' },
  { href: '/religious-tours', label: 'Religious Tours', icon: Landmark, module: 'religiousTours' },
  { href: '/hotels', label: 'Hotels', icon: Hotel, module: 'hotels' },
  { href: '/messages', label: 'Messages', icon: MessageSquare, module: 'messages' },
  { href: '/clients', label: 'Our Clients', icon: UserCheck, module: 'messages' },
  { href: '/content', label: 'Website & App Content', icon: LayoutTemplate, module: 'content' },
  { href: '/gallery', label: 'Gallery', icon: Images, module: 'gallery' },
  { href: '/notifications', label: 'Notifications', icon: BellRing, module: 'notifications' },
  { href: '/staff', label: 'Staff & Access', icon: Users, module: 'staff' },
  { href: '/settings', label: 'Settings', icon: Settings, module: 'settings' },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { staff, loading, logout, can } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !staff) router.replace('/login');
  }, [loading, staff, router]);

  if (loading || !staff) {
    return <div className="flex min-h-screen items-center justify-center text-slate-400">Loading…</div>;
  }

  const visibleItems = navItems.filter((item) => can(item.module));

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-100 bg-white transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5 font-display text-lg font-bold text-brand-950">
          <Image src="/logo.webp" alt="UK04 Explore" width={32} height={32} className="h-8 w-8 rounded-full object-contain" />
          <span className="flex items-baseline gap-1">
            <span>UK04</span> <span className="bg-gradient-to-r from-brand-500 via-accent-500 to-brand-500 bg-clip-text text-transparent">Admin</span>
          </span>
        </div>
        <nav className="max-h-[calc(100vh-4rem)] space-y-1 overflow-y-auto p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                  active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 lg:pl-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="lg:hidden" onClick={() => setMobileOpen((o) => !o)}>
            <Menu />
          </button>
          <div className="hidden text-sm text-slate-500 lg:block">
            Welcome back, <span className="font-semibold text-slate-800">{staff.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge bg-brand-50 text-brand-700">{staff.role === 'superadmin' ? 'Super Admin' : 'Staff'}</span>
            <button
              onClick={async () => {
                await logout();
                router.push('/login');
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
