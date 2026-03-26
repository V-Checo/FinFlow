import { Transaction, DateFilter, DateRange } from '../types'

export function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatMonthYear(dateStr: string): string {
  return new Date(dateStr + 'T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}

export function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

export function getFilteredTransactions(
  transactions: Transaction[],
  filter: DateFilter,
  range?: DateRange
): Transaction[] {
  const now = new Date()
  let from: Date, to: Date

  switch (filter) {
    case 'this_month':
      from = new Date(now.getFullYear(), now.getMonth(), 1)
      to   = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      break
    case 'last_month':
      from = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      to   = new Date(now.getFullYear(), now.getMonth(), 0)
      break
    case 'last_3':
      from = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      to   = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      break
    case 'last_6':
      from = new Date(now.getFullYear(), now.getMonth() - 5, 1)
      to   = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      break
    case 'this_year':
      from = new Date(now.getFullYear(), 0, 1)
      to   = new Date(now.getFullYear(), 11, 31)
      break
    case 'custom':
      if (!range) return transactions
      from = new Date(range.from)
      to   = new Date(range.to)
      break
    default:
      return transactions
  }

  return transactions.filter(t => {
    const d = new Date(t.date)
    return d >= from && d <= to
  })
}

export function getMonthlyData(transactions: Transaction[], months = 6) {
  const now = new Date()
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    const label = d.toLocaleString('pt-BR', { month: 'short' })
    const txs = transactions.filter(t => {
      const td = new Date(t.date)
      return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
    })
    return {
      label,
      income:  txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      expense: txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    }
  })
}

export function getCategoryTotals(transactions: Transaction[]) {
  const map: Record<string, number> = {}
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => { map[t.categoryId] = (map[t.categoryId] || 0) + t.amount })
  return map
}

export const DEFAULT_CATEGORIES = [
  { id: 'c1', name: 'Alimentação', emoji: '🍔', color: '#f87171' },
  { id: 'c2', name: 'Transporte',  emoji: '🚗', color: '#fb923c' },
  { id: 'c3', name: 'Moradia',     emoji: '🏠', color: '#facc15' },
  { id: 'c4', name: 'Saúde',       emoji: '💊', color: '#4ade80' },
  { id: 'c5', name: 'Lazer',       emoji: '🎮', color: '#60a5fa' },
  { id: 'c6', name: 'Educação',    emoji: '📚', color: '#c084fc' },
  { id: 'c7', name: 'Salário',     emoji: '💰', color: '#34d399' },
  { id: 'c8', name: 'Outros',      emoji: '📦', color: '#94a3b8' },
]

export const PALETTE = [
  '#f87171','#fb923c','#facc15','#4ade80',
  '#34d399','#60a5fa','#818cf8','#c084fc',
  '#f472b6','#94a3b8',
]

// Emojis agrupados por categoria para o picker
export const EMOJI_GROUPS: { label: string; emojis: string[] }[] = [
  { label: 'Finanças',     emojis: ['💰','💵','💴','💶','💷','💸','💳','🏦','📈','📉','🪙','💎','🏧','🤑','💹','🧾','📊'] },
  { label: 'Casa',         emojis: ['🏠','🏡','🏢','🏗️','🛋️','🛏️','🚿','🪴','💡','🔌','🧹','🪣','🔑','🚪','🪟','🧺'] },
  { label: 'Alimentação',  emojis: ['🍔','🍕','🍣','🍜','🥗','🍱','🌮','🍰','☕','🍺','🍷','🛒','🥩','🐟','🍎','🥦'] },
  { label: 'Transporte',   emojis: ['🚗','🚕','🚌','🚎','🏍️','🛵','✈️','🚂','🚢','⛽','🅿️','🚦','🛻','🚐','🚁','🛺'] },
  { label: 'Saúde',        emojis: ['💊','🏥','🩺','🧬','💉','🩹','🏋️','🧘','🚴','🩻','🦷','👁️','🧠','🫀','🧪','🩼'] },
  { label: 'Lazer',        emojis: ['🎮','🎬','🎵','🎸','🎭','🎨','📚','⚽','🏀','🎯','🎲','🎰','🎳','🏊','🎠','🎡'] },
  { label: 'Educação',     emojis: ['📚','📖','🎓','✏️','📝','🖊️','📐','📏','🔬','🔭','💻','🖥️','📡','🏫','📓','📒'] },
  { label: 'Compras',      emojis: ['🛍️','👗','👟','👔','👒','💍','💄','🧴','🪥','🧦','👜','🕶️','⌚','📱','🖨️','🎒'] },
  { label: 'Animais',      emojis: ['🐶','🐱','🐰','🐹','🐠','🦜','🐾','🦮','🐕','🐈','🐇','🐢','🦎','🐍','🐠','🦋'] },
  { label: 'Outros',       emojis: ['📦','🗂️','📋','🔧','🔨','⚙️','🔩','🧰','💼','🗃️','📌','📎','✂️','🖇️','🗓️','⭐'] },
]
