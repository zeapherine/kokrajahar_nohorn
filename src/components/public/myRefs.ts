// Remembers this device's submissions so people can find their tracking codes again.
const KEY = "khf_my_submissions_v1";

export type SavedRef = { ref: string; kind: "feedback" | "request"; label: string; at: string };

export function loadRefs(): SavedRef[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedRef[]) : [];
  } catch {
    return [];
  }
}

export function saveRef(entry: SavedRef) {
  try {
    const list = [entry, ...loadRefs().filter((r) => r.ref !== entry.ref)].slice(0, 20);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage may be unavailable (private mode); the code is still shown on screen.
  }
}
