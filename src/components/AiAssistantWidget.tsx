"use client";

import { useState, useEffect } from "react";
import { soundEngine } from "@/lib/audioService";
import { voiceEngine } from "@/lib/voiceInput";
import { t, getLanguage, getAssistantReplies } from "@/lib/i18n";
import { Bot, VolumeX, Send, X, Sparkles, Mic, MicOff, Volume2 } from "lucide-react";

interface AiAssistantWidgetProps {
  activeMember?: any;
  currentScreen?: string;
  lang: string;
}

export default function AiAssistantWidget({ activeMember, currentScreen, lang }: AiAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: "ai" | "user"; text: string; actionTip?: string }>>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");

  const langOption = getLanguage(lang);
  const R = getAssistantReplies(lang);

  // Initialize greeting
  useEffect(() => {
    setMessages([{
      sender: "ai",
      text: R.greeting.replace(/\{name\}/g, activeMember?.name || "User"),
      actionTip: R.tipEmergency,
    }]);
  }, [lang, activeMember?.id]);

  // Voice Command Handler
  const toggleVoiceMode = () => {
    if (isVoiceMode) {
      voiceEngine.stopListening();
      setIsVoiceMode(false);
      setLiveTranscript("");
    } else {
      setIsVoiceMode(true);
      setLiveTranscript("Listening... Boliye aapko kya pareshani hai");

      voiceEngine.startListening(
        lang,
        (result) => {
          setLiveTranscript(result.transcript);
          if (result.isFinal && result.transcript.length > 2) {
            handleSendMessage(result.transcript);
            setIsVoiceMode(false);
          }
        },
        () => {
          setIsVoiceMode(false);
          setLiveTranscript("");
        },
        (error) => {
          setLiveTranscript("Voice error: " + error);
          setIsVoiceMode(false);
        }
      );
    }
  };

  // High-Level Gemini/Claude Medical AI Assistant Engine
  const handleSendMessage = async (userText?: string) => {
    const textToSend = userText || input || liveTranscript;
    if (!textToSend.trim()) return;

    const newMsgs = [...messages, { sender: "user" as const, text: textToSend }];
    setMessages(newMsgs);
    setInput("");
    setLiveTranscript("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          memberName: activeMember?.name || "Member",
          context: currentScreen || "dashboard",
          language: lang,
        }),
      });

      const data = await res.json();

      setMessages([
        ...newMsgs,
        { sender: "ai", text: data.reply, actionTip: data.actionTip }
      ]);

      // Speak AI response with natural language Voice Engine
      soundEngine.speak(data.speechText || data.reply, langOption.ttsLang);

      // Auto-update health history timeline if medical condition logged
      if (data.shouldLogHealth && activeMember?.id) {
        try {
          await fetch("/api/health-records", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              memberId: activeMember.id,
              recordType: data.recordType || "Symptom Note",
              title: textToSend.length > 50 ? textToSend.substring(0, 47) + "..." : textToSend,
              value: "Logged by High-Level AI",
              notes: `SEHAT SATHI AI auto-logged for ${activeMember.name} on ${new Date().toLocaleString('en-IN')}`,
            }),
          });
        } catch (e) {
          console.error("Health timeline auto-log error", e);
        }
      }

    } catch (err) {
      console.error(err);
      const fallback = `Main SEHAT SATHI High-Level AI Voice Assistant hoon (Team Titans). Aapki har medical query aur app instruction me madad karunga.`;
      setMessages([
        ...newMsgs,
        { sender: "ai", text: fallback, actionTip: "Red Emergency Button tap karein" }
      ]);
      soundEngine.speak(fallback, langOption.ttsLang);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            soundEngine.speak(R.greeting.replace(/\{name\}/g, activeMember?.name || "User"), langOption.ttsLang);
          }}
          className="group relative flex items-center gap-2.5 px-5 py-3.5 rounded-3xl bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 font-extrabold shadow-2xl shadow-teal-500/50 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-teal-300"
        >
          <Bot className="w-6 h-6 animate-bounce" />
          <span className="text-sm font-black tracking-wide">HIGH-LEVEL AI SATHI</span>
          <Sparkles className="w-4 h-4 animate-pulse" />
        </button>
      )}

      {isOpen && (
        <div className="w-80 sm:w-96 bg-slate-900 border-2 border-teal-400 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[530px] backdrop-blur-xl">
          {/* Header */}
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-2xl flex items-center justify-center font-bold text-slate-950 shadow-md shadow-teal-500/30">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                  <span>SEHAT SATHI HIGH-LEVEL AI</span>
                </div>
                <div className="text-[10px] text-teal-400 flex items-center gap-1 font-medium mt-0.5">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  Gemini / Claude Grade • {langOption.flag} {langOption.name}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={toggleVoiceMode}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isVoiceMode ? "bg-red-500 text-white animate-pulse" : "bg-slate-800 hover:bg-teal-500 text-teal-300 hover:text-slate-950"
                }`}
                title={isVoiceMode ? "Stop Voice Mode" : "Start Voice Command Mode"}
              >
                {isVoiceMode ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                onClick={() => soundEngine.stopSpeech()}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 cursor-pointer"
                title="Stop Speech Sound"
              >
                <VolumeX className="w-5 h-5" />
              </button>
              <button onClick={() => setIsOpen(false)} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Live Voice Microphone Status */}
          {isVoiceMode && liveTranscript && (
            <div className="bg-teal-950 border-b border-teal-500/50 p-3 text-xs text-teal-200 font-medium flex items-center gap-2">
              <Mic className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
              <span className="truncate">{liveTranscript}</span>
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-950/70 text-xs">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-line ${
                  msg.sender === "user" 
                    ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-medium rounded-br-none shadow-md" 
                    : "bg-slate-800/90 border border-slate-700 text-slate-100 rounded-bl-none shadow-md"
                }`}>
                  {msg.text}
                  {msg.actionTip && (
                    <div className="text-[10px] text-teal-300 font-bold mt-2 pt-2 border-t border-slate-700 flex items-center gap-1">
                      <span>💡 {msg.actionTip}</span>
                    </div>
                  )}
                  {msg.sender === "ai" && (
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={() => soundEngine.speak(msg.text, langOption.ttsLang)}
                        className="text-[10px] text-teal-400 hover:text-teal-200 flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" /> Replay Voice
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-teal-400 text-xs animate-pulse flex items-center gap-2 pl-2">
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                <span>SEHAT SATHI High-Level AI analysis...</span>
              </div>
            )}
          </div>

          {/* Input Panel */}
          <div className="p-3.5 border-t border-slate-800 bg-slate-950">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder={t(lang, "askPlaceholder")}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-400 placeholder:text-slate-500"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={loading}
                className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:opacity-90 text-slate-950 px-4 rounded-2xl font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="text-center text-[10px] text-slate-500 mt-2">
              Voice commands supported • Auto-logs health history date wise
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
