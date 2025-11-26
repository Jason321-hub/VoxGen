import React, { useRef } from 'react';
import { Volume2, Mic2, Globe, Music, ChevronDown, Users, Clock, Upload, X } from 'lucide-react';
import { VoiceOption, SpeakingStyle, AudioFormat, GenerationSettings, AppTheme } from '../types';

interface SettingsSectionProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  onGenerate: () => void;
  isGenerating: boolean;
  isDisabled: boolean;
  theme: AppTheme;
  labels: { generate: string; settingsTitle: string; voice: string; style: string; };
}

const OUTPUT_LANGUAGES = [
  "Auto-Detect", "English", "Spanish", "French", "German", 
  "Italian", "Japanese", "Chinese", "Hindi", "Portuguese"
];

export const SettingsSection: React.FC<SettingsSectionProps> = ({ 
  settings, 
  setSettings,
  onGenerate, 
  isGenerating,
  isDisabled,
  theme,
  labels
}) => {
  const isDark = theme === AppTheme.Midnight;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic Styles
  const containerClass = isDark ? 'glass-panel-dark text-white' : 'glass-panel text-slate-900';
  const inputClass = isDark 
    ? 'bg-slate-800/40 border-slate-700/50 text-white focus:bg-slate-800/60' 
    : 'bg-white/40 border-white/50 text-slate-900 focus:bg-white/60';
    
  const sectionTitleClass = "text-[10px] font-bold uppercase tracking-widest opacity-60 flex items-center mb-3";

  // Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setSettings(prev => ({ 
        ...prev, 
        backgroundFiles: [...prev.backgroundFiles, ...newFiles] 
      }));
    }
  };

  const removeFile = (index: number) => {
    setSettings(prev => ({
      ...prev,
      backgroundFiles: prev.backgroundFiles.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className={`rounded-3xl flex flex-col h-auto overflow-hidden transition-all duration-500 ${containerClass}`}>
      
      <div className="p-6 border-b border-current border-opacity-10">
        <h3 className="font-bold serif-font text-xl">{labels.settingsTitle}</h3>
      </div>

      <div className="p-6 flex-grow space-y-8 overflow-y-auto max-h-[600px] scrollbar-hide">
        
        {/* --- 1. MODE SELECTION --- */}
        <div>
          <label className={sectionTitleClass}>
            <Users className="w-3 h-3 mr-2" />
            Generation Mode
          </label>
          <div className={`p-1 rounded-xl flex border border-current border-opacity-10 ${isDark ? 'bg-black/20' : 'bg-white/30'}`}>
             <button 
                onClick={() => setSettings(prev => ({ ...prev, isPodcastMode: false }))}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${!settings.isPodcastMode ? 'bg-current text-slate-900 dark:text-slate-900 bg-white shadow-sm' : 'opacity-50 hover:opacity-100'}`}
             >
                Single Speaker
             </button>
             <button 
                onClick={() => setSettings(prev => ({ ...prev, isPodcastMode: true }))}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${settings.isPodcastMode ? 'bg-current text-slate-900 dark:text-slate-900 bg-white shadow-sm' : 'opacity-50 hover:opacity-100'}`}
             >
                Podcast (Multi)
             </button>
          </div>
        </div>

        {/* --- 2. VOICE SELECTION --- */}
        <div>
          <label className={sectionTitleClass}>
            <Mic2 className="w-3 h-3 mr-2" />
            {settings.isPodcastMode ? 'Podcast Hosts' : labels.voice}
          </label>
          
          <div className="space-y-3">
             {/* Speaker 1 */}
             <div className="relative">
                {settings.isPodcastMode && <span className="absolute -top-2 left-2 px-1 text-[9px] font-bold bg-blue-500 text-white rounded">Speaker 1</span>}
                <select 
                  value={settings.isPodcastMode ? settings.speaker1Voice : settings.voice}
                  onChange={(e) => {
                     const val = e.target.value as VoiceOption;
                     setSettings(prev => settings.isPodcastMode ? ({ ...prev, speaker1Voice: val }) : ({ ...prev, voice: val }));
                  }}
                  className={`w-full pl-4 pr-10 py-3 rounded-xl outline-none appearance-none cursor-pointer transition-all border backdrop-blur-sm text-sm font-medium ${inputClass}`}
                >
                  <option value={VoiceOption.StandardMale}>Fenrir (Male)</option>
                  <option value={VoiceOption.ProfessionalFemale}>Kore (Female)</option>
                  <option value={VoiceOption.DeepNarrator}>Charon (Deep)</option>
                  <option value={VoiceOption.FriendlyConversationalist}>Puck (Friendly)</option>
                  <option value={VoiceOption.ChildVoice}>Zephyr (Young)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
             </div>

             {/* Speaker 2 (Only in Podcast Mode) */}
             {settings.isPodcastMode && (
               <div className="relative animate-in fade-in slide-in-from-top-2">
                  <span className="absolute -top-2 left-2 px-1 text-[9px] font-bold bg-emerald-500 text-white rounded">Speaker 2</span>
                  <select 
                    value={settings.speaker2Voice}
                    onChange={(e) => setSettings(prev => ({ ...prev, speaker2Voice: e.target.value as VoiceOption }))}
                    className={`w-full pl-4 pr-10 py-3 rounded-xl outline-none appearance-none cursor-pointer transition-all border backdrop-blur-sm text-sm font-medium ${inputClass}`}
                  >
                    <option value={VoiceOption.FriendlyConversationalist}>Puck (Friendly)</option>
                    <option value={VoiceOption.StandardMale}>Fenrir (Male)</option>
                    <option value={VoiceOption.ProfessionalFemale}>Kore (Female)</option>
                    <option value={VoiceOption.DeepNarrator}>Charon (Deep)</option>
                    <option value={VoiceOption.ChildVoice}>Zephyr (Young)</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
               </div>
             )}
          </div>
          {settings.isPodcastMode && (
             <p className="text-[10px] opacity-60 mt-2 px-1">
                Tip: Use <b>Speaker 1:</b> and <b>Speaker 2:</b> in your text to assign lines.
             </p>
          )}
        </div>

        {/* --- 3. BACKGROUND MUSIC --- */}
        <div>
           <label className={sectionTitleClass}>
             <Music className="w-3 h-3 mr-2" />
             Background Audio
           </label>
           
           <div className={`p-4 rounded-xl border border-current border-opacity-10 space-y-4 ${isDark ? 'bg-black/10' : 'bg-white/20'}`}>
              
              {/* File Upload */}
              <div className="space-y-2">
                 <input 
                   type="file" 
                   multiple 
                   accept="audio/*" 
                   ref={fileInputRef}
                   onChange={handleFileChange}
                   className="hidden"
                 />
                 <button 
                   onClick={() => fileInputRef.current?.click()}
                   className={`w-full py-3 border-2 border-dashed rounded-xl flex items-center justify-center space-x-2 transition-all
                     ${isDark ? 'border-white/20 hover:border-white/40 hover:bg-white/5' : 'border-slate-400/50 hover:border-slate-600/50 hover:bg-black/5'}
                   `}
                 >
                    <Upload className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase">Add Audio File(s)</span>
                 </button>

                 {/* File List */}
                 {settings.backgroundFiles.length > 0 && (
                   <div className="space-y-1">
                      {settings.backgroundFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs px-2 py-1.5 rounded bg-black/5 dark:bg-white/10">
                           <span className="truncate max-w-[150px] opacity-80">{file.name}</span>
                           <button onClick={() => removeFile(idx)} className="hover:text-red-500">
                             <X className="w-3 h-3" />
                           </button>
                        </div>
                      ))}
                   </div>
                 )}
              </div>

              {settings.backgroundFiles.length > 0 && (
                <div className="space-y-4 animate-in fade-in">
                  {/* Volume Slider */}
                  <div className="space-y-1">
                     <div className="flex justify-between text-[10px] font-bold uppercase opacity-60">
                        <span>Mix Volume</span>
                        <span>{Math.round(settings.backgroundVolume * 100)}%</span>
                     </div>
                     <input 
                       type="range" 
                       min="0" max="1" step="0.05"
                       value={settings.backgroundVolume}
                       onChange={(e) => setSettings(prev => ({ ...prev, backgroundVolume: parseFloat(e.target.value) }))}
                       className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-current"
                     />
                  </div>
                  
                  {/* Loop Toggle */}
                  <label className="flex items-center space-x-2 text-xs font-medium cursor-pointer">
                     <input 
                       type="checkbox"
                       checked={settings.loopBackground}
                       onChange={(e) => setSettings(prev => ({ ...prev, loopBackground: e.target.checked }))}
                       className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                     />
                     <span>Loop audio if shorter than speech</span>
                  </label>
                </div>
              )}
           </div>
        </div>

        {/* --- 4. DURATION & STYLE --- */}
        <div className="grid grid-cols-1 gap-4">
           {/* Style */}
           <div>
              <label className={sectionTitleClass}>
                <Volume2 className="w-3 h-3 mr-2" />
                {labels.style}
              </label>
              <div className="relative">
                <select 
                    value={settings.style}
                    onChange={(e) => setSettings(prev => ({ ...prev, style: e.target.value as SpeakingStyle }))}
                    className={`w-full pl-4 pr-10 py-3 rounded-xl outline-none appearance-none cursor-pointer transition-all border backdrop-blur-sm text-sm font-medium ${inputClass}`}
                >
                  <option value={SpeakingStyle.Standard}>Natural / Standard</option>
                  <option value={SpeakingStyle.FastPaced}>Energetic / Fast</option>
                  <option value={SpeakingStyle.SlowMeditative}>Calm / Meditative</option>
                  <option value={SpeakingStyle.Dramatic}>Dramatic Storytelling</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
              </div>
           </div>

           {/* Custom Duration */}
           <div>
              <label className={sectionTitleClass}>
                 <Clock className="w-3 h-3 mr-2" />
                 Target Duration
              </label>
              <div className="flex items-center space-x-2">
                 <input 
                   type="number" 
                   min="0" 
                   placeholder="Auto"
                   value={settings.customDuration === 0 ? '' : settings.customDuration}
                   onChange={(e) => setSettings(prev => ({ ...prev, customDuration: parseInt(e.target.value) || 0 }))}
                   className={`w-full px-4 py-3 rounded-xl outline-none transition-all border backdrop-blur-sm text-sm font-medium ${inputClass}`}
                 />
                 <span className="text-[10px] uppercase font-bold opacity-60">Sec</span>
              </div>
              <p className="text-[9px] opacity-50 mt-1 pl-1">0 = Match speech length</p>
           </div>
        </div>

        {/* --- 5. LANGUAGE --- */}
        <div>
          <label className={sectionTitleClass}>
            <Globe className="w-3 h-3 mr-2" />
            Audio Language
          </label>
          <div className="relative">
            <select 
                value={settings.outputLanguage}
                onChange={(e) => setSettings(prev => ({ ...prev, outputLanguage: e.target.value }))}
                className={`w-full pl-4 pr-10 py-3 rounded-xl outline-none appearance-none cursor-pointer transition-all border backdrop-blur-sm text-sm font-medium ${inputClass}`}
            >
              {OUTPUT_LANGUAGES.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
          </div>
        </div>

      </div>

      <div className="p-6 border-t border-current border-opacity-10 mt-auto bg-black/5 dark:bg-white/5 backdrop-blur-xl">
        <button
          onClick={onGenerate}
          disabled={isDisabled || isGenerating}
          className={`
            glass-button w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300
            flex items-center justify-center space-x-3 text-current shadow-lg
            ${isDisabled 
              ? 'opacity-50 cursor-not-allowed grayscale' 
              : isGenerating 
                ? 'cursor-wait opacity-90'
                : 'hover:scale-[1.02] hover:bg-white/30'
            }
          `}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 opacity-70" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Synthesizing...</span>
            </>
          ) : (
            <>
              <Volume2 className="w-6 h-6" />
              <span>{labels.generate}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};