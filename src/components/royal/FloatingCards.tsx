// Low-opacity card illustrations with optional UI-thread ambient motion.
import { useEffect, useSyncExternalStore } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { Card } from '../../../shared/engine/types';
import { cardBack, cardImage } from '../../theme/cardImages';

const faces: Card[] = [
  { id: 'AS', suit: 'S', rank: 'A' },
  { id: '7H', suit: 'H', rank: '7' },
  { id: 'QD', suit: 'D', rank: 'Q' },
  { id: '10C', suit: 'C', rank: '10' },
  { id: '4S', suit: 'S', rank: '4' },
  { id: '8H', suit: 'H', rank: '8' },
  { id: 'KD', suit: 'D', rank: 'K' },
];

const positions = [
  { left: -0.04, top: 0.02, angle: -18 },
  { left: 0.18, top: 0.1, angle: 14 },
  { left: 0.4, top: -0.02, angle: -11 },
  { left: 0.68, top: 0.08, angle: 20 },
  { left: 0.84, top: 0.25, angle: -16 },
  { left: 0.02, top: 0.29, angle: 17 },
  { left: 0.23, top: 0.37, angle: -22 },
  { left: 0.67, top: 0.43, angle: 12 },
  { left: -0.03, top: 0.57, angle: -13 },
  { left: 0.2, top: 0.68, angle: 19 },
  { left: 0.45, top: 0.58, angle: -18 },
  { left: 0.73, top: 0.7, angle: 16 },
  { left: 0.41, top: 0.87, angle: 11 },
  { left: 0.84, top: 0.91, angle: -20 },
];

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

function FloatingCard({ index }: { index: number }) {
  const reducedMotion = useReducedMotion();
  const driftX = useSharedValue(0);
  const driftY = useSharedValue(0);
  const sway = useSharedValue(0);
  const { width, height } = useWindowDimensions();
  const position = positions[index];
  const isBack = index % 2 === 1;
  const card = faces[index % faces.length];
  const duration = 8000 + index * 1100;

  useEffect(() => {
    if (reducedMotion) return;

    const easing = Easing.inOut(Easing.sin);
    driftX.value = withDelay(
      index * 320,
      withRepeat(
        withSequence(
          withTiming(index % 2 === 0 ? 38 : -38, { duration, easing }),
          withTiming(0, { duration, easing }),
        ),
        -1,
      ),
    );
    driftY.value = withDelay(
      index * 250,
      withRepeat(
        withSequence(
          withTiming(index % 2 === 0 ? -42 : 42, { duration, easing }),
          withTiming(0, { duration, easing }),
        ),
        -1,
      ),
    );
    sway.value = withDelay(
      index * 200,
      withRepeat(
        withSequence(
          withTiming(index % 2 === 0 ? 6 : -6, { duration, easing }),
          withTiming(0, { duration, easing }),
        ),
        -1,
      ),
    );
  }, [duration, driftX, driftY, index, reducedMotion, sway]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: reducedMotion ? 0 : driftX.value },
      { translateY: reducedMotion ? 0 : driftY.value },
      { rotateZ: `${position.angle + (reducedMotion ? 0 : sway.value)}deg` },
    ],
  }));

  return (
    <Animated.Image
      source={isBack ? cardBack : cardImage(card)}
      resizeMode="contain"
      pointerEvents="none"
      style={[
        styles.card,
        {
          left: width * position.left,
          top: height * position.top,
          width: width * 0.24,
          height: width * 0.35,
          opacity: 0.3,
        },
        animatedStyle,
      ]}
    />
  );
}

export function FloatingCards() {
  // Viewport dimensions and animated styles differ between SSR and the browser.
  // Mount this decorative layer after hydration so the initial trees match.
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot,
  );

  if (!mounted) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={styles.layer}
    >
      {positions.map((_, index) => (
        <FloatingCard
          key={`background-card-${index}`}
          index={index}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  card: {
    position: 'absolute',
  },
});
