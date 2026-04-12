import { useDispatch, useSelector } from 'react-redux';
import { deleteTransaction, setFilters, setPage, resetFilters, selectFilters } from '../../store/slices/transactionSlice';
import { selectCategories } from '../../store/slices/categorySlice';
import { openModal } from '../../store/slices/uiSlice';
import { formatCurrency, formatDate, truncate } from '../../utils/formatters';
import { PAYMENT_METHODS } from '../../utils/constants';
import { EmptyState } from '../ui/index.jsx';
import { invalidate } from '../../store/slices/dashboardSlice';

// ─── Transaction Row ──────────────────────────────────────────────────────────
function TransactionRow({ tx, currency }) {
  const dispatch = useDispatch();

  const handleDelete = async () => {
    if (!window.confirm('Delete this transaction?')) return;
    await dispatch(deleteTransaction(tx._id));
    dispatch(invalidate());
  };

  const pm = PAYMENT_METHODS.find((p) => p.value === tx.paymentMethod);

  return (
    <div className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors rounded-xl group">
      {/* Category icon */}
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ backgroundColor: `${tx.category?.color || '#6366f1'}20` }}
      >
        {tx.category?.icon || '💰'}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {tx.category?.name || 'Uncategorized'}
          </p>
          {pm && (
            <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline">
              {pm.icon} {pm.label}
            </span>
          )}
          {tx.isRecurring && (
            <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 text-xs">
              🔄 Recurring
            </span>
          )}
        </div>
        {tx.notes && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate max-w-xs">
            {truncate(tx.notes, 60)}
          </p>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatDate(tx.date)}</p>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p className={`text-base font-bold ${tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
          {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount, currency)}
        </p>
      </div>

      {/* Actions (visible on hover) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={() => dispatch(openModal({ modal: 'editTransaction', data: tx }))}
          className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 transition-colors"
          title="Edit"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-500 transition-colors"
          title="Delete"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Transaction List ─────────────────────────────────────────────────────────
export function TransactionList({ transactions, isLoading, pagination, currency = 'USD' }) {
  const dispatch = useDispatch();

  if (isLoading && !transactions.length) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
            <div className="w-11 h-11 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
            </div>
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <EmptyState
        icon="💸"
        title="No transactions found"
        description="Try adjusting filters or add your first transaction."
      />
    );
  }

  return (
    <div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
        {transactions.map((tx) => (
          <TransactionRow key={tx._id} tx={tx} currency={currency} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {pagination.currentPage} of {pagination.totalPages} · {pagination.total} total
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => dispatch(setPage(pagination.currentPage - 1))}
              disabled={!pagination.hasPrevPage}
              className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-40"
            >
              ← Prev
            </button>
            <button
              onClick={() => dispatch(setPage(pagination.currentPage + 1))}
              disabled={!pagination.hasNextPage}
              className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Transaction Filters ──────────────────────────────────────────────────────
export function TransactionFilters() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const categories = useSelector(selectCategories);

  const handleChange = (field, value) => {
    dispatch(setFilters({ [field]: value }));
  };

  const activeFilterCount = [
    filters.type, filters.category, filters.startDate,
    filters.endDate, filters.search, filters.paymentMethod,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search notes..."
          value={filters.search}
          onChange={(e) => handleChange('search', e.target.value)}
          className="input-field pl-9"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Type */}
        <select value={filters.type} onChange={(e) => handleChange('type', e.target.value)} className="input-field">
          <option value="">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        {/* Category */}
        <select value={filters.category} onChange={(e) => handleChange('category', e.target.value)} className="input-field">
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.icon} {c.name}</option>
          ))}
        </select>

        {/* Payment Method */}
        <select value={filters.paymentMethod} onChange={(e) => handleChange('paymentMethod', e.target.value)} className="input-field">
          <option value="">All Methods</option>
          {PAYMENT_METHODS.map((pm) => (
            <option key={pm.value} value={pm.value}>{pm.icon} {pm.label}</option>
          ))}
        </select>

        {/* Date range */}
        <input type="date" value={filters.startDate} onChange={(e) => handleChange('startDate', e.target.value)} className="input-field" title="From date" />
        <input type="date" value={filters.endDate} onChange={(e) => handleChange('endDate', e.target.value)} className="input-field" title="To date" />

        {/* Reset */}
        <button
          onClick={() => dispatch(resetFilters())}
          className={`btn-secondary flex items-center justify-center gap-1 text-sm ${activeFilterCount > 0 ? 'text-primary-600 dark:text-primary-400' : ''}`}
        >
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 bg-primary-600 rounded-full text-white text-xs flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          Reset
        </button>
      </div>
    </div>
  );
}
