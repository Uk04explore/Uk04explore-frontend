'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import SingleImageField from '@/components/SingleImageField';
import { api, apiErrorMessage } from '@/lib/api';
import type { Destination, Founder, HeroSlide, SiteContent, Stat, Testimonial } from '@/lib/types';

const TABS = [
  { key: 'hero', label: 'Hero slides' },
  { key: 'founders', label: 'About & founders' },
  { key: 'stats', label: 'Stats' },
  { key: 'destinations', label: 'Destinations' },
  { key: 'testimonials', label: 'Reviews' },
  { key: 'contact', label: 'Contact & social' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

const KIND_LABEL: Record<HeroSlide['kind'], string> = {
  'scene-mountain': 'Animated hills + UK04 car',
  'scene-temple': 'Animated mandir',
  image: 'Photo (fleet, trips…)',
};

const STAT_ICONS = ['users', 'map', 'mountain', 'star', 'award', 'car'];

/** Move, remove and add helpers for the repeatable lists on this page. */
function listOps<T>(list: T[], set: (next: T[]) => void) {
  return {
    update: (i: number, patch: Partial<T>) => set(list.map((it, idx) => (idx === i ? { ...it, ...patch } : it))),
    remove: (i: number) => set(list.filter((_, idx) => idx !== i)),
    move: (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      set(next);
    },
    add: (item: T) => set([...list, item]),
  };
}

function RowTools({ i, total, onMove, onRemove, extra }: { i: number; total: number; onMove: (i: number, d: number) => void; onRemove: (i: number) => void; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1">
      {extra}
      <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label="Move up">
        <ArrowUp size={16} />
      </button>
      <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" disabled={i === total - 1} onClick={() => onMove(i, 1)} aria-label="Move down">
        <ArrowDown size={16} />
      </button>
      <button
        type="button"
        className="rounded-lg p-1.5 text-red-400 hover:bg-red-50"
        onClick={() => confirm('Remove this item?') && onRemove(i)}
        aria-label="Remove"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function Field({ label, value, onChange, textarea, placeholder, type = 'text' }: { label: string; value?: string | number; onChange: (v: string) => void; textarea?: boolean; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="label-field">{label}</label>
      {textarea ? (
        <textarea className="input-field" rows={3} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="input-field" type={type} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export default function ContentPage() {
  const [site, setSite] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<TabKey>('hero');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api
      .get('/site')
      .then((r) => setSite(r.data.data))
      .catch((e) => toast.error(apiErrorMessage(e)));
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setSite((s) => (s ? { ...s, [key]: value } : s));
    setDirty(true);
  };

  const save = async () => {
    if (!site) return;
    setSaving(true);
    try {
      const payload = {
        ...site,
        heroSlides: site.heroSlides.map((s, i) => ({ ...s, order: i })),
        founders: site.founders.map((f, i) => ({ ...f, order: i })),
      };
      const { data } = await api.put('/site', payload);
      setSite(data.data);
      setDirty(false);
      toast.success('Saved — live on the website and app within a minute');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!site) {
    return (
      <DashboardShell>
        <div className="flex items-center gap-2 text-slate-400">
          <Loader2 className="animate-spin" size={18} /> Loading content…
        </div>
      </DashboardShell>
    );
  }

  const slides = listOps(site.heroSlides, (v) => patch('heroSlides', v));
  const founders = listOps(site.founders, (v) => patch('founders', v));
  const stats = listOps(site.stats, (v) => patch('stats', v));
  const dests = listOps(site.destinations, (v) => patch('destinations', v));
  const reviews = listOps(site.testimonials, (v) => patch('testimonials', v));

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-950">Website & App Content</h1>
          <p className="text-sm text-slate-500">Everything here shows on both the website and the Android app. No code changes needed.</p>
        </div>
        <button onClick={save} disabled={saving || !dirty} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {dirty ? 'Save changes' : 'All changes saved'}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={clsx('rounded-full px-4 py-2 text-sm font-medium transition', tab === t.key ? 'bg-brand-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ───────── HERO ───────── */}
      {tab === 'hero' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-end gap-4 p-4">
            <div className="w-48">
              <Field label="Seconds per slide" type="number" value={Math.round(site.heroIntervalMs / 1000)} onChange={(v) => patch('heroIntervalMs', Math.max(3, Number(v) || 6) * 1000)} />
            </div>
            <p className="text-sm text-slate-500">Slides play in this order. Use the animated scenes for the opening, then photos of your cars and trips.</p>
          </div>
          {site.heroSlides.map((s, i) => (
            <div key={s._id || i} className={clsx('card p-5', s.isActive === false && 'opacity-60')}>
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-slate-700">
                  Slide {i + 1} · <span className="text-brand-700">{KIND_LABEL[s.kind]}</span>
                </p>
                <RowTools
                  i={i}
                  total={site.heroSlides.length}
                  onMove={slides.move}
                  onRemove={slides.remove}
                  extra={
                    <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" onClick={() => slides.update(i, { isActive: s.isActive === false })} aria-label={s.isActive === false ? 'Show slide' : 'Hide slide'}>
                      {s.isActive === false ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
              </div>
              <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
                <div className="space-y-3">
                  <div>
                    <label className="label-field">Background</label>
                    <select className="input-field" value={s.kind} onChange={(e) => slides.update(i, { kind: e.target.value as HeroSlide['kind'] })}>
                      {Object.entries(KIND_LABEL).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                  {s.kind === 'image' && <SingleImageField label="Photo" folder="hero" value={s.image} onChange={(image) => slides.update(i, { image })} />}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Small label" value={s.eyebrow} placeholder="Explore Uttarakhand" onChange={(v) => slides.update(i, { eyebrow: v })} />
                  <div />
                  <Field label="Headline (white)" value={s.title} placeholder="Your Gateway to" onChange={(v) => slides.update(i, { title: v })} />
                  <Field label="Headline (green line)" value={s.highlight} placeholder="the Himalayas" onChange={(v) => slides.update(i, { highlight: v })} />
                  <div className="sm:col-span-2">
                    <Field label="Description" textarea value={s.subtitle} onChange={(v) => slides.update(i, { subtitle: v })} />
                  </div>
                  <Field label="Button text" value={s.ctaLabel} placeholder="Book Your Ride" onChange={(v) => slides.update(i, { ctaLabel: v })} />
                  <Field label="Button link" value={s.ctaLink} placeholder="/daily-services" onChange={(v) => slides.update(i, { ctaLink: v })} />
                </div>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline" onClick={() => slides.add({ kind: 'image', title: '', highlight: '', ctaLabel: 'Book Now', ctaLink: '/fleet', isActive: true })}>
              <Plus size={16} /> Add photo slide
            </button>
            <button type="button" className="btn-outline" onClick={() => slides.add({ kind: 'scene-mountain', title: 'Your Gateway to', highlight: 'the Himalayas', isActive: true })}>
              <Plus size={16} /> Add animated scene
            </button>
          </div>
        </div>
      )}

      {/* ───────── ABOUT + FOUNDERS ───────── */}
      {tab === 'founders' && (
        <div className="space-y-6">
          <div className="card grid gap-4 p-5 lg:grid-cols-[1fr_320px]">
            <div className="grid gap-3">
              <Field label="Tagline" value={site.brand.tagline} onChange={(v) => patch('brand', { ...site.brand, tagline: v })} />
              <Field label="About heading" value={site.about.heading} onChange={(v) => patch('about', { ...site.about, heading: v })} />
              <Field label="Intro" textarea value={site.about.intro} onChange={(v) => patch('about', { ...site.about, intro: v })} />
              <Field label="Our story" textarea value={site.about.story} onChange={(v) => patch('about', { ...site.about, story: v })} />
              <Field label="Mission line" value={site.about.mission} onChange={(v) => patch('about', { ...site.about, mission: v })} />
            </div>
            <SingleImageField label="About page cover photo" folder="about" value={site.about.coverImage} onChange={(v) => patch('about', { ...site.about, coverImage: v })} />
          </div>

          <h2 className="font-display text-lg font-bold text-brand-950">Founders</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {site.founders.map((f: Founder, i) => (
              <div key={f._id || i} className="card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-semibold text-slate-700">{f.name || 'New founder'}</p>
                  <RowTools i={i} total={site.founders.length} onMove={founders.move} onRemove={founders.remove} />
                </div>
                <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                  <SingleImageField label="Photo" folder="founders" aspect="aspect-[4/5]" value={f.photo} onChange={(photo) => founders.update(i, { photo })} />
                  <div className="space-y-3">
                    <Field label="Name" value={f.name} onChange={(v) => founders.update(i, { name: v })} />
                    <Field label="Title" value={f.role} placeholder="Founder" onChange={(v) => founders.update(i, { role: v })} />
                    <Field label="Short bio" textarea value={f.bio} onChange={(v) => founders.update(i, { bio: v })} />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Phone (optional)" value={f.phone} onChange={(v) => founders.update(i, { phone: v })} />
                      <Field label="Instagram URL" value={f.instagram} onChange={(v) => founders.update(i, { instagram: v })} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="btn-outline" onClick={() => founders.add({ name: '', role: 'Founder', bio: '', photo: '' })}>
            <Plus size={16} /> Add person
          </button>
        </div>
      )}

      {/* ───────── STATS ───────── */}
      {tab === 'stats' && (
        <div className="space-y-3">
          {site.stats.map((s: Stat, i) => (
            <div key={s._id || i} className="card grid items-end gap-3 p-4 sm:grid-cols-[140px_120px_90px_1fr_auto]">
              <div>
                <label className="label-field">Icon</label>
                <select className="input-field" value={s.icon} onChange={(e) => stats.update(i, { icon: e.target.value })}>
                  {STAT_ICONS.map((ic) => <option key={ic}>{ic}</option>)}
                </select>
              </div>
              <Field label="Number" type="number" value={s.value} onChange={(v) => stats.update(i, { value: Number(v) })} />
              <Field label="Suffix" value={s.suffix} placeholder="+" onChange={(v) => stats.update(i, { suffix: v })} />
              <Field label="Label" value={s.label} onChange={(v) => stats.update(i, { label: v })} />
              <RowTools i={i} total={site.stats.length} onMove={stats.move} onRemove={stats.remove} />
            </div>
          ))}
          <button type="button" className="btn-outline" onClick={() => stats.add({ icon: 'star', value: 0, suffix: '+', label: '' })}>
            <Plus size={16} /> Add stat
          </button>
        </div>
      )}

      {/* ───────── DESTINATIONS ───────── */}
      {tab === 'destinations' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {site.destinations.map((d: Destination, i) => (
              <div key={d._id || i} className="card space-y-3 p-4">
                <div className="flex justify-end">
                  <RowTools i={i} total={site.destinations.length} onMove={dests.move} onRemove={dests.remove} />
                </div>
                <SingleImageField label="Photo" folder="destinations" value={d.image} onChange={(image) => dests.update(i, { image })} />
                <Field label="Name" value={d.name} onChange={(v) => dests.update(i, { name: v })} />
                <Field label="District / area" value={d.location} onChange={(v) => dests.update(i, { location: v })} />
              </div>
            ))}
          </div>
          <button type="button" className="btn-outline" onClick={() => dests.add({ name: '', location: '', image: '' })}>
            <Plus size={16} /> Add destination
          </button>
        </div>
      )}

      {/* ───────── TESTIMONIALS ───────── */}
      {tab === 'testimonials' && (
        <div className="space-y-3">
          {site.testimonials.map((t: Testimonial, i) => (
            <div key={t._id || i} className="card grid gap-3 p-4 md:grid-cols-[1fr_1fr_100px_auto]">
              <Field label="Name" value={t.name} onChange={(v) => reviews.update(i, { name: v })} />
              <Field label="City" value={t.place} onChange={(v) => reviews.update(i, { place: v })} />
              <Field label="Stars" type="number" value={t.rating ?? 5} onChange={(v) => reviews.update(i, { rating: Math.min(5, Math.max(1, Number(v) || 5)) })} />
              <div className="self-end">
                <RowTools i={i} total={site.testimonials.length} onMove={reviews.move} onRemove={reviews.remove} />
              </div>
              <div className="md:col-span-4">
                <Field label="Review" textarea value={t.text} onChange={(v) => reviews.update(i, { text: v })} />
              </div>
            </div>
          ))}
          <button type="button" className="btn-outline" onClick={() => reviews.add({ name: '', place: '', text: '', rating: 5 })}>
            <Plus size={16} /> Add review
          </button>
        </div>
      )}

      {/* ───────── CONTACT ───────── */}
      {tab === 'contact' && (
        <div className="card grid max-w-3xl gap-4 p-5 sm:grid-cols-2">
          {(
            [
              ['phone', 'Phone'],
              ['whatsapp', 'WhatsApp number'],
              ['email', 'Email'],
              ['address', 'Address'],
              ['mapLink', 'Google Maps link'],
              ['instagram', 'Instagram URL'],
              ['facebook', 'Facebook URL'],
              ['youtube', 'YouTube URL'],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label} value={site.contact[key]} onChange={(v) => patch('contact', { ...site.contact, [key]: v })} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

