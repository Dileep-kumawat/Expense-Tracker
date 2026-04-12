import { createSlice } from '@reduxjs/toolkit';

const getInitialDarkMode = () => {
  const stored = localStorage.getItem('darkMode');
  if (stored !== null) return stored === 'true';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: getInitialDarkMode(),
    sidebarOpen: true,
    mobileSidebarOpen: false,
    activeModal: null,   // 'addTransaction' | 'editTransaction' | 'addCategory' | etc.
    modalData: null,     // Data passed to the modal (e.g. transaction being edited)
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      if (state.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    setSidebar: (state, action) => { state.sidebarOpen = action.payload; },
    toggleMobileSidebar: (state) => { state.mobileSidebarOpen = !state.mobileSidebarOpen; },
    openModal: (state, action) => {
      state.activeModal = action.payload.modal;
      state.modalData = action.payload.data || null;
    },
    closeModal: (state) => { state.activeModal = null; state.modalData = null; },
  },
});

export const {
  toggleDarkMode, setSidebar, toggleMobileSidebar, openModal, closeModal,
} = uiSlice.actions;

export const selectDarkMode = (s) => s.ui.darkMode;
export const selectSidebarOpen = (s) => s.ui.sidebarOpen;
export const selectMobileSidebarOpen = (s) => s.ui.mobileSidebarOpen;
export const selectActiveModal = (s) => s.ui.activeModal;
export const selectModalData = (s) => s.ui.modalData;

export default uiSlice.reducer;
