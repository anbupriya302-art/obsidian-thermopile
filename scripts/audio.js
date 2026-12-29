window.OT = window.OT || {};

OT.Audio = (function () {
  let ctx = null;
  let muted = false;
  let sfxVolume = 1.0;
  let musicVolume = 0.5;
  let musicStarted = false;
  let musicGain = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function updateMusicGain() {
    if (!musicGain || !ctx) return;
    const target = muted ? 0 : musicVolume * 0.1;
    musicGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
  }

  function startMusic() {
    ensureContext();
    if (!ctx || musicStarted) {
      updateMusicGain();
      return;
    }
    musicStarted = true;

    musicGain = ctx.createGain();
    musicGain.gain.value = muted ? 0 : musicVolume * 0.1;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;

    // Warm volcanic drone chord (low D1 + A1)
    const osc1 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc1.frequency.value = 36.71;

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 55.0;

    // Subtle LFO modulating filter for ambient breathing
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 60;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(musicGain);
    musicGain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    lfo.start();
  }

  function playTone(freq, duration, type, volume, endFreq, delay) {
    if (muted || sfxVolume <= 0) return;
    ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    const finalVol = (volume || 0.12) * sfxVolume;
    gain.gain.setValueAtTime(finalVol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  return {
    startMusic,
    setMuted(value) {
      muted = !!value;
      updateMusicGain();
    },
    isMuted() {
      return muted;
    },
    setVolume(value) {
      sfxVolume = Math.max(0, Math.min(1, value));
    },
    getVolume() {
      return sfxVolume;
    },
    setMusicVolume(value) {
      musicVolume = Math.max(0, Math.min(1, value));
      updateMusicGain();
    },
    getMusicVolume() {
      return musicVolume;
    },
    hover() {
      playTone(460, 0.03, "sine", 0.04, 520);
    },
    click() {
      startMusic();
      playTone(620, 0.06, "triangle", 0.1, 420);
    },
    walk() {
      playTone(110, 0.045, "triangle", 0.04, 75);
    },
    jump() {
      playTone(240, 0.14, "triangle", 0.12, 480);
    },
    collect() {
      playTone(520, 0.12, "sine", 0.14, 880);
    },
    thermopile() {
      playTone(180, 0.35, "sawtooth", 0.1, 360);
    },
    tokenPickup() {
      playTone(580, 0.1, "triangle", 0.12, 920);
    },
    tokenDrop() {
      playTone(260, 0.08, "triangle", 0.1, 140);
    },
    wind() {
      playTone(140, 0.6, "sine", 0.06, 95);
    },
    doorOpen() {
      playTone(130, 0.4, "square", 0.08, 220);
    },
    hurt() {
      playTone(180, 0.22, "sawtooth", 0.15, 70);
    },
    portal() {
      playTone(360, 0.3, "sine", 0.15, 720);
    },
    victory() {
      playTone(392, 0.15, "triangle", 0.14, 392, 0);
      playTone(493.88, 0.15, "triangle", 0.14, 493.88, 0.14);
      playTone(587.33, 0.25, "triangle", 0.16, 587.33, 0.28);
      playTone(783.99, 0.4, "sine", 0.16, 783.99, 0.45);
    },
    gameOver() {
      playTone(260, 0.2, "sawtooth", 0.12, 220, 0);
      playTone(200, 0.25, "sawtooth", 0.12, 160, 0.2);
      playTone(140, 0.4, "sawtooth", 0.12, 90, 0.42);
    }
  };
})();
