'use client';

import { useEffect, useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { Upload, MessageCircle, Trash2, Users, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Client = { id: string; name: string; phone: string; email?: string; notes?: string };

const STORAGE_KEY = 'uk04_clients';

/** Normalises a phone number to international digits — strips everything except digits,
 * prepends 91 (India) if only 10 digits remain. Returns the digits-only string. */
function normalisePhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  // Indian mobile: 10 digits without country code
  if (digits.length === 10) digits = '91' + digits;
  return digits;
}

/** Parses an uploaded CSV file (name,phone,email,notes columns in any order, case-insensitive).
 * Tolerant of quoted cells and missing columns; the name+phone pair is required. */
function parseCsv(text: string): Client[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return [];
  const header = lines[0].split(',').map((s) => s.trim().toLowerCase().replace(/^"|"$/g, ''));
  const idx = (names: string[]) => names.map((n) => header.indexOf(n)).find((i) => i >= 0) ?? -1;
  const nameI = idx(['name', 'client name', 'full name']);
  const phoneI = idx(['phone', 'mobile', 'number', 'whatsapp']);
  const emailI = idx(['email', 'e-mail']);
  const notesI = idx(['notes', 'note', 'remark', 'remarks']);
  if (nameI < 0 || phoneI < 0) {
    throw new Error('CSV must have at least a "name" and "phone" column.');
  }
  return lines.slice(1).map((line, i) => {
    const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').trim()) || [];
    return {
      id: String(Date.now()) + '-' + i,
      name: cells[nameI] || '',
      phone: cells[phoneI] || '',
      email: emailI >= 0 ? cells[emailI] : undefined,
      notes: notesI >= 0 ? cells[notesI] : undefined,
    };
  }).filter((c) => c.name && c.phone);
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [broadcastMessage, setBroadcastMessage] = useState(
    'Namaste! New UK04 Explore tour just dropped — WhatsApp us for the full itinerary.',
  );
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string[]>([]);

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      try { setClients(JSON.parse(raw)); } catch { /* ignore */ }
    }
  }, []);

  const save = (next: Client[]) => {
    setClients(next);
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      if (parsed.length === 0) {
        toast.error('No valid clients found in the CSV. Make sure it has "name" and "phone" columns.');
        return;
      }
      save([...clients, ...parsed]);
      toast.success(`Imported ${parsed.length} clients.`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to parse CSV');
    }
    e.target.value = '';
  };

  const remove = (id: string) => save(clients.filter((c) => c.id !== id));

  const broadcast = () => {
    if (!clients.length) return toast.error('No clients to broadcast to.');
    if (!broadcastMessage.trim()) return toast.error('Write a message first.');

    setSending(true);
    setSentTo([]);

    // Open WhatsApp web with each client's normalised number and the message pre-filled.
    // The admin taps "Send" in each tab.
    const opened: string[] = [];
    clients.forEach((c, i) => {
      const digits = normalisePhone(c.phone);
      if (digits.length < 10) {
        toast.error(`Skipped ${c.name}: invalid phone "${c.phone}"`);
        return;
      }
      setTimeout(() => {
        const msg = encodeURIComponent(broadcastMessage.replace('{name}', c.name.split(' ')[0]));
        window.open(`https://wa.me/${digits}?text=${msg}`, '_blank');
        opened.push(`${c.name} (${c.phone})`);
        if (i === clients.length - 1) {
          setSentTo([...opened]);
          setSending(false);
        }
      }, i * 500);
    });

    toast.success(`Opening WhatsApp for ${clients.length} client(s) — press Send in each tab.`);
  };

  /** Add a single client manually */
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const addClient = () => {
    if (!newName.trim() || !newPhone.trim()) return toast.error('Name and phone are required.');
    const digits = normalisePhone(newPhone);
    if (digits.length < 10) return toast.error('Enter a valid phone number.');
    save([...clients, { id: String(Date.now()), name: newName.trim(), phone: newPhone.trim(), email: newEmail.trim() || undefined }]);
    setNewName(''); setNewPhone(''); setNewEmail('');
    setShowAdd(false);
    toast.success('Client added.');
  };

  const downloadTemplate = () => {
    const csv = 'name,phone,email,notes\nRam Sharma,+919876543210,ram@example.com,Prefers morning trips\nSeema Gupta,+917000012345,,Group of 4';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'clients-template.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Our Clients</h1>
        <p className="text-sm text-slate-500">
          Import your customer list from an Excel/CSV and broadcast new packages via WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Users size={18} className="text-brand-700" /> Client list ({clients.length})
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                + Add
              </button>
              <button onClick={downloadTemplate} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                <Download size={13} /> CSV template
              </button>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-800">
                <Upload size={13} /> Upload CSV
                <input type="file" accept=".csv,text/csv" onChange={handleUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Add client form */}
          {showAdd && (
            <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
              <div>
                <label className="text-xs font-medium text-slate-500">Name *</label>
                <input className="mt-0.5 block w-40 rounded border border-slate-200 px-2 py-1.5 text-sm" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ram Sharma" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500">Phone *</label>
                <input className="mt-0.5 block w-40 rounded border border-slate-200 px-2 py-1.5 text-sm" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+919876543210" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500">Email</label>
                <input className="mt-0.5 block w-44 rounded border border-slate-200 px-2 py-1.5 text-sm" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="ram@example.com" />
              </div>
              <button onClick={addClient} className="rounded-lg bg-brand-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-800">Save</button>
            </div>
          )}

          <div className="mt-4 max-h-[500px] overflow-y-auto rounded-lg border border-slate-100">
            {clients.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">
                No clients imported yet. Upload a CSV with at least a <code>name</code> and <code>phone</code> column, or click <b>+ Add</b> to add manually.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50">
                  <tr className="text-left text-xs text-slate-500">
                    <th className="px-4 py-2 font-medium">Name</th>
                    <th className="px-4 py-2 font-medium">Phone</th>
                    <th className="px-4 py-2 font-medium">WhatsApp #</th>
                    <th className="px-4 py-2 font-medium">Email</th>
                    <th className="px-4 py-2 font-medium">Notes</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => {
                    const digits = normalisePhone(c.phone);
                    const valid = digits.length >= 10;
                    return (
                      <tr key={c.id} className="border-t border-slate-50">
                        <td className="px-4 py-2 font-medium text-slate-800">{c.name}</td>
                        <td className="px-4 py-2 text-slate-600">{c.phone}</td>
                        <td className="px-4 py-2">
                          {valid ? (
                            <span className="flex items-center gap-1 text-xs text-green-600">
                              <CheckCircle2 size={13} /> +{digits}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-red-500">
                              <AlertCircle size={13} /> Invalid
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-slate-600">{c.email || '—'}</td>
                        <td className="px-4 py-2 text-slate-600">{c.notes || '—'}</td>
                        <td className="px-4 py-2 text-right">
                          <button onClick={() => remove(c.id)} className="text-rose-500 hover:text-rose-700" title="Remove">
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <MessageCircle size={18} className="text-[#25D366]" /> Broadcast new tour
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Sends a WhatsApp message to every client. Use <code>{'{name}'}</code> for personalization.
          </p>
          <textarea
            value={broadcastMessage}
            onChange={(e) => setBroadcastMessage(e.target.value)}
            rows={6}
            className="mt-3 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-brand-500"
          />

          {/* Preview: show which numbers will receive */}
          {clients.length > 0 && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3">
              <p className="mb-1 text-xs font-medium text-slate-600">Will send to:</p>
              <div className="max-h-28 space-y-0.5 overflow-y-auto text-xs text-slate-500">
                {clients.map((c) => {
                  const digits = normalisePhone(c.phone);
                  return (
                    <div key={c.id}>
                      {c.name} → <span className={digits.length >= 10 ? 'text-green-600' : 'text-red-500'}>+{digits}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={broadcast}
            disabled={!clients.length || sending}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1ea856] disabled:opacity-50"
          >
            <MessageCircle size={16} /> {sending ? 'Opening tabs…' : `Send to ${clients.length} clients`}
          </button>

          {sentTo.length > 0 && (
            <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
              <p className="mb-1 font-medium">Tabs opened for:</p>
              {sentTo.map((s, i) => <div key={i}>✓ {s}</div>)}
            </div>
          )}

          <p className="mt-3 text-xs text-slate-400">
            Opens one WhatsApp tab per client with the message pre-filled; press Send in each. For true bulk delivery, connect the WhatsApp Business API (we can wire that up once your WABA is approved).
          </p>
        </div>
      </div>

      <div className="card mt-5 p-5">
        <h3 className="font-semibold text-slate-800">Clients are stored privately in your browser</h3>
        <p className="mt-1 text-sm text-slate-500">
          Client contacts never leave this device — they are not visible to customers, staff, or anyone except whoever is signed into this admin browser profile. To share the list across admin devices, export it from here and re-upload on the other device.
        </p>
      </div>
    </DashboardShell>
  );
}
