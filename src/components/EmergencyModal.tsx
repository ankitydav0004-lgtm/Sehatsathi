"use client";

import { useState, useEffect, useCallback } from "react";
import { soundEngine } from "@/lib/audioService";
import { OFFLINE_EMERGENCY_GUIDES, EmergencyGuide } from "@/lib/offlineGuides";
import {
  PhoneCall, ShieldAlert, Volume2, VolumeX, AlertTriangle, X, Search,
  MapPin, Navigation, LocateFixed, Loader2, Compass, HeartPulse, Building2, ExternalLink
} from "lucide-react";

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMember?: any;
}

export default function EmergencyModal({ isOpen, onClose, activeMember }: EmergencyModalProps) {
  const [selectedGuide, setSelectedGuide] = useState<EmergencyGuide>(OFFLINE_EMERGENCY_GUIDES[0]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [customSymptom, setCustomSymptom] = useState("");
  const [aiTriageReply, setAiTriageReply] = useState("");

  // GPS for Google Maps Live Location & Nearest Emergency Hospital
  const [gpsLoc, setGpsLoc] = useState<{ lat: number; lon: number; accuracy?: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [gpsError, setGpsStatusError] = useState("");

  // Fetch current phone GPS location for Google Maps Emergency Hospitals
  const fetchGpsLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus("error");
      setGpsStatusError("GPS feature browser me support nahi karta.");
      return;
    }

    setGpsStatus("loading");
    setGpsStatusError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        };
        setGpsLoc(loc);
        setGpsStatus("ready");
        soundEngine.playSuccessSound();
      },
      (err) => {
        setGpsStatus("error");
        setGpsStatusError("GPS location detect nahi ho payi. Phone settings check karein.");
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchGpsLocation();
    }
  }, [isOpen, fetchGpsLocation]);

  if (!isOpen) return null;

  const handleSpeakGuide = (guide: EmergencyGuide) => {
    soundEngine.playEmergencySiren();
    setIsPlayingAudio(true);
    soundEngine.speak(guide.voiceAudioText);
  };

  const handleStopAudio = () => {
    setIsPlayingAudio(false);
    soundEngine.stopSpeech();
  };

  const handleSearchEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSymptom) return;
    const query = customSymptom.toLowerCase();
    let reply = "";
    if (query.includes("fever") || query.includes("bukhar")) {
      reply = "Tez bukhar me patient ko gungune paani se patti karein aur Paracetamol lein. 102°F se upar turant hospital lejayein.";
    } else if (query.includes("cut") || query.includes("wound") || query.includes("khoon")) {
      reply = "Zakhm par saaf kapde se continuous 10 minute tak pressure banayein. Wounded area ko dil ke level se upar rakhein.";
    } else if (query.includes("burn") || query.includes("jal")) {
      reply = "Jale hue part par room temperature ka paani 15 minute bahayein. Toothpaste ya barf mat lagayein.";
    } else {
      reply = "Emergency me patient ko hosh me rakhein, saans check karein aur 108 Ambulance call karein ya Google Maps se nearest hospital pahuchiein.";
    }
    setAiTriageReply(reply);
    soundEngine.speak(reply);
  };

  // Build Google Maps emergency query URLs
  const getGoogleMapsHospitalsUrl = () => {
    if (gpsLoc) {
      return `https://www.google.com/maps/search/24x7+emergency+hospital+trauma+icu/@${gpsLoc.lat},${gpsLoc.lon},14z`;
    }
    return `https://www.google.com/maps/search/emergency+hospital+near+me`;
  };

  const getGoogleMapsRouteUrl = () => {
    if (gpsLoc) {
      return `https://www.google.com/maps/dir/?api=1&origin=${gpsLoc.lat},${gpsLoc.lon}&destination=Emergency+ICU+Hospital&travelmode=driving`;
    }
    return `https://www.google.com/maps/search/nearest+hospital`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-red-950/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto text-white">
      <div className="bg-slate-900 border-2 border-red-500 rounded-3xl w-full max-w-2xl p-6 shadow-2xl shadow-red-600/30 relative my-6">

        {/* Top Header Banner */}
        <div className="flex items-center justify-between border-b border-red-500/40 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center animate-pulse shadow-lg shadow-red-600/50">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-red-400 tracking-wider">CRITICAL EMERGENCY MODE</h2>
                <span className="px-2 py-0.5 rounded text-[10px] bg-red-500/20 text-red-300 border border-red-500/40 font-bold uppercase tracking-widest animate-pulse">
                  OFFLINE FIRST AID
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Target Patient: <strong className="text-white font-bold">{activeMember?.name || "Family Member"}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={() => { handleStopAudio(); onClose(); }}
            className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-red-900/50 border border-slate-700 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 🚑 1-TAP EMERGENCY AMBULANCE HOTLINES BAR */}
        <div className="mb-5 bg-red-950/60 p-4 rounded-2xl border-2 border-red-500/50 shadow-xl">
          <p className="text-xs font-black text-red-300 uppercase tracking-wider mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-red-400 animate-bounce" />
              1-Tap Direct Emergency Hotline Calling:
            </span>
            <span className="text-[10px] text-amber-300 bg-red-900/80 px-2 py-0.5 rounded border border-red-500/40">
              Works Offline
            </span>
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <a
              href="tel:108"
              onClick={() => soundEngine.playEmergencySiren()}
              className="py-3.5 px-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-red-600/40 transition-all active:scale-95 cursor-pointer border border-red-300"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              <span>108 Ambulance</span>
            </a>

            <a
              href="tel:102"
              className="py-3.5 px-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer border border-amber-400"
            >
              <PhoneCall className="w-4 h-4" />
              <span>102 Health Call</span>
            </a>

            <a
              href="tel:112"
              className="py-3.5 px-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer border border-blue-400"
            >
              <PhoneCall className="w-4 h-4" />
              <span>112 Unified SOS</span>
            </a>

            <a
              href="tel:1800116117"
              className="py-3.5 px-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer border border-purple-400"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Poison Triage</span>
            </a>
          </div>
        </div>

        {/* 🗺️ GOOGLE MAPS LIVE LOCATION & NEAREST EMERGENCY HOSPITAL TRACKER */}
        <div className="mb-5 bg-gradient-to-r from-slate-950 via-blue-950 to-slate-950 p-4.5 rounded-2xl border-2 border-blue-500/60 shadow-2xl">
          <div className="flex items-center justify-between border-b border-blue-500/30 pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400 text-blue-300 flex items-center justify-center">
                <MapPin className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-blue-200">Google Maps Emergency Hospital Navigator</h3>
                <p className="text-[11px] text-slate-300">Aapki GPS location se najbli 24x7 ICU hospitals aur route</p>
              </div>
            </div>

            <button
              onClick={fetchGpsLocation}
              className="px-3 py-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600 border border-blue-400 text-blue-200 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
            >
              {gpsStatus === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
              <span>GPS Refresh</span>
            </button>
          </div>

          {/* GPS Coordinates Display */}
          <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between text-xs mb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              {gpsStatus === "ready" && gpsLoc ? (
                <span className="text-emerald-300 font-mono font-semibold">
                  📍 {gpsLoc.lat.toFixed(5)}°N, {gpsLoc.lon.toFixed(5)}°E (±{gpsLoc.accuracy}m accuracy)
                </span>
              ) : gpsStatus === "loading" ? (
                <span className="text-amber-300 animate-pulse">🛰️ Fetching Live GPS Location...</span>
              ) : (
                <span className="text-slate-400">📍 Default area search active</span>
              )}
            </div>
          </div>

          {/* Direct Google Maps Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={getGoogleMapsHospitalsUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playSuccessSound()}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-blue-300"
            >
              <Building2 className="w-4 h-4" />
              <span>Open Google Maps Emergency Hospitals</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={getGoogleMapsRouteUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playSuccessSound()}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-emerald-300"
            >
              <Navigation className="w-4 h-4" />
              <span>Direct Route To Nearest Hospital</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Offline AI Triage Search bar */}
        <div className="mb-4">
          <form onSubmit={handleSearchEmergency} className="relative">
            <input
              type="text"
              placeholder="Instant First Aid Search (Chest Pain, Snake bite, Bleeding, Burn)..."
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              className="w-full pl-10 pr-24 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-red-500"
            />
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-500 cursor-pointer"
            >
              Search
            </button>
          </form>
          {aiTriageReply && (
            <div className="mt-2 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs font-medium">
              🤖 <strong>Offline AI Advice:</strong> {aiTriageReply}
            </div>
          )}
        </div>

        {/* Category Triage Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
          {OFFLINE_EMERGENCY_GUIDES.map((g) => (
            <button
              key={g.id}
              onClick={() => { setSelectedGuide(g); handleSpeakGuide(g); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 border transition-all cursor-pointer ${
                selectedGuide.id === g.id
                  ? "bg-red-600 border-red-400 text-white shadow-lg shadow-red-600/30 scale-105"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
            >
              {g.titleHindi}
            </button>
          ))}
        </div>

        {/* Selected Offline First Aid Card */}
        <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded bg-red-600 text-white font-black uppercase">{selectedGuide.urgency}</span>
                <h3 className="text-base font-bold text-white">{selectedGuide.titleHindi}</h3>
              </div>
              <p className="text-xs text-amber-300 mt-1 font-semibold">⚡ Quick Step: {selectedGuide.quickAction}</p>
            </div>
            <button
              onClick={() => (isPlayingAudio ? handleStopAudio() : handleSpeakGuide(selectedGuide))}
              className="p-3 rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 text-xs font-bold shadow-md cursor-pointer"
            >
              {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-pulse" />}
              <span>{isPlayingAudio ? "Stop Voice" : "Listen Step Voice"}</span>
            </button>
          </div>

          <div>
            <p className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">✅ Step-by-Step Emergency First Aid:</p>
            <ol className="space-y-2">
              {selectedGuide.stepsHindi.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[11px] font-bold flex items-center justify-center shrink-0">{idx + 1}</span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-red-950/40 border border-red-500/30 p-3 rounded-xl">
            <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>❌ Ye Bilkul Mat Karein:</span>
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-red-200/90 pl-1">
              {selectedGuide.doNotDoHindi.map((dont, idx) => (
                <li key={idx}>{dont}</li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
