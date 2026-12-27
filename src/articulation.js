;(() => {
  'use strict';
  // This filter reads the existing mic AnalyserNode. It does not own an audio
  // graph. At 44–48 kHz, use fftSize 1024 and smoothingTimeConstant 0.24.
  const clamp = x => Math.max(0, Math.min(1, x));
  const step = (lo, hi, x) => {
    const f = clamp((x - lo) / (hi - lo));
    return f * f * (3 - 2 * f);
  };
  const neutral = () => ({round: 0, accent: 0, sizzle: 0});

  function create(node, sampleRate) {
    if (typeof node?.getFloatFrequencyData !== 'function' ||
        !Number.isFinite(sampleRate) || sampleRate < 8000 ||
        !(node.fftSize >= 256 && node.fftSize <= 32768)) return {read: neutral};

    const hz = sampleRate / node.fftSize;
    // Broad spectral regions for vowel body, back/front resonance and frication.
    // Compare peak clusters rather than single pitches, a proxy for lip shape.
    const edges = [185, 730, 1490, 3230, 8200].map(f => Math.ceil(Math.min(sampleRate/2, f)/hz));
    if (edges[1] - edges[0] < 2) return {read: neutral};
    const spectrum = new Float32Array(node.fftSize / 2);
    const room = new Float32Array(edges[4]);
    const power = new Float32Array(edges[4]);
    const peaks = new Float32Array(4), means = new Float32Array(4);
    const radius = Math.round(66/hz);
    let round = 0, accent = 0, sizzle = 0, baseline = 0, held = 0, speaking = false;

    function read(dt, level) {
      dt = Number.isFinite(dt) ? Math.max(0, Math.min(.1, dt)) : 1/60;
      level = Number.isFinite(level) ? clamp(level) : 0;
      const blend = tau => -Math.expm1(-dt / tau);
      // Schmitt gate avoids starting and stopping on individual noisy frames.
      speaking = level > (speaking ? .032 : .082);
      let target = 0, hiss = 0, stress = 0;
      let valid = true;
      try { node.getFloatFrequencyData(spectrum); }
      catch { valid = false; }
      if (valid) {
        // Per-bin residuals reject stable fans and hum. Track quiet periods
        // rapidly, long voiced sounds very slowly, and falling noise immediately.
        const rise = blend(speaking ? 4.2 : .12), fall = blend(.036);
        let rawVoice = 0, rawHiss = 0, flatness = 0, dbSum = 0, energySum = 0, band = 0;
        for (let i = edges[0]; i < power.length; i++) {
          const db = spectrum[i];
          const a = db > -110 && Number.isFinite(db) ? 10 ** (Math.min(db, 0) / 20) : 0;
          if (i < edges[3]) {
            rawVoice += a*a;
            // Compare geometric and arithmetic power within each region.
            // Broad fan or wind noise can be loud but lacks vowel structure.
            dbSum += a ? Math.min(db, 0) : -110;
            energySum += Math.max(a*a, 1e-11);
            if (i+1 === edges[band+1]) {
              const n = i+1 - edges[band];
              flatness += n * 10 ** (dbSum / (10*n)) / energySum / 3;
              band++;
              dbSum = energySum = 0;
            }
          } else rawHiss += a*a;
          room[i] += (a - room[i]) * (a < room[i] ? fall : rise);
          power[i] = Math.max(0, a - 1.25 * room[i]) ** 2;
        }
        for (let b = 0; b < 4; b++) {
          let sum = 0, peak = 0, rolling = 0;
          const start = edges[b], stop = edges[b + 1];
          for (let i = start; i < stop; i++) {
            sum += power[i];
            rolling += power[i];
            if (i > start + 2*radius) rolling -= power[i - 2*radius - 1];
            peak = Math.max(peak, rolling);
          }
          means[b] = sum / Math.max(1, stop - start);
          peaks[b] = peak / (2*radius + 1);
        }
        const body = peaks[0], back = peaks[1], front = peaks[2];
        const vowel = body + back + front, brightness = means[3];
        const eps = 1e-11;
        if (speaking && vowel + brightness > eps) {
          const gate = step(.032, .205, level);
          const voiceMean = (means[0] + means[1] + means[2])/3;
          // Broad, high-frequency energy surviving the noise floor indicates
          // a short teeth consonant. A lone high pitch should not trigger it.
          const broad = step(.082, .24, brightness / (peaks[3] + eps));
          const contrast = rawHiss * (edges[3] - edges[0]) / ((rawVoice + eps) * (edges[4] - edges[3]));
          hiss = gate * broad * step(1.2, 2.8, contrast) * step(1.5, 7, brightness / (voiceMean + eps));
          const tonal = step(1.55, 3.8, Math.max(body, back, front) / (voiceMean + eps));
          const bodySupport = step(.02, .16, body / (vowel + eps));
          const resonance = step(.008, .08, (back + front) / (vowel + eps));
          const structure = 1 - step(.25, .55, flatness);
          const confidence = gate * tonal * bodySupport * resonance * structure * (1 - hiss);
          // Gently compensate spectral roll-off. Front /i,e/ gives a wider
          // mouth, back /o,u/ rounds it, and open vowels keep a softer shape.
          const balance = (back - 1.8*front) / (back + 1.8*front + .018*body + eps);
          const open = step(.48, .91, back / (vowel + eps));
          target = confidence * balance * (1 - .48 * open);
          stress = step(.055, .51, level - baseline) * Math.max(confidence, .36 * hiss);
        }
      }
      // Onsets drive a brief brow/head accent. A sustained note settles even
      // when the mouth stays open. Consonants interrupt vowel shaping quickly.
      baseline += (level - baseline) * blend(level > baseline ? .109 : .065);
      if (Math.abs(target - held) > .08 || Math.abs(target) < .055) held = target;
      round += (held - round) * blend(speaking ? .042 : .068);
      accent += (stress - accent) * blend(stress > accent ? .018 : .091);
      sizzle += (hiss - sizzle) * blend(hiss > sizzle ? .014 : .065);
      return {
        round: Math.abs(round) < .002 ? 0 : round,
        accent: accent < .002 ? 0 : accent,
        sizzle: sizzle < .002 ? 0 : sizzle
      };
    }
    return {read};
  }
  window.Articulation = {create};
})();
