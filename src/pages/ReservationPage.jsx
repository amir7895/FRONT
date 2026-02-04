import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, MessageSquare, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { mockCreateReservation, mockCheckAvailability } from '../utils/mockAPI';
import { createReservation, getReservations } from '../services/api';
import BranchSelector from '../components/BranchSelector';
import { mapBackendReservationsToUI } from '../utils/reservationMapper';
import LoadingSpinner from '../components/LoadingSpinner';

const ReservationPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    guests: 2,
    name: '',
    email: '',
    phone: '',
    specialRequests: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [availability, setAvailability] = useState(null);
  const [myReservations, setMyReservations] = useState([]);
  const [fetchingReservations, setFetchingReservations] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const showBranchSelector = user?.role === 'CUSTOMER';

  const timeSlots = [
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
    '20:00', '20:30', '21:00', '21:30', '22:00'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const checkAvailability = async () => {
    if (formData.date && formData.time) {
      const available = await mockCheckAvailability(formData.date, formData.time);
      setAvailability(available);
    }
  };

  const fetchMyReservations = async (showLoader = true) => {
    if (!isAuthenticated || !user?.token || !activeBranchId) return;
    if (showLoader) setFetchingReservations(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          const backendRes = await getReservations(activeBranchId, user.token);
          setMyReservations(mapBackendReservationsToUI(backendRes));
        } catch (e) {
          console.warn('Reservations fetch failed, fallback to mock:', e?.message || e);
          setMyReservations([]);
        }
      } else {
        setMyReservations([]);
      }
    } catch (err) {
      console.error('Fetch reservations error:', err);
    } finally {
      setFetchingReservations(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyReservations();
      const interval = autoRefresh ? setInterval(() => fetchMyReservations(false), 3500) : null;
      return () => interval && clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, autoRefresh, user?.token, activeBranchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.date || !formData.time || !formData.name || !formData.email || !formData.phone) {
      setError('Please fill in all required fields');
      return;
    }

    if (!activeBranchId) {
      setError('Please select a branch before making a reservation');
      return;
    }

    setLoading(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          const payload = {
            branchId: activeBranchId,
            date: formData.date,
            time: formData.time,
            guests: Number(formData.guests),
            notes: formData.specialRequests,
          };
          const res = await createReservation(payload, user.token);
          if (!res?.id) throw new Error('Backend reservation creation failed');
        } catch (e) {
          console.warn('Backend create failed, fallback to mock:', e?.message || e);
          await mockCreateReservation(formData);
        }
      } else {
        await mockCreateReservation(formData);
      }
      setSuccess(true);
      fetchMyReservations(false);
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          date: '',
          time: '',
          guests: 2,
          name: '',
          email: '',
          phone: '',
          specialRequests: ''
        });
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to create reservation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full gradient-gold flex items-center justify-center">
            <Check className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-3xl font-bold text-gradient-gold">Reservation Confirmed!</h2>
          <p className="text-gray-300 text-lg">
            We've sent a confirmation email to <span className="text-[#FFD54F]">{formData.email}</span>
          </p>
          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <div className="space-y-3 text-left">
              <div className="flex justify-between">
                <span className="text-gray-400">Date:</span>
                <span className="text-white font-semibold">{formData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Time:</span>
                <span className="text-white font-semibold">{formData.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Guests:</span>
                <span className="text-white font-semibold">{formData.guests}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 gradient-gold text-black font-bold rounded-lg hover:scale-105 transition-all"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-gradient-gold">Reserve Your Table</h1>
          <p className="text-gray-400 text-lg">
            Experience luxury dining at its finest. Limited seating available.
          </p>
        </div>

        <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-3">
          {showBranchSelector && (
            <>
              <span className="text-sm font-semibold text-[#FFD54F]">Select Branch</span>
              <BranchSelector className="bg-gray-800 text-sm px-3 py-2 rounded border border-gray-700 w-full sm:w-72" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-700/50 p-8 shadow-2xl">
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {!activeBranchId && (
                <div className="p-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10">
                  <p className="text-yellow-300 text-sm">Please select a branch to continue.</p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    <Calendar className="inline w-4 h-4 mr-2" />
                    DATE *
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    onBlur={checkAvailability}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                    <Clock className="inline w-4 h-4 mr-2" />
                    TIME *
                  </label>
                  <select
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    onBlur={checkAvailability}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                    required
                  >
                    <option value="">Select time</option>
                    {timeSlots.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                  <Users className="inline w-4 h-4 mr-2" />
                  NUMBER OF GUESTS *
                </label>
                <select
                  name="guests"
                  value={formData.guests}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                  required
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                    <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
              </div>

              {availability !== null && (
                <div className={`p-4 rounded-lg border ${availability ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'}`}>
                  <p className={`text-sm ${availability ? 'text-green-400' : 'text-red-400'}`}>
                    {availability ? '✓ Available for selected date and time' : '✗ Not available - please select another time'}
                  </p>
                </div>
              )}

              <div className="border-t border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-[#FFD54F] mb-4">Contact Information</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">FULL NAME *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">EMAIL *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">PHONE *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                        placeholder="+1 (555) 000-0000"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      <MessageSquare className="inline w-4 h-4 mr-2" />
                      SPECIAL REQUESTS (Optional)
                    </label>
                    <textarea
                      name="specialRequests"
                      value={formData.specialRequests}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors resize-none"
                      placeholder="Allergies, dietary restrictions, special occasions..."
                    ></textarea>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || availability === false}
                className="w-full py-4 gradient-gold text-black font-bold text-lg rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {loading ? 'Confirming Reservation...' : 'Confirm Reservation'}
              </button>

              <p className="text-xs text-gray-500 text-center">
                By confirming, you agree to receive reservation confirmation via email
              </p>
            </form>
          </div>

          {/* My Reservations */}
          {isAuthenticated && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gradient-gold">My Reservations</h2>
                <button
                  onClick={() => fetchMyReservations(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg transition-all"
                  disabled={fetchingReservations}
                >
                  <RefreshCw className={`w-4 h-4 text-[#FFD54F] ${fetchingReservations ? 'animate-spin' : ''}`} />
                </button>
              </div>
              {fetchingReservations && <LoadingSpinner size="sm" message="Loading..." />}
              {!fetchingReservations && myReservations.length === 0 && (
                <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 text-center text-gray-400">
                  No reservations yet.
                </div>
              )}
              {!fetchingReservations && myReservations.map(res => (
                <div key={res.id} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[#FFD54F] font-semibold">Reservation #{res.id}</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${res.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : res.status === 'pending' ? 'bg-orange-500/10 text-orange-400' : 'bg-gray-500/10 text-gray-400'}`}>
                      {res.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    <p><strong>Date:</strong> {res.date}</p>
                    <p><strong>Time:</strong> {res.time}</p>
                    <p><strong>Guests:</strong> {res.guests}</p>
                    {res.notes && <p className="text-gray-500 italic">{res.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReservationPage;
