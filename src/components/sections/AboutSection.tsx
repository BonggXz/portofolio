import { useEffect, useState } from 'react';
import Reveal from '@/components/ui/Reveal';
import { UserRound, Code2, Star, Clock } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, doc, getCountFromServer, getDoc, query, where } from 'firebase/firestore';

const DEFAULT_ABOUT_TEXT = [
  'Saya tertarik membangun solusi digital yang sederhana, jelas, dan berdampak. Fokus saya ada di pengembangan web, eksperimen IoT, riset teknologi, dan konsep game edukatif yang bisa dipakai untuk menyelesaikan masalah nyata.',
  'Portfolio ini menjadi tempat untuk merapikan perjalanan belajar, project, sertifikat, award, dan catatan singkat yang pernah saya kerjakan.',
].join('\n\n');

const DEFAULT_TAGS = ['Hybrid Developer', 'IoT Enthusiast', 'Research Learner', 'Game Creator'];

export default function AboutSection() {
  const [ownerName, setOwnerName] = useState('Rajif Faishal Habibi');
  const [aboutText, setAboutText] = useState(DEFAULT_ABOUT_TEXT);
  const [tags, setTags] = useState<string[]>(DEFAULT_TAGS);
  const [profileImageUrl, setProfileImageUrl] = useState('');
  const [yearsExperience, setYearsExperience] = useState<string | number>(3);

  const [stats, setStats] = useState({ projects: 0, awards: 0 });

  useEffect(() => {
    async function loadSettings() {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'main'));
        if (snap.exists()) {
          const data = snap.data() as any;
          if (data.ownerName) setOwnerName(data.ownerName);
          if (data.aboutDescription) setAboutText(data.aboutDescription);
          if (Array.isArray(data.aboutTags) && data.aboutTags.length > 0) setTags(data.aboutTags);
          if (data.profileImageUrl) setProfileImageUrl(data.profileImageUrl);
          if (data.yearsExperience !== undefined && data.yearsExperience !== null && data.yearsExperience !== '') {
            setYearsExperience(data.yearsExperience);
          }
        }
      } catch (err) {
        console.error('Failed to load about settings', err);
      }
    }
    loadSettings();
  }, []);

  useEffect(() => {
    async function loadStats() {
      try {
        const [projSnap, awSnap] = await Promise.all([
          getCountFromServer(query(collection(db, 'projects'), where('visible', '==', true))),
          getCountFromServer(query(collection(db, 'awards'), where('visible', '==', true))),
        ]);
        setStats({
          projects: projSnap.data().count,
          awards: awSnap.data().count,
        });
      } catch (err) {
        console.error('Failed to load about stats', err);
      }
    }
    loadStats();
  }, []);

  const initial = ownerName.trim().charAt(0).toUpperCase() || 'R';
  const paragraphs = aboutText.split(/\n{2,}|\r?\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <section className="section" id="about">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <UserRound className="h-[15px] w-[15px]" /> Profile
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              About <span className="accent-text-gradient">Me</span>
            </h2>
          
          </div>
        </Reveal>
        <Reveal className="glass grid grid-cols-[minmax(0,1.08fr)_minmax(270px,390px)] max-lg:grid-cols-1 gap-[34px] items-center p-[34px] max-sm:p-5 rounded-[30px] max-sm:rounded-[24px]">
          <div className="contents">
            <article className="min-w-0 max-lg:order-2 max-lg:text-center max-lg:mt-4">
              <span className="block text-cyan-400 text-lg font-bold mb-2 lg:hidden">Hello, I'm</span>
              <h3 className="font-heading text-[clamp(1.8rem,2.5rem,3rem)] leading-[1.15] max-lg:mb-6">{ownerName}</h3>
              {paragraphs.map((p, i) => (
                <p key={i} className="max-w-[680px] mt-4 text-slate-300 text-base max-lg:mx-auto whitespace-pre-line">
                  {p}
                </p>
              ))}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-[22px] max-lg:justify-center">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="px-[11px] py-2 border border-cyan-400/20 rounded-full bg-cyan-400/5 text-slate-300 text-[11px] font-black"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </article>

            <aside className="flex justify-center items-center py-6 max-lg:order-1 outline-none">
              <div className="relative grid place-items-center w-[270px] h-[270px] max-sm:w-[250px] max-sm:h-[250px] overflow-hidden rounded-full shrink-0 bg-gradient-to-br from-[#0a0a0e]/80 to-[#0a2526]/65 border border-cyan-400/20 shadow-[0_20px_60px_rgba(34,211,238,0.15)] mx-auto">
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt={ownerName} className="w-full h-full object-cover rounded-full" />
                ) : (
                  <div className="grid place-items-center w-full h-full font-heading text-[72px] font-black text-[#03110f] accent-gradient-bg rounded-full">
                    {initial}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-3 max-sm:grid-cols-1 gap-4 mt-6">
          <article className="glass flex items-center gap-4 min-h-[112px] p-[18px] rounded-[24px]">
            <span className="grid place-items-center w-[58px] h-[58px] min-w-[58px] rounded-[20px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 text-2xl font-black">
              <Code2 className="w-7 h-7" />
            </span>
            <div>
              <b className="block font-heading text-[34px] leading-none">{stats.projects}</b>
              <span className="block mt-[7px] text-muted-foreground text-[12px] font-black uppercase">Project</span>
            </div>
          </article>
          <article className="glass flex items-center gap-4 min-h-[112px] p-[18px] rounded-[24px]">
            <span className="grid place-items-center w-[58px] h-[58px] min-w-[58px] rounded-[20px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 text-2xl font-black">
              <Star className="w-7 h-7" />
            </span>
            <div>
              <b className="block font-heading text-[34px] leading-none">{stats.awards}</b>
              <span className="block mt-[7px] text-muted-foreground text-[12px] font-black uppercase">Certif & Award</span>
            </div>
          </article>
          <article className="glass flex items-center gap-4 min-h-[112px] p-[18px] rounded-[24px]">
            <span className="grid place-items-center w-[58px] h-[58px] min-w-[58px] rounded-[20px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 text-2xl font-black text-center">
              <Clock className="w-7 h-7" />
            </span>
            <div>
              <b className="block font-heading text-[34px] leading-none">{yearsExperience}</b>
              <span className="block mt-[7px] text-muted-foreground text-[12px] font-black uppercase">Years Experience.</span>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
