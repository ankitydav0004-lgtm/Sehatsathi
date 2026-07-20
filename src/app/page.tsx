"use client";

import { useState, useEffect } from "react";
import SplashScreen from "@/components/SplashScreen";
import LoginScreen from "@/components/LoginScreen";
import VoiceMemberModal from "@/components/VoiceMemberModal";
import PrescriptionScanner from "@/components/PrescriptionScanner";
import EmergencyModal from "@/components/EmergencyModal";
import AiAssistantWidget from "@/components/AiAssistantWidget";
import MedicineReminders from "@/components/MedicineReminders";
import HealthHistoryTimeline from "@/components/HealthHistoryTimeline";
import NearbyHospitals from "@/components/NearbyHospitals";
import MobilePermissionsModal from "@/components/MobilePermissionsModal";
import { soundEngine } from "@/lib/audioService";
import { LANGUAGES, getLanguage, t } from "@/lib/i18n";
import { 
  HeartPulse, ShieldAlert, Camera, Plus, Users, UserCheck, Volume2, 
  Wifi, WifiOff, Activity, Bell, Settings, LogOut, Sparkles, AlertTriangle, Trash2, Languages 
} from "lucide-react";

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [activeMember, setActiveMember] = useState<any>(null);

  // Modals
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);

  // Member data states
  const [medicines, setMedicines] = useState<any[]>([]);
  const [doseLogs, setDoseLogs] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);

  // Connectivity status
  const [isOffline, setIsOffline] = useState(false);

  // Multi-language selection (drives both written text and AI voice)
  const [lang, setLang] = useState("hinglish");

  const handleLanguageChange = (newLang: string) => {
    setLang(newLang);
    const opt = getLanguage(newLang);
    soundEngine.setDefaultLang(opt.ttsLang);
    if (typeof window !== "undefined") {
      localStorage.setItem("sehat_sathi_lang", newLang);
    }
    soundEngine.playSuccessSound();
    soundEngine.speak(t(newLang, "langChanged"), opt.ttsLang);
  };

  // Check offline listener & load cached session
  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);

      // Restore saved language preference
      const savedLang = localStorage.getItem("sehat_sathi_lang");
      if (savedLang) {
        setLang(savedLang);
        soundEngine.setDefaultLang(getLanguage(savedLang).ttsLang);
      }

      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      // Load saved user from localstorage if present
      const savedUser = localStorage.getItem("sehat_sathi_user");
      const savedMembers = localStorage.getItem("sehat_sathi_members");

      if (savedUser && savedMembers) {
        try {
          const parsedUser = JSON.parse(savedUser);
          const parsedMembers = JSON.parse(savedMembers);
          setUser(parsedUser);
          setMembers(parsedMembers);
          if (parsedMembers.length > 0) {
            setActiveMember(parsedMembers[0]);
          }
        } catch (e) {
          console.error("Cache load error", e);
        }
      }

      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, []);

  // Sync member data when active member changes
  const fetchMemberDetails = async (memberId: number) => {
    try {
      // Fetch medicines & logs
      const medRes = await fetch(`/api/medicines?memberId=${memberId}`);
      if (medRes.ok) {
        const medData = await medRes.json();
        setMedicines(medData.medicines || []);
        setDoseLogs(medData.logs || []);
      }

      // Fetch health records & prescriptions history
      const recRes = await fetch(`/api/health-records?memberId=${memberId}`);
      if (recRes.ok) {
        const recData = await recRes.json();
        setRecords(recData.records || []);
        setPrescriptions(recData.prescriptions || []);
      }
    } catch (err) {
      console.error("Fetch member data error:", err);
    }
  };

  useEffect(() => {
    if (activeMember?.id) {
      fetchMemberDetails(activeMember.id);
    }
  }, [activeMember?.id]);

  const handleLoginSuccess = (userData: any, membersData: any[]) => {
    setUser(userData);
    setMembers(membersData);
    if (membersData.length > 0) {
      setActiveMember(membersData[0]);
    }
    // Save cache for offline mode
    if (typeof window !== "undefined") {
      localStorage.setItem("sehat_sathi_user", JSON.stringify(userData));
      localStorage.setItem("sehat_sathi_members", JSON.stringify(membersData));
    }

    // Show mobile permissions modal after login (for camera, mic, location, notifications)
    setTimeout(() => {
      setIsPermissionsOpen(true);
    }, 800);
  };

  const handleLogout = () => {
    soundEngine.speak("Aap log out ho rahe hain. Apne sehat ka dhyan rakhein.");
    setUser(null);
    setMembers([]);
    setActiveMember(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("sehat_sathi_user");
      localStorage.removeItem("sehat_sathi_members");
    }
  };

  const handleRemoveMember = async (member: any, e: React.MouseEvent) => {
    e.stopPropagation();

    const confirmed = window.confirm(`${member.name} — ${t(lang, "confirmRemove")}`);
    if (!confirmed) return;

    try {
      await fetch(`/api/members?id=${member.id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Remove member error:", err);
    }

    const updated = members.filter((m) => m.id !== member.id);
    setMembers(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("sehat_sathi_members", JSON.stringify(updated));
    }

    // If removed member was active, switch to first remaining member
    if (activeMember?.id === member.id) {
      setActiveMember(updated.length > 0 ? updated[0] : null);
    }

    soundEngine.playSuccessSound();
    soundEngine.speak(`${member.name} - ${t(lang, "memberRemoved")}`);
  };

  const handleMemberAdded = (newMember: any) => {
    const updated = [...members, newMember];
    setMembers(updated);
    setActiveMember(newMember);
    if (typeof window !== "undefined") {
      localStorage.setItem("sehat_sathi_members", JSON.stringify(updated));
    }
  };

  // 1. Splash Screen
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // 2. Login Screen
  if (!user) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative pb-20 selection:bg-teal-500 selection:text-slate-950">
      
      {/* Background Lighting Gradients */}
      <div className="fixed top-0 left-1/3 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-10 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Titans Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-wider bg-gradient-to-r from-white via-teal-200 to-emerald-300 bg-clip-text text-transparent">
                  SEHAT SATHI
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-600/30 text-cyan-300 font-bold border border-cyan-500/40">
                  BY TEAM TITANS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{t(lang, "tagline")}</p>
            </div>
          </div>

          {/* Controls & Offline Status */}
          <div className="flex items-center gap-3">
            {/* 🌐 Multi-Language Selector (drives written text + AI voice) */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-800/90 border border-teal-500/40">
              <Languages className="w-4 h-4 text-teal-400 shrink-0" />
              <select
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value)}
                title={t(lang, "languageLabel")}
                className="bg-transparent text-xs text-teal-200 font-semibold focus:outline-none cursor-pointer max-w-[130px]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Offline indicator */}
            <div
              className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                isOffline
                  ? "bg-amber-950 text-amber-300 border-amber-500/50 animate-pulse"
                  : "bg-emerald-950/80 text-emerald-300 border-emerald-500/40"
              }`}
            >
              {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isOffline ? t(lang, "offline") : t(lang, "online")}</span>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-950/60 text-slate-400 hover:text-red-300 border border-slate-700 hover:border-red-500/50 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto w-full px-4 pt-4 space-y-6 flex-1">
        
        {/* 🚨 PROMINENT BIG EMERGENCY SOURCE BUTTON BAR 🚨 */}
        <div className="relative group overflow-hidden rounded-3xl bg-gradient-to-r from-red-950 via-red-900 to-amber-950 border-2 border-red-500 p-5 shadow-2xl shadow-red-600/30">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/20 rounded-full blur-2xl pointer-events-none group-hover:bg-red-600/30 transition-all" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <button
                onClick={() => {
                  soundEngine.playEmergencySiren();
                  setIsEmergencyOpen(true);
                }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-red-500 text-white flex items-center justify-center shadow-2xl shadow-red-600/60 animate-bounce hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0 border-2 border-red-300"
              >
                <ShieldAlert className="w-9 h-9" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-red-500 text-white font-black tracking-widest animate-pulse">
                    EMERGENCY CALL & FIRST AID
                  </span>
                  <span className="text-[10px] text-amber-300 font-semibold">Offline Ready</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black text-white mt-1">
                  {t(lang, "emergencyTitle")}
                </h2>
                <p className="text-xs text-red-200 mt-0.5">
                  {t(lang, "emergencyDesc")}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                soundEngine.playEmergencySiren();
                setIsEmergencyOpen(true);
              }}
              className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-500 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-red-600/50 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-red-300 flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-5 h-5 animate-pulse" />
              <span>{t(lang, "openEmergency")}</span>
            </button>
          </div>
        </div>

        {/* Family Member Carousel / Bar */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-400" />
              <h3 className="font-bold text-sm text-white">{t(lang, "membersTitle")} ({members.length}):</h3>
            </div>

            <button
              onClick={() => setIsMemberModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-teal-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t(lang, "addMember")}</span>
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
            {members.map((m) => {
              const isActive = activeMember?.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setActiveMember(m);
                    soundEngine.playReminderChime();
                    soundEngine.speak(`${m.name} ${t(lang, "dashboardSelected")}`);
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 shrink-0 min-w-[200px] relative ${
                    isActive
                      ? "bg-gradient-to-r from-teal-950/80 to-emerald-950/80 border-teal-400 shadow-lg shadow-teal-500/20 scale-[1.02]"
                      : "bg-slate-950/80 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={m.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
                    alt={m.name}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-700"
                  />

                  <div className="overflow-hidden flex-1">
                    <h4 className="font-bold text-sm text-white truncate flex items-center gap-1">
                      <span>{m.name}</span>
                      {isActive && <UserCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
                    </h4>
                    <p className="text-[11px] text-teal-300 font-medium">{m.relation} • {m.age} Yrs</p>
                  </div>

                  {/* Camera Icon Attached to member card for quick scanner */}
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMember(m);
                        setIsScannerOpen(true);
                        soundEngine.speak(`${m.name} ${t(lang, "scannerOpened")}`);
                      }}
                      title={`Scan Prescription for ${m.name}`}
                      className="p-2 rounded-xl bg-teal-500/20 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border border-teal-500/40 transition-all cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                    </button>

                    {/* 🗑️ Remove Member Button */}
                    <button
                      onClick={(e) => handleRemoveMember(m, e)}
                      title={`${t(lang, "removeMember")}: ${m.name}`}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/40 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Member Header Card */}
        {activeMember && (
          <div className="bg-slate-900 border border-teal-500/30 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              <div className="flex items-center gap-4">
                <img
                  src={activeMember.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
                  alt={activeMember.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-400 shadow-md shadow-teal-500/20"
                />

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-white">{activeMember.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-bold">
                      {activeMember.relation}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-1">
                    <span>Umar: <strong>{activeMember.age} Yrs</strong></span>
                    <span>Gender: <strong>{activeMember.gender}</strong></span>
                    <span>Blood: <strong className="text-red-400">🩸 {activeMember.bloodGroup || "O+"}</strong></span>
                    {activeMember.chronicConditions && (
                      <span className="text-amber-300 font-semibold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                        Conditions: {activeMember.chronicConditions}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Prescription Scan Button right next to member name */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setIsScannerOpen(true);
                    soundEngine.speak(`${activeMember.name} ke doctor prescription scan mode active.`);
                  }}
                  className="w-full md:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer border border-teal-300"
                >
                  <Camera className="w-5 h-5" />
                  <span>{t(lang, "scanRx")}</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Member Dashboard Grid */}
        {activeMember && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Medicine Reminders & Sound Alert Checklist */}
            <MedicineReminders
              member={activeMember}
              medicines={medicines}
              logs={doseLogs}
              onOpenScanner={() => setIsScannerOpen(true)}
              onRefreshMeds={() => fetchMemberDetails(activeMember.id)}
            />

            {/* Member Medical Timeline & History Log */}
            <HealthHistoryTimeline
              member={activeMember}
              records={records}
              prescriptions={prescriptions}
              onRecordAdded={() => fetchMemberDetails(activeMember.id)}
            />
          </div>
        )}

        {/* Nearby Hospitals & Pharmacies Suggestor */}
        <NearbyHospitals />

      </main>

      {/* Persistent Floating Voice AI Companion (speaks & writes in selected language) */}
      <AiAssistantWidget activeMember={activeMember} currentScreen="dashboard" lang={lang} />

      {/* Voice-First Member Add Modal (with welcome voice + voice or type option) */}
      <VoiceMemberModal
        userId={user.id}
        isOpen={isMemberModalOpen}
        lang={lang}
        onClose={() => setIsMemberModalOpen(false)}
        onMemberAdded={handleMemberAdded}
      />

      <PrescriptionScanner
        member={activeMember}
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanComplete={() => {
          if (activeMember?.id) {
            fetchMemberDetails(activeMember.id);
          }
        }}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        activeMember={activeMember}
      />

      {/* Mobile Permissions Request Modal (Camera, Mic, Location, Notifications, Speaker) */}
      <MobilePermissionsModal
        isOpen={isPermissionsOpen}
        onClose={() => setIsPermissionsOpen(false)}
        onAllPermissionsGranted={() => {
          soundEngine.speak("Sabhi permissions granted! SEHAT SATHI ab puri tarah kaam karega.");
        }}
      />

    </div>
  );
}
