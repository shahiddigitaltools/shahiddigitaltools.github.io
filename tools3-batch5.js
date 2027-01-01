// Shahid Digital Tools — Batch 5: video maker tools (TOOLS3).
// All run in the browser with native video + canvas.captureStream + MediaRecorder.
// No file is uploaded. Recording-based tools work in real time (see notes in each tool).
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {

  var GIF_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js';
  var GIF_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js';
  var VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm,video/x-matroska,.mp4,.mov,.webm,.m4v,.mkv';
  var RT_NOTE = 'Real-time recording: making the video takes about as long as the clip itself ' +
    '(a 1-minute clip takes about 1 minute). Keep this tab open and visible until it finishes — ' +
    'switching tabs can pause the picture.';
  var FORMAT_NOTE = 'Output format: MP4 if your browser can record MP4, otherwise WebM. ' +
    'WebM plays in Chrome, Edge and VLC; some phones and editors prefer MP4, so use Chrome/Edge ' +
    'on a computer if you need MP4. Your file is never uploaded.';

  /* ---------------- shared helpers ---------------- */

  function note(H, text) {
    var p = document.createElement('p');
    p.style.cssText = 'margin:14px 0 0;line-height:1.6;color:#42526b;font-size:14px';
    p.textContent = text;
    H.app.appendChild(p);
    return p;
  }

  function statusLine(H) {
    var p = document.createElement('p');
    p.style.cssText = 'margin:12px 0 0;font-weight:700;color:#0b1f3a';
    H.app.appendChild(p);
    return p;
  }

  function fmtTime(s) {
    s = Math.max(0, Math.round(s || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function fmtMB(bytes) {
    if (!bytes) return '0 MB';
    var mb = bytes / 1048576;
    return (mb >= 10 ? mb.toFixed(1) : mb.toFixed(2)) + ' MB';
  }

  function baseName(file, fallback) {
    var n = (file && file.name ? file.name : fallback || 'video').replace(/\.[^.]+$/, '');
    n = n.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-');
    return n || fallback || 'video';
  }

  function even(n) { return Math.max(2, Math.floor(n / 2) * 2); }

  function bitrateFor(w, h) {
    var b = Math.round(w * h * 30 * 0.12); // ~7.5 Mbps at 1080p30
    return Math.max(2500000, Math.min(16000000, b));
  }

  // MP4 first, WebM fallback. Returns null when MediaRecorder is unavailable,
  // '' when no listed type is supported (browser default will be used).
  function pickMime(hasAudio) {
    if (typeof MediaRecorder === 'undefined') return null;
    var cands = hasAudio
      ? ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', 'video/mp4',
         'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['video/mp4;codecs="avc1.42E01E"', 'video/mp4',
         'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    if (!MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) { /* try next */ }
    }
    return '';
  }

  function extFor(mime) { return mime && mime.indexOf('mp4') > -1 ? 'mp4' : 'webm'; }

  function requireRecorder(canvas) {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('Your browser cannot record video (MediaRecorder is not available). Please use the latest Chrome or Edge.');
    }
    if (canvas && !canvas.captureStream) {
      throw new Error('Your browser cannot capture video from a canvas. Please use the latest Chrome or Edge.');
    }
  }

  function makeVideoEl(H, muted) {
    var v = document.createElement('video');
    v.controls = true;
    v.playsInline = true;
    v.muted = !!muted;
    v.preload = 'metadata';
    v.style.cssText = 'display:none;width:100%;max-width:640px;margin:16px auto;border-radius:12px;border:1px solid #d7e0ee;background:#000';
    H.app.appendChild(v);
    return v;
  }

  function showBlobVideo(v, blob) {
    if (v.dataset.url) URL.revokeObjectURL(v.dataset.url);
    var url = URL.createObjectURL(blob);
    v.dataset.url = url;
    v.srcObject = null;
    v.src = url;
    v.style.display = 'block';
  }

  function reqFile(input, what) {
    var f = input.files && input.files[0];
    if (!f) throw new Error('Please choose ' + (what || 'a video file') + ' first.');
    return f;
  }

  function numField(input, label) {
    var v = parseFloat(input.value);
    if (isNaN(v)) throw new Error('Please enter a number for "' + label + '".');
    return v;
  }

  // Load a video file into a fresh (detached) video element with real metadata.
  function loadVideo(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('Please choose a video file first.'));
      var url = URL.createObjectURL(file);
      var v = document.createElement('video');
      v.playsInline = true;
      v.preload = 'auto';
      var done = false;
      var timer = setTimeout(function () {
        if (!done) { done = true; URL.revokeObjectURL(url); reject(new Error('This video took too long to open. Try a smaller MP4 or WebM file.')); }
      }, 30000);
      v.onerror = function () {
        if (done) return; done = true; clearTimeout(timer); URL.revokeObjectURL(url);
        reject(new Error('Could not open this video in your browser. MP4 and WebM work best; some MOV/MKV/AVI files cannot be played by browsers.'));
      };
      v.onloadedmetadata = function () {
        // Some WebM files report Infinity duration until seeked near the end.
        if (!isFinite(v.duration)) {
          v.ondurationchange = function () {
            if (isFinite(v.duration) && !done) { finish(); }
          };
          try { v.currentTime = 1e7; } catch (e) { finish(); }
          setTimeout(function () { if (!done) finish(); }, 3000);
        } else finish();
      };
      function finish() {
        if (done) return; done = true; clearTimeout(timer);
        if (!v.videoWidth || !v.videoHeight) {
          URL.revokeObjectURL(url);
          return reject(new Error('This file has no readable video picture. Please choose a normal MP4 or WebM video.'));
        }
        resolve({ video: v, url: url, duration: isFinite(v.duration) ? v.duration : 0, width: v.videoWidth, height: v.videoHeight });
      }
      v.src = url;
    });
  }

  function seekTo(video, t) {
    return new Promise(function (resolve) {
      var done = false;
      function fin() { if (!done) { done = true; video.removeEventListener('seeked', fin); resolve(); } }
      video.addEventListener('seeked', fin);
      try { video.currentTime = t; } catch (e) { fin(); }
      setTimeout(fin, 3000);
    });
  }

  // Show file info + preview when the user picks a video. Returns a state object.
  function watchFile(H, input, preview) {
    var state = { file: null, duration: 0, width: 0, height: 0 };
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      state.file = f || null;
      if (!f) { preview.style.display = 'none'; return; }
      if (preview.dataset.url) URL.revokeObjectURL(preview.dataset.url);
      var url = URL.createObjectURL(f);
      preview.dataset.url = url;
      preview.srcObject = null;
      preview.src = url;
      preview.style.display = 'block';
      preview.onloadedmetadata = function () {
        state.duration = isFinite(preview.duration) ? preview.duration : 0;
        state.width = preview.videoWidth; state.height = preview.videoHeight;
        H.out('Selected: ' + f.name + ' (' + fmtMB(f.size) + ')' +
          (state.duration ? ' • ' + fmtTime(state.duration) + ' long' : '') +
          (state.width ? ' • ' + state.width + '×' + state.height + ' px' : '') +
          '. Set the options and press the button.');
      };
      preview.onerror = function () {
        H.out('This video could not be previewed. MP4 and WebM work best; some MOV/MKV/AVI files cannot be played by browsers.');
      };
    });
    return state;
  }

  function newAudioCtx() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      return AC ? new AC() : null;
    } catch (e) { return null; }
  }

  // Capture a playing video element's sound into a MediaStream (not speakers).
  // Returns {stream, warn} — warn is a plain message when sound could not be captured.
  function captureVideoAudio(video, ctx) {
    if (ctx) {
      try {
        var src = ctx.createMediaElementSource(video);
        var dest = ctx.createMediaStreamDestination();
        src.connect(dest); // deliberately not connected to speakers
        return { stream: dest.stream, warn: '' };
      } catch (e) { /* fall through to captureStream */ }
    }
    try {
      var cap = video.captureStream || video.mozCaptureStream;
      if (cap) {
        var s = cap.call(video);
        var audio = s.getAudioTracks();
        if (audio.length) {
          var out = new MediaStream();
          audio.forEach(function (t) { out.addTrack(t); });
          return { stream: out, warn: '' };
        }
      }
    } catch (e) { /* no audio capture */ }
    return { stream: null, warn: 'Sound could not be captured in this browser, so the output video has no audio. Try Chrome or Edge for sound.' };
  }

  function startRecorder(stream, w, h) {
    var hasAudio = stream.getAudioTracks().length > 0;
    var mime = pickMime(hasAudio);
    if (mime === null) throw new Error('Your browser cannot record video (MediaRecorder is not available). Please use the latest Chrome or Edge.');
    var opts = { videoBitsPerSecond: bitrateFor(w, h), audioBitsPerSecond: 160000 };
    if (mime) opts.mimeType = mime;
    var rec;
    try { rec = new MediaRecorder(stream, opts); }
    catch (e) { rec = new MediaRecorder(stream); mime = rec.mimeType || mime; }
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    var stopped = new Promise(function (resolve) {
      rec.onstop = function () {
        var type = rec.mimeType || mime || 'video/webm';
        resolve({ blob: new Blob(chunks, { type: type }), mime: type, ext: extFor(type) });
      };
    });
    rec.start(250);
    return { rec: rec, mime: mime, ext: extFor(mime), stopped: stopped };
  }

  // Record a clip of a video file through a canvas.
  // opts: {file, start, end (seconds; end<=0 = to the end), rate, muted,
  //        size(vw,vh)->[w,h], draw(ctx,video,w,h), label}
  async function recordVideoClip(H, opts) {
    requireRecorder(document.createElement('canvas'));
    var ctxAudio = opts.muted ? null : newAudioCtx(); // create inside the click for autoplay rules
    if (ctxAudio && ctxAudio.resume) { try { await ctxAudio.resume(); } catch (e) { /* checked later */ } }
    var loaded = await loadVideo(opts.file);
    var video = loaded.video;
    try {
      var dur = loaded.duration;
      if (!dur) throw new Error('Could not read this video\'s length. Try an MP4 or WebM file.');
      var start = Math.max(0, opts.start || 0);
      var end = (!opts.end || opts.end <= 0) ? dur : Math.min(opts.end, dur);
      if (start >= dur) throw new Error('Start time (' + fmtTime(start) + ') is after the end of the video (' + fmtTime(dur) + '). Choose a smaller start time.');
      if (end <= start + 0.05) throw new Error('End time must be after the start time. The video is ' + fmtTime(dur) + ' long.');
      var rate = opts.rate || 1;
      var size = opts.size(loaded.width, loaded.height);
      var W = even(size[0]), Hh = even(size[1]);
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = Hh;
      var cx = canvas.getContext('2d');
      cx.fillStyle = '#000'; cx.fillRect(0, 0, W, Hh);

      await seekTo(video, start);
      opts.draw(cx, video, W, Hh);

      var warn = '';
      var stream = canvas.captureStream(30);
      if (!opts.muted) {
        var cap = captureVideoAudio(video, ctxAudio);
        if (cap.stream) cap.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
        warn = cap.warn;
        if (!cap.stream) video.muted = true; // nothing captured: keep speakers silent
      } else {
        video.muted = true;
      }

      var rec = startRecorder(stream, W, Hh);
      var outDur = (end - start) / rate;
      H.out('Recording ' + (opts.label || 'video') + '… 0:00 / ' + fmtTime(outDur) +
        ' (' + rec.ext.toUpperCase() + '). Keep this tab open and visible.');

      video.playbackRate = rate;
      try { video.preservesPitch = true; } catch (e) { /* older browser */ }
      try {
        await video.play();
      } catch (e) {
        // Autoplay with sound blocked: retry muted and say so plainly.
        video.muted = true;
        warn = 'Your browser blocked playing with sound, so the output video has no audio. Try Chrome or Edge for sound.';
        await video.play();
      }
      if (ctxAudio && ctxAudio.state !== 'running' && !warn) {
        warn = 'Sound could not be captured in this browser, so the output video has no audio. Try Chrome or Edge for sound.';
      }

      await new Promise(function (resolve) {
        var lastMsg = 0;
        var safety = setTimeout(finish, outDur * 1000 + 20000);
        var raf = 0;
        function finish() { clearTimeout(safety); cancelAnimationFrame(raf); resolve(); }
        function tick(now) {
          opts.draw(cx, video, W, Hh);
          var done = video.ended || video.currentTime >= end - 0.03;
          if (now - lastMsg > 250) {
            lastMsg = now;
            var elapsed = Math.max(0, (Math.min(video.currentTime, end) - start) / rate);
            var pct = Math.min(100, Math.round(elapsed / outDur * 100));
            H.out('Recording ' + (opts.label || 'video') + '… ' + fmtTime(elapsed) + ' / ' + fmtTime(outDur) +
              ' (' + pct + '%, ' + rec.ext.toUpperCase() + '). Keep this tab open and visible.');
          }
          if (done) return finish();
          raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
      });

      opts.draw(cx, video, W, Hh);
      video.pause();
      if (rec.rec.state !== 'inactive') rec.rec.stop();
      var result = await rec.stopped;
      if (!result.blob.size) throw new Error('Recording produced an empty file. Keep the tab visible and try again, or use a shorter clip.');
      result.width = W; result.height = Hh; result.duration = outDur; result.warn = warn;
      return result;
    } finally {
      try { video.pause(); } catch (e) { /* ignore */ }
      URL.revokeObjectURL(loaded.url);
      if (ctxAudio) { try { ctxAudio.close(); } catch (e) { /* ignore */ } }
    }
  }

  // Record an animated canvas for a fixed duration (slideshow / text animation).
  // opts: {w,h,duration,draw(ctx,t),audioStream,onStart,onStop,label}
  async function recordCanvasTimeline(H, opts) {
    requireRecorder(document.createElement('canvas'));
    var canvas = opts.canvas || document.createElement('canvas');
    canvas.width = opts.w; canvas.height = opts.h;
    var cx = canvas.getContext('2d');
    opts.draw(cx, 0);
    var stream = canvas.captureStream(30);
    if (opts.audioStream) opts.audioStream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
    var rec = startRecorder(stream, opts.w, opts.h);
    if (opts.onStart) opts.onStart();
    var t0 = performance.now(), lastMsg = 0;
    H.out('Recording ' + (opts.label || 'video') + '… 0:00 / ' + fmtTime(opts.duration) +
      ' (' + rec.ext.toUpperCase() + '). Keep this tab open and visible.');
    await new Promise(function (resolve) {
      function tick(now) {
        var t = (now - t0) / 1000;
        if (t >= opts.duration) { opts.draw(cx, opts.duration); return resolve(); }
        opts.draw(cx, t);
        if (now - lastMsg > 250) {
          lastMsg = now;
          H.out('Recording ' + (opts.label || 'video') + '… ' + fmtTime(t) + ' / ' + fmtTime(opts.duration) +
            ' (' + Math.round(t / opts.duration * 100) + '%, ' + rec.ext.toUpperCase() + '). Keep this tab open and visible.');
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    if (opts.onStop) opts.onStop();
    if (rec.rec.state !== 'inactive') rec.rec.stop();
    var result = await rec.stopped;
    if (!result.blob.size) throw new Error('Recording produced an empty file. Keep the tab visible and try again.');
    result.width = opts.w; result.height = opts.h; result.duration = opts.duration; result.warn = opts.warn || '';
    return result;
  }

  // Common finish: download, preview, plain summary, remember for "Download Again".
  function finishResult(H, state, result, name, resultVideo, extra) {
    state.blob = result.blob; state.name = name;
    H.dl(name, result.blob);
    if (resultVideo) showBlobVideo(resultVideo, result.blob);
    H.out('Done. ' + name + ' is downloading (' + fmtMB(result.blob.size) + ', ' +
      result.width + '×' + result.height + ' px, about ' + fmtTime(result.duration) + ' long, ' +
      result.ext.toUpperCase() + ').' +
      (extra ? ' ' + extra : '') +
      (result.warn ? '\nNote: ' + result.warn : '') +
      (result.ext === 'webm' ? '\nNote: your browser recorded WebM (it cannot record MP4). WebM plays in Chrome, Edge and VLC.' : ''));
  }

  function downloadAgainBtn(H, state, what) {
    return H.btn('Download Again', function () {
      if (!state.blob) return H.out('Make ' + (what || 'the video') + ' first, then this button downloads it again.');
      H.dl(state.name, state.blob);
      H.out('Downloading ' + state.name + ' again.');
    }, true);
  }

  async function runBusy(H, btn, fn) {
    if (btn.disabled) return;
    btn.disabled = true;
    try { await fn(); }
    catch (e) { H.out('Error: ' + ((e && e.message) || e)); }
    finally { btn.disabled = false; }
  }

  function wrapLines(cx, text, maxW) {
    var words = String(text).split(/\s+/).filter(Boolean);
    var lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (cx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  function mediaError(e, kind) {
    var name = e && e.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return kind === 'screen'
        ? 'Screen sharing was cancelled or blocked. Press Start again and choose a screen, window or tab to share. If the browser blocked it, allow screen sharing in the address-bar site settings.'
        : 'Permission was denied. Allow ' + kind + ' access in your browser (address-bar site settings), then press Start again.';
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      return 'No ' + kind + ' was found on this device. Connect one, or choose a lower quality, and try again.';
    }
    if (name === 'NotReadableError') {
      return 'Your ' + kind + ' is busy in another app or tab. Close that app and try again.';
    }
    return 'Could not start the ' + kind + ': ' + ((e && e.message) || e);
  }

  /* ================= 1. Video Trimmer ================= */
  TOOLS3['video-trimmer'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, false);
    watchFile(H, fileIn, preview);
    var startIn = H.field('Start time (seconds)', H.inp('number', 0, 'e.g. 5'));
    startIn.min = 0; startIn.step = '0.1';
    var endIn = H.field('End time (seconds) — leave empty to keep to the end', H.inp('number', '', 'e.g. 20'));
    endIn.min = 0; endIn.step = '0.1';
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    H.btn('Trim Video', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        var start = numField(startIn, 'Start time');
        if (start < 0) throw new Error('Start time cannot be negative.');
        var end = endIn.value.trim() === '' ? 0 : numField(endIn, 'End time');
        if (end && end <= start) throw new Error('End time must be after the start time.');
        H.out('Opening video…');
        var r = await recordVideoClip(H, {
          file: file, start: start, end: end, label: 'trimmed clip',
          size: function (vw, vh) { return [vw, vh]; }, // original size
          draw: function (cx, v, w, h) { cx.drawImage(v, 0, 0, w, h); }
        });
        finishResult(H, state, r, baseName(file, 'video') + '-trimmed.' + r.ext, resultVideo,
          'Kept ' + fmtTime(start) + ' to ' + (end ? fmtTime(Math.min(end, start + r.duration)) : 'the end') + ' at the original size.');
      });
    });
    downloadAgainBtn(H, state, 'the trimmed video');
    note(H, RT_NOTE + ' ' + FORMAT_NOTE);
  };

  /* ================= 2. Video to GIF ================= */
  TOOLS3['video-to-gif'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, true);
    watchFile(H, fileIn, preview);
    var startIn = H.field('Start time (seconds)', H.inp('number', 0, 'e.g. 2'));
    startIn.min = 0; startIn.step = '0.1';
    var durIn = H.field('GIF length (seconds, max 15)', H.inp('number', 3, 'e.g. 3'));
    durIn.min = 0.5; durIn.max = 15; durIn.step = '0.5';
    var fpsIn = H.field('Frames per second', H.sel([
      ['5', '5 fps — smallest file'], ['10', '10 fps — normal'], ['15', '15 fps — smoother, bigger file']
    ], '10'));
    var widthIn = H.field('GIF width (px, 160–1080)', H.inp('number', 480, 'e.g. 480'));
    widthIn.min = 160; widthIn.max = 1080; widthIn.step = '10';
    var gifPreview = document.createElement('img');
    gifPreview.alt = 'Your GIF preview';
    gifPreview.style.cssText = 'display:none;max-width:100%;margin:16px auto;border-radius:12px;border:1px solid #d7e0ee';
    H.app.appendChild(gifPreview);
    var state = {};

    function loadGifLib() {
      if (window.GIF) return Promise.resolve();
      return new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = GIF_CDN;
        s.onload = function () { window.GIF ? resolve() : reject(new Error('GIF library loaded but did not start. Refresh and try again.')); };
        s.onerror = function () { reject(new Error('The free GIF library could not load. Check your internet connection and try again.')); };
        document.head.appendChild(s);
      });
    }
    async function gifWorkerUrl() {
      // Workers cannot load cross-origin directly, so fetch the CDN worker into a blob.
      try {
        var text = await (await fetch(GIF_WORKER_CDN)).text();
        if (text && text.length > 100) return URL.createObjectURL(new Blob([text], { type: 'application/javascript' }));
      } catch (e) { /* fall back to the CDN path */ }
      return GIF_WORKER_CDN;
    }

    H.btn('Make GIF', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        var start = numField(startIn, 'Start time');
        var dur = numField(durIn, 'GIF length');
        var fps = parseInt(fpsIn.value, 10);
        var width = Math.round(numField(widthIn, 'GIF width'));
        if (start < 0) throw new Error('Start time cannot be negative.');
        if (dur < 0.5 || dur > 15) throw new Error('GIF length must be between 0.5 and 15 seconds. Shorter GIFs are much smaller.');
        if (width < 160 || width > 1080) throw new Error('GIF width must be between 160 and 1080 px.');
        H.out('Loading GIF maker…');
        await loadGifLib();
        var loaded = await loadVideo(file);
        try {
          if (start >= loaded.duration) throw new Error('Start time is after the end of the video (' + fmtTime(loaded.duration) + '). Choose a smaller start time.');
          dur = Math.min(dur, loaded.duration - start);
          var W = width, Hh = Math.max(2, Math.round(width * loaded.height / loaded.width));
          if (Hh > 1080) { W = Math.round(W * 1080 / Hh); Hh = 1080; }
          var count = Math.max(2, Math.round(dur * fps));
          var frames = [];
          for (var i = 0; i < count; i++) {
            var t = start + (dur * i / count);
            H.out('Taking frame ' + (i + 1) + ' of ' + count + '…');
            await seekTo(loaded.video, t);
            var cv = document.createElement('canvas');
            cv.width = W; cv.height = Hh;
            cv.getContext('2d').drawImage(loaded.video, 0, 0, W, Hh);
            frames.push(cv);
          }
          var worker = await gifWorkerUrl();
          H.out('Building GIF from ' + count + ' frames…');
          var blob = await new Promise(function (resolve, reject) {
            var gif = new window.GIF({ workers: 2, quality: 10, width: W, height: Hh, workerScript: worker, repeat: 0 });
            frames.forEach(function (cv) { gif.addFrame(cv, { copy: true, delay: Math.round(1000 / fps) }); });
            gif.on('progress', function (p) { H.out('Building GIF… ' + Math.round(p * 100) + '%'); });
            gif.on('finished', resolve);
            gif.on('abort', function () { reject(new Error('GIF building was stopped. Try a shorter length or smaller width.')); });
            gif.render();
          });
          state.blob = blob; state.name = baseName(file, 'video') + '.gif';
          H.dl(state.name, blob);
          if (gifPreview.dataset.url) URL.revokeObjectURL(gifPreview.dataset.url);
          var url = URL.createObjectURL(blob);
          gifPreview.dataset.url = url; gifPreview.src = url; gifPreview.style.display = 'block';
          H.out('Done. ' + state.name + ' is downloading (' + fmtMB(blob.size) + ', ' + W + '×' + Hh +
            ' px, ' + count + ' frames at ' + fps + ' fps). Preview above.' +
            (blob.size > 8 * 1048576 ? '\nTip: this GIF is large — a smaller width, fewer fps or shorter length makes it much smaller.' : ''));
        } finally {
          URL.revokeObjectURL(loaded.url);
        }
      });
    });
    downloadAgainBtn(H, state, 'the GIF');
    note(H, 'Frames are taken one by one from your video, then built into a GIF in your browser — ' +
      'the video is never uploaded. A GIF has no sound. Smaller width and fewer frames per second ' +
      'make a much smaller file.');
  };

  /* ================= 3. Video Speed Changer ================= */
  TOOLS3['video-speed-changer'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, false);
    watchFile(H, fileIn, preview);
    var speedIn = H.field('New speed', H.sel([
      ['0.25', '0.25x — very slow motion'], ['0.5', '0.5x — slow motion'],
      ['0.75', '0.75x — a little slower'], ['1.25', '1.25x — a little faster'],
      ['1.5', '1.5x — faster'], ['2', '2x — double speed'], ['3', '3x — very fast']
    ], '1.5'));
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    H.btn('Change Speed', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        var rate = parseFloat(speedIn.value);
        H.out('Opening video…');
        var r = await recordVideoClip(H, {
          file: file, start: 0, end: 0, rate: rate, label: rate + 'x video',
          size: function (vw, vh) { return [vw, vh]; },
          draw: function (cx, v, w, h) { cx.drawImage(v, 0, 0, w, h); }
        });
        finishResult(H, state, r, baseName(file, 'video') + '-' + rate + 'x.' + r.ext, resultVideo,
          'Whole video at ' + rate + 'x speed. Voice pitch is kept normal where your browser supports it.');
      });
    });
    downloadAgainBtn(H, state, 'the speed-changed video');
    note(H, RT_NOTE + ' At 2x it takes about half the video length; at 0.5x about double. ' + FORMAT_NOTE);
  };

  /* ================= 4. Video Rotate / Flip ================= */
  TOOLS3['video-rotate-flip'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, false);
    watchFile(H, fileIn, preview);
    var rotIn = H.field('Rotate', H.sel([
      ['0', 'No rotation'], ['90', '90° clockwise (sideways video fix)'],
      ['180', '180° (upside-down fix)'], ['270', '270° clockwise / 90° anti-clockwise']
    ], '90'));
    var flipIn = H.field('Flip / mirror', H.sel([
      ['none', 'No flip'], ['h', 'Mirror left–right (selfie fix)'],
      ['v', 'Flip top–bottom'], ['both', 'Mirror both ways']
    ], 'none'));
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    H.btn('Rotate / Flip Video', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        var rot = parseInt(rotIn.value, 10);
        var flip = flipIn.value;
        if (rot === 0 && flip === 'none') throw new Error('Choose a rotation or a flip first — with no change there is nothing to make.');
        H.out('Opening video…');
        var r = await recordVideoClip(H, {
          file: file, start: 0, end: 0, label: 'rotated video',
          size: function (vw, vh) { return (rot === 90 || rot === 270) ? [vh, vw] : [vw, vh]; },
          draw: function (cx, v, w, h) {
            cx.save();
            cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h);
            cx.translate(w / 2, h / 2);
            cx.rotate(rot * Math.PI / 180);
            cx.scale(flip === 'h' || flip === 'both' ? -1 : 1, flip === 'v' || flip === 'both' ? -1 : 1);
            var dw = (rot === 90 || rot === 270) ? h : w;
            var dh = (rot === 90 || rot === 270) ? w : h;
            cx.drawImage(v, -dw / 2, -dh / 2, dw, dh);
            cx.restore();
          }
        });
        finishResult(H, state, r, baseName(file, 'video') + '-rotated.' + r.ext, resultVideo,
          (rot ? 'Rotated ' + rot + '°. ' : '') + (flip !== 'none' ? 'Flipped/mirrored. ' : '') + 'Sound is kept.');
      });
    });
    downloadAgainBtn(H, state, 'the rotated video');
    note(H, RT_NOTE + ' ' + FORMAT_NOTE);
  };

  /* ================= 5. Video Audio Remover ================= */
  TOOLS3['video-audio-remover'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, false);
    watchFile(H, fileIn, preview);
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    H.btn('Remove Audio', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        H.out('Opening video…');
        var r = await recordVideoClip(H, {
          file: file, start: 0, end: 0, muted: true, label: 'silent video',
          size: function (vw, vh) { return [vw, vh]; },
          draw: function (cx, v, w, h) { cx.drawImage(v, 0, 0, w, h); }
        });
        finishResult(H, state, r, baseName(file, 'video') + '-no-audio.' + r.ext, resultVideo,
          'The new video has no audio track at all — picture only, original size.');
      });
    });
    downloadAgainBtn(H, state, 'the silent video');
    note(H, RT_NOTE + ' The picture is re-recorded without sound, so quality is close to the original ' +
      'but the file is re-encoded. ' + FORMAT_NOTE);
  };

  /* ================= 6. Video Frame Extractor ================= */
  TOOLS3['video-frame-extractor'] = function (H) {
    var fileIn = H.field('Choose video', H.fileIn(VIDEO_ACCEPT));
    var preview = makeVideoEl(H, true);
    watchFile(H, fileIn, preview);
    var timeIn = H.field('Time of first frame (seconds)', H.inp('number', 1, 'e.g. 5'));
    timeIn.min = 0; timeIn.step = '0.1';
    var countIn = H.field('Number of frames (1–20)', H.inp('number', 1, 'e.g. 5'));
    countIn.min = 1; countIn.max = 20; countIn.step = '1';
    var gapIn = H.field('Seconds between frames (when more than 1)', H.inp('number', 2, 'e.g. 2'));
    gapIn.min = 0.1; gapIn.step = '0.5';
    var fmtIn = H.field('Image format', H.sel([
      ['image/png', 'PNG — best quality, larger file'], ['image/jpeg', 'JPG — smaller file']
    ], 'image/png'));
    var grid = document.createElement('div');
    grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;margin-top:16px';
    H.app.appendChild(grid);
    var frames = []; // {name, blob, url}

    H.btn('Extract Frames', function (b) {
      return runBusy(H, b, async function () {
        var file = reqFile(fileIn, 'a video file');
        var t0 = numField(timeIn, 'Time of first frame');
        var count = Math.round(numField(countIn, 'Number of frames'));
        var gap = numField(gapIn, 'Seconds between frames');
        if (t0 < 0) throw new Error('Frame time cannot be negative.');
        if (count < 1 || count > 20) throw new Error('Number of frames must be between 1 and 20.');
        if (count > 1 && gap <= 0) throw new Error('Seconds between frames must be more than 0.');
        var type = fmtIn.value, ext = type === 'image/png' ? 'png' : 'jpg';
        H.out('Opening video…');
        var loaded = await loadVideo(file);
        try {
          if (t0 >= loaded.duration) throw new Error('That time is after the end of the video (' + fmtTime(loaded.duration) + ' long). Choose a smaller time.');
          frames.forEach(function (f) { URL.revokeObjectURL(f.url); });
          frames = []; grid.innerHTML = '';
          var skipped = 0;
          for (var i = 0; i < count; i++) {
            var t = t0 + i * gap;
            if (t >= loaded.duration) { skipped = count - i; break; }
            H.out('Taking frame ' + (i + 1) + ' of ' + count + ' at ' + fmtTime(t) + '…');
            await seekTo(loaded.video, t);
            var cv = document.createElement('canvas');
            cv.width = loaded.width; cv.height = loaded.height;
            var cx = cv.getContext('2d');
            if (type === 'image/jpeg') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); }
            cx.drawImage(loaded.video, 0, 0, cv.width, cv.height);
            var blob = await new Promise(function (res) { cv.toBlob(res, type, 0.92); });
            if (!blob) throw new Error('Could not create the image file. Try PNG format.');
            var name = baseName(file, 'video') + '-frame-' + (i + 1) + '-at-' + t.toFixed(1) + 's.' + ext;
            var url = URL.createObjectURL(blob);
            frames.push({ name: name, blob: blob, url: url });
            var card = document.createElement('div');
            card.style.cssText = 'width:220px;max-width:100%;border:1px solid #d7e0ee;border-radius:12px;padding:10px;text-align:center';
            var img = document.createElement('img');
            img.src = url; img.alt = 'Frame at ' + fmtTime(t);
            img.style.cssText = 'width:100%;border-radius:8px;display:block';
            var cap = document.createElement('div');
            cap.style.cssText = 'margin:8px 0;font-size:13px;color:#42526b';
            cap.textContent = 'Frame ' + (i + 1) + ' • ' + fmtTime(t) + ' • ' + fmtMB(blob.size);
            var a = document.createElement('a');
            a.href = url; a.download = name; a.textContent = 'Download ' + ext.toUpperCase();
            a.style.cssText = 'font-weight:700;color:#0b5ed7';
            card.appendChild(img); card.appendChild(cap); card.appendChild(a);
            grid.appendChild(card);
          }
          if (frames.length === 1) H.dl(frames[0].name, frames[0].blob);
          H.out('Done. ' + frames.length + ' frame' + (frames.length === 1 ? '' : 's') + ' extracted at ' +
            loaded.width + '×' + loaded.height + ' px (' + ext.toUpperCase() + ').' +
            (frames.length === 1 ? ' It is downloading; preview below.' : ' Use each Download link, or Download All.') +
            (skipped ? '\nNote: ' + skipped + ' frame(s) were past the end of the video (' + fmtTime(loaded.duration) + '), so they were skipped.' : ''));
        } finally {
          URL.revokeObjectURL(loaded.url);
        }
      });
    });
    H.btn('Download All Frames', async function () {
      if (!frames.length) return H.out('Extract frames first, then this button downloads them all.');
      for (var i = 0; i < frames.length; i++) {
        H.dl(frames[i].name, frames[i].blob);
        await new Promise(function (r) { setTimeout(r, 400); });
      }
      H.out('Downloading ' + frames.length + ' frames. If your browser asks to allow multiple downloads, choose Allow.');
    }, true);
    note(H, 'Frames are taken at the video\'s original size, in your browser — the video is never uploaded. ' +
      'For several frames, set the first time, how many frames, and the gap between them.');
  };

  /* ================= 7. Slideshow Video Maker ================= */
  TOOLS3['slideshow-video-maker'] = function (H) {
    var photosIn = H.field('Choose photos (in order, up to 50)', H.fileIn('image/*', true));
    var secIn = H.field('Seconds per photo (1–10)', H.inp('number', 3, 'e.g. 3'));
    secIn.min = 1; secIn.max = 10; secIn.step = '0.5';
    var sizeIn = H.field('Video size', H.sel([
      ['1920x1080', '1920×1080 — landscape (YouTube)'],
      ['1080x1080', '1080×1080 — square (Instagram post)'],
      ['1080x1920', '1080×1920 — vertical (Reels / Shorts / TikTok)']
    ], '1920x1080'));
    var fitIn = H.field('Photo fit', H.sel([
      ['cover', 'Fill the frame (edges may crop)'],
      ['contain', 'Show whole photo (bars on sides)']
    ], 'cover'));
    var bgIn = H.field('Background colour (for bars)', H.inp('color', '#000000'));
    var textIn = H.field('Text on video (optional, shown on every photo)', H.inp('text', '', 'e.g. Our Family Trip 2027'));
    var musicIn = H.field('Music file (optional, MP3/WAV)', H.fileIn('audio/*,.mp3,.wav,.m4a,.ogg'));
    var canvas = document.createElement('canvas');
    canvas.width = 960; canvas.height = 540;
    canvas.style.cssText = 'display:none;width:100%;max-width:640px;margin:16px auto;border-radius:12px;border:1px solid #d7e0ee;background:#000';
    H.app.appendChild(canvas);
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    var firstImg = null;

    function parseSize() {
      var p = sizeIn.value.split('x');
      return [parseInt(p[0], 10), parseInt(p[1], 10)];
    }
    function drawPhoto(cx, img, w, h, zoom) {
      cx.fillStyle = bgIn.value || '#000';
      cx.fillRect(0, 0, w, h);
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var s = fitIn.value === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
      s *= (zoom || 1);
      var dw = iw * s, dh = ih * s;
      cx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    function drawText(cx, w, h) {
      var text = textIn.value.trim();
      if (!text) return;
      var fs = Math.round(Math.min(w, h) * 0.055);
      cx.font = '700 ' + fs + 'px Arial, sans-serif';
      var lines = wrapLines(cx, text, w * 0.9).slice(0, 2);
      var lh = fs * 1.25, boxH = lines.length * lh + fs * 0.9;
      var grad = cx.createLinearGradient(0, h - boxH, 0, h);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.72)');
      cx.fillStyle = grad;
      cx.fillRect(0, h - boxH, w, boxH);
      cx.fillStyle = '#fff';
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.shadowColor = 'rgba(0,0,0,0.8)'; cx.shadowBlur = 6;
      lines.forEach(function (line, i) {
        cx.fillText(line, w / 2, h - boxH + fs * 0.45 + lh * (i + 0.5));
      });
      cx.shadowBlur = 0;
    }
    function drawPreview() {
      if (!firstImg) return;
      var s = parseSize();
      canvas.width = s[0]; canvas.height = s[1];
      var cx = canvas.getContext('2d');
      drawPhoto(cx, firstImg, s[0], s[1], 1);
      drawText(cx, s[0], s[1]);
      canvas.style.display = 'block';
    }
    photosIn.addEventListener('change', async function () {
      var files = Array.prototype.slice.call(photosIn.files || []);
      if (!files.length) { canvas.style.display = 'none'; firstImg = null; return; }
      try {
        firstImg = await H.loadImg(files[0]);
        drawPreview();
        H.out(files.length + ' photo' + (files.length === 1 ? '' : 's') + ' selected. Preview shows the first photo. ' +
          'Set seconds per photo and press Make Slideshow Video.');
      } catch (e) {
        H.out('Error: the first photo could not be opened. Use JPG or PNG photos.');
      }
    });
    sizeIn.addEventListener('change', drawPreview);
    fitIn.addEventListener('change', drawPreview);
    bgIn.addEventListener('change', drawPreview);
    textIn.addEventListener('input', drawPreview);

    H.btn('Make Slideshow Video', function (b) {
      return runBusy(H, b, async function () {
        var files = Array.prototype.slice.call(photosIn.files || []);
        if (!files.length) throw new Error('Please choose at least 1 photo first (2 or more for a real slideshow).');
        if (files.length > 50) throw new Error('Please use 50 photos or fewer so the video stays a sensible size.');
        var sec = numField(secIn, 'Seconds per photo');
        if (sec < 1 || sec > 10) throw new Error('Seconds per photo must be between 1 and 10.');
        var total = files.length * sec;
        if (total > 600) throw new Error('That slideshow would be over 10 minutes. Use fewer photos or fewer seconds per photo.');
        var size = parseSize(), W = size[0], Hh = size[1];
        var musicFile = musicIn.files && musicIn.files[0];
        var actx = musicFile ? newAudioCtx() : null;
        if (actx && actx.resume) { try { await actx.resume(); } catch (e) { /* checked below */ } }

        var imgs = [];
        for (var i = 0; i < files.length; i++) {
          H.out('Loading photo ' + (i + 1) + ' of ' + files.length + '…');
          try { imgs.push(await H.loadImg(files[i])); }
          catch (e) { throw new Error('Photo ' + (i + 1) + ' (' + files[i].name + ') could not be opened. Use JPG or PNG photos.'); }
        }

        var warn = '', audioStream = null, musicSrc = null, gain = null;
        if (musicFile) {
          if (!actx) {
            warn = 'Music could not be added in this browser, so the video has no sound.';
          } else {
            try {
              H.out('Loading music…');
              var buf = await H.readBuf(musicFile);
              var audioBuf = await new Promise(function (resolve, reject) {
                var p = actx.decodeAudioData(buf, resolve, reject);
                if (p && p.catch) p.catch(reject);
              });
              var dest = actx.createMediaStreamDestination();
              gain = actx.createGain(); gain.gain.value = 0.9;
              gain.connect(dest);
              musicSrc = actx.createBufferSource();
              musicSrc.buffer = audioBuf;
              musicSrc.loop = true; // repeats if shorter than the slideshow
              musicSrc.connect(gain);
              audioStream = dest.stream;
              if (actx.state !== 'running') warn = 'Music could not be started in this browser, so the video may have no sound.';
            } catch (e) {
              warn = 'The music file could not be read (use MP3 or WAV), so the video was made without music.';
              audioStream = null; musicSrc = null;
            }
          }
        }

        var fade = Math.min(0.5, sec / 3);
        try {
          var r = await recordCanvasTimeline(H, {
            canvas: canvas, w: W, h: Hh, duration: total, label: 'slideshow',
            audioStream: audioStream, warn: warn,
            onStart: function () { if (musicSrc) { try { musicSrc.start(); } catch (e) { /* already started */ } } },
            onStop: function () {
              if (gain && actx) { try { gain.gain.linearRampToValueAtTime(0, actx.currentTime + 0.3); } catch (e) { /* ignore */ } }
              if (musicSrc) { try { musicSrc.stop(actx.currentTime + 0.35); } catch (e) { /* ignore */ } }
            },
            draw: function (cx, t) {
              var idx = Math.min(imgs.length - 1, Math.floor(t / sec));
              var local = t - idx * sec;
              var zoom = fitIn.value === 'cover' ? 1 + 0.04 * (local / sec) : 1;
              drawPhoto(cx, imgs[idx], W, Hh, zoom);
              if (idx < imgs.length - 1 && local > sec - fade) {
                cx.save();
                cx.globalAlpha = (local - (sec - fade)) / fade;
                drawPhoto(cx, imgs[idx + 1], W, Hh, 1);
                cx.restore();
              }
              drawText(cx, W, Hh);
            }
          });
          canvas.style.display = 'block';
          finishResult(H, state, r, 'slideshow-video.' + r.ext, resultVideo,
            imgs.length + ' photos, ' + sec + ' seconds each' + (musicFile && !warn ? ', with your music' : '') + '.');
        } finally {
          if (actx) { setTimeout(function () { try { actx.close(); } catch (e) { /* ignore */ } }, 600); }
        }
      });
    });
    downloadAgainBtn(H, state, 'the slideshow video');
    note(H, RT_NOTE + ' Example: 10 photos at 3 seconds each takes about 30 seconds to make. ' +
      'Music repeats if it is shorter than the slideshow. ' + FORMAT_NOTE);
  };

  /* ================= 8. Text Animation Video Maker ================= */
  TOOLS3['text-animation-video-maker'] = function (H) {
    var textIn = H.field('Your text', H.area('Your Text Here', 'Type the words for your video…'));
    textIn.rows = 3;
    var styleIn = H.field('Animation style', H.sel([
      ['fade', 'Fade in / out'], ['slide', 'Slide up'], ['typewriter', 'Typewriter'],
      ['zoom', 'Zoom in']
    ], 'fade'));
    var sizeIn = H.field('Video size', H.sel([
      ['1080x1080', '1080×1080 — square (Instagram post)'],
      ['1920x1080', '1920×1080 — landscape (YouTube)'],
      ['1080x1920', '1080×1920 — vertical (Reels / Shorts / TikTok)']
    ], '1080x1080'));
    var bgIn = H.field('Background colour', H.inp('color', '#0b1f3a'));
    var fgIn = H.field('Text colour', H.inp('color', '#ffffff'));
    var durIn = H.field('Duration (seconds, 2–15)', H.inp('number', 5, 'e.g. 5'));
    durIn.min = 2; durIn.max = 15; durIn.step = '0.5';
    var canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1080;
    canvas.style.cssText = 'display:block;width:100%;max-width:520px;height:auto;margin:16px auto;border-radius:12px;border:1px solid #d7e0ee;background:#0b1f3a';
    H.app.appendChild(canvas);
    var resultVideo = makeVideoEl(H, true);
    var state = {};

    function parseSize() {
      var p = sizeIn.value.split('x');
      return [parseInt(p[0], 10), parseInt(p[1], 10)];
    }
    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

    function drawFrame(cx, w, h, t, dur) {
      cx.fillStyle = bgIn.value || '#0b1f3a';
      cx.fillRect(0, 0, w, h);
      var text = textIn.value.trim() || 'Your Text Here';
      var style = styleIn.value;
      var fs = Math.round(Math.min(w, h) * 0.11);
      var lines;
      // Shrink the font until the wrapped text fits nicely.
      for (var tries = 0; tries < 12; tries++) {
        cx.font = '800 ' + fs + 'px Arial, sans-serif';
        lines = wrapLines(cx, text, w * 0.86);
        if (lines.length * fs * 1.3 <= h * 0.72) break;
        fs = Math.round(fs * 0.88);
      }
      cx.font = '800 ' + fs + 'px Arial, sans-serif';
      var lh = fs * 1.3;
      var blockH = lines.length * lh;
      var p = dur > 0 ? Math.min(1, t / dur) : 1;
      var alpha = 1, yOff = 0, scale = 1;
      if (style === 'fade') {
        alpha = Math.min(1, p / 0.25);
        if (p > 0.85) alpha = Math.min(alpha, Math.max(0, (1 - p) / 0.15));
      } else if (style === 'slide') {
        var sp = easeOut(Math.min(1, p / 0.35));
        yOff = (1 - sp) * h * 0.22;
        alpha = Math.min(1, p / 0.2);
        if (p > 0.88) alpha = Math.min(alpha, Math.max(0, (1 - p) / 0.12));
      } else if (style === 'zoom') {
        scale = 0.75 + 0.25 * easeOut(Math.min(1, p / 0.4));
        alpha = Math.min(1, p / 0.2);
        if (p > 0.88) alpha = Math.min(alpha, Math.max(0, (1 - p) / 0.12));
      }
      cx.save();
      cx.globalAlpha = Math.max(0, Math.min(1, alpha));
      cx.translate(w / 2, h / 2 + yOff);
      cx.scale(scale, scale);
      cx.fillStyle = fgIn.value || '#fff';
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      if (style === 'typewriter') {
        var totalChars = lines.join('').length;
        var shown = Math.floor(totalChars * Math.min(1, p / 0.7));
        var remaining = shown;
        lines.forEach(function (line, i) {
          var part = line.slice(0, Math.max(0, remaining));
          remaining -= line.length;
          var y = -blockH / 2 + lh * (i + 0.5);
          cx.fillText(part, 0, y);
          // Blinking cursor after the last typed character.
          if (part.length && part.length < line.length || (shown < totalChars && remaining <= 0 && part.length === line.length && i === lines.length - 1)) {
            if (Math.floor(t * 2) % 2 === 0) {
              var tw = cx.measureText(part).width;
              cx.fillRect(tw / 2 + fs * 0.08, y - fs * 0.45, Math.max(3, fs * 0.07), fs * 0.9);
            }
          }
        });
      } else {
        lines.forEach(function (line, i) {
          cx.fillText(line, 0, -blockH / 2 + lh * (i + 0.5));
        });
      }
      cx.restore();
    }
    function drawPreview() {
      var s = parseSize(), dur = parseFloat(durIn.value) || 5;
      canvas.width = s[0]; canvas.height = s[1];
      drawFrame(canvas.getContext('2d'), s[0], s[1], dur * 0.55, dur);
    }
    [textIn, styleIn, sizeIn, bgIn, fgIn, durIn].forEach(function (el) {
      el.addEventListener('input', drawPreview);
      el.addEventListener('change', drawPreview);
    });
    drawPreview();

    H.btn('Preview Animation', function () {
      var s = parseSize(), dur = parseFloat(durIn.value) || 5;
      canvas.width = s[0]; canvas.height = s[1];
      var cx = canvas.getContext('2d');
      var t0 = performance.now();
      H.out('Playing preview…');
      (function tick(now) {
        var t = (now - t0) / 1000;
        if (t >= dur) { drawFrame(cx, s[0], s[1], dur, dur); H.out('Preview finished. Press Make Video to download it.'); return; }
        drawFrame(cx, s[0], s[1], t, dur);
        requestAnimationFrame(tick);
      })(t0);
    }, true);

    H.btn('Make Video', function (b) {
      return runBusy(H, b, async function () {
        if (!textIn.value.trim()) throw new Error('Please type your text first.');
        var dur = numField(durIn, 'Duration');
        if (dur < 2 || dur > 15) throw new Error('Duration must be between 2 and 15 seconds.');
        var s = parseSize();
        var r = await recordCanvasTimeline(H, {
          canvas: canvas, w: s[0], h: s[1], duration: dur, label: 'text animation',
          draw: function (cx, t) { drawFrame(cx, s[0], s[1], t, dur); }
        });
        finishResult(H, state, r, 'text-animation.' + r.ext, resultVideo,
          'Style: ' + styleIn.options[styleIn.selectedIndex].text + '. The video has no sound — add music in your editor or app if you want it.');
      });
    });
    downloadAgainBtn(H, state, 'the text animation video');
    note(H, RT_NOTE + ' ' + FORMAT_NOTE);
  };

  /* ================= 9. Screen Recorder ================= */
  TOOLS3['screen-recorder'] = function (H) {
    var micIn = H.field('Also record my microphone (voice)', H.inp('checkbox'));
    micIn.checked = false;
    micIn.style.width = 'auto';
    var live = makeVideoEl(H, true);
    live.controls = false;
    var status = statusLine(H);
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    var session = null; // {stream, micStream, actx, rec, timer, t0}

    function cleanup() {
      if (!session) return;
      clearInterval(session.timer);
      [session.stream, session.micStream].forEach(function (s) {
        if (s) s.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } });
      });
      if (session.actx) { try { session.actx.close(); } catch (e) { /* ignore */ } }
      live.srcObject = null;
      live.style.display = 'none';
      session = null;
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }

    async function stopRecording(auto) {
      if (!session || session.stopping) return;
      session.stopping = true;
      status.textContent = 'Finishing recording…';
      var s = session;
      if (s.rec.rec.state !== 'inactive') s.rec.rec.stop();
      var result = await s.rec.stopped;
      var secs = (Date.now() - s.t0) / 1000;
      var track = s.stream.getVideoTracks()[0];
      var settings = track && track.getSettings ? track.getSettings() : {};
      result.width = settings.width || live.videoWidth || 0;
      result.height = settings.height || live.videoHeight || 0;
      result.duration = secs;
      result.warn = s.warn || '';
      cleanup();
      status.textContent = '';
      if (!result.blob.size) {
        H.out('Error: the recording was empty. Press Start and share your screen again.');
        return;
      }
      finishResult(H, state, result, 'screen-recording.' + result.ext, resultVideo,
        auto ? 'Recording stopped because screen sharing ended.' : '');
    }

    var startBtn = H.btn('Start Recording', function (b) {
      return runBusy(H, b, async function () {
        if (session) throw new Error('A recording is already running. Press Stop & Download first.');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
          throw new Error('Screen recording is not available in this browser. Use Chrome or Edge on a computer (phones usually cannot record the screen from a website).');
        }
        if (typeof MediaRecorder === 'undefined') {
          throw new Error('Your browser cannot record video (MediaRecorder is not available). Please use the latest Chrome or Edge.');
        }
        if (!window.isSecureContext) {
          throw new Error('Screen recording only works on a secure (https) page.');
        }
        var stream;
        try {
          stream = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: { ideal: 30 } },
            audio: true // system/tab sound if the user ticks "Share audio"
          });
        } catch (e) {
          throw new Error(mediaError(e, 'screen'));
        }
        var warn = '';
        var micStream = null, actx = null;
        var recordStream = new MediaStream();
        stream.getVideoTracks().forEach(function (t) { recordStream.addTrack(t); });
        var sysAudio = stream.getAudioTracks();
        if (micIn.checked) {
          try {
            micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } catch (e) {
            warn = 'Microphone was not allowed, so only the screen' + (sysAudio.length ? ' and its sound were' : ' was') + ' recorded.';
          }
        }
        if (micStream && sysAudio.length) {
          // Mix microphone + system sound into one track.
          actx = newAudioCtx();
          if (actx) {
            var dest = actx.createMediaStreamDestination();
            actx.createMediaStreamSource(new MediaStream(sysAudio)).connect(dest);
            actx.createMediaStreamSource(micStream).connect(dest);
            dest.stream.getAudioTracks().forEach(function (t) { recordStream.addTrack(t); });
          } else {
            micStream.getAudioTracks().forEach(function (t) { recordStream.addTrack(t); });
            warn = 'System sound could not be mixed in this browser, so only your microphone was recorded.';
          }
        } else if (micStream) {
          micStream.getAudioTracks().forEach(function (t) { recordStream.addTrack(t); });
        } else {
          sysAudio.forEach(function (t) { recordStream.addTrack(t); });
        }

        var vt = stream.getVideoTracks()[0];
        var settings = vt && vt.getSettings ? vt.getSettings() : {};
        var rec = startRecorder(recordStream, settings.width || 1280, settings.height || 720);
        live.srcObject = stream;
        live.style.display = 'block';
        try { await live.play(); } catch (e) { /* preview only */ }
        session = { stream: stream, micStream: micStream, actx: actx, rec: rec, t0: Date.now(), warn: warn, timer: null, stopping: false };
        session.timer = setInterval(function () {
          if (session) status.textContent = 'Recording… ' + fmtTime((Date.now() - session.t0) / 1000) + ' — press Stop & Download when finished.';
        }, 500);
        status.textContent = 'Recording… 0:00 — press Stop & Download when finished.';
        if (vt) vt.addEventListener('ended', function () { stopRecording(true); });
        startBtn.disabled = true;
        stopBtn.disabled = false;
        H.out('Recording your screen' + (micStream ? ' and microphone' : '') +
          (sysAudio.length ? ' with system sound' : '') + ' (' + rec.ext.toUpperCase() + ').' +
          (warn ? '\nNote: ' + warn : '') +
          (sysAudio.length ? '' : '\nTip: to include computer/tab sound, tick "Share audio" in the sharing window (Chrome/Edge).'));
      });
    });
    var stopBtn = H.btn('Stop & Download', function () { return stopRecording(false); }, true);
    stopBtn.disabled = true;
    downloadAgainBtn(H, state, 'a screen recording');
    note(H, 'Your browser will ask which screen, window or tab to share — nothing is recorded until you choose, ' +
      'and the recording stays on your device (never uploaded). Keep this tab open while recording. ' + FORMAT_NOTE);
  };

  /* ================= 10. Webcam Recorder ================= */
  TOOLS3['webcam-recorder'] = function (H) {
    var qualityIn = H.field('Camera quality', H.sel([
      ['1280x720', '1280×720 — HD (recommended)'],
      ['640x480', '640×480 — small file'],
      ['1920x1080', '1920×1080 — Full HD (if your camera supports it)']
    ], '1280x720'));
    var micIn = H.field('Record microphone sound too', H.inp('checkbox'));
    micIn.checked = true;
    micIn.style.width = 'auto';
    var live = makeVideoEl(H, true); // muted preview so your voice does not echo
    live.controls = false;
    var status = statusLine(H);
    var resultVideo = makeVideoEl(H, false);
    var state = {};
    var stream = null, rec = null, t0 = 0, timer = null, recWarn = '';

    function setButtons() {
      startCamBtn.disabled = !!stream;
      recordBtn.disabled = !stream || !!rec;
      stopBtn.disabled = !rec;
      stopCamBtn.disabled = !stream || !!rec;
    }
    function stopCamera() {
      if (stream) stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } });
      stream = null;
      live.srcObject = null;
      live.style.display = 'none';
      setButtons();
    }

    var startCamBtn = H.btn('Start Camera', function (b) {
      return runBusy(H, b, async function () {
        if (stream) throw new Error('Camera is already on.');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera access is not available in this browser. Use the latest Chrome or Edge.');
        }
        if (!window.isSecureContext) throw new Error('Camera recording only works on a secure (https) page.');
        var p = qualityIn.value.split('x');
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: parseInt(p[0], 10) }, height: { ideal: parseInt(p[1], 10) }, facingMode: 'user' },
            audio: micIn.checked
          });
        } catch (e) {
          // If only the microphone failed, still offer camera-only recording.
          if (micIn.checked && e && (e.name === 'NotFoundError' || e.name === 'NotAllowedError')) {
            try {
              stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: parseInt(p[0], 10) }, height: { ideal: parseInt(p[1], 10) }, facingMode: 'user' },
                audio: false
              });
              recWarn = 'Microphone was not available or not allowed, so this recording will have no sound.';
            } catch (e2) {
              throw new Error(mediaError(e2, 'camera'));
            }
          } else {
            throw new Error(mediaError(e, micIn.checked ? 'camera/microphone' : 'camera'));
          }
        }
        live.srcObject = stream;
        live.style.display = 'block';
        try { await live.play(); } catch (e) { /* preview only */ }
        setButtons();
        H.out('Camera is on' + (stream.getAudioTracks().length ? ' with microphone' : ' (no microphone)') +
          '. Press Record when ready.' + (recWarn ? '\nNote: ' + recWarn : ''));
      });
    });

    var recordBtn = H.btn('Record', function () {
      if (!stream) return H.out('Press Start Camera first.');
      if (rec) return H.out('Already recording. Press Stop & Download to finish.');
      if (typeof MediaRecorder === 'undefined') {
        return H.out('Error: your browser cannot record video (MediaRecorder is not available). Please use the latest Chrome or Edge.');
      }
      var vt = stream.getVideoTracks()[0];
      var settings = vt && vt.getSettings ? vt.getSettings() : {};
      try {
        rec = startRecorder(stream, settings.width || 1280, settings.height || 720);
      } catch (e) {
        return H.out('Error: ' + ((e && e.message) || e));
      }
      t0 = Date.now();
      timer = setInterval(function () {
        status.textContent = 'Recording… ' + fmtTime((Date.now() - t0) / 1000) + ' — press Stop & Download when finished.';
      }, 500);
      status.textContent = 'Recording… 0:00 — press Stop & Download when finished.';
      setButtons();
      H.out('Recording (' + rec.ext.toUpperCase() + '). The preview is muted so your voice does not echo; sound is still recorded.');
    });

    var stopBtn = H.btn('Stop & Download', async function () {
      if (!rec) return H.out('Nothing is recording yet. Press Record first.');
      var current = rec; rec = null;
      clearInterval(timer);
      status.textContent = 'Finishing recording…';
      if (current.rec.state !== 'inactive') current.rec.stop();
      var result = await current.stopped;
      var vt = stream && stream.getVideoTracks()[0];
      var settings = vt && vt.getSettings ? vt.getSettings() : {};
      result.width = settings.width || live.videoWidth || 0;
      result.height = settings.height || live.videoHeight || 0;
      result.duration = (Date.now() - t0) / 1000;
      result.warn = recWarn;
      status.textContent = '';
      setButtons();
      if (!result.blob.size) return H.out('Error: the recording was empty. Press Record and try again.');
      finishResult(H, state, result, 'webcam-recording.' + result.ext, resultVideo,
        'Camera is still on — record again, or press Stop Camera.');
    }, true);

    var stopCamBtn = H.btn('Stop Camera', function () {
      if (rec) return H.out('Stop the recording first, then stop the camera.');
      stopCamera();
      status.textContent = '';
      H.out('Camera is off.');
    }, true);

    setButtons();
    downloadAgainBtn(H, state, 'a webcam recording');
    note(H, 'Your browser will ask for camera (and microphone) permission — nothing is recorded until you press Record, ' +
      'and the video stays on your device (never uploaded). Keep this tab open while recording. ' + FORMAT_NOTE);
  };

})();
