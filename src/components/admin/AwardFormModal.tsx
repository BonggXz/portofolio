import { useState, FormEvent } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { Award } from '@/types';
import AdminFormShell from './AdminFormShell';
import { TextField, TextAreaField, SelectField, ToggleField, ListField, splitList } from './fields';
import ImageUploadField from './ImageUploadField';

interface AwardFormModalProps {
  award?: Award | null;
  onClose: () => void;
}

const TYPES = [
  { value: 'Certificate', label: 'Certificate' },
  { value: 'Competition', label: 'Competition' },
  { value: 'Medal', label: 'Medal' },
  { value: 'Media Highlight', label: 'Media Highlight' },
  { value: 'Recognition', label: 'Recognition' },
];

export default function AwardFormModal({ award, onClose }: AwardFormModalProps) {
  const isEdit = Boolean(award?.id);

  const [title, setTitle] = useState(award?.title ?? '');
  const [type, setType] = useState(award?.type ?? 'Certificate');
  const [issuer, setIssuer] = useState(award?.issuer ?? '');
  const [year, setYear] = useState(award?.year ?? String(new Date().getFullYear()));
  const [date, setDate] = useState(award?.date ?? '');
  const [description, setDescription] = useState(award?.description ?? '');
  const [imageUrl, setImageUrl] = useState(award?.imageUrl ?? '');
  const [credentialUrl, setCredentialUrl] = useState(award?.credentialUrl ?? '');
  const [tags, setTags] = useState((award?.tags ?? []).join(', '));
  const [visible, setVisible] = useState(award?.visible ?? true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!title.trim()) return toast.error('Title wajib diisi.');
    if (!issuer.trim()) return toast.error('Issuer wajib diisi.');

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        type,
        issuer: issuer.trim(),
        year: year.trim(),
        date: date.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        credentialUrl: credentialUrl.trim(),
        tags: splitList(tags),
        visible,
        updatedAt: serverTimestamp(),
      };

      if (isEdit && award?.id) {
        await updateDoc(doc(db, 'awards', award.id), payload);
        toast.success('Award diperbarui.');
      } else {
        await addDoc(collection(db, 'awards'), { ...payload, createdAt: serverTimestamp() });
        toast.success('Award ditambahkan.');
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan award.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminFormShell
      title={isEdit ? 'Edit Award' : 'Tambah Award / Certificate'}
      subtitle="Sertifikat, medali, atau highlight prestasi."
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-bold hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEdit ? 'Save Changes' : 'Create Award'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <TextField label="Title" value={title} onChange={setTitle} required placeholder="Nama penghargaan" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField label="Type" value={type} onChange={setType} options={TYPES} required />
          <TextField label="Issuer" value={issuer} onChange={setIssuer} required placeholder="Penyelenggara" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Year" value={year} onChange={setYear} placeholder="2025" />
          <TextField label="Date" value={date} onChange={setDate} type="date" hint="Format YYYY-MM-DD (opsional)" />
        </div>

        <TextAreaField label="Description" value={description} onChange={setDescription} rows={4} placeholder="Deskripsi singkat penghargaan." />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadField
            label="Certificate / Image"
            value={imageUrl}
            onChange={setImageUrl}
            folder="awards"
            hint="Foto sertifikat / medali (opsional)."
          />
          <TextField label="Credential URL" value={credentialUrl} onChange={setCredentialUrl} placeholder="https://... (link verifikasi)" />
        </div>

        <ListField label="Tags" value={tags} onChange={setTags} placeholder="iot, robotics, paper" rows={2} />

        <ToggleField label="Visible" description="Tampilkan di halaman publik." value={visible} onChange={setVisible} />
      </div>
    </AdminFormShell>
  );
}
