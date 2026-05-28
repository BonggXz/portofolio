import { useState, FormEvent } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { TechStack } from '@/types';
import AdminFormShell from './AdminFormShell';
import { TextField, SelectField, ToggleField } from './fields';

interface TechStackFormModalProps {
  techStack?: TechStack | null;
  onClose: () => void;
}

const CATEGORIES = [
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'iot', label: 'IoT / Hardware' },
  { value: 'programming', label: 'Programming' },
  { value: 'tools', label: 'Tools' },
  { value: 'design', label: 'Design' },
];

const ICON_TYPES = [
  { value: 'devicon', label: 'Devicon' },
  { value: 'lucide', label: 'Lucide Icon' },
];

export default function TechStackFormModal({ techStack, onClose }: TechStackFormModalProps) {
  const isEdit = Boolean(techStack?.id);

  const [name, setName] = useState(techStack?.name ?? '');
  const [category, setCategory] = useState(techStack?.category ?? 'frontend');
  const [iconType, setIconType] = useState(techStack?.iconType ?? 'devicon');
  const [iconName, setIconName] = useState(techStack?.iconName ?? '');
  const [visible, setVisible] = useState(techStack?.visible ?? true);
  const [saving, setSaving] = useState(false);

  const iconHint =
    iconType === 'devicon'
      ? 'Contoh: devicon-react-original colored. Lihat https://devicon.dev'
      : 'Contoh: database, bot, gamepad-2. Lihat https://lucide.dev';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!name.trim()) return toast.error('Name wajib diisi.');
    if (!iconName.trim()) return toast.error('Icon name wajib diisi.');

    setSaving(true);
    try {
      const payload: any = {
        name: name.trim(),
        category,
        iconType,
        iconName: iconName.trim(),
        visible,
        updatedAt: serverTimestamp(),
      };

      if (isEdit && techStack?.id) {
        await updateDoc(doc(db, 'techStacks', techStack.id), payload);
        toast.success('Tech stack diperbarui.');
      } else {
        // Append new items at the bottom by giving them a high order value;
        // exact order is finalized via drag & drop on the list.
        await addDoc(collection(db, 'techStacks'), {
          ...payload,
          order: Date.now(),
          createdAt: serverTimestamp(),
        });
        toast.success('Tech stack ditambahkan.');
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan tech stack.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminFormShell
      title={isEdit ? 'Edit Tech Stack' : 'Tambah Tech Stack'}
      subtitle="Stack teknologi yang ditampilkan di section Tech Stack."
      onClose={onClose}
      onSubmit={handleSubmit}
      size="md"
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
            {isEdit ? 'Save Changes' : 'Add Tech Stack'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <TextField label="Name" value={name} onChange={setName} required placeholder="React, Firebase, Arduino" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField label="Icon Type" value={iconType} onChange={setIconType} options={ICON_TYPES} required />
          <SelectField label="Category" value={category} onChange={setCategory} options={CATEGORIES} required />
        </div>

        <TextField
          label="Icon Name"
          value={iconName}
          onChange={setIconName}
          required
          placeholder={iconType === 'devicon' ? 'devicon-react-original colored' : 'database'}
          hint={iconHint}
        />

        <ToggleField label="Visible" description="Tampilkan di halaman publik." value={visible} onChange={setVisible} />
      </div>
    </AdminFormShell>
  );
}
