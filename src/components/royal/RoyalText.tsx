// Shared text primitive that separates display typography from readable copy.
import {
  StyleSheet,
  Text as NativeText,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { colors, fonts, fontSizes } from '../../theme';

type RoyalTextProps = TextProps & {
  variant?: 'display' | 'body';
  weight?: 'regular' | 'bold' | 'black';
};

export function RoyalText({
  children,
  style,
  variant = 'body',
  weight = 'regular',
  ...props
}: RoyalTextProps) {
  const flattenedStyle = StyleSheet.flatten(style) as TextStyle | undefined;
  const requestedSize = flattenedStyle?.fontSize ?? fontSizes.body;

  return (
    <NativeText
      {...props}
      style={[
        style,
        {
          color: flattenedStyle?.color ?? colors.text,
          fontFamily:
            variant === 'display'
              ? fonts.display
              : weight === 'black'
                ? fonts.black
                : weight === 'bold'
                  ? fonts.bold
                  : fonts.body,
          fontSize: Math.max(fontSizes.body, requestedSize),
          fontWeight: 'normal',
        },
      ]}
    >
      {children}
    </NativeText>
  );
}
