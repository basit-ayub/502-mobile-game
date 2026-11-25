// Shared card and state types for the offline engine.
export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K';
export type Card = { id: string; suit: Suit; rank: Rank };
export type Player = { id: string; name: string; isBot: boolean; hand: Card[]; total: number; eliminated: boolean };
export type Demand = { type: 'suit'; suit: Suit } | { type: 'rank'; rank: Rank };
export type GameState = {
  phase: 'playing'|'awaitingDemand'|'roundOver'|'gameOver'; players: Player[]; currentIndex: number;
  drawPile: Card[]; discardPile: Card[]; pendingPenalty: {kind:'draw2'|'draw5';amount:number}|null;
  pendingSkip: boolean; demand: Demand|null; round: number;
  roundResult: {winnerId:string;reason:'emptyHand'|'sevenHearts';pointsGained:Record<string,number>}|null; winnerId: string|null;
};
export type Action = {type:'PLAY_CARD';playerId:string;cardId:string;demand?:Demand}|{type:'DRAW';playerId:string}|{type:'NEXT_ROUND'}|{type:'RESET';players:Player[]};
export type GameEvent = {type:string;playerId?:string;card?:Card;amount?:number};
export type ActionResult = {ok:true;state:GameState;events:GameEvent[]}|{ok:false;reason:string};
