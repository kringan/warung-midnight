// Everything the ear gets, synthesised on the spot: rain as filtered noise,
// a kettle that glides up to a whistle, a cat, a horn, a bell, a radio. No
// audio files exist - the WebAudio graph is the instrument.

export function createAudio() {
  let ctx = null;
  let master = null;
  let rainSource = null;
  let muted = false;
  let radioTimer = null;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  // Looping filtered noise is indistinguishable from rain at this fidelity.
  function startRain() {
    if (!ensure() || rainSource) return;
    const seconds = 2;
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, seconds * rate, rate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.86 + white * 0.14; // brownish, soft
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    src.connect(filter).connect(gain).connect(master);
    src.start();
    rainSource = src;
  }

  function blip(freq, seconds, type, gainValue, slideTo) {
    if (!ensure() || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain).connect(master);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  function kettleWhistle() {
    blip(1750, 1.6, 'sine', 0.05, 2100);
    blip(880, 1.2, 'triangle', 0.03, 990);
  }

  function meow() {
    blip(520, 0.32, 'sawtooth', 0.04, 380);
  }

  function purr() {
    blip(90, 0.6, 'triangle', 0.06, 70);
  }

  function horn() {
    blip(138, 2.4, 'sawtooth', 0.10);
    blip(92, 2.4, 'sawtooth', 0.08);
  }

  function bell() {
    blip(660, 2.2, 'sine', 0.08);
    blip(1320, 1.4, 'sine', 0.03);
  }

  function click() {
    blip(1200, 0.05, 'square', 0.02);
  }

  // The radio: a slow pentatonic noodle over vinyl crackle.
  function setRadio(on) {
    if (!ensure()) return;
    if (on && !radioTimer) {
      const notes = [220, 262, 294, 330, 392, 440];
      let step = 0;
      radioTimer = setInterval(() => {
        if (muted) return;
        const f = notes[Math.floor(Math.random() * notes.length)];
        blip(f, 0.5, 'triangle', 0.025);
        if (step % 4 === 0) blip(f / 2, 0.9, 'sine', 0.015);
        step++;
      }, 640);
    } else if (!on && radioTimer) {
      clearInterval(radioTimer);
      radioTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { ensure, startRain, kettleWhistle, meow, purr, horn, bell, click, setRadio, toggleMute };
}
