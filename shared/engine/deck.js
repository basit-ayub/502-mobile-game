// Deck creation and deterministic-friendly shuffle helper.
import { RANKS, SUITS } from './config';
export function createDeck() { return SUITS.flatMap(suit => RANKS.map(rank => ({ id: `${rank}${suit}`, suit, rank }))); }
export function shuffle(items, random = Math.random) { const out = [...items]; for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
} return out; }
