'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadImages, apiErrorMessage } from '@/lib/api';

/** One image: upload to Cloudinary or paste a URL. Used for hero slides, founder photos, covers. */
export default function SingleImageField({
  label,
  value,
  onChange,
  folder,
  aspect = 'aspect-video',
}: {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  folder: string;
  aspect?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const [url] = await uploadImages([files[0]], folder);
      onChange(url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div>
      <label className="label-field">{label}</label>
      <div className={`group relative w-full overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 ${aspect}`}>
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X size={14} />
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={uploading}
          className={`absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs font-medium text-slate-500 transition ${
            value ? 'bg-black/0 opacity-0 hover:bg-black/40 hover:text-white hover:opacity-100' : 'hover:text-brand-600'
          }`}
        >
          {uploading ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
          {uploading ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
        </button>
      </div>
      <input
        className="input-field mt-2 text-xs"
        placeholder="…or paste an image URL"
        value={value || ''}
        onChange={(e) => onChange(e.target.value.trim())}
      />
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files)} />
    </div>
  );
}
