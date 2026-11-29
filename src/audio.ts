export type Effect = 'step' | 'ride' | 'panel' | 'travel' | 'sow' | 'harvest' | 'sale' | 'discovery' | 'build' | 'ready';
type Sound = Effect | 'day' | 'night';

const urls = import.meta.glob<string>('../assets/game/audio/audio-*.ogg', { eager: true, import: 'default', query: '?url' });
const PREFERENCE_KEY = 'wu-village.muted';

export function createAudio() {
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let day: GainNode | undefined;
  let night: GainNode | undefined;
  let nightShare = 1;
  let muted = false;
  let ambienceStarted = false;
  const buffers = new Map<Sound, Promise<AudioBuffer>>();

  try { muted = localStorage.getItem(PREFERENCE_KEY) === '1'; } catch { /* Sound settings still work for this page. */ }

  function load(sound: Sound, audio: AudioContext): Promise<AudioBuffer> {
    let buffer = buffers.get(sound);
    if (!buffer) {
      buffer = fetch(urls[`../assets/game/audio/audio-${sound}.ogg`]).then((response) => {
        if (!response.ok) throw new Error(`Audio unavailable: ${sound}`);
        return response.arrayBuffer();
      }).then((bytes) => audio.decodeAudioData(bytes)).catch((error: unknown) => {
        buffers.delete(sound);
        throw error;
      });
      buffers.set(sound, buffer);
    }
    return buffer;
  }

  function updateGain(): void {
    if (!context || !master) return;
    master.gain.setTargetAtTime(muted || document.hidden ? 0 : .72, context.currentTime, .045);
  }

  function ambience(fraction: number): void {
    nightShare = fraction;
    if (!context || !day || !night) return;
    day.gain.setTargetAtTime((1 - fraction) * 2.65, context.currentTime, .55);
    night.gain.setTargetAtTime(fraction * 3.25, context.currentTime, .55);
  }

  async function startAmbience(audio: AudioContext): Promise<void> {
    if (ambienceStarted || !master) return;
    ambienceStarted = true;
    const output = master;
    try {
      const [daySound, nightSound] = await Promise.all([load('day', audio), load('night', audio)]);
      const start = audio.currentTime + .012;
      const loop = (buffer: AudioBuffer): GainNode => {
        const source = audio.createBufferSource();
        const gain = audio.createGain();
        gain.gain.value = 0;
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain).connect(output);
        source.start(start);
        return gain;
      };
      day = loop(daySound);
      night = loop(nightSound);
      ambience(nightShare);
    } catch {
      ambienceStarted = false;
    }
  }

  function unlock(): void {
    if (muted || typeof AudioContext === 'undefined') return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      updateGain();
    }
    const audio = context;
    if (audio.state === 'running') void startAmbience(audio);
    else void audio.resume().then(() => startAmbience(audio)).catch(() => {});
  }

  function play(sound: Effect, volume = .7, speed = 1): void {
    const audio = context;
    const output = master;
    if (!audio || !output || muted || document.hidden) return;
    void load(sound, audio).then((buffer) => {
      if (audio.state !== 'running' || muted || document.hidden) return;
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      source.playbackRate.value = speed;
      gain.gain.value = volume * 2.5;
      source.connect(gain).connect(output);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start();
    }).catch(() => {});
  }

  function ringBell(kind: 'single' | 'muffled' | 'answer'): void {
    const audio = context;
    const output = master;
    if (!audio || !output || muted || document.hidden || audio.state !== 'running') return;
    const muffled = kind === 'muffled';
    const frequency = muffled ? 460 : 920;
    const tail = muffled ? .14 : .30;
    const start = audio.currentTime + .012;
    for (const delay of kind === 'answer' ? [0, .19] : [0]) {
      const at = start + delay;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = muffled ? 'sine' : 'triangle';
      tone.frequency.setValueAtTime(frequency, at);
      tone.frequency.exponentialRampToValueAtTime(frequency * .94, at + tail);
      gain.gain.setValueAtTime(.001, at);
      gain.gain.linearRampToValueAtTime(muffled ? .055 : .10, at + .012);
      gain.gain.exponentialRampToValueAtTime(.001, at + tail);
      tone.connect(gain).connect(output);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
      tone.start(at);
      tone.stop(at + tail);
    }
  }

  function snapPastry(soft: boolean): void {
    const audio = context;
    const output = master;
    if (!audio || !output || muted || document.hidden || audio.state !== 'running') return;
    const length = Math.round(audio.sampleRate * .11);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const time = i / audio.sampleRate;
      const decay = Math.exp(-time * 88) + (time > .024 ? .34 * Math.exp(-(time - .024) * 130) : 0);
      const noise = Math.sin(i * 33.613) * Math.cos(i * i * .13);
      samples[i] = noise * decay * (soft ? .075 : .20) * Math.min(1, i / 20);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.onended = () => source.disconnect();
    source.start();
  }

  function toggle(): void {
    muted = !muted;
    try { localStorage.setItem(PREFERENCE_KEY, muted ? '1' : '0'); } catch { /* Sound settings still work for this page. */ }
    updateGain();
    unlock();
  }

  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('visibilitychange', updateGain);

  return { play, ringBell, snapPastry, toggle, ambience, get enabled() { return !muted; } };
}
