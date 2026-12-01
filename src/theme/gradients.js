// Named gradient palettes built only from design.md color values.
import { colors } from './colors';
export const gradients = {
  primary: [colors.crimson, colors.surface],
  buttonPrimary: [colors.crimson, colors.surface],
  buttonSecondary: [colors.secondary, colors.midnightBlue],
  buttonGold: [colors.primaryLight, colors.primary],
  buttonDanger: [colors.dangerDark, colors.danger],
  buttonDisabled: [colors.disabledBackground, colors.disabledBackground],
  panel: [colors.surface, colors.surfaceRaised],
  frame: [colors.primaryLight, colors.primaryDark, colors.primaryLight],
  background: [colors.backgroundDeep, colors.wine],
  ribbon: [colors.surfaceRaised, colors.surface],
};
