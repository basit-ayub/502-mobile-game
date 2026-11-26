// Named gradient palettes built only from design.md color values.
import { colors } from './colors';

export const gradients = {
  primary: [colors.crimson, colors.surface] as const,
  buttonPrimary: [colors.crimson, colors.surface] as const,
  buttonSecondary: [colors.secondary, colors.midnightBlue] as const,
  buttonGold: [colors.primaryLight, colors.primary] as const,
  buttonDanger: [colors.dangerDark, colors.danger] as const,
  buttonDisabled: [
    colors.disabledBackground,
    colors.disabledBackground,
  ] as const,
  panel: [colors.surface, colors.surfaceRaised] as const,
  frame: [
    colors.primaryLight,
    colors.primaryDark,
    colors.primaryLight,
  ] as const,
  background: [colors.backgroundDeep, colors.wine] as const,
  ribbon: [colors.surfaceRaised, colors.surface] as const,
} as const;
