// Public Firebase leaderboard sorted by the lowest score first.
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { fetchLeaderboardScores, type LeaderboardScore } from '../lib/firebase';
import { colors, fontSizes, spacing } from '../theme';

export default function HistoryScreen() {
  const [scores, setScores] = useState<LeaderboardScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshScores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setScores(await fetchLeaderboardScores());
    } catch (cause) {
      console.error('Could not load leaderboard scores.', cause);
      setError('Could not load scores. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetchLeaderboardScores()
      .then((entries) => {
        if (active) setScores(entries);
      })
      .catch((cause: unknown) => {
        console.error('Could not load leaderboard scores.', cause);
        if (active) {
          setError(
            'Could not load scores. Check your connection and try again.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenBackground contentStyle={styles.screen}>
      <RoyalHeader title="Highscores" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scores}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <RoyalPanel style={styles.panel}>
            <RoyalText style={styles.message}>Loading scores…</RoyalText>
          </RoyalPanel>
        ) : error ? (
          <RoyalPanel style={styles.panel}>
            <RoyalText style={styles.message}>{error}</RoyalText>
          </RoyalPanel>
        ) : scores.length === 0 ? (
          <RoyalPanel style={styles.panel}>
            <RoyalText style={styles.message}>
              No scores submitted yet.
            </RoyalText>
          </RoyalPanel>
        ) : (
          scores.map((entry, index) => (
            <RoyalPanel
              key={entry.id}
              style={styles.panel}
            >
              <View style={styles.scoreHeading}>
                <RoyalText
                  variant="display"
                  style={styles.rank}
                >
                  {index + 1}.
                </RoyalText>
                <RoyalText
                  variant="display"
                  numberOfLines={1}
                  style={styles.username}
                >
                  {entry.username}
                </RoyalText>
                <RoyalText
                  weight="black"
                  style={styles.score}
                >
                  {entry.score}
                </RoyalText>
              </View>
              <RoyalText style={styles.date}>
                {entry.endTime
                  ? entry.endTime.toLocaleString()
                  : 'Time unavailable'}
              </RoyalText>
            </RoyalPanel>
          ))
        )}
      </ScrollView>
      <View style={styles.actions}>
        <RoyalButton
          label="Refresh"
          variant="gold"
          size="small"
          onPress={() => void refreshScores()}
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
    flex: 1,
  },
  scores: {
    alignItems: 'center',
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  panel: {
    width: '100%',
    maxWidth: 620,
  },
  scoreHeading: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  rank: {
    color: colors.primaryLight,
    fontSize: fontSizes.number,
  },
  username: {
    flex: 1,
    color: colors.text,
    fontSize: fontSizes.heading,
  },
  score: {
    color: colors.scoreHighlight,
    fontSize: fontSizes.number,
  },
  date: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    marginTop: spacing.small,
  },
  message: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  actions: {
    alignItems: 'center',
    gap: spacing.small,
    paddingVertical: spacing.small,
  },
});
