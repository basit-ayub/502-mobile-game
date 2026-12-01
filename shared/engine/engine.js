// Pure local 502 game state machine. Actions return errors instead of throwing.
import { HAND_SIZE, TARGET_SCORE } from './config';
import { createDeck, shuffle } from './deck';
import { cardPoints, getPlayableCards } from './rules';
function deal(players, round, random, lastPoints = null) {
    const active = players.filter(p => !p.eliminated).map(p => ({ ...p, hand: [] }));
    const eliminated = players.filter(p => p.eliminated).map(p => ({ ...p, hand: [] }));
    let ordered = active;
    if (lastPoints && active.length) {
        const starter = active.reduce((best, p) => (lastPoints[p.id] ?? 0) < (lastPoints[best.id] ?? 0) ? p : best, active[0]);
        const at = active.indexOf(starter);
        ordered = [...active.slice(at), ...active.slice(0, at)];
    }
    const roster = [...ordered, ...eliminated];
    let deck = shuffle(createDeck(), random);
    ordered.forEach(p => { p.hand = deck.splice(0, HAND_SIZE); });
    let starter = deck.pop();
    while (starter.rank === 'J' || starter.rank === '2' || starter.rank === '8' || starter.id === 'AS' || starter.id === '7H') {
        deck.unshift(starter);
        deck = shuffle(deck, random);
        starter = deck.pop();
    }
    return { phase: 'playing', players: roster, currentIndex: 0, drawPile: deck, discardPile: [starter], pendingPenalty: null, pendingSkip: false, demand: null, round, roundResult: null, winnerId: null };
}
export function createGame(names, random = Math.random) {
    const ps = names.map(p => ({ ...p, hand: [], total: 0, eliminated: false }));
    return deal(ps, 1, random);
}
function drawCards(s, count) {
    let pile = [...s.drawPile], discard = [...s.discardPile], cards = [];
    for (let i = 0; i < count; i++) {
        if (!pile.length && discard.length > 1) {
            const top = discard.pop();
            pile = shuffle(discard);
            discard = [top];
        }
        const card = pile.pop();
        if (!card)
            break;
        cards.push(card);
    }
    return { pile, discard, cards };
}
function advance(s) { let i = s.currentIndex; for (let n = 0; n < s.players.length; n++) {
    i = (i + 1) % s.players.length;
    if (!s.players[i].eliminated)
        return { ...s, currentIndex: i };
} return s; }
function endRound(s, winner, reason) {
    const points = {};
    let players = s.players.map(p => { const gain = reason === 'emptyHand' && p.id === winner.id ? 0 : p.hand.reduce((sum, c) => sum + cardPoints(c), 0); points[p.id] = gain; return { ...p, total: p.total + gain }; });
    let active = players.filter(p => p.total < TARGET_SCORE || (reason === 'sevenHearts' && p.id === winner.id));
    if (!active.length) {
        const survivor = [...players].sort((a, b) => a.total - b.total)[0];
        active = [{ ...survivor, eliminated: false }];
        players = players.map(p => p.id === survivor.id ? { ...p, eliminated: false } : p);
    }
    players = players.map(p => ({ ...p, eliminated: !active.some(a => a.id === p.id) }));
    const finalWinner = active.length === 1 ? active[0].id : null;
    return { ...s, players, phase: finalWinner ? 'gameOver' : 'roundOver', winnerId: finalWinner, roundResult: { winnerId: winner.id, reason, pointsGained: points }, pendingPenalty: null, pendingSkip: false, demand: null };
}
export function applyAction(state, action, random = Math.random) {
    if (action.type === 'RESET')
        return { ok: true, state: createGame(action.players, random), events: [] };
    if (action.type === 'NEXT_ROUND') {
        if (state.phase !== 'roundOver')
            return { ok: false, reason: 'The round is not over.' };
        return { ok: true, state: deal(state.players, state.round + 1, random, state.roundResult?.pointsGained), events: [] };
    }
    if (state.phase !== 'playing' && state.phase !== 'awaitingDemand')
        return { ok: false, reason: 'The game is not accepting moves.' };
    const player = state.players[state.currentIndex];
    if (!player || player.id !== action.playerId)
        return { ok: false, reason: 'It is not your turn.' };
    if (action.type === 'DRAW') {
        if (getPlayableCards(state, player.id).length)
            return { ok: false, reason: 'You have a playable card.' };
        if (state.pendingSkip) {
            const next = advance({ ...state, pendingSkip: false, demand: null });
            return { ok: true, state: next, events: [{ type: 'SKIPPED', playerId: player.id }] };
        }
        const amount = state.pendingPenalty?.amount ?? 1;
        const drawn = drawCards(state, amount);
        const players = state.players.map(p => p.id === player.id ? { ...p, hand: [...p.hand, ...drawn.cards] } : p);
        const next = advance({ ...state, players, drawPile: drawn.pile, discardPile: drawn.discard, pendingPenalty: null, pendingSkip: false, demand: null, phase: 'playing' });
        return { ok: true, state: next, events: [{ type: 'CARDS_DRAWN', playerId: player.id, amount: drawn.cards.length }] };
    }
    const card = player.hand.find(c => c.id === action.cardId);
    if (!card)
        return { ok: false, reason: 'That card is not in your hand.' };
    if (!getPlayableCards(state, player.id).some(c => c.id === card.id))
        return { ok: false, reason: 'That card cannot be played now.' };
    if (card.rank === 'J' && action.demand?.type !== 'suit')
        return { ok: false, reason: 'Choose a suit.' };
    const hand = player.hand.filter(c => c.id !== card.id);
    const players = state.players.map(p => p.id === player.id ? { ...p, hand } : p);
    let s = { ...state, players, discardPile: [...state.discardPile, card], phase: 'playing', demand: null };
    const events = [{ type: 'CARD_PLAYED', playerId: player.id, card }];
    if (card.id === '7H')
        return { ok: true, state: endRound(s, player, 'sevenHearts'), events: [...events, { type: 'ROUND_OVER', playerId: player.id }] };
    if (!hand.length) {
        const isTwo = card.rank === '2', isAce = card.rank === 'A';
        if (isTwo || isAce) {
            const pending = state.pendingPenalty?.amount ?? 0;
            const amount = isTwo ? pending + 2 : card.suit === 'S' ? pending + 5 : pending;
            if (amount) {
                const nextState = advance(s);
                const victimId = nextState.players[nextState.currentIndex].id;
                const drawn = drawCards(s, amount);
                s = { ...s, drawPile: drawn.pile, discardPile: drawn.discard, players: s.players.map(p => p.id === victimId ? { ...p, hand: [...p.hand, ...drawn.cards] } : p) };
                events.push({ type: 'CARDS_DRAWN', playerId: victimId, amount: drawn.cards.length });
            }
        }
        return { ok: true, state: endRound(s, player, 'emptyHand'), events: [...events, { type: 'ROUND_OVER', playerId: player.id }] };
    }
    if (card.rank === 'J') {
        s = { ...s, demand: action.demand, phase: 'playing' };
        events.push({ type: 'DEMAND_SET', playerId: player.id });
    }
    if (card.rank === '2') {
        const amount = (state.pendingPenalty?.amount ?? 0) + 2;
        s = { ...s, pendingPenalty: { kind: 'draw2', amount } };
        events.push({ type: 'PENALTY_STACKED', amount });
    }
    else if (card.rank === 'A' && card.suit === 'S') {
        const amount = (state.pendingPenalty?.amount ?? 0) + 5;
        s = { ...s, pendingPenalty: { kind: 'draw5', amount } };
        events.push({ type: 'PENALTY_STACKED', amount });
    }
    else if (card.rank === '8') {
        s = { ...s, pendingSkip: true };
    }
    else if (state.pendingSkip)
        s = { ...s, pendingSkip: false };
    s = advance(s);
    return { ok: true, state: s, events };
}
