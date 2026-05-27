import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText, FiBarChart2 } from 'react-icons/fi';
import { reportAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency, downloadFile } from '../utils/helpers';
import { MONTHS } from '../utils/constants';

export default function Reports() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const result = await reportAPI.getMonthly({ month, year });
        setReport(result);
      } catch {
        setReport(null);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [month, year]);

  const handleExport = async (format) => {
    setExporting(true);
    try {
      if (format === 'csv') {
        const { data } = await reportAPI.exportCSV({ startDate: new Date(year, month - 1, 1).toISOString(), endDate: new Date(year, month, 0).toISOString() });
        downloadFile(data, `fintrack-${month}-${year}.csv`);
      } else {
        const { data } = await reportAPI.exportPDF({ month, year });
        downloadFile(data, `fintrack-${month}-${year}.pdf`);
      }
    } catch (err) {
      alert('Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reports</h1>
          <p className="text-gray-500 text-sm">Monthly financial summaries</p>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Month</label>
            <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className="select-field">
              {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Year</label>
            <input type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} className="input-field w-24" min={2020} max={2030} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleExport('pdf')} disabled={exporting || !report} className="btn-secondary">
              <FiFileText size={16} /> Export PDF
            </button>
            <button onClick={() => handleExport('csv')} disabled={exporting || !report} className="btn-secondary">
              <FiDownload size={16} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : report ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
            <p className="text-sm text-gray-500">Total Income</p>
            <p className="text-2xl font-bold text-accent-600 mt-1">{formatCurrency(report.totalIncome)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
            <p className="text-sm text-gray-500">Total Expenses</p>
            <p className="text-2xl font-bold text-red-500 mt-1">{formatCurrency(report.totalExpenses)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card">
            <p className="text-sm text-gray-500">Savings</p>
            <p className={`text-2xl font-bold mt-1 ${report.savings >= 0 ? 'text-accent-600' : 'text-red-500'}`}>{formatCurrency(report.savings)}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card md:col-span-2">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Category Breakdown</h3>
            <div className="space-y-3">
              {Object.entries(report.categorySummary || {}).map(([cat, amount]) => (
                <div key={cat} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{cat}</span>
                  <span className="text-sm font-medium">{formatCurrency(amount)}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Summary</h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-500">Transactions: <strong className="text-gray-900 dark:text-gray-100">{report.transactionCount}</strong></p>
              <p className="text-gray-500">Categories used: <strong className="text-gray-900 dark:text-gray-100">{Object.keys(report.categorySummary || {}).length}</strong></p>
              <p className="text-gray-500">Report for: <strong className="text-gray-900 dark:text-gray-100">{MONTHS[report.month - 1]} {report.year}</strong></p>
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <FiBarChart2 className="mx-auto text-3xl text-gray-300 mb-3" />
          <p className="text-gray-500">No data for this period</p>
        </div>
      )}
    </motion.div>
  );
}
