window.OT = window.OT || {};

OT.Audio = (function () {
  let ctx = null;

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

  function playTone(freq, duration, type, volume, endFreq) {
    ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  return {
    jump() {
      playTone(240, 0.14, "triangle", 0.12, 480);
    },
    collect() {
      playTone(520, 0.12, "sine", 0.14, 880);
    },
    hurt() {
      playTone(180, 0.22, "sawtooth", 0.15, 70);
    },
    portal() {
      playTone(360, 0.3, "sine", 0.15, 720);
    }
  };
})();
