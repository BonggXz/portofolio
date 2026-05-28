import { useEffect, useRef, useState } from 'react';
import { Blog } from '@/types';
import { Clock, ArrowLeft, Eye } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import Markdown from '@/components/ui/Markdown';
import { db } from '@/lib/firebase';
import { doc, increment, updateDoc } from 'firebase/firestore';

interface BlogModalProps {
  blog: Blog;
  onClose: () => void;
}

function formatViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export default function BlogModal({ blog, onClose }: BlogModalProps) {
  const [views, setViews] = useState<number>(blog.views ?? 0);
  const incrementedRef = useRef(false);

  useEffect(() => {
    document.body.classList.add('modal-lock');
    return () => document.body.classList.remove('modal-lock');
  }, []);

  // Increment view count exactly once per modal open per session.
  useEffect(() => {
    if (!blog.id || incrementedRef.current) return;
    incrementedRef.current = true;

    const sessionKey = `blog-view-${blog.id}`;
    const lastSeen = sessionStorage.getItem(sessionKey);
    // Only count again if more than 30 minutes since last view this tab.
    const now = Date.now();
    if (lastSeen && now - Number(lastSeen) < 30 * 60 * 1000) return;
    sessionStorage.setItem(sessionKey, String(now));

    setViews((v) => v + 1); // optimistic
    updateDoc(doc(db, 'blogs', blog.id), { views: increment(1) }).catch(() => {
      // ignore write errors (e.g. anonymous user with strict rules)
    });
  }, [blog.id]);

  let iconName = 'Sparkles';
  if (blog.category?.toLowerCase().includes('research')) iconName = 'Microscope';
  if (blog.category?.toLowerCase().includes('iot')) iconName = 'RadioTower';
  if (blog.category?.toLowerCase().includes('brand')) iconName = 'Sparkles';

  const icons: any = LucideIcons;
  const IconComponent = icons[iconName] || icons.Sparkles;

  return (
    <div
      style={{ zIndex: 120 }}
      className="fixed inset-0 flex flex-col items-center p-4 md:p-12 bg-[#050507]/85 backdrop-blur-[16px] overflow-y-auto w-full h-full animate-in fade-in duration-300"
    >
      <div className="w-full max-w-[1100px] mx-auto min-h-full py-16 px-6 max-md:py-8 max-sm:px-4">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 min-w-[80px] h-[40px] px-4 rounded-full border border-white/10 bg-white/5 text-foreground hover:bg-white/10 transition-all text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <span className="text-muted-foreground text-sm font-bold truncate">
            Blog <span className="mx-1">&gt;</span> <span className="text-foreground">{blog.title}</span>
          </span>
        </div>

        <div className="max-w-[760px] mx-auto">
          {blog.coverImageUrl ? (
            <div className="relative w-full h-[300px] rounded-[24px] overflow-hidden mb-10 border border-white/10 shadow-2xl">
              <img src={blog.coverImageUrl} alt={blog.title} className="w-full h-full object-cover" />
              <span className="absolute right-6 bottom-6 px-4 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-black uppercase tracking-widest">
                {blog.category}
              </span>
            </div>
          ) : (
            <div className="relative w-full h-[300px] rounded-[24px] overflow-hidden bg-gradient-to-br from-[#0f172a] to-[#0a2526] mb-10 grid place-items-center border border-white/10 shadow-2xl">
              <IconComponent className="w-24 h-24 text-cyan-400 drop-shadow-[0_12px_30px_rgba(34,211,238,0.3)]" />
              <span className="absolute right-6 bottom-6 px-4 py-2 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-white text-xs font-black uppercase tracking-widest">
                {blog.category}
              </span>
            </div>
          )}

          <h2 className="text-[clamp(2.2rem,3.5vw,3.5rem)] font-heading leading-tight font-bold text-white mb-6">
            {blog.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-8 pb-8 border-b border-white/10">
            <span className="text-slate-300 text-sm font-bold">
              Written by <strong className="text-white ml-1">Rajif Faishal Habibi</strong>
            </span>
            <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">
              <Clock className="w-4 h-4" /> {blog.readingTime}
            </div>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
              <Eye className="w-4 h-4" /> {formatViews(views)} views
            </div>
          </div>

          <Markdown content={blog.content} className="mb-16" />
        </div>
      </div>
    </div>
  );
}
