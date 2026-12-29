(function () {
  'use strict';

  const VOICE_PROFILES = {
    white: {
      meowStart: 680,
      meowPeak: 930,
      meowEnd: 560,
      meowDuration: 0.34,
      formant1Start: 1050,
      formant1Peak: 1750,
      formant1End: 920,
      formant2: 2650,
      purrFreq: 108,
      purrLfo: 25,
      chirpStart: 640,
      chirpEnd: 1120,
      yawnStart: 620,
      yawnEnd: 340,
      hissFreq: 4200,
      hissMs: 260,
      hopStart: 420,
      hopEnd: 780
    },
    black: {
      meowStart: 440,
      meowPeak: 575,
      meowEnd: 365,
      meowDuration: 0.38,
      formant1Start: 780,
      formant1Peak: 1280,
      formant1End: 680,
      formant2: 2150,
      purrFreq: 90,
      purrLfo: 23,
      chirpStart: 460,
      chirpEnd: 790,
      yawnStart: 490,
      yawnEnd: 270,
      hissFreq: 3500,
      hissMs: 360,
      hopStart: 360,
      hopEnd: 660
    },
    orange: {
      meowStart: 560,
      meowPeak: 740,
      meowEnd: 460,
      meowDuration: 0.34,
      formant1Start: 920,
      formant1Peak: 1500,
      formant1End: 780,
      formant2: 2400,
      purrFreq: 98,
      purrLfo: 24,
      chirpStart: 540,
      chirpEnd: 920,
      yawnStart: 550,
      yawnEnd: 310,
      hissFreq: 3800,
      hissMs: 300,
      hopStart: 390,
      hopEnd: 720
    }
  };

  function getProfile(character) {
    return VOICE_PROFILES[character] || VOICE_PROFILES.white;
  }

  class ChromeKittyAudio {
    constructor() {
      this.enabled = false;
      this.volume = 0.5;
      this.context = null;
      this.masterGain = null;
      this.noiseBuffer = null;
      this.lastPlayed = Object.create(null);
      this.activeVoices = 0;
      this.maxVoices = 2;
    }

    ensureContext() {
      if (this.context) {
        if (this.context.state === 'suspended' && typeof this.context.resume === 'function') {
          this.context.resume().catch(() => { /* ignore autoplay guard */ });
        }
        return this.context;
      }
      const Ctor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!Ctor) {
        return null;
      }
      const ctx = new Ctor();
      const gain = ctx.createGain();
      gain.gain.value = this.volume;
      gain.connect(ctx.destination);
      this.context = ctx;
      this.masterGain = gain;
      return ctx;
    }

    getNoiseBuffer(ctx) {
      if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
        return this.noiseBuffer;
      }
      const length = Math.floor(ctx.sampleRate * 0.6);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    }

    setEnabled(enabled) {
      this.enabled = enabled === true;
    }

    setVolume(percent) {
      const clamped = Math.max(0, Math.min(100, Number(percent)));
      this.volume = Number.isFinite(clamped) ? clamped / 100 : 0.5;
      if (this.masterGain && this.context) {
        this.masterGain.gain.setValueAtTime(this.volume, this.context.currentTime);
      }
    }

    canPlay(eventId, cooldownMs = 180) {
      if (!this.enabled || this.volume <= 0.001) {
        return false;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        return false;
      }
      if (this.activeVoices >= this.maxVoices) {
        return false;
      }
      const nowMs = Date.now();
      const prev = this.lastPlayed[eventId] || 0;
      if (nowMs - prev < cooldownMs) {
        return false;
      }
      this.lastPlayed[eventId] = nowMs;
      return true;
    }

    reserveVoice(durationSec) {
      this.activeVoices += 1;
      const ms = Math.max(120, Math.ceil(durationSec * 1000) + 40);
      setTimeout(() => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
      }, ms);
    }

    play(event, character = 'white') {
      switch (event) {
        case 'meow': this.playMeow(character, 'greeting'); break;
        case 'meow_request': this.playMeow(character, 'request'); break;
        case 'meow_curious': this.playMeow(character, 'curious'); break;
        case 'meow_complaint': this.playMeow(character, 'complaint'); break;
        case 'purr': this.playPurr(character); break;
        case 'chirp': this.playChirp(character); break;
        case 'bell': this.playBell(); break;
        case 'crunch': this.playCrunch(); break;
        case 'lap': this.playLap(); break;
        case 'yawn': this.playYawn(character); break;
        case 'hop': this.playHop(character); break;
        case 'hiss': this.playHiss(character); break;
        case 'scratch': this.playScratch(); break;
        case 'chime': this.playChime(); break;
        case 'sleep_sigh': this.playSleepSigh(character); break;
        default: break;
      }
    }

    playTone({ frequency, endFrequency, durationMs, type = 'sine', peakGain = 0.2, attackMs = 8, releaseMs = 60, filterFrequency = 0 }) {
      if (!this.enabled) {
        return;
      }
      const ctx = this.ensureContext();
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
      osc.stop(now + durationSec + Math.max(0.05, releaseMs / 1000 + 0.02));
      osc.onended = () => {
        try { osc.disconnect(); gainNode.disconnect(); } catch (_) { /* noop */ }
      };
    }

    // 1. Research-based formant-shaped meow contours with natural ±4% pitch variation
    // Variants: 'greeting' (short friendly rise-fall), 'request' (drawn-out food/play ask),
    //           'curious' (rising question), 'complaint' (lower falling statement)
    playMeow(character = 'white', variant = 'greeting') {
      const cooldown = variant === 'curious' ? 4000 : 280;
      if (!this.canPlay('meow', cooldown)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const jitter = 0.96 + Math.random() * 0.08;

      let startF = p.meowStart;
      let peakF = p.meowPeak;
      let endF = p.meowEnd;
      let dur = p.meowDuration;
      let f1Start = p.formant1Start;
      let f1Peak = p.formant1Peak;
      let f1End = p.formant1End;
      let gainPeak = 0.19;

      if (variant === 'greeting') {
        dur = 0.21;
        startF = p.meowStart * 1.02;
        peakF = p.meowPeak * 1.06;
        endF = p.meowPeak * 0.88;
        gainPeak = 0.17;
      } else if (variant === 'request') {
        dur = 0.42;
        startF = p.meowStart * 0.98;
        peakF = p.meowPeak * 1.08;
        endF = p.meowEnd * 1.04;
        gainPeak = 0.20;
      } else if (variant === 'curious') {
        dur = 0.26;
        startF = p.meowStart * 0.92;
        peakF = p.meowPeak * 0.98;
        endF = p.meowPeak * 1.06; // rising question contour
        f1End = p.formant1Peak * 0.95;
        gainPeak = 0.14;
      } else if (variant === 'complaint') {
        dur = 0.30;
        startF = p.meowStart * 0.90;
        peakF = p.meowStart * 0.94;
        endF = p.meowEnd * 0.78; // falling lower contour
        f1Peak = p.formant1Start * 1.05;
        gainPeak = 0.16;
      }

      startF *= jitter;
      peakF *= jitter;
      endF *= jitter;
      this.reserveVoice(dur + 0.12);

      // Dual oscillators (rich saw + soft triangle)
      const oscMain = ctx.createOscillator();
      oscMain.type = 'sawtooth';
      oscMain.frequency.setValueAtTime(startF, now);
      oscMain.frequency.exponentialRampToValueAtTime(peakF, now + dur * 0.36);
      oscMain.frequency.exponentialRampToValueAtTime(endF, now + dur);

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.setValueAtTime(startF * 1.006, now);
      oscSub.frequency.exponentialRampToValueAtTime(peakF * 1.004, now + dur * 0.36);
      oscSub.frequency.exponentialRampToValueAtTime(endF * 0.996, now + dur);

      // Subtle natural vibrato
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      vib.frequency.value = 6.2;
      vibGain.gain.value = 6;
      vib.connect(vibGain);
      vibGain.connect(oscMain.frequency);
      vibGain.connect(oscSub.frequency);

      // Shifting formant bandpass filters ("ee" -> "aa" -> "oo")
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.value = 3.2;
      f1.frequency.setValueAtTime(f1Start, now);
      f1.frequency.exponentialRampToValueAtTime(f1Peak, now + dur * 0.38);
      f1.frequency.exponentialRampToValueAtTime(f1End, now + dur);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.value = 2.6;
      f2.frequency.value = p.formant2;

      const f2Gain = ctx.createGain();
      f2Gain.gain.value = 0.22;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.04);
      env.gain.setValueAtTime(gainPeak * 0.82, now + dur * 0.56);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.07);

      const softLP = ctx.createBiquadFilter();
      softLP.type = 'lowpass';
      softLP.frequency.value = 3000;

      oscMain.connect(f1);
      oscSub.connect(f1);
      oscMain.connect(f2);
      f1.connect(softLP);
      f2.connect(f2Gain);
      f2Gain.connect(softLP);
      softLP.connect(env);
      env.connect(this.masterGain);

      oscMain.start(now);
      oscSub.start(now);
      vib.start(now);
      oscMain.stop(now + dur + 0.09);
      oscSub.stop(now + dur + 0.09);
      vib.stop(now + dur + 0.09);
    }

    // 2. Light, cozy kitten purr (soft high-passed triangle flutter + airy breath, no heavy bass)
    playPurr(character = 'white') {
      if (!this.canPlay('purr', 650)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const dur = 0.62;
      this.reserveVoice(dur + 0.08);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.085, now + 0.14);
      env.gain.linearRampToValueAtTime(0.055, now + 0.34);
      env.gain.linearRampToValueAtTime(0.075, now + 0.46);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const amGain = ctx.createGain();
      amGain.gain.value = 0.6;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = p.purrLfo;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.35;
      lfo.connect(lfoDepth);
      lfoDepth.connect(amGain.gain);

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 95;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      lp.Q.value = 0.8;

      hp.connect(lp);
      lp.connect(amGain);
      amGain.connect(env);
      env.connect(this.masterGain);

      [-4, 4].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = p.purrFreq;
        osc.detune.value = detune;
        osc.connect(hp);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });

      // Soft airy purr texture so it feels warm & cute instead of a synth hum
      const breath = ctx.createBufferSource();
      breath.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 1.6;
      const breathGain = ctx.createGain();
      breathGain.gain.value = 0.16;
      breath.connect(bp);
      bp.connect(breathGain);
      breathGain.connect(amGain);
      breath.start(now, 0, dur + 0.02);

      lfo.start(now);
      lfo.stop(now + dur + 0.04);
    }

    // 3. Playful upward "mrrp!" chirp/trill
    playChirp(character = 'white') {
      if (!this.canPlay('chirp', 320)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const dur = 0.17;
      this.reserveVoice(dur + 0.08);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(p.chirpStart, now);
      osc.frequency.exponentialRampToValueAtTime(p.chirpEnd, now + dur);

      const trill = ctx.createOscillator();
      const trillDepth = ctx.createGain();
      trill.frequency.value = 28;
      trillDepth.gain.value = 34;
      trill.connect(trillDepth);
      trillDepth.connect(osc.frequency);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1350;
      filter.Q.value = 1.8;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.22, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.05);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      trill.start(now);
      osc.stop(now + dur + 0.07);
      trill.stop(now + dur + 0.07);
    }

    // 4. Tiny metallic collar-bell dual-harmonic jingle
    playBell() {
      if (!this.canPlay('bell', 260)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.reserveVoice(0.26);

      const hits = [0, 0.075];
      hits.forEach((offset, idx) => {
        const gainAmt = idx === 0 ? 0.07 : 0.045;
        [2480, 3720].forEach((freq, hIdx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq + (idx * 65), now + offset);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, now + offset);
          env.gain.linearRampToValueAtTime(hIdx === 0 ? gainAmt : gainAmt * 0.5, now + offset + 0.004);
          env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);

          osc.connect(env);
          env.connect(this.masterGain);
          osc.start(now + offset);
          osc.stop(now + offset + 0.16);
        });
      });
    }

    // 5. Multi-bite crispy kibble crunch
    playCrunch() {
      if (!this.canPlay('crunch', 380)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const buf = this.getNoiseBuffer(ctx);
      this.reserveVoice(0.45);

      const bites = [0, 0.11, 0.24, 0.34];
      bites.forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1550 + (idx % 2) * 420;
        filter.Q.value = 1.6;

        const env = ctx.createGain();
        const peak = idx === 3 ? 0.12 : 0.17;
        env.gain.setValueAtTime(peak, now + offset);
        env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.065);

        src.connect(filter);
        filter.connect(env);
        env.connect(this.masterGain);
        src.start(now + offset, Math.random() * 0.3, 0.075);
      });
    }

    // 6. Soft rhythmic milk-lapping sips
    playLap() {
      if (!this.canPlay('lap', 450)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.reserveVoice(0.48);

      [0, 0.16, 0.32].forEach((offset) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now + offset);
        osc.frequency.exponentialRampToValueAtTime(690, now + offset + 0.055);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now + offset);
        env.gain.linearRampToValueAtTime(0.09, now + offset + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.075);

        osc.connect(env);
        env.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.085);
      });
    }

    // 7. Gentle airy feline yawn sigh
    playYawn(character = 'white') {
      if (!this.canPlay('yawn', 900)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const dur = 0.52;
      this.reserveVoice(dur + 0.08);

      const tone = ctx.createOscillator();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(p.yawnStart, now);
      tone.frequency.exponentialRampToValueAtTime(p.yawnEnd, now + dur);

      const toneEnv = ctx.createGain();
      toneEnv.gain.setValueAtTime(0.0001, now);
      toneEnv.gain.linearRampToValueAtTime(0.08, now + 0.14);
      toneEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      tone.connect(toneEnv);
      toneEnv.connect(this.masterGain);
      tone.start(now);
      tone.stop(now + dur + 0.04);

      const breath = ctx.createBufferSource();
      breath.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, now);
      bp.frequency.exponentialRampToValueAtTime(900, now + dur);
      bp.Q.value = 1.9;

      const bEnv = ctx.createGain();
      bEnv.gain.setValueAtTime(0.0001, now);
      bEnv.gain.linearRampToValueAtTime(0.055, now + 0.16);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      breath.connect(bp);
      bp.connect(bEnv);
      bEnv.connect(this.masterGain);
      breath.start(now, 0, dur + 0.02);
    }

    // 8. Quick upward "fwoop" + light collar bell jingle
    playHop(character = 'white') {
      if (!this.canPlay('hop', 280)) return;
      const p = getProfile(character);
      this.playTone({
        frequency: p.hopStart,
        endFrequency: p.hopEnd,
        durationMs: 120,
        type: 'sine',
        peakGain: 0.08,
        attackMs: 10,
        releaseMs: 45,
        filterFrequency: 1800
      });
      this.reserveVoice(0.2);
    }

    // 9. Cute fierce filtered hiss burst
    playHiss(character = 'black') {
      if (!this.canPlay('hiss', 550)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const dur = p.hissMs / 1000;
      this.reserveVoice(dur + 0.08);

      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(p.hissFreq, now);
      bp.frequency.exponentialRampToValueAtTime(p.hissFreq * 0.72, now + dur);
      bp.Q.value = 1.4;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.18, now + 0.028);
      env.gain.setValueAtTime(0.14, now + dur * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(hp);
      hp.connect(bp);
      bp.connect(env);
      env.connect(this.masterGain);
      src.start(now, 0, dur + 0.02);
    }

    // 10. Soft rhythmic brush/rustle scratch
    playScratch() {
      if (!this.canPlay('scratch', 500)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const buf = this.getNoiseBuffer(ctx);
      this.reserveVoice(0.38);

      [0, 0.14, 0.27].forEach((offset) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2100;
        bp.Q.value = 2.4;

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now + offset);
        env.gain.linearRampToValueAtTime(0.075, now + offset + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.08);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.masterGain);
        src.start(now + offset, Math.random() * 0.25, 0.09);
      });
    }

    // 11. Warm 2-note chime (C6 -> E6)
    playChime() {
      if (!this.canPlay('chime', 250)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.reserveVoice(0.45);
      [
        { freq: 1046.5, offset: 0, gain: 0.10 },
        { freq: 1318.5, offset: 0.085, gain: 0.12 }
      ].forEach((n) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, now + n.offset);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now + n.offset);
        env.gain.linearRampToValueAtTime(n.gain, now + n.offset + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, now + n.offset + 0.32);

        osc.connect(env);
        env.connect(this.masterGain);
        osc.start(now + n.offset);
        osc.stop(now + n.offset + 0.34);
      });
    }

    // 12. Faint warm exhale sigh when settling to sleep
    playSleepSigh(character = 'white') {
      if (!this.canPlay('sleep_sigh', 1800)) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const p = getProfile(character);
      const now = ctx.currentTime;
      const dur = 0.42;
      this.reserveVoice(dur + 0.06);

      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(character === 'black' ? 680 : 880, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.045, now + 0.1);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(lp);
      lp.connect(env);
      env.connect(this.masterGain);
      src.start(now, 0, dur + 0.02);

      // tiny soft purr tail
      this.playTone({
        frequency: p.purrFreq * 2,
        endFrequency: p.purrFreq * 1.6,
        durationMs: 260,
        type: 'sine',
        peakGain: 0.025,
        attackMs: 40,
        releaseMs: 120,
        filterFrequency: 240
      });
    }
  }

  globalThis.ChromeKittyAudio = new ChromeKittyAudio();
})();
