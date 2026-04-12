import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { createTransaction, updateTransaction } from '../../store/slices/transactionSlice';
import { selectCategories } from '../../store/slices/categorySlice';
import { selectTxSubmitting } from '../../store/slices/transactionSlice';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { PAYMENT_METHODS, RECURRENCE_OPTIONS } from '../../utils/constants';
import { invalidate } from '../../store/slices/dashboardSlice';
import { format } from 'date-fns';

export default function TransactionForm({ editData, onSuccess }) {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const isSubmitting = useSelector(selectTxSubmitting);
  const user = useSelector(selectCurrentUser);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: editData
      ? {
          type: editData.type,
          amount: editData.amount,
          category: editData.category?._id || editData.category,
          date: format(new Date(editData.date), 'yyyy-MM-dd'),
          notes: editData.notes || '',
          paymentMethod: editData.paymentMethod || 'card',
          isRecurring: editData.isRecurring || false,
          recurringInterval: editData.recurringInterval || 'none',
        }
      : {
          type: 'expense',
          amount: '',
          category: '',
          date: format(new Date(), 'yyyy-MM-dd'),
          notes: '',
          paymentMethod: 'card',
          isRecurring: false,
          recurringInterval: 'none',
        },
  });

  const watchType = watch('type');
  const watchIsRecurring = watch('isRecurring');

  const filteredCategories = categories.filter(
    (c) => c.type === watchType || c.type === 'both'
  );

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      amount: parseFloat(data.amount),
    };
    let result;
    if (editData) {
      result = await dispatch(updateTransaction({ id: editData._id, data: payload }));
    } else {
      result = await dispatch(createTransaction(payload));
    }

    if (!result.error) {
      dispatch(invalidate()); // Refresh dashboard
      reset();
      onSuccess?.();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Type Toggle */}
      <div>
        <label className="label">Transaction Type</label>
        <div className="grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <label key={t} className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all
              ${watchType === t
                ? t === 'expense'
                  ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                  : 'border-green-400 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
              }`}
            >
              <input type="radio" value={t} {...register('type')} className="sr-only" />
              <span className="text-lg">{t === 'expense' ? '📤' : '📥'}</span>
              <span className="text-sm font-semibold capitalize">{t}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amount + Date */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Amount ({user?.currency || 'USD'})</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            className={`input-field ${errors.amount ? 'border-red-400 focus:ring-red-400' : ''}`}
            {...register('amount', {
              required: 'Amount is required',
              min: { value: 0.01, message: 'Must be greater than 0' },
            })}
          />
          {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount.message}</p>}
        </div>
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            className={`input-field ${errors.date ? 'border-red-400' : ''}`}
            {...register('date', { required: 'Date is required' })}
          />
          {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="label">Category</label>
        <select
          className={`input-field ${errors.category ? 'border-red-400' : ''}`}
          {...register('category', { required: 'Category is required' })}
        >
          <option value="">Select a category</option>
          {filteredCategories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
      </div>

      {/* Payment Method */}
      <div>
        <label className="label">Payment Method</label>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map((pm) => (
            <label key={pm.value} className={`flex flex-col items-center gap-1 p-2 rounded-xl border cursor-pointer transition-all text-center
              ${watch('paymentMethod') === pm.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
              }`}
            >
              <input type="radio" value={pm.value} {...register('paymentMethod')} className="sr-only" />
              <span className="text-xl">{pm.icon}</span>
              <span className="text-xs text-gray-600 dark:text-gray-400">{pm.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <textarea
          rows={2}
          placeholder="Add a note..."
          className="input-field resize-none"
          {...register('notes', { maxLength: { value: 300, message: 'Max 300 characters' } })}
        />
        {errors.notes && <p className="text-xs text-red-500 mt-1">{errors.notes.message}</p>}
      </div>

      {/* Recurring */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-600 p-4 space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input type="checkbox" {...register('isRecurring')} className="sr-only peer" />
            <div className="w-10 h-6 bg-gray-200 peer-checked:bg-primary-600 rounded-full transition-colors" />
            <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow" />
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Recurring Transaction</span>
        </label>
        {watchIsRecurring && (
          <div>
            <label className="label">Repeat Every</label>
            <select className="input-field" {...register('recurringInterval')}>
              {RECURRENCE_OPTIONS.slice(1).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Saving...
          </>
        ) : (
          editData ? '✓ Update Transaction' : '+ Add Transaction'
        )}
      </button>
    </form>
  );
}
