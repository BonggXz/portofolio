import { useEffect } from 'react';
import { Project } from '@/types';
import { ArrowLeft, Layers, Sparkles, ExternalLink, Github, Star } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    document.body.classList.add('modal-lock');
    return () => document.body.classList.remove('modal-lock');
  }, []);

  let iconName = "Folder";
  if (project.category === "iot") iconName = "CircuitBoard";
  if (project.category === "web") iconName = "MonitorCode";
  if (project.category === "game") iconName = "Gamepad2";
  if (project.category === "research") iconName = "Microscope";
  if (project.category === "robotics") iconName = "Bot";

  const icons: any = LucideIcons;
  const IconComponent = icons[iconName] || icons.Folder;

  return (
    <div style={{ zIndex: 120 }} className="fixed inset-0 flex flex-col items-center p-4 md:p-12 bg-[#050507]/85 backdrop-blur-[16px] overflow-y-auto w-full h-full animate-in fade-in duration-300">
      <div className="w-full max-w-[1100px] mx-auto min-h-full py-16 px-6 max-md:py-8 max-sm:px-4">
        
        <div className="flex items-center gap-3 mb-8">
          <button 
            onClick={onClose} 
            className="inline-flex items-center justify-center gap-2 min-w-[80px] h-[40px] px-4 rounded-full border border-white/10 bg-white/5 text-foreground hover:bg-white/10 transition-all text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <span className="text-muted-foreground text-sm font-bold">
            Projects <span className="mx-1">&gt;</span> <span className="text-foreground">{project.title}</span>
          </span>
        </div>

        <div className="grid grid-cols-[1fr_0.8fr] max-lg:grid-cols-1 gap-12 items-start mt-6">
          <div className="order-1 max-lg:order-2">
            <h2 className="text-[clamp(2.5rem,3.5vw,3.5rem)] font-heading leading-none font-bold text-white mb-6">
              {project.title}
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 mb-6" />
            <p className="text-[#94a3b8] text-base md:text-lg leading-[1.8] mb-10">
              {project.longDescription}
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 border border-white/10 rounded-2xl bg-white/5">
                <span className="block text-muted-foreground text-xs font-black uppercase tracking-widest mb-1.5 flex items-center gap-2"><Layers className="w-4 h-4" /> Total Teknologi</span>
                <strong className="block text-xl font-heading text-white">{project.techStacks?.length || 0}</strong>
              </div>
              <div className="p-4 border border-white/10 rounded-2xl bg-white/5">
                <span className="block text-muted-foreground text-xs font-black uppercase tracking-widest mb-1.5 flex items-center gap-2"><Sparkles className="w-4 h-4" /> Fitur Utama</span>
                <strong className="block text-xl font-heading text-white">{project.features?.length || 0}</strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mb-12">
              {project.demoUrl && (
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all font-bold text-sm">
                  <ExternalLink className="w-4 h-4" /> Live Demo
                </a>
              )}
              {project.repoUrl && (
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all font-bold text-sm">
                  <Github className="w-4 h-4" /> Github
                </a>
              )}
            </div>

            <h3 className="font-heading text-xl mb-4 flex items-center gap-2 text-white">
              <span className="text-blue-400">&lt;/&gt;</span> Technologies Used
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {project.techStacks?.map((tech, i) => (
                <span key={i} className="px-4 py-2 border border-blue-500/20 rounded-xl bg-[#0f172a] text-blue-300 text-sm font-bold flex items-center gap-2">
                  <div className="w-4 h-4 rounded-[4px] bg-blue-500/20 text-blue-400 grid place-items-center"><Layers className="w-2.5 h-2.5" /></div>
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="order-2 max-lg:order-1">
            {project.thumbnailUrl ? (
              <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 mb-8 shadow-2xl relative aspect-video">
                <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#0f172a] mb-8 shadow-2xl relative aspect-video grid place-items-center">
                <IconComponent className="w-24 h-24 text-cyan-400 drop-shadow-[0_0_30px_rgba(34,211,238,0.2)]" />
              </div>
            )}
            
            <div className="p-6 border border-white/10 rounded-3xl bg-white/5">
              <h3 className="font-heading text-lg mb-6 flex items-center gap-2 text-white">
                <Star className="w-5 h-5 text-amber-400" /> Key Features
              </h3>
              <ul className="grid gap-4">
                {project.features?.map((feature, i) => (
                  <li key={i} className="flex gap-4 text-slate-300 text-sm leading-relaxed">
                    <span className="block w-2 h-2 mt-2 flex-none rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
