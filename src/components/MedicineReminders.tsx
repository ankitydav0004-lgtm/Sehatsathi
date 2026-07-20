"use client";

import { useState } from "react";
import { soundEngine } from "@/lib/audioService";
import confetti from "canvas-confetti";
import { Pill, CheckCircle2, Clock, Plus, AlertCircle, Sun, Moon, Sunrise, Sunset, Volume2 } from "lucide-react";

interface MedicineRemindersProps {
  member: any;
  medicines: any[];
  logs: any[];
  onOpenScanner: () => void;
  onRefreshMeds: () => void;
}

export default function MedicineReminders({ member, medicines, logs, onOpenScanner, onRefreshMeds }: MedicineRemindersProps) {
  const [selectedSlot, setSelectedSlot] = useState<"all" | "morning" | "afternoon" | "night">("all");
  const [addingManual, setAddingManual] = useState(false);
  const [newMedName, setNewMedName] = useState("");
  const [newPurpose, setNewPurpose] = useState("");
  const [slotMorning, setSlotMorning] = useState(true);
  const [slotNight, setSlotNight] = useState(true);

  const handleMarkTaken = async (medId: number, slot: string) => {
    soundEngine.playSuccessSound();
    
    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    } catch (e) {}

    soundEngine.speak(`Shabash! ${member.name} ne dawai le li hai.`);

    try {
      await fetch("/api/medicines", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "log_dose",
          medicineId: medId,
          memberId: member.id,
          timeSlot: slot,
          status: "taken"
        }),
      });

      onRefreshMeds();
    } catch (err) {
      console.error("Error logging dose", err);
    }
  };

  const handleAddManualMed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName) return;

    try {
      await fetch("/api/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: member.id,
          medicineName: newMedName,
          purpose: newPurpose || "General Care",
          morning: slotMorning,
          night: slotNight,
          foodRelation: "Khane ke Baad",
          durationDays: 7
        }),
      });

      soundEngine.playSuccessSound();
      soundEngine.speak(`Dawai ${newMedName} add ho gayi hai.`);
      setAddingManual(false);
      setNewMedName("");
      setNewPurpose("");
      onRefreshMeds();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMeds = medicines.filter(m => {
    if (selectedSlot === "morning") return m.morning;
    if (selectedSlot === "afternoon") return m.afternoon;
    if (selectedSlot === "night") return m.night;
    return true;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl text-white space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 text-teal-400 flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">Dawai Timers & Reminders</h3>
            <p className="text-xs text-slate-400">
              Target Person: <strong className="text-teal-300">{member.name}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenScanner}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 text-xs font-bold shadow-md shadow-teal-500/20 flex items-center gap-1.5 hover:scale-105 transition-all cursor-pointer"
          >
            <span>📷 Scan Slip</span>
          </button>

          <button
            onClick={() => setAddingManual(!addingManual)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer border border-slate-700"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Slots */}
      <div className="flex gap-2 text-xs font-semibold overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedSlot("all")}
          className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
            selectedSlot === "all" ? "bg-teal-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          Sabhi ({medicines.length})
        </button>
        <button
          onClick={() => setSelectedSlot("morning")}
          className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
            selectedSlot === "morning" ? "bg-amber-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          <Sunrise className="w-3.5 h-3.5" /> Subah
        </button>
        <button
          onClick={() => setSelectedSlot("afternoon")}
          className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
            selectedSlot === "afternoon" ? "bg-blue-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          <Sun className="w-3.5 h-3.5" /> Dopahar
        </button>
        <button
          onClick={() => setSelectedSlot("night")}
          className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
            selectedSlot === "night" ? "bg-purple-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          <Moon className="w-3.5 h-3.5" /> Raat
        </button>
      </div>

      {/* Manual Add form */}
      {addingManual && (
        <form onSubmit={handleAddManualMed} className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
          <p className="text-xs font-bold text-teal-300">Quick Manual Medicine Entry:</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Dawai Ka Naam (Ex. Paracetamol 650mg)"
              value={newMedName}
              onChange={(e) => setNewMedName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500"
            />
            <input
              type="text"
              placeholder="Kiske liye? (Ex. Bukhar / BP)"
              value={newPurpose}
              onChange={(e) => setNewPurpose(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500"
            />
          </div>
          <div className="flex gap-4 text-xs">
            <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input type="checkbox" checked={slotMorning} onChange={(e) => setSlotMorning(e.target.checked)} />
              Subah
            </label>
            <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input type="checkbox" checked={slotNight} onChange={(e) => setSlotNight(e.target.checked)} />
              Raat
            </label>
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Save Medicine
          </button>
        </form>
      )}

      {/* Medicines list */}
      {filteredMeds.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs bg-slate-950/60 rounded-2xl border border-slate-800">
          <Pill className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
          <p className="font-semibold text-slate-400">{member.name} ke liye abhi koi dawai active nahi hai.</p>
          <button
            onClick={onOpenScanner}
            className="mt-3 px-4 py-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-bold hover:bg-teal-500/30 transition-all cursor-pointer"
          >
            📷 Prescription Scan Karein
          </button>
        </div>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {filteredMeds.map((med) => {
            const isTakenMorning = logs.some((l) => l.medicineId === med.id && l.timeSlot === "Morning" && l.status === "taken");
            const isTakenNight = logs.some((l) => l.medicineId === med.id && l.timeSlot === "Night" && l.status === "taken");

            return (
              <div
                key={med.id}
                className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-white">{med.medicineName}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-teal-500/10 text-teal-300 border border-teal-500/30 font-medium">
                      {med.foodRelation}
                    </span>
                  </div>
                  <p className="text-xs text-amber-300 font-medium mt-0.5">{med.purpose}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{med.instructionsHindi}</p>

                  <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
                    <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      📦 Stock Left: <strong className="text-white">{med.stockRemaining || 10} Tablets</strong>
                    </span>
                  </div>
                </div>

                {/* Dose Actions */}
                <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                  {med.morning && (
                    <button
                      onClick={() => handleMarkTaken(med.id, "Morning")}
                      disabled={isTakenMorning}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isTakenMorning
                          ? "bg-emerald-950 border border-emerald-500/40 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-slate-950"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isTakenMorning ? "Subah Done" : "Subah Leni Hai"}</span>
                    </button>
                  )}

                  {med.night && (
                    <button
                      onClick={() => handleMarkTaken(med.id, "Night")}
                      disabled={isTakenNight}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isTakenNight
                          ? "bg-emerald-950 border border-emerald-500/40 text-emerald-300"
                          : "bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500 hover:text-slate-950"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isTakenNight ? "Raat Done" : "Raat Leni Hai"}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
