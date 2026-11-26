// Small best-effort local history store for completed offline games.
export type HistoryEntry = {
  id: string;
  date: string;
  winner: string;
  rounds: number;
  players: { name: string; score: number }[];
};
let entries: HistoryEntry[] = [];
export function readHistory() {
  return [...entries];
}
export function saveHistory(entry: HistoryEntry) {
  entries = [entry, ...entries].slice(0, 30);
}
