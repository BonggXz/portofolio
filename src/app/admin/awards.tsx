import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Trash2, Award, Plus, Pencil, Eye, EyeOff } from 'lucide-react';
import { Award as AwardType } from '@/types';
import { toast } from 'sonner';
import AwardFormModal from '@/components/admin/AwardFormModal';

export default function AdminAwards() {
  const [awards, setAwards] = useState<AwardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AwardType | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'awards'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAwards(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as AwardType[]);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        toast.error('Gagal memuat awards.');
      }
    );
    return unsub;
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Yakin mau hapus award ini?')) return;
    try {
      await deleteDoc(doc(db, 'awards', id));
      toast.success('Award dihapus.');
    } catch {
      toast.error('Gagal menghapus award.');
    }
  };

  const handleToggleVisible = async (a: AwardType) => {
    try {
      await updateDoc(doc(db, 'awards', a.id!), {
        visible: !a.visible,
        updatedAt: serverTimestamp(),
      });
      toast.success(a.visible ? 'Award disembunyikan.' : 'Award ditampilkan.');
    } catch {
      toast.error('Gagal mengubah visibility.');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (a: AwardType) => {
    setEditing(a);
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
          <Award className="w-6 h-6 text-amber-500" /> Awards Management
        </h1>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Award
        </button>
      </div>

      <div className="grid gap-4">
        {awards.map((a) => (
          <div
            key={a.id}
            className="p-4 border border-white/10 rounded-2xl bg-white/5 flex gap-4 items-center justify-between hover:bg-white/10 transition-all"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-lg truncate">{a.title}</h3>
                {!a.visible && (
                  <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-400/10 border border-slate-400/20 px-2 py-0.5 rounded-full">
                    Hidden
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full uppercase tracking-widest font-black">
                  {a.type}
                </span>
                <span className="text-xs text-muted-foreground">
                  {a.issuer} &bull; {a.year}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => handleToggleVisible(a)}
                className="w-10 h-10 rounded-xl bg-white/5 text-slate-300 hover:text-cyan-400 border border-white/10 flex items-center justify-center transition-all"
                title={a.visible ? 'Hide from public' : 'Show on public'}
              >
                {a.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => openEdit(a)}
                className="w-10 h-10 rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition-all"
                title="Edit Award"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(a.id!)}
                className="w-10 h-10 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center justify-center hover:bg-danger hover:text-white transition-all"
                title="Delete Award"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {awards.length === 0 && (
          <div className="p-6 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            Belum ada award. Klik <span className="font-bold text-cyan-400">Add Award</span> untuk menambahkan.
          </div>
        )}
      </div>

      {showForm && <AwardFormModal award={editing} onClose={closeForm} />}
    </div>
  );
}
