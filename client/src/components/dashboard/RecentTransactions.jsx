import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import { formatCurrency, formatDate, getCategoryIcon } from '../../utils/helpers';
import { CATEGORIES } from '../../utils/constants';

export default function RecentTransactions({ transactions = [] }) {
  if (!transactions.length) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Recent Transactions</h3>
        <Link to="/transactions" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
          View All <FiArrowRight size={14} />
        </Link>
      </div>
      <div className="space-y-3">
        {transactions.map((t, i) => (
          <motion.div
            key={t._id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-gray-700/50 last:border-0"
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
            <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-accent-600' : 'text-red-500'}`}>
              {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
