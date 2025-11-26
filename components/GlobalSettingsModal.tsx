import React from 'react';
import { X, Palette, Languages, Check } from 'lucide-react';
import { AppTheme, UILanguage, AppSettings } from '../types';

interface GlobalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appSettings: AppSettings;
  setAppSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
}

export const GlobalSettingsModal: React.FC<GlobalSettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  appSettings, 
  setAppSettings 
}) => {
  if (!isOpen) return null;

  const isDark = appSettings.theme === AppTheme.Midnight;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className={`w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border transition-all duration-300 transform scale-100
           ${isDark 
             ? 'bg-slate-900/90 border-slate-700 text-white' 
             : 'bg-white/90 border-white/50 text-slate-900'
           }
        `}
      >
        <div className="p-6 border-b border-current border-opacity-10 flex items-center justify-between">
           <h3 className="text-xl font-bold serif-font flex items-center">
             <SettingsIcon className="w-5 h-5 mr-2 opacity-70" />
             Settings
           </h3>
           <button onClick={onClose} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
             <X className="w-5 h-5" />
           </button>
        </div>

        <div className="p-6 space-y-8">
           
           {/* Theme Section */}
           <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center">
                <Palette className="w-4 h-4 mr-2" />
                Visual Theme
              </label>
              <div className="grid grid-cols-2 gap-3">
                 {Object.values(AppTheme).map((theme) => {
                   const isActive = appSettings.theme === theme;
                   return (
                     <button
                       key={theme}
                       onClick={() => setAppSettings(prev => ({ ...prev, theme }))}
                       className={`
                         relative px-4 py-3 rounded-xl text-left transition-all duration-200 border
                         ${isActive 
                           ? `bg-gradient-to-br ${getThemeGradient(theme)} text-white border-transparent shadow-lg scale-[1.02]` 
                           : 'bg-transparent border-current border-opacity-20 hover:border-opacity-50 opacity-70 hover:opacity-100'
                         }
                       `}
                     >
                       <span className="font-semibold text-sm">{theme}</span>
                       {isActive && <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" />}
                     </button>
                   );
                 })}
              </div>
           </div>

           {/* Language Section */}
           <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center">
                <Languages className="w-4 h-4 mr-2" />
                Interface Language
              </label>
              <div className="grid grid-cols-2 gap-3">
                 {Object.values(UILanguage).map((lang) => {
                   const isActive = appSettings.uiLanguage === lang;
                   return (
                     <button
                       key={lang}
                       onClick={() => setAppSettings(prev => ({ ...prev, uiLanguage: lang }))}
                       className={`
                         relative px-4 py-3 rounded-xl text-left transition-all duration-200 border
                         ${isActive 
                            ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-md' 
                            : 'bg-transparent border-current border-opacity-20 hover:border-opacity-50 opacity-70 hover:opacity-100'
                         }
                       `}
                     >
                       <span className="font-semibold text-sm">{lang}</span>
                       {isActive && <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" />}
                     </button>
                   );
                 })}
              </div>
           </div>

        </div>

        <div className="p-6 bg-black/5 dark:bg-white/5 border-t border-current border-opacity-10 text-center">
           <button onClick={onClose} className="text-sm font-semibold hover:underline opacity-70">
             Close
           </button>
        </div>

      </div>
    </div>
  );
};

// Helper for theme previews
const getThemeGradient = (theme: AppTheme) => {
  switch (theme) {
    case AppTheme.Amber: return 'from-amber-500 to-orange-600';
    case AppTheme.Ocean: return 'from-blue-500 to-indigo-600';
    case AppTheme.Forest: return 'from-emerald-500 to-teal-600';
    case AppTheme.Midnight: return 'from-slate-700 to-slate-900';
    default: return 'from-gray-500 to-gray-600';
  }
};

const SettingsIcon = ({className}: {className?: string}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);