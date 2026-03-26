import { useState } from 'react'
import { X, Search } from 'lucide-react'
import { Category } from '../types'
import { PALETTE, EMOJI_GROUPS } from '../utils'

interface Props {
  open: boolean
  onClose: () => void
  onSave: (cat: Omit<Category, 'id'>) => void
}

export default function CategoryModal({ open, onClose, onSave }: Props) {
  const [emoji, setEmoji]         = useState('📦')
  const [name, setName]           = useState('')
  const [color, setColor]         = useState(PALETTE[0])
  const [emojiSearch, setSearch]  = useState('')
  const [activeGroup, setGroup]   = useState(0)

  function handleSave() {
    if (!name.trim()) return alert('Informe um nome para a categoria!')
    onSave({ emoji, name: name.trim(), color })
    reset()
    onClose()
  }

  function reset() {
    setEmoji('📦'); setName(''); setColor(PALETTE[0])
    setSearch(''); setGroup(0)
  }

  function handleClose() { reset(); onClose() }

  // Filtra emojis por busca ou mostra o grupo ativo
  const displayedEmojis = emojiSearch.trim()
    ? EMOJI_GROUPS.flatMap(g => g.emojis).filter(e => {
        // busca pelo nome do grupo que contém o emoji
        const groupName = EMOJI_GROUPS.find(g => g.emojis.includes(e))?.label.toLowerCase() ?? ''
        return groupName.includes(emojiSearch.toLowerCase())
      }).concat(
        // também mostra todos os emojis quando não encontra por grupo
        EMOJI_GROUPS.flatMap(g => g.emojis)
      ).filter((e, i, arr) => arr.indexOf(e) === i).slice(0, 60)
    : EMOJI_GROUPS[activeGroup].emojis

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="card w-full max-w-lg p-7 animate-fade-up">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-extrabold tracking-tight">Nova Categoria</h2>
          <button onClick={handleClose}
            className="w-8 h-8 rounded-lg bg-surface2 border border-border flex items-center justify-center text-muted hover:text-white transition-colors cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Preview + Nome */}
        <div className="flex gap-3 mb-5 items-end">
          <div>
            <label className="label">Preview</label>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border-2"
                 style={{ background: color + '22', borderColor: color }}>
              {emoji}
            </div>
          </div>
          <div className="flex-1">
            <label className="label">Nome da Categoria</label>
            <input className="form-input" placeholder="Ex: Alimentação, Lazer..."
              value={name} onChange={e => setName(e.target.value)} />
          </div>
        </div>

        {/* Emoji Picker */}
        <div className="mb-5">
          <label className="label">Escolher Emoji</label>

          {/* Search */}
          <div className="relative mb-2">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="form-input !pl-8 !py-2 !text-xs" placeholder="Buscar por grupo (ex: casa, saúde...)"
              value={emojiSearch} onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Group Tabs — só aparece quando não há busca */}
          {!emojiSearch && (
            <div className="flex gap-1 overflow-x-auto pb-1 mb-2 scrollbar-none">
              {EMOJI_GROUPS.map((g, i) => (
                <button key={i} onClick={() => setGroup(i)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border-none
                    ${activeGroup === i ? 'bg-accent text-white' : 'bg-surface2 text-muted hover:text-white'}`}>
                  {g.label}
                </button>
              ))}
            </div>
          )}

          {/* Emoji Grid */}
          <div className="grid grid-cols-10 gap-1 max-h-36 overflow-y-auto p-2 bg-bg rounded-xl border border-border">
            {displayedEmojis.map((e, i) => (
              <button key={i} onClick={() => setEmoji(e)}
                className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all cursor-pointer border-none
                  ${emoji === e ? 'bg-accent/30 ring-2 ring-accent scale-110' : 'hover:bg-surface2 bg-transparent'}`}>
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Color Picker */}
        <div className="mb-6">
          <label className="label">Cor</label>
          <div className="flex flex-wrap gap-2">
            {PALETTE.map(c => (
              <button key={c} onClick={() => setColor(c)}
                className="w-8 h-8 rounded-full transition-all duration-150 cursor-pointer border-none"
                style={{
                  background: c,
                  outline: color === c ? `3px solid white` : '3px solid transparent',
                  outlineOffset: '2px',
                  transform: color === c ? 'scale(1.15)' : 'scale(1)',
                }} />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button className="btn-ghost flex-1" onClick={handleClose}>Cancelar</button>
          <button className="btn-primary flex-1" onClick={handleSave}>Salvar Categoria</button>
        </div>
      </div>
    </div>
  )
}
