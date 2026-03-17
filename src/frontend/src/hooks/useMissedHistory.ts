import { useState } from "react";
import type { Medicine } from "../backend.d";

export interface MissedDose {
  id: string;
  medicineName: string;
  reminderTime: string;
  date: string;
  missedAt: number;
}

const STORAGE_KEY = "mediremind_missed_history";

function loadHistory(): MissedDose[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MissedDose[];
  } catch {
    return [];
  }
}

function saveHistory(history: MissedDose[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function useMissedHistory() {
  const [history, setHistory] = useState<MissedDose[]>(() =>
    loadHistory().sort((a, b) => b.missedAt - a.missedAt),
  );

  const recordMissed = (medicines: Medicine[]) => {
    const today = new Date();
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const untaken = medicines.filter((m) => !m.takenToday);
    if (untaken.length === 0) return;

    const existing = loadHistory();
    const existingIds = new Set(existing.map((d) => d.id));

    const newEntries: MissedDose[] = untaken
      .map((m) => ({
        id: `${m.id.toString()}-${date}`,
        medicineName: m.name,
        reminderTime: m.reminderTime,
        date,
        missedAt: Date.now(),
      }))
      .filter((e) => !existingIds.has(e.id));

    if (newEntries.length === 0) return;

    const updated = [...newEntries, ...existing].sort(
      (a, b) => b.missedAt - a.missedAt,
    );
    saveHistory(updated);
    setHistory(updated);
  };

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  return { history, recordMissed, clearHistory };
}
