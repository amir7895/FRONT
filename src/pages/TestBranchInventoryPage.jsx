// SAFE TEST ONLY / Multi-Branch Enhancement
import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { getTestBranchInventory, createTestBranchInventory, updateTestBranchInventory, deleteTestBranchInventory } from '../services/testApi';

const TestBranchInventoryPage = () => {
  const { user } = useAuth();
  const { activeBranchId, branches, setActiveBranchId, refreshBranches } = useBranch();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', quantity: 0, minQuantity: 10, unit: 'pcs', status: 'OK', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const branchName = useMemo(() => branches.find(b => b.id === activeBranchId)?.name || 'Select a branch', [branches, activeBranchId]);

  useEffect(() => { refreshBranches(); }, [refreshBranches]);

  useEffect(() => {
    (async () => {
      if (!user?.token || !activeBranchId) return;
      try {
        setLoading(true);
        const data = await getTestBranchInventory(activeBranchId, user.token);
        setItems(data);
      } catch (e) {
        setError(e.message || 'Failed to load test inventory');
      } finally {
        setLoading(false);
      }
    })();
  }, [activeBranchId, user?.token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!activeBranchId) return;
    try {
      setLoading(true);
      await createTestBranchInventory(activeBranchId, form, user.token);
      const data = await getTestBranchInventory(activeBranchId, user.token);
      setItems(data);
      setForm({ name: '', quantity: 0, minQuantity: 10, unit: 'pcs', status: 'OK', notes: '' });
    } catch (e) {
      setError(e.message || 'Create failed');
    } finally { setLoading(false); }
  };

  const handleUpdate = async (id, patch) => {
    try {
      setLoading(true);
      await updateTestBranchInventory(id, patch, user.token);
      const data = await getTestBranchInventory(activeBranchId, user.token);
      setItems(data);
    } catch (e) { setError(e.message || 'Update failed'); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete test inventory item?')) return;
    try {
      setLoading(true);
      await deleteTestBranchInventory(id, user.token);
      const data = await getTestBranchInventory(activeBranchId, user.token);
      setItems(data);
    } catch (e) { setError(e.message || 'Delete failed'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">SAFE TEST ONLY: Branch Inventory Sandbox</h1>
      <p className="text-sm text-yellow-400 mb-4">These actions do NOT modify production inventory.</p>

      <div className="mb-4 flex items-center gap-2">
        <label className="text-sm">Active Branch:</label>
        <select value={activeBranchId || ''} onChange={(e) => setActiveBranchId(parseInt(e.target.value))} className="bg-gray-900 border border-gray-700 rounded px-2 py-1">
          <option value="" disabled>Select...</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name} {b.city ? `(${b.city})` : ''}</option>)}
        </select>
        <span className="text-gray-400 text-xs">{branchName}</span>
      </div>

      <form onSubmit={handleCreate} className="mb-6 space-y-2">
        <div className="grid grid-cols-6 gap-2">
          <input className="col-span-2 bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" type="number" placeholder="Qty" value={form.quantity} onChange={e => setForm({ ...form, quantity: parseInt(e.target.value||'0') })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" type="number" placeholder="Min" value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: parseInt(e.target.value||'0') })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Unit" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} />
        </div>
        <textarea className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        <button disabled={loading || !activeBranchId} className="px-3 py-1 rounded bg-blue-600 disabled:opacity-50">Add Test Item</button>
      </form>

      {error && <div className="mb-3 text-red-400 text-sm">{error}</div>}

      {loading && <div className="text-sm text-gray-400">Loading…</div>}

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th className="py-2">Name</th>
            <th>Qty</th>
            <th>Min</th>
            <th>Unit</th>
            <th>Status</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(it => (
            <tr key={it.id} className="border-b border-gray-800">
              <td className="py-2">{it.name}</td>
              <td>{it.quantity}</td>
              <td>{it.minQuantity}</td>
              <td>{it.unit || '-'}</td>
              <td>{it.status || '-'}</td>
              <td>{it.notes || '-'}</td>
              <td className="space-x-2">
                <button className="text-blue-400" onClick={() => handleUpdate(it.id, { quantity: it.quantity + 1 })}>+1</button>
                <button className="text-yellow-400" onClick={() => handleUpdate(it.id, { quantity: Math.max(0, it.quantity - 1) })}>-1</button>
                <button className="text-red-400" onClick={() => handleDelete(it.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TestBranchInventoryPage;
