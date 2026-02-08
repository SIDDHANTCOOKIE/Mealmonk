import React, { useEffect, useState } from 'react';

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const messages = [
    "INITIALIZING NUTRITION ENGINE...",
    "CALCULATING BASAL METABOLIC RATE...",
    "CONNECTING TO FOOD DATABASE...",
    "OPTIMIZING MACRO DISTRIBUTION...",
    "ANALYZING METABOLIC HISTORY...",
    "SYSTEM READY."
  ];

  useEffect(() => {
    let currentMessage = 0;
    
    const messageInterval = setInterval(() => {
      if (currentMessage < messages.length) {
        setLogs(prev => [...prev.slice(-4), messages[currentMessage]]); 
        currentMessage++;
      }
    }, 400);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          clearInterval(messageInterval);
          setTimeout(onComplete, 800);
          return 100;
        }
        return prev + 2;
      });
    }, 25);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50 overflow-hidden">
      <div className="absolute inset-0 bg-noise opacity-10"></div>
      
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-80 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <span className="text-emerald-500 font-mono text-[10px] tracking-[0.2em] animate-pulse">SYSTEM_BOOT</span>
          <span className="text-white font-mono text-2xl font-bold tracking-tight">{progress}%</span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="h-1 w-full bg-slate-900/50 rounded-full relative overflow-hidden backdrop-blur-sm border border-white/5">
          <div 
            className="absolute h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 transition-all duration-100 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Logs */}
        <div className="h-32 flex flex-col justify-end gap-2 mt-8 p-4 rounded-xl border border-white/5 bg-black/20 backdrop-blur-md">
          {logs.map((log, i) => (
            <div key={i} className="text-[10px] font-mono text-slate-400/80 flex items-center gap-2">
              <div className="w-1 h-1 bg-emerald-500 rounded-full shadow-glow" />
              <span className="uppercase tracking-wide">{log}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Preloader;