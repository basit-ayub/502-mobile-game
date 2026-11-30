// Full-screen shuffle and round-robin card-flight overlay.
import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { Card, Player } from '../../../shared/engine/types';
import { useAppAudio } from '../audio/AppAudioProvider';
import { cardBack, cardImage } from '../../theme/cardImages';
import { colors } from '../../theme';

type DealAnimationProps = {
  players: Player[];
  targets: Record<string, { x: number; y: number }>;
  starterCard: Card;
  onSkip: () => void;
};

function ShuffleDeck() {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeatShuffle();
  }, [progress]);

  const leftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(progress.value, [0, 1], [-18, -3]) },
      { rotateZ: `${interpolate(progress.value, [0, 1], [-9, -2])}deg` },
    ],
  }));
  const rightStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(progress.value, [0, 1], [18, 3]) },
      { rotateZ: `${interpolate(progress.value, [0, 1], [9, 2])}deg` },
    ],
  }));

  return (
    <View style={styles.shuffleStack}>
      <Animated.Image
        source={cardBack}
        resizeMode="contain"
        style={[styles.shuffleCard, leftStyle]}
      />
      <Animated.Image
        source={cardBack}
        resizeMode="contain"
        style={[styles.shuffleCard, rightStyle]}
      />
    </View>
  );
}

function withRepeatShuffle() {
  return withSequence(
    withTiming(1, { duration: 650, easing: Easing.inOut(Easing.sin) }),
    withSpring(0, { damping: 12, stiffness: 90 }),
    withTiming(1, { duration: 500, easing: Easing.inOut(Easing.sin) }),
    withSpring(0, { damping: 12, stiffness: 90 }),
  );
}

function FlyingCard({
  index,
  destinationX,
  destinationY,
  delay,
  reducedMotion,
}: {
  index: number;
  destinationX: number;
  destinationY: number;
  delay: number;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.value = withDelay(
      delay,
      withTiming(1, {
        duration: 350,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [delay, progress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.12, 1], [0, 1, 0]),
    transform: [
      { translateX: destinationX * progress.value },
      {
        translateY:
          destinationY * progress.value -
          Math.sin(progress.value * Math.PI) * 30,
      },
      { rotateZ: `${(index % 2 === 0 ? 1 : -1) * progress.value * 12}deg` },
      { scale: 1 - progress.value * 0.22 },
    ],
  }));

  return (
    <Animated.Image
      source={cardBack}
      resizeMode="contain"
      style={[styles.flyingCard, animatedStyle]}
    />
  );
}

function StartingCardFlip({
  card,
  target,
  delay,
}: {
  card: Card;
  target: { x: number; y: number };
  delay: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 300, easing: Easing.inOut(Easing.cubic) }),
    );
  }, [delay, progress]);

  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.48, 0.52, 1], [1, 1, 0, 0]),
    transform: [
      { perspective: 600 },
      { rotateY: `${progress.value * 180}deg` },
    ],
  }));
  const faceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.48, 0.52, 1], [0, 0, 1, 1]),
    transform: [
      { perspective: 600 },
      { rotateY: `${180 + progress.value * 180}deg` },
    ],
  }));
  const position = {
    left: target.x - 28,
    top: target.y - 42,
  };

  return (
    <>
      <Animated.Image
        source={cardBack}
        resizeMode="contain"
        style={[styles.starterCard, position, backStyle]}
      />
      <Animated.Image
        source={cardImage(card)}
        resizeMode="contain"
        style={[styles.starterCard, position, faceStyle]}
      />
    </>
  );
}

export function DealAnimation({
  players,
  targets,
  starterCard,
  onSkip,
}: DealAnimationProps) {
  const { playButtonPress } = useAppAudio();
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const maximumHandSize = Math.max(
    ...players.map((player) => player.hand.length),
  );
  const cards = Array.from({ length: maximumHandSize }, (_, cardIndex) =>
    players.flatMap((player, playerIndex) =>
      cardIndex < player.hand.length
        ? [{ player, playerIndex, cardIndex }]
        : [],
    ),
  ).flat();
  const seatCount = Math.max(1, players.length - 1);
  const starterTarget = targets.discard ?? {
    x: width * 0.62,
    y: height * 0.47,
  };
  const starterFlipDelay = 1400 + Math.max(0, cards.length - 1) * 45 + 350;

  return (
    <Pressable
      accessibilityLabel="Skip card deal animation"
      accessibilityRole="button"
      onPress={() => {
        playButtonPress();
        onSkip();
      }}
      style={styles.overlay}
    >
      <View style={styles.backdrop} />
      {!reducedMotion && <ShuffleDeck />}
      {!reducedMotion &&
        cards.map(({ player, playerIndex, cardIndex }, index) => {
          const target = targets[player.id];
          const targetX = target
            ? target.x - width / 2
            : player.id === 'human'
              ? width * ((cardIndex - 3) * 0.08)
              : width * ((playerIndex / seatCount - 0.5) * 0.7);
          const targetY = target
            ? target.y - height / 2
            : player.id === 'human'
              ? height * 0.34
              : -height * (0.27 + Math.min(cardIndex, 3) * 0.012);

          return (
            <FlyingCard
              key={`${player.id}-${cardIndex}`}
              index={index}
              destinationX={targetX}
              destinationY={targetY}
              delay={1400 + index * 45}
              reducedMotion={reducedMotion}
            />
          );
        })}
      {!reducedMotion && (
        <StartingCardFlip
          card={starterCard}
          target={starterTarget}
          delay={starterFlipDelay}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  shuffleStack: {
    position: 'absolute',
    width: 84,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shuffleCard: {
    position: 'absolute',
    width: 84,
    height: 126,
  },
  flyingCard: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -21,
    marginTop: -32,
    width: 42,
    height: 64,
  },
  starterCard: {
    position: 'absolute',
    width: 56,
    height: 84,
  },
});
