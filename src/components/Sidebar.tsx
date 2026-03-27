import { LayoutDashboard, CreditCard, Tag, ChevronLeft, ChevronRight } from 'lucide-react'

type Page = 'dashboard' | 'transactions' | 'categories'

interface Props {
  current: Page
  onChange: (p: Page) => void
  collapsed: boolean
  onToggle: () => void
}

const ITEMS = [
  { page: 'dashboard'    as Page, icon: <LayoutDashboard size={19} />, label: 'Dashboard' },
  { page: 'transactions' as Page, icon: <CreditCard size={19} />,      label: 'Transações' },
  { page: 'categories'   as Page, icon: <Tag size={19} />,             label: 'Categorias' },
]

export default function Sidebar({ current, onChange, collapsed, onToggle }: Props) {
  return (
    <>
      {/* ── DESKTOP sidebar colapsável ── */}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 bg-surface border-r border-border
                    transition-all duration-300 ease-in-out overflow-hidden
                    ${collapsed ? 'w-[64px]' : 'w-[220px]'}`}>

        {/* Logo + toggle */}
        <div className={`flex items-center border-b border-border h-[57px] px-4
                         ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_10px_#7c6af7] flex-shrink-0" />
              <span className="text-lg font-extrabold tracking-[-1px] whitespace-nowrap">FinFlow</span>
            </div>
          )}
          <button
            onClick={onToggle}
            className={`w-7 h-7 rounded-lg bg-surface2 border border-border flex items-center justify-center
                        text-muted hover:text-white hover:border-accent transition-all cursor-pointer
                        ${collapsed ? 'mx-auto' : ''}`}>
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-1 p-3 flex-1">
          {!collapsed && (
            <span className="text-[10px] tracking-[2px] uppercase text-muted font-bold mb-1 px-1">Menu</span>
          )}
          {ITEMS.map(item => (
            <button
              key={item.page}
              onClick={() => onChange(item.page)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl font-bold text-sm
                          transition-all duration-150 cursor-pointer border-none w-full
                          ${collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5 text-left'}
                          ${current === item.page
                            ? 'bg-surface2 text-accent'
                            : 'text-muted hover:bg-surface2 hover:text-white bg-transparent'
                          }`}>
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-border">
            <p className="text-[10px] text-muted/50 leading-relaxed">
              FinFlow v1.0<br />Portfólio pessoal
            </p>
          </div>
        )}
      </aside>

      {/* ── MOBILE: bottom nav bar ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-sm
                   border-t border-border flex items-center justify-around px-2"
        style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))', paddingTop: '8px' }}>
        {ITEMS.map(item => (
          <button
            key={item.page}
            onClick={() => onChange(item.page)}
            className={`flex flex-col items-center gap-1 px-4 pb-1 cursor-pointer border-none bg-transparent transition-colors
                        ${current === item.page ? 'text-accent' : 'text-muted'}`}>
            {item.icon}
            <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
            {current === item.page && <span className="w-1 h-1 rounded-full bg-accent" />}
          </button>
        ))}
      </nav>
    </>
  )
}
