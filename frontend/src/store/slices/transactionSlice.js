import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionApi } from '../../api';
import toast from 'react-hot-toast';

// ─── Async Thunks ─────────────────────────────────────────────────────────────
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await transactionApi.getAll(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load transactions');
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await transactionApi.create(data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create transaction');
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await transactionApi.update(id, data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await transactionApi.remove(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete transaction');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
    pagination: null,
    isLoading: false,
    isSubmitting: false,
    error: null,
    filters: {
      type: '',
      category: '',
      startDate: '',
      endDate: '',
      search: '',
      paymentMethod: '',
      page: 1,
      limit: 20,
      sortBy: 'date',
      sortOrder: 'desc',
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
    },
    setPage: (state, action) => {
      state.filters.page = action.payload;
    },
    resetFilters: (state) => {
      state.filters = { type: '', category: '', startDate: '', endDate: '',
        search: '', paymentMethod: '', page: 1, limit: 20, sortBy: 'date', sortOrder: 'desc' };
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(fetchTransactions.fulfilled, (s, a) => {
        s.isLoading = false;
        s.items = a.payload.data;
        s.pagination = a.payload.pagination;
      })
      .addCase(fetchTransactions.rejected, (s, a) => { s.isLoading = false; s.error = a.payload; })

      .addCase(createTransaction.pending, (s) => { s.isSubmitting = true; })
      .addCase(createTransaction.fulfilled, (s, a) => {
        s.isSubmitting = false;
        s.items = [a.payload, ...s.items];
        toast.success('Transaction added!');
      })
      .addCase(createTransaction.rejected, (s, a) => {
        s.isSubmitting = false; toast.error(a.payload);
      })

      .addCase(updateTransaction.pending, (s) => { s.isSubmitting = true; })
      .addCase(updateTransaction.fulfilled, (s, a) => {
        s.isSubmitting = false;
        const idx = s.items.findIndex((t) => t._id === a.payload._id);
        if (idx !== -1) s.items[idx] = a.payload;
        toast.success('Transaction updated!');
      })
      .addCase(updateTransaction.rejected, (s, a) => {
        s.isSubmitting = false; toast.error(a.payload);
      })

      .addCase(deleteTransaction.fulfilled, (s, a) => {
        s.items = s.items.filter((t) => t._id !== a.payload);
        toast.success('Transaction deleted.');
      })
      .addCase(deleteTransaction.rejected, (_, a) => { toast.error(a.payload); });
  },
});

export const { setFilters, setPage, resetFilters, clearError } = transactionSlice.actions;

export const selectTransactions = (s) => s.transactions.items;
export const selectPagination = (s) => s.transactions.pagination;
export const selectTxLoading = (s) => s.transactions.isLoading;
export const selectTxSubmitting = (s) => s.transactions.isSubmitting;
export const selectFilters = (s) => s.transactions.filters;

export default transactionSlice.reducer;
