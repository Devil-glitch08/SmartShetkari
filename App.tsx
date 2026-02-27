
import React, { useState, useEffect } from 'react';
import { FarmerProfile, AppState, Season, SoilColor, Language } from './types';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';

const STORAGE_KEY_FARMER = 'smartshetkari_farmer';
const STORAGE_KEY_STATE = 'smartshetkari_state';
const STORAGE_KEY_REGISTRY = 'smartshetkari_central_registry';

const App: React.FC = () => {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [appState, setAppState] = useState<AppState>({
    language: null,
    advice: null,
    diagnosisHistory: [],
    marketListings: [],
    shipments: [],
    lastWeather: null,
    lastSeason: Season.SUMMER,
    lastSoil: SoilColor.BLACK
  });

  // Load everything from local storage on mount
  useEffect(() => {
    const savedFarmer = localStorage.getItem(STORAGE_KEY_FARMER);
    const savedState = localStorage.getItem(STORAGE_KEY_STATE);
    
    if (savedFarmer) setFarmer(JSON.parse(savedFarmer));
    if (savedState) setAppState(JSON.parse(savedState));
  }, []);

  // Save appState whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(appState));
    
    // Sync data to central registry for potential future use (or remove if registry not needed)
    if (farmer) {
      syncToCentralRegistry(farmer, appState);
    }
  }, [appState, farmer]);

  const syncToCentralRegistry = (profile: FarmerProfile, state: AppState) => {
    const registryStr = localStorage.getItem(STORAGE_KEY_REGISTRY) || '[]';
    const registry: any[] = JSON.parse(registryStr);
    
    const existingIndex = registry.findIndex(entry => entry.farmer.id === profile.id);
    const entry = { farmer: profile, state: state, lastUpdated: Date.now() };
    
    if (existingIndex > -1) {
      registry[existingIndex] = entry;
    } else {
      registry.push(entry);
    }
    
    localStorage.setItem(STORAGE_KEY_REGISTRY, JSON.stringify(registry));
  };

  const handleLanguageSelect = (lang: Language) => {
    updateAppState({ language: lang });
  };

  const handleLogin = (details: { name: string; email: string; mobile: string; city: string; taluka: string; district: string }) => {
    setLoading(true);

    const year = new Date().getFullYear();
    const suffix = details.mobile.slice(-4);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const id = `SHET-${year}-${suffix}-${random}`;
    
    const fullAddress = `${details.city}, Taluka ${details.taluka}, District ${details.district}`;
    
    const newFarmer: FarmerProfile = { 
      id, 
      name: details.name,
      email: details.email,
      mobile: details.mobile,
      language: appState.language || Language.ENGLISH,
      location: {
        address: fullAddress,
        city: details.city,
        taluka: details.taluka,
        district: details.district,
        latitude: 0,
        longitude: 0
      },
      lastActivity: Date.now()
    };
    
    finalizeLogin(newFarmer);
  };

  const finalizeLogin = (profile: FarmerProfile) => {
    setFarmer(profile);
    localStorage.setItem(STORAGE_KEY_FARMER, JSON.stringify(profile));
    setLoading(false);
  };

  const handleLogout = () => {
    setFarmer(null);
    localStorage.removeItem(STORAGE_KEY_FARMER);
    localStorage.removeItem('smartshetkari_owner'); // Cleanup legacy owner key if exists
  };

  const updateAppState = (newState: Partial<AppState>) => {
    setAppState(prev => ({ ...prev, ...newState }));
  };

  const loginBackgroundStyle = {
    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${!farmer ? 'flex flex-col' : 'bg-[#fcfdfa]'}`} style={!farmer ? loginBackgroundStyle : {}}>
      <Header farmer={farmer} onLogout={handleLogout} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow flex flex-col max-w-7xl">
        {!appState.language && !farmer ? (
          <div className="flex-grow flex justify-center items-center py-12">
            <LanguageSelector selectedLanguage={appState.language} onSelect={handleLanguageSelect} />
          </div>
        ) : !farmer ? (
          <div className="flex-grow flex justify-center items-center py-12">
            <LoginForm onLogin={handleLogin} loading={loading} />
          </div>
        ) : (
          <Dashboard 
            farmer={farmer} 
            appState={appState} 
            onUpdateState={updateAppState}
          />
        )}
      </main>
      
      <footer className={`${!farmer ? 'bg-white/30 backdrop-blur-sm border-t border-black/5' : 'bg-slate-900'} text-slate-600 ${farmer ? 'text-white' : ''} py-12 mt-auto transition-colors duration-500`}>
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="font-black uppercase tracking-widest text-xs mb-4">SmartShetkari</h4>
              <p className="text-sm opacity-70 leading-relaxed">Precision agriculture platform designed to empower farmers with AI-driven insights and market connectivity.</p>
            </div>
            <div>
              <h4 className="font-black uppercase tracking-widest text-xs mb-4">Resources</h4>
              <ul className="text-sm opacity-70 space-y-2">
                <li>Crop Planning</li>
                <li>Pest Diagnosis</li>
                <li>Market Trends</li>
              </ul>
            </div>
            <div>
              <h4 className="font-black uppercase tracking-widest text-xs mb-4">Contact</h4>
              <p className="text-sm opacity-70">support@smartshetkari.com</p>
            </div>
          </div>
          <div className="pt-8 border-t border-current opacity-10 text-center">
            <p className="text-xs font-medium tracking-wide">© 2024 SmartShetkari. Crafted for the Modern Farmer.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
