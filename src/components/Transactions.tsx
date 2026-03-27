import { useState, useMemo } from 'react'
import { Search, Pencil, Trash2, SlidersHorizontal, X } from 'lucide-react'
import { useFinance } from '../hooks/useFinance'
import { Transaction } from '../types'
import { formatMoney, formatDate } from '../utils'

interface Props {
  onEdit: (tx: Transaction) => void
  onNew: () => void
}

export default function Transactions({ onEdit, onNew }: Props) {
  const { transactions, categories, deleteTransaction, getCategoryById } = useFinance()

  const [search,  setSearch]  = useState('')
  const [typeF,   setTypeF]   = useState('')
  const [catF,    setCatF]    = useState('')
  const [monthF,  setMonthF]  = useState('')
  const [fromF,   setFromF]   = useState('')
  const [toF,     setToF]     = useState('')
  // controla painel de filtros avançados no mobile
  const [showFilters, setShowFilters] = useState(false)

  const months = useMemo(() =>
    [...new Set(transactions.map(t => t.date.slice(0, 7)))].sort().reverse()
  , [transactions])

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (search && !t.description.toLowerCase().includes(search.toLowerCase()) &&
          !(t.note ?? '').toLowerCase().includes(search.toLowerCase())) return false
      if (typeF  && t.type !== typeF) return false
      if (catF   && t.categoryId !== catF) return false
      if (monthF) {
        const [y, m] = monthF.split('-')
        const td = new Date(t.date)
        if (td.getFullYear() !== +y || td.getMonth() + 1 !== +m) return false
      }
      if (fromF && t.date < fromF) return false
      if (toF   && t.date > toF)   return false
      return true
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, search, typeF, catF, monthF, fromF, toF])

  const totalIncome  = filtered.filter(t => t.type === 'income').reduce((s, t)  => s + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const hasFilter    = !!(search || typeF || catF || monthF || fromF || toF)

  function clearFilters() {
    setSearch(''); setTypeF(''); setCatF(''); setMonthF(''); setFromF(''); setToF('')
  }

  function handleDelete(id: string) {
    if (confirm('Excluir esta transação?')) deleteTransaction(id)
  }

  return (
    <div className="p-4 md:p-8 space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Transações</h1>
          <p className="text-muted text-sm mt-1">Gerencie todas as suas movimentações</p>
        </div>
        <button className="btn-primary flex items-center gap-2 flex-shrink-0" onClick={onNew}>
          <span className="text-base leading-none">+</span>
          <span className="hidden sm:inline">Nova Transação</span>
          <span className="sm:hidden">Nova</span>
        </button>
      </div>

      {/* Barra de busca + botão de filtros (mobile) */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="form-input !pl-9 w-full" placeholder="Buscar transação..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {/* Botão de filtros avançados só no mobile */}
        <button
          onClick={() => setShowFilters(v => !v)}
          className={`md:hidden flex items-center gap-1.5 px-3 rounded-xl border text-sm font-bold transition-all cursor-pointer
            ${showFilters || (typeF || catF || monthF || fromF || toF)
              ? 'bg-accent border-accent text-white'
              : 'bg-surface border-border text-muted'}`}>
          <SlidersHorizontal size={15} />
        </button>
      </div>

      {/* Filtros avançados — sempre visível no desktop, expansível no mobile */}
      <div className={`${showFilters ? 'flex' : 'hidden'} md:flex flex-wrap gap-2 items-center`}>
        <select className="form-input !py-2 !px-3 !text-xs cursor-pointer flex-1 min-w-[130px]"
          value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="expense">📉 Despesas</option>
          <option value="income">📈 Receitas</option>
        </select>

        <select className="form-input !py-2 !px-3 !text-xs cursor-pointer flex-1 min-w-[130px]"
          value={catF} onChange={e => setCatF(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>

        <select className="form-input !py-2 !px-3 !text-xs cursor-pointer flex-1 min-w-[130px]"
          value={monthF} onChange={e => setMonthF(e.target.value)}>
          <option value="">Todos os meses</option>
          {months.map(m => {
            const [y, mo] = m.split('-')
            const label = new Date(+y, +mo - 1, 1).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })
            return <option key={m} value={m}>{label}</option>
          })}
        </select>

        <input type="date" className="form-input !py-2 !px-3 !text-xs flex-1 min-w-[130px]"
          value={fromF} onChange={e => setFromF(e.target.value)} />
        <span className="text-muted text-xs">até</span>
        <input type="date" className="form-input !py-2 !px-3 !text-xs flex-1 min-w-[130px]"
          value={toF} onChange={e => setToF(e.target.value)} />

        {hasFilter && (
          <button onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-muted hover:text-white transition-colors cursor-pointer bg-transparent border-none underline whitespace-nowrap">
            <X size={12} /> Limpar
          </button>
        )}
      </div>

      {/* Totais resumidos */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 md:px-6 py-3.5 border-b border-border flex-wrap gap-2">
          <span className="font-bold text-sm">
            {filtered.length} transação{filtered.length !== 1 ? 'ões' : ''}
          </span>
          <div className="flex gap-3 text-sm font-mono">
            <span className="text-green">+{formatMoney(totalIncome)}</span>
            <span className="text-red">-{formatMoney(totalExpense)}</span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-muted gap-3">
            <span className="text-5xl opacity-30">💸</span>
            <span className="text-sm">Nenhuma transação encontrada</span>
            {!hasFilter && (
              <button className="btn-primary mt-1" onClick={onNew}>
                + Adicionar primeira transação
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Tabela — desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Descrição', 'Categoria', 'Data', 'Tipo', 'Valor', ''].map((h, i) => (
                      <th key={i} className="text-left text-[10px] tracking-widest uppercase text-muted px-6 py-3 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(tx => {
                    const cat = getCategoryById(tx.categoryId)
                    return (
                      <tr key={tx.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group">
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-sm">{tx.description}</div>
                          {tx.note && <div className="text-xs text-muted">{tx.note}</div>}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="badge" style={{ background: cat.color + '22', color: cat.color }}>
                            {cat.emoji} {cat.name}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-muted">{formatDate(tx.date)}</td>
                        <td className="px-6 py-3.5">
                          <span className="text-xs font-bold px-2 py-1 rounded-md bg-surface2 text-muted">
                            {tx.type === 'expense' ? '📉 Despesa' : '📈 Receita'}
                          </span>
                        </td>
                        <td className={`px-6 py-3.5 font-mono text-sm font-medium ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                          {tx.type === 'income' ? '+' : '-'} {formatMoney(tx.amount)}
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => onEdit(tx)}
                              className="w-7 h-7 rounded-lg bg-surface2 border border-border flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-colors cursor-pointer">
                              <Pencil size={12} />
                            </button>
                            <button onClick={() => handleDelete(tx.id)}
                              className="w-7 h-7 rounded-lg bg-red/10 border border-red/30 flex items-center justify-center text-red hover:bg-red/20 transition-colors cursor-pointer">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Lista de cards — mobile */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map(tx => {
                const cat = getCategoryById(tx.categoryId)
                return (
                  <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                         style={{ background: cat.color + '22' }}>
                      {cat.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{tx.description}</div>
                      <div className="text-xs text-muted">{cat.name} · {formatDate(tx.date)}</div>
                    </div>
                    <div className={`font-mono text-sm font-medium flex-shrink-0 ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                    </div>
                    {/* ações mobile */}
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      <button onClick={() => onEdit(tx)}
                        className="w-7 h-7 rounded-lg bg-surface2 border border-border flex items-center justify-center text-muted active:text-accent transition-colors cursor-pointer">
                        <Pencil size={11} />
                      </button>
                      <button onClick={() => handleDelete(tx.id)}
                        className="w-7 h-7 rounded-lg bg-red/10 border border-red/30 flex items-center justify-center text-red active:bg-red/20 transition-colors cursor-pointer">
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
