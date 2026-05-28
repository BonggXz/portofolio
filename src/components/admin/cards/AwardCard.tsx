import { Award } from '@/types';
import { FileBadge, Building2, Trophy, Medal, Newspaper, Award as AwardIcon } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface AwardCardProps {
  award: Award;
  onViewDetail: (award: Award) => void;
}

export default function AwardCard({ award, onViewDetail }: AwardCardProps) {
  let iconName = "Trophy";
  if (award.type === "Certificate") iconName = "Award";
  if (award.type === "Medal") iconName = "Medal";
  if (award.type === "Competition") iconName = "Trophy";
  if (award.type === "Media Highlight") iconName = "Newspaper";

  const icons: any = LucideIcons;
  const IconComponent = icons[iconName] || icons.Trophy;

  return (
    <article 
      onClick={() => onViewDetail(award)}
      className="glass flex flex-col p-4 min-h-[300px] rounded-3xl transition-all duration-250 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/5 hover:shadow-[0_22px_54px_rgba(34,211,238,0.1)] cursor-pointer group"
    >
      <div className="relative h-[200px] overflow-hidden rounded-2xl bg-black/40 border border-white/5 grid place-items-center mb-4">
        {award.imageUrl ? (
          <img src={award.imageUrl} alt={award.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex flex-col items-center gap-2 opacity-50">
             <IconComponent className="w-10 h-10 text-cyan-400" />
             <span className="text-xs font-bold text-muted-foreground">No Certificate</span>
          </div>
        )}
      </div>
      
      <div className="flex-1 flex flex-col px-1">
        <h3 className="font-heading text-xl leading-tight mb-2">{award.title}</h3>
        
        <p className="text-slate-300 text-[13px] font-bold mb-4 flex-1">
          {award.issuer}
        </p>
      </div>
    </article>
  );
}
