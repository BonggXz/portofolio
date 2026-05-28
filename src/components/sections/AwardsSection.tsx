import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';
import { Award as AwardIcon, PackageOpen } from 'lucide-react';
import AwardCard from '@/components/cards/AwardCard';
import AwardModal from '@/components/modals/AwardModal';
import { Award } from '@/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function AwardsSection() {
  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAward, setSelectedAward] = useState<Award | null>(null);

  useEffect(() => {
    async function loadAwards() {
      try {
        const q = query(collection(db, 'awards'), where('visible', '==', true));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Award[];
        data.sort((a, b) => (b.year || '').localeCompare(a.year || ''));
        setAwards(data);
      } catch (err) {
        console.error('Failed to load awards', err);
      } finally {
        setLoading(false);
      }
    }
    loadAwards();
  }, []);

  return (
    <section className="section" id="awards">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <AwardIcon className="h-[15px] w-[15px]" /> Highlights
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              Award & Certificate
            </h2>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-4">
          {awards.map((item, idx) => (
            <AwardCard key={item.id || idx} award={item} onViewDetail={setSelectedAward} />
          ))}
        </Reveal>

        {!loading && awards.length === 0 && (
          <Reveal className="glass rounded-3xl p-10 grid place-items-center text-center gap-3">
            <PackageOpen className="w-10 h-10 text-muted-foreground" />
            <h3 className="font-heading text-xl">Belum ada award atau certificate</h3>
            <p className="text-muted-foreground text-sm max-w-md">Tambahkan award lewat admin panel agar muncul di sini.</p>
          </Reveal>
        )}

        {selectedAward && (
          <AwardModal award={selectedAward} onClose={() => setSelectedAward(null)} />
        )}
      </div>
    </section>
  );
}
