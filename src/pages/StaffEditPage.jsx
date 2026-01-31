import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, ArrowLeft, AlertTriangle, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranch } from '../context/BranchContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getTestBranchStaff, updateTestStaff } from '../services/testApi';
import AccessDenied from '../components/AccessDenied';

const StaffEditPage = () => {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const staffId = searchParams.get('id');

  const [staff, setStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    role: 'CHEF',
    email: '',
    phone: '',
    active: true,
    hourlyRate: '',
    notes: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect to login if not authenticated
  if (!user) {
    navigate('/login');
    return null;
  }

  // Role-based access check
  if (!['MANAGER', 'ADMIN'].includes(user.role)) {
    return <AccessDenied message="You must be a Manager or Admin to access this page." />;
  }

  const branchMismatch = user.role === 'MANAGER' && activeBranchId && Number(activeBranchId) !== Number(user.branchId);
  if (branchMismatch) {
    return <AccessDenied message="Managers can only edit staff in their own branch." />;
  }

  useEffect(() => {
    const fetchStaffMember = async () => {
      if (!staffId || !activeBranchId) {
        setError('No staff ID or branch selected');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        // Fetch all staff and find the specific member
        const staffList = await getTestBranchStaff(activeBranchId, user.token);
        const foundStaff = staffList.find(s => s.id === parseInt(staffId));
        
        if (foundStaff) {
          setStaff(foundStaff);
          setFormData({
            name: foundStaff.name || '',
            role: foundStaff.role || 'CHEF',
            email: foundStaff.email || '',
            phone: foundStaff.phone || '',
            active: foundStaff.active !== false,
            hourlyRate: foundStaff.hourlyRate || '',
            notes: foundStaff.notes || ''
          });
        } else {
          setError('Staff member not found');
        }
      } catch (err) {
        console.error('Fetch staff member error:', err);
        setError(err.response?.data?.message || 'Failed to load staff member');
      } finally {
        setLoading(false);
      }
    };

    fetchStaffMember();
  }, [staffId, activeBranchId, user?.token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        role: formData.role,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        active: formData.active,
        hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : null,
        notes: formData.notes.trim() || null
      };

      await updateTestStaff(staffId, payload, user.token);
      setSuccess('Staff member updated successfully!');
      
      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate('/staff');
      }, 1500);
    } catch (err) {
      console.error('Update staff error:', err);
      setError(err.response?.data?.message || 'Failed to update staff member');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <LoadingSpinner />
      </div>
    );
  }

  const isAdmin = user.role === 'ADMIN';
  const roleOptions = isAdmin
    ? ['CHEF', 'SERVER', 'HOST', 'BARTENDER', 'RUNNER', 'MANAGER', 'STAFF']
    : ['CHEF', 'SERVER', 'HOST', 'BARTENDER', 'RUNNER', 'STAFF'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-12 px-4 sm:px-6 lg:px-8 pt-28">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/staff')}
            className="flex items-center space-x-2 text-[#FFD54F] hover:text-yellow-400 transition-colors mb-4 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Staff Management</span>
          </button>
          <div className="flex items-center space-x-3">
            <UserCheck className="w-8 h-8 text-[#FFD54F]" />
            <h1 className="text-4xl font-bold text-[#FFD54F]">Edit Staff Member</h1>
          </div>
          <p className="text-gray-400 mt-2">Update staff details and permissions</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg animate-pulse">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-green-400" />
              <p className="text-green-400">{success}</p>
            </div>
          </div>
        )}

        {/* Edit Form */}
        {staff && (
          <form onSubmit={handleSubmit} className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 rounded-2xl p-8 shadow-2xl">
            {/* Staff Info Header */}
            <div className="mb-6 pb-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#FFD54F] mb-1">
                    {staff.name}
                  </h2>
                  <p className="text-sm text-gray-400">ID: {staff.id} • Branch ID: {staff.branchId}</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  staff.active 
                    ? 'bg-green-500/20 border border-green-500/50 text-green-400' 
                    : 'bg-gray-500/20 border border-gray-500/50 text-gray-400'
                }`}>
                  {staff.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {/* Name Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g., John Doe"
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all"
              />
            </div>

            {/* Role Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Role <span className="text-red-400">*</span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                disabled={!isAdmin}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all disabled:opacity-60"
              >
                {roleOptions.map((option) => (
                  <option key={option} value={option}>{option.charAt(0) + option.slice(1).toLowerCase()}</option>
                ))}
              </select>
              {!isAdmin && <p className="text-xs text-gray-500 mt-1">Managers cannot change staff roles.</p>}
              {isAdmin && <p className="text-xs text-gray-500 mt-1">Select the staff member's primary role</p>}
            </div>

            {/* Email Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., staff@steakz.com"
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">Optional contact email</p>
            </div>

            {/* Phone Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g., +1 (555) 123-4567"
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">Optional contact phone</p>
            </div>

            {/* Hourly Rate Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Hourly Rate (USD)
              </label>
              <input
                type="number"
                name="hourlyRate"
                value={formData.hourlyRate}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="e.g., 15.50"
                disabled={!isAdmin}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all disabled:opacity-60"
              />
              <p className="text-xs text-gray-500 mt-1">{isAdmin ? 'Optional compensation rate' : 'Managers cannot edit compensation settings'}</p>
            </div>

            {/* Notes Field */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#FFD54F] mb-2">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Additional notes or comments..."
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#FFD54F] focus:ring-2 focus:ring-[#FFD54F]/50 transition-all resize-none"
              />
            </div>

            {/* Active Status Toggle */}
            <div className="mb-8 p-4 bg-gray-900/50 border border-gray-700 rounded-lg">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center space-x-3">
                  <UserCheck className="w-5 h-5 text-[#FFD54F]" />
                  <div>
                    <span className="block text-sm font-semibold text-[#FFD54F]">Active Status</span>
                    <span className="block text-xs text-gray-500">Enable or disable this staff member</span>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    name="active"
                    checked={formData.active}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FFD54F]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-[#FFD54F] peer-checked:to-yellow-600"></div>
                </div>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-[#FFD54F] to-yellow-600 text-black font-bold rounded-lg hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/staff')}
                disabled={saving}
                className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default StaffEditPage;
