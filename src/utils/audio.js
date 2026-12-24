import { ASSETS } from '../data/weddingData';

// ============================================================================
// 1. PROCEDURAL FESTIVE SFX ENGINE (Web Audio API - Zero External Files)
// ============================================================================
class WeddingAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.1, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(320, 'triangle', 0.14, 0.12);
    this.playTone(540, 'sine', 0.12, 0.08, 0.04);
  }

  playLane() {
    this.playTone(420, 'sine', 0.08, 0.08);
  }

  playCollect() {
    this.playTone(587.33, 'sine', 0.1, 0.1);
    this.playTone(880, 'triangle', 0.16, 0.1, 0.06);
  }

  playHit() {
    this.playTone(150, 'sawtooth', 0.25, 0.14);
    this.playTone(100, 'square', 0.25, 0.1, 0.05);
  }

  playDhol() {
    this.playTone(115, 'sine', 0.2, 0.22);
    this.playTone(75, 'triangle', 0.24, 0.18, 0.02);
  }

  playTaali() {
    this.playTone(720, 'triangle', 0.08, 0.12);
    this.playTone(1040, 'sine', 0.07, 0.08, 0.02);
  }

  playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.playTone(f, 'triangle', 0.22, 0.12, i * 0.09)
    );
  }

  playCycleBell() {
    // Classic vintage brass bicycle bell "Tring-Tring!"
    [0, 0.16].forEach((d) => {
      this.playTone(1760, 'sine', 0.24, 0.09, d);
      this.playTone(3520, 'triangle', 0.14, 0.05, d);
      this.playTone(2637, 'sine', 0.18, 0.04, d + 0.02);
    });
  }

  playEnvelopeWhoosh() {
    this.playTone(280, 'sine', 0.26, 0.06, 0);
    this.playTone(460, 'triangle', 0.28, 0.07, 0.08);
    this.playTone(698, 'sine', 0.22, 0.05, 0.16);
  }
}

export const sfx = new WeddingAudioEngine();

// ============================================================================
// 2. AMBIENT ROYAL WEDDING MUSIC CONTROLLER (Real Audio Tracks + Crossfade)
// ============================================================================
const TRACKS = {
  sacred: ASSETS.audioSacred,
  garba: ASSETS.audioGarba,
  procession: ASSETS.audioProcession,
  shehnai: ASSETS.audioShehnai,
};

class WeddingMusicController {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.current = null;
    this.started = false;
    this.mood = 'sacred';
    this.muted = false;
    this.ducked = false;
    this.quietUntil = 0;
    this.token = 0;
    this.decoded = new Map();
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const playing = this.isPlaying();
    this.listeners.forEach((fn) => fn(playing));
  }

  isPlaying() {
    return !this.muted && this.started && !!this.ctx && this.ctx.state === 'running';
  }

  ensure() {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.ctx.destination);
    this.ctx.onstatechange = () => this.emit();
    return this.ctx;
  }

  load(url) {
    if (!this.decoded.has(url)) {
      const promise = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`audio ${r.status}`);
          return r.arrayBuffer();
        })
        .then(
          (buf) =>
            new Promise((resolve, reject) => {
              this.ctx.decodeAudioData(buf, resolve, reject);
            })
        )
        .catch(() => {
          this.decoded.delete(url);
          return null;
        });
      this.decoded.set(url, promise);
    }
    return this.decoded.get(url);
  }

  async play(name, force = false) {
    this.mood = name;
    const url = TRACKS[name];
    if (!this.ctx || !url || this.muted) return;
    if (this.current && this.current.url === url && !force) return;
    if (!force && this.ctx.currentTime < this.quietUntil) return;

    const my = ++this.token;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    const buf = await this.load(url);
    if (!buf || my !== this.token || this.muted) return;
    if (this.current && this.current.url === url) return;

    const t = this.ctx.currentTime;
    const g = this.ctx.createGain();
    const s = this.ctx.createBufferSource();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(this.ducked ? 0.08 : 0.5, t + 2.2);
    s.buffer = buf;
    s.loop = true;
    s.connect(g);
    g.connect(this.master);
    s.start(t);

    const old = this.current;
    this.current = { url, g, s };
    if (old) {
      old.g.gain.cancelScheduledValues(t);
      old.g.gain.setValueAtTime(old.g.gain.value, t);
      old.g.gain.linearRampToValueAtTime(0, t + 2.0);
      old.s.stop(t + 2.1);
    }
    this.emit();
  }

  startWithDoorSound() {
    if (this.muted || !this.ensure()) return;
    if (this.started) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => this.play(this.mood, true)).catch(() => {});
      }
      return;
    }
    this.started = true;
    this.ctx
      .resume()
      .then(() => {
        this.master.gain.value = 1;
        this.quietUntil = this.ctx.currentTime + 1.5;
        this.load(TRACKS[this.mood]);
        this.load(ASSETS.audioDoor).then((buf) => {
          let dur = 0;
          if (buf && !this.muted && this.ctx) {
            const s = this.ctx.createBufferSource();
            const g = this.ctx.createGain();
            const t0 = this.ctx.currentTime;
            dur = buf.duration;
            g.gain.setValueAtTime(0, t0);
            g.gain.linearRampToValueAtTime(0.9, t0 + 1.0);
            g.gain.setValueAtTime(0.9, Math.max(t0 + 1.0, t0 + dur - 2.4));
            g.gain.linearRampToValueAtTime(0, t0 + dur);
            s.buffer = buf;
            s.connect(g);
            g.connect(this.master);
            s.start(t0);
            this.quietUntil = t0 + dur - 2.5;
          }
          setTimeout(() => {
            this.quietUntil = 0;
            if (!this.muted) this.play(this.mood, true);
          }, Math.max(1200, (dur - 2.5) * 1000));
        });
      })
      .catch(() => {
        this.started = false;
        this.emit();
      });
    this.emit();
  }

  setMood(name) {
    this.mood = name;
    if (this.isPlaying()) this.play(name);
  }

  setDucked(duck) {
    this.ducked = duck;
    if (this.current && this.ctx && !this.muted) {
      this.current.g.gain.setTargetAtTime(duck ? 0.04 : 0.5, this.ctx.currentTime, 0.25);
    }
  }

  setMuted(mute) {
    this.muted = mute;
    sfx.muted = mute;
    if (!mute) {
      if (!this.ensure()) return;
      this.started = true;
      this.quietUntil = 0;
      this.ctx
        .resume()
        .then(() => {
          this.master.gain.setTargetAtTime(1, this.ctx.currentTime, 0.12);
          this.play(this.mood, true);
          this.emit();
        })
        .catch(() => {});
    } else if (this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
      setTimeout(() => {
        if (this.muted && this.ctx) this.ctx.suspend().catch(() => {});
      }, 380);
    }
    this.emit();
  }

  handleVisibility(hidden) {
    if (!this.ctx) return;
    if (hidden) {
      this.ctx.suspend().catch(() => {});
    } else if (!this.muted && this.started) {
      this.ctx.resume().catch(() => {});
    }
  }
}

export const music = new WeddingMusicController();
