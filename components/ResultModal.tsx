import React, { useRef, useState, useEffect } from 'react';
import { X, Download, Play, Pause, RefreshCw } from 'lucide-react';
import { AudioResult } from '../types';

interface ResultModalProps {
  audioResult: AudioResult | null;
  onClose: () => void;
  fileName: string;
}

export const ResultModal: React.FC<ResultModalProps> = ({ audioResult, onClose, fileName }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (audioResult && audioRef.current) {
      audioRef.current.src = audioResult.url;
    }
  }, [audioResult]);

  if (!audioResult) return null;

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) audioRef.current.currentTime = 0;
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioResult.url;
    link.download = `${fileName.slice(0, 20).replace(/\s+/g, '_')}_voxgen.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Audio Ready!</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-8 flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-lg flex items-center justify-center mb-6">
            <Volume2Icon className="w-10 h-10 text-white animate-pulse" />
          </div>
          
          <h4 className="text-lg font-medium text-slate-800 mb-1 text-center line-clamp-1 w-full px-4">
            {fileName || 'Untitled Audio'}
          </h4>
          <p className="text-sm text-slate-500 mb-8">Successfully generated</p>

          <audio 
            ref={audioRef}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            className="hidden"
          />

          {/* Custom Player Controls */}
          <div className="w-full space-y-4">
             {/* Progress Bar */}
             <div className="w-full bg-slate-100 rounded-full h-2 relative cursor-pointer group"
                onClick={(e) => {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const percent = (e.clientX - rect.left) / rect.width;
                   if(audioRef.current) {
                      audioRef.current.currentTime = percent * duration;
                   }
                }}
             >
                <div 
                  className="bg-blue-600 h-2 rounded-full relative" 
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                >
                   <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-blue-600 rounded-full shadow-sm scale-0 group-hover:scale-100 transition-transform"></div>
                </div>
             </div>
             
             <div className="flex justify-between text-xs font-medium text-slate-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
             </div>

             <div className="flex items-center justify-center space-x-6">
                 <button 
                  onClick={() => {
                     if(audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
                  }}
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Rewind 10s"
                 >
                   <RefreshCw className="w-5 h-5 -scale-x-100" />
                 </button>

                 <button 
                  onClick={togglePlay}
                  className="w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-200 transition-all hover:scale-105 active:scale-95"
                 >
                    {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                 </button>

                  <button 
                  onClick={() => {
                     if(audioRef.current) audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
                  }}
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Forward 10s"
                 >
                   <RefreshCw className="w-5 h-5" />
                 </button>
             </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
             onClick={handleDownload}
             className="flex-1 flex items-center justify-center space-x-2 bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-800 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Audio</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Volume2Icon = ({className}: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
)
