const API_BASE_URL = 'http://localhost:8000';

// API service class
class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Orders API
  async getOrders(statusFilter = null) {
    const params = new URLSearchParams();
    if (statusFilter) {
      params.append('status_filter', statusFilter);
    }
    const endpoint = `/orders/?${params.toString()}`;
    return this.request(endpoint);
  }

  async createOrder(orderData) {
    return this.request('/orders/', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrder(orderId, updateData) {
    return this.request(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteOrder(orderId) {
    return this.request(`/orders/${orderId}`, {
      method: 'DELETE',
    });
  }

  // Payments API
  async createPayment(paymentData) {
    return this.request('/payments/', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async getPayments() {
    return this.request('/payments/');
  }

  // Customers API
  async getCustomers() {
    return this.request('/customers/');
  }

  async createCustomer(customerData) {
    return this.request('/customers/', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  // Dashboard API
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  }

  // Search API
  async searchOrders(query) {
    return this.request(`/search/orders?query=${encodeURIComponent(query)}`);
  }

  async searchCustomers(query) {
    return this.request(`/search/customers?query=${encodeURIComponent(query)}`);
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
