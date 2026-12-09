/**
 * Web Audio API synthesizer for subtle Hearthstone-inspired card & badminton sounds,
 * plus Web Speech API (zh-TW) 2x voice announcer for court callouts.
 */
class TavernSound {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.playClick();
    return this.enabled;
  }

  playHover() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playPickup() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playDrop() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.13);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.02);
    chime.frequency.exponentialRampToValueAtTime(659.25, now + 0.12);
    chimeGain.gain.setValueAtTime(0.06, now + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now + 0.02);
    chime.stop(now + 0.15);
  }

  playReturn() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playMatchStart() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  playMatchFinish() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * Two-tone badminton gym PA ding-dong chime before voice callout.
   */
  playChime() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const tones = [
      { freq: 659.25, start: 0, dur: 0.28 },   // E5
      { freq: 523.25, start: 0.22, dur: 0.42 }, // C5
    ];
    tones.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + start;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  playClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.04);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

/**
 * Court Voice Announcer (語音播報器)
 * Speaks each court assignment TWICE in zh-TW with a short pause in between,
 * while driving a visual broadcast banner callback.
 */
class TavernAnnouncer {
  constructor(soundEngine) {
    this.sound = soundEngine;
    this.enabled = true;
    this.queue = [];
    this.isSpeaking = false;
    this.selectedVoice = null;
    this.statusListener = null;
    this._timerId = null;
    this._fallbackTimerId = null;
    this._runToken = 0;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._pickVoice();
      window.speechSynthesis.addEventListener('voiceschanged', () => this._pickVoice());
    }
  }

  _pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;
    // Prefer Traditional Chinese (Taiwan) voices first
    this.selectedVoice =
      voices.find((v) => /zh[-_]TW/i.test(v.lang) && /Microsoft|Google|Hsiao|Yating|Meijia/i.test(v.name)) ||
      voices.find((v) => /zh[-_]TW/i.test(v.lang)) ||
      voices.find((v) => /zh[-_]HK/i.test(v.lang)) ||
      voices.find((v) => /^zh/i.test(v.lang)) ||
      null;
  }

  onStatusChange(fn) {
    this.statusListener = fn;
  }

  _emitStatus(payload) {
    if (typeof this.statusListener === 'function') {
      this.statusListener(payload);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopAll();
    } else {
      this.sound.playClick();
    }
    return this.enabled;
  }

  /**
   * Queue an announcement for a court to be played TWICE.
   * Replaces any pending (not yet playing) queued item for the same courtId.
   */
  announceCourt(courtId, courtName, playerNames, { force = false, modeLabel = '' } = {}) {
    if (!playerNames || !playerNames.length) return;
    if (!this.enabled && !force) return;

    const cleanNames = playerNames.join('、');
    const targetLabel = modeLabel ? `${courtName} ${modeLabel}` : courtName;
    const text = `請 ${cleanNames}，前往 ${targetLabel} 上場`;

    // Deduplicate pending items for the same court so rapid edits don't spam stale lineups
    this.queue = this.queue.filter((item) => item.courtId !== courtId);
    this.queue.push({
      courtId,
      courtName,
      playerNames: [...playerNames],
      text,
      repeats: 2,
    });

    if (!this.isSpeaking) {
      this._processNext();
    }
  }

  stopAll() {
    this._runToken += 1;
    this.queue = [];
    this.isSpeaking = false;
    clearTimeout(this._timerId);
    clearTimeout(this._fallbackTimerId);
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    this._emitStatus({ active: false });
  }

  _processNext() {
    if (!this.queue.length) {
      this.isSpeaking = false;
      this._emitStatus({ active: false });
      return;
    }

    this.isSpeaking = true;
    const item = this.queue.shift();
    const token = ++this._runToken;

    this.sound.playChime();
    // Wait briefly for PA chime before first spoken pass
    this._timerId = setTimeout(() => {
      if (token !== this._runToken) return;
      this._speakPass(item, 1, token);
    }, 360);
  }

  _speakPass(item, passNum, token) {
    if (token !== this._runToken) return;

    const spokenText = passNum === 1 ? item.text : `重複一次，${item.text}`;
    this._emitStatus({
      active: true,
      courtName: item.courtName,
      text: item.text,
      passNum,
      totalPasses: item.repeats,
    });

    const proceed = () => {
      clearTimeout(this._fallbackTimerId);
      if (token !== this._runToken) return;

      if (passNum < item.repeats) {
        this._timerId = setTimeout(() => {
          this._speakPass(item, passNum + 1, token);
        }, 780);
      } else {
        this._timerId = setTimeout(() => {
          this._processNext();
        }, 550);
      }
    };

    const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    if (!hasSpeech) {
      // Visual-only fallback if browser has no SpeechSynthesis
      this._fallbackTimerId = setTimeout(proceed, 2600);
      return;
    }

    try {
      if (!this.selectedVoice) this._pickVoice();
      const utter = new SpeechSynthesisUtterance(spokenText);
      utter.lang = 'zh-TW';
      if (this.selectedVoice) utter.voice = this.selectedVoice;
      utter.rate = 0.96;
      utter.pitch = 1.02;
      utter.volume = 1.0;

      let finished = false;
      const doneOnce = () => {
        if (finished) return;
        finished = true;
        proceed();
      };

      utter.onend = doneOnce;
      utter.onerror = doneOnce;

      // Safety fallback in case a browser swallows onend
      const estMs = Math.max(3500, spokenText.length * 360 + 1800);
      this._fallbackTimerId = setTimeout(doneOnce, estMs);

      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utter);
    } catch (_) {
      this._fallbackTimerId = setTimeout(proceed, 2400);
    }
  }
}

window.TavernSound = new TavernSound();
window.TavernAnnouncer = new TavernAnnouncer(window.TavernSound);
