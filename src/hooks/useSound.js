import { useRef, useCallback } from 'react';

// Звуковые файлы — если отсутствуют, Web Audio API генерирует тик
const SOUNDS = {
  tick: '/sounds/tick.mp3',
  'win-low': '/sounds/win-low.mp3',
  'win-mid': '/sounds/win-mid.mp3',
  'win-high': '/sounds/win-high.mp3',
};

export function useSound() {
  const audioCache = useRef({});
  const ctx = useRef(null);

  // Lazily create AudioContext
  const getCtx = useCallback(() => {
    if (!ctx.current) {
      try {
        ctx.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    return ctx.current;
  }, []);

  // Синтетический тик через Web Audio (не требует файлов)
  const syntheticTick = useCallback(() => {
    const ac = getCtx();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.frequency.value = 800;
      osc.type = 'square';
      gain.gain.setValueAtTime(0.08, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.04);
      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + 0.04);
    } catch {
      // silence
    }
  }, [getCtx]);

  const syntheticWin = useCallback(
    (rarity) => {
      const ac = getCtx();
      if (!ac) return;
      try {
        const freqs = {
          GOLD: [440, 554, 659, 880],
          COVERT: [330, 440, 554],
          CLASSIFIED: [294, 370, 440],
        };
        const notes = freqs[rarity] || [261, 329];
        notes.forEach((freq, i) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.frequency.value = freq;
          osc.type = 'sine';
          const t = ac.currentTime + i * 0.12;
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(0.18, t + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
          osc.start(t);
          osc.stop(t + 0.4);
        });
      } catch {
        // silence
      }
    },
    [getCtx],
  );

  const playSound = useCallback(
    (name) => {
      if (name === 'tick') {
        syntheticTick();
        return;
      }

      // Попробовать mp3, fallback на синтетический
      const path = SOUNDS[name];
      if (!path) {
        syntheticWin('CONSUMER');
        return;
      }

      try {
        if (!audioCache.current[name]) {
          audioCache.current[name] = new Audio(path);
          audioCache.current[name].volume = 0.6;
        }
        const audio = audioCache.current[name];
        audio.currentTime = 0;
        audio.play().catch(() => syntheticWin('CONSUMER'));
      } catch {
        syntheticWin('CONSUMER');
      }
    },
    [syntheticTick, syntheticWin],
  );

  const playWin = useCallback(
    (rarity) => {
      const r = rarity?.toUpperCase();
      if (r === 'GOLD' || r === 'COVERT') {
        playSound('win-high');
        syntheticWin(r);
      } else if (r === 'CLASSIFIED' || r === 'RESTRICTED') {
        playSound('win-mid');
        syntheticWin(r);
      } else {
        playSound('win-low');
      }
    },
    [playSound, syntheticWin],
  );

  return { playSound, playWin };
}
