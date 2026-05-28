import { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Pin, PinOff, Trash2, UserRound, Search, Check, EyeOff, Clock } from 'lucide-react';
import { Comment } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

type StatusFilter = 'all' | 'pending' | 'approved' | 'hidden';

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'hidden', label: 'Hidden' },
];

export default function AdminComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Comment[]);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        toast.error('Gagal memuat comments.');
      }
    );
    return unsub;
  }, []);

  const handleTogglePin = async (c: Comment) => {
    try {
      await updateDoc(doc(db, 'comments', c.id!), {
        pinned: !c.pinned,
        pinnedAt: !c.pinned ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });
      toast.success(c.pinned ? 'Unpinned.' : 'Pinned.');
    } catch {
      toast.error('Gagal toggle pin.');
    }
  };

  const handleSetStatus = async (c: Comment, status: 'approved' | 'hidden' | 'pending') => {
    try {
      const update: any = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (status === 'approved' && !c.approvedAt) {
        update.approvedAt = serverTimestamp();
      }
      await updateDoc(doc(db, 'comments', c.id!), update);
      toast.success(
        status === 'approved' ? 'Comment di-approve.' : status === 'hidden' ? 'Comment disembunyikan.' : 'Status di-reset.'
      );
    } catch {
      toast.error('Gagal mengubah status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Yakin mau hapus comment ini?')) return;
    try {
      await deleteDoc(doc(db, 'comments', id));
      toast.success('Comment dihapus.');
    } catch {
      toast.error('Gagal menghapus comment.');
    }
  };

  const counts = useMemo(() => {
    return {
      all: comments.length,
      pending: comments.filter((c) => c.status === 'pending').length,
      approved: comments.filter((c) => c.status === 'approved').length,
      hidden: comments.filter((c) => c.status === 'hidden').length,
    };
  }, [comments]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    const result = comments
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) => c.name.toLowerCase().includes(term) || c.message.toLowerCase().includes(term));

    return [...result].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return 0;
    });
  }, [comments, search, statusFilter]);

  if (loading)
    return (
      <div className="p-10">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
      </div>
    );

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-heading text-2xl font-bold">Comments Moderation</h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search comments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-[250px] pl-9 pr-3 h-10 rounded-xl bg-white/5 border border-white/10 outline-none text-sm focus:border-cyan-400/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setStatusFilter(f.key)}
            className={cn(
              'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all',
              statusFilter === f.key
                ? 'bg-cyan-400/15 text-cyan-400 border-cyan-400/30'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            )}
          >
            {f.label}
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/30 border border-white/10">
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            Tidak ada comment yang cocok.
          </div>
        ) : (
          filtered.map((c) => {
            const date = c.createdAt?.toDate ? c.createdAt.toDate() : null;
            return (
              <div
                key={c.id}
                className="p-4 border border-white/10 rounded-2xl bg-white/5 flex gap-4 items-start"
              >
                <div className="w-10 h-10 rounded-full border border-cyan-400/30 bg-cyan-400/10 flex items-center justify-center flex-shrink-0">
                  {c.avatarUrl ? (
                    <img src={c.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <UserRound className="w-[18px] h-[18px] text-cyan-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white">{c.name}</span>
                    <StatusBadge status={c.status} />
                    {c.pinned && (
                      <span className="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-2 py-0.5 rounded-full">
                        Pinned
                      </span>
                    )}
                    {date && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(date, { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  <p className="text-sm mt-1.5 text-slate-300 break-words">{c.message}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  {c.status !== 'approved' && (
                    <button
                      onClick={() => handleSetStatus(c, 'approved')}
                      className="w-9 h-9 rounded-xl bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 flex items-center justify-center hover:bg-emerald-400/20 transition-all"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {c.status !== 'hidden' && (
                    <button
                      onClick={() => handleSetStatus(c, 'hidden')}
                      className="w-9 h-9 rounded-xl bg-white/5 text-slate-300 border border-white/10 flex items-center justify-center hover:text-white hover:bg-white/10 transition-all"
                      title="Hide"
                    >
                      <EyeOff className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleTogglePin(c)}
                    className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center transition-all',
                      c.pinned
                        ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                    )}
                    title={c.pinned ? 'Unpin' : 'Pin'}
                  >
                    {c.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDelete(c.id!)}
                    className="w-9 h-9 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center justify-center hover:bg-danger hover:text-white transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Comment['status'] }) {
  const map = {
    approved: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    pending: 'bg-amber-400/10 text-amber-400 border-amber-400/20',
    hidden: 'bg-slate-400/10 text-slate-400 border-slate-400/20',
  } as const;
  return (
    <span className={cn('text-[10px] uppercase font-bold border px-2 py-0.5 rounded-full', map[status] || map.pending)}>
      {status}
    </span>
  );
}
