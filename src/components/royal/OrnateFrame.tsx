// Gold gradient border ornaments shared by royal buttons and panels.
import Svg, { Path, Polygon } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme';

type OrnateFrameProps = {
  compact?: boolean;
  disabled?: boolean;
};

export function OrnateFrame({
  compact = false,
  disabled = false,
}: OrnateFrameProps) {
  const size = compact ? 7 : 9;
  const inset = compact ? 4 : 6;
  const ornamentColor = disabled ? colors.disabledBorder : colors.primaryLight;
  const lineColor = disabled ? colors.disabledBorder : colors.primary;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
      >
        <Polygon
          points={`0,${size} ${size},0 ${size * 2},${size} ${size},${size * 2}`}
          fill={ornamentColor}
        />
        <Polygon
          points={`100,${size} ${100 - size},0 ${100 - size * 2},${size} ${100 - size},${size * 2}`}
          fill={ornamentColor}
        />
        <Polygon
          points={`0,${40 - size} ${size},${40 - size * 2} ${size * 2},${40 - size} ${size},40`}
          fill={ornamentColor}
        />
        <Polygon
          points={`100,${40 - size} ${100 - size},${40 - size * 2} ${100 - size * 2},${40 - size} ${100 - size},40`}
          fill={ornamentColor}
        />
        <Path
          d={`M ${inset} 20 H 15 M 85 20 H ${100 - inset}`}
          stroke={lineColor}
          strokeWidth="0.8"
        />
        <Polygon
          points="17,20 20,17 23,20 20,23"
          fill={ornamentColor}
        />
        <Polygon
          points="77,20 80,17 83,20 80,23"
          fill={ornamentColor}
        />
      </Svg>
    </View>
  );
}
