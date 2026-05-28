import { Blog } from '@/types';
import { BookOpenText, Clock, Eye } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface BlogCardProps {
  blog: Blog;
  onViewDetail: (blog: Blog) => void;
}

function formatViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export default function BlogCard({ blog, onViewDetail }: BlogCardProps) {
  let iconName = "Sparkles";
  if (blog.category.toLowerCase().includes("research")) iconName = "Microscope";
  if (blog.category.toLowerCase().includes("iot")) iconName = "RadioTower";
  if (blog.category.toLowerCase().includes("brand")) iconName = "Sparkles";

  const icons: any = LucideIcons;
  const IconComponent = icons[iconName] || icons.Sparkles;

  const getGradient = () => {
    if (blog.category.toLowerCase().includes("research")) return "var(--emerald), var(--cyan)";
    if (blog.category.toLowerCase().includes("iot")) return "var(--cyan), var(--emerald)";
    return "var(--blue), var(--emerald)";
  };

  let formattedDate = 'Unknown Date';
  if (blog.publishedAt) {
    try {
      const dateStr = typeof blog.publishedAt === 'string' ? blog.publishedAt : blog.publishedAt?.toDate?.()?.toISOString?.();
      if (dateStr) formattedDate = format(new Date(dateStr), "dd MMM yyyy");
    } catch {}
  }

  return (
    <article className="glass flex flex-col p-0 min-h-[360px] rounded-[22px] overflow-hidden transition-all duration-250 hover:-translate-y-[5px] hover:border-cyan-400/30 hover:bg-cyan-400/5 hover:shadow-[0_22px_54px_rgba(34,211,238,0.1)]">
      <div
        className="relative min-h-[150px] overflow-hidden border-b border-border bg-[#0d1514]"
        style={
          blog.coverImageUrl
            ? undefined
            : { background: `linear-gradient(135deg, rgba(34, 211, 238, 0.22), rgba(52, 211, 153, 0.12)), #0c1518` }
        }
      >
        {blog.coverImageUrl ? (
          <img
            src={blog.coverImageUrl}
            alt={blog.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <>
            <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:22px_22px] [mask-image:linear-gradient(135deg,black,transparent_72%)] opacity-60" />
            <IconComponent className="absolute right-5 top-5 w-14 h-14 text-white/80 drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)]" />
          </>
        )}
        <span className="absolute right-3.5 bottom-3.5 px-2.5 py-1.5 rounded-full bg-[#050507]/70 text-foreground border border-white/10 text-[11px] font-black lowercase backdrop-blur-md">
          {blog.category}
        </span>
      </div>
      
      <div className="flex flex-1 flex-col pt-[18px] px-4 pb-[18px]">
        <h3 className="font-heading text-xl leading-[1.15]">{blog.title}</h3>
        
        <div className="flex flex-wrap items-center gap-3.5 mt-2.5 text-cyan-400 text-xs font-black">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-muted-foreground" /> {blog.readingTime}
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <Eye className="w-3.5 h-3.5" /> {formatViews(blog.views ?? 0)}
          </span>
        </div>
        
        <div className="mt-4 text-foreground text-[13px] font-black">{formattedDate}</div>
        
        <p className="mt-3 text-muted-foreground text-[13px] mb-5">
          {blog.excerpt}
        </p>
        
        <button 
          onClick={() => onViewDetail(blog)}
          className="mt-auto w-max max-w-full justify-center inline-flex items-center gap-2 min-h-[38px] px-3 py-2 rounded-full border bg-cyan-400/10 text-foreground border-cyan-400/25 font-jakarta text-xs font-extrabold transition-all hover:bg-cyan-400/20"
        >
          <BookOpenText className="w-[17px] h-[17px]" /> Read Note
        </button>
      </div>
    </article>
  );
}
