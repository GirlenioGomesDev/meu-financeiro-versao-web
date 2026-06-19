export type TransactionType = 'income' | 'expense';
export type DebtStatus = 'pending' | 'negotiating' | 'installments' | 'paid';
export type LoanStatus = 'active' | 'paid' | 'late';
export type InvoiceStatus = 'open' | 'closed' | 'paid';

export interface Profile {
  id: string;
  name: string;
  salary: number;
  profile_goal_text: string;
  objective_text: string;
  is_admin: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  note: string | null;
  responsible: string | null;
  purchase_location: string | null;
  source_bank: string | null;
  installment_current: number | null;
  installment_total: number | null;
  installment_group_id: string | null;
  paid_at: string | null;
  card_id: string | null;
  account_id: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  saved_amount: number;
  due_date: string | null;
  color: string;
  emoji: string | null;
  monthly_amount: number | null;
  kind: 'goal' | 'dream';
  sort_order: number;
}

export interface FinancialAccount {
  id: string;
  user_id: string;
  name: string;
  kind: 'checking' | 'savings' | 'cash' | 'wallet' | 'investment';
  balance: number;
  color: string;
  institution: string | null;
  icon: string | null;
}

export interface CreditCard {
  id: string;
  user_id: string;
  name: string;
  bank: string;
  total_limit: number;
  closing_day: number;
  due_day: number;
  color: string;
  brand: string | null;
}

export interface Debt {
  id: string;
  user_id: string;
  description: string;
  creditor: string;
  original_amount: number;
  current_amount: number;
  interest_rate: number;
  fine_amount: number;
  paid_amount: number;
  start_date: string;
  due_date: string;
  status: DebtStatus;
  notes: string | null;
}

export interface Loan {
  id: string;
  user_id: string;
  type: 'received' | 'lent';
  person_name: string;
  amount: number;
  interest_rate: number;
  installments: number;
  installment_amount: number;
  start_date: string;
  end_date: string;
  status: LoanStatus;
  amortization_method: 'price' | 'sac';
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  streak: number;
  done_today: boolean;
  emoji: string;
  last_done_date: string | null;
}

export interface DiaryEntry {
  id: string;
  user_id: string;
  date: string;
  mood: 'tranquilo' | 'apertado' | 'animado' | 'alerta';
  text: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  amount: number;
  status: string;
  href: string;
  kind: string;
}

export interface FinancialSummary {
  income: number;
  expenses: number;
  balance: number;
  netWorth: number;
}

export const DEFAULT_CATEGORIES = [
  { id: 'moradia', name: 'Moradia', icon: '🏠', color: '#7DB7D9', type: 'expense' },
  { id: 'mercado', name: 'Mercado', icon: '🛒', color: '#2F8F6B', type: 'expense' },
  { id: 'transporte', name: 'Transporte', icon: '🚗', color: '#F5B84B', type: 'expense' },
  { id: 'contas', name: 'Contas', icon: '📋', color: '#E96C5F', type: 'expense' },
  { id: 'saude', name: 'Saúde', icon: '❤️', color: '#E07B39', type: 'expense' },
  { id: 'lazer', name: 'Lazer', icon: '🎮', color: '#9A86C8', type: 'expense' },
  { id: 'educacao', name: 'Educação', icon: '📚', color: '#7DB7D9', type: 'expense' },
  { id: 'alimentacao', name: 'Alimentação', icon: '🍽️', color: '#F5B84B', type: 'expense' },
  { id: 'compras', name: 'Compras', icon: '🛍️', color: '#E96C5F', type: 'expense' },
  { id: 'assinaturas', name: 'Assinaturas', icon: '📱', color: '#6BAE75', type: 'expense' },
  { id: 'investimentos', name: 'Investimentos', icon: '📈', color: '#2F8F6B', type: 'income' },
  { id: 'renda', name: 'Renda', icon: '💰', color: '#2F8F6B', type: 'income' },
  { id: 'outros', name: 'Outros', icon: '📦', color: '#7B7167', type: 'expense' }
] as const;
