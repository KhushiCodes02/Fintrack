import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiSearch, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { useTransactions } from '../hooks/useTransactions';
import TransactionForm from '../components/transactions/TransactionForm';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency, formatDate, getCategoryIcon } from '../utils/helpers';
import { CATEGORIES } from '../utils/constants';

export default function Transactions() {
  const { transactions, pages, loading, fetchTransactions, create, update, remove } = useTransactions();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ type: '', category: '', search: '', startDate: '', endDate: '' });
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(() => {
    const params = { page, limit: 20 };
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    fetchTransactions(params);
  }, [page, filters, fetchTransactions]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data) => {
    await create(data);
    setShowModal(false);
    load();
  };

  const handleUpdate = async (data) => {
    await update(editing._id, data);
    setEditing(null);
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    await remove(id);
    setConfirmDelete(null);
    load();
  };

  const openEdit = (t) => {
    setEditing(t);
    setShowModal(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Transactions</h1>
          <p className="text-gray-500 text-sm">Manage your income and expenses</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary">
          <FiPlus size={16} /> Add Transaction
        </button>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              placeholder="Search transactions..."
              value={filters.search}
              onChange={e => { setFilters(prev => ({ ...prev, search: e.target.value })); setPage(1); }}
              className="input-field pl-10"
            />
          </div>
          <select value={filters.type} onChange={e => { setFilters(prev => ({ ...prev, type: e.target.value })); setPage(1); }} className="select-field w-auto">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={e => { setFilters(prev => ({ ...prev, category: e.target.value })); setPage(1); }} className="select-field w-auto">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
          <input type="date" value={filters.startDate} onChange={e => setFilters(prev => ({ ...prev, startDate: e.target.value }))} className="input-field w-auto" />
          <input type="date" value={filters.endDate} onChange={e => setFilters(prev => ({ ...prev, endDate: e.target.value }))} className="input-field w-auto" />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : transactions.length === 0 ? (
        <EmptyState icon="📊" title="No transactions yet" message="Add your first transaction to start tracking your finances." action={<button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary"><FiPlus size={16} /> Add Transaction</button>} />
      ) : (
        <>
          <div className="card !p-0 overflow-hidden">
            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {transactions.map((t, i) => (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                      t.type === 'income' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
                    }`}>
                      {getCategoryIcon(t.category, CATEGORIES)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{t.category}</p>
                      <p className="text-xs text-gray-500">{t.description || formatDate(t.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${t.type === 'income' ? 'text-accent-600' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400"><FiEdit2 size={14} /></button>
                      <button onClick={() => setConfirmDelete(t._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500"><FiTrash2 size={14} /></button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                  page === i + 1 ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? 'Edit Transaction' : 'Add Transaction'} size="sm">
        <TransactionForm onSubmit={editing ? handleUpdate : handleCreate} initialData={editing} onCancel={() => { setShowModal(false); setEditing(null); }} />
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-600 dark:text-gray-400 mb-4">Are you sure you want to delete this transaction?</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete)} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>
    </motion.div>
  );
}
