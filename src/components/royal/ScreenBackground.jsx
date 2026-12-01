import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../../theme';
import { FloatingCards } from './FloatingCards';
export function ScreenBackground({
  children,
  floatingCards = false,
  contentStyle,
}) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={gradients.background}
        style={StyleSheet.absoluteFill}
      />
      {floatingCards && <FloatingCards />}
      <LinearGradient
        colors={[
          colors.vignetteStrong,
          colors.vignetteSoft,
          colors.vignetteStrong,
        ]}
        locations={[0, 0.52, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView
        style={[styles.safeArea, contentStyle]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        {children}
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
});
