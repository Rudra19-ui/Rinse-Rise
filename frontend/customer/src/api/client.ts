const API_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(isFormData = false): HeadersInit {
    const headers: HeadersInit = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    const token = localStorage.getItem('access_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private formatError(data: Record<string, unknown>): string {
    if (typeof data.detail === 'string') return data.detail;
    if (typeof data.error === 'string') return data.error;
    if (Array.isArray(data.non_field_errors)) {
      return data.non_field_errors.join(', ');
    }
    const fieldLabels: Record<string, string> = {
      username: 'Username',
      email: 'Email',
      phone: 'Phone',
      password: 'Password',
      password_confirm: 'Confirm password',
    };
    const parts = Object.entries(data).flatMap(([field, msgs]) => {
      const list = Array.isArray(msgs) ? msgs : [msgs];
      const label = fieldLabels[field] || field.replace(/_/g, ' ');
      return list.map((m) => `${label}: ${String(m)}`);
    });
    return parts.join('. ') || 'Request failed';
  }

  private async handleResponse<T>(response: Response, endpoint = ''): Promise<T> {
    const isAuthLogin = endpoint.includes('/auth/login/');
    if (response.status === 401 && !isAuthLogin) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        throw new Error('Session expired');
      }
      throw new Error('RETRY');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(this.formatError(data as Record<string, unknown>));
    }
    return data as T;
  }

  private async refreshToken(): Promise<boolean> {
    const refresh = localStorage.getItem('refresh_token');
    if (!refresh) return false;
    try {
      const res = await fetch(`${this.baseUrl}/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      localStorage.setItem('access_token', data.access);
      return true;
    } catch {
      return false;
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}, retry = true): Promise<T> {
    const isFormData = options.body instanceof FormData;
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: { ...this.getHeaders(isFormData), ...options.headers },
    });
    try {
      return await this.handleResponse<T>(response, endpoint);
    } catch (err) {
      if (retry && err instanceof Error && err.message === 'RETRY') {
        return this.request<T>(endpoint, options, false);
      }
      throw err;
    }
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint);
  }

  post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  patch<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient(API_URL);

export const authApi = {
  register: (data: Record<string, string>) => api.post('/auth/register/', data),
  login: (username: string, password: string) =>
    api.post<{ access: string; refresh: string }>('/auth/login/', { username, password }),
  sendOtp: (phone: string) => api.post('/auth/otp/send/', { phone }),
  verifyOtp: (phone: string, otp: string) => api.post('/auth/otp/verify/', { phone, otp }),
  forgotPassword: (email: string) => api.post('/auth/password/forgot/', { email }),
  resetPassword: (data: Record<string, string>) => api.post('/auth/password/reset/', data),
  logout: (refresh: string) => api.post('/auth/logout/', { refresh }),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data: FormData | Record<string, unknown>) =>
    data instanceof FormData
      ? api.patch('/auth/profile/', data)
      : api.patch('/auth/profile/', data),
};

export const ordersApi = {
  list: () => api.get('/orders/'),
  get: (orderNumber: string) => api.get(`/orders/${orderNumber}/`),
  create: (data: Record<string, unknown>) => api.post('/orders/', data),
  cancel: (orderNumber: string, reason?: string) =>
    api.post(`/orders/${orderNumber}/cancel/`, { reason }),
  tracking: (orderNumber: string) => api.get(`/orders/${orderNumber}/tracking/`),
  updateStatus: (orderNumber: string, status: string, note?: string) =>
    api.patch(`/orders/${orderNumber}/status/`, { status, note }),
  assignAgent: (orderNumber: string, agentId: number, agentType: string) =>
    api.post(`/orders/${orderNumber}/assign-agent/`, { agent_id: agentId, agent_type: agentType }),
};

export const servicesApi = {
  list: () => api.get('/services/'),
  categories: () => api.get('/services/categories/'),
  settings: () => api.get('/services/settings/'),
};

export const addressesApi = {
  list: () => api.get('/auth/addresses/'),
  create: (data: Record<string, unknown>) => api.post('/auth/addresses/', data),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/auth/addresses/${id}/`, data),
  delete: (id: number) => api.delete(`/auth/addresses/${id}/`),
};

export const notificationsApi = {
  list: () => api.get('/notifications/'),
  markRead: (id: number) => api.post(`/notifications/${id}/read/`),
  markAllRead: () => api.post('/notifications/read-all/'),
  send: (data: Record<string, unknown>) => api.post('/notifications/send/', data),
};

export const paymentsApi = {
  list: () => api.get('/payments/'),
  createRazorpay: (orderNumber: string) => api.post('/payments/razorpay/create/', { order_number: orderNumber }),
  verifyRazorpay: (data: Record<string, string>) => api.post('/payments/razorpay/verify/', data),
  upi: (orderNumber: string, upiId: string) => api.post('/payments/upi/', { order_number: orderNumber, upi_id: upiId }),
  downloadInvoice: async (orderNumber: string) => {
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${API_URL}/payments/invoice/${orderNumber}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to download invoice');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${orderNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const reviewsApi = {
  list: () => api.get('/reviews/'),
  create: (orderId: number, rating: number, feedback: string) =>
    api.post('/reviews/', { order: orderId, rating, feedback }),
};

export const reportsApi = {
  dashboard: () => api.get('/reports/dashboard/'),
  daily: (date?: string) => api.get(`/reports/daily/${date ? `?date=${date}` : ''}`),
  weekly: () => api.get('/reports/weekly/'),
  monthly: () => api.get('/reports/monthly/'),
  revenue: (days = 30) => api.get(`/reports/revenue/?days=${days}`),
};

export const adminApi = {
  customers: () => api.get('/auth/customers/'),
  blockCustomer: (id: number) => api.post(`/auth/customers/${id}/block/`),
  employees: (type?: string) => api.get(`/employees/${type ? `?type=${type}` : ''}`),
  createEmployee: (data: Record<string, unknown>) => api.post('/employees/', data),
  inventory: () => api.get('/inventory/'),
  lowStock: () => api.get('/inventory/low-stock/'),
  updateStock: (id: number, data: Record<string, unknown>) => api.post(`/inventory/${id}/stock/`, data),
  createInventory: (data: Record<string, unknown>) => api.post('/inventory/', data),
};

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  profile_photo?: string;
  wallet_balance: string;
  loyalty_points: number;
  referral_code: string;
  total_orders: number;
}

export interface Order {
  id: number;
  order_number: string;
  service_name?: string;
  status: string;
  total_amount: string;
  item_count?: number;
  progress_percent: number;
  expected_delivery?: string;
  created_at: string;
}

export interface Service {
  id: number;
  name: string;
  slug: string;
  service_type: string;
  description: string;
  price_per_kg: string;
  price_per_item: string;
  estimated_hours: number;
}

export interface Address {
  id: number;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
  latitude?: string;
  longitude?: string;
}

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface TrackingData {
  order_number: string;
  current_status: string;
  current_status_display: string;
  progress_percent: number;
  expected_delivery: string;
  address: { latitude: string; longitude: string; full_address: string };
  agent: { name: string; phone: string; type: string; latitude: string; longitude: string } | null;
  timeline: Array<{
    status: string;
    title: string;
    description: string;
    completed: boolean;
    time: string | null;
    is_current: boolean;
  }>;
}
