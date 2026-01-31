// Multi-Branch Enhancement
import React from 'react';
import { useBranch } from '../context/BranchContext';

// Multi-Branch Enhancement: A minimal, un-wired branch selector component
const BranchSelector = ({ className = '' }) => {
  const { branches = [], activeBranchId, setActiveBranchId } = useBranch();

  console.log('[Multi-Branch Enhancement] BranchSelector branches:', branches);
  return (
    <select
      className={className}
      value={activeBranchId || ''}
      onChange={(e) => setActiveBranchId(parseInt(e.target.value) || null)}
    >
      <option value="">Select Branch</option>
      {branches.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name} {b.city ? `- ${b.city}` : ''} {b.country ? `(${b.country})` : ''}
        </option>
      ))}
    </select>
  );
};

export default BranchSelector;
