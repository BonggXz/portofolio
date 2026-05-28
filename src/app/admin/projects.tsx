import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Trash2, FolderKanban, Plus, Pencil, Eye, EyeOff, Star } from 'lucide-react';
import { Project } from '@/types';
import { toast } from 'sonner';
import ProjectFormModal from '@/components/admin/ProjectFormModal';

export default function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Project[]);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        toast.error('Gagal memuat projects.');
      }
    );
    return unsub;
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Yakin mau hapus project ini?')) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      toast.success('Project dihapus.');
    } catch {
      toast.error('Gagal menghapus project.');
    }
  };

  const handleToggleVisible = async (p: Project) => {
    try {
      await updateDoc(doc(db, 'projects', p.id!), {
        visible: !p.visible,
        updatedAt: serverTimestamp(),
      });
      toast.success(p.visible ? 'Project disembunyikan.' : 'Project ditampilkan.');
    } catch {
      toast.error('Gagal mengubah visibility.');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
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
          <FolderKanban className="w-6 h-6 text-cyan-400" /> Projects Management
        </h1>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      <div className="grid gap-4">
        {projects.map((p) => (
          <div
            key={p.id}
            className="p-4 border border-white/10 rounded-2xl bg-white/5 flex gap-4 items-center justify-between hover:bg-white/10 transition-all"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-lg truncate">{p.title}</h3>
                {p.featured && (
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3" /> Featured
                  </span>
                )}
                {!p.visible && (
                  <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-400/10 border border-slate-400/20 px-2 py-0.5 rounded-full">
                    Hidden
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs bg-cyan-400/10 text-cyan-400 px-2 py-0.5 rounded-full uppercase tracking-widest font-black">
                  {p.category}
                </span>
                <span className="text-xs text-muted-foreground">
                  {p.status} &bull; {p.year}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => handleToggleVisible(p)}
                className="w-10 h-10 rounded-xl bg-white/5 text-slate-300 hover:text-cyan-400 border border-white/10 flex items-center justify-center transition-all"
                title={p.visible ? 'Hide from public' : 'Show on public'}
              >
                {p.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => openEdit(p)}
                className="w-10 h-10 rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition-all"
                title="Edit Project"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(p.id!)}
                className="w-10 h-10 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center justify-center hover:bg-danger hover:text-white transition-all"
                title="Delete Project"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="p-6 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            Belum ada project. Klik <span className="font-bold text-cyan-400">Add Project</span> untuk menambahkan.
          </div>
        )}
      </div>

      {showForm && <ProjectFormModal project={editing} onClose={closeForm} />}
    </div>
  );
}
