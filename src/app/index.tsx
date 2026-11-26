// Royal home menu with floating cards and the four primary destinations.
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { colors, fontSizes, spacing } from '../theme';

export default function HomeScreen() {
  return (
    <ScreenBackground
      floatingCards
      contentStyle={styles.screen}
    >
      <View style={styles.titleWrap}>
        <RoyalText
          variant="display"
          style={styles.title}
        >
          502
        </RoyalText>
      </View>
      <View style={styles.actions}>
        <RoyalButton
          label="Start Game"
          onPress={() => router.push('/setup')}
          variant="primary"
        />
        <RoyalButton
          label="How to Play"
          onPress={() => router.push('/how-to-play' as Href)}
          variant="secondary"
        />
        <RoyalButton
          label="Highscores"
          onPress={() => router.push('/history')}
          variant="secondary"
        />
        <RoyalButton
          label="Credits"
          onPress={() => router.push('/credits' as Href)}
          variant="gold"
        />
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    paddingHorizontal: spacing.medium,
  },
  titleWrap: {
    position: 'absolute',
    top: '5%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  title: {
    color: colors.primaryLight,
    fontSize: fontSizes.display,
    textShadowColor: colors.primaryDark,
    textShadowRadius: 18,
    textAlign: 'center',
  },
  actions: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.buttonGap,
  },
});
