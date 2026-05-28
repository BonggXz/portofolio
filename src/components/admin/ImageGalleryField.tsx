import { useRef, useState } from 'react';
import { storage } from '@/lib/firebase';
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FieldShell } from './fields';

interface ImageGalleryFieldProps {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  hint?: string;
  folder?: string;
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
  } catch {}
}

export default function ImageGalleryField({
  label,
  value,
  onChange,
  hint,
  folder = 'gallery',
}: ImageGalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList) => {
    const list = Array.from(files);
    const valid = list.filter((f) => {
      if (!f.type.startsWith('image/')) {
        toast.error(`${f.name}: bukan image.`);
        return false;
      }
      if (f.size > MAX_SIZE_MB * 1024 * 1024) {
        toast.error(`${f.name}: lebih dari ${MAX_SIZE_MB}MB.`);
        return false;
      }
      return true;
    });
    if (valid.length === 0) return;

    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of valid) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const ref = storageRef(storage, path);
        await uploadBytes(ref, file, { contentType: file.type });
        uploaded.push(await getDownloadURL(ref));
      }
      onChange([...value, ...uploaded]);
      toast.success(`${uploaded.length} image ter-upload.`);
    } catch (err: any) {
      toast.error(err?.message || 'Gagal upload image.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async (idx: number) => {
    const url = value[idx];
    if (url) await safeDelete(url);
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <FieldShell label={label} hint={hint || 'Maks 5MB per image. Bisa pilih lebih dari satu.'}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) handleFiles(e.target.files);
        }}
      />

      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
          {value.map((url, i) => (
            <div key={url + i} className="relative rounded-lg overflow-hidden border border-white/10 bg-black/30 group aspect-square">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="absolute top-1 right-1 w-6 h-6 rounded-md bg-danger/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full min-h-[80px] rounded-xl border-2 border-dashed border-white/15 bg-black/20 hover:bg-black/30 hover:border-cyan-400/40 transition-all flex flex-col items-center justify-center gap-1.5 text-slate-300 disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            <span className="text-xs font-bold">Uploading…</span>
          </>
        ) : (
          <>
            <Upload className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-extrabold">Tambah image ke gallery</span>
          </>
        )}
      </button>
    </FieldShell>
  );
}
