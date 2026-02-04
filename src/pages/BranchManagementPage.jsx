import React, { useEffect, useState } from 'react';
import { Building2, Edit, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AccessDenied from '../components/AccessDenied';
import LoadingSpinner from '../components/LoadingSpinner';
// Multi-Branch Enhancement
import BranchMap from '../components/BranchMap';
import { listBranches, updateBranchSettings } from '../services/api';

const BranchManagementPage = () => {
  const { user } = useAuth();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (role !== 'ADMIN') {
    return <AccessDenied message="You must be an Admin to access this page." />;
  }

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editBranchId, setEditBranchId] = useState(null);
  const [editForm, setEditForm] = useState({
    timezone: '',
    latitude: '',
    longitude: '',
    openingTime: '',
    closingTime: '',
    country: '',
    city: '',
    address: '',
    postalCode: '',
    phone: '',
    email: ''
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await listBranches(user?.token);
      setBranches(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load branches:', err);
      setError(err?.message || 'Failed to load branches');
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (branch) => {
    setSaveError('');
    setSaveSuccess('');
    setEditBranchId(branch.id);
    setEditForm({
      timezone: branch.timezone || '',
      latitude: branch.latitude ?? '',
      longitude: branch.longitude ?? '',
      openingTime: branch.openingTime || '',
      closingTime: branch.closingTime || '',
      country: branch.country || '',
      city: branch.city || '',
      address: branch.address || '',
      postalCode: branch.postalCode || '',
      phone: branch.phone || '',
      email: branch.email || ''
    });
  };

  const cancelEdit = () => {
    setEditBranchId(null);
    setSaveError('');
    setSaveSuccess('');
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const saveEdit = async () => {
    if (!editBranchId) return;
    try {
      setSaving(true);
      setSaveError('');
      setSaveSuccess('');
      const payload = {
        ...editForm,
        latitude: editForm.latitude === '' ? null : parseFloat(editForm.latitude),
        longitude: editForm.longitude === '' ? null : parseFloat(editForm.longitude)
      };
      await updateBranchSettings(editBranchId, payload, user?.token);
      setSaveSuccess('Branch updated successfully.');
      setEditBranchId(null);
      await fetchBranches();
    } catch (err) {
      console.error('Update branch error:', err);
      setSaveError(err?.message || 'Failed to update branch');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="pt-28 px-6 min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gradient-gold flex items-center gap-3"><Building2 className="w-8 h-8 text-[#FFD54F]"/>Branch Management</h1>
        <p className="text-gray-400 mt-2">View and manage branches.</p>

        {error && (
          <div className="mt-6 p-4 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300">
            {error}
          </div>
        )}

        {saveError && (
          <div className="mt-4 p-4 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300">
            {saveError}
          </div>
        )}
        {saveSuccess && (
          <div className="mt-4 p-4 rounded-lg border border-green-500/40 bg-green-500/10 text-green-300">
            {saveSuccess}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {branches.length === 0 ? (
            <div className="text-gray-400">No branches found.</div>
          ) : (
            branches.map((b) => (
              <div key={b.id} className="rounded-xl border border-gray-700/60 bg-gradient-to-br from-gray-800/70 to-gray-900/70 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{b.name}</h2>
                    <p className="text-gray-400 text-sm">ID: {b.id}</p>
                    <p className="text-gray-400 text-sm mt-1">{b.location || 'Location not set'}</p>
                  </div>
                  <button
                    onClick={() => startEdit(b)}
                    className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg text-sm text-gray-200"
                  >
                    <Edit className="w-4 h-4 text-[#FFD54F]" />
                    Edit
                  </button>
                </div>
                <div className="mt-3 text-sm text-gray-400 space-y-1">
                  {b.address && <div>Address: {b.address}</div>}
                  {(b.city || b.country) && (
                    <div>City/Country: {[b.city, b.country].filter(Boolean).join(', ')}</div>
                  )}
                  {b.phone && <div>Phone: {b.phone}</div>}
                  {b.email && <div>Email: {b.email}</div>}
                </div>

                {editBranchId === b.id && (
                  <div className="mt-4 border-t border-gray-700/60 pt-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input name="country" value={editForm.country} onChange={handleEditChange} placeholder="Country" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="city" value={editForm.city} onChange={handleEditChange} placeholder="City" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="address" value={editForm.address} onChange={handleEditChange} placeholder="Address" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="postalCode" value={editForm.postalCode} onChange={handleEditChange} placeholder="Postal Code" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="phone" value={editForm.phone} onChange={handleEditChange} placeholder="Phone" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="email" value={editForm.email} onChange={handleEditChange} placeholder="Email" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="timezone" value={editForm.timezone} onChange={handleEditChange} placeholder="Timezone" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="openingTime" value={editForm.openingTime} onChange={handleEditChange} placeholder="Opening Time (e.g. 09:00)" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="closingTime" value={editForm.closingTime} onChange={handleEditChange} placeholder="Closing Time (e.g. 22:00)" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="latitude" value={editForm.latitude} onChange={handleEditChange} placeholder="Latitude" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                      <input name="longitude" value={editForm.longitude} onChange={handleEditChange} placeholder="Longitude" className="bg-black/40 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200" />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={saveEdit}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFD54F] text-black text-sm font-semibold disabled:opacity-60"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-gray-700 text-sm text-gray-200"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Multi-Branch Enhancement: Read-only branch map placeholder */}
        <div className="mt-6 border border-gray-800 rounded-lg p-4 bg-black/40">
          <BranchMap />
          <p className="text-xs text-gray-500 mt-2">[Multi-Branch Enhancement] Replace this list with a Google Maps component when ready.</p>
        </div>
      </div>
    </div>
  );
};
export default BranchManagementPage;
