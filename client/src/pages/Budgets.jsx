import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import { budgetAPI } from '../services/api';
import BudgetCard from '../components/budgets/BudgetCard';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { CATEGORIES } from '../utils/constants';

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ category: 'Food', limit: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await budgetAPI.getAll();
      setBudgets(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await budgetAPI.update(editing._id, { limit: parseFloat(form.limit) });
      } else {
        await budgetAPI.create({ ...form, limit: parseFloat(form.limit) });
      }
      setShowModal(false);
      setEditing(null);
      setForm({ category: 'Food', limit: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save budget');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget?')) {
      await budgetAPI.delete(id);
      load();
    }
  };

  const openEdit = (budget) => {
    setEditing(budget);
    setForm({ category: budget.category, limit: budget.limit, month: budget.month, year: budget.year });
    setShowModal(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Budgets</h1>
          <p className="text-gray-500 text-sm">Set monthly spending limits</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ category: 'Food', limit: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() }); setShowModal(true); }} className="btn-primary">
          <FiPlus size={16} /> Add Budget
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : budgets.length === 0 ? (
        <EmptyState icon="🎯" title="No budgets set" message="Create your first budget to track category-wise spending limits." action={
          <button onClick={() => setShowModal(true)} className="btn-primary"><FiPlus size={16} /> Create Budget</button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map(budget => (
            <BudgetCard key={budget._id} budget={budget} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? 'Edit Budget' : 'Add Budget'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
            <select value={form.category} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))} disabled={!!editing} className="select-field">
              {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Monthly Limit ($)</label>
            <input type="number" value={form.limit} onChange={e => setForm(prev => ({ ...prev, limit: e.target.value }))} placeholder="500" min="1" required className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Month</label>
              <select value={form.month} onChange={e => setForm(prev => ({ ...prev, month: parseInt(e.target.value) }))} disabled={!!editing} className="select-field">
                {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Year</label>
              <input type="number" value={form.year} onChange={e => setForm(prev => ({ ...prev, year: parseInt(e.target.value) }))} className="input-field" disabled={!!editing} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">{editing ? 'Update' : 'Create'} Budget</button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
