import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FieldShellProps {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FieldShell({ label, hint, required, children, className }: FieldShellProps) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <label className="text-xs font-extrabold text-slate-300">
        {label}
        {required && <span className="text-danger ml-1">*</span>}
      </label>
      {children}
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

const inputBase = 'w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 outline-none text-sm text-white placeholder:text-slate-500 transition-all focus:border-cyan-400/50 focus:bg-black/40';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  type?: string;
  className?: string;
}

export function TextField({ label, value, onChange, placeholder, hint, required, type = 'text', className }: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} required={required} className={className}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputBase}
      />
    </FieldShell>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  rows?: number;
}

export function TextAreaField({ label, value, onChange, placeholder, hint, required, rows = 4 }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} hint={hint} required={required}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={cn(inputBase, 'resize-y leading-relaxed')}
      />
    </FieldShell>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
  required?: boolean;
}

export function SelectField({ label, value, onChange, options, hint, required }: SelectFieldProps) {
  return (
    <FieldShell label={label} hint={hint} required={required}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputBase, 'appearance-none cursor-pointer')}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#0a0a0e]">
            {opt.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

interface ToggleFieldProps {
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

export function ToggleField({ label, description, value, onChange }: ToggleFieldProps) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-xl bg-black/20 border border-white/10 cursor-pointer hover:bg-black/30 transition-all">
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={cn(
          'relative w-10 h-6 rounded-full border transition-all flex-shrink-0 mt-0.5',
          value
            ? 'bg-cyan-400/30 border-cyan-400/40'
            : 'bg-white/5 border-white/15'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform',
            value ? 'bg-cyan-400 translate-x-4' : 'bg-slate-400'
          )}
        />
      </button>
      <div className="grid gap-0.5">
        <span className="text-sm font-extrabold text-white leading-tight">{label}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </div>
    </label>
  );
}

interface ListFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  rows?: number;
  placeholder?: string;
}

/**
 * Comma-or-newline-separated list, stored in form state as a string.
 * Use `splitList(value)` when persisting to Firestore.
 */
export function ListField({ label, value, onChange, hint, rows = 3, placeholder }: ListFieldProps) {
  return (
    <FieldShell label={label} hint={hint || 'Pisahkan dengan koma atau baris baru.'}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={cn(inputBase, 'resize-y leading-relaxed')}
      />
    </FieldShell>
  );
}

export function splitList(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
