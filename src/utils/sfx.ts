import { createUISFX, CueName, UISFXPlayer } from 'uisfx';

const USED_CUES: readonly CueName[] = [
  'check',
  'uncheck',
  'streak',
  'snap',
  'success',
  'start',
  'pause',
  'play',
  'complete',
  'delete',
];

let player: UISFXPlayer | null = null;
let preloaded = false;

function getPlayer(): UISFXPlayer | null {
  if (typeof window === 'undefined') return null;
  if (!player) {
    player = createUISFX({
      pack: 'soft',
      volume: 0.8,
      preferences: { key: 'squareone:sound' },
    });
  }
  return player;
}

export function unlockAndPreloadSFX(): void {
  const p = getPlayer();
  if (!p) return;
  void p.unlock().then((unlocked) => {
    if (unlocked && !preloaded) {
      preloaded = true;
      void p.preload(USED_CUES);
    }
  });
}

function playCue(
  cue: CueName,
  options?: { volume?: number; cooldownMs?: number }
): void {
  const p = getPlayer();
  if (!p || !p.isEnabled()) return;
  unlockAndPreloadSFX();
  p.play(cue, options);
}

export const sfx = {
  check: () => playCue('check'),
  uncheck: () => playCue('uncheck'),
  streak: () => playCue('streak'),
  dialTick: () => playCue('snap', { volume: 0.45, cooldownMs: 45 }),
  confirmPlan: () => playCue('success'),
  createHabit: () => playCue('success'),
  deleteHabit: () => playCue('delete'),
  timerStart: () => playCue('start'),
  timerPause: () => playCue('pause'),
  timerResume: () => playCue('play'),
  timerComplete: () => playCue('complete'),
};

export function isSoundEnabled(): boolean {
  const p = getPlayer();
  return p ? p.isEnabled() : true;
}

export function setSoundEnabled(enabled: boolean): void {
  const p = getPlayer();
  if (!p) return;
  p.setEnabled(enabled);
  if (enabled) {
    unlockAndPreloadSFX();
    p.play('check');
  }
}
