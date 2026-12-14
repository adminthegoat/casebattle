import { useStore } from "./store";
let context: AudioContext | undefined;
const notes = {
  click: [480],
  step: [620, 840],
  roll: [330, 440, 660],
  win: [523, 659, 784, 1047],
  lose: [310, 206],
  tick: [910],
};
export function sound(kind: keyof typeof notes) {
  if (!useStore.getState().sound || typeof AudioContext === "undefined") return;
  try {
    const ctx = (context ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const short = kind === "tick" || kind === "click";
    notes[kind].forEach((frequency, i) => {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime + i * 0.075,
        end = t + (short ? 0.06 : 0.26);
      tone.frequency.value = frequency;
      tone.type = "sine";
      gain.gain.setValueAtTime(0.00001, t);
      gain.gain.exponentialRampToValueAtTime(short ? 0.019 : 0.042, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.00001, end);
      tone.connect(gain).connect(ctx.destination);
      tone.start(t);
      tone.stop(end + 0.01);
    });
  } catch {
    /* Web Audio is optional in embedded browsers. */
  }
}
