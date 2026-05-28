import { FolderKanban, PanelTopOpen, ExternalLink, Github, BadgeCheck } from 'lucide-react';
import { Project } from '@/types';
import { cn } from '@/lib/utils';
import * as LucideIcons from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onViewDetail: (project: Project) => void;
}

export default function ProjectCard({ project, onViewDetail }: ProjectCardProps) {
  // Try to render icon mapped by project category mostly based on seed logic, or fallback
  let iconName = "Folder";
  if (project.category === "iot") iconName = "CircuitBoard";
  if (project.category === "web") iconName = "MonitorCode";
  if (project.category === "game") iconName = "Gamepad2";
  if (project.category === "research") iconName = "Microscope";
  if (project.category === "robotics") iconName = "Bot";

  const icons: any = LucideIcons;
  const IconComponent = icons[iconName] || icons.Folder;
  const catLabel = project.category.charAt(0).toUpperCase() + project.category.slice(1);

  return (
    <article className="glass flex flex-col p-4 rounded-3xl transition-all duration-250 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/5 hover:shadow-[0_22px_54px_rgba(34,211,238,0.1)]">
      <div className="relative min-h-[180px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e1b4b]/40 to-transparent border border-white/5 grid place-items-center mb-4">
        {project.thumbnailUrl ? (
          <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover absolute inset-0 z-10" />
        ) : (
          <>
            <span className="absolute inset-[22px] bg-[linear-gradient(90deg,rgba(34,211,238,0.22)_1px,transparent_1px),linear-gradient(rgba(52,211,153,0.15)_1px,transparent_1px)] bg-[length:26px_26px] [mask-image:linear-gradient(120deg,black,transparent_72%)] opacity-80" />
            <IconComponent className="absolute w-12 h-12 text-cyan-400 drop-shadow-[0_0_18px_rgba(34,211,238,0.22)]" />
          </>
        )}
      </div>
      
      <div className="flex flex-1 flex-col px-1">
        <h3 className="font-heading text-xl leading-tight font-bold">{project.title}</h3>
        
        <p className="mt-3 mb-6 text-muted-foreground text-sm leading-relaxed max-w-[95%]">
          {project.shortDescription}
        </p>
        
        <div className="flex items-center justify-between gap-4 mt-auto">
          {project.demoUrl ? (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#60a5fa] text-sm font-bold hover:text-cyan-400 transition-colors">
              Live Demo <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-muted-foreground text-sm font-bold">
              --
            </span>
          )}

          <button 
            type="button" 
            onClick={() => onViewDetail(project)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-bold transition-all hover:bg-white/10"
          >
            Details <span className="text-[16px] leading-none">&rarr;</span>
          </button>
        </div>
      </div>
    </article>
  );
}
