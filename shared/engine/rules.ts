// Rules shared by the UI, bot, and engine.
import type { Card, GameState, Player } from './types';
export function cardPoints(c: Card): number { if(c.id==='7H'||c.id==='AS')return 100; if(c.rank==='2'||c.rank==='J'||c.rank==='8')return 30; if(c.rank==='A')return 20; if(['10','Q','K'].includes(c.rank))return 10; return 5; }
export function isPlayable(state: GameState, card: Card): boolean {
  if(card.id==='7H') return true;
  if(state.pendingPenalty) return state.pendingPenalty.kind==='draw2' ? card.rank==='2' : card.rank==='A';
  if(state.pendingSkip) return card.rank==='8';
  if(state.demand) return card.rank==='J' || (state.demand.type==='suit' ? card.suit===state.demand.suit : card.rank===state.demand.rank);
  const top=state.discardPile.at(-1); return !!top && (card.rank==='J'||card.rank===top.rank||card.suit===top.suit);
}
export function getPlayableCards(state:GameState,playerId:string):Card[]{const p=state.players.find(x=>x.id===playerId);return p?p.hand.filter(c=>isPlayable(state,c)):[];}
export function getPlayer(state:GameState):Player|undefined{return state.players[state.currentIndex];}
