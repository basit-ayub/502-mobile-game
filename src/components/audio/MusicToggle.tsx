import { Pressable, StyleSheet } from 'react-native';
import { colors, radii, spacing } from '../../theme';
import { useAppAudio } from './AppAudioProvider';
import { RoyalText } from '../royal/RoyalText';

export function MusicToggle() {
  const { musicEnabled, playButtonPress, toggleMusic } = useAppAudio();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        musicEnabled ? 'Stop background music' : 'Play background music'
      }
      accessibilityState={{ checked: musicEnabled }}
      onPress={() => {
        playButtonPress();
        toggleMusic();
      }}
      style={({ pressed }) => [styles.control, pressed && styles.pressed]}
    >
      <RoyalText
        variant="display"
        style={styles.label}
      >
        ♫ Music {musicEnabled ? 'On' : 'Off'}
      </RoyalText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  control: {
    alignSelf: 'center',
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    backgroundColor: 'rgba(36, 11, 24, 0.72)',
  },
  pressed: {
    opacity: 0.72,
  },
  label: {
    color: colors.primaryLight,
    fontSize: 14,
  },
});
