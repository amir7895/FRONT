import React from 'react';
import { Monitor, RefreshCw, ChefHat, Package, Truck, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AccessDenied from '../components/AccessDenied';
import { getOrders, updateOrderStatus } from '../services/api';
import { mockGetOrders } from '../utils/mockAPI';
import { mapBackendOrdersToUI } from '../utils/orderMapper';

const OrdersKDS = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  const isStaff = role === 'STAFF';
  if (!['STAFF','MANAGER','ADMIN','CHEF'].includes(role)) {
    return <AccessDenied />;
  }

  const [orders, setOrders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [autoRefresh, setAutoRefresh] = React.useState(true);

  const fetchOrders = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      const branchId = activeBranchId || user?.branchId;
      if (!branchId) {
        setOrders([]);
        return;
      }
      if (useLive && user?.token) {
        try {
          const backendOrders = await getOrders(branchId, user.token);
          setOrders(mapBackendOrdersToUI(backendOrders));
        } catch (e) {
          console.warn('KDS backend fetch failed, falling back to mock:', e?.message || e);
          const data = await mockGetOrders(null); // all mock orders
          setOrders(data);
        }
      } else {
        const data = await mockGetOrders(null);
        setOrders(data);
      }
    } catch (err) {
      console.error('KDS fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchOrders();
    const interval = autoRefresh ? setInterval(() => fetchOrders(false), 4000) : null;
    return () => interval && clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, user?.branchId, user?.token, activeBranchId]);

  const grouped = React.useMemo(() => {
    const by = { pending: [], inprogress: [], ready: [] };
    for (const o of orders) {
      const s = (o.status || '').toLowerCase();
      if (s === 'pending') by.pending.push(o);
      else if (s === 'ready') by.ready.push(o);
      else if (['preparing','delivering'].includes(s)) by.inprogress.push(o);
    }
    return by;
  }, [orders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    if (isStaff) return; // STAFF can view only
    const useLive = localStorage.getItem('useLiveAPI') === 'true';
    if (!useLive || !user?.token) return; // live-only updates
    try {
      await updateOrderStatus(orderId, nextStatus.toUpperCase(), user.token);
      fetchOrders(false);
    } catch (e) {
      console.error('Update status failed:', e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <LoadingSpinner size="lg" message="Loading orders..." />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gradient-gold flex items-center gap-3">
            <Monitor className="w-8 h-8 text-[#FFD54F]"/>
            Kitchen Display System
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => { setRefreshing(true); fetchOrders(false); }}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg transition-all hover:scale-105 disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 text-[#FFD54F] ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-gray-300">Refresh</span>
            </button>
            <button
              onClick={() => setAutoRefresh(v => !v)}
              className={`px-4 py-2 rounded-lg transition-all ${autoRefresh ? 'gradient-gold text-black' : 'bg-white/5 border border-gray-700 text-gray-300'}`}
            >
              {autoRefresh ? 'Live Updates ON' : 'Live Updates OFF'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <KDSColumn title="Pending" icon={<ChefHat className="w-5 h-5 text-orange-400" />} orders={grouped.pending} onUpdate={handleStatusUpdate} readOnly={isStaff} />
          <KDSColumn title="In Progress" icon={<Truck className="w-5 h-5 text-blue-400" />} orders={grouped.inprogress} onUpdate={handleStatusUpdate} readOnly={isStaff} />
          <KDSColumn title="Ready" icon={<Package className="w-5 h-5 text-purple-400" />} orders={grouped.ready} onUpdate={handleStatusUpdate} readOnly={isStaff} />
        </div>
      </div>
    </div>
  );
};

export default OrdersKDS;

const KDSColumn = ({ title, icon, orders, onUpdate, readOnly }) => {
  return (
    <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-4">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-xl font-semibold text-white">{title} <span className="text-gray-400 text-sm">({orders.length})</span></h2>
      </div>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="rounded-lg border border-gray-700 p-4 bg-black/30">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[#FFD54F] font-semibold">Order #{order.id}</div>
              <div className="text-gray-400 text-sm">{new Date(order.date).toLocaleTimeString()}</div>
            </div>
            <div className="space-y-1 mb-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm text-gray-300">
                  <span>{item.quantity}× {item.name}</span>
                  <span className="text-[#FFD54F]">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white font-bold">${order.total.toFixed(2)}</span>
              <KDSActions order={order} onUpdate={onUpdate} readOnly={readOnly} />
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-gray-500 text-sm">No orders in this column.</div>
        )}
      </div>
    </div>
  );
};

const KDSActions = ({ order, onUpdate, readOnly }) => {
  const [updating, setUpdating] = React.useState(false);
  const [next, setNext] = React.useState(order.status);
  const statuses = ['pending','preparing','ready','delivering','completed','cancelled'];

  if (readOnly) {
    return (
      <span className="text-xs text-gray-300">Status: {order.status}</span>
    );
  }

  const apply = async () => {
    setUpdating(true);
    try { await onUpdate(order.id, next); } finally { setUpdating(false); }
  };

  const quickNext = () => {
    const flow = ['pending','preparing','ready','delivering','completed'];
    const i = flow.indexOf(order.status);
    const n = flow[Math.min(flow.length - 1, i + 1)] || order.status;
    setNext(n);
    apply();
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={next}
        onChange={e => setNext(e.target.value)}
        className="bg-black/40 border border-gray-600 text-xs rounded px-2 py-1 focus:border-[#FFD54F]"
      >
        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <button
        onClick={apply}
        disabled={updating || next === order.status}
        className="text-xs px-2 py-1 rounded bg-white/5 border border-gray-600 hover:border-[#FFD54F] disabled:opacity-40"
      >
        {updating ? 'Updating…' : 'Apply'}
      </button>
      <button
        onClick={quickNext}
        disabled={updating || order.status === 'completed'}
        className="text-xs px-2 py-1 rounded gradient-gold text-black flex items-center gap-1 disabled:opacity-40"
        title="Advance to next stage"
      >
        <CheckCircle className="w-3 h-3"/> Next
      </button>
    </div>
  );
};
