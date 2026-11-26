// Compact rules reference for the local 502 game.
import { router } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import { howToPlaySections } from '../content/howToPlay';
import { cardImage } from '../theme/cardImages';
import { colors, fontSizes, spacing } from '../theme';

export default function HowToPlayScreen() {
  return (
    <ScreenBackground contentStyle={styles.screen}>
      <RoyalHeader title="How to Play" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.sections}
        showsVerticalScrollIndicator={false}
      >
        {howToPlaySections.map((section) => (
          <RoyalPanel
            key={section.title}
            style={styles.panel}
          >
            <View style={styles.panelContent}>
              <RoyalText
                variant="display"
                style={styles.title}
              >
                {section.title}
              </RoyalText>
              <RoyalText style={styles.body}>{section.body}</RoyalText>
              {'cardPoints' in section &&
                section.cardPoints?.map((entry) => (
                  <View
                    key={entry.cards}
                    style={styles.pointsRow}
                  >
                    <RoyalText style={styles.pointsCards}>
                      {entry.cards}
                    </RoyalText>
                    <RoyalText style={styles.pointsValue}>
                      {entry.points}
                    </RoyalText>
                  </View>
                ))}
              {'specialCards' in section &&
                section.specialCards?.map((card) => (
                  <View
                    key={card.id}
                    style={styles.specialCardRow}
                  >
                    <Image
                      source={cardImage(card)}
                      resizeMode="contain"
                      style={styles.specialCardImage}
                      accessibilityLabel={`${card.rank} card`}
                    />
                    <RoyalText style={styles.specialDescription}>
                      {card.description}
                    </RoyalText>
                  </View>
                ))}
            </View>
          </RoyalPanel>
        ))}
      </ScrollView>
      <View style={styles.back}>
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
  sections: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  scroll: {
    width: '100%',
    flex: 1,
  },
  panel: {
    width: '100%',
  },
  panelContent: {
    gap: spacing.small,
  },
  title: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading,
    textAlign: 'center',
  },
  body: {
    color: colors.text,
    fontSize: fontSizes.body,
    lineHeight: 27,
    textAlign: 'center',
  },
  pointsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
    paddingVertical: spacing.tiny,
  },
  pointsCards: {
    flex: 1,
    color: colors.text,
    fontSize: fontSizes.body,
    textAlign: 'left',
  },
  pointsValue: {
    color: colors.primaryLight,
    fontSize: fontSizes.body,
    textAlign: 'right',
  },
  specialCardRow: {
    width: '100%',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.small,
  },
  specialDescription: {
    flex: 1,
    color: colors.text,
    fontSize: fontSizes.body,
    textAlign: 'left',
  },
  specialCardImage: {
    width: 42,
    height: 60,
    flexShrink: 0,
  },
  back: {
    paddingVertical: spacing.small,
  },
});
