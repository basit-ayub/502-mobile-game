// Gradient panel with a restrained engraved royal frame.
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients, radii, spacing } from '../../theme';

type RoyalPanelProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

export function RoyalPanel({ children, style, contentStyle }: RoyalPanelProps) {
  return (
    <LinearGradient
      colors={gradients.panel}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.surface, style, contentStyle]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderRadius: radii.medium,
    padding: spacing.panelPadding,
    minHeight: 56,
  },
});
