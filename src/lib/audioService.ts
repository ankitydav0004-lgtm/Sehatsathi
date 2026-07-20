// Web Audio API Sound Effects & Speech Synthesis Engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private defaultLang = "hi-IN";

  // Set global TTS language for the whole app (called when user changes language)
  setDefaultLang(lang: string) {
    this.defaultLang = lang;
  }

  private initCtx() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Play a medicine reminder chime
  playReminderChime() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.15); // E5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.3); // G5

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) {
      console.error("Audio error", e);
    }
  }

  // Play Emergency Alarm Sound
  playEmergencySiren() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.linearRampToValueAtTime(1200, now + 0.25);
      osc.frequency.linearRampToValueAtTime(800, now + 0.5);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    } catch (e) {
      console.error("Siren error", e);
    }
  }

  // Play Success Sound
  playSuccessSound() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(880, now + 0.1);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {
      console.error("Success sound error", e);
    }
  }

  // Text To Speech narration (uses globally selected language unless overridden)
  // Natural, responsive voice with proper language-specific voices
  speak(text: string, lang?: string, rate = 1.15) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const targetLang = lang || this.defaultLang;

    try {
      window.speechSynthesis.cancel(); // cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang;
      utterance.rate = rate;
      utterance.pitch = 1.1; // Slightly higher pitch for friendlier tone
      utterance.volume = 1.0;

      // Find best matching voice for the selected language
      const voices = window.speechSynthesis.getVoices();
      const baseLang = targetLang.split("-")[0];

      // Priority: exact match → base language → fallback to Hindi/English
      const matchedVoice =
        voices.find((v) => v.lang === targetLang) ||
        voices.find((v) => v.lang.startsWith(baseLang) && v.name.includes("Google")) ||
        voices.find((v) => v.lang.startsWith(baseLang)) ||
        voices.find((v) => v.lang.includes("hi") || v.lang.includes("en-IN"));

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      // Add slight pause at end for better natural flow
      utterance.onend = () => {
        // Natural pause after speech
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("TTS speech error", err);
    }
  }

  stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const soundEngine = new SoundEngine();
