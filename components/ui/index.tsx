import { LoaderCircle, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <section className={cn('rounded-2xl border border-gray-100 bg-white p-5 shadow-card', className)} {...props}>{children}</section>;
}

export function Button({
  className,
  variant = 'primary',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }) {
  return (
    <button
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-primary text-white hover:bg-[#267a5c]',
        variant === 'secondary' && 'border border-gray-200 bg-white hover:bg-gray-50',
        variant === 'danger' && 'bg-danger text-white hover:bg-[#d75c50]',
        variant === 'ghost' && 'hover:bg-gray-100',
        className
      )}
      {...props}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className="min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" {...props} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" {...props} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="min-h-28 w-full resize-y rounded-xl border border-gray-200 bg-white p-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" {...props} />;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-sm font-medium text-gray-700">{children}</label>;
}

export function LoadingState() {
  return <div className="flex min-h-48 items-center justify-center text-gray-500"><LoaderCircle className="mr-2 animate-spin" /> Carregando...</div>;
}

export function EmptyState({ title = 'Nada por aqui ainda', description = 'Comece adicionando o primeiro registro.' }: { title?: string; description?: string }) {
  return <div className="flex min-h-48 flex-col items-center justify-center text-center text-gray-500"><SearchX className="mb-3" size={32} /><strong className="text-gray-800">{title}</strong><p className="mt-1 text-sm">{description}</p></div>;
}

export function Progress({ value, color = '#2F8F6B' }: { value: number; color?: string }) {
  return <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }} /></div>;
}
