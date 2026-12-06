'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Pencil, Trash2, UploadCloud } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import Modal from '@/components/Modal';
import { api, apiErrorMessage, uploadImages } from '@/lib/api';
import type { GalleryItem } from '@/lib/types';

const CATEGORIES = ['Yatra', 'Tour', 'Fleet', 'Team', 'Other'];

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('Yatra');
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = () =>
    api
      .get('/gallery')
      .then((r) => setItems(r.data.data))
      .catch((e) => toast.error(apiErrorMessage(e)))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      const list = Array.from(files);
      for (let i = 0; i < list.length; i += 10) urls.push(...(await uploadImages(list.slice(i, i + 10), 'gallery')));
      await api.post('/gallery/bulk', { images: urls, category });
      toast.success(`${urls.length} photo(s) added to the gallery`);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  };

  const patch = async (id: string, body: Partial<GalleryItem>) => {
    try {
      const { data } = await api.patch(`/gallery/${id}`, body);
      setItems((list) => list.map((it) => (it._id === id ? data.data : it)));
      return true;
    } catch (err) {
      toast.error(apiErrorMessage(err));
      return false;
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this photo from the gallery?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      setItems((list) => list.filter((it) => it._id !== id));
      toast.success('Photo deleted');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const move = async (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    try {
      await api.patch('/gallery/reorder', { ids: next.map((n) => n._id) });
    } catch (err) {
      toast.error(apiErrorMessage(err));
      load();
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-950">Gallery</h1>
          <p className="text-sm text-slate-500">Shown under “Our Gallery” on the About page of the website and in the app. {items.length} photo(s).</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label className="label-field">Category for new photos</label>
            <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button className="btn-primary" disabled={uploading} onClick={() => input.current?.click()}>
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
            {uploading ? 'Uploading…' : 'Upload photos'}
          </button>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
        </div>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : items.length === 0 ? (
        <button onClick={() => input.current?.click()} className="card flex w-full flex-col items-center gap-2 border-2 border-dashed p-12 text-slate-500 hover:border-brand-400">
          <UploadCloud /> Upload your first trip photos
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((it, i) => (
            <div key={it._id} className={clsx('card overflow-hidden', !it.isActive && 'opacity-50')}>
              <div className="relative aspect-[4/3] bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.image} alt={it.caption || ''} className="h-full w-full object-cover" loading="lazy" />
                <span className="badge absolute left-2 top-2 bg-white/90 text-slate-700">{it.category}</span>
                {!it.isActive && <span className="badge absolute right-2 top-2 bg-slate-800 text-white">Hidden</span>}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-medium text-slate-700">{it.caption || <span className="text-slate-400">No caption</span>}</p>
                <p className="truncate text-xs text-slate-400">{it.location || '—'}</p>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex">
                    <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier">
                      <ArrowLeft size={15} />
                    </button>
                    <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move later">
                      <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="flex">
                    <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" onClick={() => patch(it._id, { isActive: !it.isActive })} aria-label={it.isActive ? 'Hide' : 'Show'}>
                      {it.isActive ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" onClick={() => setEditing(it)} aria-label="Edit">
                      <Pencil size={15} />
                    </button>
                    <button className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" onClick={() => remove(it._id)} aria-label="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit photo">
        {editing && (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await patch(editing._id, editing)) {
                toast.success('Photo updated');
                setEditing(null);
              }
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={editing.image} alt="" className="max-h-60 w-full rounded-lg object-cover" />
            <div>
              <label className="label-field">Caption</label>
              <input className="input-field" value={editing.caption || ''} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Location</label>
                <input className="input-field" value={editing.location || ''} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
              </div>
              <div>
                <label className="label-field">Category</label>
                <select className="input-field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label-field">Image URL</label>
              <input className="input-field" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} /> Visible on website and app
            </label>
            <button type="submit" className="btn-primary w-full">Save photo</button>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
}
