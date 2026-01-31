import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';

const FeedbackModerationPage = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const role = (user?.role || 'CUSTOMER').toUpperCase();
  if (!['STAFF','MANAGER','ADMIN'].includes(role)) {
    return <div className="pt-28 px-6 text-center text-red-400">Access denied</div>;
  }
  return (
    <div className="pt-28 px-6 min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gradient-gold flex items-center gap-3"><MessageSquare className="w-8 h-8 text-[#FFD54F]"/>Feedback Reply</h1>
        <p className="text-gray-400 mt-2">Moderate and reply to feedback (placeholder). Branch: {activeBranchId || user?.branchId}</p>
      </div>
    </div>
  );
};
export default FeedbackModerationPage;
