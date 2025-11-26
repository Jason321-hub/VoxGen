import React, { useState } from 'react';
import { FileText, Sparkles, Infinity as InfinityIcon, Languages, ArrowRight } from 'lucide-react';
import { AppTheme, TranslationTarget } from '../types';

interface InputSectionProps {
  text: string;
  setText: (text: string) => void;
  theme: AppTheme;
  labels: { placeholder: string; title: string };
  onTranslate: (targetLang: TranslationTarget) => Promise<void>;
  isTranslating: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ 
  text, 
  setText, 
  theme, 
  labels,
  onTranslate,
  isTranslating
}) => {
  const [showTranslateMenu, setShowTranslateMenu] = useState(false);
  const isDark = theme === AppTheme.Midnight;

  // Dynamic theme styles
  const containerClass = isDark ? 'glass-panel-dark text-white' : 'glass-panel text-slate-900';
  const textAreaClass = isDark 
    ? 'text-slate-100 placeholder:text-slate-500/50' 
    : 'text-slate-800 placeholder:text-slate-500/50';

  return (
    <div className={`rounded-3xl p-6 md:p-8 flex flex-col h-[70vh] md:h-[650px] transition-all duration-500 relative overflow-hidden ${containerClass}`}>
      
      {/* Header of Editor */}
      <div className="flex items-center justify-between mb-4 md:mb-6 relative z-10">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-xl backdrop-blur-md bg-opacity-20 border border-white/20 shadow-sm ${
             theme === AppTheme.Amber ? 'bg-amber-400' :
             theme === AppTheme.Ocean ? 'bg-blue-400' :
             theme === AppTheme.Forest ? 'bg-emerald-400' :
             'bg-indigo-400'
          }`}>
             <FileText className={`w-5 h-5 md:w-6 md:h-6 ${isDark ? 'text-white' : 'text-slate-900'}`} />
          </div>
          <h2 className="text-lg md:text-xl font-bold serif-font tracking-wide">{labels.title}</h2>
        </div>
        
        <div className="flex items-center space-x-2">
           {/* Translation Toolbar */}
           <div className="relative">
             <button 
                onClick={() => setShowTranslateMenu(!showTranslateMenu)}
                disabled={text.length === 0 || isTranslating}
                className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border transition-all
                  ${isDark 
                    ? 'bg-white/10 hover:bg-white/20 border-white/10' 
                    : 'bg-white/40 hover:bg-white/60 border-white/20'
                  }
                  ${(text.length === 0 || isTranslating) ? 'opacity-50 cursor-not-allowed' : ''}
                `}
             >
                {isTranslating ? (
                  <span className="animate-spin mr-1">⟳</span>
                ) : (
                  <Languages className="w-3 h-3 mr-1" />
                )}
                <span>Translate Text</span>
             </button>

             {/* Dropdown for languages */}
             {showTranslateMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 py-1 rounded-xl glass-panel-dark shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400">Translate to...</div>
                  {Object.values(TranslationTarget).map(lang => (
                    <button
                      key={lang}
                      onClick={() => {
                        onTranslate(lang);
                        setShowTranslateMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 flex items-center justify-between group"
                    >
                      <span>{lang}</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
             )}
             
             {showTranslateMenu && (
               <div className="fixed inset-0 z-40" onClick={() => setShowTranslateMenu(false)}></div>
             )}
           </div>

           <div className="hidden md:flex items-center space-x-2 text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-50 bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
              <InfinityIcon className="w-3 h-3 md:w-4 md:h-4" />
              <span>Limitless</span>
           </div>
        </div>
      </div>
      
      {/* Text Area */}
      <div className="flex-grow relative group z-10">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={labels.placeholder}
          className={`w-full h-full bg-transparent p-0 border-0 outline-none resize-none text-base md:text-lg leading-relaxed font-light transition-colors ${textAreaClass} focus:ring-0`}
          spellCheck={false}
          disabled={isTranslating}
        />
        
        {/* Fancy Placeholder Visual when empty */}
        {text.length === 0 && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center opacity-20 transition-opacity duration-500">
             <Sparkles className="w-12 h-12 mx-auto mb-4" />
             <p className="font-serif italic text-2xl md:text-3xl">Start typing...</p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-4 border-t border-dashed border-current border-opacity-10 flex justify-between items-center text-xs opacity-50 font-medium relative z-10">
         <span>{text.length.toLocaleString()} chars</span>
         <span className="flex items-center">
            <span className={`w-1.5 h-1.5 rounded-full mr-2 ${isTranslating ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
            {isTranslating ? 'Translating...' : 'Ready'}
         </span>
      </div>
      
      {/* Decorative Blur blob inside card */}
      <div className={`absolute -bottom-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-10 pointer-events-none
        ${theme === AppTheme.Amber ? 'bg-amber-500' :
          theme === AppTheme.Ocean ? 'bg-blue-500' : 'bg-indigo-500'}`} 
      />
    </div>
  );
};