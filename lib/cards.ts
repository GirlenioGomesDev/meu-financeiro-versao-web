import { addMonths, format, getDaysInMonth } from 'date-fns';

export function getInvoiceMonth(date: Date, closingDay: number, index = 0) {
  const base = date.getDate() > closingDay ? addMonths(date, 1) : date;
  return format(addMonths(base, index), 'yyyy-MM');
}

export function getInvoiceDates(referenceMonth: string, closingDay: number, dueDay: number) {
  const [year, month] = referenceMonth.split('-').map(Number);
  const closingBase = new Date(year, month - 1, 1);
  const closing = new Date(year, month - 1, Math.min(closingDay, getDaysInMonth(closingBase)));
  const dueBase = new Date(year, month - 1 + (dueDay > closingDay ? 0 : 1), 1);
  const due = new Date(dueBase.getFullYear(), dueBase.getMonth(), Math.min(dueDay, getDaysInMonth(dueBase)));
  return { closingDate: format(closing, 'yyyy-MM-dd'), dueDate: format(due, 'yyyy-MM-dd') };
}
