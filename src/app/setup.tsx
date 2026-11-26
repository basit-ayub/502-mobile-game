// Player name, bot count, and difficulty setup for a local game.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { colors, fontSizes, fonts, spacing } from '../theme';

const difficulties = ['easy', 'medium', 'hard'] as const;
type Difficulty = (typeof difficulties)[number];

export default function SetupScreen() {
  const [name, setName] = useState('Player');
  const [botCount, setBotCount] = useState(1);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const username = name.trim();
  const validUsername = /^[\p{L}]{2,15}$/u.test(username);

  function startGame() {
    if (!validUsername) return;
    router.replace({
      pathname: '/game',
      params: {
        count: String(botCount),
        level: difficulty,
        name: username,
      },
    });
  }

  return (
    <ScreenBackground contentStyle={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <RoyalHeader title="Start Game" />
        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Your Name
          </RoyalText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={colors.textMuted}
            maxLength={15}
            autoCapitalize="words"
            autoCorrect={false}
            accessibilityLabel="Username"
            style={[styles.input, !validUsername && styles.invalidInput]}
          />
          <RoyalText style={[styles.hint, !validUsername && styles.errorText]}>
            {validUsername ? '2–15 letters' : 'Use 2–15 letters only'}
          </RoyalText>
        </RoyalPanel>

        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Bot Seats
          </RoyalText>
          <View style={styles.counter}>
            <RoyalButton
              label="−"
              size="small"
              width={68}
              variant="secondary"
              accessibilityLabel="Remove bot"
              onPress={() => setBotCount((current) => Math.max(1, current - 1))}
            />
            <RoyalText
              weight="black"
              style={styles.number}
            >
              {botCount}
            </RoyalText>
            <RoyalButton
              label="+"
              size="small"
              width={68}
              variant="secondary"
              accessibilityLabel="Add bot"
              onPress={() => setBotCount((current) => Math.min(5, current + 1))}
            />
          </View>
        </RoyalPanel>

        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Bot Difficulty
          </RoyalText>
          <View style={styles.difficulties}>
            {difficulties.map((option) => (
              <RoyalButton
                key={option}
                label={option}
                size="small"
                width={90}
                variant={difficulty === option ? 'gold' : 'secondary'}
                onPress={() => setDifficulty(option)}
              />
            ))}
          </View>
        </RoyalPanel>

        <View style={styles.actions}>
          <RoyalButton
            label="Deal the Cards"
            onPress={startGame}
            disabled={!validUsername}
          />
          <RoyalButton
            label="Back"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.medium,
    paddingBottom: spacing.large,
    gap: spacing.medium,
  },
  panel: {
    width: '100%',
    maxWidth: 440,
  },
  sectionTitle: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading,
    textAlign: 'center',
    marginBottom: spacing.medium,
  },
  input: {
    width: '100%',
    borderRadius: 8,
    backgroundColor: colors.background,
    color: colors.text,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  invalidInput: {
    backgroundColor: colors.surfaceRaised,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    marginTop: spacing.small,
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.large,
  },
  number: {
    color: colors.scoreHighlight,
    fontSize: fontSizes.number + 8,
  },
  difficulties: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  actions: {
    alignItems: 'center',
    gap: spacing.medium,
    paddingTop: spacing.small,
  },
});
