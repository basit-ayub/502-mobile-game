// Loads the display font before rendering the route stack.
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import blackChancery from '../../assets/font/blackchancery/BLKCHCRY.ttf';
import latoRegular from '../../assets/font/lato/Lato/Lato-Regular.ttf';
import latoBold from '../../assets/font/lato/Lato/Lato-Bold.ttf';
import latoBlack from '../../assets/font/lato/Lato/Lato-Black.ttf';
import { fonts } from '../theme';
import { AppAudioProvider } from '../components/audio/AppAudioProvider';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.display]: blackChancery,
    [fonts.body]: latoRegular,
    [fonts.bold]: latoBold,
    [fonts.black]: latoBlack,
  });

  useEffect(() => {
    if (loaded || error) {
      void SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <AppAudioProvider>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </AppAudioProvider>
  );
}
