import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  fetchCategories, createCategory, updateCategory, deleteCategory,
  selectCategories, selectCategoriesLoading,
} from '../store/slices/categorySlice';
import { EmptyState, LoadingSpinner } from '../components/ui/index.jsx';
import Modal from '../components/ui/Modal';
import { CHART_COLORS } from '../utils/constants';

const ICONS = ['🍽️','🚗','🏠','⚡','🏥','🎬','🛍️','📚','✈️','💄','💼','💻','📈','🏢','🎁','📦','🎮','🏋️','🐾','🌱'];

function CategoryForm({ editData, onSuccess }) {
  const dispatch = useDispatch();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: editData || { name: '', type: 'expense', color: '#6366f1', icon: '💰' },
  });

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  const onSubmit = async (data) => {
    let result;
    if (editData) {
      result = await dispatch(updateCategory({ id: editData._id, data }));
    } else {
      result = await dispatch(createCategory(data));
    }
    if (!result.error) onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <label className="label">Name</label>
        <input className={`input-field ${errors.name ? 'border-red-400' : ''}`}
          placeholder="Category name"
          {...register('name', { required: 'Name is required', maxLength: { value: 30, message: 'Max 30 chars' } })} />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="label">Type</label>
        <div className="grid grid-cols-3 gap-2">
          {['expense', 'income', 'both'].map((t) => (
            <label key={t} className={`flex items-center justify-center p-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium
              ${watch('type') === t ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-gray-600'}`}>
              <input type="radio" value={t} {...register('type')} className="sr-only" />
              <span className="capitalize">{t}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Icon</label>
        <div className="grid grid-cols-10 gap-1.5">
          {ICONS.map((icon) => (
            <button key={icon} type="button" onClick={() => setValue('icon', icon)}
              className={`p-2 text-xl rounded-lg transition-all ${selectedIcon === icon ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              {icon}
            </button>
          ))}
        </div>
        <input type="hidden" {...register('icon')} />
      </div>

      <div>
        <label className="label">Color</label>
        <div className="flex items-center gap-3 flex-wrap">
          {CHART_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => setValue('color', c)}
              className={`w-8 h-8 rounded-full transition-transform ${selectedColor === c ? 'scale-125 ring-2 ring-offset-2 ring-gray-400' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }} />
          ))}
          <input type="color" value={selectedColor} onChange={(e) => setValue('color', e.target.value)}
            className="w-8 h-8 rounded-full cursor-pointer border-0 p-0 bg-transparent" title="Custom color" />
        </div>
        <input type="hidden" {...register('color')} />
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
        {isSubmitting ? 'Saving…' : editData ? 'Update Category' : 'Create Category'}
      </button>
    </form>
  );
}

function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <div className="card p-4 flex items-center gap-4 group">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{ backgroundColor: `${category.color}20` }}>
        {category.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-gray-900 dark:text-white text-sm">{category.name}</p>
          <span className={`badge text-xs ${
            category.type === 'income' ? 'badge-green' :
            category.type === 'both' ? 'badge-blue' : 'badge-red'
          }`}>{category.type}</span>
          {category.isDefault && (
            <span className="badge bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs">Default</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
          <span className="text-xs text-gray-400 font-mono">{category.color}</span>
        </div>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(category)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        {!category.isDefault && (
          <button onClick={() => onDelete(category._id)}
            className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-500 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const isLoading = useSelector(selectCategoriesLoading);
  const [modal, setModal] = useState(null); // 'add' | 'edit'
  const [editData, setEditData] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => { dispatch(fetchCategories()); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete category? This will fail if transactions are linked.')) return;
    dispatch(deleteCategory(id));
  };

  const handleEdit = (cat) => { setEditData(cat); setModal('edit'); };

  const filtered = filterType === 'all' ? categories : categories.filter((c) => c.type === filterType || c.type === 'both');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Categories</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{categories.length} categories total</p>
        </div>
        <button onClick={() => { setEditData(null); setModal('add'); }} className="btn-primary text-sm">
          + New Category
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {['all', 'expense', 'income', 'both'].map((t) => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize
              ${filterType === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'}`}>
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner className="py-16" />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🏷️" title="No categories" description="Create your first custom category." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((cat) => (
            <CategoryCard key={cat._id} category={cat} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'edit' ? 'Edit Category' : 'New Category'} size="sm">
        <CategoryForm editData={editData} onSuccess={() => setModal(null)} />
      </Modal>
    </div>
  );
}
