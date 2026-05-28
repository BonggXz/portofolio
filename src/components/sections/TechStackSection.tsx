import { useEffect, useState } from 'react';
import Reveal from '@/components/ui/Reveal';
import { Layers, PackageOpen } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { TechStack } from '@/types';
import { cn } from '@/lib/utils';
import * as LucideIcons from 'lucide-react';

export default function TechStackSection() {
  const [techStacks, setTechStacks] = useState<TechStack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTechStacks() {
      try {
        // Filter visible items via where() to satisfy security rules,
        // then sort by `order` client-side to avoid needing a composite index.
        const q = query(collection(db, 'techStacks'), where('visible', '==', true));
        const snap = await getDocs(q);
        const data = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as TechStack)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setTechStacks(data);
      } catch (err) {
        console.error('Failed to load tech stacks', err);
      } finally {
        setLoading(false);
      }
    }
    loadTechStacks();
  }, []);

  const getLucideIcon = (name: string) => {
    const icons: any = LucideIcons;
    const toPascal = name
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
    const IconComponent = icons[toPascal] || icons.Sparkles;
    return <IconComponent className="w-[23px] h-[23px] text-cyan-400" />;
  };

  return (
    <section className="section" id="stack">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <Layers className="h-[15px] w-[15px]" /> Tools
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              Tech Stack
            </h2>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] max-sm:grid-cols-2 gap-3.5 max-sm:gap-2.5">
          {techStacks.map((item, idx) => (
            <article
              key={item.id || idx}
              className="glass group flex items-center max-sm:items-start max-sm:flex-col gap-3 min-h-[76px] p-3.5 rounded-[18px] transition-all duration-250 hover:-translate-y-[5px] hover:border-cyan-400/30 hover:bg-cyan-400/5 hover:shadow-[0_22px_54px_rgba(34,211,238,0.1)]"
            >
              <span className="grid place-items-center w-10 h-10 flex-none rounded-xl bg-white/5 border border-white/10">
                {item.iconType === "devicon" ? (
                  <i className={cn(`${item.iconName} text-[25px] leading-none`, item.name.toLowerCase() === 'next.js' && 'text-white devicon-nextjs-plain')}></i>
                ) : (
                  getLucideIcon(item.iconName)
                )}
              </span>
              <div>
                <span className="block text-foreground font-jakarta text-[13px] font-extrabold leading-[1.25]">{item.name}</span>
              </div>
            </article>
          ))}
        </Reveal>

        {!loading && techStacks.length === 0 && (
          <Reveal className="glass rounded-3xl p-10 grid place-items-center text-center gap-3">
            <PackageOpen className="w-10 h-10 text-muted-foreground" />
            <h3 className="font-heading text-xl">Belum ada tech stack</h3>
            <p className="text-muted-foreground text-sm max-w-md">Tambahkan tech stack lewat admin panel agar muncul di sini.</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
