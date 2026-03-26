import { LayoutDashboard, CreditCard, Tag } from 'lucide-react'

type Page = 'dashboard' | 'transactions' | 'categories'

interface Props {
  current: Page
  onChange: (p: Page) => void
}

const ITEMS = [
  { page: 'dashboard'    as Page, icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { page: 'transactions' as Page, icon: <CreditCard size={18} />,      label: 'Transações' },
  { page: 'categories'   as Page, icon: <Tag size={18} />,             label: 'Categorias' },
]

export default function Sidebar({ current, onChange }: Props) {
  return (
    <aside className="w-[220px] flex-shrink-0 bg-surface border-r border-border flex flex-col py-7 px-5">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10">
        <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_12px_#7c6af7]" />
        <span className="text-xl font-extrabold tracking-[-1px]">FinFlow</span>
      </div>

      <span className="text-[10px] tracking-[2px] uppercase text-muted font-bold mb-3">Menu</span>

      <nav className="flex flex-col gap-1">
        {ITEMS.map(item => (
          <button key={item.page}
            onClick={() => onChange(item.page)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold
                        transition-all duration-150 cursor-pointer border-none text-left w-full
                        ${current === item.page
                          ? 'bg-surface2 text-accent'
                          : 'text-muted hover:bg-surface2 hover:text-white bg-transparent'
                        }`}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-border">
        <p className="text-[10px] text-muted/50 leading-relaxed">
          FinFlow v1.0<br />
          Portfólio pessoal
        </p>
      </div>
    </aside>
  )
}
