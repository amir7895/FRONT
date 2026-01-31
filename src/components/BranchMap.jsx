// Multi-Branch Enhancement
import React from 'react';
import { useBranch } from '../context/BranchContext';

// Multi-Branch Enhancement: Placeholder Google Maps component (read-only)
// To integrate: Replace the simple list with actual map markers using a Maps library.
const BranchMap = ({ className = '' }) => {
  const { branches = [] } = useBranch();

  return (
    <div className={className}>
      <h3 className="font-semibold mb-2">Branch Locations</h3>
      <ul className="space-y-1 text-sm">
        {branches.length === 0 && <li>No branches loaded</li>}
        {branches.map((b) => (
          <li key={b.id}>
            {b.name}: {b.latitude ?? 'lat?'} / {b.longitude ?? 'lng?'} {b.city ? `- ${b.city}` : ''} {b.country ? `(${b.country})` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BranchMap;
