import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send, RefreshCw, Trash2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import { getFeedback, replyToFeedback, approveFeedback, deleteFeedback } from '../services/api';
import { mapBackendFeedbacksToUI } from '../utils/feedbackMapper';
import LoadingSpinner from '../components/LoadingSpinner';

const FeedbackKDS = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyTexts, setReplyTexts] = useState({});
  const [sendingReply, setSendingReply] = useState({});
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [approving, setApproving] = useState({});
  const [deleting, setDeleting] = useState({});
  const [successMessages, setSuccessMessages] = useState({});

  // Role check
  if (!user || !['STAFF', 'MANAGER', 'ADMIN'].includes(user.role)) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center text-red-400 text-xl">Access denied. Staff, Manager, or Admin role required.</div>
      </div>
    );
  }

  const fetchFeedback = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          const branchId = activeBranchId || user.branchId || 1;
          const backendFb = await getFeedback(branchId, user.token);
          setFeedback(mapBackendFeedbacksToUI(backendFb));
        } catch (e) {
          console.warn('Feedback fetch failed:', e?.message || e);
          setFeedback([]);
        }
      } else {
        setFeedback([]);
      }
    } catch (err) {
      console.error('Fetch feedback error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
    const interval = autoRefresh ? setInterval(() => fetchFeedback(false), 4000) : null;
    return () => interval && clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, user?.token, activeBranchId]);

  const handleReplySubmit = async (feedbackId) => {
    const replyText = replyTexts[feedbackId]?.trim();
    if (!replyText) return;

    setSendingReply(prev => ({ ...prev, [feedbackId]: true }));
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        try {
          await replyToFeedback(feedbackId, replyText, user.token);
        } catch (e) {
          console.warn('Reply to feedback failed:', e?.message || e);
        }
      }
  // Optimistically update UI
  setFeedback(prev => prev.map(f => f.id === feedbackId ? { ...f, reply: replyText } : f));
  // Clear reply text and refetch
  setReplyTexts(prev => ({ ...prev, [feedbackId]: '' }));
  fetchFeedback(false);
    } catch (err) {
      console.error('Reply error:', err);
    } finally {
      setSendingReply(prev => ({ ...prev, [feedbackId]: false }));
    }
  };

  const showSuccess = (id, msg) => {
    setSuccessMessages(prev => ({ ...prev, [id]: msg }));
    setTimeout(() => setSuccessMessages(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    }), 2500);
  };

  const handleApprove = async (feedbackId) => {
    setApproving(prev => ({ ...prev, [feedbackId]: true }));
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        await approveFeedback(feedbackId, user.token);
      }
      showSuccess(feedbackId, 'Approved');
    } catch (e) {
      console.warn('Approve failed:', e?.message || e);
    } finally {
      setApproving(prev => ({ ...prev, [feedbackId]: false }));
      fetchFeedback(false);
    }
  };

  const handleDelete = async (feedbackId) => {
    if (!window.confirm('Delete this feedback?')) return;
    setDeleting(prev => ({ ...prev, [feedbackId]: true }));
    try {
      const useLive = localStorage.getItem('useLiveAPI') === 'true';
      if (useLive && user?.token) {
        await deleteFeedback(feedbackId, user.token);
      }
      // Remove from UI immediately
      setFeedback(prev => prev.filter(f => f.id !== feedbackId));
      showSuccess(feedbackId, 'Deleted');
    } catch (e) {
      console.warn('Delete failed:', e?.message || e);
    } finally {
      setDeleting(prev => ({ ...prev, [feedbackId]: false }));
      // No need to refetch immediately; auto-refresh will pick it up
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-10 h-10 text-[#FFD54F]" />
            <h1 className="text-3xl font-bold text-gradient-gold">Feedback Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-400">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              Auto-refresh
            </label>
            <button
              onClick={() => fetchFeedback(true)}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-gray-700 hover:border-[#FFD54F] rounded-lg transition-all"
              disabled={loading}
            >
              <RefreshCw className={`w-5 h-5 text-[#FFD54F] ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loading && <LoadingSpinner message="Loading feedback..." />}
        
        {!loading && feedback.length === 0 && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center text-gray-400">
            No feedback to display.
          </div>
        )}

        {!loading && (feedback?.length || 0) > 0 && (
          <div className="space-y-4">
            {(feedback || []).map(fb => (
              <div key={fb.id} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700/50 p-6 shadow-lg">
                {/* per-card success message */}
                {successMessages[fb.id] && (
                  <div className="mb-3 p-2 bg-green-500/10 border border-green-500/30 rounded flex items-center gap-2 text-green-300 text-sm">
                    <CheckCircle className="w-4 h-4" /> {successMessages[fb.id]}
                  </div>
                )}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[#FFD54F] font-bold text-lg">Feedback #{fb.id}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: fb.rating }, (_, i) => (
                          <Star key={i} className="w-5 h-5 fill-[#FFD54F] text-[#FFD54F]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm">
                      {fb.userName || 'Customer'} {fb.userEmail ? `• ${fb.userEmail}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {fb.createdAt ? new Date(fb.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>

                <div className="mb-4">
                  <p className="text-white">{fb.comment}</p>
                </div>

                {fb.reply ? (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-4">
                    <p className="text-green-300 text-sm">
                      <strong>Your Reply:</strong> {fb.reply}
                    </p>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your reply..."
                      value={replyTexts[fb.id] || ''}
                      onChange={(e) => setReplyTexts(prev => ({ ...prev, [fb.id]: e.target.value }))}
                      className="flex-1 px-3 py-2 bg-black/40 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-[#FFD54F] transition-colors"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleReplySubmit(fb.id);
                        }
                      }}
                    />
                    <button
                      onClick={() => handleReplySubmit(fb.id)}
                      disabled={!replyTexts[fb.id]?.trim() || sendingReply[fb.id]}
                      className="px-4 py-2 gradient-gold text-black font-semibold rounded-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      {sendingReply[fb.id] ? 'Sending...' : 'Reply'}
                    </button>
                  </div>
                )}

                {/* actions */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    onClick={() => handleApprove(fb.id)}
                    disabled={approving[fb.id]}
                    className="px-4 py-2 bg-green-500/20 border border-green-500/40 text-green-300 rounded-lg hover:bg-green-500/30 transition disabled:opacity-50"
                  >
                    {approving[fb.id] ? 'Approving…' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleDelete(fb.id)}
                    disabled={deleting[fb.id]}
                    className="px-4 py-2 bg-red-500/20 border border-red-500/40 text-red-300 rounded-lg hover:bg-red-500/30 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> {deleting[fb.id] ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackKDS;
