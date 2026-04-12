import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard, selectDashboard, selectDashboardLoading } from '../store/slices/dashboardSlice';
import { openModal, selectActiveModal, selectModalData, closeModal } from '../store/slices/uiSlice';
import { selectCurrentUser } from '../store/slices/authSlice';
import { formatCurrency, formatDate } from '../utils/formatters';
import { StatCard, LoadingSpinner } from '../components/ui/index.jsx';
import { ExpensePieChart, MonthlyBarChart, TrendAreaChart } from '../components/charts/index.jsx';
import Modal from '../components/ui/Modal';
import TransactionForm from '../components/transactions/TransactionForm';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const dashboard = useSelector(selectDashboard);
  const isLoading = useSelector(selectDashboardLoading);
  const user = useSelector(selectCurrentUser);
  const activeModal = useSelector(selectActiveModal);
  const modalData = useSelector(selectModalData);
  const currency = user?.currency || 'USD';

  useEffect(() => {
    // Refresh if stale (older than 60 seconds)
    const isStale = !dashboard.lastFetched || Date.now() - dashboard.lastFetched > 60_000;
    if (isStale) dispatch(fetchDashboard());
  }, [dashboard.lastFetched]);

  if (isLoading && !dashboard.balance) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { balance, monthlySummary, categoryBreakdown, monthlyTrend, recentTransactions } = dashboard;
  const now = new Date();
  const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Budget alert calculation
  const budgetUsed = monthlySummary?.expense || 0;
  const budget = user?.monthlyBudget || 0;
  const budgetPercent = budget > 0 ? Math.min((budgetUsed / budget) * 100, 100) : 0;
  const overBudget = budget > 0 && budgetUsed > budget;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Budget alert */}
      {budget > 0 && (
        <div className={`rounded-2xl p-4 flex items-center gap-4 ${
          overBudget
            ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
            : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
        }`}>
          <span className="text-2xl">{overBudget ? '🚨' : '⚠️'}</span>
          <div className="flex-1">
            <p className={`text-sm font-semibold ${overBudget ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {overBudget
                ? `Over budget by ${formatCurrency(budgetUsed - budget, currency)}`
                : `${formatCurrency(budgetUsed, currency)} of ${formatCurrency(budget, currency)} monthly budget used`}
            </p>
            <div className="mt-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${overBudget ? 'bg-red-500' : 'bg-amber-500'}`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </div>
          <span className={`text-sm font-bold ${overBudget ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`}>
            {budgetPercent.toFixed(0)}%
          </span>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Balance"
          value={formatCurrency(balance?.balance || 0, currency)}
          sub="All time net balance"
          icon="💰"
          color={balance?.balance >= 0 ? 'green' : 'red'}
        />
        <StatCard
          label={`Income · ${monthName}`}
          value={formatCurrency(monthlySummary?.income || 0, currency)}
          sub={`${monthlySummary?.incomeCount || 0} transactions`}
          icon="📥"
          color="green"
        />
        <StatCard
          label={`Expenses · ${monthName}`}
          value={formatCurrency(monthlySummary?.expense || 0, currency)}
          sub={`${monthlySummary?.expenseCount || 0} transactions`}
          icon="📤"
          color="red"
        />
        <StatCard
          label={`Net · ${monthName}`}
          value={formatCurrency(monthlySummary?.balance || 0, currency)}
          sub="Income minus expenses"
          icon="📊"
          color={monthlySummary?.balance >= 0 ? 'indigo' : 'red'}
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            Expense Breakdown
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">This month by category</p>
          <ExpensePieChart data={categoryBreakdown} currency={currency} />
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            Income vs Expenses
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Monthly comparison</p>
          <MonthlyBarChart data={monthlyTrend} currency={currency} />
        </div>
      </div>

      {/* Charts row 2 + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            12-Month Trend
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Income and expense over time</p>
          <TrendAreaChart data={monthlyTrend} currency={currency} />
        </div>

        {/* Recent Transactions */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Latest 5 transactions</p>
            </div>
            <button
              onClick={() => dispatch(openModal({ modal: 'addTransaction' }))}
              className="btn-primary text-xs px-3 py-1.5"
            >
              + Add
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto">
            {recentTransactions?.length ? (
              recentTransactions.map((tx) => (
                <div key={tx._id} className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                    style={{ backgroundColor: `${tx.category?.color || '#6366f1'}20` }}
                  >
                    {tx.category?.icon || '💰'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {tx.category?.name || 'Other'}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(tx.date, 'MMM d')}</p>
                  </div>
                  <p className={`text-sm font-semibold flex-shrink-0 ${
                    tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'
                  }`}>
                    {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount, currency)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No transactions yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={activeModal === 'addTransaction' || activeModal === 'editTransaction'}
        onClose={() => dispatch(closeModal())}
        title={activeModal === 'editTransaction' ? 'Edit Transaction' : 'New Transaction'}
      >
        <TransactionForm
          editData={activeModal === 'editTransaction' ? modalData : null}
          onSuccess={() => {
            dispatch(closeModal());
            dispatch(fetchDashboard());
          }}
        />
      </Modal>
    </div>
  );
}
