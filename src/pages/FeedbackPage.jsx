import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Send, Check, RefreshCw } from 'lucide-react';
import { mockSubmitFeedback } from '../utils/mockAPI';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { createFeedback, getFeedback } from '../services/api';
import BranchSelector from '../components/BranchSelector';
import { mapBackendFeedbacksToUI } from '../utils/feedbackMapper';
import LoadingSpinner from '../components/LoadingSpinner';

const FeedbackPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: 0,
    category: 'food',
    message: ''
  });
  const [hoveredRating, setHoveredRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [myFeedback, setMyFeedback] = useState([]);
  const [allBranchFeedback, setAllBranchFeedback] = useState([]);
  const [fetchingFeedback, setFetchingFeedback] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showAllFeedback, setShowAllFeedback] = useState(false);

  const showBranchSelector = user?.role === 'CUSTOMER';

  const categories = [
    { value: 'food', label: 'Food Quality' },
    { value: 'service', label: 'Service' },
    { value: 'ambiance', label: 'Ambiance' },
    { value: 'overall', label: 'Overall Experience' }
  ];

  const fetchMyFeedback = async (showLoader = true) => {
    if (!isAuthenticated || !user?.token || !activeBranchId) return;
    if (showLoader) setFetchingFeedback(true);
    try {
      if (user?.token) {
        try {
          const backendFb = await getFeedback(activeBranchId, user.token);
          const mappedFeedback = mapBackendFeedbacksToUI(backendFb);

          // Store all branch feedback
          setAllBranchFeedback(mappedFeedback);

          // Filter to show only current user's feedback
          const myFb = mappedFeedback.filter(fb => fb.userId === user.id);
          setMyFeedback(myFb);
        } catch (e) {
          console.warn('Feedback fetch failed, fallback to mock:', e?.message || e);
          setMyFeedback([]);
          setAllBranchFeedback([]);
        }
      } else {
        setMyFeedback([]);
        setAllBranchFeedback([]);
      }
    } catch (err) {
      console.error('Fetch feedback error:', err);
    } finally {
      setFetchingFeedback(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyFeedback();
      const interval = autoRefresh ? setInterval(() => fetchMyFeedback(false), 3500) : null;
      return () => interval && clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, autoRefresh, user?.token, activeBranchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.rating === 0) {
      alert('Please select a rating');
      return;
    }

    if (!activeBranchId) {
      alert('Please select a branch before submitting feedback');
      return;
    }

    setLoading(true);
    try {
      if (user?.token) {
        try {
          const payload = {
            branchId: activeBranchId,
            rating: formData.rating,
            comment: formData.message,
          };
          const res = await createFeedback(payload, user.token);
          if (!res?.id) throw new Error('Backend feedback creation failed');
        } catch (e) {
          console.warn('Backend create failed, fallback to mock:', e?.message || e);
          await mockSubmitFeedback(formData);
        }
      } else {
        await mockSubmitFeedback(formData);
      }
      setSuccess(true);
      fetchMyFeedback(false);
      setTimeout(() => {
        setSuccess(false);
        setFormData({ name: '', email: '', rating: 0, category: 'food', message: '' });
      }, 3000);
    } catch (error) {
      console.error('Feedback submission failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full gradient-gold flex items-center justify-center">
            <Check className="w-10 h-10 text-black" />
          </div>
          <h2 className="text-3xl font-bold text-gradient-gold">Thank You!</h2>
          <p className="text-gray-300 text-lg">Your feedback helps us improve our service</p>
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
          <MessageSquare className="w-16 h-16 mx-auto text-[#FFD54F]" />
          <h1 className="text-4xl sm:text-5xl font-bold text-gradient-gold">Share Your Experience</h1>
          <p className="text-gray-400 text-lg">
            We value your feedback and continuously strive for excellence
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
            <form onSubmit={handleSubmit} className="space-y-6">
              {!activeBranchId && (
                <div className="p-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10">
                  <p className="text-yellow-300 text-sm">Please select a branch to continue.</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-4 text-center">
                  HOW WOULD YOU RATE YOUR EXPERIENCE?
                </label>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-125"
                    >
                      <Star 
                        className={`w-12 h-12 transition-colors ${
                          star <= (hoveredRating || formData.rating)
                            ? 'fill-[#FFD54F] text-[#FFD54F]'
                            : 'text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {formData.rating > 0 && (
                  <p className="text-center mt-3 text-gray-400">
                    {formData.rating === 5 && 'Excellent! ⭐'}
                    {formData.rating === 4 && 'Great! 😊'}
                    {formData.rating === 3 && 'Good 👍'}
                    {formData.rating === 2 && 'Fair 😐'}
                    {formData.rating === 1 && 'Poor 😞'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-2">FEEDBACK CATEGORY</label>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, category: cat.value }))}
                      className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                        formData.category === cat.value
                          ? 'gradient-gold text-black'
                          : 'bg-white/5 text-gray-300 border border-gray-700 hover:border-[#FFD54F]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-2">YOUR NAME</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-2">EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#FFD54F] mb-2">YOUR FEEDBACK</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  rows="5"
                  className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors resize-none"
                  placeholder="Tell us about your experience..."
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading || formData.rating === 0}
                className="w-full py-4 gradient-gold text-black font-bold text-lg rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? 'Sending...' : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Feedback
                  </>
                )}
              </button>
            </form>
          </div>

          {/* My Feedback */}
          {isAuthenticated && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-gradient-gold">
                    {showAllFeedback ? 'All Branch Feedback' : 'My Feedback'}
                  </h2>
                  <button
                    onClick={() => setShowAllFeedback(!showAllFeedback)}
                    className="px-3 py-1 text-xs bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded transition-all text-gray-300"
                  >
                    {showAllFeedback ? 'Show Mine' : 'Show All'}
                  </button>
                </div>
                <button
                  onClick={() => fetchMyFeedback(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg transition-all"
                  disabled={fetchingFeedback}
                >
                  <RefreshCw className={`w-4 h-4 text-[#FFD54F] ${fetchingFeedback ? 'animate-spin' : ''}`} />
                </button>
              </div>
              {fetchingFeedback && <LoadingSpinner size="sm" message="Loading..." />}
              {!fetchingFeedback && (showAllFeedback ? allBranchFeedback : myFeedback).length === 0 && (
                <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 text-center text-gray-400">
                  {showAllFeedback ? 'No branch feedback yet.' : 'No feedback yet.'}
                </div>
              )}
              {!fetchingFeedback && (showAllFeedback ? allBranchFeedback : myFeedback).map(fb => (
                <div key={fb.id} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[#FFD54F] font-semibold">Feedback #{fb.id}</span>
                      {showAllFeedback && fb.userName && (
                        <span className="text-xs text-gray-400">by {fb.userName}</span>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {Array.from({length: fb.rating}, (_, i) => <Star key={i} className="w-4 h-4 fill-[#FFD54F] text-[#FFD54F]" />)}
                    </div>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    <p>{fb.comment}</p>
                    {fb.reply && (
                      <div className="mt-2 p-2 bg-green-500/10 border border-green-500/30 rounded text-green-300 text-xs">
                        <strong>Reply:</strong> {fb.reply}
                      </div>
                    )}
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

export default FeedbackPage;
