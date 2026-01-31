import React from 'react';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ReservationsDashboard = () => {
  const { user } = useAuth();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (!['STAFF','MANAGER','ADMIN'].includes(role)) {
    return <div className="pt-28 px-6 text-center text-red-400">Access denied</div>;
  }
  return (
    <div className="pt-28 px-6 min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gradient-gold flex items-center gap-3"><CalendarDays className="w-8 h-8 text-[#FFD54F]"/>Reservations Dashboard</h1>
        <p className="text-gray-400 mt-2">Manage and monitor branch reservations (placeholder).</p>
      </div>
    </div>
  );
};
export default ReservationsDashboard;
