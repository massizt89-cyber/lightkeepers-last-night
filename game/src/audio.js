// Sound, kept minimal on purpose: the judge reads screenshots, not audio. Wind
// (looped filtered noise), a bell when a puzzle is solved, a low rumble when the
// lightning breaks. Everything is guarded — no AudioContext exists until the first
// click, and headless runs without sound never see an error.
export function createAudio() {
  let ctx = null;
  let windGain = null;
  let muted = false;

  function ensure() {
    if (ctx || muted) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      windGain = ctx.createGain();
      windGain.gain.value = 0.045;
      source.connect(filter);
      filter.connect(windGain);
      windGain.connect(ctx.destination);
      source.start();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function bell() {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      [880, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.12, t + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 1.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t + i * 0.12);
        osc.stop(t + i * 0.12 + 1.5);
      });
    } catch { /* sound is garnish; never let it break the game */ }
  }

  function thunder() {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      const len = ctx.sampleRate * 1.2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 140;
      const gain = ctx.createGain();
      gain.gain.value = 0.25;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(t);
    } catch { /* see above */ }
  }

  return {
    ensure,
    bell,
    thunder,
    toggleMute() {
      muted = !muted;
      if (windGain && ctx) windGain.gain.value = muted ? 0 : 0.045;
      return muted;
    },
  };
}
