import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Trash2, BookOpenText, Plus, Pencil, Eye, EyeOff } from 'lucide-react';import { Blog } from '@/types';
import { toast } from 'sonner';
import BlogFormModal from '@/components/admin/BlogFormModal';

export default function AdminBlog() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setBlogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Blog[]);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        toast.error('Gagal memuat posts.');
      }
    );
    return unsub;
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Yakin mau hapus post ini?')) return;
    try {
      await deleteDoc(doc(db, 'blogs', id));
      toast.success('Post dihapus.');
    } catch {
      toast.error('Gagal menghapus post.');
    }
  };

  const handleTogglePublish = async (b: Blog) => {
    try {
      await updateDoc(doc(db, 'blogs', b.id!), {
        published: !b.published,
        updatedAt: serverTimestamp(),
      });
      toast.success(b.published ? 'Post di-unpublish.' : 'Post dipublish.');
    } catch {
      toast.error('Gagal mengubah status.');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (b: Blog) => {
    setEditing(b);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  if (loading)
    return (
      <div className="p-10">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
      </div>
    );

  return (
    <div className="grid gap-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-heading text-2xl font-bold flex items-center gap-3">
          <BookOpenText className="w-6 h-6 text-emerald-400" /> Blog Management
        </h1>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Post
        </button>
      </div>

      <div className="grid gap-4">
        {blogs.map((b) => (
          <div
            key={b.id}
            className="p-4 border border-white/10 rounded-2xl bg-white/5 flex gap-4 items-center justify-between hover:bg-white/10 transition-all"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-lg truncate">{b.title}</h3>
                {!b.published && (
                  <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-400/10 border border-slate-400/20 px-2 py-0.5 rounded-full">
                    Draft
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs bg-emerald-400/10 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-widest font-black">
                  {b.category}
                </span>
                <span className="text-xs text-muted-foreground">{b.readingTime}</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="w-3 h-3" /> {b.views ?? 0} views
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => handleTogglePublish(b)}
                className="w-10 h-10 rounded-xl bg-white/5 text-slate-300 hover:text-cyan-400 border border-white/10 flex items-center justify-center transition-all"
                title={b.published ? 'Unpublish' : 'Publish'}
              >
                {b.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => openEdit(b)}
                className="w-10 h-10 rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition-all"
                title="Edit Post"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(b.id!)}
                className="w-10 h-10 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center justify-center hover:bg-danger hover:text-white transition-all"
                title="Delete Post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {blogs.length === 0 && (
          <div className="p-6 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            Belum ada post. Klik <span className="font-bold text-cyan-400">Add Post</span> untuk menambahkan.
          </div>
        )}
      </div>

      {showForm && <BlogFormModal blog={editing} onClose={closeForm} />}
    </div>
  );
}
