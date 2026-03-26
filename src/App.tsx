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
  const [page, setPage] = useState<Page>('dashboard')
  const [txModalOpen, setTxModalOpen]   = useState(false)
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  const { categories, addTransaction, updateTransaction, addCategory } = useFinance()

  function openNew() {
    setEditing(null)
    setTxModalOpen(true)
  }

  function openEdit(tx: Transaction) {
    setEditing(tx)
    setTxModalOpen(true)
  }

  function closeTxModal() {
    setTxModalOpen(false)
    setEditing(null)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar current={page} onChange={setPage} />

      <main className="flex-1 overflow-y-auto">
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
