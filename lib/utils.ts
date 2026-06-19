import { clsx, type ClassValue } from 'clsx';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string | null | undefined): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(value ?? 0));
}

export function formatDate(date: string | Date): string {
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return format(parsed, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

export function formatShortDate(date: string | Date): string {
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return format(parsed, 'dd/MM/yyyy', { locale: ptBR });
}

export function formatMonthYear(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return format(new Date(year, monthNumber - 1, 1), "MMMM 'de' yyyy", { locale: ptBR });
}

export function localISODate(date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}
