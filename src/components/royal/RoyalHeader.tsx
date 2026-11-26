// Large title and antique-gold ornament divider.
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import { colors, fontSizes, spacing } from '../../theme';
import { RoyalText } from './RoyalText';

type RoyalHeaderProps = {
  title: string;
  compact?: boolean;
};

export function RoyalHeader({ title, compact = false }: RoyalHeaderProps) {
  return (
    <View style={styles.container}>
      <RoyalText
        variant="display"
        style={[
          styles.title,
          { fontSize: compact ? fontSizes.heading : fontSizes.heading + 10 },
        ]}
      >
        {title}
      </RoyalText>
      <Svg
        width="82%"
        height={24}
        viewBox="0 0 240 24"
      >
        <Line
          x1="0"
          y1="12"
          x2="104"
          y2="12"
          stroke={colors.primaryDark}
          strokeWidth="1.5"
        />
        <Line
          x1="136"
          y1="12"
          x2="240"
          y2="12"
          stroke={colors.primaryDark}
          strokeWidth="1.5"
        />
        <Polygon
          points="120,2 130,12 120,22 110,12"
          fill={colors.primary}
        />
        <Circle
          cx="120"
          cy="12"
          r="3"
          fill={colors.primaryLight}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.small,
    paddingTop: spacing.medium,
    paddingBottom: spacing.medium,
  },
  title: {
    color: colors.primaryLight,
    textAlign: 'center',
    textShadowColor: colors.primaryDark,
    textShadowRadius: 10,
  },
});
