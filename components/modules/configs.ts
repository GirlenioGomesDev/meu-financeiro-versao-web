import type { Field } from './CrudModule';

const money = (key: string, label: string, defaultValue = 0): Field => ({ key, label, type: 'number', required: true, defaultValue });
const date = (key: string, label: string): Field => ({ key, label, type: 'date', required: true });

export const moduleConfigs = {
  metas: {
    title: 'Metas e sonhos', eyebrow: 'Planos com propósito', description: 'Transforme intenção em progresso visível.', singular: 'meta',
    table: 'goals', order: 'sort_order', primary: 'title', amount: 'target_amount', progress: { value: 'saved_amount', target: 'target_amount' },
    fields: [
      { key: 'title', label: 'Título', required: true }, money('target_amount', 'Valor desejado'), money('saved_amount', 'Valor já guardado'),
      date('due_date', 'Prazo'), { key: 'emoji', label: 'Emoji', defaultValue: '🎯' }, { key: 'color', label: 'Cor', type: 'color', defaultValue: '#2F8F6B' },
      { key: 'kind', label: 'Tipo', type: 'select', defaultValue: 'goal', options: [{ value: 'goal', label: 'Meta' }, { value: 'dream', label: 'Sonho' }] },
      money('monthly_amount', 'Contribuição mensal'), { key: 'sort_order', label: 'Ordem', type: 'number', defaultValue: 0 }
    ] as Field[]
  },
  contas: {
    title: 'Contas', eyebrow: 'Seu dinheiro por lugar', description: 'Acompanhe saldos em bancos, carteiras e investimentos.', singular: 'conta',
    table: 'financial_accounts', primary: 'name', secondary: 'institution', amount: 'balance',
    fields: [
      { key: 'name', label: 'Nome da conta', required: true }, { key: 'institution', label: 'Instituição' }, money('balance', 'Saldo atual'),
      { key: 'kind', label: 'Tipo', type: 'select', defaultValue: 'checking', options: [{ value: 'checking', label: 'Conta corrente' }, { value: 'savings', label: 'Poupança' }, { value: 'cash', label: 'Dinheiro' }, { value: 'wallet', label: 'Carteira digital' }, { value: 'investment', label: 'Investimento' }] },
      { key: 'color', label: 'Cor', type: 'color', defaultValue: '#2F8F6B' }, { key: 'icon', label: 'Ícone', defaultValue: '🏦' }
    ] as Field[]
  },
  cartoes: {
    title: 'Cartões', eyebrow: 'Crédito sob controle', description: 'Veja limites, datas de fechamento e vencimento.', singular: 'cartão',
    table: 'credit_cards', primary: 'name', secondary: 'bank', amount: 'total_limit',
    fields: [
      { key: 'name', label: 'Nome do cartão', required: true }, { key: 'bank', label: 'Banco', required: true }, money('total_limit', 'Limite total'),
      { key: 'closing_day', label: 'Dia do fechamento', type: 'number', required: true, defaultValue: 1 }, { key: 'due_day', label: 'Dia do vencimento', type: 'number', required: true, defaultValue: 10 },
      { key: 'brand', label: 'Bandeira' }, { key: 'color', label: 'Cor', type: 'color', defaultValue: '#7DB7D9' }
    ] as Field[]
  },
  dividas: {
    title: 'Dívidas', eyebrow: 'Plano de quitação', description: 'Enxergue compromissos e registre cada avanço.', singular: 'dívida',
    table: 'debts', order: 'due_date', primary: 'description', secondary: 'creditor', amount: 'current_amount',
    fields: [
      { key: 'description', label: 'Descrição', required: true }, { key: 'creditor', label: 'Credor', required: true }, money('original_amount', 'Valor original'), money('current_amount', 'Saldo atual'),
      money('paid_amount', 'Valor pago'), money('interest_rate', 'Juros (%)'), money('fine_amount', 'Multa'), date('start_date', 'Data inicial'), date('due_date', 'Vencimento'),
      { key: 'status', label: 'Status', type: 'select', defaultValue: 'pending', options: [{ value: 'pending', label: 'Pendente' }, { value: 'negotiating', label: 'Negociando' }, { value: 'installments', label: 'Parcelando' }, { value: 'paid', label: 'Quitada' }] },
      { key: 'notes', label: 'Observações', type: 'textarea' }
    ] as Field[]
  },
  emprestimos: {
    title: 'Empréstimos', eyebrow: 'Combinados registrados', description: 'Acompanhe o que recebeu e o que emprestou.', singular: 'empréstimo',
    table: 'loans', order: 'end_date', primary: 'person_name', secondary: 'type', amount: 'amount',
    fields: [
      { key: 'type', label: 'Tipo', type: 'select', defaultValue: 'received', options: [{ value: 'received', label: 'Recebi' }, { value: 'lent', label: 'Emprestei' }] },
      { key: 'person_name', label: 'Pessoa', required: true }, money('amount', 'Valor'), money('interest_rate', 'Juros (%)'),
      { key: 'installments', label: 'Parcelas', type: 'number', required: true, defaultValue: 1 }, money('installment_amount', 'Valor da parcela'), date('start_date', 'Início'), date('end_date', 'Fim'),
      { key: 'status', label: 'Status', type: 'select', defaultValue: 'active', options: [{ value: 'active', label: 'Ativo' }, { value: 'paid', label: 'Pago' }, { value: 'late', label: 'Atrasado' }] },
      { key: 'amortization_method', label: 'Amortização', type: 'select', defaultValue: 'price', options: [{ value: 'price', label: 'Price' }, { value: 'sac', label: 'SAC' }] }
    ] as Field[]
  },
  diario: {
    title: 'Diário financeiro', eyebrow: 'Dinheiro também é sentimento', description: 'Registre como suas finanças atravessam seus dias.', singular: 'entrada',
    table: 'diary_entries', order: 'date', primary: 'text', secondary: 'mood',
    fields: [
      date('date', 'Data'), { key: 'mood', label: 'Humor', type: 'select', defaultValue: 'tranquilo', options: [{ value: 'tranquilo', label: '😌 Tranquilo' }, { value: 'apertado', label: '😰 Apertado' }, { value: 'animado', label: '🎉 Animado' }, { value: 'alerta', label: '⚠️ Alerta' }] },
      { key: 'text', label: 'O que aconteceu?', type: 'textarea', required: true }
    ] as Field[]
  },
  habitos: {
    title: 'Hábitos', eyebrow: 'Pequenos passos, todo dia', description: 'Construa rotinas financeiras mais gentis e consistentes.', singular: 'hábito',
    table: 'habits', primary: 'title', secondary: 'emoji',
    fields: [
      { key: 'title', label: 'Nome do hábito', required: true }, { key: 'emoji', label: 'Emoji', defaultValue: '✅' },
      { key: 'streak', label: 'Sequência atual', type: 'number', defaultValue: 0 }, { key: 'done_today', label: 'Feito hoje', type: 'select', defaultValue: 'false', options: [{ value: 'false', label: 'Não' }, { value: 'true', label: 'Sim' }] },
      { key: 'last_done_date', label: 'Última conclusão', type: 'date' }
    ] as Field[]
  }
} as const;
