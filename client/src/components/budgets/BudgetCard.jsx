import { motion } from 'framer-motion';
import { CATEGORIES } from '../../utils/constants';
import { formatCurrency } from '../../utils/helpers';

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const pct = Math.min(100, (budget.spent / budget.limit) * 100);
  const cat = CATEGORIES.find(c => c.name === budget.category);
  const isOver = pct >= 100;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card relative overflow-hidden group"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{cat?.icon || '📦'}</span>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{budget.category}</h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit?.(budget)} className="p-1.5 text-xs rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✏️</button>
          <button onClick={() => onDelete?.(budget._id)} className="p-1.5 text-xs rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">🗑️</button>
        </div>
      </div>

      <div className="mb-2">
        <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              isOver ? 'bg-red-500' : pct > 80 ? 'bg-orange-500' : 'bg-primary-500'
            }`}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">Spent: <strong className="text-gray-900 dark:text-gray-100">{formatCurrency(budget.spent)}</strong></span>
        <span className="text-gray-500">Limit: <strong className="text-gray-900 dark:text-gray-100">{formatCurrency(budget.limit)}</strong></span>
      </div>

      <div className="mt-2">
        <span className={`text-xs font-medium ${isOver ? 'text-red-500' : 'text-gray-400'}`}>
          {isOver ? `⚠️ Exceeded by ${formatCurrency(budget.spent - budget.limit)}` : `${pct.toFixed(0)}% used`}
        </span>
      </div>
    </motion.div>
  );
}
