export interface User {
  id: number;
  email: string;
  role: 'CUSTOMER' | 'STAFF' | 'MANAGER' | 'ADMIN';
  branchId?: number;
  token: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface InventoryItem {
  id: number;
  menuItemId: number;
  branchId: number;
  quantity: number;
  minQuantity: number;
  menuItem: MenuItem;
}

export interface OrderItem {
  id: number;
  orderId: number;
  menuItemId: number;
  quantity: number;
  price: number;
  menuItem: MenuItem;
}

export interface Order {
  id: number;
  branchId: number;
  userId: number;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: number;
  branchId: number;
  userId: number;
  date: string;
  time: string;
  guests: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Branch {
  id: number;
  name: string;
  address: string;
  city: string;
  country: string;
}