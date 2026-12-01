let entries = [];
export function readHistory() {
  return [...entries];
}
export function saveHistory(entry) {
  entries = [entry, ...entries].slice(0, 30);
}
