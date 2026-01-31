import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Edit, Trash2, AlertTriangle, RefreshCw, UserCheck, X, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import AccessDenied from '../components/AccessDenied';
import LoadingSpinner from '../components/LoadingSpinner';
import { getStaffByBranch } from '../services/api';

const StaffManagementPage = () => {
  const { user } = useAuth();
  const { activeBranchId, branches } = useBranch();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [addUserForm, setAddUserForm] = useState({
    email: '',
    password: '',
    role: 'STAFF',
    branchId: activeBranchId || ''
  });
  const [addUserLoading, setAddUserLoading] = useState(false);
  const [addUserError, setAddUserError] = useState('');
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [resetPasswordUserId, setResetPasswordUserId] = useState(null);
  const [resetPasswordForm, setResetPasswordForm] = useState('');
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
  const [resetPasswordError, setResetPasswordError] = useState('');

  // Role-based access check
  if (!user || !['MANAGER', 'ADMIN'].includes(user.role)) {
    return <AccessDenied message="You must be a Manager or Admin to access this page." />;
  }

  const branchMismatch = user.role === 'MANAGER' && activeBranchId && Number(activeBranchId) !== Number(user.branchId);
  if (branchMismatch) {
    return <AccessDenied message="Managers can only manage staff for their assigned branch." />;
  }

  const fetchStaff = async () => {
    // Use activeBranchId if available; fall back to user.branchId for non-admins
    const branchIdToFetch = activeBranchId || user?.branchId;
    if (!branchIdToFetch) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      // Fetch real staff (MANAGER, CHEF, STAFF users) from backend
      const data = await getStaffByBranch(branchIdToFetch, user.token);
      // Map backend User objects to display format
      const mapped = data.map((u) => ({
        id: u.id,
        name: u.email,
        email: u.email,
        role: u.role,
        phone: '',
        active: true
      }));
      setStaff(mapped);
    } catch (err) {
      console.error('Fetch staff error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [activeBranchId, user?.branchId, user?.token]);

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await deleteTestStaff(id, user.token);
      await fetchStaff();
      setDeleteId(null);
    } catch (err) {
      console.error('Delete staff error:', err);
      setError(err.response?.data?.message || 'Failed to delete staff member');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddUserError('');
    
    if (!addUserForm.email || !addUserForm.password || !addUserForm.role || !addUserForm.branchId) {
      setAddUserError('All fields are required');
      return;
    }

    setAddUserLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          email: addUserForm.email,
          password: addUserForm.password,
          role: addUserForm.role,
          branchId: parseInt(addUserForm.branchId)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create staff');
      }

      const data = await response.json();
      console.info('Staff created:', data.user);

      // Optimistically append to table (no full refresh)
      const appended = {
        id: data.user.id,
        name: data.user.email,
        role: data.user.role,
        email: data.user.email,
        phone: '',
        active: true
      };
      setStaff((prev) => [...prev, appended]);

      // Reset form and close modal
      setAddUserForm({
        email: '',
        password: '',
        role: 'STAFF',
        branchId: activeBranchId || ''
      });
      setShowAddUserModal(false);
    } catch (err) {
      console.error('Add user error:', err);
      setAddUserError(err.message || 'Failed to create staff');
    } finally {
      setAddUserLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetPasswordError('');

    if (!resetPasswordForm || resetPasswordForm.length < 3) {
      setResetPasswordError('Password must be at least 3 characters');
      return;
    }

    setResetPasswordLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/admin/staff/${resetPasswordUserId}/reset-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ password: resetPasswordForm })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reset password');
      }

      console.info('Password reset successfully');
      setShowResetPasswordModal(false);
      setResetPasswordForm('');
      setResetPasswordUserId(null);
      await fetchStaff();
    } catch (err) {
      console.error('Reset password error:', err);
      setResetPasswordError(err.message || 'Failed to reset password');
    } finally {
      setResetPasswordLoading(false);
    }
  };

  if (loading && staff.length === 0) {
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
        <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Users className="w-8 h-8 text-[#FFD54F]" />
              <h1 className="text-4xl font-bold text-[#FFD54F]">Staff Management</h1>
            </div>
            <p className="text-gray-400">Manage staff roles and access</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchStaff}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            {isAdmin && (
              <button
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform"
              >
                <Plus className="w-4 h-4" />
                <span>Add Staff</span>
              </button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Staff Table */}
        {!activeBranchId ? (
          <div className="text-center py-16">
            <Users className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Please select a branch to view staff</p>
          </div>
        ) : staff.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No staff registered</h3>
            <p className="text-gray-500 mb-6">Add staff members to manage your team</p>
            {isAdmin && (
              <button
                onClick={() => setShowAddUserModal(true)}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform"
              >
                <Plus className="w-5 h-5" />
                <span>Add First Staff Member</span>
              </button>
            )}
          </div>
        ) : (
          <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-900/90 to-gray-800/90 border-b border-gray-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#FFD54F] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member, index) => (
                    <tr 
                      key={member.id} 
                      className={`border-b border-gray-700/30 hover:bg-gradient-to-r hover:from-gray-700/30 hover:to-gray-800/30 transition-all duration-200 ${
                        index % 2 === 0 ? 'bg-gray-800/20' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <UserCheck className="w-5 h-5 text-[#FFD54F]" />
                          <span className="text-gray-200 font-medium">{member.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-500/20 border border-blue-500/50 text-blue-300 rounded-full text-xs font-semibold">
                          {member.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">{member.email || 'N/A'}</td>
                      <td className="px-6 py-4 text-gray-400">{member.phone || 'N/A'}</td>
                      <td className="px-6 py-4">
                        {member.active ? (
                          <span className="inline-flex items-center px-3 py-1 bg-green-500/20 border border-green-500/50 text-green-400 rounded-full text-xs font-semibold">
                            ✓ Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 bg-gray-500/20 border border-gray-500/50 text-gray-400 rounded-full text-xs font-semibold">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          {/* Manager can only READ, not edit */}
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => navigate(`/staff/edit?id=${member.id}`)}
                                className="flex items-center space-x-1 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                                <span className="text-sm">Edit</span>
                              </button>
                              <button
                                onClick={() => {
                                  setResetPasswordUserId(member.id);
                                  setShowResetPasswordModal(true);
                                }}
                                className="flex items-center space-x-1 px-3 py-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors"
                              >
                                <Key className="w-4 h-4" />
                                <span className="text-sm">Reset Password</span>
                              </button>
                              <button
                                onClick={() => setDeleteId(member.id)}
                                className="flex items-center space-x-1 px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span className="text-sm">Delete</span>
                              </button>
                            </>
                          )}
                          {/* Manager: Read-only badge */}
                          {!isAdmin && (
                            <span className="inline-flex items-center px-3 py-1 bg-amber-500/20 border border-amber-500/50 text-amber-400 rounded-full text-xs font-semibold">
                              🔒 Read-only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-red-500/50 rounded-2xl p-8 max-w-md w-full shadow-2xl">
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
                <h3 className="text-2xl font-bold text-red-400">Confirm Deletion</h3>
              </div>
              <p className="text-gray-300 mb-6">
                Are you sure you want to delete this staff member? This action cannot be undone.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => handleDelete(deleteId)}
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-700 text-white font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
                >
                  {loading ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 px-4 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Staff Modal - ADMIN ONLY */}
        {showAddUserModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-[#FFD54F]/30 rounded-2xl p-8 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-[#FFD54F]">Add Staff</h3>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {addUserError && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{addUserError}</p>
                </div>
              )}

              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Email *</label>
                  <input
                    type="email"
                    required
                    value={addUserForm.email}
                    onChange={(e) => setAddUserForm({...addUserForm, email: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-[#FFD54F] focus:ring-1 focus:ring-[#FFD54F]"
                    placeholder="user@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Password *</label>
                  <input
                    type="password"
                    required
                    value={addUserForm.password}
                    onChange={(e) => setAddUserForm({...addUserForm, password: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-[#FFD54F] focus:ring-1 focus:ring-[#FFD54F]"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Role *</label>
                  <select
                    required
                    value={addUserForm.role}
                    onChange={(e) => setAddUserForm({...addUserForm, role: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-[#FFD54F] focus:ring-1 focus:ring-[#FFD54F]"
                  >
                    <option value="STAFF">Staff</option>
                    <option value="CHEF">Chef</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>

                {isAdmin && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Branch *</label>
                    <select
                      required
                      value={addUserForm.branchId}
                      onChange={(e) => setAddUserForm({...addUserForm, branchId: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-[#FFD54F] focus:ring-1 focus:ring-[#FFD54F]"
                    >
                      <option value="">Select a branch</option>
                      {branches && branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    disabled={addUserLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
                  >
                    {addUserLoading ? 'Creating...' : 'Create Staff'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="flex-1 px-4 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reset Password Modal - ADMIN ONLY */}
        {showResetPasswordModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-purple-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-purple-400 flex items-center gap-2">
                  <Key className="w-6 h-6" />
                  Reset Password
                </h3>
                <button
                  onClick={() => setShowResetPasswordModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {resetPasswordError && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{resetPasswordError}</p>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">New Password *</label>
                  <input
                    type="password"
                    required
                    value={resetPasswordForm}
                    onChange={(e) => setResetPasswordForm(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    placeholder="Enter new password"
                  />
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    disabled={resetPasswordLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-700 text-white font-semibold rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
                  >
                    {resetPasswordLoading ? 'Resetting...' : 'Reset Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetPasswordModal(false)}
                    className="flex-1 px-4 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default StaffManagementPage;
