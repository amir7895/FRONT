// Multi-Branch Enhancement
import React, { useState, useEffect } from 'react';
import { useBranch } from '../context/BranchContext';
import { useAuth } from '../context/AuthContext';
// Multi-Branch Enhancement
import { updateBranchSettings } from '../services/api';

// Multi-Branch Enhancement: Placeholder settings page, not wired to API
const BranchSettingsPage = () => {
  const { activeBranchId } = useBranch();
  const { user } = useAuth();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  const [form, setForm] = useState({
    timezone: '',
    openingTime: '',
    closingTime: '',
    latitude: '',
    longitude: '',
    country: '',
    city: '',
    address: '',
    postalCode: '',
    phone: '',
    email: ''
  });

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  useEffect(() => {
    // Multi-Branch Enhancement: Prefill placeholder fetch for settings when activeBranchId changes
    async function prefill() {
      if (!activeBranchId) return;
      console.info('[Multi-Branch Enhancement] Prefill branch settings for id', activeBranchId);
      // Placeholder: would call getBranchSettings API (GET /api/branches/:id/settings)
      // Simulate prefill with empty values to keep controlled inputs.
    }
    prefill();
  }, [activeBranchId]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!activeBranchId) return;
    console.info('[Multi-Branch Enhancement] Submit branch settings (placeholder):', { id: activeBranchId, ...form });
    try {
      // Placeholder call (requires live API & auth token integration)
      // const token = user?.token; await updateBranchSettings(activeBranchId, form, token);
    } catch (err) {
      console.error('[Multi-Branch Enhancement] Failed to update branch settings', err);
    }
  };

  // Multi-Branch Enhancement: Role guard
  if (!(role === 'MANAGER' || role === 'ADMIN')) {
    return <div className="pt-28 px-6 text-center text-red-400">Access denied</div>;
  }

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Branch Settings (Placeholder)</h2>
      {!activeBranchId && (
        <p className="text-sm text-gray-600 mb-4">Select a branch to edit settings.</p>
      )}
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input className="border p-2" name="timezone" placeholder="Timezone" value={form.timezone} onChange={onChange} />
          <input className="border p-2" name="openingTime" placeholder="Opening Time (09:00)" value={form.openingTime} onChange={onChange} />
          <input className="border p-2" name="closingTime" placeholder="Closing Time (22:00)" value={form.closingTime} onChange={onChange} />
          <input className="border p-2" name="latitude" placeholder="Latitude" value={form.latitude} onChange={onChange} />
          <input className="border p-2" name="longitude" placeholder="Longitude" value={form.longitude} onChange={onChange} />
          <input className="border p-2" name="country" placeholder="Country" value={form.country} onChange={onChange} />
          <input className="border p-2" name="city" placeholder="City" value={form.city} onChange={onChange} />
          <input className="border p-2" name="address" placeholder="Address" value={form.address} onChange={onChange} />
          <input className="border p-2" name="postalCode" placeholder="Postal Code" value={form.postalCode} onChange={onChange} />
          <input className="border p-2" name="phone" placeholder="Phone" value={form.phone} onChange={onChange} />
          <input className="border p-2" name="email" placeholder="Email" value={form.email} onChange={onChange} />
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit" disabled={!activeBranchId}>Save (Placeholder)</button>
      </form>
    </div>
  );
};

export default BranchSettingsPage;
