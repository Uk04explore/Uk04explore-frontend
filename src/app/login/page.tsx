'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/auth-context';

export default function AdminLoginPage() {
  const { login, staff } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (staff) router.replace('/');
  }, [staff, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      router.push('/');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center justify-center gap-2">
          <Image src="/logo.webp" alt="UK04 Explore" width={72} height={72} className="rounded-full shadow-lg" />
          <div className="font-display text-2xl font-bold text-brand-950">
            UK04 <span className="bg-gradient-to-r from-brand-500 via-accent-500 to-brand-500 bg-clip-text text-transparent">Admin</span>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label-field">Email</label>
            <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input type="password" required className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Logging in…' : 'Login'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-400">Staff accounts are created by a super admin from the Staff &amp; Access page.</p>
      </div>
    </div>
  );
}
