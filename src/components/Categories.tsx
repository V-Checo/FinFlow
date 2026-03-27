import { Plus, Trash2 } from 'lucide-react'
import { useFinance } from '../hooks/useFinance'
import { formatMoney } from '../utils'

interface Props { onNew: () => void }

export default function Categories({ onNew }: Props) {
  const { categories, transactions, deleteCategory } = useFinance()

  function handleDelete(id: string) {
    const inUse = transactions.some(t => t.categoryId === id)
    const msg = inUse
      ? 'Esta categoria possui transações vinculadas. Deseja excluir mesmo assim?'
      : 'Excluir esta categoria?'
    if (confirm(msg)) deleteCategory(id)
  }

  return (
    <div className="p-4 md:p-8 space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Categorias</h1>
          <p className="text-muted text-sm mt-1">Organize seus gastos por categoria</p>
        </div>
        <button className="btn-primary flex items-center gap-2 flex-shrink-0" onClick={onNew}>
          <Plus size={15} />
          <span className="hidden sm:inline">Nova Categoria</span>
          <span className="sm:hidden">Nova</span>
        </button>
      </div>

      {/* Grid: 2 colunas mobile → 3 tablet → 4 desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {categories.map(cat => {
          const txs       = transactions.filter(t => t.categoryId === cat.id && t.type === 'expense')
          const total     = txs.reduce((s, t) => s + t.amount, 0)
          const incomeTxs = transactions.filter(t => t.categoryId === cat.id && t.type === 'income')

          return (
            <div key={cat.id}
                 className="card p-4 relative group transition-transform hover:-translate-y-1 duration-200"
                 style={{ borderTop: `3px solid ${cat.color}` }}>
              {/* Botão excluir: sempre visível no mobile, aparece no hover no desktop */}
              <button onClick={() => handleDelete(cat.id)}
                className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-red/10 border border-red/30
                           flex items-center justify-center text-red
                           md:opacity-0 md:group-hover:opacity-100
                           transition-opacity cursor-pointer hover:bg-red/20">
                <Trash2 size={12} />
              </button>

              <div className="text-3xl md:text-4xl mb-2 md:mb-3">{cat.emoji}</div>
              <div className="font-bold text-sm md:text-base pr-8 leading-tight">{cat.name}</div>
              <div className="text-xs text-muted mt-1">
                {txs.length} despesa{txs.length !== 1 ? 's' : ''}
                {incomeTxs.length > 0 && ` · ${incomeTxs.length} receita${incomeTxs.length !== 1 ? 's' : ''}`}
              </div>
              <div className="font-mono text-sm md:text-base mt-2 font-medium" style={{ color: cat.color }}>
                {formatMoney(total)}
              </div>
            </div>
          )
        })}

        {/* Card de adicionar nova */}
        <button onClick={onNew}
          className="card border-2 border-dashed border-border bg-transparent
                     flex flex-col items-center justify-center gap-2 text-muted
                     hover:border-accent hover:text-accent active:scale-95
                     transition-all duration-200 cursor-pointer min-h-[120px] md:min-h-[140px]">
          <Plus size={24} />
          <span className="text-xs md:text-sm font-bold">Nova Categoria</span>
        </button>
      </div>
    </div>
  )
}
