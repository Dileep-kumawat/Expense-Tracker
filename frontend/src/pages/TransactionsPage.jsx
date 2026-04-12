import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions, selectTransactions, selectPagination, selectTxLoading, selectFilters } from '../store/slices/transactionSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import { openModal, closeModal, selectActiveModal, selectModalData } from '../store/slices/uiSlice';
import { selectCurrentUser } from '../store/slices/authSlice';
import { TransactionList, TransactionFilters } from '../components/transactions/index.jsx';
import Modal from '../components/ui/Modal';
import TransactionForm from '../components/transactions/TransactionForm';
import { transactionApi } from '../api';
import toast from 'react-hot-toast';

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const transactions = useSelector(selectTransactions);
  const pagination = useSelector(selectPagination);
  const isLoading = useSelector(selectTxLoading);
  const filters = useSelector(selectFilters);
  const activeModal = useSelector(selectActiveModal);
  const modalData = useSelector(selectModalData);
  const user = useSelector(selectCurrentUser);

  const load = useCallback(() => {
    // Strip empty filter values before sending to API
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
    );
    dispatch(fetchTransactions(cleanFilters));
  }, [filters, dispatch]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, []);

  const handleExportCSV = async () => {
    try {
      toast.loading('Exporting...', { id: 'csv' });
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
      );
      const res = await transactionApi.exportCSV(cleanFilters);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Exported!', { id: 'csv' });
    } catch {
      toast.error('Export failed', { id: 'csv' });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">All Transactions</h2>
          {pagination && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {pagination.total} total records
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export CSV
          </button>
          <button
            onClick={() => dispatch(openModal({ modal: 'addTransaction' }))}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Filter & Search</h3>
        <TransactionFilters />
      </div>

      {/* List */}
      <div className="card p-2">
        <TransactionList
          transactions={transactions}
          isLoading={isLoading}
          pagination={pagination}
          currency={user?.currency || 'USD'}
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={activeModal === 'addTransaction' || activeModal === 'editTransaction'}
        onClose={() => dispatch(closeModal())}
        title={activeModal === 'editTransaction' ? 'Edit Transaction' : 'New Transaction'}
      >
        <TransactionForm
          editData={activeModal === 'editTransaction' ? modalData : null}
          onSuccess={() => { dispatch(closeModal()); load(); }}
        />
      </Modal>
    </div>
  );
}
