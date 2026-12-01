// Simple strategic bot that only chooses cards permitted by the shared rules.
import { getPlayableCards } from '../shared/engine/rules';
export function chooseAction(state, playerId, level = 'medium') {
    const player = state.players.find(p => p.id === playerId);
    const legal = getPlayableCards(state, playerId);
    if (!legal.length)
        return { type: 'DRAW', playerId };
    const value = (c) => c.id === 'AS' ? 100 : c.id === '7H' ? 90 : c.rank === '2' ? 70 : c.rank === 'J' ? 45 : c.rank === '8' ? 40 : ['10', 'Q', 'K'].includes(c.rank) ? 20 : 5;
    const card = level === 'easy' ? legal[Math.floor(Math.random() * legal.length)] : [...legal].sort((a, b) => value(b) - value(a))[0];
    if (card.rank === 'J') {
        const counts = { S: 0, H: 0, D: 0, C: 0 };
        player.hand.forEach(c => { if (c.id !== card.id)
            counts[c.suit]++; });
        const suit = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
        return { type: 'PLAY_CARD', playerId, cardId: card.id, demand: { type: 'suit', suit } };
    }
    return { type: 'PLAY_CARD', playerId, cardId: card.id };
}
