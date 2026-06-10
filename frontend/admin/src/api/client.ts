const API_URL = import.meta.env.VITE_API_URL || '/api';

/** DRF PageNumberPagination wraps list responses as { count, next, previous, results } */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function unwrapList<T>(data: T[] | PaginatedResponse<T> | unknown): T[] {
  if (Array.isArray(data)) return data;
  if (
    data &&
    typeof data === 'object' &&
    'results' in data &&
    Array.isArray((data as PaginatedResponse<T>).results)
  ) {
    return (data as PaginatedResponse<T>).results;
  }
  return [];
}

class ApiClient {
  private baseUrl: string;
  constructor(baseUrl: string) { this.baseUrl = baseUrl; }

  private getHeaders(isFormData = false): HeadersInit {
    const headers: HeadersInit = {};
    if (!isFormData) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem('admin_access_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  }

  private formatError(data: Record<string, unknown>): string {
    if (typeof data.detail === 'string') return data.detail;
    if (typeof data.error === 'string') return data.error;
    const parts = Object.entries(data).flatMap(([field, msgs]) => {
      const list = Array.isArray(msgs) ? msgs : [msgs];
      return list.map((m) => `${field}: ${String(m)}`);
    });
    return parts.join('. ') || 'Request failed';
  }

  private async refreshToken(): Promise<boolean> {
    const refresh = localStorage.getItem('admin_refresh_token');
    if (!refresh) return false;
    try {
      const res = await fetch(`${this.baseUrl}/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      localStorage.setItem('admin_access_token', data.access);
      return true;
    } catch { return false; }
  }

  private async handleResponse<T>(response: Response, endpoint = ''): Promise<T> {
    if (response.status === 401 && !endpoint.includes('/auth/login/')) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        if (!window.location.pathname.includes('/login')) window.location.href = '/login';
        throw new Error('Session expired');
      }
      throw new Error('RETRY');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(this.formatError(data as Record<string, unknown>));
    return data as T;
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

  get<T>(e: string) { return this.request<T>(e); }
  async getList<T>(e: string): Promise<T[]> {
    const data = await this.get<T[] | PaginatedResponse<T>>(e);
    return unwrapList(data);
  }
  post<T>(e: string, body?: unknown) {
    return this.request<T>(e, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) });
  }
  patch<T>(e: string, body?: unknown) {
    return this.request<T>(e, { method: 'PATCH', body: JSON.stringify(body) });
  }
  put<T>(e: string, body?: unknown) {
    return this.request<T>(e, { method: 'PUT', body: JSON.stringify(body) });
  }
  delete<T>(e: string) { return this.request<T>(e, { method: 'DELETE' }); }
}

export const api = new ApiClient(API_URL);

export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ access: string; refresh: string }>('/auth/login/', { username, password }),
  profile: () => api.get<AdminUser>('/auth/profile/'),
  logout: (refresh: string) => api.post('/auth/logout/', { refresh }),
};

export const dashboardApi = {
  stats: () => api.get<DashboardStats>('/reports/dashboard/'),
  analytics: () => api.get<AnalyticsData>('/reports/analytics/'),
  daily: (date?: string) => api.get(`/reports/daily/${date ? `?date=${date}` : ''}`),
  weekly: () => api.get('/reports/weekly/'),
  monthly: () => api.get('/reports/monthly/'),
  revenue: (days = 30) => api.get(`/reports/revenue/?days=${days}`),
};

export const customersApi = {
  list: (params?: { search?: string; blocked?: string }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.blocked) q.set('blocked', params.blocked);
    const qs = q.toString();
    return api.getList<AdminUser>(`/auth/customers/${qs ? `?${qs}` : ''}`);
  },
  get: (id: number) => api.get<CustomerDetail>(`/auth/customers/${id}/`),
  block: (id: number) => api.post<{ is_blocked: boolean }>(`/auth/customers/${id}/block/`),
  exportCsv: async () => {
    const token = localStorage.getItem('admin_access_token');
    const res = await fetch(`${API_URL}/auth/customers/export/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customers_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const ordersApi = {
  list: (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return api.getList<Order>(`/orders/${qs ? `?${qs}` : ''}`);
  },
  get: (orderNumber: string) => api.get<OrderDetail>(`/orders/${orderNumber}/`),
  updateStatus: (orderNumber: string, status: string, note?: string) =>
    api.patch(`/orders/${orderNumber}/status/`, { status, note }),
  assignAgent: (orderNumber: string, agentId: number, agentType: 'pickup' | 'delivery') =>
    api.post(`/orders/${orderNumber}/assign-agent/`, { agent_id: agentId, agent_type: agentType }),
  cancel: (orderNumber: string, reason?: string) =>
    api.post(`/orders/${orderNumber}/cancel/`, { reason }),
};

export const employeesApi = {
  list: (type?: string) => api.getList<Employee>(`/employees/${type ? `?type=${type}` : ''}`),
  create: (data: Record<string, unknown>) => api.post('/employees/', data),
};

export const servicesApi = {
  list: () => api.getList<Service>('/services/admin/'),
  create: (data: Record<string, unknown>) => api.post('/services/admin/', data),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/services/admin/${id}/`, data),
  delete: (id: number) => api.delete(`/services/admin/${id}/`),
  settings: () => api.get<BusinessSettings>('/services/settings/'),
  updateSettings: (data: Record<string, unknown>) => api.patch('/services/settings/', data),
};

export const inventoryApi = {
  list: () => api.getList<InventoryItem>('/inventory/'),
  create: (data: Record<string, unknown>) => api.post('/inventory/', data),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/inventory/${id}/`, data),
  delete: (id: number) => api.delete(`/inventory/${id}/`),
  lowStock: () => api.getList<InventoryItem>('/inventory/low-stock/'),
  stock: (id: number, data: { transaction_type: string; quantity: number; note?: string }) =>
    api.post(`/inventory/${id}/stock/`, data),
  transactions: (inventoryId?: number) =>
    api.get(`/inventory/transactions/${inventoryId ? `?inventory_id=${inventoryId}` : ''}`),
};

export const notificationsApi = {
  send: (data: { title: string; message: string; notification_type: string; broadcast?: boolean; user_ids?: number[] }) =>
    api.post('/notifications/send/', data),
};

export const couponsApi = {
  list: () => api.getList<PromoCode>('/services/promo-codes/'),
  create: (data: Record<string, unknown>) => api.post('/services/promo-codes/', data),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/services/promo-codes/${id}/`, data),
  delete: (id: number) => api.delete(`/services/promo-codes/${id}/`),
};

export const supportApi = {
  list: (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return api.getList<SupportTicket>(`/support/tickets/${qs ? `?${qs}` : ''}`);
  },
  get: (ticketNumber: string) => api.get<SupportTicket>(`/support/tickets/${ticketNumber}/`),
  reply: (ticketNumber: string, message: string) =>
    api.post(`/support/tickets/${ticketNumber}/reply/`, { message }),
  escalate: (ticketNumber: string) => api.post(`/support/tickets/${ticketNumber}/escalate/`),
  close: (ticketNumber: string) => api.post(`/support/tickets/${ticketNumber}/close/`),
};

export const paymentsApi = {
  list: () => api.getList<Payment>('/payments/'),
  refund: (paymentId: string) => api.post(`/payments/${paymentId}/refund/`),
  downloadInvoice: async (orderNumber: string) => {
    const token = localStorage.getItem('admin_access_token');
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

export const ORDER_STATUSES = [
  { value: 'placed', label: 'Pending' },
  { value: 'pickup_assigned', label: 'Pickup Assigned' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'washing', label: 'Washing' },
  { value: 'dry_cleaning', label: 'Dry Cleaning' },
  { value: 'ironing', label: 'Ironing' },
  { value: 'quality_check', label: 'Quality Check' },
  { value: 'ready_for_delivery', label: 'Ready For Delivery' },
  { value: 'out_for_delivery', label: 'Out For Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export interface AdminUser {
  id: number; username: string; email: string; first_name: string; last_name: string;
  phone: string; role: string; is_blocked?: boolean; wallet_balance?: string;
  loyalty_points?: number; total_orders?: number; date_joined?: string;
}

export interface CustomerDetail extends AdminUser {
  addresses: Address[]; orders: Order[]; payments: Payment[]; support_tickets: SupportTicket[];
}

export interface DashboardStats {
  total_orders: number; pending_orders: number; active_orders: number;
  completed_orders: number; cancelled_orders: number; total_customers: number;
  pickup_requests: number; delivery_requests: number; low_stock_alerts: number;
  total_revenue: string; today_revenue: string; monthly_revenue: string;
  monthly_orders: number; monthly_analytics: { month: string; orders: number; revenue: string }[];
  status_breakdown: { status: string; count: number }[];
  recent_activity: { type: string; order_number?: string; status?: string; note?: string; by?: string; customer?: string; amount?: string; at: string }[];
}

export interface AnalyticsData {
  orders_by_service: { service: string; count: number; revenue: string }[];
  top_customers: { id: number; username: string; email: string; order_count: number; total_spent: string }[];
  repeat_customers: number; yearly_revenue: { year: string; total: string; count: number }[];
  cancellation_report: { month: string; count: number }[];
  order_trends: { day: string; count: number }[];
}

export interface Order {
  id: number; order_number: string; service_name?: string; status: string;
  total_amount: string; customer_name?: string; created_at: string; progress_percent?: number;
}

export interface OrderDetail extends Order {
  items?: { category_name: string; quantity: number; total_price: string }[];
  address?: Address; status_history?: { status: string; note: string; created_at: string }[];
  pickup_agent?: { name: string }; delivery_agent?: { name: string };
}

export interface Service {
  id: number; name: string; slug: string; service_type: string; description: string;
  price_per_kg: string; price_per_item: string; estimated_hours: number; is_active: boolean;
}

export interface InventoryItem {
  id: number; name: string; item_type: string; quantity: number; unit: string;
  reorder_level: number; is_low_stock: boolean; is_active: boolean;
}

export interface Employee {
  id: number; employee_type: string; user: { first_name: string; last_name: string; phone: string };
}

export interface PromoCode {
  id: number; code: string; description: string; discount_percent: string;
  discount_amount: string; min_order_amount: string; max_uses: number; used_count: number;
  is_active: boolean; valid_from: string; valid_until: string;
}

export interface Payment {
  payment_id: string; amount: string; method: string; status: string;
  order_number?: string; paid_at?: string; created_at: string;
}

export interface SupportTicket {
  id: number; ticket_number: string; subject: string; message: string;
  status: string; priority: string; customer_name: string; customer_email: string;
  order_number?: string; replies?: { author_name: string; message: string; created_at: string }[];
  created_at: string;
}

export interface BusinessSettings {
  business_name: string; tagline: string; email: string; phone: string; address: string;
  gst_number: string; tax_rate: string; pickup_fee: string; delivery_fee: string;
  free_delivery_threshold: string; operating_hours_start: string; operating_hours_end: string;
}

export interface Address {
  id: number; label: string; full_name: string; phone: string;
  address_line1: string; city: string; state: string; postal_code: string; is_default: boolean;
}
