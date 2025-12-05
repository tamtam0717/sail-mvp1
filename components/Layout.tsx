import React from 'react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-stone-900 text-stone-200 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-stone-800 rounded-xl shadow-2xl overflow-hidden border border-stone-700 min-h-[600px] flex flex-col relative">
        {children}
      </div>
    </div>
  );
};

export default Layout;