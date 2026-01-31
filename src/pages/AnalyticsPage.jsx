import React, { useEffect, useState } from 'react';
import { BarChart, TrendingUp, Users, MessageSquare, Package, AlertTriangle, RefreshCw, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getBranchAnalytics } from '../services/api';

const AnalyticsPage = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const [analytics, setAnalytics] = useState(null);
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

  const fetchAnalytics = async () => {
    if (!activeBranchId) return;

    try {
      setLoading(true);
      setError('');
      const data = await getBranchAnalytics(activeBranchId, user.token);
      setAnalytics(data);
    } catch (err) {
      console.error('Fetch analytics error:', err);
      setError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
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
              <BarChart className="w-8 h-8 text-[#FFD54F]" />
              <h1 className="text-4xl font-bold text-[#FFD54F]">Analytics Dashboard</h1>
            </div>
            <p className="text-gray-400">Real-time insights and performance metrics</p>
          </div>
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Analytics Content */}
        {!activeBranchId ? (
          <div className="text-center py-16">
            <BarChart className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Please select a branch to view analytics</p>
          </div>
        ) : !analytics ? (
          <div className="text-center py-16">
            <BarChart className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No analytics data available</h3>
            <p className="text-gray-500">Data will appear here once orders and reservations are made</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Sales Card */}
            <div className="bg-gradient-to-br from-green-500/10 to-green-900/20 border border-green-500/30 rounded-2xl p-6 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-green-500/30">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-10 h-10 text-green-400" />
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Total Sales</h3>
              <p className="text-3xl font-bold text-green-400 mb-1">
                ${analytics.sales?.total?.toFixed(2) || '0.00'}
              </p>
              <p className="text-sm text-gray-400">{analytics.sales?.count || 0} orders</p>
              <div className="mt-4 pt-4 border-t border-green-500/20">
                <p className="text-xs text-gray-500">Revenue from all completed orders</p>
              </div>
            </div>

            {/* Reservations Card */}
            <div className="bg-gradient-to-br from-blue-500/10 to-blue-900/20 border border-blue-500/30 rounded-2xl p-6 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-blue-500/30">
              <div className="flex items-center justify-between mb-4">
                <Users className="w-10 h-10 text-blue-400" />
                <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-semibold">
                  Active
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Reservations</h3>
              <p className="text-3xl font-bold text-blue-400 mb-1">
                {analytics.reservations?.count || 0}
              </p>
              <p className="text-sm text-gray-400">total bookings</p>
              <div className="mt-4 pt-4 border-t border-blue-500/20">
                <p className="text-xs text-gray-500">All reservation requests</p>
              </div>
            </div>

            {/* Feedback Card */}
            <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-900/20 border border-yellow-500/30 rounded-2xl p-6 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-yellow-500/30">
              <div className="flex items-center justify-between mb-4">
                <MessageSquare className="w-10 h-10 text-yellow-400" />
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-lg ${
                        i < Math.round(analytics.feedback?.averageRating || 0)
                          ? 'text-yellow-400'
                          : 'text-gray-600'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Customer Feedback</h3>
              <p className="text-3xl font-bold text-yellow-400 mb-1">
                {analytics.feedback?.averageRating?.toFixed(1) || '0.0'}
              </p>
              <p className="text-sm text-gray-400">{analytics.feedback?.count || 0} reviews</p>
              <div className="mt-4 pt-4 border-t border-yellow-500/20">
                <p className="text-xs text-gray-500">Average customer rating</p>
              </div>
            </div>

            {/* Low Inventory Card */}
            <div className="bg-gradient-to-br from-red-500/10 to-red-900/20 border border-red-500/30 rounded-2xl p-6 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-red-500/30">
              <div className="flex items-center justify-between mb-4">
                <Package className="w-10 h-10 text-red-400" />
                {analytics.inventory?.lowStockCount > 0 && (
                  <AlertTriangle className="w-6 h-6 text-red-400 animate-pulse" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Low Stock Alerts</h3>
              <p className="text-3xl font-bold text-red-400 mb-1">
                {analytics.inventory?.lowStockCount || 0}
              </p>
              <p className="text-sm text-gray-400">items need attention</p>
              <div className="mt-4 pt-4 border-t border-red-500/20">
                <p className="text-xs text-gray-500">Items below minimum quantity</p>
              </div>
            </div>

            {/* Summary Card (Spans 2 columns on large screens) */}
            <div className="md:col-span-2 bg-gradient-to-br from-purple-500/10 to-purple-900/20 border border-purple-500/30 rounded-2xl p-6 hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-purple-500/30">
              <div className="flex items-center space-x-3 mb-4">
                <TrendingUp className="w-8 h-8 text-purple-400" />
                <h3 className="text-xl font-semibold text-purple-300">Performance Summary</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-1">Average Order Value</p>
                  <p className="text-2xl font-bold text-purple-300">
                    ${analytics.sales?.count > 0
                      ? (analytics.sales.total / analytics.sales.count).toFixed(2)
                      : '0.00'}
                  </p>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-1">Customer Satisfaction</p>
                  <p className="text-2xl font-bold text-purple-300">
                    {analytics.feedback?.averageRating > 4 ? '😊 Excellent' :
                     analytics.feedback?.averageRating > 3 ? '👍 Good' :
                     analytics.feedback?.averageRating > 0 ? '😐 Fair' : '- N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
