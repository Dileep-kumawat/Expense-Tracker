import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../api';
import toast from 'react-hot-toast';

// Load persisted auth state from localStorage
const loadAuthState = () => {
  try {
    const serialized = localStorage.getItem('auth');
    return serialized ? JSON.parse(serialized) : { user: null, accessToken: null, refreshToken: null };
  } catch {
    return { user: null, accessToken: null, refreshToken: null };
  }
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────
export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.register(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.login(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try { await authApi.logout(); } catch { /* ignore network errors on logout */ }
  dispatch(logout());
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const res = await authApi.getMe();
    return res.data.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch user');
  }
});

// ─── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    ...loadAuthState(),
    isLoading: false,
    error: null,
    isInitialized: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
      localStorage.removeItem('auth');
    },
    setCredentials: (state, action) => {
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) state.refreshToken = action.payload.refreshToken;
      // Persist updated tokens
      const persisted = JSON.parse(localStorage.getItem('auth') || '{}');
      localStorage.setItem('auth', JSON.stringify({ ...persisted, ...action.payload }));
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    const handleAuth = (state, action) => {
      state.isLoading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.tokens.accessToken;
      state.refreshToken = action.payload.tokens.refreshToken;
      state.error = null;
      localStorage.setItem('auth', JSON.stringify({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }));
    };

    builder
      // Register
      .addCase(registerUser.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(registerUser.fulfilled, handleAuth)
      .addCase(registerUser.rejected, (s, a) => {
        s.isLoading = false; s.error = a.payload;
        toast.error(a.payload);
      })
      // Login
      .addCase(loginUser.pending, (s) => { s.isLoading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        handleAuth(state, action);
        toast.success(`Welcome back, ${action.payload.user.name}!`);
      })
      .addCase(loginUser.rejected, (s, a) => {
        s.isLoading = false; s.error = a.payload;
        toast.error(a.payload);
      })
      // Fetch me
      .addCase(fetchCurrentUser.fulfilled, (s, a) => {
        s.user = a.payload; s.isInitialized = true;
        const persisted = JSON.parse(localStorage.getItem('auth') || '{}');
        localStorage.setItem('auth', JSON.stringify({ ...persisted, user: a.payload }));
      })
      .addCase(fetchCurrentUser.rejected, (s) => {
        s.isInitialized = true;
      });
  },
});

export const { logout, setCredentials, clearError } = authSlice.actions;

// Selectors
export const selectCurrentUser = (s) => s.auth.user;
export const selectIsAuthenticated = (s) => !!s.auth.accessToken;
export const selectAuthLoading = (s) => s.auth.isLoading;
export const selectAuthError = (s) => s.auth.error;

export default authSlice.reducer;
