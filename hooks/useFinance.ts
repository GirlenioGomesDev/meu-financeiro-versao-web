'use client';

import { useMemo } from 'react';
import { startOfMonth } from 'date-fns';
import { useTable } from './useTable';
import type { CreditCard, Debt, FinancialAccount, Goal, Transaction } from '@/types/finance';

type Row<T> = T & { [key: string]: unknown };

export function useTransactions() {
  return useTable<Row<Transaction>>('transactions', 'date');
}
export function useGoals() {
  return useTable<Row<Goal>>('goals', 'sort_order');
}
export function useAccounts() {
  return useTable<Row<FinancialAccount>>('financial_accounts', 'created_at');
}
export function useCards() {
  return useTable<Row<CreditCard>>('credit_cards', 'created_at');
}
export function useDebts() {
  return useTable<Row<Debt>>('debts', 'due_date');
}

export function useFinancialSummary() {
  const transactions = useTransactions();
  const accounts = useAccounts();
  const goals = useGoals();
  const debts = useDebts();
  const invoices = useTable<{ id: string; user_id: string; card_id: string; amount: number; status: string; [key: string]: unknown }>('card_invoices', 'due_date');
  const summary = useMemo(() => {
    const monthStart = startOfMonth(new Date());
    const current = transactions.data.filter((item) => new Date(item.date) >= monthStart);
    const income = current.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0);
    const expenses = current.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0);
    const assets = accounts.data.reduce((sum, item) => sum + Number(item.balance), 0) + goals.data.reduce((sum, item) => sum + Number(item.saved_amount), 0);
    const liabilities = debts.data.reduce((sum, item) => sum + Math.max(0, Number(item.current_amount) - Number(item.paid_amount)), 0)
      + invoices.data.filter((item) => item.status === 'open' || item.status === 'closed').reduce((sum, item) => sum + Number(item.amount), 0);
    return { income, expenses, balance: income - expenses, netWorth: assets - liabilities };
  }, [accounts.data, invoices.data, debts.data, goals.data, transactions.data]);
  return { summary, loading: transactions.loading || accounts.loading || goals.loading || debts.loading || invoices.loading };
}
