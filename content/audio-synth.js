(function () {
  'use strict';

  class ChromeKittyAudio {
    constructor() {
      this.enabled = false;
      this.context = null;
      this.masterGain = null;
      this.ensureContext();
    }

    ensureContext() {
      if (this.context) {
        return this.context;
      }
      const Ctor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!Ctor) {
        return null;
      }
      const ctx = new Ctor();
      const gain = ctx.createGain();
      gain.gain.value = 0.5;
      gain.connect(ctx.destination);
      this.context = ctx;
      this.masterGain = gain;
      return ctx;
    }

    setEnabled(enabled) {
      this.enabled = enabled === true;
    }

    playTone({ frequency, endFrequency, durationMs, type = 'sine', peakGain = 0.2, attackMs = 8, releaseMs = 60, filterFrequency = 0 }) {
      if (!this.enabled) {
        return;
      }
      const ctx = this.context || this.ensureContext();
      if (!ctx) {
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(1, frequency), now);
      if (endFrequency && endFrequency !== frequency) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + Math.max(0.01, durationMs / 1000));
      }
      const gainNode = ctx.createGain();
      const durationSec = Math.max(0.05, durationMs / 1000);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(peakGain, now + Math.max(0.005, attackMs / 1000));
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + Math.max(0, releaseMs / 1000));
      if (filterFrequency > 0) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = filterFrequency;
        osc.connect(filter);
        filter.connect(gainNode);
      } else {
        osc.connect(gainNode);
      }
      gainNode.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
      osc.onended = () => {
        try { osc.disconnect(); gainNode.disconnect(); } catch (_) { /* noop */ }
      };
    }

    playPurr() {
      if (!this.enabled) {
        return;
      }
      const ctx = this.context || this.ensureContext();
      if (!ctx) {
        return;
      }
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      filter.connect(gain);
      gain.connect(this.masterGain);
      for (const detune of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 58;
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    }

    playChime() {
      this.playTone({ frequency: 880, endFrequency: 1320, durationMs: 520, type: 'triangle', peakGain: 0.16, attackMs: 10, releaseMs: 140, filterFrequency: 3000 });
    }

    playCrunch() {
      if (!this.enabled) {
        return;
      }
      const ctx = this.context || this.ensureContext();
      if (!ctx) {
        return;
      }
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
    }

    playMeow() {
      this.playTone({ frequency: 620, endFrequency: 420, durationMs: 280, type: 'sawtooth', peakGain: 0.1, attackMs: 40, releaseMs: 90, filterFrequency: 900 });
    }
  }

  globalThis.ChromeKittyAudio = new ChromeKittyAudio();
})();
