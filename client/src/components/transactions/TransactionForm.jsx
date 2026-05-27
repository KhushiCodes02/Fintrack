import { useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../../utils/constants';

export default function TransactionForm({ onSubmit, initialData, onCancel }) {
  const [form, setForm] = useState({
    type: initialData?.type || 'expense',
    category: initialData?.category || 'Food',
    amount: initialData?.amount || '',
    description: initialData?.description || '',
    date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount) });
      if (!initialData) setForm({ type: 'expense', category: 'Food', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        {['income', 'expense'].map(type => (
          <button
            key={type}
            type="button"
            onClick={() => setForm(prev => ({ ...prev, type }))}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${
              form.type === type
                ? type === 'income' ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/30' : 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            {type === 'income' ? '💰 Income' : '💳 Expense'}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
        <select name="category" value={form.category} onChange={handleChange} className="select-field">
          {CATEGORIES.map(cat => (
            <option key={cat.name} value={cat.name}>{cat.icon} {cat.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount</label>
        <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="0.00" step="0.01" min="0" required className="input-field" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date</label>
        <input type="date" name="date" value={form.date} onChange={handleChange} className="input-field" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description (optional)</label>
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Add a note..." rows={2} className="input-field resize-none" />
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        )}
        <button type="submit" disabled={loading || !form.amount} className="btn-primary flex-1">
          {loading ? 'Saving...' : initialData ? 'Update Transaction' : 'Add Transaction'}
        </button>
      </div>
    </motion.form>
  );
}
