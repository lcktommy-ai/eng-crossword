// Web Audio API procedural BGM & SFX engine for Eng Crossword.
// Pure browser-side helper guarded cleanly against SSR or unavailable AudioContext.

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

// Cheerful C-major pentatonic melody (MIDI-like frequencies in Hz)
const MELODY_NOTES: ReadonlyArray<number | null> = [
  523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
  880.0, 783.99, 659.25, 587.33, // A5 G5 E5 D5
  523.25, 587.33, 659.25, 783.99, // C5 D5 E5 G5
  1046.5, 783.99, 659.25, null, // C6 G5 E5 (rest)
];

const PAD_CHORDS: ReadonlyArray<ReadonlyArray<number>> = [
  [261.63, 329.63, 392.0], // C major
  [220.0, 261.63, 329.63], // A minor
  [174.61, 220.0, 261.63], // F major
  [196.0, 246.94, 293.66], // G major
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private step = 0;
  private muted = false;
  private bgmActive = false;

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      const bgm = ctx.createGain();
      const sfx = ctx.createGain();

      master.gain.value = this.muted ? 0 : 0.85;
      bgm.gain.value = 0.22;
      sfx.gain.value = 0.9;

      bgm.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.bgmGain = bgm;
      this.sfxGain = sfx;
      return ctx;
    } catch {
      return null;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        nextMuted ? 0 : 0.85,
        this.ctx.currentTime,
        0.04,
      );
    }
    if (nextMuted) {
      this.stopBgmTimer();
    } else if (this.bgmActive) {
      this.unlockAndStartBgm();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlockAndStartBgm(): void {
    this.bgmActive = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!this.muted) {
      this.startBgm();
    }
  }

  public startBgm(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || this.bgmTimer !== null) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    // 132 BPM eighth-ish cheerful groove (~320ms per beat step)
    const stepMs = 320;
    this.scheduleBgmStep();
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      this.scheduleBgmStep();
    }, stepMs);
  }

  private stopBgmTimer(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public stopBgm(): void {
    this.bgmActive = false;
    this.stopBgmTimer();
  }

  private scheduleBgmStep(): void {
    const ctx = this.ctx;
    const out = this.bgmGain;
    if (!ctx || !out) return;

    const now = ctx.currentTime;
    const idx = this.step % MELODY_NOTES.length;
    const freq = MELODY_NOTES[idx];

    // Play plucked marimba/kalimba melody note
    if (freq) {
      this.playTone(out, freq, 'triangle', now, 0.28, 0.22);
      // Soft sparkling overtone
      this.playTone(out, freq * 2, 'sine', now, 0.14, 0.05);
    }

    // Play soft warm pad chord every 4 steps
    if (idx % 4 === 0) {
      const chordIdx = Math.floor(idx / 4) % PAD_CHORDS.length;
      const chord = PAD_CHORDS[chordIdx];
      for (const note of chord) {
        this.playTone(out, note, 'sine', now, 1.25, 0.07);
      }
    }

    this.step += 1;
  }

  private playTone(
    destination: AudioNode,
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number,
    endFreq?: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFreq),
        startTime + duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private createNoiseBuffer(durationSec: number): AudioBuffer | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playApplause(startOffset = 0.08, clapCount = 14, spreadSec = 1.05): void {
    const ctx = this.ctx;
    const out = this.sfxGain;
    if (!ctx || !out) return;

    const baseTime = ctx.currentTime + startOffset;
    const clapBuffer = this.createNoiseBuffer(0.11);
    if (!clapBuffer) return;

    for (let i = 0; i < clapCount; i++) {
      // Natural slightly clustered crowd applause timing
      const t = baseTime + (i / clapCount) * spreadSec + Math.random() * 0.06;
      const src = ctx.createBufferSource();
      src.buffer = clapBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050 + Math.random() * 1150, t);
      filter.Q.setValueAtTime(1.1 + Math.random() * 0.9, t);

      const gain = ctx.createGain();
      // Gentle envelope swell then fade
      const progress = i / clapCount;
      const env = Math.sin(progress * Math.PI) * 0.65 + 0.35;
      const peak = (0.09 + Math.random() * 0.07) * env;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075 + Math.random() * 0.03);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(t);
      src.stop(t + 0.12);
    }
  }

  public playCorrect(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    this.playTone(out, 659.25, 'triangle', now, 0.16, 0.25); // E5
    this.playTone(out, 783.99, 'triangle', now + 0.07, 0.22, 0.28); // G5
  }

  public playWrong(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    this.playTone(out, 195, 'triangle', now, 0.18, 0.24, 125);
    this.playTone(out, 155, 'sine', now + 0.06, 0.18, 0.16, 105);
  }

  public playWordComplete(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    // Sparkling upbeat arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(out, n, 'triangle', now + idx * 0.07, 0.32, 0.26);
      this.playTone(out, n * 2, 'sine', now + idx * 0.07, 0.2, 0.07);
    });
    // Exciting synthesized clapping applause
    this.playApplause(0.12, 16, 1.05);
  }

  public playLevelWin(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    // Joyous fanfare melody + chord
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((n, idx) => {
      this.playTone(out, n, 'triangle', now + idx * 0.085, 0.5, 0.28);
    });
    // Sustained celebratory major chord
    [523.25, 659.25, 783.99, 1046.5].forEach((n) => {
      this.playTone(out, n, 'sine', now + 0.42, 0.9, 0.14);
    });
    // Fuller applause burst
    this.playApplause(0.2, 24, 1.45);
  }
}

export const soundEngine = new SoundEngine();
