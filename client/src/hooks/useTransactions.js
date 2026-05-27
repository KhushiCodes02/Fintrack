import { useState, useCallback } from 'react';
import { transactionAPI } from '../services/api';

export const useTransactions = (initialParams = {}) => {
  const [data, setData] = useState({ transactions: [], total: 0, page: 1, pages: 1 });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await transactionAPI.getAll(params);
      setData({ transactions: res.transactions || [], total: res.total || 0, page: res.page || 1, pages: res.pages || 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await transactionAPI.getSummary();
      setSummary(data);
      return data;
    } catch (err) {
      return null;
    }
  }, []);

  const create = useCallback(async (transactionData) => {
    return await transactionAPI.create(transactionData);
  }, []);

  const update = useCallback(async (id, transactionData) => {
    return await transactionAPI.update(id, transactionData);
  }, []);

  const remove = useCallback(async (id) => {
    await transactionAPI.delete(id);
  }, []);

  return { ...data, summary, loading, error, fetchTransactions, fetchSummary, create, update, remove };
};
