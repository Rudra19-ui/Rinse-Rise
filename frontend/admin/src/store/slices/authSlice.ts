import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authApi, type AdminUser } from '../../api/client';

interface AuthState {
  user: AdminUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: !!localStorage.getItem('admin_access_token'),
  loading: !!localStorage.getItem('admin_access_token'),
  error: null,
};

export const loginAdmin = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const tokens = await authApi.login(username, password);
      localStorage.setItem('admin_access_token', tokens.access);
      localStorage.setItem('admin_refresh_token', tokens.refresh);
      const profile = await authApi.profile();
      if (profile.role !== 'admin') {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        return rejectWithValue('Access denied. Admin account required.');
      }
      return profile;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Login failed');
    }
  }
);

export const loadAdminSession = createAsyncThunk('auth/session', async (_, { rejectWithValue }) => {
  try {
    const profile = await authApi.profile();
    if (profile.role !== 'admin') {
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
      return rejectWithValue('Not an admin');
    }
    return profile;
  } catch {
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    return rejectWithValue('Session expired');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      const refresh = localStorage.getItem('admin_refresh_token');
      if (refresh) authApi.logout(refresh).catch(() => {});
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginAdmin.fulfilled, (s, a) => {
        s.loading = false; s.user = a.payload; s.isAuthenticated = true;
      })
      .addCase(loginAdmin.rejected, (s, a) => {
        s.loading = false; s.error = a.payload as string; s.isAuthenticated = false;
      })
      .addCase(loadAdminSession.pending, (s) => { s.loading = true; })
      .addCase(loadAdminSession.fulfilled, (s, a) => {
        s.loading = false; s.user = a.payload; s.isAuthenticated = true;
      })
      .addCase(loadAdminSession.rejected, (s) => {
        s.loading = false; s.isAuthenticated = false; s.user = null;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
