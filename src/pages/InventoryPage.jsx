import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Edit, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getInventory } from '../services/api';

const InventoryPage = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Role-based access check
  if (!user || !['MANAGER', 'ADMIN'].includes(user.role)) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold text-[#FFD54F]">Access Denied</h2>
          <p className="text-gray-400">You must be a Manager or Admin to access this page.</p>
        </div>
      </div>
    );
  }

  const fetchInventory = async () => {
    if (!activeBranchId) {
      setInventory([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await getInventory(activeBranchId, user.token);
      if (Array.isArray(data)) {
        setInventory(data);
      } else {
        setInventory([]);
        setError(data?.message || 'Failed to load inventory');
      }
    } catch (err) {
      console.error('Fetch inventory error:', err);
      setError(err.response?.data?.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [activeBranchId, user?.token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8 pt-28">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Package className="w-8 h-8 text-[#FFD54F]" />
              <h1 className="text-4xl font-bold text-[#FFD54F]">Inventory Management</h1>
            </div>
            <p className="text-gray-400">Manage stock levels and track inventory</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/inventory/edit')}
              className="flex items-center space-x-2 px-4 py-2 bg-green-500/80 hover:bg-green-600 text-white font-semibold rounded-lg hover:scale-105 transition-transform"
            >
              <Package className="w-4 h-4" />
              <span>Add Item</span>
            </button>
            <button
              onClick={fetchInventory}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Inventory Table */}
        {!activeBranchId ? (
          <div className="text-center py-16">
            <Package className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Please select a branch to view inventory</p>
          </div>
        ) : inventory.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No inventory items available</h3>
            <p className="text-gray-500">Add menu items to start tracking inventory</p>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-900/90 to-gray-800/90 border-b border-gray-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Menu Item</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Quantity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Minimum Quantity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item, index) => {
                    const isLowStock = item.quantity < item.minQuantity;
                    return (
                      <tr 
                        key={item.id} 
                        className={`border-b border-gray-700/30 hover:bg-gradient-to-r hover:from-gray-700/30 hover:to-gray-800/30 transition-all duration-200 ${
                          index % 2 === 0 ? 'bg-gray-800/20' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-gray-200 font-medium">{item.menuItem?.name || 'Unknown Item'}</span>
                            <span className="text-xs text-gray-500">{item.menuItem?.category || ''}</span>
                          </div>
                        </td>
                        <td className={`px-6 py-4 font-bold text-lg ${isLowStock ? 'text-red-400' : 'text-green-400'}`}>
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-gray-400">{item.minQuantity}</td>
                        <td className="px-6 py-4">
                          {isLowStock ? (
                            <span className="inline-flex items-center px-3 py-1 bg-red-500/20 border border-red-500/50 text-red-400 rounded-full text-xs font-semibold">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 bg-green-500/20 border border-green-500/50 text-green-400 rounded-full text-xs font-semibold">
                              ✓ In Stock
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate(`/inventory/edit?id=${item.id}`)}
                            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-200"
                          >
                            <Edit className="w-4 h-4" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryPage;
