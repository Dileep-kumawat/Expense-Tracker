import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { loginUser, selectAuthLoading, selectAuthError } from '../store/slices/authSlice';
import { CURRENCIES } from '../utils/constants';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-primary-600 rounded-2xl items-center justify-center mb-4 shadow-lg">
            <span className="text-white text-3xl font-bold">F</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{subtitle}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectAuthLoading);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => dispatch(loginUser(data));

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your FinTrack account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label className="label">Email address</label>
          <input type="email" autoComplete="email" placeholder="you@example.com"
            className={`input-field ${errors.email ? 'border-red-400' : ''}`}
            {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" autoComplete="current-password" placeholder="Your password"
            className={`input-field ${errors.password ? 'border-red-400' : ''}`}
            {...register('password', { required: 'Password is required' })} />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 mt-2">
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg> Signing in…
            </span>
          ) : 'Sign In'}
        </button>
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectAuthLoading);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { currency: 'USD' },
  });

  const onSubmit = (data) => dispatch(loginUser.pending) || dispatch(
    // We use the register thunk
    { type: 'auth/register', payload: data }
  );

  // Use registerUser thunk directly
  const { registerUser } = require('../store/slices/authSlice');
  const _onSubmit = (data) => dispatch(registerUser(data));

  return (
    <AuthShell title="Create your account" subtitle="Start tracking your finances today — free">
      <form onSubmit={handleSubmit(_onSubmit)} className="space-y-4" noValidate>
        <div>
          <label className="label">Full Name</label>
          <input placeholder="Jane Smith"
            className={`input-field ${errors.name ? 'border-red-400' : ''}`}
            {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })} />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Email address</label>
          <input type="email" autoComplete="email" placeholder="you@example.com"
            className={`input-field ${errors.email ? 'border-red-400' : ''}`}
            {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" autoComplete="new-password" placeholder="Min 8 chars, uppercase + number"
            className={`input-field ${errors.password ? 'border-red-400' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Min 8 characters' },
              pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Need 1 uppercase + 1 number' },
            })} />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label">Currency</label>
          <select className="input-field" {...register('currency')}>
            {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 mt-2">
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg> Creating account…
            </span>
          ) : 'Create Account'}
        </button>
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default LoginPage;
