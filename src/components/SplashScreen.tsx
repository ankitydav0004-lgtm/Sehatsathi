"use client";

import { useEffect, useState } from "react";
import { soundEngine } from "@/lib/audioService";
import { Activity, ShieldAlert, Sparkles, HeartPulse, ChevronRight } from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Play audio greeting
    const timerAudio = setTimeout(() => {
      soundEngine.speak("Welcome to SEHAT SATHI by team Titans. Swagat Hai!");
      soundEngine.playReminderChime();
    }, 400);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    const stageTimer1 = setTimeout(() => setStage(1), 1200);
    const stageTimer2 = setTimeout(() => setStage(2), 2400);

    return () => {
      clearInterval(interval);
      clearTimeout(timerAudio);
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 text-white overflow-hidden select-none">
      {/* Background Neon Glowing Particles & ECG Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-900/30 via-slate-950 to-slate-950" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent" />
      
      {/* Animated ECG Pulse Line in background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none flex items-center justify-center">
        <svg className="w-full h-48 text-emerald-400 stroke-current fill-none" viewBox="0 0 1000 100">
          <path
            d="M 0,50 L 200,50 L 220,20 L 240,80 L 260,10 L 280,90 L 300,50 L 1000,50"
            strokeWidth="3"
            className="animate-pulse"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-md w-full text-center flex flex-col items-center">
        {/* Animated Badge & Icon */}
        <div className="relative mb-8">
          <div className="absolute -inset-4 bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 rounded-full blur-xl opacity-75 animate-pulse" />
          <div className="relative w-28 h-28 rounded-3xl bg-slate-900/90 border border-teal-500/50 flex items-center justify-center shadow-2xl shadow-teal-500/20 backdrop-blur-md">
            <HeartPulse className="w-16 h-16 text-teal-400 animate-bounce" />
            <Sparkles className="w-6 h-6 text-amber-300 absolute top-2 right-2 animate-spin" />
          </div>
        </div>

        {/* Branding Title */}
        <div className="space-y-2 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wider uppercase">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            Smart Family Health Companion
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-teal-200 to-emerald-400 bg-clip-text text-transparent drop-shadow-sm">
            SEHAT SATHI
          </h1>

          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-slate-400 text-sm font-medium">crafted with care</span>
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-bold tracking-wide shadow-md shadow-cyan-500/20">
              BY TEAM TITANS
            </span>
          </div>
        </div>

        {/* Dynamic Taglines */}
        <p className="text-slate-300 text-sm max-w-xs h-10 transition-all duration-300">
          {stage === 0 && "Initializing Smart Health Engine..."}
          {stage === 1 && "Connecting Offline First Aid & Scan Tools..."}
          {stage === 2 && "Aapki Aur Aapke Parivar Ki Sehat Ka Sathi!"}
        </p>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-2.5 p-0.5 mb-8 border border-slate-700/60 shadow-inner">
          <div
            className="bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-400 h-full rounded-full transition-all duration-150 shadow-sm shadow-emerald-400/50"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Enter App Button */}
        <button
          onClick={() => {
            soundEngine.playSuccessSound();
            onComplete();
          }}
          className="group relative w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 font-bold text-base shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Get Started / Login</span>
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        <p className="mt-4 text-xs text-slate-500">
          🔒 Offline Capable • AI Voice Assistant • Emergency Triage
        </p>
      </div>
    </div>
  );
}
