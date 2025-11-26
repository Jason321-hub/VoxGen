import React from 'react';
import { Mic, Settings } from 'lucide-react';
import { AppTheme } from '../types';

interface HeaderProps {
  theme: AppTheme;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onOpenSettings }) => {
  const isDark = theme === AppTheme.Midnight;

  return (
    <header className="sticky top-0 md:top-6 z-50 px-4 pt-4 md:pt-0">
      <div className={`max-w-7xl mx-auto h-20 rounded-3xl md:rounded-full flex items-center justify-between px-4 md:px-8 transition-all duration-500
        ${isDark 
          ? 'glass-panel-dark text-white' 
          : 'glass-panel text-slate-800'
        }
      `}>
        {/* See-through Bubble for Site Name */}
        <div className="flex items-center space-x-3">
          <div className={`flex items-center space-x-2 px-5 py-2.5 rounded-full border transition-all duration-300 backdrop-blur-md
            ${isDark 
              ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white' 
              : 'bg-white/40 border-white/40 hover:bg-white/60 text-slate-900 shadow-sm'
            }
          `}>
            <div className={`p-1.5 rounded-full ${
              theme === AppTheme.Amber ? 'bg-amber-500 text-white' :
              theme === AppTheme.Ocean ? 'bg-blue-600 text-white' :
              theme === AppTheme.Forest ? 'bg-emerald-600 text-white' :
              'bg-indigo-500 text-white'
            }`}>
              <Mic className="w-4 h-4" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight serif-font">VoxGen</h1>
          </div>
        </div>
        
        {/* Desktop Nav & Settings */}
        <nav className="flex items-center space-x-3 md:space-x-6">
           <button 
             onClick={onOpenSettings}
             className={`p-3 rounded-full transition-all duration-300 hover:rotate-45
               ${isDark 
                 ? 'bg-white/10 hover:bg-white/20 text-white' 
                 : 'bg-white/30 hover:bg-white/50 text-slate-800'
               }
             `}
             aria-label="Global Settings"
             title="Theme & Language Settings"
           >
             <Settings className="w-5 h-5" />
           </button>
        </nav>
      </div>
    </header>
  );
};