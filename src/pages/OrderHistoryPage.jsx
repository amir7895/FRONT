import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Clock, CheckCircle, XCircle, RefreshCw, Truck, ChefHat, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { mockGetOrders } from '../utils/mockAPI';
import { getOrders, updateOrderStatus } from '../services/api';
import { mapBackendOrdersToUI } from '../utils/orderMapper';
import LoadingSpinner from '../components/LoadingSpinner';

const OrderHistoryPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchOrders = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          const branchId = activeBranchId || user.branchId || 1; // default branch
          const backendOrders = await getOrders(branchId, user.token);
          setOrders(mapBackendOrdersToUI(backendOrders));
        } catch (e) {
          console.warn('Backend orders fetch failed, falling back to mock:', e?.message || e);
          const userId = user?.id || user?.email;
          const data = await mockGetOrders(userId);
          setOrders(data);
        }
      } else {
        const userId = user?.id || user?.email;
        const data = await mockGetOrders(userId);
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchOrders();

    // Set up auto-refresh for real-time updates
    const interval = autoRefresh ? setInterval(() => {
      fetchOrders(false);
    }, 3000) : null; // Poll every 3 seconds

    // Listen for order status update events
    const handleOrderUpdate = (event) => {
      fetchOrders(false);
    };
    
    window.addEventListener('orderStatusUpdated', handleOrderUpdate);

    return () => {
      if (interval) clearInterval(interval);
      window.removeEventListener('orderStatusUpdated', handleOrderUpdate);
    };
  }, [isAuthenticated, navigate, autoRefresh, user, activeBranchId]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders(false);
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-400" />;
      case 'delivering': return <Truck className="w-5 h-5 text-blue-400" />;
      case 'ready': return <Package className="w-5 h-5 text-purple-400" />;
      case 'preparing': return <ChefHat className="w-5 h-5 text-yellow-400" />;
      case 'pending': return <Clock className="w-5 h-5 text-orange-400" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'cancelled': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'delivering': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'ready': return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'preparing': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'pending': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getStatusMessage = (status) => {
    switch(status) {
      case 'pending': return 'Order received - waiting to be prepared';
      case 'preparing': return 'Chef is preparing your order';
      case 'ready': return 'Order is ready for pickup/delivery';
      case 'delivering': return 'On the way to you';
      case 'completed': return 'Order delivered successfully';
      case 'cancelled': return 'Order was cancelled';
      default: return 'Status unknown';
    }
  };

  const getProgressPercentage = (status) => {
    switch(status) {
      case 'pending': return 20;
      case 'preparing': return 40;
      case 'ready': return 60;
      case 'delivering': return 80;
      case 'completed': return 100;
      default: return 0;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <LoadingSpinner size="lg" message="Loading your orders..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gradient-gold mb-2">Order History</h1>
            <p className="text-gray-400">Welcome back, {user?.name || user?.email}!</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg transition-all hover:scale-105 disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 text-[#FFD54F] ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-gray-300">Refresh</span>
            </button>
            
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-4 py-2 rounded-lg transition-all ${
                autoRefresh 
                  ? 'gradient-gold text-black' 
                  : 'bg-white/5 border border-gray-700 text-gray-300'
              }`}
            >
              {autoRefresh ? 'Live Updates ON' : 'Live Updates OFF'}
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-24 h-24 mx-auto text-gray-600 mb-6" />
            <h2 className="text-2xl font-bold text-gray-400 mb-4">No orders yet</h2>
            <p className="text-gray-500 mb-8">Start your culinary journey with us!</p>
            <button
              onClick={() => navigate('/menu')}
              className="px-8 py-3 gradient-gold text-black font-bold rounded-lg hover:scale-105 transition-all"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <div 
                key={order.id}
                className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-6 hover:border-[#FFD54F]/30 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-[#FFD54F]">Order {order.id}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize flex items-center gap-2 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-2">
                      {new Date(order.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    <p className="text-gray-500 text-sm italic">{getStatusMessage(order.status)}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-3xl font-bold text-gradient-gold">${order.total.toFixed(2)}</p>
                    <p className="text-gray-500 text-sm">{order.items.length} items</p>
                    {/* Role-based status update (staff/manager/admin) */}
                    {['staff','manager','admin'].includes((user?.role || '').toLowerCase()) && (
                      <StatusUpdater order={order} user={user} onUpdated={() => fetchOrders(false)} />
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {order.status !== 'cancelled' && order.status !== 'completed' && (
                  <div className="mb-6">
                    <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full gradient-gold transition-all duration-1000 ease-out"
                        style={{ width: `${getProgressPercentage(order.status)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                      <span>Pending</span>
                      <span>Preparing</span>
                      <span>Ready</span>
                      <span>Delivering</span>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-700/50 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-white font-semibold">{item.name}</p>
                          <p className="text-gray-400 text-sm">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="text-[#FFD54F] font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-700 flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => navigate('/menu')}
                    className="flex-1 py-3 border border-[#FFD54F]/30 text-[#FFD54F] font-semibold rounded-lg hover:bg-[#FFD54F]/10 transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Reorder
                  </button>
                  {order.status === 'completed' && (
                    <button 
                      onClick={() => navigate('/feedback')}
                      className="flex-1 py-3 gradient-gold text-black font-semibold rounded-lg hover:shadow-lg transition-all"
                    >
                      Leave Feedback
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;

// Inline component for status updates (role-guarded)
const StatusUpdater = ({ order, user, onUpdated }) => {
  const [updating, setUpdating] = React.useState(false);
  const [nextStatus, setNextStatus] = React.useState(order.status);
  const statuses = ['pending','preparing','ready','delivering','completed','cancelled'];
  const useLive = localStorage.getItem('useLiveAPI') === 'true';

  const handleUpdate = async () => {
    if (!useLive || !user?.token) return; // Only update backend in live mode
    setUpdating(true);
    try {
      // Map lowercase to uppercase expected by backend
      const backendStatus = nextStatus.toUpperCase();
      await updateOrderStatus(order.id, backendStatus, user.token);
      onUpdated();
    } catch (e) {
      console.error('Status update failed:', e);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="mt-3 flex flex-col gap-2">
      <select
        value={nextStatus}
        onChange={e => setNextStatus(e.target.value)}
        className="bg-black/40 border border-gray-600 text-xs rounded px-2 py-1 focus:border-[#FFD54F]"
      >
        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <button
        disabled={updating || nextStatus === order.status || !useLive}
        onClick={handleUpdate}
        className="text-xs px-2 py-1 rounded bg-white/5 border border-gray-600 hover:border-[#FFD54F] disabled:opacity-40"
      >
        {updating ? 'Updating…' : 'Apply Status'}
      </button>
    </div>
  );
};
