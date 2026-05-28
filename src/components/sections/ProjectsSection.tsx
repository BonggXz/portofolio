import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';
import { FolderKanban, PackageOpen } from 'lucide-react';
import ProjectCard from '@/components/cards/ProjectCard';
import { Project } from '@/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import ProjectModal from '@/components/modals/ProjectModal';

const projectCategories = [
  { key: "all", label: "All" },
  { key: "iot", label: "IoT" },
  { key: "web", label: "Web" },
  { key: "game", label: "Game" },
  { key: "research", label: "Research" },
  { key: "robotics", label: "Robotics" }
];

export default function ProjectsSection() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    async function loadProjects() {
      try {
        const q = query(collection(db, 'projects'), where('visible', '==', true));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Project[];
        data.sort((a, b) => (b.year || '').localeCompare(a.year || ''));
        setProjects(data);
      } catch (err) {
        console.error('Failed to load projects', err);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  const filtered = activeFilter === "all" ? projects : projects.filter(item => item.category === activeFilter);

  return (
    <section className="section" id="projects">
      <div className="container mx-auto px-5 w-[min(1180px,calc(100%-40px))] max-sm:w-[min(100%-28px,1180px)]">
        <Reveal className="flex items-end justify-between gap-6 mb-8 max-md:block">
          <div>
            <div className="inline-flex items-center gap-2 w-max px-3 py-2 border border-cyan-400/25 rounded-full bg-cyan-400/10 text-cyan-400 font-jakarta text-[12px] font-extrabold tracking-tight">
              <FolderKanban className="h-[15px] w-[15px]" /> Portfolio
            </div>
            <h2 className="mt-3.5 font-heading text-[clamp(2rem,2.7rem,3.15rem)] leading-[1.05] tracking-tight">
              Projects
            </h2>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-4">
          {filtered.slice(0, showAll ? filtered.length : (isMobile ? 3 : 6)).map((item, idx) => (
            <ProjectCard key={item.id || idx} project={item} onViewDetail={setSelectedProject} />
          ))}
        </Reveal>

        {!loading && filtered.length === 0 && (
          <Reveal className="glass rounded-3xl p-10 grid place-items-center text-center gap-3">
            <PackageOpen className="w-10 h-10 text-muted-foreground" />
            <h3 className="font-heading text-xl">Belum ada project</h3>
            <p className="text-muted-foreground text-sm max-w-md">
              {activeFilter === 'all' ? 'Tambahkan project lewat admin panel agar muncul di sini.' : 'Tidak ada project pada kategori ini.'}
            </p>
          </Reveal>
        )}

        {filtered.length > (isMobile ? 3 : 6) && (
          <Reveal className="flex justify-center mt-10">
            <button 
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-slate-300 font-extrabold hover:bg-cyan-400/10 hover:text-cyan-400 hover:border-cyan-400/30 transition-all font-jakarta text-[13px]"
            >
              {showAll ? 'Show Less' : 'View More Projects'}
            </button>
          </Reveal>
        )}

        {selectedProject && (
          <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        )}
      </div>
    </section>
  );
}
