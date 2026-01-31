import React from 'react';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
// Multi-Branch Enhancement
import BranchMap from '../components/BranchMap';

const BranchManagementPage = () => {
  const { user } = useAuth();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (role !== 'ADMIN') {
    return <div className="pt-28 px-6 text-center text-red-400">Access denied</div>;
  }
  return (
    <div className="pt-28 px-6 min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gradient-gold flex items-center gap-3"><Building2 className="w-8 h-8 text-[#FFD54F]"/>Branch Management</h1>
        <p className="text-gray-400 mt-2">Create and manage branches (placeholder).</p>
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
