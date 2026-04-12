import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { categoryApi } from '../../api';
import toast from 'react-hot-toast';

export const fetchCategories = createAsyncThunk(
  'categories/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await categoryApi.getAll(params);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load categories');
    }
  }
);

export const createCategory = createAsyncThunk(
  'categories/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await categoryApi.create(data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create category');
    }
  }
);

export const updateCategory = createAsyncThunk(
  'categories/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await categoryApi.update(id, data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update category');
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'categories/delete',
  async (id, { rejectWithValue }) => {
    try {
      await categoryApi.remove(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete category');
    }
  }
);

const categorySlice = createSlice({
  name: 'categories',
  initialState: { items: [], isLoading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (s) => { s.isLoading = true; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.isLoading = false; s.items = a.payload; })
      .addCase(fetchCategories.rejected, (s, a) => { s.isLoading = false; s.error = a.payload; })
      .addCase(createCategory.fulfilled, (s, a) => {
        s.items.push(a.payload); toast.success('Category created!');
      })
      .addCase(createCategory.rejected, (_, a) => toast.error(a.payload))
      .addCase(updateCategory.fulfilled, (s, a) => {
        const idx = s.items.findIndex((c) => c._id === a.payload._id);
        if (idx !== -1) s.items[idx] = a.payload;
        toast.success('Category updated!');
      })
      .addCase(updateCategory.rejected, (_, a) => toast.error(a.payload))
      .addCase(deleteCategory.fulfilled, (s, a) => {
        s.items = s.items.filter((c) => c._id !== a.payload);
        toast.success('Category deleted.');
      })
      .addCase(deleteCategory.rejected, (_, a) => toast.error(a.payload));
  },
});

export const selectCategories = (s) => s.categories.items;
export const selectCategoriesLoading = (s) => s.categories.isLoading;
export default categorySlice.reducer;
