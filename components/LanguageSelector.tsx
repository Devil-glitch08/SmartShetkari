
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  selectedLanguage: Language | null;
  onSelect: (lang: Language) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onSelect }) => {
  const languages = Object.values(Language);

  return (
    <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 animate-fadeIn p-12">
      <div className="text-center mb-12">
        <div className="w-24 h-24 bg-green-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 transform rotate-3 shadow-xl shadow-green-100/20 border border-green-100/50">
          <svg className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5h12M9 3v2m1.048 9.5a18.022 18.022 0 01-3.827-5.802M10 9a18.127 18.127 0 01-4.048 9.5m7.5-7.5L11 21m0-12l4 12m-1-5h4" />
          </svg>
        </div>
        <h2 className="text-4xl font-black text-gray-900 tracking-tight leading-none mb-4 serif italic">Preferred Language</h2>
        <p className="text-[11px] font-black text-green-600 uppercase tracking-[0.3em]">Select your primary dialect for AI advice</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => onSelect(lang)}
            className={`w-full py-5 px-8 rounded-2xl font-black transition-all flex flex-col items-center justify-center gap-2 group border-2 ${
              selectedLanguage === lang
                ? 'bg-green-600 text-white border-green-600 shadow-xl shadow-green-600/20'
                : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-100 hover:border-gray-200'
            }`}
          >
            <span className="text-lg tracking-tight">{lang.split(' ')[0]}</span>
            <span className={`text-[10px] uppercase tracking-widest ${selectedLanguage === lang ? 'text-white/70' : 'text-gray-400'}`}>
              {lang.includes('(') ? lang.split('(')[1].replace(')', '') : 'Primary'}
            </span>
          </button>
        ))}
      </div>
      
      <div className="mt-12 pt-8 border-t border-gray-50 text-center">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-relaxed max-w-xs mx-auto">
          Localized AI insights for precision farming across diverse regions.
        </p>
      </div>
    </div>
  );
};

export default LanguageSelector;
