const playTone = (steps) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  let startAt = context.currentTime;

  steps.forEach(({ frequency, duration, gain = 0.16 }) => {
    const oscillator = context.createOscillator();
    const volume = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, startAt);
    volume.gain.exponentialRampToValueAtTime(gain, startAt + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(volume);
    volume.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.03);

    startAt += duration + 0.06;
  });

  setTimeout(() => context.close(), Math.ceil((startAt - context.currentTime + 0.2) * 1000));
};

export const playAdminNotificationSound = () => {
  playTone([
    { frequency: 880, duration: 0.12, gain: 0.2 },
    { frequency: 1175, duration: 0.14, gain: 0.2 },
    { frequency: 1568, duration: 0.18, gain: 0.18 },
  ]);
};

export const playUserNotificationSound = () => {
  playTone([
    { frequency: 523, duration: 0.16, gain: 0.14 },
    { frequency: 659, duration: 0.22, gain: 0.13 },
  ]);
};
