// Royal presentation of locally recorded game results.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { readHistory } from '../game/history';
import { colors, fontSizes, spacing } from '../theme';

export default function HistoryScreen() {
  const [games, setGames] = useState(readHistory());

  return (
    <ScreenBackground contentStyle={styles.screen}>
      <RoyalHeader title="Highscores" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.games}
        showsVerticalScrollIndicator={false}
      >
        {games.length === 0 ? (
          <RoyalPanel style={styles.panel}>
            <RoyalText style={styles.empty}>No finished games yet.</RoyalText>
          </RoyalPanel>
        ) : (
          games.map((game) => (
            <RoyalPanel
              key={game.id}
              style={styles.panel}
            >
              <View style={styles.gameHeading}>
                <RoyalText
                  variant="display"
                  style={styles.winner}
                >
                  {game.winner} won
                </RoyalText>
                <RoyalText style={styles.date}>
                  {new Date(game.date).toLocaleDateString()}
                </RoyalText>
              </View>
              <RoyalText style={styles.meta}>
                {game.rounds} rounds · {game.players.length} players
              </RoyalText>
              {game.players
                .slice()
                .sort((first, second) => first.score - second.score)
                .map((player) => (
                  <View
                    key={`${game.id}-${player.name}`}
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
                      style={styles.score}
                    >
                      {player.score}
                    </RoyalText>
                  </View>
                ))}
            </RoyalPanel>
          ))
        )}
      </ScrollView>
      <View style={styles.actions}>
        <RoyalButton
          label="Refresh"
          variant="gold"
          size="small"
          onPress={() => setGames(readHistory())}
        />
        <RoyalButton
          label="Back"
          variant="secondary"
          onPress={() => router.back()}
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
  scroll: {
    width: '100%',
  },
  games: {
    alignItems: 'center',
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  panel: {
    width: '100%',
    maxWidth: 620,
  },
  empty: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  gameHeading: {
    alignItems: 'center',
    gap: spacing.small,
    marginBottom: spacing.small,
  },
  winner: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading,
    textAlign: 'center',
  },
  date: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
  },
  meta: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
    marginBottom: spacing.small,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.small,
  },
  playerName: {
    color: colors.text,
    fontSize: fontSizes.body,
  },
  score: {
    color: colors.scoreHighlight,
    fontSize: fontSizes.number,
  },
  actions: {
    alignItems: 'center',
    gap: spacing.small,
    paddingVertical: spacing.small,
  },
});
