import { motion } from 'framer-motion';

const severityStyles = {
  success: 'border-l-accent-500 bg-accent-50 dark:bg-accent-900/10',
  warning: 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/10',
  danger: 'border-l-red-500 bg-red-50 dark:bg-red-900/10',
  info: 'border-l-primary-500 bg-primary-50 dark:bg-primary-900/10',
};

const severityIcons = {
  success: '✅',
  warning: '⚠️',
  danger: '🚨',
  info: '💡',
};

export default function AIInsightCard({ insight, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`pl-4 border-l-4 rounded-r-xl p-4 ${severityStyles[insight.severity] || severityStyles.info}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl mt-0.5">{severityIcons[insight.severity] || '💡'}</span>
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{insight.title}</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{insight.message}</p>
          <p className="text-xs text-gray-400 mt-2">{new Date(insight.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
    </motion.div>
  );
}
