import { useEffect } from 'react';
import { Award } from '@/types';
import { X, Trophy } from 'lucide-react';

interface AwardModalProps {
  award: Award;
  onClose: () => void;
}

export default function AwardModal({ award, onClose }: AwardModalProps) {
  useEffect(() => {
    document.body.classList.add('modal-lock');
    return () => document.body.classList.remove('modal-lock');
  }, []);

  return (
    <div style={{ zIndex: 120 }} className="fixed inset-0 flex flex-col items-center justify-center p-4 md:p-12 bg-[#050507]/85 backdrop-blur-[16px]">
      <div className="relative w-full max-w-[1000px] flex items-center justify-center animate-in fade-in zoom-in-95 duration-200">
        
        <button 
          onClick={onClose}
          className="absolute -top-12 right-0 md:-top-4 md:-right-12 z-50 w-10 h-10 bg-white/5 hover:bg-white/10 text-white rounded-full flex items-center justify-center transition-all border border-white/20 shadow-xl"
        >
          <X className="w-5 h-5" />
        </button>

        {award.imageUrl ? (
          <img 
            src={award.imageUrl} 
            alt={award.title} 
            className="w-full h-auto max-h-[85vh] object-contain shadow-[0_20px_60px_rgba(0,0,0,0.5)] rounded-md"
          />
        ) : (
          <div className="w-full aspect-video max-h-[85vh] text-[#cbd5e1] font-bold text-center bg-[#09090b] rounded-xl flex items-center justify-center flex-col gap-4 border border-white/10 shadow-2xl">
             <Trophy className="w-12 h-12 opacity-50 text-amber-400" />
             Certificate Image Not Available
          </div>
        )}
      </div>
    </div>
  );
}
