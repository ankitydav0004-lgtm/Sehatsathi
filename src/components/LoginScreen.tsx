"use client";

import { useState, useEffect } from "react";
import { soundEngine } from "@/lib/audioService";
import { Phone, ArrowRight, ShieldCheck, HeartPulse, UserCheck, Sparkles, Volume2 } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (user: any, members: any[]) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSpeakGuide = () => {
    soundEngine.speak("Namaste! Main aapka SEHAT SATHI AI Assistant hoon. Kripya apna mobile number aur naam enter karein.");
  };

  // Speak welcome message instantly on component mount
  useEffect(() => {
    soundEngine.speak("Swagat Hai SEHAT SATHI me! Main aapka Team Titans ka AI Assistant hoon. Apna mobile number enter karein.");
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!mobileNumber || mobileNumber.replace(/\D/g, "").length < 10) {
      setError("Kripya sahi 10-digit mobile number dalkar try karein.");
      soundEngine.speak("Kripya valid 10 digit mobile number dalein.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobileNumber: mobileNumber.replace(/\D/g, ""),
          name: name || "Mukhya Sathi",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login me samasya aayi.");
      }

      soundEngine.playSuccessSound();
      soundEngine.speak(`Login Safal Hua! Swagat Hai ${data.user.name || ""}`);
      onLoginSuccess(data.user, data.members);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to login. Please try again.");
      soundEngine.speak("Login me error aayi hai. Phir se try karein.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 text-slate-100 relative overflow-hidden">
      {/* Visual background lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-teal-500/30">
              <HeartPulse className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                  SEHAT SATHI
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-600/30 text-cyan-300 font-bold border border-cyan-500/40">
                  BY TEAM TITANS
                </span>
              </div>
              <p className="text-xs text-teal-400 font-medium">Smart Family Health & Emergency Companion</p>
            </div>
          </div>

          <button
            onClick={handleSpeakGuide}
            title="Listen to Assistant"
            className="p-2.5 rounded-full bg-slate-800/80 border border-teal-500/30 text-teal-300 hover:bg-teal-500/20 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium"
          >
            <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>AI Voice</span>
          </button>
        </div>

        {/* Title Tagline */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-white mb-1">
            SEHAT SATHI AI Assistant
          </h3>
          <p className="text-slate-400 text-sm">
            Apna mobile number enter karein.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-900/40 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
            <span>{error}</span>
          </div>
        )}

        {/* Direct Login Form (Name + Mobile Number Only) */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Aapka Naam
            </label>
            <input
              type="text"
              placeholder="Ex. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Mobile Number *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                required
                placeholder="9876543210"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                className="w-full pl-14 pr-4 py-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-all text-lg font-mono tracking-wider"
              />
              <Phone className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-base shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-6 disabled:opacity-50"
          >
            {loading ? (
              <span className="animate-pulse">Login ho raha hai...</span>
            ) : (
              <>
                <UserCheck className="w-5 h-5" />
                <span>Login Karein / Submit</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Feature badges */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center text-[11px] text-slate-400">
          <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
            <Sparkles className="w-4 h-4 text-teal-400 mx-auto mb-1" />
            <span>AI Prescription Scan</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
            <HeartPulse className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <span>Multi-Member Dashboard</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <span>Offline First Aid</span>
          </div>
        </div>

      </div>
    </div>
  );
}
