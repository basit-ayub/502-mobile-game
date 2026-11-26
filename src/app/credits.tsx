// Course and asset acknowledgements with fill-in student placeholders.
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RoyalButton } from '../components/royal/RoyalButton';
import { RoyalHeader } from '../components/royal/RoyalHeader';
import { RoyalPanel } from '../components/royal/RoyalPanel';
import { RoyalText } from '../components/royal/RoyalText';
import { ScreenBackground } from '../components/royal/ScreenBackground';
import {
  acknowledgements,
  courseName,
  studentCredits,
} from '../content/credits';
import { colors, fontSizes, spacing } from '../theme';

export default function CreditsScreen() {
  return (
    <ScreenBackground contentStyle={styles.screen}>
      <RoyalHeader title="Credits" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Students
          </RoyalText>
          {studentCredits.map((student) => (
            <View
              key={student.registration}
              style={styles.student}
            >
              <RoyalText style={styles.body}>{student.name}</RoyalText>
              <RoyalText style={styles.muted}>{student.registration}</RoyalText>
            </View>
          ))}
        </RoyalPanel>
        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Course
          </RoyalText>
          <RoyalText style={styles.body}>{courseName}</RoyalText>
        </RoyalPanel>
        <RoyalPanel style={styles.panel}>
          <RoyalText
            variant="display"
            style={styles.sectionTitle}
          >
            Acknowledgements
          </RoyalText>
          {acknowledgements.map((acknowledgement) => (
            <RoyalText
              key={acknowledgement}
              style={styles.body}
            >
              {acknowledgement}
            </RoyalText>
          ))}
        </RoyalPanel>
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
  content: {
    width: '100%',
    maxWidth: 600,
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
  sectionTitle: {
    color: colors.primaryLight,
    fontSize: fontSizes.heading,
    textAlign: 'center',
    marginBottom: spacing.small,
  },
  body: {
    color: colors.text,
    fontSize: fontSizes.body,
    lineHeight: 27,
    textAlign: 'center',
  },
  muted: {
    color: colors.textMuted,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  student: {
    gap: spacing.small,
    paddingVertical: spacing.small,
  },
  back: {
    paddingVertical: spacing.small,
  },
});
