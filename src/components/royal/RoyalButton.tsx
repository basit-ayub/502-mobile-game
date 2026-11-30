// Reusable framed gradient button for every app action.
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing } from '../../theme';
import { useAppAudio } from '../audio/AppAudioProvider';
import { RoyalText } from './RoyalText';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'danger';

type RoyalButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'regular' | 'small';
  disabled?: boolean;
  width?: number;
  accessibilityLabel?: string;
  playSoundOnPress?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variantGradients = {
  primary: gradients.buttonPrimary,
  secondary: gradients.buttonSecondary,
  gold: gradients.buttonGold,
  danger: gradients.buttonDanger,
} as const;

const labelColors = {
  primary: colors.textOnPrimary,
  secondary: colors.text,
  gold: colors.background,
  danger: colors.text,
} as const;

export function RoyalButton({
  label,
  onPress,
  variant = 'primary',
  size = 'regular',
  disabled = false,
  width,
  accessibilityLabel,
  playSoundOnPress = true,
  style,
}: RoyalButtonProps) {
  const { playButtonPress } = useAppAudio();
  const { width: screenWidth } = useWindowDimensions();
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const buttonWidth =
    width ??
    (size === 'regular'
      ? Math.min(360, Math.max(0, screenWidth - spacing.medium * 2))
      : Math.min(110, Math.max(0, screenWidth - spacing.medium * 2)));
  const fill = disabled ? gradients.buttonDisabled : variantGradients[variant];
  const labelColor = disabled ? colors.textDisabled : labelColors[variant];

  function pressIn() {
    if (disabled) return;
    setPressed(true);
    // This shared value drives the button's UI-thread spring.
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(0.97, { damping: 16, stiffness: 260 });
  }

  function pressOut() {
    setPressed(false);
    // This shared value drives the button's UI-thread spring.
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(1, { damping: 14, stiffness: 240 });
  }

  function handlePress() {
    if (playSoundOnPress) playButtonPress();
    onPress();
  }

  return (
    <Animated.View
      style={[
        animatedStyle,
        { width: buttonWidth },
        disabled && styles.disabled,
        style,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={handlePress}
        onPressIn={pressIn}
        onPressOut={pressOut}
      >
        <LinearGradient
          colors={
            disabled
              ? [
                  colors.disabledBorder,
                  colors.disabledBorder,
                  colors.disabledBorder,
                ]
              : [colors.primaryDark, colors.primaryLight, colors.primary]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.frame}
        >
          <LinearGradient
            colors={fill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.fill,
              size === 'small' ? styles.smallFill : styles.regularFill,
              pressed && styles.pressed,
            ]}
          >
            <RoyalText
              variant="display"
              style={[
                styles.label,
                { color: labelColor },
                size === 'small' && styles.smallLabel,
              ]}
            >
              {label}
            </RoyalText>
          </LinearGradient>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: {
    padding: 2,
    borderRadius: radii.medium,
  },
  fill: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.medium - 2,
    paddingHorizontal: spacing.large,
  },
  regularFill: {
    minHeight: 58,
  },
  smallFill: {
    minHeight: 56,
    paddingHorizontal: spacing.small,
  },
  label: {
    fontSize: 20,
    textAlign: 'center',
    textShadowColor: colors.cardShadow,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  smallLabel: {
    fontSize: 16,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.68,
  },
});
