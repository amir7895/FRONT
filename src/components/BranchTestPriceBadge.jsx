// SAFE TEST ONLY / Multi-Branch Enhancement
// Displays branch-specific override price for a menu item if available.
import React from 'react';

const BranchTestPriceBadge = ({ menuItem, branchPrices }) => {
  if (!menuItem) return null;
  const override = branchPrices?.find(p => p.menuItemId === menuItem.id && p.active);
  if (!override) return null;
  return (
    <span className="ml-2 inline-block px-2 py-1 text-xs rounded bg-purple-700/60 border border-purple-400" title="Branch-specific test price override">
      Test Price: {override.overridePrice.toFixed(2)}{override.currency ? ` ${override.currency}` : ''}
    </span>
  );
};

export default BranchTestPriceBadge;
