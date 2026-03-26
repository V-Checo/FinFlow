import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Transaction, TransactionType, Category } from '../types'
import { todayStr } from '../utils'

interface Props {
  open: boolean
  onClose: () => void
  onSave: (tx: Omit<Transaction, 'id'>) => void
  onUpdate: (tx: Transaction) => void
  categories: Category[]
  editing?: Transaction | null
}

export default function TransactionModal({ open, onClose, onSave, onUpdate, categories, editing }: Props) {
  const [type, setType]         = useState<TransactionType>('expense')
  const [description, setDesc]  = useState('')
  const [amount, setAmount]     = useState('')
  const [date, setDate]         = useState(todayStr())
  const [categoryId, setCatId]  = useState(categories[0]?.id ?? '')
  const [note, setNote]         = useState('')

  useEffect(() => {
    if (editing) {
      setType(editing.type)
      setDesc(editing.description)
      setAmount(String(editing.amount))
      setDate(editing.date)
      setCatId(editing.categoryId)
      setNote(editing.note ?? '')
    } else {
      setType('expense')
      setDesc('')
      setAmount('')
      setDate(todayStr())
      setCatId(categories[0]?.id ?? '')
      setNote('')
    }
  }, [editing, open])

  function handleSave() {
    if (!description.trim() || !amount || !date) return alert('Preencha descrição, valor e data.')
    const tx = { description: description.trim(), amount: parseFloat(amount), type, date, categoryId, note }
    if (editing) onUpdate({ ...tx, id: editing.id })
    else onSave(tx)
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="card w-full max-w-md p-7 animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-extrabold tracking-tight">
            {editing ? 'Editar Transação' : 'Nova Transação'}
          </h2>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg bg-surface2 border border-border flex items-center justify-center text-muted hover:text-white transition-colors cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          {(['expense', 'income'] as TransactionType[]).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`py-3 rounded-xl border-2 font-bold text-sm transition-all duration-150 cursor-pointer
                ${type === t
                  ? t === 'expense'
                    ? 'border-red bg-red/10 text-red'
                    : 'border-green bg-green/10 text-green'
                  : 'border-border text-muted bg-transparent hover:border-border/80'
                }`}>
              {t === 'expense' ? '📉 Despesa' : '📈 Receita'}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <div>
            <label className="label">Descrição</label>
            <input className="form-input" placeholder="Ex: Supermercado, Salário..."
              value={description} onChange={e => setDesc(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Valor (R$)</label>
              <input className="form-input" type="number" min="0" step="0.01" placeholder="0,00"
                value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="label">Data</label>
              <input className="form-input" type="date"
                value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Categoria</label>
            <select className="form-input cursor-pointer"
              value={categoryId} onChange={e => setCatId(e.target.value)}>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Observação <span className="normal-case text-muted/60">(opcional)</span></label>
            <input className="form-input" placeholder="Detalhe adicional..."
              value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancelar</button>
          <button className="btn-primary flex-1" onClick={handleSave}>
            {editing ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}
