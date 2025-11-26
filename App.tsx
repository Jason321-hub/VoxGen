import React, { useState } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { SettingsSection } from './components/SettingsSection';
import { ResultModal } from './components/ResultModal';
import { GlobalSettingsModal } from './components/GlobalSettingsModal';
import { generateAudio, translateText } from './services/geminiService';
import { mixAudio } from './utils/audioUtils';
import { VoiceOption, SpeakingStyle, AudioFormat, GenerationSettings, AudioResult, AppTheme, UILanguage, AppSettings, TranslationTarget } from './types';

export default function App() {
  const [text, setText] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [audioResult, setAudioResult] = useState<AudioResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Modal State
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Audio Settings
  const [settings, setSettings] = useState<GenerationSettings>({
    voice: VoiceOption.StandardMale,
    style: SpeakingStyle.Standard,
    outputLanguage: 'Auto-Detect',
    format: AudioFormat.WAV,
    
    // Podcast & Music defaults
    isPodcastMode: false,
    speaker1Voice: VoiceOption.StandardMale,
    speaker2Voice: VoiceOption.FriendlyConversationalist,
    backgroundFiles: [],
    backgroundVolume: 0.2, // Default 20% volume for bg music
    loopBackground: true,
    customDuration: 0
  });

  // App Appearance/Logic Settings - Default to Amber
  const [appSettings, setAppSettings] = useState<AppSettings>({
    theme: AppTheme.Amber,
    uiLanguage: UILanguage.English
  });

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setAudioResult(null);

    try {
      // 1. Generate Raw Speech (PCM) from Gemini
      const { pcmData, sampleRate } = await generateAudio({
        text,
        voice: settings.voice,
        style: settings.style,
        outputLanguage: settings.outputLanguage,
        isPodcastMode: settings.isPodcastMode,
        speaker1Voice: settings.speaker1Voice,
        speaker2Voice: settings.speaker2Voice
      });

      // 2. Mix with Background Music & Handle Duration
      const finalBlob = await mixAudio({
        speechPCM: pcmData,
        speechSampleRate: sampleRate,
        bgFiles: settings.backgroundFiles,
        bgVolume: settings.backgroundVolume,
        loopBackground: settings.loopBackground,
        customDuration: settings.customDuration
      });

      // 3. Create Result
      const url = URL.createObjectURL(finalBlob);
      setAudioResult({ blob: finalBlob, url });

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate audio. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTranslateText = async (targetLang: TranslationTarget) => {
     if (!text.trim()) return;
     setIsTranslating(true);
     try {
       const translated = await translateText(text, targetLang);
       setText(translated);
     } catch (err: any) {
       setError("Translation failed. Please try again.");
     } finally {
       setIsTranslating(false);
     }
  };

  // Theme Background Maps
  const themeBackgrounds = {
    [AppTheme.Amber]: 'bg-gradient-to-br from-[#FFD194] via-[#D1913C] to-[#704214]', // More vibrant Amber
    [AppTheme.Ocean]: 'bg-gradient-to-br from-blue-100 via-sky-200 to-indigo-300',
    [AppTheme.Forest]: 'bg-gradient-to-br from-emerald-100 via-green-200 to-teal-300',
    [AppTheme.Midnight]: 'bg-gradient-to-br from-slate-900 via-slate-800 to-black'
  };

  // Translations / Text Resources
  const getTextResources = () => {
    switch (appSettings.uiLanguage) {
      case UILanguage.Spanish:
        return { 
          hero: { title: "Da vida a tus palabras", subtitle: "Audio realista e ilimitado, impulsado por IA." },
          labels: { 
            generate: "GENERAR AUDIO", settingsTitle: "Estudio de Audio", 
            voice: "Voz", style: "Estilo", theme: "Tema",
            placeholder: settings.isPodcastMode 
              ? "Escribe tu guion de podcast...\nSpeaker 1: Hola\nSpeaker 2: Hola Mundo"
              : "Escribe o pega tu guion ilimitado aquí...", 
            title: settings.isPodcastMode ? "Guion de Podcast" : "Editor de Guion"
          }
        };
      case UILanguage.French:
        return { 
          hero: { title: "Donnez vie à vos mots", subtitle: "Audio réaliste et illimité, propulsé par l'IA." },
          labels: { 
            generate: "GÉNÉRER AUDIO", settingsTitle: "Studio Audio", 
            voice: "Voix", style: "Style", theme: "Thème",
            placeholder: settings.isPodcastMode 
              ? "Écrivez votre script de podcast...\nSpeaker 1: Bonjour\nSpeaker 2: Bonjour le monde"
              : "Écrivez ou collez votre script illimité ici...",
            title: settings.isPodcastMode ? "Script Podcast" : "Éditeur de Script"
          }
        };
      case UILanguage.German:
        return { 
          hero: { title: "Erwecken Sie Worte", subtitle: "Grenzenloses, lebensechtes Audio, angetrieben von KI." },
          labels: { 
            generate: "AUDIO ERZEUGEN", settingsTitle: "Audio-Studio", 
            voice: "Stimme", style: "Stil", theme: "Thema",
            placeholder: settings.isPodcastMode 
              ? "Schreiben Sie Ihr Podcast-Skript...\nSpeaker 1: Hallo\nSpeaker 2: Hallo Welt"
              : "Schreiben oder fügen Sie Ihr Skript hier ein...",
            title: settings.isPodcastMode ? "Podcast-Skript" : "Skript-Editor"
          }
        };
      default:
        return { 
          hero: { title: "Bring Your Words to Life", subtitle: "Limitless, lifelike audio powered by AI." },
          labels: { 
            generate: "GENERATE AUDIO", settingsTitle: "Audio Studio", 
            voice: "Voice Actor", style: "Direction Style", theme: "Theme",
            placeholder: settings.isPodcastMode 
              ? "Write your podcast script here...\nSpeaker 1: Hello!\nSpeaker 2: Hi there, welcome to the show."
              : "Type or paste your limitless script here...",
            title: settings.isPodcastMode ? "Podcast Script" : "Script Editor"
          }
        };
    }
  };

  const textRes = getTextResources();
  const isDark = appSettings.theme === AppTheme.Midnight;

  return (
    <div className={`min-h-screen transition-colors duration-700 ease-in-out flex flex-col font-sans ${themeBackgrounds[appSettings.theme]}`}>
      
      {/* Dynamic Background Mesh */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
         <div className={`absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] mix-blend-overlay transition-colors duration-1000 animate-pulse
           ${appSettings.theme === AppTheme.Amber ? 'bg-orange-300 opacity-60' : 
             appSettings.theme === AppTheme.Ocean ? 'bg-blue-300 opacity-40' : 
             appSettings.theme === AppTheme.Forest ? 'bg-green-300 opacity-40' : 'bg-purple-900 opacity-40'}`} 
         />
         <div className={`absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] mix-blend-overlay transition-colors duration-1000
           ${appSettings.theme === AppTheme.Amber ? 'bg-yellow-200 opacity-60' : 
             appSettings.theme === AppTheme.Ocean ? 'bg-cyan-300 opacity-40' : 
             appSettings.theme === AppTheme.Forest ? 'bg-emerald-300 opacity-40' : 'bg-indigo-900 opacity-40'}`} 
         />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header 
          theme={appSettings.theme} 
          onOpenSettings={() => setIsSettingsModalOpen(true)}
        />
        
        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          
          {/* Hero Text */}
          <div className="mb-8 md:mb-12 text-center max-w-4xl mx-auto">
             <h2 className={`text-4xl md:text-6xl font-bold mb-4 serif-font tracking-tight transition-colors duration-500 drop-shadow-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
               {textRes.hero.title}
             </h2>
             <p className={`text-lg md:text-2xl transition-colors duration-500 font-light ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
               {textRes.hero.subtitle}
             </p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-500/20 backdrop-blur-xl border border-red-500/30 text-red-700 dark:text-red-200 rounded-2xl flex items-center justify-center shadow-lg max-w-2xl mx-auto animate-in fade-in slide-in-from-top-4">
              <span className="font-semibold mr-2">Error:</span> {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
            
            {/* Left Column: Settings */}
            <div className="lg:col-span-4 w-full order-2 lg:order-1 lg:sticky lg:top-28">
              <SettingsSection 
                settings={settings}
                setSettings={setSettings}
                theme={appSettings.theme}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                isDisabled={!text.trim()}
                labels={textRes.labels}
              />
            </div>

            {/* Right Column: Input */}
            <div className="lg:col-span-8 w-full order-1 lg:order-2">
              <InputSection 
                text={text} 
                setText={setText} 
                theme={appSettings.theme}
                labels={textRes.labels}
                onTranslate={handleTranslateText}
                isTranslating={isTranslating}
              />
            </div>

          </div>
        </main>

        <footer className={`py-6 mt-12 backdrop-blur-md border-t transition-colors duration-500 ${isDark ? 'border-white/10 text-slate-400' : 'border-slate-900/5 text-slate-600'}`}>
          <div className="max-w-7xl mx-auto px-4 text-center text-xs font-semibold uppercase tracking-widest opacity-70">
            <p>© {new Date().getFullYear()} VoxGen AI. Professional Synthesis.</p>
          </div>
        </footer>
      </div>

      {/* Result Modal */}
      {audioResult && (
        <ResultModal 
          audioResult={audioResult} 
          onClose={() => setAudioResult(null)}
          fileName={text} 
        />
      )}

      {/* Global Settings Modal */}
      <GlobalSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        appSettings={appSettings}
        setAppSettings={setAppSettings}
      />
    </div>
  );
}