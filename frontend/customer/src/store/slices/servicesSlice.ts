import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { servicesApi, Service } from '../../api/client';

interface ServicesState {
  services: Service[];
  categories: Array<{ id: number; name: string; slug: string }>;
  loading: boolean;
}

const initialState: ServicesState = {
  services: [],
  categories: [],
  loading: false,
};

export const fetchServices = createAsyncThunk('services/fetchAll', async () => {
  const res = await servicesApi.list() as { results?: Service[] } | Service[];
  return Array.isArray(res) ? res : res.results || [];
});

export const fetchCategories = createAsyncThunk('services/fetchCategories', async () => {
  const res = await servicesApi.categories() as { results?: Array<{ id: number; name: string; slug: string }> } | Array<{ id: number; name: string; slug: string }>;
  return Array.isArray(res) ? res : res.results || [];
});

const servicesSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.services = action.payload;
        state.loading = false;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export default servicesSlice.reducer;
