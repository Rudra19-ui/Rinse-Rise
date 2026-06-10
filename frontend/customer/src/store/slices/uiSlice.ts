import { createSlice } from '@reduxjs/toolkit';

interface UiState {
  globalLoading: boolean;
  loadingMessage: string;
}

const initialState: UiState = {
  globalLoading: false,
  loadingMessage: '',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.globalLoading = action.payload.loading;
      state.loadingMessage = action.payload.message || '';
    },
  },
});

export const { setLoading } = uiSlice.actions;
export default uiSlice.reducer;
