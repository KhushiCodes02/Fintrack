import { motion } from 'framer-motion';

export default function LoadingSpinner({ size = 'md', message = 'Loading...' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <motion.div
        className={`${sizes[size]} border-3 border-primary-200 dark:border-primary-900 border-t-primary-600 rounded-full`}
        style={{ borderWidth: '3px' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

export const PageLoading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="lg" message="FinTrack AI" />
  </div>
);

export const Skeleton = ({ className = '', count = 1 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl ${className}`} />
    ))}
  </>
);
