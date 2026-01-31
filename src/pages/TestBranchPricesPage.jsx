// SAFE TEST ONLY / Multi-Branch Enhancement
import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { getTestBranchPrices, upsertTestBranchPrice, updateTestBranchPrice, deleteTestBranchPrice } from '../services/testApi';

const TestBranchPricesPage = () => {
  const { user } = useAuth();
  const { activeBranchId, branches, setActiveBranchId, refreshBranches } = useBranch();
  const [prices, setPrices] = useState([]);
  const [form, setForm] = useState({ menuItemId: '', overridePrice: '', currency: 'USD', active: true, notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const branchName = useMemo(() => branches.find(b => b.id === activeBranchId)?.name || 'Select a branch', [branches, activeBranchId]);

  useEffect(() => { refreshBranches(); }, [refreshBranches]);

  useEffect(() => {
    (async () => {
      if (!user?.token || !activeBranchId) return;
      try {
        setLoading(true);
        const data = await getTestBranchPrices(activeBranchId, user.token);
        setPrices(data);
      } catch (e) { setError(e.message || 'Failed to load prices'); } finally { setLoading(false); }
    })();
  }, [activeBranchId, user?.token]);

  const handleUpsert = async (e) => {
    e.preventDefault();
    if (!activeBranchId) return;
    try {
      setLoading(true);
      const payload = {
        menuItemId: parseInt(form.menuItemId),
        overridePrice: parseFloat(form.overridePrice),
        currency: form.currency,
        active: !!form.active,
        notes: form.notes
      };
      await upsertTestBranchPrice(activeBranchId, payload, user.token);
      const data = await getTestBranchPrices(activeBranchId, user.token);
      setPrices(data);
      setForm({ menuItemId: '', overridePrice: '', currency: 'USD', active: true, notes: '' });
    } catch (e) { setError(e.message || 'Upsert failed'); } finally { setLoading(false); }
  };

  const toggleActive = async (p) => {
    try {
      setLoading(true);
      await updateTestBranchPrice(p.id, { active: !p.active }, user.token);
      const data = await getTestBranchPrices(activeBranchId, user.token);
      setPrices(data);
    } catch (e) { setError(e.message || 'Toggle failed'); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete test price override?')) return;
    try {
      setLoading(true);
      await deleteTestBranchPrice(id, user.token);
      const data = await getTestBranchPrices(activeBranchId, user.token);
      setPrices(data);
    } catch (e) { setError(e.message || 'Delete failed'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">SAFE TEST ONLY: Branch Price Overrides</h1>
      <p className="text-sm text-yellow-400 mb-4">Overrides do not change MenuItem.price.</p>

      <div className="mb-4 flex items-center gap-2">
        <label className="text-sm">Active Branch:</label>
        <select value={activeBranchId || ''} onChange={(e) => setActiveBranchId(parseInt(e.target.value))} className="bg-gray-900 border border-gray-700 rounded px-2 py-1">
          <option value="" disabled>Select...</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name} {b.city ? `(${b.city})` : ''}</option>)}
        </select>
        <span className="text-gray-400 text-xs">{branchName}</span>
      </div>

      <form onSubmit={handleUpsert} className="mb-6 space-y-2">
        <div className="grid grid-cols-5 gap-2">
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="MenuItem ID" value={form.menuItemId} onChange={e => setForm({ ...form, menuItemId: e.target.value })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Override Price" value={form.overridePrice} onChange={e => setForm({ ...form, overridePrice: e.target.value })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Currency" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.active} onChange={e => setForm({ ...form, active: e.target.checked })} /> Active</label>
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
        <button disabled={loading || !activeBranchId} className="px-3 py-1 rounded bg-blue-600 disabled:opacity-50">Upsert Override</button>
      </form>

      {error && <div className="mb-3 text-red-400 text-sm">{error}</div>}
      {loading && <div className="text-sm text-gray-400">Loading…</div>}

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th className="py-2">ID</th>
            <th>MenuItem</th>
            <th>Override</th>
            <th>Currency</th>
            <th>Status</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {prices.map(p => (
            <tr key={p.id} className="border-b border-gray-800">
              <td className="py-2">{p.id}</td>
              <td>{p.menuItem?.name || `#${p.menuItemId}`}</td>
              <td>{p.overridePrice}</td>
              <td>{p.currency || '-'}</td>
              <td>{p.active ? 'Active' : 'Inactive'}</td>
              <td>{p.notes || '-'}</td>
              <td className="space-x-2">
                <button className="text-yellow-400" onClick={() => toggleActive(p)}>{p.active ? 'Deactivate' : 'Activate'}</button>
                <button className="text-red-400" onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TestBranchPricesPage;
