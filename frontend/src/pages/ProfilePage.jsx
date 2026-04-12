import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { selectCurrentUser } from '../store/slices/authSlice';
import { fetchCurrentUser, logoutUser } from '../store/slices/authSlice';
import { userApi } from '../api';
import { CURRENCIES } from '../utils/constants';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

function ProfileSection({ title, children }) {
  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-5 pb-3 border-b border-gray-100 dark:border-gray-700">
        {title}
      </h3>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } = useForm({
    defaultValues: { name: user?.name, currency: user?.currency, monthlyBudget: user?.monthlyBudget || 0 },
  });

  const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { errors: pwErrors } } = useForm();

  const onUpdateProfile = async (data) => {
    setProfileLoading(true);
    try {
      await userApi.updateProfile(data);
      await dispatch(fetchCurrentUser());
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setProfileLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setPwLoading(true);
    try {
      await userApi.changePassword(data);
      toast.success('Password changed!');
      resetPw();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await userApi.deleteAccount();
      dispatch(logoutUser());
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* User Avatar */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
          <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Member since {formatDate(user.createdAt)}</p>
        </div>
      </div>

      {/* Profile Settings */}
      <ProfileSection title="Profile Settings">
        <form onSubmit={handleProfile(onUpdateProfile)} className="space-y-4" noValidate>
          <div>
            <label className="label">Full Name</label>
            <input className={`input-field ${profileErrors.name ? 'border-red-400' : ''}`}
              {...regProfile('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })} />
            {profileErrors.name && <p className="text-xs text-red-500 mt-1">{profileErrors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input-field opacity-60 cursor-not-allowed" value={user.email} disabled />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <div>
            <label className="label">Currency</label>
            <select className="input-field" {...regProfile('currency')}>
              {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Monthly Budget Limit</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{user.currency}</span>
              <input type="number" min="0" step="1" placeholder="0 = no limit"
                className="input-field pl-12"
                {...regProfile('monthlyBudget', { min: { value: 0, message: 'Must be ≥ 0' } })} />
            </div>
            <p className="text-xs text-gray-400 mt-1">Set to 0 to disable budget alerts</p>
          </div>
          <button type="submit" disabled={profileLoading} className="btn-primary w-full">
            {profileLoading ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </ProfileSection>

      {/* Change Password */}
      <ProfileSection title="Change Password">
        <form onSubmit={handlePw(onChangePassword)} className="space-y-4" noValidate>
          <div>
            <label className="label">Current Password</label>
            <input type="password" className={`input-field ${pwErrors.currentPassword ? 'border-red-400' : ''}`}
              {...regPw('currentPassword', { required: 'Required' })} />
            {pwErrors.currentPassword && <p className="text-xs text-red-500 mt-1">{pwErrors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className={`input-field ${pwErrors.newPassword ? 'border-red-400' : ''}`}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              {...regPw('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'Min 8 characters' },
                pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Need uppercase + number' },
              })} />
            {pwErrors.newPassword && <p className="text-xs text-red-500 mt-1">{pwErrors.newPassword.message}</p>}
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary w-full">
            {pwLoading ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </ProfileSection>

      {/* Danger Zone */}
      <div className="card p-6 border-red-200 dark:border-red-900/50">
        <h3 className="text-base font-semibold text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Deleting your account will permanently remove all transactions, categories, and data. This action cannot be undone.
        </p>
        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="btn-danger">
            Delete Account
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">
              ⚠️ Are you absolutely sure? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                Yes, Delete Everything
              </button>
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
