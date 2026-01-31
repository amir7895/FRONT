import React from 'react';
import { ShieldOff } from 'lucide-react';

const AccessDenied = ({ title = 'Access Denied', message = 'You do not have permission to view this page.', action }) => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center pt-20 px-4">
      <div className="text-center space-y-4 bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-gray-800 rounded-2xl p-10 shadow-2xl max-w-lg w-full">
        <ShieldOff className="w-16 h-16 text-red-400 mx-auto" />
        <h2 className="text-2xl font-bold text-[#FFD54F]">{title}</h2>
        <p className="text-gray-400">{message}</p>
        {action}
      </div>
    </div>
  );
};

export default AccessDenied;
