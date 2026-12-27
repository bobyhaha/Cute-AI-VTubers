;(() => {
  'use strict';
  const LIMIT = 90000, FPS = 30;
  const Recorder = window.MediaRecorder;
  let current = null, clip = null, player = null, message = '';
  let supported = false;
  try {
    supported = !!Recorder && typeof document.createElement('canvas').captureStream === 'function'
      && typeof window.URL?.createObjectURL === 'function';
  } catch {}
  let state = supported ? 'idle' : 'unsupported';

  function pause() {
    const v = player;
    if (!v) return;
    player = null;
    v.onended = v.onerror = v.onpause = null;
    v.pause();
    v.removeAttribute('src');
    v.load();
  }
  function releaseClip() {
    pause();
    if (clip?.url) URL.revokeObjectURL(clip.url);
    clip = null;
  }
  function cancelFrames(s) {
    clearTimeout(s.timer);
    cancelAnimationFrame(s.raf);
    s.mic?.removeEventListener('ended',s.ended);
  }
  function dispose(s) {
    if (current === s) current = null;
    cancelFrames(s);
    clearTimeout(s.flush);
    const rec = s.rec;
    if (rec) {
      rec.ondataavailable = rec.onerror = rec.onstop = null;
      try { if (rec.state !== 'inactive') rec.stop(); } catch {}
    }
    // The caller owns the optional mic. No new audio device or cloned track is created.
    if (s.mic) {
      try { s.stream?.removeTrack(s.mic); } catch {}
    }
    for (const track of s.stream?.getVideoTracks() || []) {
      try { track.stop(); } catch {}
    }
    s.parts.length = 0;
    s.canvas.width = s.canvas.height = 1;
  }
  function discard() {
    if (current) dispose(current);
    releaseClip();
    message = '';
    state = supported ? 'idle' : 'unsupported';
  }
  function fail(s, msg, unsupported = false) {
    if (current !== s) return false;
    dispose(s);
    message = msg;
    if (unsupported) supported = false;
    state = clip ? 'ready' : supported ? 'error' : 'unsupported';
    return false;
  }
  const elapsed = s => Math.min(LIMIT,Math.max(0,performance.now() - s.start));
  function seconds() {
    return current ? (current.ms ?? elapsed(current))/1000 : (clip?.ms || 0)/1000;
  }
  function finish(s) {
    if (current !== s) return;
    if (!s.parts.length) return fail(s,'No video frames. Record a longer take.');
    const mime = [s.rec.mimeType, s.parts[0].type, s.mime]
      .find(t => /^video\/(webm|mp4)\b/i.test(t || ''))?.split(';')[0].trim().toLowerCase();
    if (!mime) return fail(s,'This video format is unavailable.',true);
    try {
      const blob = new Blob(s.parts,{type:mime});
      const url = URL.createObjectURL(blob);
      const ms = s.ms ?? elapsed(s);
      dispose(s);
      releaseClip();
      clip = {ms,url,blob,ext:mime === 'video/mp4' ? 'mp4' : 'webm'};
      state = 'ready';
    } catch { fail(s,'Could not prepare the recording.'); }
  }
  function stop() {
    const s = current;
    if (!s || state !== 'recording') return false;
    state = 'finishing';
    s.ms = elapsed(s);
    cancelFrames(s);
    s.flush = setTimeout(() => fail(s,'The recorder did not finish.'),10000);
    try {
      if (s.rec.state !== 'inactive') s.rec.stop();
    } catch { return fail(s,'Could not finish recording.'); }
    return true;
  }
  function start({draw,audio=null,width=1280,height=720} = {}) {
    if (!supported || current || document.hidden) return false;
    message = '';
    pause();
    const canvas = document.createElement('canvas');
    const s = current = {canvas,start:performance.now(),parts:[],ended:()=>{if(current === s)stop()}};
    try {
      if (typeof draw !== 'function' || ![width,height].every(v => Number.isInteger(v) && v >= 2 && v <= 4096 && !(v % 2))) {
        return fail(s,'Choose even capture dimensions.');
      }
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return fail(s,'Canvas recording is unavailable.',true);
      function render() {
        ctx.save();
        try {
          ctx.clearRect(0,0,width,height);
          draw(ctx,width,height);
        } finally { ctx.restore(); }
      }
      // Prime the canvas before opening the capture stream, then paint a fresh first frame.
      render();
      s.stream = canvas.captureStream(FPS);
      if (!s.stream.getVideoTracks().length) return fail(s,'Canvas recording is unavailable.',true);
      if (audio) {
        s.mic = audio.getAudioTracks().find(t => t.readyState === 'live' && t.enabled !== false);
        if (!s.mic) return fail(s,'The microphone is no longer active.');
        s.stream.addTrack(s.mic);
        s.mic.addEventListener('ended',s.ended);
      }
      const suffix = s.mic ? ',opus' : '';
      const types = ['video/webm;codecs=vp8'+suffix,'video/webm;codecs=vp9'+suffix,'video/webm',
        'video/mp4;codecs=avc1.42E01F'+(s.mic?',mp4a.40.2':''),'video/mp4'];
      let advertised = 0;
      for (const mimeType of types) {
        try {
          if (Recorder.isTypeSupported && !Recorder.isTypeSupported(mimeType)) continue;
          advertised++;
          const options = {mimeType,videoBitsPerSecond:5500000};
          if (s.mic) options.audioBitsPerSecond = 128000;
          const rec = new Recorder(s.stream,options);
          s.mime = mimeType;
          s.rec = rec;
          rec.ondataavailable = e => {
            if (current === s && rec === s.rec && e.data?.size) s.parts.push(e.data);
          };
          rec.onerror = () => {
            if (current === s && rec === s.rec) fail(s,'Recording stopped unexpectedly.');
          };
          rec.onstop = () => { if (current === s && rec === s.rec) finish(s); };
          rec.start(1000);
          break;
        } catch {
          if (s.rec) s.rec.ondataavailable = s.rec.onerror = s.rec.onstop = null;
          s.rec = null;
        }
      }
      if (!s.rec) return fail(s,'No usable video encoder. Try another browser.',!advertised);
      s.start = performance.now();
      state = 'recording';
      s.timer = setTimeout(s.ended,LIMIT);
      render();
      releaseClip();
      let next = 1000/FPS;
      function frame() {
        if (current !== s || state !== 'recording') return;
        const now = elapsed(s);
        if (document.hidden || now >= LIMIT || s.mic?.readyState === 'ended') { stop(); return; }
        if (now >= next - 1) {
          try { render(); } catch { fail(s,'Could not draw a video frame.'); return; }
          next = Math.max(next+1000/FPS,now+1000/FPS*.5);
        }
        if (current === s && state === 'recording') s.raf = requestAnimationFrame(frame);
      }
      s.raf = requestAnimationFrame(frame);
      return true;
    } catch (e) {
      return fail(s,'Could not start recording.',e?.name === 'NotSupportedError');
    }
  }
  function replay() {
    if (state !== 'ready' || !clip || document.hidden) return false;
    pause(); message = '';
    // Some live WebM encoders omit the seek index. Reload from the blob for every replay.
    const v = player = document.createElement('video');
    const failed = () => {
      if (v !== player) return;
      message = 'Preview unavailable. The clip can still be downloaded.';
      pause();
    };
    v.onended = v.onpause = () => { if (v === player) pause(); };
    v.onerror = failed;
    v.playsInline = true;
    v.src = clip.url;
    try { v.play()?.catch(failed); return true; } catch { failed(); return false; }
  }
  function download() {
    if (state !== 'ready' || !clip) return false;
    // Keep the download URL valid if the user immediately closes the preview.
    try {
      const link = document.createElement('a'), url = URL.createObjectURL(clip.blob);
      setTimeout(() => URL.revokeObjectURL(url),30000);
      link.href = url;
      link.download = 'Mio-Alpha-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.'+clip.ext;
      document.body.appendChild(link);
      try { link.click(); } finally { link.remove(); }
      return true;
    } catch { message = 'This browser blocked the download.'; return false; }
  }
  function suspend() { pause(); stop(); }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('pagehide',suspend);
  window.Take = {
    start,stop,status:()=>state,seconds,download,discard,replay,pause,
    playing:()=>!!player,video:()=>player && player.readyState>=2 && player.videoWidth ? player : null,
    error:()=>message
  };
})();
