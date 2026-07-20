"use client";

import { useState } from "react";
import { soundEngine } from "@/lib/audioService";
import { Activity, Thermometer, FileText, Plus, Calendar, Clock, Sparkles, ChevronRight } from "lucide-react";

interface HealthHistoryTimelineProps {
  member: any;
  records: any[];
  prescriptions: any[];
  onRecordAdded: () => void;
}

export default function HealthHistoryTimeline({ member, records, prescriptions, onRecordAdded }: HealthHistoryTimelineProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [recordType, setRecordType] = useState("Fever Log");
  const [title, setTitle] = useState("Tez Bukhar (High Fever)");
  const [value, setValue] = useState("101.5°F");
  const [notes, setNotes] = useState("Gungune paani ki patti ki aur Paracetamol 650mg di.");
  const [loading, setLoading] = useState(false);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    setLoading(true);
    try {
      const res = await fetch("/api/health-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: member.id,
          recordType,
          title,
          value,
          notes,
        }),
      });

      if (res.ok) {
        soundEngine.playSuccessSound();
        soundEngine.speak(`${member.name} ke liye record history me save ho gaya.`);
        setShowAddForm(false);
        onRecordAdded();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl text-white space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">Record History & Health Timeline</h3>
            <p className="text-xs text-slate-400">
              {member.name} ka kab bukhar hua, kya davai li uski complete history
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>Add History</span>
        </button>
      </div>

      {/* Add New Record Form */}
      {showAddForm && (
        <form onSubmit={handleAddRecord} className="p-4 bg-slate-950 rounded-2xl border border-amber-500/30 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <p className="text-xs font-bold text-amber-300">Naya Health Record Log Karein:</p>
            <select
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs text-white rounded-lg px-2 py-1"
            >
              <option value="Fever Log">🌡️ Bukhar (Fever)</option>
              <option value="Blood Pressure">🩺 Blood Pressure</option>
              <option value="Blood Sugar">🩸 Sugar Check</option>
              <option value="Symptom Note">📝 Symptom Note</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Title (Ex. Bukhar Check)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              placeholder="Value (Ex. 101.8°F / 120/80)"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <textarea
            placeholder="Symptom details / Kya parhez kiya..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white resize-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-teal-500 text-slate-950 font-bold text-xs cursor-pointer"
          >
            {loading ? "Save ho raha hai..." : "Save to History Timeline"}
          </button>
        </form>
      )}

      {/* Combine prescriptions and health records in chronological order */}
      {records.length === 0 && prescriptions.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs bg-slate-950/60 rounded-2xl border border-slate-800">
          <Thermometer className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
          <p className="font-semibold text-slate-400">{member.name} ki history me abhi tak koi record nahi hai.</p>
          <p className="text-[11px] text-slate-500 mt-1">Prescription scan ya manual history log add hone par yaha timeline dikhegi.</p>
        </div>
      ) : (
        <div className="relative border-l-2 border-teal-500/30 pl-4 ml-2 space-y-4 max-h-72 overflow-y-auto pr-1">
          {prescriptions.map((p) => (
            <div key={`rx-${p.id}`} className="relative bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
              <span className="absolute -left-[23px] top-4 w-3.5 h-3.5 rounded-full bg-teal-400 border-2 border-slate-900 shadow-sm shadow-teal-400/50" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-teal-500/20 text-teal-300 font-bold">
                    DOCTOR SLIP SCAN
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(p.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
              <h5 className="text-xs font-bold text-white mt-1.5">{p.doctorName}</h5>
              <p className="text-[11px] text-amber-300 font-medium">{p.diagnosis}</p>
              <p className="text-[11px] text-slate-300 mt-1 bg-slate-900 p-2 rounded-xl border border-slate-800 whitespace-pre-line">
                {p.hindiExplanation}
              </p>
            </div>
          ))}

          {records.map((r) => (
            <div key={`rec-${r.id}`} className="relative bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
              <span className="absolute -left-[23px] top-4 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-900 shadow-sm shadow-amber-400/50" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold uppercase">
                    {r.recordType}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(r.recordedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {r.value && (
                  <span className="text-xs font-black text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                    {r.value}
                  </span>
                )}
              </div>
              <h5 className="text-xs font-bold text-white mt-1.5">{r.title}</h5>
              {r.notes && <p className="text-[11px] text-slate-300 mt-1">{r.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
