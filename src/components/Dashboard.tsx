import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, TrendingDown, Wallet, Receipt } from 'lucide-react'
import { useFinance } from '../hooks/useFinance'
import { formatMoney, formatDate, getMonthlyData, getCategoryTotals } from '../utils'
import { DateFilter } from '../types'

const FILTERS: { label: string; value: DateFilter }[] = [
  { label: 'Este Mês',    value: 'this_month' },
  { label: 'Mês Anterior',value: 'last_month' },
  { label: '3 Meses',    value: 'last_3' },
  { label: '6 Meses',    value: 'last_6' },
  { label: 'Este Ano',   value: 'this_year' },
  { label: 'Tudo',       value: 'all' },
]

interface Props {
  onViewAll: () => void
}

export default function Dashboard({ onViewAll }: Props) {
  const {
    filteredTransactions, transactions, categories,
    dateFilter, setDateFilter, customRange, setCustomRange,
    totalIncome, totalExpense, balance,
    getCategoryById,
  } = useFinance()

  const monthly    = getMonthlyData(transactions, 6)
  const catTotals  = getCategoryTotals(filteredTransactions)
  const pieData    = Object.entries(catTotals)
    .map(([id, value]) => ({ name: getCategoryById(id).name, value, color: getCategoryById(id).color, emoji: getCategoryById(id).emoji }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)

  const recent = [...filteredTransactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6)

  return (
    <div className="p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Visão geral das suas finanças</p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.value} className={`chip ${dateFilter === f.value ? 'active' : ''}`}
            onClick={() => setDateFilter(f.value)}>
            {f.label}
          </button>
        ))}
        <div className="flex items-center gap-2 ml-auto">
          <input type="date" className="form-input !py-1.5 !px-3 !text-xs w-36"
            value={customRange.from}
            onChange={e => { setCustomRange(r => ({ ...r, from: e.target.value })); setDateFilter('custom') }} />
          <span className="text-muted text-xs">até</span>
          <input type="date" className="form-input !py-1.5 !px-3 !text-xs w-36"
            value={customRange.to}
            onChange={e => { setCustomRange(r => ({ ...r, to: e.target.value })); setDateFilter('custom') }} />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Receitas',    value: totalIncome,  color: '#4ade80', icon: <TrendingUp size={20} />,  sub: `${filteredTransactions.filter(t => t.type==='income').length} transações` },
          { label: 'Despesas',    value: totalExpense, color: '#f87171', icon: <TrendingDown size={20} />, sub: `${filteredTransactions.filter(t => t.type==='expense').length} transações` },
          { label: 'Saldo',       value: balance,      color: balance >= 0 ? '#4ade80' : '#f87171', icon: <Wallet size={20} />, sub: balance >= 0 ? 'Positivo ✓' : 'Negativo ⚠' },
          { label: 'Transações',  value: null,         color: '#7c6af7', icon: <Receipt size={20} />,     sub: 'no período', count: filteredTransactions.length },
        ].map((c, i) => (
          <div key={i} className="card p-5 relative overflow-hidden" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="absolute top-0 left-0 right-0 h-[2px]"
                 style={{ background: `linear-gradient(90deg, transparent, ${c.color}, transparent)` }} />
            <div className="flex items-start justify-between mb-3">
              <span className="label !mb-0">{c.label}</span>
              <span style={{ color: c.color, opacity: 0.7 }}>{c.icon}</span>
            </div>
            <div className="font-mono text-2xl font-medium tracking-tight" style={{ color: c.color }}>
              {c.count != null ? c.count : formatMoney(c.value!)}
            </div>
            <div className="text-xs text-muted mt-1 font-mono">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-[1fr_360px] gap-4">
        {/* Bar Chart */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-4">Receitas vs Despesas (6 meses)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly} barGap={4}>
              <XAxis dataKey="label" tick={{ fill: '#6b6b95', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b6b95', fontSize: 10, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false}
                     tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#13131c', border: '1px solid #2c2c40', borderRadius: 10, fontFamily: 'Syne' }}
                formatter={(v: number) => [formatMoney(v)]}
                labelStyle={{ color: '#f0f0ff', fontWeight: 700 }}
              />
              <Bar dataKey="income"  fill="#4ade80" radius={[4, 4, 0, 0]} name="Receitas" />
              <Bar dataKey="expense" fill="#f87171" radius={[4, 4, 0, 0]} name="Despesas" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-4">Por Categoria</h3>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <PieChart width={120} height={120}>
                <Pie data={pieData} cx={55} cy={55} innerRadius={30} outerRadius={55}
                     dataKey="value" stroke="none">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-1.5">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: item.color }} />
                    <span className="text-muted flex-1 truncate">{item.emoji} {item.name}</span>
                    <span className="font-mono text-white/70">{formatMoney(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-muted text-sm gap-2">
              <span className="text-4xl opacity-30">📊</span>
              Sem dados no período
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold">Últimas Transações</h3>
          <button onClick={onViewAll} className="text-xs text-accent font-bold hover:underline cursor-pointer bg-transparent border-none">
            Ver todas →
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-muted gap-2">
            <span className="text-5xl opacity-30">💸</span>
            <span className="text-sm">Nenhuma transação no período</span>
            <button className="btn-primary mt-2 text-sm" onClick={onViewAll}>
              + Adicionar transação
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['Descrição', 'Categoria', 'Data', 'Tipo', 'Valor'].map(h => (
                  <th key={h} className="text-left text-[10px] tracking-widest uppercase text-muted px-6 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map(tx => {
                const cat = getCategoryById(tx.categoryId)
                return (
                  <tr key={tx.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-sm">{tx.description}</div>
                      {tx.note && <div className="text-xs text-muted">{tx.note}</div>}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="badge text-xs font-bold" style={{ background: cat.color + '22', color: cat.color }}>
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
