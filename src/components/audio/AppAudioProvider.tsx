import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';

type AppAudioContextValue = {
  musicEnabled: boolean;
  toggleMusic: () => void;
  playShuffle: () => void;
  playWin: () => void;
  playTurn: () => void;
};

const AppAudioContext = createContext<AppAudioContextValue | null>(null);

export function AppAudioProvider({ children }: { children: ReactNode }) {
  const music = useAudioPlayer(
    require('../../../assets/sounds/background.mp3'),
  );
  const shuffle = useAudioPlayer(
    require('../../../assets/sounds/card_shuffle.mp3'),
  );
  const win = useAudioPlayer(require('../../../assets/sounds/win.mp3'));
  const turn = useAudioPlayer(require('../../../assets/sounds/turn.mp3'));
  const [musicEnabled, setMusicEnabled] = useState(true);

  useEffect(() => {
    // AudioPlayer properties are the Expo Audio playback controls.
    // eslint-disable-next-line react-hooks/immutability
    music.loop = true;
    music.volume = 0.28;
    // eslint-disable-next-line react-hooks/immutability
    shuffle.volume = 0.82;
    // eslint-disable-next-line react-hooks/immutability
    win.volume = 0.88;
    // eslint-disable-next-line react-hooks/immutability
    turn.volume = 1;
  }, [music, shuffle, turn, win]);

  useEffect(() => {
    let cancelled = false;
    if (musicEnabled) {
      void setAudioModeAsync({
        playsInSilentMode: true,
        interruptionMode: 'mixWithOthers',
      })
        .then(() => {
          if (!cancelled) music.play();
        })
        .catch((error: unknown) => {
          console.warn('Could not start background music.', error);
        });
    } else {
      music.pause();
    }

    return () => {
      cancelled = true;
    };
  }, [music, musicEnabled]);

  const toggleMusic = useCallback(() => {
    setMusicEnabled((enabled) => {
      const nextEnabled = !enabled;
      if (nextEnabled) {
        void setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: 'mixWithOthers',
        })
          .then(() => music.play())
          .catch((error: unknown) => {
            console.warn('Could not start background music.', error);
          });
      } else {
        music.pause();
      }
      return nextEnabled;
    });
  }, [music]);

  const playEffect = useCallback((player: typeof shuffle) => {
    void player
      .seekTo(0)
      .then(() => player.play())
      .catch((error: unknown) => {
        console.warn('Could not play a sound effect.', error);
      });
  }, []);

  const value = useMemo(
    () => ({
      musicEnabled,
      toggleMusic,
      playShuffle: () => playEffect(shuffle),
      playWin: () => playEffect(win),
      playTurn: () => playEffect(turn),
    }),
    [musicEnabled, playEffect, shuffle, toggleMusic, turn, win],
  );

  return (
    <AppAudioContext.Provider value={value}>
      {children}
    </AppAudioContext.Provider>
  );
}

export function useAppAudio() {
  const context = useContext(AppAudioContext);
  if (!context) {
    throw new Error('useAppAudio must be used inside AppAudioProvider.');
  }
  return context;
}
