import { STORAGE_KEYS } from '../constants';
import { readString, writeString } from './storage';

/** Two low falling notes, so a wrong answer needs no sound file. */
const playWrong = () => {
  const audio = new AudioContext();
  [220, 165].forEach((frequency, i) => {
    const start = audio.currentTime + i * 0.16;
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.type = 'triangle';
    note.frequency.value = frequency;
    volume.gain.setValueAtTime(0.12, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
    note.connect(volume).connect(audio.destination);
    note.start(start);
    note.stop(start + 0.3);
  });
  window.setTimeout(() => audio.close(), 1000);
};

const playRight = () => {
  const sound = new Audio('/sounds/success.mp3');
  sound.volume = 0.5;
  sound.play()?.catch(() => {});
};

// Kept here too, so the switch works when storage is blocked
let isOff = readString(STORAGE_KEYS.SOUND_OFF) === 'true';

export const isSoundOn = (): boolean => !isOff;

export const setSoundOn = (isOn: boolean): void => {
  isOff = !isOn;
  writeString(STORAGE_KEYS.SOUND_OFF, String(isOff));
};

/** Plays the sound for an answer. Silent when the browser won't allow it. */
export const playAnswerSound = (isRight: boolean): void => {
  if (isOff) return;
  try {
    if (isRight) playRight();
    else playWrong();
  } catch {
    // The result is also shown and announced, so a missing sound is harmless
  }
};
