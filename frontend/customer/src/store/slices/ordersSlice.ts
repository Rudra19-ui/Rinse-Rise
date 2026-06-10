import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ordersApi, Order, TrackingData } from '../../api/client';

interface OrdersState {
  list: Order[];
  current: Record<string, unknown> | null;
  tracking: TrackingData | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  list: [],
  current: null,
  tracking: null,
  loading: false,
  error: null,
};

export const fetchOrders = createAsyncThunk('orders/fetchAll', async () => {
  const res = await ordersApi.list() as { results?: Order[] } | Order[];
  return Array.isArray(res) ? res : res.results || [];
});

export const fetchOrder = createAsyncThunk('orders/fetchOne', async (orderNumber: string) => {
  return ordersApi.get(orderNumber);
});

export const fetchTracking = createAsyncThunk('orders/fetchTracking', async (orderNumber: string) => {
  return ordersApi.tracking(orderNumber) as Promise<TrackingData>;
});

export const createOrder = createAsyncThunk('orders/create', async (data: Record<string, unknown>) => {
  return ordersApi.create(data);
});

export const cancelOrder = createAsyncThunk('orders/cancel', async ({ orderNumber, reason }: { orderNumber: string; reason?: string }) => {
  return ordersApi.cancel(orderNumber, reason);
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrent: (state) => {
      state.current = null;
      state.tracking = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load orders';
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.current = action.payload as Record<string, unknown>;
      })
      .addCase(fetchTracking.fulfilled, (state, action) => {
        state.tracking = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        const order = action.payload as Order;
        state.list.unshift(order);
      });
  },
});

export const { clearCurrent } = ordersSlice.actions;
export default ordersSlice.reducer;
