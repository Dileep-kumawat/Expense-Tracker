import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionApi } from '../../api';

export const fetchDashboard = createAsyncThunk(
  'dashboard/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await transactionApi.getDashboard();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load dashboard');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    balance: null,
    monthlySummary: null,
    categoryBreakdown: [],
    monthlyTrend: [],
    recentTransactions: [],
    isLoading: false,
    error: null,
    lastFetched: null,
  },
  reducers: {
    invalidate: (state) => { state.lastFetched = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(fetchDashboard.fulfilled, (s, a) => {
        s.isLoading = false;
        s.balance = a.payload.balance;
        s.monthlySummary = a.payload.monthlySummary;
        s.categoryBreakdown = a.payload.categoryBreakdown;
        s.monthlyTrend = a.payload.monthlyTrend;
        s.recentTransactions = a.payload.recentTransactions;
        s.lastFetched = Date.now();
      })
      .addCase(fetchDashboard.rejected, (s, a) => { s.isLoading = false; s.error = a.payload; });
  },
});

export const { invalidate } = dashboardSlice.actions;
export const selectDashboard = (s) => s.dashboard;
export const selectDashboardLoading = (s) => s.dashboard.isLoading;
export default dashboardSlice.reducer;
