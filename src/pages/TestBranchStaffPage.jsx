// SAFE TEST ONLY / Multi-Branch Enhancement
import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { getTestBranchStaff, createTestStaff, updateTestStaff, deleteTestStaff } from '../services/testApi';

const TestBranchStaffPage = () => {
  const { user } = useAuth();
  const { activeBranchId, branches, setActiveBranchId, refreshBranches } = useBranch();
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: '', role: 'CHEF', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const branchName = useMemo(() => branches.find(b => b.id === activeBranchId)?.name || 'Select a branch', [branches, activeBranchId]);

  useEffect(() => { refreshBranches(); }, [refreshBranches]);

  useEffect(() => {
    (async () => {
      if (!user?.token || !activeBranchId) return;
      try {
        setLoading(true);
        const data = await getTestBranchStaff(activeBranchId, user.token);
        setStaff(data);
      } catch (e) { setError(e.message || 'Failed to load staff'); } finally { setLoading(false); }
    })();
  }, [activeBranchId, user?.token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!activeBranchId) return;
    try {
      setLoading(true);
      await createTestStaff(activeBranchId, form, user.token);
      const data = await getTestBranchStaff(activeBranchId, user.token);
      setStaff(data);
      setForm({ name: '', role: 'CHEF', email: '', phone: '' });
    } catch (e) { setError(e.message || 'Create failed'); } finally { setLoading(false); }
  };

  const handleToggleActive = async (member) => {
    try {
      setLoading(true);
      await updateTestStaff(member.id, { active: !member.active }, user.token);
      const data = await getTestBranchStaff(activeBranchId, user.token);
      setStaff(data);
    } catch (e) { setError(e.message || 'Update failed'); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete test staff member?')) return;
    try {
      setLoading(true);
      await deleteTestStaff(id, user.token);
      const data = await getTestBranchStaff(activeBranchId, user.token);
      setStaff(data);
    } catch (e) { setError(e.message || 'Delete failed'); } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">SAFE TEST ONLY: Branch Staff Sandbox</h1>
      <p className="text-sm text-yellow-400 mb-4">Test-only staff registry. Does not affect User accounts or auth.</p>

      <div className="mb-4 flex items-center gap-2">
        <label className="text-sm">Active Branch:</label>
        <select value={activeBranchId || ''} onChange={(e) => setActiveBranchId(parseInt(e.target.value))} className="bg-gray-900 border border-gray-700 rounded px-2 py-1">
          <option value="" disabled>Select...</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name} {b.city ? `(${b.city})` : ''}</option>)}
        </select>
        <span className="text-gray-400 text-xs">{branchName}</span>
      </div>

      <form onSubmit={handleCreate} className="mb-6 space-y-2">
        <div className="grid grid-cols-4 gap-2">
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="bg-gray-900 border border-gray-700 rounded px-2 py-1" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            {['CHEF','SERVER','HOST','BARTENDER','RUNNER','MANAGER'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Email (opt)" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className="bg-gray-900 border border-gray-700 rounded px-2 py-1" placeholder="Phone (opt)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </div>
        <button disabled={loading || !activeBranchId} className="px-3 py-1 rounded bg-blue-600 disabled:opacity-50">Add Staff</button>
      </form>

      {error && <div className="mb-3 text-red-400 text-sm">{error}</div>}
      {loading && <div className="text-sm text-gray-400">Loading…</div>}

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th className="py-2">Name</th>
            <th>Role</th>
            <th>Status</th>
            <th>Contact</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {staff.map(m => (
            <tr key={m.id} className="border-b border-gray-800">
              <td className="py-2">{m.name}</td>
              <td>{m.role}</td>
              <td>{m.active ? 'Active' : 'Inactive'}</td>
              <td>{m.email || '-'} / {m.phone || '-'}</td>
              <td className="space-x-2">
                <button className="text-yellow-400" onClick={() => handleToggleActive(m)}>{m.active ? 'Deactivate' : 'Activate'}</button>
                <button className="text-red-400" onClick={() => handleDelete(m.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TestBranchStaffPage;
