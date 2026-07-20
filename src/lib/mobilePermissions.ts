// SEHAT SATHI Mobile Permissions Engine (By Team Titans)
// Handles Camera, Microphone, Location, Notifications, Speaker, Audio permissions

export interface PermissionStatus {
  name: string;
  granted: boolean;
  denied: boolean;
  prompt: boolean;
  icon: string;
}

export const MOBILE_PERMISSIONS = [
  { id: "camera", name: "Camera", icon: "📷", desc: "Prescription scan, medicine photo capture" },
  { id: "microphone", name: "Microphone", icon: "🎤", desc: "Voice commands, AI voice assistant" },
  { id: "location", name: "Location", icon: "📍", desc: "Nearest hospital, emergency GPS tracking" },
  { id: "notifications", name: "Notifications", icon: "🔔", desc: "Medicine reminders, emergency alerts" },
  { id: "speaker", name: "Speaker", icon: "🔊", desc: "Voice guidance, emergency sirens" },
  { id: "media", name: "Media", icon: "🔊", desc: "Audio playback, sound effects" },
];

// Check if running on mobile device
export const isMobileDevice = (): boolean => {
  if (typeof window === "undefined") return false;
  return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Request all mobile permissions
export const requestAllPermissions = async (): Promise<PermissionStatus[]> => {
  const results: PermissionStatus[] = [];

  // 1. Camera & Microphone (MediaDevices)
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.getTracks().forEach((track) => track.stop());
      results.push({ name: "Camera", granted: true, denied: false, prompt: false, icon: "📷" });
      results.push({ name: "Microphone", granted: true, denied: false, prompt: false, icon: "🎤" });
    } else {
      results.push({ name: "Camera", granted: false, denied: true, prompt: false, icon: "📷" });
      results.push({ name: "Microphone", granted: false, denied: true, prompt: false, icon: "🎤" });
    }
  } catch {
    results.push({ name: "Camera", granted: false, denied: true, prompt: false, icon: "📷" });
    results.push({ name: "Microphone", granted: false, denied: true, prompt: false, icon: "🎤" });
  }

  // 2. Location
  try {
    if (navigator.geolocation) {
      await new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          () => resolve(),
          () => resolve(),
          { timeout: 5000 }
        );
      });
      results.push({ name: "Location", granted: true, denied: false, prompt: false, icon: "📍" });
    } else {
      results.push({ name: "Location", granted: false, denied: true, prompt: false, icon: "📍" });
    }
  } catch {
    results.push({ name: "Location", granted: false, denied: true, prompt: false, icon: "📍" });
  }

  // 3. Notifications
  try {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      results.push({
        name: "Notifications",
        granted: permission === "granted",
        denied: permission === "denied",
        prompt: permission === "default",
        icon: "🔔"
      });
    } else {
      results.push({ name: "Notifications", granted: false, denied: true, prompt: false, icon: "🔔" });
    }
  } catch {
    results.push({ name: "Notifications", granted: false, denied: true, prompt: false, icon: "🔔" });
  }

  // 4. Speaker/Audio (try to play a silent audio to prompt speaker access)
  try {
    const audio = new Audio();
    audio.volume = 0;
    await audio.play().catch(() => {});
    results.push({ name: "Speaker", granted: true, denied: false, prompt: false, icon: "🔊" });
  } catch {
    results.push({ name: "Speaker", granted: false, denied: true, prompt: false, icon: "🔊" });
  }

  return results;
};

// Get permission status summary
export const getPermissionSummary = (permissions: PermissionStatus[]): { granted: number; total: number } => {
  const granted = permissions.filter((p) => p.granted).length;
  return { granted, total: permissions.length };
};
