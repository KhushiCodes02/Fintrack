import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiRefreshCw, FiZap, FiBarChart2 } from 'react-icons/fi';
import { aiAPI } from '../services/api';
import AIInsightCard from '../components/ai/AIInsightCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function AIInsights() {
  const [insights, setInsights] = useState([]);
  const [healthScore, setHealthScore] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [insightsRes, healthRes, predRes] = await Promise.all([
          aiAPI.getInsights(),
          aiAPI.getHealthScore(),
          aiAPI.predict(),
        ]);
        setInsights(insightsRes);
        setHealthScore(healthRes);
        setPrediction(predRes);
      } catch (err) {
        console.error('AI fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const generateNew = async () => {
    setGenerating(true);
    try {
      const result = await aiAPI.generateInsights();
      setInsights(prev => [...result.insights, ...prev]);
      if (result.healthScore) setHealthScore(result.healthScore);
    } catch (err) {
      console.error('Generate error:', err);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" message="Analyzing your finances..." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">AI Insights</h1>
          <p className="text-gray-500 text-sm">Smart analysis of your spending habits</p>
        </div>
        <button onClick={generateNew} disabled={generating} className="btn-primary">
          <FiRefreshCw className={generating ? 'animate-spin' : ''} size={16} />
          {generating ? 'Analyzing...' : 'Generate New Insights'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
          <div className="text-3xl mb-2">🧠</div>
          <p className="text-sm text-gray-500">Financial Health</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{healthScore?.score || 0}</p>
          <p className="text-xs text-gray-400">/100</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card text-center">
          <div className="text-3xl mb-2">📊</div>
          <p className="text-sm text-gray-500">Income</p>
          <p className="text-3xl font-bold text-accent-600">${(healthScore?.income || 0).toFixed(0)}</p>
          <p className="text-xs text-gray-400">This month</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card text-center">
          <div className="text-3xl mb-2">🔮</div>
          <p className="text-sm text-gray-500">Predicted Expenses</p>
          <p className="text-3xl font-bold text-primary-600">${(prediction?.predictedAmount || 0).toFixed(0)}</p>
          <p className="text-xs text-gray-400">Next month</p>
        </motion.div>
      </div>

      {insights.length === 0 ? (
        <EmptyState icon="🤖" title="No insights yet" message="Generate AI insights to get personalized financial advice." action={
          <button onClick={generateNew} disabled={generating} className="btn-primary">
            <FiZap size={16} /> Generate Insights
          </button>
        } />
      ) : (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <FiBarChart2 /> Latest Insights
          </h2>
          {insights.map((insight, i) => (
            <AIInsightCard key={insight._id || i} insight={insight} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
