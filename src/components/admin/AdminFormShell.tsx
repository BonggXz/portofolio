import { ReactNode, useEffect, FormEvent } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminFormShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit?: (e: FormEvent) => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

export default function AdminFormShell({
  title,
  subtitle,
  onClose,
  onSubmit,
  children,
  footer,
  size = 'lg',
}: AdminFormShellProps) {
  useEffect(() => {
    document.body.classList.add('modal-lock');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-lock');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const widthClass = size === 'xl' ? 'max-w-[920px]' : size === 'lg' ? 'max-w-[720px]' : 'max-w-[560px]';

  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const Wrapper: any = onSubmit ? 'form' : 'div';
  const wrapperProps = onSubmit ? { onSubmit } : {};

  return (
    <div
      style={{ zIndex: 130 }}
      className="fixed inset-0 flex items-center justify-center p-4 md:p-6 bg-[#050507]/85 backdrop-blur-[16px]"
      onMouseDown={handleBackdrop}
    >
      <Wrapper
        {...wrapperProps}
        className={cn(
          'relative w-full bg-[#0a0a0e] border border-white/10 rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.6)] flex flex-col max-h-[calc(100vh-2rem)] md:max-h-[calc(100vh-3rem)]',
          widthClass
        )}
      >
        <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-white/10 flex-shrink-0">
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-bold text-white truncate">{title}</h2>
            {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 min-h-0">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-[#0a0a0e] rounded-b-3xl flex-shrink-0">
            {footer}
          </div>
        )}
      </Wrapper>
    </div>
  );
}
