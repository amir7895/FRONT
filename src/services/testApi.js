// SAFE TEST ONLY / Multi-Branch Enhancement
// Dedicated client for /api/test endpoints. Keeps production api.js untouched.
import axios from 'axios';
const API_BASE_URL = 'http://localhost:3001/api/test';
const client = axios.create({ baseURL: API_BASE_URL });

// Branch Prices
export const getTestBranchPrices = async (branchId, token) => {
  const { data } = await client.get(`/branches/${branchId}/prices`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const upsertTestBranchPrice = async (branchId, payload, token) => {
  const { data } = await client.post(`/branches/${branchId}/prices`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const updateTestBranchPrice = async (id, payload, token) => {
  const { data } = await client.patch(`/prices/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const deleteTestBranchPrice = async (id, token) => {
  const { data } = await client.delete(`/prices/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};

// Branch Inventory (test)
export const getTestBranchInventory = async (branchId, token) => {
  const { data } = await client.get(`/branches/${branchId}/inventory`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const createTestBranchInventory = async (branchId, payload, token) => {
  const { data } = await client.post(`/branches/${branchId}/inventory`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const updateTestBranchInventory = async (id, payload, token) => {
  const { data } = await client.patch(`/inventory/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const deleteTestBranchInventory = async (id, token) => {
  const { data } = await client.delete(`/inventory/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};

// Staff (test)
export const getTestBranchStaff = async (branchId, token) => {
  const { data } = await client.get(`/branches/${branchId}/staff`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const createTestStaff = async (branchId, payload, token) => {
  const { data } = await client.post(`/branches/${branchId}/staff`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const updateTestStaff = async (id, payload, token) => {
  const { data } = await client.patch(`/staff/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
export const deleteTestStaff = async (id, token) => {
  const { data } = await client.delete(`/staff/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};
