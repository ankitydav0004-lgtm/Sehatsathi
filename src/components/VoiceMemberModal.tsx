"use client";

import { useState, useEffect } from "react";
import { soundEngine } from "@/lib/audioService";
import { voiceEngine, VoiceResult } from "@/lib/voiceInput";
import { t, getLanguage } from "@/lib/i18n";
import { X, Mic, MicOff, UserPlus, CheckCircle2, Sparkles, Volume2 } from "lucide-react";

interface VoiceMemberModalProps {
  userId: number;
  isOpen: boolean;
  lang: string;
  onClose: () => void;
  onMemberAdded: (member: any) => void;
}

const RELATIONS = [
  "Father (Papa)", "Mother (Mummy)", "Spouse", "Son (Beta)", "Daughter (Beti)",
  "Grandfather (Dada)", "Grandmother (Dadi)", "Self (Aap)", "Other"
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"];

export default function VoiceMemberModal({ userId, isOpen, lang, onClose, onMemberAdded }: VoiceMemberModalProps) {
  const [step, setStep] = useState<"welcome" | "form">("welcome");
  const [mode, setMode] = useState<"voice" | "type" | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [currentField, setCurrentField] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    relation: "Father (Papa)",
    age: "35",
    gender: "Male",
    bloodGroup: "O+",
    chronicConditions: "",
    allergies: "",
    emergencyPhone: "",
  });

  const [transcriptLive, setTranscriptLive] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Smart phone number extractor from spoken words
  const extractPhoneNumber = (spokenText: string): string => {
    // Remove all non-digit characters first
    let cleaned = spokenText.replace(/\D/g, "");

    // If we have 10+ digits, take first 10
    if (cleaned.length >= 10) {
      return cleaned.slice(0, 10);
    }

    // Fallback: Try to convert common spoken number words
    const numberWords: Record<string, string> = {
      "zero": "0", "शून्य": "0", "shunya": "0",
      "one": "1", "एक": "1", "ek": "1",
      "two": "2", "दो": "2", "do": "2",
      "three": "3", "तीन": "3", "teen": "3",
      "four": "4", "चार": "4", "char": "4",
      "five": "5", "पांच": "5", "paanch": "5", "panch": "5",
      "six": "6", "छह": "6", "chhe": "6",
      "seven": "7", "सात": "7", "saat": "7",
      "eight": "8", "आठ": "8", "aath": "8",
      "nine": "9", "नौ": "9", "nau": "9",
    };

    let result = "";
    const words = spokenText.toLowerCase().split(/\s+/);
    for (const word of words) {
      if (numberWords[word]) {
        result += numberWords[word];
      } else if (/^\d$/.test(word)) {
        result += word;
      }
    }

    return result.slice(0, 10);
  };

  const langOption = getLanguage(lang);

  // Welcome voice message when modal opens
  useEffect(() => {
    if (isOpen && step === "welcome") {
      setTimeout(() => {
        const welcomeText = `Namaste! Main SEHAT SATHI AI Assistant hoon. Kya aap naya member add karna chahte hain? Aap bol kar proceed karna chahte hain ya type karke? Mic button dabakar voice mode select karein.`;
        soundEngine.speak(welcomeText, langOption.ttsLang);
        setStatusMessage("Voice ya Type mode chuniye...");
      }, 600);
    }
  }, [isOpen, step]);

  const startVoiceForField = (field: string) => {
    if (!voiceEngine.isSupported()) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    setCurrentField(field);
    setTranscriptLive("");
    setIsListening(true);
    setStatusMessage(`Boliye... (${field})`);

    voiceEngine.startListening(
      lang,
      (result: VoiceResult) => {
        setTranscriptLive(result.transcript);

        if (result.isFinal) {
          let value = result.transcript.trim();

          // Smart field mapping
          if (field === "name") {
            setForm(prev => ({ ...prev, name: value }));
          } else if (field === "age") {
            const num = parseInt(value.replace(/\D/g, "")) || 30;
            setForm(prev => ({ ...prev, age: num.toString() }));
          } else if (field === "relation") {
            const matched = RELATIONS.find(r => value.toLowerCase().includes(r.toLowerCase())) || value;
            setForm(prev => ({ ...prev, relation: matched }));
          } else if (field === "chronic") {
            setForm(prev => ({ ...prev, chronicConditions: value }));
          } else if (field === "phone") {
            const extractedPhone = extractPhoneNumber(value);
            if (extractedPhone.length >= 10) {
              setForm(prev => ({ ...prev, emergencyPhone: extractedPhone }));
              setStatusMessage(`Phone number detected: ${extractedPhone}`);
            } else {
              setForm(prev => ({ ...prev, emergencyPhone: value }));
            }
          }

          soundEngine.playSuccessSound();
          setStatusMessage(`"${value}" saved for ${field}`);
          setTimeout(() => {
            setTranscriptLive("");
            setCurrentField(null);
            setIsListening(false);
          }, 1200);
        }
      },
      () => {
        setIsListening(false);
        setCurrentField(null);
      },
      (err) => {
        setStatusMessage("Voice error: " + err);
        setIsListening(false);
      }
    );
  };

  const stopVoice = () => {
    voiceEngine.stopListening();
    setIsListening(false);
    setCurrentField(null);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) {
      alert("Member ka naam zaroori hai.");
      return;
    }

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: form.name.trim(),
          relation: form.relation,
          age: parseInt(form.age) || 30,
          gender: form.gender,
          bloodGroup: form.bloodGroup,
          chronicConditions: form.chronicConditions || "Koi nahi",
          allergies: form.allergies || "None",
          emergencyPhone: form.emergencyPhone,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        soundEngine.playSuccessSound();
        soundEngine.speak(`Naya member ${form.name} successfully add ho gaya hai!`, langOption.ttsLang);
        onMemberAdded(data.member);
        onClose();
        resetForm();
      } else {
        alert(data.error || "Member add karne me error aayi.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please try again.");
    }
  };

  const resetForm = () => {
    setForm({
      name: "", relation: "Father (Papa)", age: "35", gender: "Male",
      bloodGroup: "O+", chronicConditions: "", allergies: "", emergencyPhone: ""
    });
    setStep("welcome");
    setMode(null);
    setTranscriptLive("");
    setStatusMessage("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-teal-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-2xl flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Add New Family Member</h3>
              <p className="text-xs text-teal-400">{t(lang, "languageLabel")}: {langOption.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* STEP 1: Welcome + Mode Selection */}
        {step === "welcome" && (
          <div className="p-8 text-center space-y-8">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-teal-400 animate-pulse" />
            </div>

            <div>
              <p className="text-lg font-semibold text-white leading-tight">
                Kya aap <span className="text-teal-400">bol kar</span> naya member add karna chahte hain<br />
                ya <span className="text-amber-400">type karke</span>?
              </p>
              <p className="text-xs text-slate-400 mt-3">Voice mode me aap bolte jaayein, AI sunega aur form fill karega.</p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setMode("voice");
                  setStep("form");
                  soundEngine.speak("Voice mode shuru ho gaya hai. Mic button dabakar har field ke liye boliye.", langOption.ttsLang);
                }}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold flex items-center justify-center gap-3 hover:scale-105 transition-all active:scale-95"
              >
                <Mic className="w-6 h-6" />
                <span>Bol Kar Add Karein (Voice Mode)</span>
              </button>

              <button
                onClick={() => {
                  setMode("type");
                  setStep("form");
                }}
                className="w-full py-4 rounded-2xl border border-slate-600 hover:bg-slate-800 text-slate-200 font-medium transition-all"
              >
                Type Karke Add Karein
              </button>
            </div>

            <p className="text-[10px] text-slate-500">SEHAT SATHI Voice Assistant is listening in <strong>{langOption.name}</strong></p>
          </div>
        )}

        {/* STEP 2: Form with Voice + Type support */}
        {step === "form" && (
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {mode === "voice" && (
              <div className="bg-teal-950/60 border border-teal-400/30 rounded-2xl p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-teal-300 text-sm mb-2">
                  <Volume2 className="w-4 h-4" />
                  <span>Voice Input Active • {langOption.name}</span>
                </div>
                <p className="text-xs text-teal-200">{statusMessage || "Kisi field par Mic icon dabakar boliye"}</p>
                {transcriptLive && (
                  <div className="mt-3 p-3 bg-black/40 rounded-xl text-left text-sm font-medium text-amber-300 border border-amber-400/30">
                    "{transcriptLive}"
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Member Ka Naam</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex. Ramesh Sharma"
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                  />
                  {mode === "voice" && (
                    <button
                      type="button"
                      onClick={() => isListening ? stopVoice() : startVoiceForField("name")}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isListening && currentField === "name" ? "bg-red-500 animate-pulse" : "bg-teal-500 hover:bg-teal-600"}`}
                    >
                      {isListening && currentField === "name" ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Relation & Age */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Rishta</label>
                  <select
                    value={form.relation}
                    onChange={(e) => setForm({ ...form, relation: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                  >
                    {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Umar (saal)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                    />
                    {mode === "voice" && (
                      <button
                        type="button"
                        onClick={() => isListening ? stopVoice() : startVoiceForField("age")}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isListening && currentField === "age" ? "bg-red-500 animate-pulse" : "bg-teal-500 hover:bg-teal-600"}`}
                      >
                        {isListening && currentField === "age" ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Gender & Blood Group */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                  >
                    <option value="Male">Male (Purush)</option>
                    <option value="Female">Female (Mahila)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Blood Group</label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                  >
                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>

              {/* Chronic Conditions */}
              <div>
                <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Chronic Conditions (Optional)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.chronicConditions}
                    onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
                    placeholder="Diabetes, High BP, Asthma..."
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-teal-400"
                  />
                  {mode === "voice" && (
                    <button
                      type="button"
                      onClick={() => isListening ? stopVoice() : startVoiceForField("chronic")}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isListening && currentField === "chronic" ? "bg-red-500 animate-pulse" : "bg-teal-500 hover:bg-teal-600"}`}
                    >
                      {isListening && currentField === "chronic" ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Emergency Phone */}
              <div>
                <label className="block text-xs uppercase tracking-widest text-slate-400 mb-1">Emergency Contact Number</label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={form.emergencyPhone}
                    onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    placeholder="9876543210"
                    maxLength={10}
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-white font-mono focus:outline-none focus:border-teal-400"
                  />
                  {mode === "voice" && (
                    <button
                      type="button"
                      onClick={() => isListening ? stopVoice() : startVoiceForField("phone")}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isListening && currentField === "phone" ? "bg-red-500 animate-pulse" : "bg-teal-500 hover:bg-teal-600"}`}
                    >
                      {isListening && currentField === "phone" ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 mt-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-base flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-teal-500/30"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Save Member &amp; Close</span>
              </button>
            </form>
          </div>
        )}

        <div className="px-6 py-4 border-t border-slate-800 text-center text-[10px] text-slate-500">
          SEHAT SATHI • Team Titans • Voice + Type Hybrid Input
        </div>
      </div>
    </div>
  );
}
