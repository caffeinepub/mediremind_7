import { useEffect, useRef } from "react";
import type { Medicine, UserProfile } from "../backend.d";

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = 880;
    oscillator.type = "sine";
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 1);
  } catch (e) {
    console.warn("Audio playback failed:", e);
  }
}

function speakReminder(medicineName: string) {
  try {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(
      `It is time to take your ${medicineName}. Please do not forget.`,
    );
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn("Speech synthesis failed:", e);
  }
}

function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

interface UseAlarmSystemProps {
  medicines: Medicine[];
  userProfile: UserProfile | null;
  onMidnight?: (medicines: Medicine[]) => void;
}

export function useAlarmSystem({
  medicines,
  userProfile,
  onMidnight,
}: UseAlarmSystemProps) {
  const firedAlarmsRef = useRef<Set<string>>(new Set());
  const medicinesRef = useRef<Medicine[]>(medicines);

  useEffect(() => {
    medicinesRef.current = medicines;
  }, [medicines]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!medicines || medicines.length === 0) return;

    const interval = setInterval(() => {
      const currentTime = getCurrentHHMM();
      for (const med of medicines) {
        if (med.takenToday) continue;
        if (med.reminderTime !== currentTime) continue;
        const alarmKey = `${med.id.toString()}-${currentTime}`;
        if (firedAlarmsRef.current.has(alarmKey)) continue;
        firedAlarmsRef.current.add(alarmKey);
        playBeep();
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("MediRemind ⏰", {
              body: `Time to take ${med.name}!`,
              icon: "/favicon.ico",
            });
          } catch (e) {
            console.warn("Notification failed:", e);
          }
        }
        if (userProfile?.isPremium && userProfile?.voiceEnabled) {
          speakReminder(med.name);
        }
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, [medicines, userProfile]);

  useEffect(() => {
    const now = new Date();
    const msUntilMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
      now.getTime();
    const timer = setTimeout(() => {
      if (onMidnight) {
        onMidnight(medicinesRef.current);
      }
      firedAlarmsRef.current.clear();
    }, msUntilMidnight);
    return () => clearTimeout(timer);
  }, [onMidnight]);
}
