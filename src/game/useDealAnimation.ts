// UI-only round intro state. It never changes or delays engine game state.
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import type { Player } from '../../shared/engine/types';

type DealState = {
  round: number;
  dealCycle: number;
  isDealing: boolean;
  dealtCount: Record<string, number>;
};

const SHUFFLE_DURATION = 1400;
const CARD_STAGGER = 45;
const FLIGHT_DURATION = 350;
const STARTER_FLIP_DURATION = 300;

export function useDealAnimation(
  round: number,
  players: Player[],
  dealCycle: number,
) {
  const reducedMotion = useReducedMotion();
  const playersRef = useRef(players);
  const [dealState, setDealState] = useState<DealState>({
    round: -1,
    dealCycle: -1,
    isDealing: true,
    dealtCount: {},
  });
  const isDealing =
    dealState.round !== round ||
    dealState.dealCycle !== dealCycle ||
    dealState.isDealing;

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  useEffect(() => {
    const roundPlayers = playersRef.current.filter((player) => !player.eliminated);
    const totalCards = roundPlayers.reduce(
      (sum, player) => sum + player.hand.length,
      0,
    );
    let interval: ReturnType<typeof setInterval> | undefined;
    const dealtCount = Object.fromEntries(
      roundPlayers.map((player) => [player.id, 0]),
    );
    let dealt = 0;

    setDealState({ round, dealCycle, isDealing: true, dealtCount });

    const revealAll = () => {
      setDealState({
        round,
        dealCycle,
        isDealing: false,
        dealtCount: Object.fromEntries(
          playersRef.current.map((player) => [player.id, player.hand.length]),
        ),
      });
    };

    const finishTimer = setTimeout(
      revealAll,
      reducedMotion
        ? 180
        : SHUFFLE_DURATION +
            Math.max(0, totalCards - 1) * CARD_STAGGER +
            FLIGHT_DURATION +
            STARTER_FLIP_DURATION +
            50,
    );

    if (!reducedMotion) {
      const startTimer = setTimeout(() => {
        interval = setInterval(() => {
          if (dealt >= totalCards) {
            if (interval) clearInterval(interval);
            return;
          }

          const player = roundPlayers[dealt % roundPlayers.length];
          dealt += 1;
          setDealState((current) => ({
            ...current,
            dealtCount: {
              ...current.dealtCount,
              [player.id]: Math.min(
                current.dealtCount[player.id] + 1,
                player.hand.length,
              ),
            },
          }));
        }, CARD_STAGGER);
      }, SHUFFLE_DURATION);

      return () => {
        clearTimeout(startTimer);
        clearTimeout(finishTimer);
        if (interval) clearInterval(interval);
      };
    }

    return () => clearTimeout(finishTimer);
  }, [dealCycle, reducedMotion, round]);

  function skipDeal() {
    setDealState({
      round,
      dealCycle,
      isDealing: false,
      dealtCount: Object.fromEntries(
        playersRef.current.map((player) => [player.id, player.hand.length]),
      ),
    });
  }

  return {
    isDealing,
    dealtCount:
      dealState.round === round && dealState.dealCycle === dealCycle
        ? dealState.dealtCount
        : {},
    skipDeal,
    reducedMotion,
  };
}
