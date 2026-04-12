/**
 * Default categories seeded for every new user.
 * Categories include expenses, income, and dual-purpose categories.
 */
const DEFAULT_CATEGORIES = [
  // Expense categories
  { name: 'Food & Dining', type: 'expense', color: '#f97316', icon: '🍽️', isDefault: true },
  { name: 'Transportation', type: 'expense', color: '#3b82f6', icon: '🚗', isDefault: true },
  { name: 'Housing & Rent', type: 'expense', color: '#8b5cf6', icon: '🏠', isDefault: true },
  { name: 'Utilities', type: 'expense', color: '#ec4899', icon: '⚡', isDefault: true },
  { name: 'Healthcare', type: 'expense', color: '#ef4444', icon: '🏥', isDefault: true },
  { name: 'Entertainment', type: 'expense', color: '#eab308', icon: '🎬', isDefault: true },
  { name: 'Shopping', type: 'expense', color: '#14b8a6', icon: '🛍️', isDefault: true },
  { name: 'Education', type: 'expense', color: '#6366f1', icon: '📚', isDefault: true },
  { name: 'Travel', type: 'expense', color: '#06b6d4', icon: '✈️', isDefault: true },
  { name: 'Personal Care', type: 'expense', color: '#f43f5e', icon: '💄', isDefault: true },
  // Income categories
  { name: 'Salary', type: 'income', color: '#22c55e', icon: '💼', isDefault: true },
  { name: 'Freelance', type: 'income', color: '#84cc16', icon: '💻', isDefault: true },
  { name: 'Investments', type: 'income', color: '#10b981', icon: '📈', isDefault: true },
  { name: 'Business', type: 'income', color: '#059669', icon: '🏢', isDefault: true },
  { name: 'Gifts Received', type: 'income', color: '#a3e635', icon: '🎁', isDefault: true },
  // Both
  { name: 'Other', type: 'both', color: '#94a3b8', icon: '📦', isDefault: true },
];

module.exports = { DEFAULT_CATEGORIES };
