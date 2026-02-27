
import React, { useState, useEffect } from 'react';
import { FarmerProfile, AppState, MarketListing, LogisticsShipment } from '../types';

interface RegistryEntry {
  farmer: FarmerProfile;
  state: AppState;
  lastUpdated: number;
}

const OwnerDashboard: React.FC = () => {
  const [registry, setRegistry] = useState<RegistryEntry[]>([]);
  const [activeView, setActiveView] = useState<'overview' | 'farmers' | 'market'>('overview');

  useEffect(() => {
    const data = localStorage.getItem('smartshetkari_central_registry');
    if (data) {
      setRegistry(JSON.parse(data));
    }
  }, []);

  const totalFarmers = registry.length;
  const totalListings = registry.reduce((acc, curr) => acc + curr.state.marketListings.length, 0);
  const totalShipments = registry.reduce((acc, curr) => acc + curr.state.shipments.length, 0);
  
  // Aggregate all market listings
  const allListings: MarketListing[] = registry.flatMap(entry => entry.state.marketListings);
  const allShipments: LogisticsShipment[] = registry.flatMap(entry => entry.state.shipments);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Command Center</h2>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">Global Agricultural Infrastructure Monitoring</p>
        </div>
        <div className="flex bg-slate-200 p-1.5 rounded-2xl">
          <button 
            onClick={() => setActiveView('overview')}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'overview' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-300'}`}
          >
            Insights
          </button>
          <button 
            onClick={() => setActiveView('farmers')}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'farmers' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-300'}`}
          >
            Farmers
          </button>
          <button 
            onClick={() => setActiveView('market')}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'market' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-300'}`}
          >
            Activity
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Users</p>
            <h4 className="text-5xl font-black text-slate-900">{totalFarmers}</h4>
          </div>
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center text-2xl shadow-inner">👥</div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Global Trades</p>
            <h4 className="text-5xl font-black text-slate-900">{totalListings}</h4>
          </div>
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-3xl flex items-center justify-center text-2xl shadow-inner">💹</div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Logistics</p>
            <h4 className="text-5xl font-black text-slate-900">{totalShipments}</h4>
          </div>
          <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center text-2xl shadow-inner">🚛</div>
        </div>
      </div>

      {activeView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>
             </div>
             <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-ping"></span>
                System Distribution
             </h3>
             <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[10px] font-black uppercase mb-2 tracking-widest text-slate-400">
                    <span>Active Geolocation Nodes</span>
                    <span className="text-green-400">{totalFarmers * 8}% Usage</span>
                  </div>
                  <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${Math.min(totalFarmers * 8, 100)}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-black uppercase mb-2 tracking-widest text-slate-400">
                    <span>Language Diversity index</span>
                    <span className="text-blue-400">High</span>
                  </div>
                  <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-blue-500 rounded-full w-[65%]"></div>
                  </div>
                </div>
             </div>
             <div className="mt-12 p-6 bg-slate-800/50 rounded-3xl border border-slate-700">
                <p className="text-xs font-bold text-slate-400 leading-relaxed italic">
                  Owner Insight: Platform growth is currently concentrated in {registry.map(r => r.farmer.location?.address || 'Unknown').slice(0, 1).join('')} zones. Consider regional marketing for the next quarter.
                </p>
             </div>
          </div>
          
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
             <h3 className="text-2xl font-black text-slate-900 mb-8">Recent Diagnostic Trends</h3>
             <div className="space-y-4">
                {registry.flatMap(e => e.state.diagnosisHistory).slice(0, 5).map((diag, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${diag.urgency === 'High' ? 'bg-red-500' : diag.urgency === 'Medium' ? 'bg-orange-500' : 'bg-blue-500'}`}></div>
                      <div>
                        <p className="text-sm font-black text-slate-800">{diag.issue}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Alert Level: {diag.urgency}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 group-hover:text-slate-900">{diag.confidence} Conf.</span>
                  </div>
                ))}
                {totalFarmers === 0 && <p className="text-center py-12 text-slate-300 font-black uppercase text-xs">No diagnostic data available</p>}
             </div>
          </div>
        </div>
      )}

      {activeView === 'farmers' && (
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Registered Farmer Directory</h3>
            <span className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{totalFarmers} Members</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                  <th className="px-8 py-6">Farmer ID</th>
                  <th className="px-8 py-6">Full Name</th>
                  <th className="px-8 py-6">Geo Location</th>
                  <th className="px-8 py-6">Preferred Lang</th>
                  <th className="px-8 py-6">Activity Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {registry.map((entry) => (
                  <tr key={entry.farmer.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <span className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{entry.farmer.id}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800">{entry.farmer.name}</span>
                        <span className="text-[10px] text-slate-400">{entry.farmer.mobile}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-tighter">
                        {entry.farmer.location ? `${entry.farmer.location.latitude.toFixed(3)}, ${entry.farmer.location.longitude.toFixed(3)}` : 'N/A'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="bg-slate-100 px-3 py-1 rounded-lg text-[10px] font-black text-slate-600 uppercase">{entry.farmer.language}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black text-slate-900 uppercase">Live Now</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalFarmers === 0 && <div className="py-24 text-center text-slate-300 font-black uppercase text-sm tracking-widest">Global farmer database is empty</div>}
          </div>
        </div>
      )}

      {activeView === 'market' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* All Listings */}
          <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 uppercase">Active Trade Listings</h3>
            </div>
            <div className="p-8 space-y-4">
              {allListings.map((listing, i) => (
                <div key={i} className={`bg-slate-50 p-6 rounded-3xl border border-slate-100 flex justify-between items-center group ${listing.status === 'Sold' ? 'opacity-50' : ''}`}>
                  <div className="flex gap-4 items-center">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                      {listing.type === 'Sell' ? '📤' : '📥'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-slate-800">{listing.cropName}</p>
                        {listing.status === 'Sold' && (
                            <span className="text-[8px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded uppercase">Sold</span>
                        )}
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">By {listing.farmerName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-slate-900">{listing.pricePerUnit}</p>
                    <p className="text-[10px] font-black text-blue-600 uppercase">{listing.quantity}</p>
                  </div>
                </div>
              ))}
              {allListings.length === 0 && <p className="text-center py-20 text-slate-300 font-black uppercase text-xs">No trade activity detected</p>}
            </div>
          </div>

          {/* All Shipments */}
          <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900 uppercase">Global Logistics Feed</h3>
            </div>
            <div className="p-8 space-y-4">
              {allShipments.map((ship, i) => (
                <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center text-lg">🚛</span>
                      <div>
                        <p className="text-sm font-black text-slate-800">{ship.cropName}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{ship.id}</p>
                      </div>
                    </div>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-[9px] font-black uppercase">{ship.status}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-200/50">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                      Route: <span className="text-slate-900">{ship.origin} → {ship.destination}</span>
                    </p>
                    <p className="text-xs font-black text-green-600">{ship.expectedPrice}</p>
                  </div>
                </div>
              ))}
              {allShipments.length === 0 && <p className="text-center py-20 text-slate-300 font-black uppercase text-xs">No logistical movements logged</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
