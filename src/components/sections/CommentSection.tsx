import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';
import { MessagesSquare, ImagePlus, Send, UserRound, Pin } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Comment } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export default function CommentSection() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'comments'), where('status', '==', 'approved'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Comment[];
        data.sort((a, b) => {
          if (a.pinned && !b.pinned) return -1;
          if (!a.pinned && b.pinned) return 1;
          const timeA = a.approvedAt?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
          const timeB = b.approvedAt?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        });
        setComments(data);
      },
      (err) => {
        console.error("Failed to load comments", err);
      }
    );
    return unsub;
  }, []);

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= 120) {
      setMessage(val);
      setCharCount(val.length);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Nama wajib diisi.");
    if (!message.trim()) return toast.error("Pesan wajib diisi.");
    if (message.length > 120) return toast.error("Pesan maksimal 120 karakter.");

    setIsSubmitting(true);
    try {
        await addDoc(collection(db, 'comments'), {
            name: name.trim(),
            message: message.trim(),
            avatarUrl: null,
            status: 'approved',
            pinned: false,
            createdAt: serverTimestamp(),
            approvedAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        toast.success("Komentar berhasil dikirim.");
        setName("");
        setMessage("");
        setCharCount(0);
    } catch (err) {
        toast.error("Gagal mengirim komentar.");
        console.error(err);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <section className="section" id="comment">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <MessagesSquare className="h-[15px] w-[15px]" /> Public
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              Public Comment
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-[0.88fr_1.12fr] max-md:grid-cols-1 gap-[18px] max-w-[900px] mx-auto items-start">
          <Reveal delay={0.1}>
            <form onSubmit={handleSubmit} className="glass p-6 max-sm:p-5 rounded-[22px] flex flex-col h-full">
              <h3 className="font-heading text-2xl leading-[1.15]">Write a Comment</h3>
              <p className="mt-2.5 text-[#8b98aa] text-sm">
                Pesan singkat maksimal 120 karakter. Komentar publik akan langsung muncul.
              </p>
              
              <div className="grid gap-2 mt-6">
                <label htmlFor="commentName" className="text-[#cbd5e1] text-xs font-extrabold">
                  Name <span className="text-[#fb7185]">*</span>
                </label>
                <input 
                  type="text" 
                  id="commentName" 
                  autoComplete="name"
                  placeholder="Enter your name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-3.5 border border-white/10 rounded-2xl bg-white/5 text-foreground outline-none transition-all duration-250 focus:border-cyan-400/40 focus:shadow-[0_0_0_4px_rgba(34,211,238,0.08)]"
                />
              </div>
              
              <div className="grid gap-2 mt-4">
                <label htmlFor="commentMessage" className="text-[#cbd5e1] text-xs font-extrabold">
                  Message <span className="text-[#fb7185]">*</span>
                </label>
                <textarea 
                  id="commentMessage" 
                  placeholder="Write your message here..." 
                  maxLength={120}
                  value={message}
                  onChange={handleMessageChange}
                  className="w-full min-h-[132px] max-h-[190px] resize-y p-3.5 border border-white/10 rounded-2xl bg-white/5 text-foreground outline-none transition-all duration-250 focus:border-cyan-400/40 focus:shadow-[0_0_0_4px_rgba(34,211,238,0.08)]"
                />
              </div>

              <div className="grid gap-2 mt-4">
                <label className="text-[#cbd5e1] text-xs font-extrabold">
                  Profile Photo <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <label htmlFor="commentPhoto" className="flex items-center justify-center gap-2 p-3.5 border-2 border-dashed border-cyan-400/30 rounded-2xl bg-cyan-400/5 cursor-pointer text-[13px] font-extrabold text-cyan-400 transition-all hover:bg-cyan-400/10">
                  <ImagePlus className="w-[18px] h-[18px]" /> Choose Profile Photo
                </label>
                <input type="file" id="commentPhoto" accept="image/*" className="hidden" />
                <span className="block mt-1 text-[11px] text-[#8b98aa] font-bold">Max file size: 5MB</span>
              </div>

              <div className="flex items-center justify-between gap-3 mt-4 text-[#8b98aa] text-xs font-extrabold">
                <span>Keep it concise.</span>
                <span className={cn(
                  "transition-colors",
                  charCount >= 100 && charCount <= 120 && "text-warning",
                  charCount > 120 && "text-danger"
                )}>
                  {charCount} / 120
                </span>
              </div>
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="mt-5 w-full flex items-center justify-center gap-2 min-h-[44px] px-4 py-[11px] rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#02130d] font-jakarta text-[13px] font-extrabold shadow-[0_16px_40px_rgba(45,212,191,0.22)] transition-all hover:-translate-y-[2px] disabled:opacity-70 disabled:hover:translate-y-0"
              >
                <Send className="w-[17px] h-[17px]" /> {isSubmitting ? 'Submitting...' : 'Post Comment'}
              </button>
            </form>
          </Reveal>

          <Reveal delay={0.2} className="glass p-6 max-sm:p-5 rounded-[22px] flex flex-col h-full">
            <h3 className="font-heading text-2xl leading-[1.15]">Latest Comments</h3>
            
            <div className="flex-1 overflow-y-auto mt-6 pr-1 grid gap-4 max-h-[430px] max-md:max-h-[500px]">
              {comments.length === 0 ? (
                <div className="text-center p-6 text-muted-foreground text-sm font-extrabold mt-10">
                  Belum ada komentar. Jadilah yang pertama!
                </div>
              ) : (
                comments.map((comment) => {
                  let timeStr = 'Preview';
                  if (comment.approvedAt) {
                     const date = comment.approvedAt.toDate ? comment.approvedAt.toDate() : new Date(comment.approvedAt);
                     timeStr = formatDistanceToNow(date, { addSuffix: true });
                  } else if (comment.createdAt) {  // Temporary fallback for mock data if needed
                     timeStr = "Preview";
                  }
                  
                  return (
                    <article key={comment.id} className="p-4 border border-white/10 rounded-2xl bg-white/5 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full border border-[#22d3ee]/30 bg-[#22d3ee]/10 flex items-center justify-center flex-shrink-0">
                             <UserRound className="w-[18px] h-[18px] text-[#22d3ee]" />
                          </div>
                          <div className="flex items-center gap-2 text-[13px] font-black text-white">
                            {comment.name}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {comment.pinned && (
                               <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#1e293b]/80 border border-[#475569]/50 text-[#38bdf8] text-[9px] uppercase font-black tracking-widest">
                                 <Pin className="w-2.5 h-2.5" /> Pinned
                               </span>
                            )}
                            <div className="text-[#8b98aa] text-[11px] font-extrabold">{timeStr}</div>
                        </div>
                      </div>
                      <p className="text-[#cbd5e1] text-[13px]">{comment.message}</p>
                    </article>
                  )
                })
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
