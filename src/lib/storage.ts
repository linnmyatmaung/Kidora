import { TOTAL_ITEMS, getItem, type DiscoveryItem } from "./items";

const HISTORY_KEY = "kidora:history";
const THEME_KEY = "kidora:theme";
const LEGACY_HISTORY_KEY = "ecokid:history";
const LEGACY_THEME_KEY = "ecokid:theme";
const HISTORY_EVENT = "kidora:history";

export interface HistoryEntry {
  id: string;
  name: string;
  type: DiscoveryItem["type"];
  scannedAt: string;
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  description: string;
  need: number;
  unlocked?: boolean;
}

function safeRead<T>(key: string, fallback: T, legacyKey?: string): T {
  try {
    if (typeof window === "undefined") return fallback;
    let raw = window.localStorage.getItem(key);
    if (raw === null && legacyKey) {
      raw = window.localStorage.getItem(legacyKey);
      if (raw !== null) {
        window.localStorage.setItem(key, raw);
        window.localStorage.removeItem(legacyKey);
      }
    }
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): boolean {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isHistoryEntry(entry: unknown): entry is HistoryEntry {
  if (!entry || typeof entry !== "object") return false;
  const candidate = entry as Partial<HistoryEntry>;
  return (
    typeof candidate.id === "string" &&
    getItem(candidate.id) !== null &&
    typeof candidate.scannedAt === "string"
  );
}

export function getHistory(): HistoryEntry[] {
  const list = safeRead<unknown>(HISTORY_KEY, [], LEGACY_HISTORY_KEY);
  return Array.isArray(list) ? list.filter(isHistoryEntry) : [];
}

export function addDiscovery(id: string): { history: HistoryEntry[]; isNew: boolean } {
  const item = getItem(id);
  if (!item) return { history: getHistory(), isNew: false };
  const history = getHistory();
  const isNew = !history.some((entry) => entry.id === id);
  const next = [
    { id: item.id, name: item.name, type: item.type, scannedAt: new Date().toISOString() },
    ...history,
  ].slice(0, 200);
  safeWrite(HISTORY_KEY, next);
  window.dispatchEvent(new Event(HISTORY_EVENT));
  return { history: next, isNew };
}

export function clearHistory() {
  safeWrite(HISTORY_KEY, []);
  if (typeof window !== "undefined") window.dispatchEvent(new Event(HISTORY_EVENT));
}

export function getStats(history: HistoryEntry[] = getHistory()) {
  const unique = new Set(history.map((entry) => entry.id));
  return { totalScans: history.length, uniqueCount: unique.size, total: TOTAL_ITEMS, unique };
}

export const BADGES = [
  { id: "curious", emoji: "🔍", name: "Curious Kid", description: "Discover your first item.", need: 1 },
  { id: "explorer", emoji: "🏅", name: "Explorer", description: "Discover 3 unique items.", need: 3 },
  { id: "naturalist", emoji: "🏆", name: "Naturalist", description: "Discover 5 unique items.", need: 5 },
  { id: "expert", emoji: "👑", name: "Kidora Explorer", description: "Discover all 10 items.", need: TOTAL_ITEMS },
];

export function getBadges(uniqueCount: number): (Badge & { unlocked: boolean })[] {
  return BADGES.map((badge) => ({ ...badge, unlocked: uniqueCount >= badge.need }));
}

export type Theme = "light" | "dark";

export function getTheme(): Theme {
  return safeRead<unknown>(THEME_KEY, "light", LEGACY_THEME_KEY) === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme): void {
  safeWrite(THEME_KEY, theme);
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }
}
