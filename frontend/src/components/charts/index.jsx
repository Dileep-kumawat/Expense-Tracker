import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import { MONTH_NAMES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../ui/index.jsx';

// ─── Shared Tooltip ───────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label, currency = 'USD', prefix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-3 text-sm">
      {label && <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-600 dark:text-gray-400 capitalize">{entry.name}:</span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {prefix}{formatCurrency(entry.value, currency)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── Expense Pie Chart ────────────────────────────────────────────────────────
export function ExpensePieChart({ data = [], currency = 'USD' }) {
  if (!data.length) {
    return <EmptyState icon="🥧" title="No expense data" description="Add some expenses to see the breakdown." />;
  }

  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={110}
          paddingAngle={3}
          dataKey="total"
          nameKey="name"
          label={({ name, percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell key={entry.categoryId || index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip currency={currency} />} />
        <Legend
          formatter={(value) => (
            <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ─── Monthly Bar Chart ────────────────────────────────────────────────────────
export function MonthlyBarChart({ data = [], currency = 'USD' }) {
  if (!data.length) {
    return <EmptyState icon="📊" title="No trend data" description="Transactions will appear here after a few months." />;
  }

  const formatted = data.map((d) => ({
    ...d,
    label: `${MONTH_NAMES[(d.month || 1) - 1]} ${String(d.year).slice(2)}`,
    income: d.income || 0,
    expense: d.expense || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={formatted} margin={{ top: 5, right: 5, left: 0, bottom: 5 }} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `${formatCurrency(v, currency).split('.')[0]}`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={70} />
        <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
        <Legend formatter={(v) => <span className="text-xs capitalize">{v}</span>} />
        <Bar dataKey="income" name="income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
        <Bar dataKey="expense" name="expense" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Trend Area Chart ─────────────────────────────────────────────────────────
export function TrendAreaChart({ data = [], currency = 'USD' }) {
  if (!data.length) {
    return <EmptyState icon="📈" title="No data yet" description="Your spending trends will appear here." />;
  }

  const formatted = data.map((d) => ({
    ...d,
    label: `${MONTH_NAMES[(d.month || 1) - 1]} ${String(d.year).slice(2)}`,
    expense: d.expense || 0,
    income: d.income || 0,
    net: (d.income || 0) - (d.expense || 0),
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={formatted} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(v) => `${formatCurrency(v, currency).split('.')[0]}`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={70} />
        <Tooltip content={<ChartTooltip currency={currency} />} />
        <Legend formatter={(v) => <span className="text-xs capitalize">{v}</span>} />
        <Area type="monotone" dataKey="income" name="income" stroke="#22c55e" strokeWidth={2} fill="url(#incomeGrad)" dot={false} />
        <Area type="monotone" dataKey="expense" name="expense" stroke="#6366f1" strokeWidth={2} fill="url(#expenseGrad)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
