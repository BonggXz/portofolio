import { useState, FormEvent } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { Project } from '@/types';
import AdminFormShell from './AdminFormShell';
import { TextField, TextAreaField, SelectField, ToggleField, ListField, splitList } from './fields';
import ImageUploadField from './ImageUploadField';
import ImageGalleryField from './ImageGalleryField';

interface ProjectFormModalProps {
  project?: Project | null;
  onClose: () => void;
}

const CATEGORIES = [
  { value: 'iot', label: 'IoT' },
  { value: 'web', label: 'Web' },
  { value: 'game', label: 'Game' },
  { value: 'research', label: 'Research' },
  { value: 'robotics', label: 'Robotics' },
];

const STATUSES = [
  { value: 'Concept', label: 'Concept' },
  { value: 'Prototype', label: 'Prototype' },
  { value: 'Development', label: 'Development' },
  { value: 'Awarded', label: 'Awarded' },
  { value: 'Released', label: 'Released' },
  { value: 'Archived', label: 'Archived' },
];

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function ProjectFormModal({ project, onClose }: ProjectFormModalProps) {
  const isEdit = Boolean(project?.id);

  const [title, setTitle] = useState(project?.title ?? '');
  const [slug, setSlug] = useState(project?.slug ?? '');
  const [category, setCategory] = useState(project?.category ?? 'web');
  const [status, setStatus] = useState(project?.status ?? 'Development');
  const [year, setYear] = useState(project?.year ?? String(new Date().getFullYear()));
  const [role, setRole] = useState(project?.role ?? '');
  const [shortDescription, setShortDescription] = useState(project?.shortDescription ?? '');
  const [longDescription, setLongDescription] = useState(project?.longDescription ?? '');
  const [techStacks, setTechStacks] = useState((project?.techStacks ?? []).join(', '));
  const [features, setFeatures] = useState((project?.features ?? []).join('\n'));
  const [achievements, setAchievements] = useState((project?.achievements ?? []).join('\n'));
  const [thumbnailUrl, setThumbnailUrl] = useState(project?.thumbnailUrl ?? '');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(project?.galleryUrls ?? []);
  const [demoUrl, setDemoUrl] = useState(project?.demoUrl ?? '');
  const [repoUrl, setRepoUrl] = useState(project?.repoUrl ?? '');
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [visible, setVisible] = useState(project?.visible ?? true);

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!title.trim()) return toast.error('Title wajib diisi.');
    if (!shortDescription.trim()) return toast.error('Short description wajib diisi.');

    setSaving(true);
    try {
      const finalSlug = slug.trim() || slugify(title);
      const payload = {
        title: title.trim(),
        slug: finalSlug,
        category,
        status,
        year: year.trim(),
        role: role.trim(),
        shortDescription: shortDescription.trim(),
        longDescription: longDescription.trim() || shortDescription.trim(),
        techStacks: splitList(techStacks),
        features: splitList(features),
        achievements: splitList(achievements),
        thumbnailUrl: thumbnailUrl.trim(),
        galleryUrls: galleryUrls.filter((u) => u && u.trim().length > 0),
        demoUrl: demoUrl.trim(),
        repoUrl: repoUrl.trim(),
        featured,
        visible,
        updatedAt: serverTimestamp(),
      };

      if (isEdit && project?.id) {
        await updateDoc(doc(db, 'projects', project.id), payload);
        toast.success('Project diperbarui.');
      } else {
        await addDoc(collection(db, 'projects'), { ...payload, createdAt: serverTimestamp() });
        toast.success('Project ditambahkan.');
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminFormShell
      title={isEdit ? 'Edit Project' : 'Tambah Project'}
      subtitle="Isi detail project. Field opsional bisa dikosongkan."
      onClose={onClose}
      onSubmit={handleSubmit}
      size="xl"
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
            {isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title" value={title} onChange={setTitle} required placeholder="Nama project" />
          <TextField
            label="Slug"
            value={slug}
            onChange={setSlug}
            placeholder="auto dari title kalau kosong"
            hint="Otomatis dibuat dari title kalau dikosongkan."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField label="Category" value={category} onChange={setCategory} options={CATEGORIES} required />
          <SelectField label="Status" value={status} onChange={setStatus} options={STATUSES} required />
          <TextField label="Year" value={year} onChange={setYear} placeholder="2026" />
        </div>

        <TextField label="Role" value={role} onChange={setRole} placeholder="Web Developer, Researcher, dll." />

        <TextAreaField
          label="Short Description"
          value={shortDescription}
          onChange={setShortDescription}
          required
          rows={2}
          placeholder="Ringkasan 1-2 kalimat."
        />

        <TextAreaField
          label="Long Description"
          value={longDescription}
          onChange={setLongDescription}
          rows={5}
          placeholder="Cerita lengkap project."
        />

        <ListField label="Tech Stacks" value={techStacks} onChange={setTechStacks} placeholder="React, Tailwind, Firebase" />

        <ListField label="Features" value={features} onChange={setFeatures} placeholder="Satu fitur per baris" rows={4} />

        <ListField
          label="Achievements"
          value={achievements}
          onChange={setAchievements}
          placeholder="Penghargaan / pencapaian (opsional)"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadField
            label="Thumbnail"
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            folder="projects"
            hint="Gambar utama project (opsional)."
          />
          <TextField label="Demo URL" value={demoUrl} onChange={setDemoUrl} placeholder="https://..." />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Repo URL" value={repoUrl} onChange={setRepoUrl} placeholder="https://github.com/..." />
          <ImageGalleryField label="Gallery" value={galleryUrls} onChange={setGalleryUrls} folder="projects/gallery" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <ToggleField label="Featured" description="Tampilkan sebagai project unggulan." value={featured} onChange={setFeatured} />
          <ToggleField label="Visible" description="Tampilkan di halaman publik." value={visible} onChange={setVisible} />
        </div>
      </div>
    </AdminFormShell>
  );
}
