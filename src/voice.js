;(() => {
  'use strict';
  let active = null, state = 'off';

  function stopTracks(stream) {
    for (const track of stream?.getTracks() || []) {
      try { track.stop(); } catch {}
    }
  }
  function release(session, result) {
    if (session !== active) return;
    active = null;
    state = result;
    const {ctx, source, meter, stream, track, ended, closed} = session;
    track?.removeEventListener('ended', ended);
    stream?.removeEventListener('inactive', ended);
    ctx?.removeEventListener('statechange', closed);
    try { source?.disconnect(); } catch {}
    try { meter?.disconnect(); } catch {}
    stopTracks(stream);
    try { ctx?.close().catch(() => {}); } catch {}
  }
  function stop() {
    if (active) release(active, 'off');
    state = 'off';
  }
  function failure(e) {
    if (['NotAllowedError','PermissionDeniedError','SecurityError'].includes(e?.name)) return 'denied';
    if (['NotFoundError','DevicesNotFoundError','OverconstrainedError'].includes(e?.name)) return 'missing';
    return e?.name === 'NotSupportedError' ? 'unavailable' : 'error';
  }
  async function open(s, Audio, devices) {
    try {
      // The audio context starts within the original button gesture.
      const ctx = s.ctx = new Audio();
      s.closed = () => { if (ctx.state === 'closed') release(s, 'error'); };
      ctx.addEventListener('statechange', s.closed);
      const ready = ctx.state === 'running' ? true : ctx.resume().then(() => true, () => false);
      const stream = await devices.getUserMedia({
        audio: {channelCount: 1, noiseSuppression: true, echoCancellation: true},
        video: false
      });
      // A permission prompt may resolve after Stop or a later Start.
      if (s !== active) { stopTracks(stream); return false; }
      s.stream = stream;
      s.track = stream.getAudioTracks()[0];
      s.ended = () => release(s, 'missing');
      if (!s.track || s.track.readyState === 'ended' || stream.active === false) {
        s.ended(); return false;
      }
      s.track.addEventListener('ended', s.ended);
      stream.addEventListener('inactive', s.ended);
      if (!(await ready) || ctx.state !== 'running') { release(s, 'error'); return false; }
      if (s !== active) return false;
      s.source = ctx.createMediaStreamSource(stream);
      s.meter = ctx.createAnalyser();
      s.meter.fftSize = 1024;
      s.meter.smoothingTimeConstant = .24;
      s.art = window.Articulation?.create(s.meter,ctx.sampleRate);
      s.samples = new Float32Array(s.meter.fftSize);
      s.source.connect(s.meter); // The graph ends here. No output, recorder or transmission.
      state = 'on';
      return true;
    } catch (e) { release(s, failure(e)); return false; }
  }
  async function start() {
    if (active) return active.pending;
    const Audio = window.AudioContext || window.webkitAudioContext;
    const devices = window.navigator?.mediaDevices;
    if (!Audio || !devices?.getUserMedia || window.isSecureContext === false) {
      state = 'unavailable'; return false;
    }
    state = 'starting';
    const s = active = {floor: .00045, envelope: 0};
    s.pending = open(s, Audio, devices);
    return s.pending;
  }
  function level(dt, sensitivity) {
    const s = active;
    if (state !== 'on' || !s) return 0;
    if (s.track.readyState === 'ended' || !s.stream.active) { s.ended(); return 0; }
    if (s.track.muted || s.ctx.state !== 'running') return s.envelope = 0;
    dt = Number.isFinite(dt) ? Math.min(.1, Math.max(0, dt)) : 1/60;
    const gain = 5 ** (Number.isFinite(sensitivity) ? Math.min(1, Math.max(-1, 2*sensitivity - 1)) : 0);
    const buf = s.samples;
    try { s.meter.getFloatTimeDomainData(buf); }
    catch { release(s, 'error'); return 0; }
    // AC RMS rejects DC bias. Track the quiet room quickly, follow louder changes slowly.
    let sum = 0, power = 0;
    for (const v of buf) { sum += v; power += v*v; }
    const rms = Math.sqrt(Math.max(0, power/buf.length - (sum/buf.length)**2)) || 0;
    const tau = rms < s.floor ? .072 : rms < .003 || rms < 2*s.floor ? .62 : 5;
    s.floor += (Math.min(.006, rms)-s.floor) * (1-Math.exp(-dt/tau));
    const above = Math.max(0, rms - Math.max(.00085 / gain, 1.6*s.floor));
    const target = 1-Math.exp(-((above*56*gain)**.78));
    const response = target > s.envelope ? .026 : .093;
    s.envelope += (target-s.envelope) * (1-Math.exp(-dt/response));
    return s.envelope < .001 ? 0 : s.envelope;
  }
  window.addEventListener('pagehide', stop);
  window.Voice = {start, stop, status: () => state, level, shape:(dt,level)=>active?.art?.read(dt,level) || {round:0,accent:0,sizzle:0}, stream: () => state === 'on' ? active?.stream : null};
})();
