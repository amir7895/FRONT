import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from './LoadingSpinner';
import AccessDenied from './AccessDenied';

const ProtectedRoute = ({ allowedRoles, requireBranchMatch = false, chefOrdersOnly = false, children }) => {
  const { user, loading } = useAuth();
  const { activeBranchId } = useBranch();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <LoadingSpinner message="Checking access..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = (user.role || '').toUpperCase();
  const allowed = allowedRoles.map((r) => r.toUpperCase());

  if (!allowed.includes(role)) {
    return <AccessDenied />;
  }

  // CHEF role: only allow orders/KDS pages
  if (role === 'CHEF' && !chefOrdersOnly) {
    return <AccessDenied message="CHEF role can only access Orders. Access to this page is restricted." />;
  }

  if (requireBranchMatch && role !== 'ADMIN') {
    const userBranch = Number(user.branchId);
    const activeBranch = activeBranchId != null ? Number(activeBranchId) : null;
    if (!userBranch || !activeBranch || userBranch !== activeBranch) {
      return <AccessDenied message="Switch to your assigned branch to view this page." />;
    }
  }

  return children;
};

export default ProtectedRoute;
