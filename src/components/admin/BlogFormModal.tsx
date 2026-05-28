import { useState, FormEvent } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { Blog } from '@/types';
import AdminFormShell from './AdminFormShell';
import { TextField, TextAreaField, ToggleField } from './fields';
import ImageUploadField from './ImageUploadField';

interface BlogFormModalProps {
  blog?: Blog | null;
  onClose: () => void;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function toDateInput(value: any): string {
  if (!value) return '';
  try {
    if (typeof value === 'string') return value.slice(0, 10);
    if (value?.toDate) return value.toDate().toISOString().slice(0, 10);
    if (value instanceof Date) return value.toISOString().slice(0, 10);
  } catch {}
  return '';
}

function estimateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export default function BlogFormModal({ blog, onClose }: BlogFormModalProps) {
  const isEdit = Boolean(blog?.id);

  const [title, setTitle] = useState(blog?.title ?? '');
  const [slug, setSlug] = useState(blog?.slug ?? '');
  const [excerpt, setExcerpt] = useState(blog?.excerpt ?? '');
  const [content, setContent] = useState(blog?.content ?? '');
  const [category, setCategory] = useState(blog?.category ?? '');
  const [coverImageUrl, setCoverImageUrl] = useState(blog?.coverImageUrl ?? '');
  const [readingTime, setReadingTime] = useState(blog?.readingTime ?? '');
  const [published, setPublished] = useState(blog?.published ?? true);
  const [publishedAt, setPublishedAt] = useState(toDateInput(blog?.publishedAt) || new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!title.trim()) return toast.error('Title wajib diisi.');
    if (!content.trim()) return toast.error('Content wajib diisi.');

    setSaving(true);
    try {
      const finalSlug = slug.trim() || slugify(title);
      const finalReading = readingTime.trim() || estimateReadingTime(content);
      const publishedDate = publishedAt ? new Date(publishedAt) : new Date();

      const payload: any = {
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim() || content.trim().slice(0, 160),
        content: content.trim(),
        category: category.trim() || 'Notes',
        coverImageUrl: coverImageUrl.trim(),
        readingTime: finalReading,
        published,
        publishedAt: Timestamp.fromDate(publishedDate),
        updatedAt: serverTimestamp(),
      };

      if (isEdit && blog?.id) {
        await updateDoc(doc(db, 'blogs', blog.id), payload);
        toast.success('Post diperbarui.');
      } else {
        await addDoc(collection(db, 'blogs'), { ...payload, createdAt: serverTimestamp() });
        toast.success('Post ditambahkan.');
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan post.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminFormShell
      title={isEdit ? 'Edit Post' : 'Tambah Post'}
      subtitle="Catatan singkat, artikel, atau dokumentasi."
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
            {isEdit ? 'Save Changes' : 'Create Post'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <TextField label="Title" value={title} onChange={setTitle} required placeholder="Judul post" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Slug" value={slug} onChange={setSlug} placeholder="auto dari title kalau kosong" />
          <TextField label="Category" value={category} onChange={setCategory} placeholder="Research, IoT, Notes" />
        </div>

        <TextAreaField
          label="Excerpt"
          value={excerpt}
          onChange={setExcerpt}
          rows={2}
          placeholder="Ringkasan 1-2 kalimat (opsional, otomatis dari content)."
        />

        <TextAreaField label="Content" value={content} onChange={setContent} rows={12} required placeholder="# Heading

Paragraf teks. **Bold** dan *italic* didukung.

```javascript
console.log('Hello world');
```

- List item 1
- List item 2

> Blockquote

[Link](https://example.com)" hint="Mendukung Markdown: heading (#), bold (**), italic (*), code block (```bahasa), list (-), blockquote (>), link, table, dst." />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadField
            label="Cover Image"
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            folder="blogs"
            hint="Cover post (opsional)."
          />
          <TextField
            label="Reading Time"
            value={readingTime}
            onChange={setReadingTime}
            placeholder="otomatis hitung"
            hint="Kosongkan untuk auto: ~200 kata/menit."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Published Date" value={publishedAt} onChange={setPublishedAt} type="date" />
          <ToggleField label="Published" description="Tampilkan di halaman publik." value={published} onChange={setPublished} />
        </div>
      </div>
    </AdminFormShell>
  );
}
