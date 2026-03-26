import { useState, useEffect } from 'react'
import { Transaction, Category, DateFilter, DateRange } from '../types'
import {
  DEFAULT_CATEGORIES,
  getFilteredTransactions,
} from '../utils'

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    // null = chave nunca foi salva → usar fallback
    // '[]' ou qualquer valor = dado real do usuário → respeitar
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function useFinance() {
  // Transações: começa vazio, nunca injeta seed
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadStorage<Transaction[]>('ff_tx', [])
  )

  // Categorias: só usa DEFAULT na primeira vez (quando a chave não existe ainda)
  const [categories, setCategories] = useState<Category[]>(() =>
    loadStorage('ff_cats', DEFAULT_CATEGORIES)
  )

  const [dateFilter, setDateFilter] = useState<DateFilter>('this_month')
  const [customRange, setCustomRange] = useState<DateRange>({ from: '', to: '' })

  useEffect(() => {
    localStorage.setItem('ff_tx', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('ff_cats', JSON.stringify(categories))
  }, [categories])

  const filteredTransactions = getFilteredTransactions(
    transactions,
    dateFilter,
    customRange
  )

  const totalIncome  = filteredTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance      = totalIncome - totalExpense

  function addTransaction(tx: Omit<Transaction, 'id'>) {
    setTransactions(prev => [...prev, { ...tx, id: 'tx_' + Date.now() }])
  }

  function updateTransaction(tx: Transaction) {
    setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t))
  }

  function deleteTransaction(id: string) {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  function addCategory(cat: Omit<Category, 'id'>) {
    setCategories(prev => [...prev, { ...cat, id: 'cat_' + Date.now() }])
  }

  function deleteCategory(id: string) {
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  function getCategoryById(id: string): Category {
    return categories.find(c => c.id === id) ?? { id: '', name: 'Outros', emoji: '📦', color: '#94a3b8' }
  }

  return {
    transactions,
    filteredTransactions,
    categories,
    dateFilter,
    setDateFilter,
    customRange,
    setCustomRange,
    totalIncome,
    totalExpense,
    balance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    deleteCategory,
    getCategoryById,
  }
}
