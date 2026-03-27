import { useState } from 'react'
import { useFinance } from './hooks/useFinance'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Categories from './components/Categories'
import TransactionModal from './components/TransactionModal'
import CategoryModal from './components/CategoryModal'
import { Transaction } from './types'

type Page = 'dashboard' | 'transactions' | 'categories'

export default function App() {
  const [page, setPage]           = useState<Page>('dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [txModalOpen, setTxModalOpen]   = useState(false)
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  const { categories, addTransaction, updateTransaction, addCategory } = useFinance()

  function openNew()  { setEditing(null); setTxModalOpen(true) }
  function openEdit(tx: Transaction) { setEditing(tx); setTxModalOpen(true) }
  function closeTxModal() { setTxModalOpen(false); setEditing(null) }

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar
        current={page}
        onChange={setPage}
        collapsed={collapsed}
        onToggle={() => setCollapsed(v => !v)}
      />

      <main className="flex-1 overflow-y-auto pb-[68px] md:pb-0">
        {/* Barra superior mobile com logo */}
        <div className="md:hidden sticky top-0 z-40 bg-bg/95 backdrop-blur-sm border-b border-border
                        flex items-center px-4 h-[52px]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_#7c6af7]" />
            <span className="font-extrabold tracking-tight">FinFlow</span>
          </div>
        </div>

        {page === 'dashboard'    && <Dashboard onViewAll={() => setPage('transactions')} />}
        {page === 'transactions' && <Transactions onEdit={openEdit} onNew={openNew} />}
        {page === 'categories'   && <Categories onNew={() => setCatModalOpen(true)} />}
      </main>

      <TransactionModal
        open={txModalOpen}
        onClose={closeTxModal}
        onSave={addTransaction}
        onUpdate={updateTransaction}
        categories={categories}
        editing={editing}
      />

      <CategoryModal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        onSave={addCategory}
      />
    </div>
  )
}
