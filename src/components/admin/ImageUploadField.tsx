import { useRef, useState } from 'react';
import { storage } from '@/lib/firebase';
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { Upload, X, Loader2, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { FieldShell } from './fields';
import { cn } from '@/lib/utils';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  required?: boolean;
  folder?: string;
  /** Used to delete previous file when replacing if it lives in our bucket. */
  className?: string;
}

const MAX_SIZE_MB = 5;

function isOurStorageUrl(url: string) {
  return /firebasestorage\.googleapis\.com/i.test(url) || /firebasestorage\.app/i.test(url);
}

async function safeDelete(url: string) {
  try {
    if (!isOurStorageUrl(url)) return;
    const ref = storageRef(storage, url);
    await deleteObject(ref);
  } catch {
    // ignore — file may not exist or rules may not allow delete
  }
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  hint,
  required,
  folder = 'uploads',
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar.');
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Ukuran maksimal ${MAX_SIZE_MB}MB.`);
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const ref = storageRef(storage, path);
      await uploadBytes(ref, file, { contentType: file.type });
      const url = await getDownloadURL(ref);

      // Replace previous file if it was on our storage
      if (value) await safeDelete(value);

      onChange(url);
      toast.success('Image ter-upload.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal upload image.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    if (value) await safeDelete(value);
    onChange('');
  };

  return (
    <FieldShell label={label} hint={hint} required={required} className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/30 group">
          <img src={value} alt="" className="w-full max-h-56 object-cover" />
          <div className="absolute top-2 right-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="px-2.5 h-8 inline-flex items-center gap-1.5 rounded-lg bg-black/70 backdrop-blur text-xs font-bold text-white border border-white/20 hover:bg-black/85 transition-all"
              title="Replace"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-danger/80 backdrop-blur text-white border border-danger hover:bg-danger transition-all"
              title="Remove"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cn(
              'w-full min-h-[120px] rounded-xl border-2 border-dashed border-white/15 bg-black/20 hover:bg-black/30 hover:border-cyan-400/40 transition-all flex flex-col items-center justify-center gap-2 text-slate-300 disabled:opacity-60'
            )}
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                <span className="text-xs font-bold">Uploading…</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 text-cyan-400" />
                <span className="text-xs font-extrabold">Klik untuk upload image</span>
                <span className="text-[10px] text-muted-foreground">PNG, JPG, WebP — maks {MAX_SIZE_MB}MB</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowUrlInput((v) => !v)}
            className="self-start text-[11px] font-bold text-muted-foreground hover:text-cyan-400 inline-flex items-center gap-1.5"
          >
            <Link2 className="w-3 h-3" />
            {showUrlInput ? 'Sembunyikan input URL' : 'atau pakai URL eksternal'}
          </button>

          {showUrlInput && (
            <input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 outline-none text-sm focus:border-cyan-400/50"
            />
          )}
        </div>
      )}
    </FieldShell>
  );
}
