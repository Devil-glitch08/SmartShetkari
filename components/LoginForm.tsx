
import React, { useState } from 'react';

interface LoginFormProps {
  onLogin: (details: { name: string; email: string; mobile: string; city: string; taluka: string; district: string }) => void;
  loading: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, loading }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [taluka, setTaluka] = useState('');
  const [district, setDistrict] = useState('');
  const [password, setPassword] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setErrorMessage('Please enter your registered email.');
        return;
      }
      setIsVerifying(true);
      setTimeout(() => {
        setSuccessMessage('A password reset link has been sent to your email.');
        setIsVerifying(false);
      }, 1500);
      return;
    }

    if (mode === 'register') {
      if (name.trim() && email.trim() && mobile.trim() && password.trim() && city.trim() && taluka.trim() && district.trim()) {
        processRegistration();
      } else {
        setErrorMessage('Please fill in all details.');
      }
    } else {
      if (email.trim() && password.trim()) {
        const registryStr = localStorage.getItem('smartshetkari_central_registry') || '[]';
        const registry = JSON.parse(registryStr);
        const userEntry = registry.find((entry: any) => entry.farmer.email.toLowerCase() === email.toLowerCase());

        if (userEntry) {
          setIsVerifying(true);
          setTimeout(() => {
            onLogin({
              name: userEntry.farmer.name,
              email: userEntry.farmer.email,
              mobile: userEntry.farmer.mobile,
              city: userEntry.farmer.location.city || '',
              taluka: userEntry.farmer.location.taluka || '',
              district: userEntry.farmer.location.district || ''
            });
            setIsVerifying(false);
          }, 1000);
        } else {
          setErrorMessage('No account found. Please register.');
        }
      } else {
        setErrorMessage('Please enter email and password.');
      }
    }
  };

  const processRegistration = () => {
    setIsVerifying(true);
    setTimeout(() => {
      onLogin({ name, email, mobile, city, taluka, district });
      setIsVerifying(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 animate-fadeIn mb-10">
      <div className="relative h-64 flex flex-col items-center justify-center overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80" 
          alt="Agriculture" 
          className="absolute inset-0 w-full h-full object-cover brightness-[0.6]"
        />
        <div className="relative z-10 flex flex-col items-center px-8 text-center">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-none serif italic">SmartShetkari</h2>
            <p className="text-white/80 text-[11px] font-black uppercase tracking-[0.4em] mt-4 mb-6">Precision Agriculture Platform</p>
            <div className="px-6 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                <p className="text-[11px] text-white font-bold tracking-widest uppercase">
                  {mode === 'register' ? "Create Account" : mode === 'login' ? "Farmer Login" : "Account Recovery"}
                </p>
            </div>
        </div>
      </div>
      
      {mode !== 'forgot' && (
        <div className="flex p-2 bg-gray-50 mx-10 my-8 rounded-2xl border border-gray-100">
            <button 
              type="button"
              onClick={() => { setMode('login'); setErrorMessage(''); setSuccessMessage(''); }}
              className={`flex-1 py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'login' ? 'bg-white shadow-md text-green-700' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Log In
            </button>
            <button 
              type="button"
              onClick={() => { setMode('register'); setErrorMessage(''); setSuccessMessage(''); }}
              className={`flex-1 py-4 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'register' ? 'bg-white shadow-md text-green-700' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Register
            </button>
        </div>
      )}

      <form onSubmit={handleLoginSubmit} className={`px-10 pb-12 space-y-6 ${mode === 'forgot' ? 'pt-10' : ''}`}>
        {errorMessage && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl animate-fadeIn">
                <p className="text-xs font-black text-red-600 uppercase leading-tight tracking-wide">{errorMessage}</p>
            </div>
        )}

        {successMessage && (
            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-xl animate-fadeIn">
                <p className="text-xs font-black text-green-600 uppercase leading-tight tracking-wide">{successMessage}</p>
            </div>
        )}

        {mode === 'register' && (
          <>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
              <input
                type="text" required value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-500 focus:bg-white outline-none transition-all font-bold text-gray-800 text-sm"
                placeholder="Rajesh Kumar"
              />
            </div>
            
            <div className="space-y-4 p-5 bg-gray-50 rounded-[2rem] border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Farm Location</p>
              <input
                type="text" required value={city} onChange={(e) => setCity(e.target.value)}
                className="w-full px-5 py-3 rounded-xl bg-white border border-gray-200 focus:border-green-500 outline-none transition-all font-bold text-gray-800 text-sm"
                placeholder="Village / City"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text" required value={taluka} onChange={(e) => setTaluka(e.target.value)}
                  className="w-full px-5 py-3 rounded-xl bg-white border border-gray-200 focus:border-green-500 outline-none transition-all font-bold text-gray-800 text-sm"
                  placeholder="Taluka"
                />
                <input
                  type="text" required value={district} onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-5 py-3 rounded-xl bg-white border border-gray-200 focus:border-green-500 outline-none transition-all font-bold text-gray-800 text-sm"
                  placeholder="District"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Phone Number</label>
              <input
                type="tel" inputMode="tel" required maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-500 focus:bg-white outline-none transition-all font-bold text-gray-800 text-sm"
                placeholder="9876543210"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
          <input
            type="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-500 focus:bg-white outline-none transition-all font-bold text-gray-800 text-sm"
            placeholder="farmer@example.com"
          />
        </div>

        {mode !== 'forgot' && (
          <div>
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
              {mode === 'login' && (
                <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black text-green-600 uppercase tracking-widest hover:underline">Forgot?</button>
              )}
            </div>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-green-500 focus:bg-white outline-none transition-all font-bold text-gray-800 text-sm"
              placeholder="••••••••"
            />
          </div>
        )}

        <button
          type="submit" disabled={isVerifying || loading}
          className={`w-full py-5 rounded-2xl font-black text-white shadow-2xl shadow-green-600/20 transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 mt-6 bg-green-600 hover:bg-green-700 ${isVerifying || loading ? 'opacity-70' : 'active:scale-95'}`}
        >
          {isVerifying || loading ? (
             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          ) : (
            mode === 'register' ? 'Create Farmer ID' : mode === 'login' ? 'Access Dashboard' : 'Reset Password'
          )}
        </button>

        {mode === 'forgot' && (
           <div className="text-center mt-6">
              <button type="button" onClick={() => setMode('login')} className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">Back to Login</button>
           </div>
        )}
      </form>
    </div>
  );
};

export default LoginForm;
