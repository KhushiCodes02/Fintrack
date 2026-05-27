import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import { authAPI } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });
    try {
      await authAPI.forgotPassword(email);
      setStatus({ type: 'success', message: 'Password reset link sent! Check your email.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to send reset email' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
            <FiArrowLeft size={14} /> Back to login
          </Link>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Forgot Password?</h2>
          <p className="text-sm text-gray-500 mb-6">Enter your email and we'll send you a reset link.</p>
          {status.message && (
            <div className={`text-sm p-3 rounded-xl mb-4 ${
              status.type === 'success' ? 'bg-accent-50 dark:bg-accent-900/20 text-accent-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600'
            }`}>
              {status.message}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="relative mb-4">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="input-field pl-10" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
