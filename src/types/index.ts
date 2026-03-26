export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  emoji: string
  color: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  categoryId: string
  date: string
  note?: string
}

export type DateFilter = 'this_month' | 'last_month' | 'last_3' | 'last_6' | 'this_year' | 'all' | 'custom'

export interface DateRange {
  from: string
  to: string
}
