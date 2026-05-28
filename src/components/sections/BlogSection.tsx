import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';
import { BookOpenText, PackageOpen } from 'lucide-react';
import BlogCard from '@/components/cards/BlogCard';
import BlogModal from '@/components/modals/BlogModal';
import { Blog } from '@/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function BlogSection() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    async function loadBlogs() {
      try {
        const q = query(collection(db, 'blogs'), where('published', '==', true));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Blog[];
        data.sort((a, b) => {
          const timeA = typeof a.publishedAt === 'string' ? new Date(a.publishedAt).getTime() : a.publishedAt?.toMillis?.() || 0;
          const timeB = typeof b.publishedAt === 'string' ? new Date(b.publishedAt).getTime() : b.publishedAt?.toMillis?.() || 0;
          return timeB - timeA;
        });
        setBlogs(data);
      } catch (err) {
        console.error('Failed to load blogs', err);
      } finally {
        setLoading(false);
      }
    }
    loadBlogs();
  }, []);

  return (
    <section className="section" id="blog">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <BookOpenText className="h-[15px] w-[15px]" /> Notes
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              Blog
            </h2>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-4">
          {blogs.slice(0, showAll ? blogs.length : (isMobile ? 3 : 6)).map((item, idx) => (
            <BlogCard key={item.id || idx} blog={item} onViewDetail={setSelectedBlog} />
          ))}
        </Reveal>

        {!loading && blogs.length === 0 && (
          <Reveal className="glass rounded-3xl p-10 grid place-items-center text-center gap-3">
            <PackageOpen className="w-10 h-10 text-muted-foreground" />
            <h3 className="font-heading text-xl">Belum ada post</h3>
            <p className="text-muted-foreground text-sm max-w-md">Tambahkan post lewat admin panel agar muncul di sini.</p>
          </Reveal>
        )}

        {blogs.length > (isMobile ? 3 : 6) && (
          <Reveal className="flex justify-center mt-10">
            <button 
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-slate-300 font-extrabold hover:bg-cyan-400/10 hover:text-cyan-400 hover:border-cyan-400/30 transition-all font-jakarta text-[13px]"
            >
              {showAll ? 'Show Less' : 'View More Posts'}
            </button>
          </Reveal>
        )}

        {selectedBlog && (
          <BlogModal blog={selectedBlog} onClose={() => setSelectedBlog(null)} />
        )}
      </div>
    </section>
  );
}
