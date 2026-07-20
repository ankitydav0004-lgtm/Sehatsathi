"use client";

import { useState } from "react";
import { soundEngine } from "@/lib/audioService";
import { Camera, Upload, Sparkles, X, CheckCircle2, Volume2, FileText, Pill, AlertCircle, RefreshCw } from "lucide-react";

interface PrescriptionScannerProps {
  member: any;
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: (resData: any) => void;
}

export default function PrescriptionScanner({ member, isOpen, onClose, onScanComplete }: PrescriptionScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [scannedResult, setScannedResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"camera" | "upload" | "presets">("presets");
  const [error, setError] = useState("");

  if (!isOpen || !member) return null;

  const handleRunScan = async (samplePreset?: string) => {
    setScanning(true);
    setError("");
    setScannedResult(null);

    soundEngine.speak(`${member.name} ke prescription and medicine ko scan kar rahe hain. Kripya thoda wait karein.`);

    try {
      const res = await fetch("/api/prescriptions/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: member.id,
          samplePreset: samplePreset || "general_fever",
          imageBase64: previewImage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Scan karne me issue hua.");
      }

      setScannedResult(data);
      soundEngine.playSuccessSound();

      // Read out loud Hindi explanation
      if (data.hindiExplanation) {
        soundEngine.speak(data.audioMessage || data.hindiExplanation);
      }

      onScanComplete(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Prescription processing error.");
      soundEngine.speak("Prescription scan me issue aaya hai. Phir se koshish karein.");
    } finally {
      setScanning(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
        handleRunScan("general_fever");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto text-white">
      <div className="bg-slate-900 border border-teal-500/30 rounded-3xl w-full max-w-xl p-6 shadow-2xl shadow-teal-500/10 relative my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-teal-500/20">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Prescription & Medicine Scanner</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  AI OCR Engine
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Member: <strong className="text-teal-300 font-semibold">{member.name}</strong> ({member.relation})
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.stopSpeech();
              onClose();
            }}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab selection */}
        {!scannedResult && (
          <div className="flex bg-slate-950 rounded-xl p-1 mb-6 border border-slate-800">
            <button
              onClick={() => setActiveTab("presets")}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "presets" ? "bg-teal-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              ⚡ Instant Samples (Quick Demo)
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "upload" ? "bg-teal-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              📁 Upload Photo / Prescription
            </button>
          </div>
        )}

        {/* Scan in Progress Loader */}
        {scanning && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-teal-500/20 border-t-teal-400 animate-spin" />
              <Sparkles className="w-8 h-8 text-amber-300 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div>
              <p className="text-base font-bold text-white">Scanning Prescription & Extracting Medicines...</p>
              <p className="text-xs text-slate-400 mt-1">AI Doctor Assistant handwriting aur dosage parse kar raha hai</p>
            </div>
          </div>
        )}

        {/* Option 1: Sample Prescriptions */}
        {!scanning && !scannedResult && activeTab === "presets" && (
          <div className="space-y-3 mb-6">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Sample Doctor Slip / Medicine Photo Chunien:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={() => handleRunScan("general_fever")}
                className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-teal-400 text-left hover:bg-slate-800 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                    🌡️
                  </div>
                  <span className="font-bold text-sm text-white group-hover:text-teal-300">Fever & Viral Slip</span>
                </div>
                <p className="text-[11px] text-slate-400">Dr. S.K. Sharma • Paracetamol 650mg, Antibiotics, Gas Tab</p>
              </button>

              <button
                onClick={() => handleRunScan("diabetes")}
                className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-teal-400 text-left hover:bg-slate-800 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-xs">
                    🩺
                  </div>
                  <span className="font-bold text-sm text-white group-hover:text-teal-300">Sugar & BP Care</span>
                </div>
                <p className="text-[11px] text-slate-400">Dr. Anjali Verma • Metformin 500mg, BP Medicine</p>
              </button>

              <button
                onClick={() => handleRunScan("cough_syrup")}
                className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-teal-400 text-left hover:bg-slate-800 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs">
                    🧪
                  </div>
                  <span className="font-bold text-sm text-white group-hover:text-teal-300">Cough & Cold Care</span>
                </div>
                <p className="text-[11px] text-slate-400">Dr. R.K. Gupta • Ascoril LS Syrup, Montair LC</p>
              </button>
            </div>
          </div>
        )}

        {/* Option 2: Custom Upload */}
        {!scanning && !scannedResult && activeTab === "upload" && (
          <div className="mb-6">
            <label className="border-2 border-dashed border-teal-500/40 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-teal-400 hover:bg-teal-500/5 transition-all text-center">
              <Upload className="w-10 h-10 text-teal-400 mb-2" />
              <span className="text-sm font-bold text-white">Click to Upload Doctor Slip Photo</span>
              <span className="text-xs text-slate-400 mt-1">Supports JPG, PNG, Medical receipts & tablet strips</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Scanned Results Display & Spoken Explanation */}
        {!scanning && scannedResult && (
          <div className="space-y-4">
            {/* Success Banner */}
            <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-emerald-200 text-sm">
                  Scan Successful! Doctor Prescription Analyzed
                </h4>
                <p className="text-xs text-emerald-300/80 mt-0.5">
                  Extracted {scannedResult.medicines.length} medicines and automatically created medicine schedules for <strong>{member.name}</strong>.
                </p>
              </div>
            </div>

            {/* AI Voice Explanation Card */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 relative overflow-hidden">
              <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
                  <Volume2 className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>SEHAT SATHI AI Explanation (Hindi / Voice)</span>
                </div>
                <button
                  onClick={() => soundEngine.speak(scannedResult.audioMessage || scannedResult.hindiExplanation)}
                  className="px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-300 text-xs font-semibold hover:bg-teal-500/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Replay Audio</span>
                </button>
              </div>

              <div className="text-xs text-slate-200 whitespace-pre-line leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 font-sans">
                {scannedResult.hindiExplanation}
              </div>
            </div>

            {/* Extracted Medicines Cards */}
            <div>
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Auto-Generated Medicine Reminders for {member.name}:
              </p>
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {scannedResult.medicines.map((med: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 rounded-lg bg-teal-500/20 text-teal-300 shrink-0 mt-0.5">
                        <Pill className="w-4 h-4" />
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-white">{med.medicineName}</h5>
                        <p className="text-[11px] text-amber-300 font-medium">{med.purpose}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{med.instructionsHindi}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-slate-950 text-teal-300 font-medium border border-slate-700">
                        {med.foodRelation}
                      </span>
                      <div className="flex gap-1 mt-1 justify-end text-[10px] text-slate-300">
                        {med.morning && <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-300 rounded">Subah</span>}
                        {med.afternoon && <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-300 rounded">Dopahar</span>}
                        {med.night && <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded">Raat</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setScannedResult(null);
                  setPreviewImage(null);
                }}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Scan Another Prescription</span>
              </button>
              <button
                onClick={() => {
                  soundEngine.stopSpeech();
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 text-xs font-bold shadow-lg shadow-teal-500/20 cursor-pointer"
              >
                Done / View Dashboard
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
