
import React, { useState, useEffect, useRef } from 'react';
import { FarmerProfile, Season, SoilColor, AgriculturalAdvice, WeatherData, PestDiagnosis, AppState, DiagnosisEntry, MarketListing, LogisticsShipment, Language } from '../types';
import { getAgriculturalAdvice, fetchWeatherData, diagnosePest, fetchMarketListings } from '../geminiService';

interface DashboardProps {
  farmer: FarmerProfile;
  appState: AppState;
  onUpdateState: (newState: Partial<AppState>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ farmer, appState, onUpdateState }) => {
  const [activeTab, setActiveTab] = useState<'plan' | 'diagnosis' | 'trade' | 'logistics'>('plan');
  const [season, setSeason] = useState<Season>(appState.lastSeason);
  const [soilColor, setSoilColor] = useState<SoilColor>(appState.lastSoil);
  const [loading, setLoading] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  
  const currentLanguage = appState.language || farmer.language || Language.MARATHI;
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  const [newListing, setNewListing] = useState({ cropName: '', quantity: '', price: '', type: 'Sell' as 'Sell' | 'Buy' });
  const [newShipment, setNewShipment] = useState({ cropName: '', quantity: '', origin: '', destination: '', price: '', type: 'Export' as 'Export' | 'Import' });

  useEffect(() => {
    if (farmer.location) {
      const cropNames = appState.advice?.suggestions.map(s => s.cropName) || [];
      fetchWeatherData(farmer.location.latitude, farmer.location.longitude, currentLanguage, cropNames, farmer.location.address)
        .then(data => onUpdateState({ lastWeather: data }))
        .catch(console.error);
    }
  }, [farmer.location, appState.advice, currentLanguage]);

  useEffect(() => {
    if (farmer.location && appState.marketListings.length === 0) {
      fetchMarketListings(farmer.location as any, currentLanguage)
        .then(listings => onUpdateState({ marketListings: listings }))
        .catch(console.error);
    }
  }, [farmer.location, currentLanguage, appState.marketListings.length]);

  const handleAddListing = (e: React.FormEvent) => {
    e.preventDefault();
    const listing: MarketListing = {
      id: Date.now().toString(),
      farmerId: farmer.id,
      farmerName: farmer.name,
      cropName: newListing.cropName,
      quantity: newListing.quantity,
      pricePerUnit: newListing.price,
      location: farmer.location?.address || "Your Farm",
      type: newListing.type,
      timestamp: Date.now(),
      status: 'Available'
    };
    onUpdateState({ marketListings: [listing, ...appState.marketListings] });
    setNewListing({ cropName: '', quantity: '', price: '', type: 'Sell' });
  };

  const handleMarkAsSold = (listingId: string) => {
    const updatedListings = appState.marketListings.map(l => l.id === listingId ? { ...l, status: 'Sold' as 'Sold' } : l);
    onUpdateState({ marketListings: updatedListings });
  };

  const handleAddShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const shipment: LogisticsShipment = {
      id: `SHIP-${Date.now()}`,
      cropName: newShipment.cropName,
      quantity: newShipment.quantity,
      origin: newShipment.origin,
      destination: newShipment.destination,
      expectedPrice: newShipment.price,
      type: newShipment.type,
      status: 'Pending',
      timestamp: Date.now()
    };
    onUpdateState({ shipments: [shipment, ...appState.shipments] });
    setNewShipment({ cropName: '', quantity: '', origin: '', destination: '', price: '', type: 'Export' });
  };

  const handleGetAdvice = async () => {
    setLoading(true);
    try {
      const result = await getAgriculturalAdvice(season, soilColor, currentLanguage, farmer.location);
      onUpdateState({ advice: result, lastSeason: season, lastSoil: soilColor });
    } catch (err) {
      alert("Error getting advice.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDiagnosing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const imageData = reader.result as string;
        const result = await diagnosePest(imageData, currentLanguage);
        onUpdateState({ diagnosisHistory: [{ ...result, id: Date.now().toString(), timestamp: Date.now(), imageUrl: imageData }, ...appState.diagnosisHistory] });
      } catch (err) {
        alert("Image analysis failed.");
      } finally {
        setDiagnosing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const weather = appState.lastWeather;

  return (
    <div className="space-y-8 pb-12">
      {/* Weather Alert */}
      {weather && weather.alert && weather.alertLevel !== 'Info' && (
        <div className={`rounded-3xl shadow-xl overflow-hidden border ${weather.alertLevel === 'Critical' ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'} animate-fadeIn`}>
          <div className={`p-5 flex items-center gap-4 ${weather.alertLevel === 'Critical' ? 'bg-red-600' : 'bg-orange-500'} text-white`}>
            <span className="text-2xl">⚠️</span>
            <h4 className="font-black uppercase tracking-wider text-sm">{weather.alert}</h4>
          </div>
          <div className="p-6">
            <p className="text-sm font-medium text-gray-800 leading-relaxed italic serif">{weather.alertAdvice}</p>
          </div>
        </div>
      )}

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap bg-white rounded-3xl shadow-sm border border-gray-100 p-2 sticky top-24 z-40">
        {[
          { id: 'plan', label: 'Crop Planning', icon: '🌱' },
          { id: 'diagnosis', label: 'AI Diagnosis', icon: '🔬' },
          { id: 'trade', label: 'Marketplace', icon: '🛒' },
          { id: 'logistics', label: 'Logistics', icon: '🚛' }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-green-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="animate-fadeIn">
        {activeTab === 'plan' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-900 uppercase text-[10px] mb-6 tracking-[0.2em]">Field Configuration</h3>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Location</label>
                    <p className="text-sm font-bold text-green-800 bg-green-50/50 p-4 rounded-2xl border border-green-100/50 italic serif">{farmer.location?.city}, {farmer.location?.district}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Target Season</label>
                    <select value={season} onChange={e => setSeason(e.target.value as Season)} className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 font-bold text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all">
                      {Object.values(Season).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Soil Type</label>
                    <select value={soilColor} onChange={e => setSoilColor(e.target.value as SoilColor)} className="w-full p-4 bg-gray-50 rounded-2xl border border-gray-100 font-bold text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all">
                      {Object.values(SoilColor).map(sc => <option key={sc} value={sc}>{sc}</option>)}
                    </select>
                  </div>
                  <button onClick={handleGetAdvice} disabled={loading} className="w-full py-5 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl shadow-xl shadow-green-600/20 uppercase tracking-[0.2em] text-[11px] transition-all active:scale-95">
                    {loading ? "Analyzing Data..." : 'Generate AI Plan'}
                  </button>
                </div>
              </div>

              {weather && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <h3 className="font-black text-gray-900 uppercase text-[10px] mb-6 tracking-[0.2em]">Live Weather</h3>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-4xl font-black text-gray-900">{weather.temp}°C</p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{weather.condition}</p>
                    </div>
                    <div className="text-4xl">☀️</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                      <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">Humidity</p>
                      <p className="text-sm font-black text-blue-900">{weather.humidity}%</p>
                    </div>
                    <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
                      <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-1">Wind</p>
                      <p className="text-sm font-black text-orange-900">{weather.windSpeed}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-8">
              {appState.advice ? (
                <>
                  <div className="bg-green-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-green-800 rounded-full -mr-32 -mt-32 opacity-20 transition-transform group-hover:scale-110"></div>
                    <p className="text-xl md:text-2xl font-medium leading-relaxed italic serif relative z-10">"{appState.advice.generalAdvice}"</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {appState.advice.suggestions.map((crop, i) => (
                      <div key={i} className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all group">
                        <div className="h-56 relative overflow-hidden">
                          <img 
                            src={crop.imageUrl} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            alt={crop.cropName} 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                          <div className="absolute bottom-6 left-8">
                             <h4 className="text-2xl font-black text-white mb-2">{crop.cropName}</h4>
                             <div className="flex items-center gap-3">
                               <span className="text-[10px] font-black bg-green-500 text-white px-3 py-1 rounded-full uppercase tracking-widest">{crop.estimatedPricePerKg}</span>
                               <span className="text-[10px] font-black text-white/70 uppercase tracking-widest mono">{crop.growthDurationDays} Days</span>
                             </div>
                          </div>
                        </div>
                        <div className="p-8">
                          <p className="text-sm text-gray-600 leading-relaxed font-medium mb-6 italic serif">{crop.reasoning}</p>
                          <div className="space-y-4">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recommended Protection</p>
                            <div className="flex flex-wrap gap-2">
                              {crop.pesticides.map((pest, pi) => (
                                <span key={pi} className="bg-gray-50 text-gray-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tight border border-gray-100">{pest}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[600px] border-2 border-dashed border-gray-200 rounded-[3rem] flex flex-col items-center justify-center text-gray-300 gap-4">
                  <span className="text-6xl">🌾</span>
                  <p className="font-black uppercase tracking-[0.3em] text-sm">Configure field to generate AI plan</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'diagnosis' && (
          <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 text-center">
              <div className="w-24 h-24 bg-green-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-4xl shadow-inner">🔬</div>
              <h3 className="text-3xl font-black text-gray-900 mb-4 serif italic">Plant Pathology Lab</h3>
              <p className="text-sm text-gray-500 mb-10 px-4 font-medium leading-relaxed">Upload high-resolution imagery of your crops. Our neural networks will identify pests, diseases, and nutrient deficiencies with precision.</p>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={diagnosing}
                className="w-full py-5 bg-green-900 hover:bg-black text-white font-black rounded-2xl shadow-2xl shadow-green-900/20 uppercase tracking-[0.2em] text-xs transition-all active:scale-95"
              >
                {diagnosing ? 'Analyzing Specimen...' : 'Upload Specimen'}
              </button>
            </div>

            <div className="space-y-6">
              <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-[0.2em] px-4">Diagnosis History</h3>
              {appState.diagnosisHistory.length > 0 ? (
                <div className="space-y-4">
                  {appState.diagnosisHistory.map(entry => (
                    <div key={entry.id} className="p-6 bg-white rounded-[2rem] flex items-center gap-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border border-gray-100 flex-shrink-0">
                        <img src={entry.imageUrl} className="w-full h-full object-cover" alt="Issue" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-lg font-black text-gray-800 serif italic">{entry.issue}</p>
                          <div className="flex flex-col items-end gap-1.5">
                            <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                              entry.urgency === 'High' ? 'bg-red-100 text-red-600' : 
                              entry.urgency === 'Medium' ? 'bg-orange-100 text-orange-600' : 
                              'bg-green-100 text-green-600'
                            }`}>
                              {entry.urgency} Urgency
                            </span>
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-green-500" 
                                  style={{ width: entry.confidence.includes('%') ? entry.confidence : `${entry.confidence}%` }}
                                ></div>
                              </div>
                              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter mono">
                                {entry.confidence}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mb-3">{entry.remedy}</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mono">{new Date(entry.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 border-2 border-dashed border-gray-100 rounded-[2rem] text-center text-gray-300">
                  <p className="text-xs font-black uppercase tracking-widest">No history found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'trade' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 sticky top-48">
                 <h3 className="font-black text-gray-900 uppercase text-[10px] mb-8 tracking-[0.2em]">Create Listing</h3>
                 <form onSubmit={handleAddListing} className="space-y-4">
                   <div>
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Commodity</label>
                     <input required type="text" value={newListing.cropName} onChange={e => setNewListing({...newListing, cropName: e.target.value})} placeholder="e.g. Organic Wheat" className="w-full p-4 bg-gray-50 rounded-2xl font-bold text-sm outline-none focus:bg-white border border-transparent focus:border-green-500 transition-all" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Quantity</label>
                       <input required type="text" value={newListing.quantity} onChange={e => setNewListing({...newListing, quantity: e.target.value})} placeholder="kg" className="w-full p-4 bg-gray-50 rounded-2xl font-bold text-sm" />
                     </div>
                     <div>
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Price/kg</label>
                       <input required type="text" value={newListing.price} onChange={e => setNewListing({...newListing, price: e.target.value})} placeholder="₹" className="w-full p-4 bg-gray-50 rounded-2xl font-bold text-sm" />
                     </div>
                   </div>
                   <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl">
                     <button type="button" onClick={() => setNewListing({...newListing, type: 'Sell'})} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newListing.type === 'Sell' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400'}`}>Sell</button>
                     <button type="button" onClick={() => setNewListing({...newListing, type: 'Buy'})} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newListing.type === 'Buy' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}>Buy</button>
                   </div>
                   <button type="submit" className="w-full py-5 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-green-600/20 transition-all">Publish to Market</button>
                 </form>
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between px-4">
                <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-[0.2em]">Live Market Feed</h3>
                <button 
                  onClick={async () => {
                    if (farmer.location) {
                      setLoading(true);
                      try {
                        const listings = await fetchMarketListings(farmer.location as any, currentLanguage);
                        onUpdateState({ marketListings: [...listings, ...appState.marketListings.filter(l => l.farmerId !== 'system-sim')] });
                      } catch (err) {
                        console.error(err);
                      } finally {
                        setLoading(false);
                      }
                    }
                  }}
                  disabled={loading}
                  className="text-[10px] font-black text-green-600 uppercase tracking-widest hover:underline disabled:opacity-50"
                >
                  {loading ? 'Refreshing...' : 'Refresh Feed'}
                </button>
              </div>
              {appState.marketListings.map(listing => (
                <div key={listing.id} className={`bg-white p-6 rounded-[2rem] flex justify-between items-center shadow-sm border border-gray-100 hover:shadow-md transition-all ${listing.status === 'Sold' ? 'opacity-50 grayscale' : ''}`}>
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${listing.type === 'Sell' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                      {listing.type === 'Sell' ? '📤' : '📥'}
                    </div>
                    <div>
                      <p className="text-lg font-black text-gray-800 serif italic">{listing.cropName}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{listing.farmerName}</p>
                        <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mono">{listing.quantity} kg</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-gray-900">{listing.pricePerUnit}</p>
                    {listing.farmerId === farmer.id && listing.status === 'Available' && (
                      <button onClick={() => handleMarkAsSold(listing.id)} className="text-[10px] font-black text-green-600 uppercase tracking-widest hover:underline mt-2 block">Mark as Sold</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'logistics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 sticky top-48">
                 <h3 className="font-black text-gray-900 uppercase text-[10px] mb-8 tracking-[0.2em]">New Shipment</h3>
                 <form onSubmit={handleAddShipment} className="space-y-4">
                   <input required type="text" value={newShipment.cropName} onChange={e => setNewShipment({...newShipment, cropName: e.target.value})} placeholder="Commodity" className="w-full p-4 bg-gray-50 rounded-2xl font-bold text-sm" />
                   <div className="grid grid-cols-2 gap-4">
                     <input required type="text" value={newShipment.origin} onChange={e => setNewShipment({...newShipment, origin: e.target.value})} placeholder="Origin" className="p-4 bg-gray-50 rounded-2xl font-bold text-sm" />
                     <input required type="text" value={newShipment.destination} onChange={e => setNewShipment({...newShipment, destination: e.target.value})} placeholder="Destination" className="p-4 bg-gray-50 rounded-2xl font-bold text-sm" />
                   </div>
                   <button type="submit" className="w-full py-5 bg-slate-900 hover:bg-black text-white font-black rounded-2xl text-[11px] uppercase tracking-[0.2em] shadow-xl transition-all">Register Movement</button>
                 </form>
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-[0.2em] px-4">Active Shipments</h3>
              {appState.shipments.map(ship => (
                <div key={ship.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl shadow-inner">🚛</div>
                      <div>
                        <p className="text-xl font-black text-gray-800 serif italic">{ship.cropName}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{ship.origin}</p>
                          <span className="text-gray-300">→</span>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{ship.destination}</p>
                        </div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest ${ship.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {ship.status}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-50 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${ship.status === 'Pending' ? 'w-1/3 bg-blue-400' : ship.status === 'In Transit' ? 'w-2/3 bg-blue-600' : 'w-full bg-green-500'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
