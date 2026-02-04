import React, { useState } from 'react';
import { Settings, Database, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AccessDenied from '../components/AccessDenied';
import { seedSampleBranches } from '../services/api';

const GlobalControlsPage = () => {
  const { user } = useAuth();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (role !== 'ADMIN') {
    return <AccessDenied message="You must be an Admin to access this page." />;
  }

  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);
  const [error, setError] = useState('');

  const handleSeedBranches = async () => {
    try {
      setSeeding(true);
      setError('');
      setSeedResult(null);
      const result = await seedSampleBranches(user?.token);
      setSeedResult(result?.summary || []);
    } catch (err) {
      console.error('Seed branches failed:', err);
      setError(err?.message || 'Failed to seed branches');
    } finally {
      setSeeding(false);
    }
  };
  return (
    <div className="pt-28 px-6 min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gradient-gold flex items-center gap-3"><Settings className="w-8 h-8 text-[#FFD54F]"/>Global Controls</h1>
        <p className="text-gray-400 mt-2">Platform-wide configuration for administrators.</p>

        {error && (
          <div className="mt-6 p-4 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300">
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-gray-700/60 bg-gradient-to-br from-gray-800/70 to-gray-900/70 p-5">
            <div className="flex items-center gap-3 mb-2">
              <Database className="w-5 h-5 text-[#FFD54F]" />
              <h2 className="text-lg font-semibold text-white">Seed Sample Branches</h2>
            </div>
            <p className="text-sm text-gray-400">Create sample branches if they don't already exist.</p>
            <button
              onClick={handleSeedBranches}
              disabled={seeding}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFD54F] text-black font-semibold disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
              {seeding ? 'Seeding…' : 'Seed Sample Branches'}
            </button>

            {seedResult && (
              <div className="mt-4 text-sm text-gray-300 space-y-1">
                {seedResult.map((r, idx) => (
                  <div key={`${r.name}-${idx}`}>
                    <span className="text-[#FFD54F]">{r.name}</span>: {r.status} (id: {r.id})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default GlobalControlsPage;
