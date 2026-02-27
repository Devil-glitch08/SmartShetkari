
import React from 'react';
import { FarmerProfile } from '../types';

interface HeaderProps {
  farmer: FarmerProfile | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ farmer, onLogout }) => {
  return (
    <header className="bg-white/90 backdrop-blur-md text-gray-900 shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between max-w-7xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shadow-sm overflow-hidden border bg-green-50 border-green-100">
            <img 
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=100&h=100&q=80" 
              alt="Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl md:text-2xl font-black tracking-tighter leading-none text-green-900 serif italic">SmartShetkari</span>
            <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-green-600 mt-1">
              Precision Advisor
            </span>
          </div>
        </div>

        {farmer && (
          <div className="flex items-center space-x-6">
            <div className="text-right hidden sm:block border-r border-gray-100 pr-6">
              <p className="text-sm font-black text-gray-900">{farmer.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-tight text-gray-400 mono">
                ID: {farmer.id.split('-').pop()}
              </p>
            </div>
            <button 
              onClick={onLogout}
              className="text-[10px] font-black uppercase tracking-widest px-4 py-2 border border-red-100 rounded-xl text-red-600 hover:bg-red-50 hover:border-red-200 transition-all"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
