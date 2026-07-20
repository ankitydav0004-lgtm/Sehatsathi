"use client";

import { useState } from "react";
import { soundEngine } from "@/lib/audioService";
import { X, UserPlus, Heart, Shield, PhoneCall, AlertCircle, Sparkles } from "lucide-react";

interface MemberModalProps {
  userId: number;
  isOpen: boolean;
  onClose: () => void;
  onMemberAdded: (member: any) => void;
}

const PRESET_RELATIONS = [
  { label: "Father (Papa)", icon: "👨" },
  { label: "Mother (Mummy)", icon: "👩" },
  { label: "Spouse (Pati/Patni)", icon: "💍" },
  { label: "Child (Beta/Beti)", icon: "👦" },
  { label: "Grandparent (Dada/Dadi)", icon: "👵" },
  { label: "Self (Apna)", icon: "🧑" },
  { label: "Other Relative", icon: "🏠" }
];

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80"
];

export default function MemberModal({ userId, isOpen, onClose, onMemberAdded }: MemberModalProps) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("Father (Papa)");
  const [age, setAge] = useState("55");
  const [gender, setGender] = useState("Male");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [chronicConditions, setChronicConditions] = useState("");
  const [allergies, setAllergies] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Member ka naam zaroori hai.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: name.trim(),
          relation,
          age: parseInt(age) || 30,
          gender,
          bloodGroup,
          chronicConditions: chronicConditions || "Koi bimari nahi",
          allergies: allergies || "Koi allergy nahi",
          emergencyPhone,
          avatarUrl: selectedAvatar,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Member add karne me error aayi.");
      }

      soundEngine.playSuccessSound();
      soundEngine.speak(`Naya member ${name} add ho gaye hain!`);
      onMemberAdded(data.member);
      onClose();
      
      // Reset form
      setName("");
      setChronicConditions("");
      setAllergies("");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative my-8 text-white">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Naya Member Add Karein</h3>
              <p className="text-xs text-slate-400">Family member ka profile and health record setup karein</p>
            </div>
          </div>
          <button
            onClick={onClose}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Member Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Member Ka Naam *
            </label>
            <input
              type="text"
              required
              placeholder="Ex. Ramesh Sharma / Mummy / Beta"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 text-sm"
            />
          </div>

          {/* Relation & Avatar */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Rishta (Relation)
              </label>
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-400 text-sm"
              >
                {PRESET_RELATIONS.map((r, idx) => (
                  <option key={idx} value={r.label}>
                    {r.icon} {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Umar (Age in Years)
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
          </div>

          {/* Gender & Blood Group */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-400 text-sm"
              >
                <option value="Male">Purush (Male)</option>
                <option value="Female">Mahila (Female)</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-400 text-sm"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-", "Unknown"].map((bg) => (
                  <option key={bg} value={bg}>
                    🩸 {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Avatar Select */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Avatar Select Karein
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {PRESET_AVATARS.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Avatar ${idx}`}
                  onClick={() => setSelectedAvatar(url)}
                  className={`w-12 h-12 rounded-2xl object-cover cursor-pointer border-2 transition-all shrink-0 ${
                    selectedAvatar === url ? "border-teal-400 scale-105 shadow-md shadow-teal-500/30" : "border-slate-700 opacity-60 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Chronic conditions */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Chronic Diseases / Purani Bimari (Optional)</span>
              <span className="text-[10px] text-teal-400">BP, Sugar, Asthma etc.</span>
            </label>
            <input
              type="text"
              placeholder="Ex. High BP, Type 2 Diabetes, Asthma"
              value={chronicConditions}
              onChange={(e) => setChronicConditions(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm"
            />
          </div>

          {/* Emergency Phone */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Emergency Contact Number
            </label>
            <input
              type="tel"
              placeholder="Ex. 9876543210"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-base shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-5 h-5" />
              <span>{loading ? "Add ho raha hai..." : "Member Save Karein"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
