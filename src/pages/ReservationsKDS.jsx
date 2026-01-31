import React from 'react';
import { CalendarDays, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getReservations, updateReservationStatus } from '../services/api';
import { mapBackendReservationsToUI } from '../utils/reservationMapper';

const ReservationsKDS = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (!['STAFF','MANAGER','ADMIN'].includes(role)) {
    return <div className="pt-28 px-6 text-center text-red-400">Access denied</div>;
  }

  const [reservations, setReservations] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [autoRefresh, setAutoRefresh] = React.useState(true);

  const fetchReservations = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          const branchId = activeBranchId || user.branchId || 1;
          const backendRes = await getReservations(branchId, user.token);
          setReservations(mapBackendReservationsToUI(backendRes));
        } catch (e) {
          console.warn('KDS reservations fetch failed, fallback to mock:', e?.message || e);
          setReservations([]);
        }
      } else {
        setReservations([]);
      }
    } catch (err) {
      console.error('KDS reservations fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchReservations();
    const interval = autoRefresh ? setInterval(() => fetchReservations(false), 4000) : null;
    return () => interval && clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, user?.branchId, user?.token, activeBranchId]);

  const grouped = React.useMemo(() => {
    const by = { pending: [], confirmed: [], completed: [], cancelled: [] };
    for (const r of reservations) {
      const s = (r.status || '').toLowerCase();
      if (by[s]) by[s].push(r);
    }
    return by;
  }, [reservations]);

  const handleStatusUpdate = async (reservationId, nextStatus) => {
    const useLive = localStorage.getItem('useLiveAPI') === 'true';
    if (!useLive || !user?.token) return;
    try {
      await updateReservationStatus(reservationId, nextStatus.toUpperCase(), user.token);
      fetchReservations(false);
    } catch (e) {
      console.error('Update reservation status failed:', e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <LoadingSpinner size="lg" message="Loading reservations..." />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gradient-gold flex items-center gap-3">
            <CalendarDays className="w-8 h-8 text-[#FFD54F]"/>
            Reservations Dashboard
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => { setRefreshing(true); fetchReservations(false); }}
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <ResColumn title="Pending" icon={<Clock className="w-5 h-5 text-orange-400" />} reservations={grouped.pending} onUpdate={handleStatusUpdate} />
          <ResColumn title="Confirmed" icon={<CheckCircle className="w-5 h-5 text-green-400" />} reservations={grouped.confirmed} onUpdate={handleStatusUpdate} />
          <ResColumn title="Completed" icon={<CheckCircle className="w-5 h-5 text-blue-400" />} reservations={grouped.completed} onUpdate={handleStatusUpdate} />
          <ResColumn title="Cancelled" icon={<XCircle className="w-5 h-5 text-red-400" />} reservations={grouped.cancelled} onUpdate={handleStatusUpdate} />
        </div>
      </div>
    </div>
  );
};

export default ReservationsKDS;

const ResColumn = ({ title, icon, reservations, onUpdate }) => {
  return (
    <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-4">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-xl font-semibold text-white">{title} <span className="text-gray-400 text-sm">({reservations.length})</span></h2>
      </div>
      <div className="space-y-4">
        {reservations.map(res => (
          <div key={res.id} className="rounded-lg border border-gray-700 p-4 bg-black/30">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[#FFD54F] font-semibold">Res #{res.id}</div>
              <div className="text-gray-400 text-xs">{new Date(res.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="space-y-1 text-sm text-gray-300 mb-3">
              <p><strong>Date:</strong> {res.date}</p>
              <p><strong>Time:</strong> {res.time}</p>
              <p><strong>Guests:</strong> {res.guests}</p>
              <p className="text-gray-500">{res.userName}</p>
              {res.notes && <p className="text-gray-500 italic text-xs">{res.notes}</p>}
            </div>
            <ResActions reservation={res} onUpdate={onUpdate} />
          </div>
        ))}
        {reservations.length === 0 && (
          <div className="text-gray-500 text-sm">No reservations.</div>
        )}
      </div>
    </div>
  );
};

const ResActions = ({ reservation, onUpdate }) => {
  const [updating, setUpdating] = React.useState(false);
  const [next, setNext] = React.useState(reservation.status);
  const statuses = ['pending','confirmed','completed','cancelled'];

  const apply = async () => {
    setUpdating(true);
    try { await onUpdate(reservation.id, next); } finally { setUpdating(false); }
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
        disabled={updating || next === reservation.status}
        className="text-xs px-2 py-1 rounded bg-white/5 border border-gray-600 hover:border-[#FFD54F] disabled:opacity-40"
      >
        {updating ? 'Updating…' : 'Apply'}
      </button>
    </div>
  );
};
