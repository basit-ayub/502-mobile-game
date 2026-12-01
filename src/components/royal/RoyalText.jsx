// Shared text primitive that separates display typography from readable copy.
import { StyleSheet, Text as NativeText } from 'react-native';
import { colors, fonts, fontSizes } from '../../theme';
export function RoyalText({
  children,
  style,
  variant = 'body',
  weight = 'regular',
  ...props
}) {
  const flattenedStyle = StyleSheet.flatten(style);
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
