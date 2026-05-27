import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiDollarSign, FiTrendingUp, FiTrendingDown, FiSave } from 'react-icons/fi';
import StatsCard from '../components/dashboard/StatsCard';
import { PieChartCard, BarChartCard } from '../components/dashboard/SpendingChart';
import BudgetProgress from '../components/dashboard/BudgetProgress';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { transactionAPI } from '../services/api';
import { budgetAPI } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import { MONTHS } from '../utils/constants';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, monthlyRes, budgetRes] = await Promise.all([
          transactionAPI.getSummary(),
          transactionAPI.getMonthly(),
          budgetAPI.getAll(),
        ]);
        setSummary(summaryRes);
        setMonthlyData(monthlyRes);
        setBudgets(budgetRes);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner size="lg" message="Loading dashboard..." />;

  const barData = MONTHS.map((name, i) => {
    const m = i + 1;
    const income = monthlyData.filter(d => d._id.month === m && d._id.type === 'income').reduce((s, d) => s + d.total, 0);
    const expense = monthlyData.filter(d => d._id.month === m && d._id.type === 'expense').reduce((s, d) => s + d.total, 0);
    return { month: name.slice(0, 3), income, expense };
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-500 text-sm">Your financial overview for this month</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Income" value={formatCurrency(summary?.income || 0)} icon={<FiTrendingUp />} color="green" />
        <StatsCard title="Total Expenses" value={formatCurrency(summary?.expenses || 0)} icon={<FiTrendingDown />} color="red" />
        <StatsCard title="Total Savings" value={formatCurrency(summary?.savings || 0)} icon={<FiSave />} color="primary" />
        <StatsCard title="Transactions" value={summary?.recentTransactions?.length || 0} icon={<FiDollarSign />} color="purple" subtitle="This month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {summary?.categoryBreakdown?.length > 0 && (
          <PieChartCard data={summary.categoryBreakdown} title="Spending by Category" />
        )}
        <BarChartCard data={barData} title="Monthly Income vs Expenses" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BudgetProgress budgets={budgets} />
        <RecentTransactions transactions={summary?.recentTransactions || []} />
      </div>
    </motion.div>
  );
}
