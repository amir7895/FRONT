// Multi-Branch Enhancement
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
// Multi-Branch Enhancement
import { useAuth } from './AuthContext';
import { getUserActiveBranch, setUserActiveBranch, listBranches } from '../services/api';

// Multi-Branch Enhancement: BranchContext provides activeBranchId and list of branches
const BranchContext = createContext({
  activeBranchId: null,
  setActiveBranchId: () => {},
  branches: [],
  refreshBranches: async () => {}
});

export const BranchProvider = ({ children }) => {
  const { user } = useAuth();
  const [activeBranchId, setActiveBranchId] = useState(() => {
    try { return parseInt(localStorage.getItem('activeBranchId')) || null; } catch { return null; }
  });
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Placeholder fetch; actual implementation will use listBranches API client
  const refreshBranches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!user?.token) {
        setBranches([]);
      } else {
        console.info('[Multi-Branch Enhancement] Fetching branches from server...');
        const data = await listBranches(user.token);
        setBranches(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      setError(e.message || 'Failed to load branches');
    } finally {
      setLoading(false);
    }
  }, [user?.token]);

  useEffect(() => {
    if (activeBranchId) {
      try { localStorage.setItem('activeBranchId', String(activeBranchId)); } catch {}
    }
  }, [activeBranchId]);

  // Multi-Branch Enhancement: on user login, fetch persisted active branch
  useEffect(() => {
    (async () => {
      try {
        if (!user?.id || !user?.token) return;
        const role = (user?.role || '').toString().toUpperCase();
        // Lock staff/manager/chef to their assigned branch; customers can choose
        if (['STAFF', 'MANAGER', 'CHEF'].includes(role)) {
          const forced = user?.branchId ? Number(user.branchId) : null;
          if (forced) {
            setActiveBranchId(forced);
            return;
          }
        }
        if (role === 'CUSTOMER') {
          const preferred = user?.branchId ? Number(user.branchId) : null;
          if (preferred && !activeBranchId) {
            setActiveBranchId(preferred);
          }
        }
        console.info('[Multi-Branch Enhancement] Fetching server-persisted active branch for user', user.id);
        const res = await getUserActiveBranch(user.id, user.token);
        if (res?.activeBranchId) setActiveBranchId(res.activeBranchId);
      } catch (e) {
        console.warn('[Multi-Branch Enhancement] Could not fetch active branch from server', e?.message);
      }
    })();
  }, [user?.id, user?.token]);

  // Multi-Branch Enhancement: fetch branches when user/token changes
  useEffect(() => {
    if (!user?.token) return;
    refreshBranches();
  }, [user?.token, refreshBranches]);

  // Multi-Branch Enhancement: server-persist change function wrapper
  const setActiveBranchPersisted = useCallback(async (id) => {
    setActiveBranchId(id || null);
    try {
      if (user?.id && user?.token && id) {
        console.info('[Multi-Branch Enhancement] Persisting active branch to server', id);
        await setUserActiveBranch(user.id, id, user.token);
      }
    } catch (e) {
      console.error('[Multi-Branch Enhancement] Failed to persist active branch', e?.message);
    }
  }, [user?.id, user?.token]);

  const value = { activeBranchId, setActiveBranchId: setActiveBranchPersisted, branches, refreshBranches, loading, error };
  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
};

export const useBranch = () => useContext(BranchContext);
