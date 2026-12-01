import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyAction, createGame } from '../shared/engine/engine.js';
import { cardPoints, isPlayable } from '../shared/engine/rules.js';

const card = (id) => ({ id, rank: id.slice(0, -1), suit: id.slice(-1) });

function makeState(hands, overrides = {}) {
  return {
    phase: 'playing',
    currentIndex: 0,
    drawPile: ['4D', '5D', '6D', '9D', '10D', 'KD', 'QD'].map(card),
    discardPile: [card('3S')],
    pendingPenalty: null,
    pendingSkip: false,
    demand: null,
    round: 1,
    roundResult: null,
    winnerId: null,
    players: hands.map((hand, i) => ({
      id: `p${i}`,
      name: `p${i}`,
      hand: hand.map(card),
      total: 0,
      eliminated: false,
    })),
    ...overrides,
  };
}

const play = (state, playerId, cardId, demand) =>
  applyAction(state, { type: 'PLAY_CARD', playerId, cardId, demand });
const draw = (state, playerId) =>
  applyAction(state, { type: 'DRAW', playerId });

test('card points match the scoring table', () => {
  assert.equal(cardPoints(card('7H')), 100);
  assert.equal(cardPoints(card('AS')), 100);
  assert.equal(cardPoints(card('2D')), 30);
  assert.equal(cardPoints(card('JC')), 30);
  assert.equal(cardPoints(card('8S')), 30);
  assert.equal(cardPoints(card('AH')), 20);
  assert.equal(cardPoints(card('KD')), 10);
  assert.equal(cardPoints(card('7C')), 5);
  assert.equal(cardPoints(card('9H')), 5);
});

test('a player may draw even when holding a playable card', () => {
  const result = draw(makeState([['5S', '9H'], ['4C']]), 'p0');
  assert.equal(result.ok, true);
  assert.equal(result.state.players[0].hand.length, 3);
  assert.equal(result.state.currentIndex, 1);
});

test('7 of Hearts cannot answer a pending penalty or skip', () => {
  const penalty = makeState([['7H', '2D']], {
    pendingPenalty: { kind: 'draw2', amount: 2 },
  });
  assert.equal(isPlayable(penalty, card('7H')), false);
  const skip = makeState([['7H', '8D']], { pendingSkip: true });
  assert.equal(isPlayable(skip, card('7H')), false);
  assert.equal(isPlayable(makeState([['7H']]), card('7H')), true);
});

test('7 of Hearts ends the round and the holder still scores their hand', () => {
  const result = play(makeState([['7H', 'AS'], ['4C'], ['5C']]), 'p0', '7H');
  assert.equal(result.state.phase, 'roundOver');
  assert.equal(result.state.roundResult.reason, 'sevenHearts');
  assert.equal(result.state.roundResult.pointsGained.p0, 100);
});

test('2s stack and the whole total is drawn', () => {
  let state = makeState([['2S'], ['2H', '9C'], ['2D', '9D'], ['4C']], {
    discardPile: [card('3S')],
  });
  state.players[0].hand.push(card('5C'));
  state = play(state, 'p0', '2S').state;
  state = play(state, 'p1', '2H').state;
  assert.equal(state.pendingPenalty.amount, 4);
  state = play(state, 'p2', '2D').state;
  assert.equal(state.pendingPenalty.amount, 6);
  const before = state.players[3].hand.length;
  state = draw(state, 'p3').state;
  assert.equal(state.players[3].hand.length, before + 6);
  assert.equal(state.pendingPenalty, null);
});

test('a chained Ace keeps the penalty at 5', () => {
  let state = makeState([['AS', '5C'], ['AS', '5D'], ['AH', '5S'], ['4C']]);
  state = play(state, 'p0', 'AS').state;
  assert.equal(state.pendingPenalty.amount, 5);
  state = play(state, 'p1', 'AS').state;
  assert.equal(state.pendingPenalty.amount, 5);
  state = play(state, 'p2', 'AH').state;
  assert.equal(state.pendingPenalty.amount, 5);
});

test('only a matching penalty card can answer a pending penalty', () => {
  const state = makeState([['2D', '5S', 'AH']], {
    pendingPenalty: { kind: 'draw5', amount: 5 },
  });
  assert.equal(isPlayable(state, card('AH')), true);
  assert.equal(isPlayable(state, card('2D')), false);
  assert.equal(isPlayable(state, card('5S')), false);
});

test('an 8 skips the next player, who loses the turn without drawing', () => {
  let state = makeState([['8S', '4C'], ['9H'], ['5C']]);
  state = play(state, 'p0', '8S').state;
  assert.equal(state.pendingSkip, true);
  const handSize = state.players[1].hand.length;
  state = draw(state, 'p1').state;
  assert.equal(state.players[1].hand.length, handSize);
  assert.equal(state.currentIndex, 2);
  assert.equal(state.pendingSkip, false);
});

test('answering a skip with an 8 skips the player after them', () => {
  let state = makeState([['8S', '4C'], ['8H', '9C'], ['5C'], ['6C']]);
  state = play(state, 'p0', '8S').state;
  state = play(state, 'p1', '8H').state;
  assert.equal(state.currentIndex, 2);
  assert.equal(state.pendingSkip, true);
  state = draw(state, 'p2').state;
  assert.equal(state.currentIndex, 3);
});

test('a Jack must name a suit', () => {
  const state = makeState([['JH', '5H'], ['9C']]);
  const rank = play(state, 'p0', 'JH', { type: 'rank', rank: '5' });
  assert.equal(rank.ok, false);
  const none = play(state, 'p0', 'JH');
  assert.equal(none.ok, false);
  const suit = play(state, 'p0', 'JH', { type: 'suit', suit: 'D' });
  assert.equal(suit.ok, true);
  assert.deepEqual(suit.state.demand, { type: 'suit', suit: 'D' });
});

test('going out on a 2 makes the next player draw before scoring', () => {
  const result = play(makeState([['2S'], ['9C'], ['4C']]), 'p0', '2S');
  assert.equal(result.state.phase, 'roundOver');
  assert.equal(result.state.players[1].hand.length, 3);
  assert.equal(result.state.roundResult.pointsGained.p0, 0);
  assert.equal(result.state.roundResult.pointsGained.p1, 25);
});

test('going out on the Ace of Spades makes the next player draw 5', () => {
  const result = play(makeState([['AS'], ['9C'], ['4C']]), 'p0', 'AS');
  assert.equal(result.state.phase, 'roundOver');
  assert.equal(result.state.players[1].hand.length, 6);
});

test('a 7 of Hearts winner is not eliminated that round', () => {
  const state = makeState([['7H', 'AS'], ['9S'], ['4S']]);
  state.players[0].total = 450;
  const result = play(state, 'p0', '7H');
  assert.equal(result.state.players[0].total, 550);
  assert.equal(result.state.players[0].eliminated, false);
});

test('a player reaching 502 is eliminated and the last one standing wins', () => {
  const state = makeState([['5S'], ['9S', '2D'], ['4S']]);
  state.players[1].total = 480;
  const result = play(state, 'p0', '5S');
  assert.equal(result.state.players[1].eliminated, true);
  assert.equal(result.state.players[2].eliminated, false);
  assert.equal(result.state.phase, 'roundOver');
});

test('if everyone passes 502 the lowest total survives and wins', () => {
  const state = makeState([['7H'], ['AS'], ['AS', '7H']]);
  state.players[0].total = 520;
  state.players[1].total = 450;
  state.players[2].total = 400;
  const result = play(state, 'p0', '7H');
  assert.equal(result.state.phase, 'gameOver');
  assert.equal(result.state.winnerId, 'p0');
});

test('the next round starts with the player who scored fewest', () => {
  const result = play(
    makeState([['5S'], ['9C', 'KD'], ['4C', '6C', '8C']]),
    'p0',
    '5S',
  );
  const next = applyAction(result.state, { type: 'NEXT_ROUND' });
  assert.equal(next.state.players[0].id, 'p0');
  assert.equal(next.state.round, 2);
  const seven = play(
    makeState([['7H', 'KC'], ['9C'], ['4C', '6C']]),
    'p0',
    '7H',
  );
  const afterSeven = applyAction(seven.state, { type: 'NEXT_ROUND' });
  assert.equal(afterSeven.state.players[0].id, 'p1');
});

test('the starting card is never a 2, Jack, Ace or 7 of Hearts', () => {
  for (let i = 0; i < 500; i++) {
    const game = createGame([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    const start = game.discardPile[0];
    assert.ok(
      !['2', 'J', 'A'].includes(start.rank) && start.id !== '7H',
      start.id,
    );
    assert.equal(game.players[0].hand.length, 7);
  }
});
