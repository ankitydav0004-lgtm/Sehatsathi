"use client";

import { useState, useEffect } from "react";
import { soundEngine } from "@/lib/audioService";
import { requestAllPermissions, getPermissionSummary, isMobileDevice, MOBILE_PERMISSIONS } from "@/lib/mobilePermissions";
import { Camera, Mic, MapPin, Bell, Speaker, Volume2, CheckCircle2, XCircle, RefreshCw, Shield, Smartphone, Sparkles } from "lucide-react";

interface MobilePermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAllPermissionsGranted: () => void;
}

const PERMISSION_ICONS: Record<string, any> = {
  camera: Camera,
  microphone: Mic,
  location: MapPin,
  notifications: Bell,
  speaker: Speaker,
  media: Volume2,
};

export default function MobilePermissionsModal({ isOpen, onClose, onAllPermissionsGranted }: MobilePermissionsModalProps) {
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"intro" | "checking" | "results">("intro");
  const [showSkipped, setShowSkipped] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep("intro");
      setPermissions([]);
      soundEngine.speak("SEHAT SATHI ko aapki phone ki zaroorat hai: Camera, Microphone, Location, Notifications, aur Speaker. Kripya inhe allow karein.");
    }
  }, [isOpen]);

  const handleRequestAll = async () => {
    setStep("checking");
    setLoading(true);
    soundEngine.speak("Ab aapke phone ke saare permissions check kar rahe hain. Kripya har ek ko allow karein.");

    try {
      const results = await requestAllPermissions();
      setPermissions(results);
      setStep("results");

      const { granted, total } = getPermissionSummary(results);
      soundEngine.speak(`Permissions check complete. ${granted} out of ${total} permissions granted.`);

      if (granted === total) {
        onAllPermissionsGranted();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestIndividual = async (perm: any) => {
    // Re-request specific permission
    if (perm.id === "notifications" && "Notification" in window) {
      await Notification.requestPermission();
    } else if (perm.id === "location" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 5000 });
    } else if ((perm.id === "camera" || perm.id === "microphone") && navigator.mediaDevices) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: perm.id === "camera",
          audio: perm.id === "microphone"
        });
        stream.getTracks().forEach((t) => t.stop());
      } catch {}
    }

    // Re-check all
    handleRequestAll();
  };

  const allGranted = permissions.length > 0 && permissions.every((p) => p.granted);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-teal-500/40 rounded-3xl w-full max-w-md shadow-2xl text-white overflow-hidden">

        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center">
                <Smartphone className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Mobile Permissions Required</h3>
                <p className="text-xs text-slate-400">SEHAT SATHI needs these to work perfectly</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === "intro" && (
            <div className="space-y-5">
              <div className="text-center py-4">
                <Sparkles className="w-10 h-10 text-teal-400 mx-auto mb-2 animate-pulse" />
                <p className="text-sm text-slate-300 mb-4">
                  SEHAT SATHI ko aapki phone se ye permissions chahiye takki sab features kaam karein:
                </p>
              </div>

              <div className="space-y-2.5">
                {MOBILE_PERMISSIONS.map((perm) => {
                  const Icon = PERMISSION_ICONS[perm.id] || Shield;
                  return (
                    <div key={perm.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-white">{perm.name}</p>
                        <p className="text-[11px] text-slate-400">{perm.desc}</p>
                      </div>
                      <span className="text-xl">{perm.icon}</span>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleRequestAll}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-base shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Shield className="w-5 h-5" />
                <span>Allow All Permissions</span>
              </button>

              <button
                onClick={() => {
                  setShowSkipped(true);
                  soundEngine.speak("Aapne skip kar diya. Kuch features shayad kaam nahi karenge.");
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
              >
                Skip for Now (Some features may not work)
              </button>
            </div>
          )}

          {step === "checking" && (
            <div className="text-center py-12 space-y-5">
              <div className="relative">
                <RefreshCw className="w-12 h-12 text-teal-400 mx-auto animate-spin" />
                <div className="absolute -inset-4 bg-teal-500/20 rounded-full blur-xl animate-pulse" />
              </div>
              <div>
                <p className="text-base font-bold text-white mb-1">Checking Permissions...</p>
                <p className="text-xs text-slate-400">Phone se permission maang rahe hain. Kripya har ek ko "Allow" karein.</p>
              </div>
            </div>
          )}

          {step === "results" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <CheckCircle2 className={`w-12 h-12 mx-auto mb-2 ${allGranted ? "text-emerald-400" : "text-amber-400"}`} />
                <p className="text-sm font-bold text-white">
                  {allGranted ? "All Permissions Granted!" : "Some Permissions Missing"}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {permissions.filter((p) => p.granted).length} / {permissions.length} permissions active
                </p>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {permissions.map((perm, idx) => {
                  const Icon = PERMISSION_ICONS[perm.name?.toLowerCase()] || Shield;
                  return (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${perm.granted ? "text-emerald-400" : "text-red-400"}`} />
                        <span className="text-sm text-white">{perm.name}</span>
                      </div>
                      {perm.granted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <button
                          onClick={() => handleRequestIndividual(perm)}
                          className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Grant
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (allGranted) {
                    onAllPermissionsGranted();
                  }
                  onClose();
                }}
                className={`w-full py-3.5 rounded-2xl font-bold text-base transition-all ${
                  allGranted
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 hover:scale-[1.02]"
                    : "bg-slate-800 text-slate-300 border border-slate-700"
                } cursor-pointer`}
              >
                {allGranted ? "✓ Continue to SEHAT SATHI" : "Continue Anyway (Limited Features)"}
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 text-center">
          <p className="text-[10px] text-slate-500">
            SEHAT SATHI by Team Titans • Permissions are only used for your health & safety
          </p>
        </div>
      </div>
    </div>
  );
}
