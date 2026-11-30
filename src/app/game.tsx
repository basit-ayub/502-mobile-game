// Royal game table with local rules, bots, round summaries, and animations.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated as NativeAnimated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';
import {
  applyAction,
  createGame,
  getPlayableCards,
  type Card,
  type Demand,
  type GameState,
  type Rank,
  type Suit,
} from '../../shared/engine';
import { chooseAction } from '../../bots/bot';
import { DealAnimation } from '../components/game/DealAnimation';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { MusicToggle } from '../components/audio/MusicToggle';
import { cardBack, cardImage } from '../theme/cardImages';
import { saveHistory } from '../game/history';
import { submitLeaderboardScore } from '../lib/firebase';
import { useDealAnimation } from '../game/useDealAnimation';
import { colors, fontSizes, gradients, radii, spacing } from '../theme';
import { useAppAudio } from '../components/audio/AppAudioProvider';

const suits: { suit: Suit; label: string }[] = [
  { suit: 'S', label: '♠' },
  { suit: 'H', label: '♥' },
  { suit: 'D', label: '♦' },
  { suit: 'C', label: '♣' },
];

const ranks: Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'Q',
  'K',
];

function demandLabel(demand: Demand) {
  return demand.type === 'suit'
    ? suits.find((item) => item.suit === demand.suit)?.label
    : demand.rank;
}

function TableCrest() {
  return (
    <Svg
      pointerEvents="none"
      width="100%"
      height="100%"
      viewBox="0 0 320 220"
      style={styles.crest}
    >
      <Circle
        cx="160"
        cy="110"
        r="96"
        stroke={colors.primaryDark}
        strokeWidth="2"
        fill="none"
      />
      <Circle
        cx="160"
        cy="110"
        r="82"
        stroke={colors.divider}
        strokeWidth="1"
        fill="none"
      />
      <Path
        d="M160 30 C175 70 205 95 240 110 C205 125 175 150 160 190 C145 150 115 125 80 110 C115 95 145 70 160 30Z"
        fill="none"
        stroke={colors.primaryDark}
        strokeWidth="1.5"
      />
      <Polygon
        points="160,94 176,110 160,126 144,110"
        fill={colors.primaryDark}
      />
    </Svg>
  );
}

function PlayerMedallion({
  name,
  total,
  cardCount,
  active,
  eliminated,
  onTargetLayout,
}: {
  name: string;
  total: number;
  cardCount: number;
  active: boolean;
  eliminated: boolean;
  onTargetLayout: (target: ComponentRef<typeof View> | null) => void;
}) {
  const progress = Math.min(100, (total / 502) * 100);
  const panelRef = useRef<ComponentRef<typeof View> | null>(null);

  return (
    <View
      ref={panelRef}
      onLayout={() => onTargetLayout(panelRef.current)}
    >
      <RoyalPanel
        style={[
          styles.seat,
          active && styles.activeSeat,
          eliminated && styles.eliminatedSeat,
        ]}
        contentStyle={styles.seatContent}
      >
        {active && (
          <RoyalText
            variant="display"
            style={styles.turnMark}
          >
            ♛
          </RoyalText>
        )}
        {eliminated && (
          <RoyalText
            variant="display"
            style={styles.outMark}
          >
            OUT
          </RoyalText>
        )}
        <RoyalText
          variant="display"
          numberOfLines={1}
          style={styles.seatName}
        >
          {name}
        </RoyalText>
        <View style={styles.seatCards}>
          <Image
            source={cardBack}
            style={styles.backCard}
          />
          <RoyalText style={styles.cardCount}>{cardCount}</RoyalText>
        </View>
        <RoyalText
          weight="black"
          style={styles.seatScore}
        >
          {total}
        </RoyalText>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={gradients.buttonGold}
            style={[styles.progressFill, { width: `${progress}%` }]}
          />
        </View>
      </RoyalPanel>
    </View>
  );
}

export default function GameScreen() {
  const params = useLocalSearchParams<{
    count?: string;
    level?: 'easy' | 'medium' | 'hard';
    name?: string;
  }>();
  const botCount = Math.min(5, Math.max(1, Number(params.count) || 1));
  const difficulty = params.level || 'medium';
  const playerName =
    typeof params.name === 'string' && /^[\p{L}]{2,15}$/u.test(params.name)
      ? params.name
      : 'Player';
  const [game, setGame] = useState<GameState>(() =>
    createGame([
      { id: 'human', name: playerName, isBot: false },
      ...Array.from({ length: botCount }, (_, index) => ({
        id: `bot${index}`,
        name: botCount === 1 ? 'Dealer' : `Seat ${index + 2}`,
        isBot: true,
      })),
    ]),
  );
  const [demandCard, setDemandCard] = useState<Card | null>(null);
  const [notice, setNotice] = useState('Your turn');
  const [shakingCard, setShakingCard] = useState<string | null>(null);
  const [shakeX] = useState(() => new NativeAnimated.Value(0));
  const [showMenu, setShowMenu] = useState(false);
  const [showRestartConfirmation, setShowRestartConfirmation] = useState(false);
  const [dealCycle, setDealCycle] = useState(0);
  const [dealTargets, setDealTargets] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const gameRootRef = useRef<ComponentRef<typeof View> | null>(null);
  const handTargetRef = useRef<ComponentRef<typeof View> | null>(null);
  const discardTargetRef = useRef<ComponentRef<typeof View> | null>(null);
  const submittedGameRef = useRef<GameState | null>(null);
  const playedShuffleRef = useRef<string | null>(null);
  const playedRoundWinRef = useRef<string | null>(null);
  const playedGameWinRef = useRef<string | null>(null);
  const [scoreUploadStatus, setScoreUploadStatus] = useState<
    'idle' | 'saving' | 'saved' | 'failed'
  >('idle');
  const { width } = useWindowDimensions();
  const currentPlayer = game.players[game.currentIndex];
  const human = game.players.find((player) => player.id === 'human')!;
  const playable = useMemo(() => getPlayableCards(game, 'human'), [game]);
  const { isDealing, dealtCount, skipDeal } = useDealAnimation(
    game.round,
    game.players,
    dealCycle,
  );
  const { playShuffle, playTurn, playWin } = useAppAudio();
  const isHumanTurn =
    currentPlayer?.id === 'human' && game.phase === 'playing' && !isDealing;
  const cardWidth = Math.max(54, Math.min(78, width * 0.18));
  const visibleHumanCards = isDealing
    ? human.hand.slice(0, dealtCount.human ?? 0)
    : human.hand;

  useEffect(() => {
    const dealKey = `${dealCycle}:${game.round}`;
    if (isDealing && playedShuffleRef.current !== dealKey) {
      playedShuffleRef.current = dealKey;
      playShuffle();
    }
  }, [dealCycle, game.round, isDealing, playShuffle]);

  useEffect(() => {
    if (game.phase === 'roundOver' && game.roundResult?.winnerId === 'human') {
      const roundKey = `${dealCycle}:${game.round}`;
      if (playedRoundWinRef.current !== roundKey) {
        playedRoundWinRef.current = roundKey;
        playWin();
      }
    }

    if (game.phase === 'gameOver' && game.winnerId === 'human') {
      const gameKey = `${dealCycle}:${game.round}`;
      if (playedGameWinRef.current !== gameKey) {
        playedGameWinRef.current = gameKey;
        playWin();
      }
    }
  }, [dealCycle, game, playWin]);

  useEffect(() => {
    if (isDealing || game.phase === 'roundOver' || game.phase === 'gameOver') {
      return;
    }
    if (!currentPlayer?.isBot) return;

    const timer = setTimeout(() => {
      const action = chooseAction(game, currentPlayer.id, difficulty);
      const result = applyAction(game, action);
      if (!result.ok) return;

      if (
        result.events.some(
          (event) =>
            event.type === 'CARD_PLAYED' || event.type === 'CARDS_DRAWN',
        )
      ) {
        playTurn();
      }
      setGame(result.state);
      setNotice(
        result.state.pendingPenalty
          ? `Counter or draw ${result.state.pendingPenalty.amount}`
          : result.state.pendingSkip
            ? 'Skip incoming · counter with an 8'
            : `${result.state.players[result.state.currentIndex]?.name}'s turn`,
      );
    }, 850);

    return () => clearTimeout(timer);
  }, [currentPlayer, difficulty, game, isDealing, playTurn]);

  useEffect(() => {
    if (game.phase !== 'gameOver') return;
    if (submittedGameRef.current === game) return;
    submittedGameRef.current = game;

    saveHistory({
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      winner:
        game.players.find((player) => player.id === game.winnerId)?.name ??
        'Winner',
      rounds: game.round,
      players: game.players.map((player) => ({
        name: player.name,
        score: player.total,
      })),
    });

    setScoreUploadStatus('saving');
    void submitLeaderboardScore(human.name, human.total)
      .then(() => setScoreUploadStatus('saved'))
      .catch((error: unknown) => {
        console.error('Could not submit score to the leaderboard.', error);
        setScoreUploadStatus('failed');
      });
  }, [game, human.name, human.total]);

  function dispatch(action: Parameters<typeof applyAction>[1]) {
    if (isDealing) return;
    const result = applyAction(game, action);
    if (!result.ok) {
      setNotice(result.reason);
      return;
    }

    if (
      action.type === 'DRAW' ||
      result.events.some((event) => event.type === 'CARD_PLAYED')
    ) {
      playTurn();
    }
    setGame(result.state);
    if (result.state.phase === 'awaitingDemand') {
      setNotice('Choose a demand');
    } else if (result.state.pendingPenalty) {
      setNotice(`Counter or draw ${result.state.pendingPenalty.amount}`);
    } else if (result.state.pendingSkip) {
      setNotice('Skip incoming · counter with an 8');
    } else {
      setNotice(
        result.state.players[result.state.currentIndex]?.id === 'human'
          ? 'Your turn'
          : `${result.state.players[result.state.currentIndex]?.name}'s turn`,
      );
    }
  }

  function rejectMove(cardId: string) {
    setNotice('Cannot play this move');
    setShakingCard(cardId);
    shakeX.setValue(0);
    NativeAnimated.sequence([
      NativeAnimated.timing(shakeX, {
        toValue: 9,
        duration: 45,
        useNativeDriver: true,
      }),
      NativeAnimated.timing(shakeX, {
        toValue: -9,
        duration: 65,
        useNativeDriver: true,
      }),
      NativeAnimated.timing(shakeX, {
        toValue: 7,
        duration: 55,
        useNativeDriver: true,
      }),
      NativeAnimated.timing(shakeX, {
        toValue: -5,
        duration: 50,
        useNativeDriver: true,
      }),
      NativeAnimated.timing(shakeX, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]).start(() => setShakingCard(null));
  }

  function playCard(card: Card) {
    if (!isHumanTurn || !playable.some((item) => item.id === card.id)) {
      rejectMove(card.id);
      return;
    }
    if (card.rank === 'J') {
      setDemandCard(card);
      return;
    }
    dispatch({ type: 'PLAY_CARD', playerId: human.id, cardId: card.id });
  }

  function chooseDemand(demand: Demand) {
    if (!demandCard) return;
    const card = demandCard;
    setDemandCard(null);
    dispatch({
      type: 'PLAY_CARD',
      playerId: human.id,
      cardId: card.id,
      demand,
    });
  }

  function restartGame() {
    setShowRestartConfirmation(false);
    startFreshGame();
  }

  function startFreshGame() {
    setGame(
      createGame(
        game.players.map((player) => ({
          id: player.id,
          name: player.name,
          isBot: player.isBot,
        })),
      ),
    );
    setDealCycle((cycle) => cycle + 1);
    setNotice('Your turn');
    setDemandCard(null);
    setScoreUploadStatus('idle');
  }

  function measureDealTarget(
    playerId: string,
    target: ComponentRef<typeof View> | null,
  ) {
    if (!target) return;

    target.measureInWindow((x, y, targetWidth, targetHeight) => {
      gameRootRef.current?.measureInWindow((rootX, rootY) => {
        setDealTargets((current) => ({
          ...current,
          [playerId]: {
            x: x - rootX + targetWidth / 2,
            y: y - rootY + targetHeight / 2,
          },
        }));
      });
    });
  }

  function renderThreat() {
    if (notice === 'Cannot play this move') return notice;
    if (game.pendingPenalty) {
      return `Counter with a ${game.pendingPenalty.kind === 'draw2' ? '2' : 'Ace'} or draw ${game.pendingPenalty.amount}`;
    }
    if (game.pendingSkip) return 'Skip incoming · play an 8 to cancel';
    if (game.demand) return `Demand: ${demandLabel(game.demand)}`;
    if (isDealing) return 'The cards are being dealt';
    return notice;
  }

  if (game.phase === 'gameOver') {
    const winner = game.players.find((player) => player.id === game.winnerId);

    return (
      <ScreenBackground contentStyle={styles.centeredScreen}>
        <RoyalHeader title="Game Over" />
        <RoyalPanel style={styles.resultPanel}>
          <View style={styles.crownWrap}>
            <Svg
              width={86}
              height={60}
              viewBox="0 0 86 60"
            >
              <Path
                d="M8 45 L3 17 L24 32 L43 5 L62 32 L83 17 L78 45 Z"
                fill={colors.primary}
              />
              <Path
                d="M8 51 H78"
                stroke={colors.primaryLight}
                strokeWidth="4"
              />
            </Svg>
          </View>
          <RoyalText
            variant="display"
            style={styles.winnerTitle}
          >
            {winner?.name} wins
          </RoyalText>
          <RoyalText style={styles.resultSubtitle}>
            {game.round} rounds played
          </RoyalText>
          <RoyalText style={styles.resultSubtitle}>
            {scoreUploadStatus === 'saving'
              ? 'Saving score…'
              : scoreUploadStatus === 'saved'
                ? 'Score saved to the leaderboard'
                : scoreUploadStatus === 'failed'
                  ? 'Could not save score. It may not appear in Highscores.'
                  : ''}
          </RoyalText>
          <View style={styles.standings}>
            {[...game.players]
              .sort((first, second) => first.total - second.total)
              .map((player) => (
                <View
                  key={player.id}
                  style={styles.scoreRow}
                >
                  <RoyalText
                    variant="display"
                    style={styles.playerName}
                  >
                    {player.name}
                  </RoyalText>
                  <RoyalText
                    weight="black"
                    style={styles.finalScore}
                  >
                    {player.total}
                    {player.eliminated ? ' · OUT' : ''}
                  </RoyalText>
                </View>
              ))}
          </View>
        </RoyalPanel>
        <View style={styles.resultActions}>
          <RoyalButton
            label="Play Again"
            onPress={startFreshGame}
          />
          <RoyalButton
            label="Home"
            variant="secondary"
            onPress={() => router.replace('/')}
          />
          <RoyalButton
            label="Highscores"
            variant="gold"
            onPress={() => router.push('/history')}
          />
        </View>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground contentStyle={styles.gameScreen}>
      <View
        ref={gameRootRef}
        style={styles.root}
      >
        <View style={styles.header}>
          <RoyalButton
            label="Home"
            size="small"
            width={90}
            variant="secondary"
            onPress={() => router.replace('/')}
          />
          <RoyalText
            variant="display"
            style={styles.round}
          >
            Round {game.round}
          </RoyalText>
          <RoyalButton
            label="•••"
            size="small"
            width={68}
            variant="gold"
            accessibilityLabel="Game settings"
            onPress={() => setShowMenu(true)}
          />
        </View>
        <ScrollView
          style={styles.gameScroll}
          contentContainerStyle={styles.gameContent}
          showsVerticalScrollIndicator={false}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.seats}
          >
            {game.players
              .filter((player) => player.id !== 'human')
              .map((player) => (
                <PlayerMedallion
                  key={player.id}
                  name={player.name}
                  total={player.total}
                  cardCount={
                    isDealing
                      ? (dealtCount[player.id] ?? 0)
                      : player.hand.length
                  }
                  active={currentPlayer?.id === player.id}
                  eliminated={player.eliminated}
                  onTargetLayout={(target) =>
                    measureDealTarget(player.id, target)
                  }
                />
              ))}
          </ScrollView>

          <RoyalPanel
            style={styles.ribbonFrame}
            contentStyle={styles.ribbon}
          >
            <RoyalText
              style={[
                styles.ribbonText,
                notice === 'Cannot play this move' && styles.errorText,
              ]}
            >
              {renderThreat()}
            </RoyalText>
          </RoyalPanel>

          <View style={styles.table}>
            <TableCrest />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                game.pendingPenalty
                  ? `Draw ${game.pendingPenalty.amount} cards`
                  : 'Draw a card'
              }
              disabled={isDealing || !isHumanTurn || playable.length > 0}
              onPress={() => dispatch({ type: 'DRAW', playerId: human.id })}
              style={styles.pile}
            >
              <Image
                source={cardBack}
                style={[
                  styles.pileImage,
                  { width: cardWidth * 1.12, height: cardWidth * 1.58 },
                ]}
              />
              <RoyalText style={styles.pileLabel}>
                {game.pendingPenalty
                  ? `+${game.pendingPenalty.amount}`
                  : 'DRAW'}
              </RoyalText>
            </Pressable>
            <View style={styles.pile}>
              <View
                ref={discardTargetRef}
                onLayout={() =>
                  measureDealTarget('discard', discardTargetRef.current)
                }
                style={styles.discardFrame}
              >
                <Image
                  source={cardImage(game.discardPile.at(-1)!)}
                  style={{ width: cardWidth * 1.12, height: cardWidth * 1.58 }}
                />
              </View>
              <RoyalText style={styles.pileLabel}>DISCARD</RoyalText>
            </View>
          </View>

          <RoyalText style={styles.handHeading}>
            {isDealing
              ? 'Cards are being dealt'
              : isHumanTurn
                ? playable.length > 0
                  ? 'Tap a card to play'
                  : 'No match · draw one card'
                : `${currentPlayer?.name ?? 'Waiting'} is playing`}
          </RoyalText>

          <View
            ref={handTargetRef}
            onLayout={() => measureDealTarget('human', handTargetRef.current)}
            style={styles.handArea}
          >
            <View style={styles.handHeader}>
              <RoyalText
                variant="display"
                style={styles.handTitle}
              >
                {human.name}
              </RoyalText>
              <RoyalText style={styles.handCount}>
                {isDealing ? (dealtCount.human ?? 0) : human.hand.length} cards
              </RoyalText>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hand}
            >
              {visibleHumanCards.map((card) => (
                <NativeAnimated.View
                  key={card.id}
                  style={[
                    styles.cardSlot,
                    { width: cardWidth },
                    shakingCard === card.id && {
                      transform: [{ translateX: shakeX }],
                    },
                  ]}
                >
                  <Pressable
                    disabled={isDealing}
                    onPress={() => playCard(card)}
                    accessibilityRole="button"
                    accessibilityLabel={`Play ${card.rank} of ${card.suit}`}
                  >
                    <Image
                      source={cardImage(card)}
                      style={{ width: cardWidth, height: cardWidth * 1.5 }}
                      resizeMode="contain"
                    />
                  </Pressable>
                </NativeAnimated.View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>

        {isDealing && (
          <DealAnimation
            players={game.players}
            targets={dealTargets}
            starterCard={game.discardPile.at(-1)!}
            onSkip={skipDeal}
          />
        )}

        {game.phase === 'roundOver' && game.roundResult && (
          <View style={styles.modalOverlay}>
            <RoyalPanel style={styles.summaryPanel}>
              <RoyalHeader
                compact
                title={`Round ${game.round} Complete`}
              />
              <RoyalText
                variant="display"
                style={styles.summaryTitle}
              >
                {
                  game.players.find(
                    (player) => player.id === game.roundResult?.winnerId,
                  )?.name
                }{' '}
                {game.roundResult.reason === 'sevenHearts'
                  ? 'played 7♥'
                  : 'emptied their hand'}
              </RoyalText>
              <ScrollView style={styles.summaryRoster}>
                {game.players.map((player) => (
                  <View
                    key={player.id}
                    style={styles.summaryPlayer}
                  >
                    <View style={styles.scoreRow}>
                      <RoyalText
                        variant="display"
                        style={styles.playerName}
                      >
                        {player.name}
                      </RoyalText>
                      <RoyalText
                        weight="black"
                        style={styles.finalScore}
                      >
                        +{game.roundResult?.pointsGained[player.id]} →{' '}
                        {player.total}
                      </RoyalText>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.remainingCards}
                    >
                      {player.hand.map((card) => (
                        <Image
                          key={card.id}
                          source={cardImage(card)}
                          style={styles.remainingCard}
                          resizeMode="contain"
                        />
                      ))}
                    </ScrollView>
                  </View>
                ))}
              </ScrollView>
              <View style={styles.summaryActions}>
                <RoyalButton
                  label="Next Round"
                  onPress={() => dispatch({ type: 'NEXT_ROUND' })}
                />
              </View>
            </RoyalPanel>
          </View>
        )}

        {demandCard && (
          <View style={styles.modalOverlay}>
            <RoyalPanel
              style={styles.demandPanel}
              contentStyle={styles.demandContent}
            >
              <RoyalHeader
                compact
                title="Choose a Demand"
              />
              <RoyalText style={styles.modalDescription}>
                Name a suit or rank for the next player.
              </RoyalText>
              <View style={styles.optionRow}>
                {suits.map((item) => (
                  <RoyalButton
                    key={item.suit}
                    label={item.label}
                    size="small"
                    width={58}
                    variant="secondary"
                    playSoundOnPress={false}
                    onPress={() =>
                      chooseDemand({ type: 'suit', suit: item.suit })
                    }
                  />
                ))}
              </View>
              <RoyalText style={styles.orLabel}>Or choose a rank</RoyalText>
              <View style={styles.rankOptions}>
                {ranks.map((rank) => (
                  <RoyalButton
                    key={rank}
                    label={rank}
                    size="small"
                    width={54}
                    variant="gold"
                    playSoundOnPress={false}
                    onPress={() => chooseDemand({ type: 'rank', rank })}
                  />
                ))}
              </View>
              <RoyalButton
                label="Cancel"
                variant="secondary"
                onPress={() => setDemandCard(null)}
              />
            </RoyalPanel>
          </View>
        )}

        {showMenu && (
          <View style={styles.modalOverlay}>
            <RoyalPanel style={styles.menuPanel}>
              <RoyalHeader
                compact
                title="Game Settings"
              />
              <MusicToggle />
              <View style={styles.menuActions}>
                <RoyalButton
                  label="Restart Game"
                  variant="danger"
                  onPress={() => {
                    setShowMenu(false);
                    setShowRestartConfirmation(true);
                  }}
                />
                <RoyalButton
                  label="Quit to Home"
                  variant="secondary"
                  onPress={() => router.replace('/')}
                />
                <RoyalButton
                  label="Close"
                  variant="gold"
                  onPress={() => setShowMenu(false)}
                />
              </View>
            </RoyalPanel>
          </View>
        )}

        {showRestartConfirmation && (
          <View style={styles.modalOverlay}>
            <RoyalPanel style={styles.menuPanel}>
              <RoyalHeader
                compact
                title="Restart Game?"
              />
              <RoyalText style={styles.modalDescription}>
                The current table will be cleared.
              </RoyalText>
              <View style={styles.menuActions}>
                <RoyalButton
                  label="Restart"
                  variant="danger"
                  onPress={restartGame}
                />
                <RoyalButton
                  label="Cancel"
                  variant="secondary"
                  onPress={() => setShowRestartConfirmation(false)}
                />
              </View>
            </RoyalPanel>
          </View>
        )}
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centeredScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.large,
  },
  resultPanel: {
    width: '100%',
    maxWidth: 520,
  },
  crownWrap: {
    alignItems: 'center',
    marginBottom: spacing.small,
  },
  winnerTitle: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading + 8,
    textAlign: 'center',
  },
  resultSubtitle: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
    marginTop: spacing.small,
  },
  standings: {
    marginTop: spacing.medium,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.small,
    paddingVertical: spacing.small,
  },
  playerName: {
    color: colors.text,
    fontSize: fontSizes.body,
    flexShrink: 1,
  },
  finalScore: {
    color: colors.scoreHighlight,
    fontSize: fontSizes.number,
  },
  resultActions: {
    alignItems: 'center',
    gap: spacing.small,
    marginTop: spacing.medium,
  },
  gameScreen: {
    paddingHorizontal: spacing.small,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.small,
  },
  round: {
    color: colors.primaryLight,
    fontSize: fontSizes.number,
  },
  gameScroll: {
    flex: 1,
  },
  gameContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.small,
    paddingBottom: spacing.large,
  },
  seats: {
    width: '100%',
    justifyContent: 'center',
    gap: spacing.small,
    paddingVertical: spacing.small,
  },
  seat: {
    minWidth: 124,
    flexGrow: 1,
    maxWidth: 180,
  },
  seatContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.small,
    minHeight: 142,
    gap: spacing.tiny,
  },
  activeSeat: {
    opacity: 1,
  },
  eliminatedSeat: {
    opacity: 0.56,
  },
  turnMark: {
    position: 'absolute',
    top: 2,
    right: spacing.small,
    color: colors.primaryLight,
    fontSize: fontSizes.body,
  },
  outMark: {
    position: 'absolute',
    top: 2,
    right: spacing.small,
    color: colors.danger,
    fontSize: fontSizes.body,
  },
  seatName: {
    maxWidth: 145,
    color: colors.text,
    textAlign: 'center',
    fontSize: fontSizes.body,
  },
  seatCards: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tiny,
  },
  backCard: {
    width: 22,
    height: 32,
    resizeMode: 'contain',
  },
  cardCount: {
    color: colors.text,
    fontSize: fontSizes.number,
  },
  seatScore: {
    color: colors.scoreHighlight,
    fontSize: fontSizes.number,
  },
  progressTrack: {
    width: '100%',
    height: 7,
    borderRadius: radii.pill,
    overflow: 'hidden',
    backgroundColor: colors.wine,
    marginTop: spacing.tiny,
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  ribbonFrame: {
    width: '94%',
    maxWidth: 580,
    marginVertical: spacing.small,
  },
  ribbon: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.small,
  },
  ribbonText: {
    color: colors.text,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  errorText: {
    color: colors.textOnPrimary,
  },
  table: {
    width: '100%',
    maxWidth: 640,
    minHeight: 252,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.extraLarge,
    backgroundColor: colors.wine,
    borderRadius: radii.large,
    overflow: 'hidden',
  },
  crest: {
    ...StyleSheet.absoluteFill,
    opacity: 0.16,
  },
  pile: {
    alignItems: 'center',
    gap: spacing.small,
  },
  pileImage: {
    resizeMode: 'contain',
  },
  pileLabel: {
    color: colors.primaryLight,
    fontSize: fontSizes.body,
  },
  discardFrame: {
    borderRadius: radii.small,
    overflow: 'hidden',
  },
  handHeading: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: fontSizes.body,
    marginTop: spacing.medium,
    marginBottom: spacing.small,
  },
  handHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.small,
  },
  handArea: {
    width: '100%',
  },
  handTitle: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading,
  },
  handCount: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
  },
  hand: {
    gap: spacing.small,
    paddingVertical: spacing.medium,
    paddingHorizontal: spacing.small,
  },
  cardSlot: {
    alignItems: 'center',
  },
  summaryPanel: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '92%',
  },
  summaryRoster: {
    maxHeight: 320,
  },
  summaryPlayer: {
    paddingTop: spacing.small,
    paddingBottom: spacing.small,
  },
  remainingCards: {
    gap: spacing.tiny,
    paddingVertical: spacing.tiny,
  },
  remainingCard: {
    width: 30,
    height: 45,
  },
  summaryTitle: {
    color: colors.text,
    fontSize: fontSizes.heading,
    textAlign: 'center',
    marginBottom: spacing.medium,
  },
  summaryActions: {
    alignItems: 'center',
    marginTop: spacing.medium,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.medium,
    backgroundColor: colors.overlay,
    zIndex: 30,
  },
  demandPanel: {
    width: '100%',
    maxWidth: 560,
  },
  demandContent: {
    alignItems: 'center',
    gap: spacing.medium,
  },
  modalDescription: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  optionRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  orLabel: {
    color: colors.primaryLight,
    fontSize: fontSizes.body,
  },
  rankOptions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  menuPanel: {
    width: '100%',
    maxWidth: 460,
  },
  menuActions: {
    alignItems: 'center',
    gap: spacing.medium,
  },
});
