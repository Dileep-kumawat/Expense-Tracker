import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectSidebarOpen,
  selectMobileSidebarOpen,
  toggleMobileSidebar,
} from '../../store/slices/uiSlice';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const sidebarOpen = useSelector(selectSidebarOpen);
  const mobileSidebarOpen = useSelector(selectMobileSidebarOpen);
  const dispatch = useDispatch();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => dispatch(toggleMobileSidebar())}
        />
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
