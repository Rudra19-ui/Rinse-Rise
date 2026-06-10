import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationsApi, Notification } from '../../api/client';

interface NotificationsState {
  list: Notification[];
  unreadCount: number;
  loading: boolean;
}

const initialState: NotificationsState = {
  list: [],
  unreadCount: 0,
  loading: false,
};

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async () => {
  const res = await notificationsApi.list() as { results?: Notification[] } | Notification[];
  return Array.isArray(res) ? res : res.results || [];
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id: number) => {
  await notificationsApi.markRead(id);
  return id;
});

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.list = action.payload;
        state.unreadCount = action.payload.filter((n) => !n.is_read).length;
        state.loading = false;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const n = state.list.find((x) => x.id === action.payload);
        if (n) n.is_read = true;
        state.unreadCount = state.list.filter((x) => !x.is_read).length;
      });
  },
});

export default notificationsSlice.reducer;
