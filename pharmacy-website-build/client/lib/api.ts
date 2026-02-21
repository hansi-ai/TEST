const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  stock: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  category: string;
  stock: number;
  imageUrl?: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
  imageUrl?: string;
}

class ApiService {
  private getAuthHeaders(token?: string): HeadersInit {
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  // Products API
  async getProducts(category?: string): Promise<Product[]> {
    const url = category 
      ? `${API_BASE_URL}/products?category=${encodeURIComponent(category)}`
      : `${API_BASE_URL}/products`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  }

  async getProduct(id: string): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    return response.json();
  }

  async createProduct(data: CreateProductDto, token: string): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create product');
    return response.json();
  }

  async updateProduct(id: string, data: UpdateProductDto, token: string): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update product');
    return response.json();
  }

  async deleteProduct(id: string, token: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Failed to delete product' }));
      throw new Error(errorData.message || 'Failed to delete product');
    }
  }

  async searchProducts(query: string): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/products/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to search products');
    return response.json();
  }

  // Auth API
  async syncUser(
    token: string, 
    email: string, 
    name?: string,
    phone?: string,
    address?: string,
    birthday?: string,
  ) {
    const body: any = { email }
    if (name) body.name = name
    if (phone) body.phone = phone
    if (address) body.address = address
    if (birthday) body.birthday = birthday

    const response = await fetch(`${API_BASE_URL}/auth/sync`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error('Failed to sync user');
    return response.json();
  }

  async verifyAdmin(token: string): Promise<{ isAdmin: boolean }> {
    const response = await fetch(`${API_BASE_URL}/auth/verify-admin`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) {
      if (response.status === 401) {
        return { isAdmin: false };
      }
      throw new Error('Failed to verify admin status');
    }
    return response.json();
  }

  async updateProfile(
    token: string,
    name: string,
    phone: string,
    address: string,
    birthday: string,
  ) {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ name, phone, address, birthday }),
    });
    if (!response.ok) throw new Error('Failed to update profile');
    return response.json();
  }

  async getMe(token: string) {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to get user data');
    return response.json();
  }

  async makeAdmin(token: string, email: string) {
    const response = await fetch(`${API_BASE_URL}/auth/make-admin`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error('Failed to make user admin');
    return response.json();
  }

  // Users API
  async getUsers(token: string) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  }

  async updateUserRole(userId: string, role: 'CUSTOMER' | 'ADMIN' | 'PHARMACIST', token: string) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ role }),
    });
    if (!response.ok) throw new Error('Failed to update user role');
    return response.json();
  }

  async updateUser(userId: string, data: { name?: string; phone?: string; address?: string; birthday?: string }, token: string) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update user');
    return response.json();
  }

  async deleteUser(userId: string, token: string) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to delete user');
    return response.json();
  }

  // Orders API
  async createOrder(items: { productId: string; quantity: number }[], token: string) {
    try {
      console.log('Creating order at:', `${API_BASE_URL}/orders`)
      console.log('With items:', items)
      
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: this.getAuthHeaders(token),
        body: JSON.stringify({ items }),
      });
      
      console.log('Response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Order creation failed:', errorText)
        throw new Error(`Failed to create order: ${response.status} - ${errorText}`)
      }
      
      return response.json();
    } catch (error) {
      console.error('Error in createOrder:', error)
      throw error
    }
  }

  async getOrders(token: string, userId?: string) {
    const url = userId 
      ? `${API_BASE_URL}/orders?userId=${userId}` 
      : `${API_BASE_URL}/orders`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  }

  async getOrder(orderId: string, token: string) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch order');
    return response.json();
  }

  async updateOrderStatus(orderId: string, status: string, token: string) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error('Failed to update order status');
    return response.json();
  }

  // User Notifications API (for prescription approvals and order confirmations)
  async getUserNotifications(token: string, userId: string) {
    // Fetch approved prescriptions and confirmed orders for the user
    const [prescriptionsRes, ordersRes] = await Promise.all([
      fetch(`${API_BASE_URL}/prescriptions?userId=${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      }),
      fetch(`${API_BASE_URL}/orders?userId=${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      }),
    ]);

    if (!prescriptionsRes.ok) throw new Error('Failed to fetch prescriptions');
    if (!ordersRes.ok) throw new Error('Failed to fetch orders');

    const prescriptions = await prescriptionsRes.json();
    const orders = await ordersRes.json();

    return { prescriptions, orders };
  }

  // Stats API (Admin only)
  async getDashboardStats(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/dashboard`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch dashboard stats');
    return response.json();
  }

  async getRecentOrders(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/recent-orders`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch recent orders');
    return response.json();
  }

  async getPendingPrescriptions(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/pending-prescriptions`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch pending prescriptions');
    return response.json();
  }

  async getSalesStats(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/sales`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch sales stats');
    return response.json();
  }

  async getTopProducts(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/top-products`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch top products');
    return response.json();
  }

  async getRecentSales(token: string) {
    const response = await fetch(`${API_BASE_URL}/stats/recent-sales`, {
      method: 'GET',
      headers: this.getAuthHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch recent sales');
    return response.json();
  }
}

export const api = new ApiService();
