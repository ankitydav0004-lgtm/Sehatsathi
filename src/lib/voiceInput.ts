// Voice Input Service using Web Speech API (SpeechRecognition)
// Supports multiple Indian languages based on selected UI language

export interface VoiceResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

class VoiceInputEngine {
  private recognition: any = null;
  private isListening = false;
  private langMap: Record<string, string> = {
    hinglish: "hi-IN",
    hi: "hi-IN",
    en: "en-IN",
    mr: "mr-IN",
    gu: "gu-IN",
    bn: "bn-IN",
    pa: "pa-IN",
    ta: "ta-IN",
  };

  constructor() {
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognitionAPI();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
    }
  }

  getSupportedLang(langCode: string): string {
    return this.langMap[langCode] || "hi-IN";
  }

  startListening(
    langCode: string,
    onResult: (result: VoiceResult) => void,
    onEnd?: () => void,
    onError?: (error: string) => void
  ) {
    if (!this.recognition) {
      onError?.("Speech recognition not supported in this browser.");
      return;
    }

    if (this.isListening) return;

    this.isListening = true;
    this.recognition.lang = this.getSupportedLang(langCode);

    this.recognition.onresult = (event: any) => {
      const last = event.results.length - 1;
      const transcript = event.results[last][0].transcript;
      const confidence = event.results[last][0].confidence || 0.9;
      const isFinal = event.results[last].isFinal;

      onResult({ transcript, confidence, isFinal });
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      onError?.(event.error || "Voice input error");
    };

    this.recognition.onend = () => {
      this.isListening = false;
      onEnd?.();
    };

    try {
      this.recognition.start();
    } catch (err) {
      this.isListening = false;
      onError?.("Failed to start voice recognition");
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  isSupported(): boolean {
    return !!(typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window));
  }
}

export const voiceEngine = new VoiceInputEngine();
