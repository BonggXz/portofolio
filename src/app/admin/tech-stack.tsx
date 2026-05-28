import { useState, useEffect, useRef } from 'react';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  Loader2,
  Trash2,
  Layers,
  Plus,
  Pencil,
  Eye,
  EyeOff,
  GripVertical,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { TechStack } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import TechStackFormModal from '@/components/admin/TechStackFormModal';

function getLucideIcon(name: string) {
  const icons: any = LucideIcons;
  const toPascal = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  return icons[toPascal] || icons.Sparkles;
}

export default function AdminTechStack() {
  const [techStacks, setTechStacks] = useState<TechStack[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TechStack | null>(null);

  // Drag state
  const dragIndex = useRef<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'techStacks'), orderBy('order', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTechStacks(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as TechStack[]);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        toast.error('Gagal memuat tech stacks.');
      }
    );
    return unsub;
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Yakin mau hapus tech stack ini?')) return;
    try {
      await deleteDoc(doc(db, 'techStacks', id));
      toast.success('Tech stack dihapus.');
    } catch {
      toast.error('Gagal menghapus tech stack.');
    }
  };

  const handleToggleVisible = async (t: TechStack) => {
    try {
      await updateDoc(doc(db, 'techStacks', t.id!), {
        visible: !t.visible,
        updatedAt: serverTimestamp(),
      });
    } catch {
      toast.error('Gagal mengubah visibility.');
    }
  };

  const persistOrder = async (items: TechStack[]) => {
    setSavingOrder(true);
    try {
      const batch = writeBatch(db);
      items.forEach((item, idx) => {
        if (item.id) {
          batch.update(doc(db, 'techStacks', item.id), {
            order: idx + 1,
            updatedAt: serverTimestamp(),
          });
        }
      });
      await batch.commit();
    } catch {
      toast.error('Gagal menyimpan urutan.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragIndex.current = index;
    e.dataTransfer.effectAllowed = 'move';
    // Firefox needs data
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  };

  const handleDragEnd = () => {
    dragIndex.current = null;
    setOverIndex(null);
  };

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const from = dragIndex.current;
    dragIndex.current = null;
    setOverIndex(null);
    if (from === null || from === dropIndex) return;

    const next = [...techStacks];
    const [moved] = next.splice(from, 1);
    next.splice(dropIndex, 0, moved);
    setTechStacks(next); // optimistic
    await persistOrder(next);
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (t: TechStack) => {
    setEditing(t);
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
        <div>
          <h1 className="font-heading text-2xl font-bold flex items-center gap-3">
            <Layers className="w-6 h-6 text-fuchsia-400" /> Tech Stack Management
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-2">
            <GripVertical className="w-3.5 h-3.5" /> Drag baris untuk mengubah urutan tampilan.
            {savingOrder && (
              <span className="inline-flex items-center gap-1 text-cyan-400">
                <Loader2 className="w-3 h-3 animate-spin" /> Menyimpan urutan…
              </span>
            )}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl accent-gradient-bg text-[#02130d] text-sm font-bold hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Tech Stack
        </button>
      </div>

      <div className="grid gap-3" onDragEnd={handleDragEnd}>
        {techStacks.map((t, idx) => {
          const LucideIcon = t.iconType === 'lucide' ? getLucideIcon(t.iconName) : null;
          const isDragging = dragIndex.current === idx;
          const isOver = overIndex === idx && dragIndex.current !== null && dragIndex.current !== idx;

          return (
            <div
              key={t.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              className={cn(
                'p-3 pr-4 border rounded-2xl flex gap-3 items-center justify-between transition-all',
                isDragging
                  ? 'border-cyan-400/40 bg-cyan-400/5 opacity-50'
                  : isOver
                    ? 'border-cyan-400/50 bg-cyan-400/10 ring-2 ring-cyan-400/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
              )}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  className="w-8 h-8 grid place-items-center text-slate-500 hover:text-cyan-400 cursor-grab active:cursor-grabbing flex-shrink-0"
                  title="Drag untuk reorder"
                  onMouseDown={(e) => e.currentTarget.style.cursor = 'grabbing'}
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  {t.iconType === 'devicon' ? (
                    <i className={cn(`${t.iconName} text-xl`)} />
                  ) : LucideIcon ? (
                    <LucideIcon className="w-5 h-5 text-cyan-400" />
                  ) : (
                    <span className="text-xs">{t.iconName}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-white text-base truncate">{t.name}</h3>
                    {!t.visible && (
                      <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-400/10 border border-slate-400/20 px-2 py-0.5 rounded-full">
                        Hidden
                      </span>
                    )}
                  </div>
                  <span className="text-xs bg-fuchsia-400/10 text-fuchsia-400 px-2 py-0.5 rounded-full uppercase tracking-widest font-black inline-block mt-1">
                    {t.category}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleToggleVisible(t)}
                  className="w-9 h-9 rounded-xl bg-white/5 text-slate-300 hover:text-cyan-400 border border-white/10 flex items-center justify-center transition-all"
                  title={t.visible ? 'Hide from public' : 'Show on public'}
                >
                  {t.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => openEdit(t)}
                  className="w-9 h-9 rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition-all"
                  title="Edit Tech Stack"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(t.id!)}
                  className="w-9 h-9 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center justify-center hover:bg-danger hover:text-white transition-all"
                  title="Delete Tech Stack"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {techStacks.length === 0 && (
          <div className="p-6 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            Belum ada tech stack. Klik <span className="font-bold text-cyan-400">Add Tech Stack</span>.
          </div>
        )}
      </div>

      {showForm && <TechStackFormModal techStack={editing} onClose={closeForm} />}
    </div>
  );
}
