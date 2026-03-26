import { useState, useMemo } from 'react'
import { Search, Pencil, Trash2 } from 'lucide-react'
import { useFinance } from '../hooks/useFinance'
import { Transaction } from '../types'
import { formatMoney, formatDate } from '../utils'

interface Props {
  onEdit: (tx: Transaction) => void
  onNew: () => void
}

export default function Transactions({ onEdit, onNew }: Props) {
  const { transactions, categories, deleteTransaction, getCategoryById } = useFinance()

  const [search, setSearch]   = useState('')
  const [typeF, setTypeF]     = useState('')
  const [catF, setCatF]       = useState('')
  const [monthF, setMonthF]   = useState('')
  const [fromF, setFromF]     = useState('')
  const [toF, setToF]         = useState('')
  const [selected, setSelected] = useState<string[]>([])

  const months = useMemo(() => (
    [...new Set(transactions.map(t => t.date.slice(0, 7)))].sort().reverse()
  ), [transactions])

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (search && !t.description.toLowerCase().includes(search.toLowerCase()) &&
          !(t.note ?? '').toLowerCase().includes(search.toLowerCase())) return false
      if (typeF && t.type !== typeF) return false
      if (catF && t.categoryId !== catF) return false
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

  const totalIncome  = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)


  function toggleSelect(id: string) {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  }

  const allSelected = filtered.length > 0 && selected.length === filtered.length;

  function toggleSelectAll() {
    if (allSelected) setSelected([]);
    else setSelected(filtered.map(tx => tx.id));
  }

  function handleDelete(id: string) {
    if (confirm('Excluir esta transação?')) deleteTransaction(id)
  }

  return (
    <div className="p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Transações</h1>
          <p className="text-muted text-sm mt-1">Gerencie todas as suas movimentações</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={onNew}>
          <span className="text-lg leading-none">+</span> Nova Transação
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="form-input !pl-9 w-52" placeholder="Buscar..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {[
          { value: typeF, onChange: setTypeF, opts: [['', 'Todos os tipos'], ['expense', '📉 Despesas'], ['income', '📈 Receitas']] },
        ].map((sel, i) => (
          <select key={i} className="form-input !py-2 !px-3 !text-xs w-44 cursor-pointer"
            value={sel.value} onChange={e => sel.onChange(e.target.value)}>
            {sel.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}

        <select className="form-input !py-2 !px-3 !text-xs w-44 cursor-pointer"
          value={catF} onChange={e => setCatF(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>

        <select className="form-input !py-2 !px-3 !text-xs w-44 cursor-pointer"
          value={monthF} onChange={e => setMonthF(e.target.value)}>
          <option value="">Todos os meses</option>
          {months.map(m => {
            const [y, mo] = m.split('-')
            const label = new Date(+y, +mo - 1, 1).toLocaleString('pt-BR', { month: 'long', year: 'numeric' })
            return <option key={m} value={m}>{label}</option>
          })}
        </select>

        <input type="date" className="form-input !py-2 !px-3 !text-xs w-36"
          value={fromF} onChange={e => setFromF(e.target.value)} />
        <span className="text-muted text-xs">até</span>
        <input type="date" className="form-input !py-2 !px-3 !text-xs w-36"
          value={toF} onChange={e => setToF(e.target.value)} />

        {(search || typeF || catF || monthF || fromF || toF) && (
          <button className="text-xs text-muted hover:text-white transition-colors cursor-pointer bg-transparent border-none underline"
            onClick={() => { setSearch(''); setTypeF(''); setCatF(''); setMonthF(''); setFromF(''); setToF('') }}>
            Limpar filtros
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <span className="font-bold">{filtered.length} transação{filtered.length !== 1 ? 'ões' : ''}</span>
          <div className="flex gap-4 text-sm font-mono">
            <span className="text-green">+{formatMoney(totalIncome)}</span>
            <span className="text-red">-{formatMoney(totalExpense)}</span>
          </div>
        </div>

        {selected.length > 0 && (
              <div className="p-3 mb-2 bg-surface2 border border-border rounded-lg flex items-center">
                
                {/* Texto à esquerda */}
                <span className="text-sm flex-1 padding-right: 50px">{selected.length} selecionada(s)</span>

                {/* Botões alinhados à direita */}
                <div className="flex gap-3 justify-end">
                  
                  <button
                    className="btn-danger !py-1 !px-3 text-xs"
                    onClick={() => {
                      if (confirm("Excluir transações selecionadas?")) {
                        selected.forEach(id => deleteTransaction(id));
                        setSelected([]);
                      }
                    }}
                  >
                    Excluir selecionadas
                  </button>
                </div>

              </div>
            )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-muted gap-3">
              <span className="text-5xl opacity-30">💸</span>
              <span className="text-sm">Nenhuma transação encontrada</span>
              {!search && !typeF && !catF && !monthF && !fromF && !toF && (
                <button className="btn-primary mt-2" onClick={onNew}>
                  + Adicionar primeira transação
                </button>
              )}
            </div>
            
        ) : (
          
          <table className="w-full">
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
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(tx.id)}
                        onChange={() => toggleSelect(tx.id)}
                      />
                    </td>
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
        )}
      </div>
    </div>
  )
}
