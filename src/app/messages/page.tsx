'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Mail, MailOpen } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { api, apiErrorMessage } from '@/lib/api';
import type { ContactMessage } from '@/lib/types';

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const load = () => api.get('/contact').then((r) => setMessages(r.data.data)).catch((e) => toast.error(apiErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await api.patch(`/contact/${id}`, { replied: true }).then(load).catch((e) => toast.error(apiErrorMessage(e)));
  };
  const remove = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    await api.delete(`/contact/${id}`).then(() => { toast.success('Deleted'); load(); }).catch((e) => toast.error(apiErrorMessage(e)));
  };

  return (
    <DashboardShell>
      <h1 className="mb-6 font-display text-2xl font-bold text-brand-950">Messages</h1>
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m._id} className={`card p-4 ${!m.isRead ? 'border-brand-200 bg-brand-50/40' : ''}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-brand-950">{m.name} <span className="text-xs font-normal text-slate-400">· {m.email}{m.phone ? ` · ${m.phone}` : ''}</span></p>
                <p className="text-xs text-slate-400">{m.subject} · {new Date(m.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => markRead(m._id)} className="btn-outline !py-1.5 text-xs">{m.isRead ? <MailOpen size={13} /> : <Mail size={13} />} {m.isRead ? 'Read' : 'Mark Read'}</button>
                <button onClick={() => remove(m._id)} className="btn-danger"><Trash2 size={13} /></button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{m.message}</p>
          </div>
        ))}
        {messages.length === 0 && <p className="text-center text-slate-400">No messages yet.</p>}
      </div>
    </DashboardShell>
  );
}
