import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';

type AppAudioContextValue = {
  musicEnabled: boolean;
  toggleMusic: () => void;
  playButtonPress: () => void;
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
  const buttonPress = useAudioPlayer(
    require('../../../assets/sounds/button_press.mp3'),
  );
  const win = useAudioPlayer(require('../../../assets/sounds/win.mp3'));
  const turn = useAudioPlayer(require('../../../assets/sounds/turn.mp3'));
  const [musicEnabled, setMusicEnabled] = useState(true);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // AudioPlayer properties are the Expo Audio playback controls.
    // eslint-disable-next-line react-hooks/immutability
    music.loop = true;
    music.volume = 0.28;
    // eslint-disable-next-line react-hooks/immutability
    shuffle.volume = 0.82;
    // eslint-disable-next-line react-hooks/immutability
    buttonPress.volume = 0.82;
    // eslint-disable-next-line react-hooks/immutability
    win.volume = 0.88;
    // eslint-disable-next-line react-hooks/immutability
    turn.volume = 1;
  }, [buttonPress, music, shuffle, turn, win]);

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
    setMusicEnabled((enabled) => !enabled);
  }, []);

  const playEffect = useCallback((player: typeof shuffle) => {
    void player
      .seekTo(0)
      .then(() => {
        if (isMountedRef.current) player.play();
      })
      .catch((error: unknown) => {
        console.warn('Could not play a sound effect.', error);
      });
  }, []);

  const value = useMemo(
    () => ({
      musicEnabled,
      toggleMusic,
      playButtonPress: () => playEffect(buttonPress),
      playShuffle: () => playEffect(shuffle),
      playWin: () => playEffect(win),
      playTurn: () => playEffect(turn),
    }),
    [buttonPress, musicEnabled, playEffect, shuffle, toggleMusic, turn, win],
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
