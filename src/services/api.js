import axios from 'axios';
const API_BASE_URL = 'http://localhost:3001/api';

// Axios instance (could expand with interceptors later)
const apiClient = axios.create({ baseURL: API_BASE_URL });

export const loginUser = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return await response.json();
};

export const signupUser = async (email, password, branchId) => {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, branchId })
  });
  return await response.json();
};

export const getInventory = async (branchId, token) => {
  const response = await fetch(`${API_BASE_URL}/inventory/${branchId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  // Handle non-OK responses explicitly to avoid blank screens on bad JSON
  if (!response.ok) {
    let message = 'Failed to load inventory';
    try {
      const errBody = await response.json();
      if (errBody?.message) message = errBody.message;
    } catch (_) {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  // Safely parse JSON and ensure we return an array
  const data = await response.json();
  if (Array.isArray(data)) return data;
  throw new Error(data?.message || 'Failed to load inventory');
};

export const getOrders = async (branchId, token) => {
  const response = await fetch(`${API_BASE_URL}/orders/${branchId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return await response.json();
};

export const createOrder = async (order, token) => {
  const response = await fetch(`${API_BASE_URL}/orders/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(order)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || 'Order creation failed');
  }
  return data;
};

export const updateOrderStatus = async (orderId, status, token) => {
  const response = await fetch(`${API_BASE_URL}/orders/status/${orderId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  return await response.json();
};

export const getReservations = async (branchId, token) => {
  const response = await fetch(`${API_BASE_URL}/reservations/${branchId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return await response.json();
};

export const createReservation = async (reservation, token) => {
  const response = await fetch(`${API_BASE_URL}/reservations/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(reservation)
  });
  return await response.json();
};

export const updateReservationStatus = async (reservationId, status, token) => {
  const response = await fetch(`${API_BASE_URL}/reservations/status/${reservationId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });
  return await response.json();
};

export const updateInventoryItem = async (itemId, quantity, token) => {
  const response = await fetch(`${API_BASE_URL}/inventory/${itemId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ quantity })
  });
  return await response.json();
};

export const createInventoryItem = async (menuItemId, quantity, minQuantity, token) => {
  const response = await fetch(`${API_BASE_URL}/inventory/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ menuItemId, quantity, minQuantity })
  });
  return await response.json();
};

export const createInventoryWithMenuItem = async (itemData, token) => {
  const response = await fetch(`${API_BASE_URL}/inventory/create-with-item`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(itemData)
  });
  return await response.json();
};

// Feedback APIs
export const getFeedback = async (branchId, token) => {
  const response = await fetch(`${API_BASE_URL}/feedback/${branchId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return await response.json();
};

export const createFeedback = async (feedback, token) => {
  const response = await fetch(`${API_BASE_URL}/feedback/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(feedback)
  });
  return await response.json();
};

export const replyToFeedback = async (feedbackId, reply, token) => {
  const response = await fetch(`${API_BASE_URL}/feedback/reply/${feedbackId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ reply })
  });
  return await response.json();
};

// Approve feedback (axios)
export const approveFeedback = async (feedbackId, token) => {
  const { data } = await apiClient.patch(`/feedback/approve/${feedbackId}`, null, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Delete feedback (axios)
export const deleteFeedback = async (feedbackId, token) => {
  const { data } = await apiClient.delete(`/feedback/${feedbackId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// (removed duplicate fetch-based approve/delete to use axios versions above)

// --------------------- Multi-Branch Enhancement APIs ---------------------
// Multi-Branch Enhancement: List branches (MANAGER/ADMIN usage expected)
export const listBranches = async (token) => {
  // Note: Assumes a GET /api/branches endpoint exists; if not, implement later.
  const { data } = await apiClient.get('/branches', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Multi-Branch Enhancement: Seed sample branches (ADMIN only)

// Multi-Branch Enhancement: Get analytics for a branch
export const getBranchAnalytics = async (branchId, token) => {
  const { data } = await apiClient.get(`/branches/${branchId}/analytics`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Multi-Branch Enhancement: Update branch settings
export const updateBranchSettings = async (branchId, payload, token) => {
  const { data } = await apiClient.patch(`/branches/${branchId}/settings`, payload, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Multi-Branch Enhancement: Get branch settings by id (if backend endpoint is available)
export const getBranchSettings = async (branchId, token) => {
  const { data } = await apiClient.get(`/branches/${branchId}/settings`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Multi-Branch Enhancement: Get user's active branch
export const getUserActiveBranch = async (userId, token) => {
  const { data } = await apiClient.get(`/users/${userId}/active-branch`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Multi-Branch Enhancement: Set user's active branch
export const setUserActiveBranch = async (userId, branchId, token) => {
  const { data } = await apiClient.patch(`/users/${userId}/active-branch`, { branchId }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};

// Staff Management: Get all staff for a branch (MANAGER, CHEF, STAFF)
export const getStaffByBranch = async (branchId, token) => {
  const { data } = await apiClient.get(`/admin/staff/${branchId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return data;
};