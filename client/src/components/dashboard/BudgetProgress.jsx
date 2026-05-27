import { motion } from 'framer-motion';
import { CATEGORIES } from '../../utils/constants';

export default function BudgetProgress({ budgets = [] }) {
  if (!budgets.length) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Budget Progress</h3>
      <div className="space-y-4">
        {budgets.map((budget, i) => {
          const pct = Math.min(100, (budget.spent / budget.limit) * 100);
          const cat = CATEGORIES.find(c => c.name === budget.category);
          const isOver = pct >= 100;
          return (
            <div key={budget._id || i}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span>{cat?.icon || '📦'}</span>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{budget.category}</span>
                </div>
                <span className={`text-xs font-medium ${isOver ? 'text-red-500' : 'text-gray-500'}`}>
                  ${budget.spent.toFixed(0)} / ${budget.limit.toFixed(0)}
                </span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(pct, 100)}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={`h-full rounded-full transition-colors ${
                    isOver ? 'bg-red-500' : pct > 80 ? 'bg-orange-500' : 'bg-primary-500'
                  }`}
                />
              </div>
              <span className={`text-xs ${isOver ? 'text-red-500' : 'text-gray-400'}`}>
                {isOver ? 'Exceeded' : `${pct.toFixed(0)}% used`}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
