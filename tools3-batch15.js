// Shahid Digital Tools — Batch 15: video caption tools (TOOLS3).
// Subtitle maker, SRT/VTT converter, burned-in video captions (canvas +
// MediaRecorder, real time), live speech captions (Web Speech API) and a
// caption + hashtag generator. Everything runs in the browser; nothing is
// uploaded. Live speech recognition is provided by the browser itself.
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {
  var TOOLS3 = window.TOOLS3;

  /* ---------------- shared helpers ---------------- */

  function note(H, text) {
    var p = document.createElement('p');
    p.style.cssText = 'margin:14px 0 0;line-height:1.6;color:#42526b;font-size:14px';
    p.textContent = text;
    H.app.appendChild(p);
    return p;
  }

  function slider(H, label, min, max, val, step, suffix) {
    var i = H.inp('range');
    i.min = min; i.max = max; i.step = step || 1; i.value = val;
    i.style.cssText = 'width:100%;max-width:520px;accent-color:#f97316';
    H.field(label, i);
    var lab = i.parentNode.firstChild;
    function show() { lab.textContent = label + ': ' + i.value + (suffix || ''); }
    i.addEventListener('input', show);
    show();
    return i;
  }

  function pad(n, len) {
    var s = String(n);
    while (s.length < (len || 2)) s = '0' + s;
    return s;
  }

  // Seconds -> "HH:MM:SS,mmm" (SRT) or "HH:MM:SS.mmm" (VTT).
  function stamp(seconds, sep) {
    var totalMs = Math.max(0, Math.round(seconds * 1000));
    var ms = totalMs % 1000;
    var s = Math.floor(totalMs / 1000) % 60;
    var m = Math.floor(totalMs / 60000) % 60;
    var h = Math.floor(totalMs / 3600000);
    return pad(h) + ':' + pad(m) + ':' + pad(s) + sep + pad(ms, 3);
  }

  // "HH:MM:SS,mmm" / "MM:SS.mmm" -> seconds, or null.
  function parseStamp(t) {
    var m = String(t || '').trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})$/);
    if (!m) return null;
    var ms = (m[4] + '000').slice(0, 3);
    return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+ms) / 1000;
  }

  // Parse SRT or VTT text into [{start, end, text}] (seconds). Cue numbers,
  // cue identifiers, WEBVTT headers, NOTE blocks and cue settings are dropped.
  function parseCues(raw) {
    var text = String(raw || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var blocks = text.split(/\n\s*\n/);
    var cues = [];
    blocks.forEach(function (block) {
      var lines = block.split('\n').filter(function (l) { return l.trim() !== ''; });
      if (!lines.length) return;
      if (/^WEBVTT/i.test(lines[0])) lines = lines.slice(1);
      if (!lines.length || /^NOTE\b/i.test(lines[0])) return;
      var ti = -1;
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf('-->') > -1) { ti = i; break; }
      }
      if (ti < 0) return;
      var parts = lines[ti].split('-->');
      var start = parseStamp(parts[0]);
      // End time may be followed by cue settings (VTT) — keep the first token.
      var end = parseStamp(String(parts[1] || '').trim().split(/\s+/)[0]);
      if (start == null || end == null) return;
      var body = lines.slice(ti + 1).join('\n')
        .replace(/<\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}>/g, '') // VTT word timestamps
        .trim();
      if (!body) return;
      if (end <= start) end = start + 1;
      cues.push({ start: start, end: end, text: body });
    });
    cues.sort(function (a, b) { return a.start - b.start; });
    return cues;
  }

  function cuesToSrt(cues) {
    return cues.map(function (c, i) {
      return (i + 1) + '\n' + stamp(c.start, ',') + ' --> ' + stamp(c.end, ',') + '\n' + c.text;
    }).join('\n\n') + '\n';
  }

  function cuesToVtt(cues) {
    return 'WEBVTT\n\n' + cues.map(function (c) {
      return stamp(c.start, '.') + ' --> ' + stamp(c.end, '.') + '\n' + c.text;
    }).join('\n\n') + '\n';
  }

  function safeName(name, fallback) {
    var s = String(name || '').trim().replace(/\.[a-z0-9]+$/i, '')
      .replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase();
    return s || fallback;
  }

  /* ---------------- 1. Subtitle Maker (SRT) ---------------- */

  TOOLS3['subtitle-maker-srt'] = function (H) {
    note(H, 'Write one subtitle per line. Each line is shown for the number of seconds you choose, ' +
      'starting from your start time, and you get a standard .srt file you can upload to YouTube, ' +
      'Facebook or any video player.');

    var lines = H.area('', 'Welcome to my channel\nToday we will learn something new\nLet us get started');
    lines.rows = 9;
    H.field('Subtitle lines (one subtitle per line)', lines);

    var startAt = H.inp('number', '0', '0');
    startAt.min = '0'; startAt.step = '0.5';
    H.field('First subtitle starts at (seconds into the video)', startAt);

    var perLine = H.inp('number', '3', '3');
    perLine.min = '0.5'; perLine.step = '0.5';
    H.field('Seconds each line stays on screen', perLine);

    var gap = H.inp('number', '0', '0');
    gap.min = '0'; gap.step = '0.1';
    H.field('Gap between subtitles (seconds, 0 = no gap)', gap);

    var fileName = H.inp('text', 'subtitles', 'subtitles');
    H.field('File name', fileName);

    function build() {
      var rows = lines.value.split('\n').map(function (l) { return l.trim(); })
        .filter(function (l) { return l !== ''; });
      if (!rows.length) return null;
      var dur = Math.max(0.5, H.num(perLine, 3));
      var g = Math.max(0, H.num(gap, 0));
      var t = Math.max(0, H.num(startAt, 0));
      var cues = rows.map(function (row) {
        var cue = { start: t, end: t + dur, text: row };
        t = t + dur + g;
        return cue;
      });
      return { cues: cues, srt: cuesToSrt(cues), total: t - g };
    }

    function needLines() {
      H.out('Please write at least one subtitle line first — one subtitle per line in the box above.');
    }

    H.btn('Preview Subtitles', function () {
      var r = build();
      if (!r) { needLines(); return; }
      H.out(r.cues.length + ' subtitle' + (r.cues.length === 1 ? '' : 's') +
        ', covering ' + stamp(0, ',').slice(3, 8) + ' to ' +
        stamp(r.total, ',').slice(0, 8) + ' of the video:\n\n' + r.srt);
    });

    H.btn('Download SRT File', function () {
      var r = build();
      if (!r) { needLines(); return; }
      var name = safeName(fileName.value, 'subtitles') + '.srt';
      H.dlText(name, r.srt, 'application/x-subrip;charset=utf-8');
      H.out('Done — ' + name + ' downloaded with ' + r.cues.length +
        ' subtitle' + (r.cues.length === 1 ? '' : 's') +
        '. Upload it with your video (for example YouTube Studio → Subtitles → Upload file), ' +
        'or keep it next to the video file with the same name for most players.');
    });

    H.copyBtn(function () {
      var r = build();
      return r ? r.srt : '';
    });

    note(H, 'Tip: 2–4 seconds per line reads well for most speech. Long lines are easier to read ' +
      'when split into two shorter lines. If your speech starts a few seconds into the video, ' +
      'set that as the start time so the subtitles stay in sync.');
  };

  /* ---------------- 2. SRT to VTT Converter ---------------- */

  TOOLS3['srt-vtt-converter'] = function (H) {
    note(H, 'Convert subtitles between SRT (used by YouTube and most players) and WebVTT ' +
      '(used by websites and HTML5 video). Paste the text or upload the file — conversion ' +
      'happens in your browser, nothing is uploaded.');

    var file = H.fileIn('.srt,.vtt,text/plain');
    H.field('Upload an .srt or .vtt file (optional)', file);

    var input = H.area('', '1\n00:00:01,000 --> 00:00:04,000\nWelcome to my channel');
    input.rows = 10;
    H.field('…or paste the subtitle text here', input);

    var direction = H.sel([
      ['auto', 'Auto-detect from the text'],
      ['srt2vtt', 'SRT → VTT'],
      ['vtt2srt', 'VTT → SRT']
    ], 'auto');
    H.field('Conversion', direction);

    var result = '';
    var resultName = 'subtitles.vtt';

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      f.text().then(function (t) {
        input.value = t;
        if (/\.vtt$/i.test(f.name)) direction.value = 'vtt2srt';
        else if (/\.srt$/i.test(f.name)) direction.value = 'srt2vtt';
        H.out('Loaded ' + f.name + ' (' + Math.max(1, Math.round(f.size / 102.4) / 10) +
          ' KB). Now press Convert.');
      }).catch(function () {
        H.out('That file could not be read. Please choose a plain-text .srt or .vtt file.');
      });
    });

    function convert() {
      var raw = input.value;
      if (!raw.trim()) {
        result = '';
        H.out('Please paste subtitle text or upload an .srt / .vtt file first.');
        return false;
      }
      var cues = parseCues(raw);
      if (!cues.length) {
        result = '';
        H.out('No subtitles were found in that text. A subtitle needs a timing line like ' +
          '"00:00:01,000 --> 00:00:04,000" followed by the caption text. ' +
          'Check the file and try again.');
        return false;
      }
      var toVtt;
      if (direction.value === 'srt2vtt') toVtt = true;
      else if (direction.value === 'vtt2srt') toVtt = false;
      else toVtt = !/^\s*WEBVTT/i.test(raw.replace(/^﻿/, ''));
      result = toVtt ? cuesToVtt(cues) : cuesToSrt(cues);
      resultName = toVtt ? 'subtitles.vtt' : 'subtitles.srt';
      H.out('Converted ' + cues.length + ' subtitle' + (cues.length === 1 ? '' : 's') +
        ' to ' + (toVtt ? 'WebVTT (.vtt)' : 'SRT (.srt)') + ':\n\n' + result);
      return true;
    }

    H.btn('Convert', function () { convert(); });

    H.btn('Download Converted File', function () {
      if (!result && !convert()) return;
      H.dlText(resultName, result,
        resultName.slice(-4) === '.vtt' ? 'text/vtt;charset=utf-8'
          : 'application/x-subrip;charset=utf-8');
      H.out('Done — ' + resultName + ' is downloading.');
    });

    H.copyBtn(function () {
      if (!result) convert();
      return result;
    });

    note(H, 'Cue numbers, cue names and positioning settings are cleaned out during conversion, ' +
      'and the timings and caption text are kept exactly. Simple styling tags such as <i> are preserved.');
  };

  /* ---------------- 3. Video Caption Adder ---------------- */

  TOOLS3['video-caption-adder'] = function (H) {
    note(H, 'Upload a video, write your caption, choose a style, size and position, and download ' +
      'a new video with the caption burned into the picture — ready for TikTok, Reels and Shorts. ' +
      'The video never leaves your device.');

    var file = H.fileIn('video/*');
    H.field('Video file (MP4, WebM or MOV your browser can play)', file);

    var caption = H.area('', 'Write your caption here');
    caption.rows = 3;
    H.field('Caption text', caption);

    var mode = H.sel([
      ['whole', 'Show the whole caption for the full video'],
      ['lines', 'Show one line at a time (lines share the video equally)']
    ], 'whole');
    H.field('How the caption is shown', mode);

    var style = H.sel([
      ['box', 'White text on a black box (classic)'],
      ['yellow', 'Bold yellow text with black outline'],
      ['outline', 'White text with black outline (no box)'],
      ['lightbox', 'Black text on a white box']
    ], 'box');
    H.field('Caption style', style);

    var size = slider(H, 'Caption size', 50, 200, 100, 5, '%');

    var position = H.sel([
      ['bottom', 'Bottom'],
      ['center', 'Center'],
      ['top', 'Top']
    ], 'bottom');
    H.field('Caption position', position);

    var video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.style.cssText = 'display:none;width:100%;max-width:640px;margin:16px auto;' +
      'border-radius:12px;background:#000';
    H.app.appendChild(video);

    var canvas = document.createElement('canvas');
    canvas.width = 1280; canvas.height = 720;
    H.preview(canvas);
    var ctx = canvas.getContext('2d');

    var resultVideo = document.createElement('video');
    resultVideo.controls = true;
    resultVideo.playsInline = true;
    resultVideo.style.cssText = 'display:none;width:100%;max-width:640px;margin:16px auto;' +
      'border-radius:12px;background:#000';
    H.app.appendChild(resultVideo);

    var objectUrl = '';
    var resultUrl = '';
    var loaded = false;
    var recording = false;
    var rafId = 0;

    function captionLines() {
      return caption.value.split('\n').map(function (l) { return l.trim(); })
        .filter(function (l) { return l !== ''; });
    }

    function currentCaption() {
      var lines = captionLines();
      if (!lines.length) return '';
      if (mode.value !== 'lines' || lines.length === 1) return lines.join('\n');
      var dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      if (!dur) return lines[0];
      var idx = Math.min(lines.length - 1,
        Math.floor((video.currentTime / dur) * lines.length));
      return lines[idx];
    }

    function wrap(text, maxWidth) {
      var outLines = [];
      text.split('\n').forEach(function (para) {
        var words = para.split(/\s+/).filter(Boolean);
        if (!words.length) return;
        var line = words[0];
        for (var i = 1; i < words.length; i++) {
          var test = line + ' ' + words[i];
          if (ctx.measureText(test).width > maxWidth && line) {
            outLines.push(line);
            line = words[i];
          } else line = test;
        }
        outLines.push(line);
      });
      return outLines;
    }

    function drawFrame() {
      var w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      if (loaded && video.videoWidth) {
        ctx.drawImage(video, 0, 0, w, h);
      } else {
        ctx.fillStyle = '#42526b';
        ctx.font = '600 ' + Math.round(h * 0.035) + 'px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Upload a video to preview it here', w / 2, h / 2);
      }
      var text = currentCaption();
      if (!text) return;
      var fontPx = Math.max(16, Math.round(h * 0.055 * (H.num(size, 100) / 100)));
      ctx.font = '800 ' + fontPx + 'px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var lines = wrap(text, w * 0.88);
      var lineH = fontPx * 1.25;
      var blockH = lines.length * lineH;
      var cy;
      if (position.value === 'top') cy = h * 0.08 + blockH / 2;
      else if (position.value === 'center') cy = h / 2;
      else cy = h * 0.92 - blockH / 2;
      var maxW = 0;
      lines.forEach(function (l) { maxW = Math.max(maxW, ctx.measureText(l).width); });

      var padX = fontPx * 0.55, padY = fontPx * 0.32;
      if (style.value === 'box' || style.value === 'lightbox') {
        ctx.fillStyle = style.value === 'box' ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.88)';
        var bx = w / 2 - maxW / 2 - padX, by = cy - blockH / 2 - padY;
        var bw = maxW + padX * 2, bh = blockH + padY * 2, r = Math.min(18, bh / 2);
        ctx.beginPath();
        ctx.moveTo(bx + r, by);
        ctx.arcTo(bx + bw, by, bx + bw, by + bh, r);
        ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
        ctx.arcTo(bx, by + bh, bx, by, r);
        ctx.arcTo(bx, by, bx + bw, by, r);
        ctx.closePath();
        ctx.fill();
      }
      lines.forEach(function (l, i) {
        var y = cy - blockH / 2 + lineH * (i + 0.5);
        if (style.value === 'yellow' || style.value === 'outline') {
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(3, fontPx * 0.16);
          ctx.strokeStyle = 'rgba(0,0,0,0.9)';
          ctx.strokeText(l, w / 2, y);
        }
        ctx.fillStyle = style.value === 'yellow' ? '#fde047'
          : style.value === 'lightbox' ? '#0b1f3a' : '#ffffff';
        ctx.fillText(l, w / 2, y);
      });
    }

    function loop() {
      drawFrame();
      if (!video.paused && !video.ended) rafId = requestAnimationFrame(loop);
    }

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(f);
      loaded = false;
      video.src = objectUrl;
      video.style.display = 'block';
      resultVideo.style.display = 'none';
      H.out('Loading ' + f.name + '…');
    });

    video.addEventListener('loadedmetadata', function () {
      loaded = true;
      var vw = video.videoWidth || 1280, vh = video.videoHeight || 720;
      var scale = Math.min(1, 1280 / Math.max(vw, vh));
      canvas.width = Math.max(2, Math.round(vw * scale / 2) * 2);
      canvas.height = Math.max(2, Math.round(vh * scale / 2) * 2);
      drawFrame();
      var dur = isFinite(video.duration) ? Math.round(video.duration) : 0;
      H.out('Video ready: ' + vw + ' × ' + vh +
        (dur ? ', about ' + dur + ' seconds' : '') +
        '. Write your caption, press play to preview it on the picture below, ' +
        'then create the captioned video.');
    });
    video.addEventListener('error', function () {
      if (!file.files || !file.files[0]) return;
      loaded = false;
      H.out('This browser could not open that video. Please try an MP4 (H.264) or WebM file — ' +
        'some MOV/HEVC videos only play in Safari.');
      drawFrame();
    });
    ['play', 'seeked', 'timeupdate'].forEach(function (ev) {
      video.addEventListener(ev, function () {
        cancelAnimationFrame(rafId);
        loop();
      });
    });
    [caption, mode, style, size, position].forEach(function (el) {
      el.addEventListener('input', drawFrame);
      el.addEventListener('change', drawFrame);
    });
    drawFrame();

    function pickMime() {
      if (typeof MediaRecorder === 'undefined') return null;
      var cands = ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', 'video/mp4',
        'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      if (!MediaRecorder.isTypeSupported) return '';
      for (var i = 0; i < cands.length; i++) {
        try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; }
        catch (e) { /* try next */ }
      }
      return '';
    }

    H.btn('Create Captioned Video (Download)', function (b) {
      if (recording) {
        H.out('Recording is already running — please wait for it to finish.');
        return;
      }
      if (!loaded) {
        H.out('Please upload a video first, then write your caption.');
        return;
      }
      if (!captionLines().length) {
        H.out('Please write the caption text first.');
        return;
      }
      if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
        H.out('Your browser cannot record video. Please use the latest Chrome or Edge ' +
          'to create the captioned video.');
        return;
      }
      var mime = pickMime();
      var stream = canvas.captureStream(30);
      var hasAudio = false;
      try {
        var vs = video.captureStream ? video.captureStream()
          : (video.mozCaptureStream ? video.mozCaptureStream() : null);
        if (vs) {
          vs.getAudioTracks().forEach(function (t) {
            stream.addTrack(t);
            hasAudio = true;
          });
        }
      } catch (e) { /* picture-only recording */ }

      var rec;
      var opts = { videoBitsPerSecond: 8000000 };
      if (mime) opts.mimeType = mime;
      try { rec = new MediaRecorder(stream, opts); }
      catch (e1) {
        try { rec = new MediaRecorder(stream); }
        catch (e2) {
          H.out('Video recording could not start in this browser. Please try the latest Chrome or Edge.');
          return;
        }
      }

      var chunks = [];
      rec.ondataavailable = function (e) {
        if (e.data && e.data.size) chunks.push(e.data);
      };
      recording = true;
      b.disabled = true;
      var label = b.textContent;
      var dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      var tick = setInterval(function () {
        var pct = dur ? Math.min(100, Math.round(video.currentTime / dur * 100)) : 0;
        H.out('Recording captioned video… ' + pct + '% (' +
          Math.floor(video.currentTime) + 's' + (dur ? ' of ' + Math.round(dur) + 's' : '') +
          '). This runs in real time — keep this tab open and visible, and do not pause the video.');
      }, 300);

      function finish() {
        clearInterval(tick);
        recording = false;
        b.disabled = false;
        b.textContent = label;
        var type = rec.mimeType || mime || 'video/webm';
        var ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
        var blob = new Blob(chunks, { type: type });
        if (!blob.size) {
          H.out('The recording came out empty. Keep this tab visible for the whole video and try again.');
          return;
        }
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        resultUrl = URL.createObjectURL(blob);
        resultVideo.src = resultUrl;
        resultVideo.style.display = 'block';
        H.dl('captioned-video.' + ext, blob);
        H.out('Done — captioned-video.' + ext + ' downloaded (' +
          (blob.size / 1048576).toFixed(2) + ' MB, ' + canvas.width + ' × ' + canvas.height +
          (hasAudio ? ', with sound' : ', no sound track was available from this video/browser') +
          '). You can also play the result below. ' +
          (ext === 'mp4' ? '' : 'Your browser records WebM; TikTok, YouTube and Facebook accept WebM uploads.'));
      }
      rec.onstop = finish;
      video.onended = function () {
        drawFrame();
        setTimeout(function () { if (rec.state !== 'inactive') rec.stop(); }, 250);
      };

      H.out('Recording captioned video… 0%. This runs in real time, so it takes as long as ' +
        'the video itself. Keep this tab open and visible.');
      video.pause();
      video.currentTime = 0;
      var started = false;
      function begin() {
        if (started) return;
        started = true;
        rec.start(250);
        cancelAnimationFrame(rafId);
        loop();
        var p = video.play();
        if (p && p.catch) {
          p.catch(function () {
            if (rec.state !== 'inactive') rec.stop();
            H.out('The video could not start playing, so recording stopped. ' +
              'Press play on the video once, then try again.');
          });
        }
      }
      if (video.readyState >= 2 && video.currentTime === 0) begin();
      else {
        video.addEventListener('seeked', function once() {
          video.removeEventListener('seeked', once);
          begin();
        });
        setTimeout(begin, 1200); // safety net if 'seeked' already fired
      }
    });

    note(H, 'Please note: creating the video records it in real time, so a 60-second video takes ' +
      'about 60 seconds. Keep this tab open and visible while it records. The download is MP4 ' +
      'when your browser supports it, otherwise WebM. Very long or 4K videos are scaled to a ' +
      'maximum of 1280px on the long side so the recording stays smooth.');
  };

  /* ---------------- 4. Live Speech Caption ---------------- */

  TOOLS3['live-speech-caption'] = function (H) {
    note(H, 'Speak into your microphone and see live captions on screen, then download the ' +
      'transcript as an SRT subtitle file or plain text. Works best in Google Chrome on a ' +
      'computer or Android phone; Safari and Firefox do not support live speech recognition.');

    var lang = H.sel([
      ['en-US', 'English (US)'],
      ['en-GB', 'English (UK)'],
      ['ur-PK', 'Urdu (Pakistan) — اردو'],
      ['hi-IN', 'Hindi (India) — हिन्दी']
    ], 'en-US');
    H.field('Speaking language', lang);

    var status = document.createElement('p');
    status.style.cssText = 'margin:16px 0 8px;font-weight:700;color:#0b1f3a';
    status.textContent = 'Status: not started';
    H.app.appendChild(status);

    var liveBox = document.createElement('div');
    liveBox.style.cssText = 'min-height:96px;background:#0b1f3a;color:#fff;border-radius:14px;' +
      'padding:20px;font-size:26px;font-weight:700;line-height:1.45;text-align:center;' +
      'display:flex;align-items:center;justify-content:center;word-break:break-word';
    liveBox.textContent = 'Your live captions will appear here';
    H.app.appendChild(liveBox);

    var transcript = H.area('', 'Final recognised speech will collect here…');
    transcript.rows = 7;
    H.field('Transcript (you can edit it before downloading)', transcript);

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec = null;
    var listening = false;   // user wants captions on
    var startedAt = 0;       // Date.now() of first start
    var segmentStart = 0;    // elapsed seconds when current phrase began
    var segments = [];       // {start, end, text}
    var interim = '';
    var lastFinalAt = 0;

    function elapsed() {
      return startedAt ? (Date.now() - startedAt) / 1000 : 0;
    }

    function showLive() {
      var last = segments.length ? segments[segments.length - 1].text : '';
      var text = (interim || last || '').trim();
      liveBox.textContent = text || (listening
        ? 'Listening… start speaking'
        : 'Your live captions will appear here');
    }

    function syncTranscript() {
      transcript.value = segments.map(function (s) { return s.text; }).join('\n');
    }

    function errorMessage(code) {
      switch (code) {
        case 'not-allowed':
        case 'service-not-allowed':
          return 'Microphone permission was blocked. Click the lock / site-settings icon in ' +
            'your browser address bar, allow the microphone for this site, then press Start again.';
        case 'audio-capture':
          return 'No microphone was found. Connect a microphone (or check it is not muted / ' +
            'used by another app) and press Start again.';
        case 'no-speech':
          return 'No speech was heard. Move closer to the microphone and speak clearly.';
        case 'network':
          return 'The speech service could not be reached. Live captions in Chrome need an ' +
            'internet connection — check your connection and press Start again.';
        case 'language-not-supported':
          return 'That language is not supported by your browser speech service. ' +
            'Try English (US) or Urdu (Pakistan) in Google Chrome.';
        case 'aborted':
          return 'Listening was stopped.';
        default:
          return 'Speech recognition stopped (' + code + '). Please press Start to try again.';
      }
    }

    function makeRec() {
      var r = new SR();
      r.lang = lang.value;
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;
      r.onresult = function (e) {
        var inter = '';
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var res = e.results[i];
          var text = (res[0] && res[0].transcript || '').trim();
          if (!text) continue;
          if (res.isFinal) {
            var end = Math.max(elapsed(), segmentStart + 0.5);
            segments.push({ start: segmentStart, end: end, text: text });
            segmentStart = end;
            lastFinalAt = Date.now();
            syncTranscript();
          } else {
            inter += (inter ? ' ' : '') + text;
          }
        }
        if (inter && !interim) segmentStart = Math.max(lastFinalAt ? elapsed() : 0, segmentStart);
        interim = inter;
        showLive();
      };
      r.onerror = function (e) {
        var code = e && e.error ? e.error : 'unknown';
        if (code === 'no-speech' && listening) {
          status.textContent = 'Status: listening — no speech heard yet, keep speaking';
          return; // onend will restart us
        }
        if (code === 'aborted' && !listening) return;
        listening = false;
        status.textContent = 'Status: stopped';
        H.out(errorMessage(code));
        showLive();
      };
      r.onend = function () {
        interim = '';
        if (listening) {
          // Chrome stops recognition after pauses; restart to keep captions live.
          try { r.start(); return; }
          catch (e) { /* fall through to stopped state */ }
          listening = false;
          status.textContent = 'Status: stopped — press Start to continue';
        } else {
          status.textContent = segments.length
            ? 'Status: stopped — ' + segments.length + ' caption line' +
              (segments.length === 1 ? '' : 's') + ' captured'
            : 'Status: stopped';
        }
        showLive();
      };
      return r;
    }

    H.btn('Start Live Captions', function () {
      if (!SR) {
        H.out('Live speech captions are not supported in this browser. Please open this page ' +
          'in Google Chrome (computer or Android) and allow microphone access when asked.');
        status.textContent = 'Status: speech recognition not supported in this browser';
        return;
      }
      if (listening) {
        H.out('Live captions are already running — just start speaking.');
        return;
      }
      if (!startedAt) { startedAt = Date.now(); segmentStart = 0; }
      else if (!segments.length) { startedAt = Date.now(); segmentStart = 0; }
      rec = makeRec();
      listening = true;
      try {
        rec.start();
      } catch (e) {
        listening = false;
        H.out('Captions could not start. Please wait a second and press Start again, ' +
          'and make sure no other tab is using the microphone.');
        return;
      }
      status.textContent = 'Status: listening in ' +
        lang.options[lang.selectedIndex].text + ' — speak now';
      H.out('Listening… speak clearly near the microphone. Final lines are added to the ' +
        'transcript below with timings, ready to download as SRT.');
      showLive();
    });

    H.btn('Stop', function () {
      if (!listening && !rec) {
        H.out('Captions are not running.');
        return;
      }
      listening = false;
      interim = '';
      if (rec) { try { rec.stop(); } catch (e) { /* already stopped */ } }
      status.textContent = segments.length
        ? 'Status: stopped — ' + segments.length + ' caption line' +
          (segments.length === 1 ? '' : 's') + ' captured'
        : 'Status: stopped';
      H.out(segments.length
        ? 'Stopped. Check the transcript, edit anything wrong, then download it as SRT or TXT.'
        : 'Stopped. No speech was captured — check the microphone and language, then try again.');
      showLive();
    }, true);

    H.btn('Download SRT Subtitles', function () {
      var edited = transcript.value.split('\n').map(function (l) { return l.trim(); })
        .filter(Boolean);
      if (!edited.length) {
        H.out('Nothing to download yet — start the captions and speak first, ' +
          'or type the transcript in the box.');
        return;
      }
      var cues;
      if (segments.length === edited.length) {
        cues = segments.map(function (s, i) {
          return { start: s.start, end: Math.max(s.end, s.start + 0.5), text: edited[i] };
        });
      } else {
        // Transcript was edited/typed by hand: space lines 3 seconds apart.
        cues = edited.map(function (text, i) {
          return { start: i * 3, end: i * 3 + 3, text: text };
        });
      }
      H.dlText('live-captions.srt', cuesToSrt(cues), 'application/x-subrip;charset=utf-8');
      H.out('Done — live-captions.srt downloaded with ' + cues.length +
        ' timed caption' + (cues.length === 1 ? '' : 's') + '.');
    });

    H.btn('Download TXT Transcript', function () {
      var text = transcript.value.trim();
      if (!text) {
        H.out('Nothing to download yet — start the captions and speak first.');
        return;
      }
      H.dlText('live-captions.txt', text + '\n');
      H.out('Done — live-captions.txt is downloading.');
    }, true);

    H.copyBtn(function () { return transcript.value.trim(); });

    H.btn('Clear Transcript', function () {
      segments = [];
      interim = '';
      startedAt = 0;
      segmentStart = 0;
      transcript.value = '';
      status.textContent = 'Status: cleared — press Start for a new session';
      H.out('Transcript cleared.');
      showLive();
    }, true);

    lang.addEventListener('change', function () {
      if (listening) {
        H.out('Language will apply next time you press Start. Press Stop, then Start, ' +
          'to switch language now.');
      }
    });

    if (!SR) {
      status.textContent = 'Status: speech recognition not supported in this browser';
      H.out('Live speech captions need the Web Speech API, which this browser does not ' +
        'provide. Please use Google Chrome on a computer or Android phone for this tool.');
    }

    note(H, 'Note: recognition is done by your browser speech service (in Chrome this uses ' +
      'Google servers and needs internet), so accuracy depends on your microphone, accent and ' +
      'background noise. Always read through the transcript before publishing it as subtitles.');
  };

  /* ---------------- 5. Caption & Hashtag Generator ---------------- */

  TOOLS3['caption-hashtag-generator'] = function (H) {
    note(H, 'Enter your video topic, pick the platform and tone, and get ready-to-post captions ' +
      'with matching hashtags. Copy one, or copy the full list. Edit the words so they sound ' +
      'like you before posting.');

    var topic = H.inp('text', '', 'e.g. easy chicken biryani recipe');
    H.field('Video topic', topic);

    var keywords = H.inp('text', '', 'e.g. homemade, spicy, family dinner (optional)');
    H.field('Extra keywords (comma separated, optional)', keywords);

    var platform = H.sel([
      ['tiktok', 'TikTok'],
      ['reels', 'Instagram Reels'],
      ['shorts', 'YouTube Shorts'],
      ['facebook', 'Facebook'],
      ['linkedin', 'LinkedIn'],
      ['x', 'X (Twitter)']
    ], 'tiktok');
    H.field('Platform', platform);

    var tone = H.sel([
      ['engaging', 'Engaging (questions & comments)'],
      ['funny', 'Funny / light'],
      ['educational', 'Educational / how-to'],
      ['motivational', 'Motivational'],
      ['professional', 'Professional / business']
    ], 'engaging');
    H.field('Tone', tone);

    var listBox = document.createElement('div');
    listBox.style.cssText = 'margin-top:18px;display:grid;gap:12px';
    H.app.appendChild(listBox);

    var generated = [];

    function titleCase(s) {
      return s.replace(/\w\S*/g, function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      });
    }

    function tag(word) {
      var t = String(word || '').replace(/[^a-zA-Z0-9 ]+/g, ' ').trim()
        .split(/\s+/).map(function (w) {
          return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        }).join('');
      return t ? '#' + t : '';
    }

    var PLATFORM_TAGS = {
      tiktok: ['#fyp', '#foryou', '#viralvideo', '#tiktokmademebuyit'],
      reels: ['#reels', '#reelsinstagram', '#explorepage', '#instagood'],
      shorts: ['#shorts', '#youtubeshorts', '#shortsvideo'],
      facebook: ['#facebookreels', '#watchthis', '#community'],
      linkedin: ['#leadership', '#growth', '#insights'],
      x: ['#video', '#mustwatch']
    };
    var PLATFORM_TAG_COUNT = { tiktok: 8, reels: 10, shorts: 5, facebook: 6, linkedin: 4, x: 3 };

    function buildTags(topicText, kwList) {
      var tags = [];
      function add(t) {
        if (t && tags.indexOf(t) < 0) tags.push(t);
      }
      add(tag(topicText));
      topicText.split(/\s+/).filter(function (w) { return w.length > 3; })
        .forEach(function (w) { add(tag(w)); });
      kwList.forEach(function (k) { add(tag(k)); });
      (PLATFORM_TAGS[platform.value] || []).forEach(add);
      ['#trending', '#learnontiktok', '#howto', '#tips', '#daily'].forEach(add);
      return tags.slice(0, PLATFORM_TAG_COUNT[platform.value] || 8);
    }

    function templates(t, T) {
      var byTone = {
        engaging: [
          'POV: you finally tried ' + t + ' — and it actually worked. Would you try this?',
          'Stop scrolling. This ' + t + ' trick changes everything. Save it for later!',
          'Nobody talks about this side of ' + t + '… watch till the end.',
          'Rate this ' + t + ' from 1–10 in the comments. Be honest!',
          'I wish someone had shown me this ' + t + ' video a year ago.',
          'Three seconds in and you will see why everyone is talking about ' + t + '.',
          'Tag someone who needs to see this ' + t + ' video today.',
          'Day 1 of sharing ' + t + ' until it reaches the right people.',
          'The ending of this ' + t + ' video surprised even me.',
          'Questions about ' + t + '? Drop them below — I reply to every comment.'
        ],
        funny: [
          'Me: I will just watch one ' + t + ' video. Also me, 40 videos later…',
          'Tell me you love ' + t + ' without telling me you love ' + t + '.',
          'When the ' + t + ' plan works on the first try. Suspicious.',
          'Nobody: … Absolutely nobody: … Me posting about ' + t + ' again.',
          'This ' + t + ' moment lives in my head rent-free now.',
          'Expectation vs reality: ' + t + ' edition.',
          'If ' + t + ' was an Olympic sport, this would be gold.',
          'Warning: this ' + t + ' video may cause uncontrollable smiling.',
          'POV: the ' + t + ' instructions said "easy" — it was not easy.',
          'Send this to the friend who is obsessed with ' + t + '.'
        ],
        educational: [
          T + ' explained in under a minute — save this for later.',
          '5 things beginners get wrong about ' + t + ' (number 3 is the big one).',
          'Step by step: how to do ' + t + ' the right way.',
          'The simple ' + t + ' method nobody teaches you.',
          'Before you start ' + t + ', watch this first.',
          T + ' basics: everything you need in one short video.',
          'Common ' + t + ' mistakes — and the easy fix for each one.',
          'Learn ' + t + ' faster with this one small change.',
          'What the experts know about ' + t + ' that beginners do not.',
          'Part 1 of my ' + t + ' series. Follow so you do not miss part 2.'
        ],
        motivational: [
          'Your ' + t + ' journey starts with one small step today.',
          'Nobody claps at the beginning. Keep going with ' + t + ' anyway.',
          'One year from now you will wish you had started ' + t + ' today.',
          'Small daily progress in ' + t + ' beats waiting for motivation.',
          'They laughed at the dream. Now ' + t + ' is the proof.',
          'Discipline is choosing ' + t + ' even on the hard days.',
          'Your only competition in ' + t + ' is who you were yesterday.',
          'Start messy, start scared — just start ' + t + '.',
          'Every expert in ' + t + ' was once a beginner who refused to quit.',
          'This is your sign to take ' + t + ' seriously.'
        ],
        professional: [
          'How we approach ' + t + ' — and the results it drives.',
          T + ': key lessons from real client work.',
          'A practical look at ' + t + ' for growing teams.',
          'What changed when we rethought our ' + t + ' process.',
          'Three ' + t + ' principles that consistently deliver.',
          'Sharing our ' + t + ' framework — questions welcome.',
          'The business case for investing in ' + t + ' this year.',
          'Behind the scenes: ' + t + ' done properly.',
          'Common ' + t + ' challenges, and how we solve them.',
          'If ' + t + ' is on your roadmap, this is worth 60 seconds.'
        ]
      };
      return byTone[tone.value] || byTone.engaging;
    }

    function copyText(text, btnEl) {
      function done() {
        if (!btnEl) return;
        var old = btnEl.textContent;
        btnEl.textContent = 'Copied!';
        setTimeout(function () { btnEl.textContent = old; }, 1500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else fallback();
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        } catch (e) { /* clipboard unavailable */ }
        done();
      }
    }

    function generate() {
      var t = topic.value.trim().replace(/\s+/g, ' ');
      if (!t) {
        generated = [];
        listBox.innerHTML = '';
        H.out('Please enter your video topic first — for example "easy chicken biryani recipe" ' +
          'or "morning workout for beginners".');
        topic.focus();
        return false;
      }
      var kwList = keywords.value.split(',').map(function (k) { return k.trim(); })
        .filter(Boolean);
      var tags = buildTags(t, kwList);
      var tagLine = tags.join(' ');
      var caps = templates(t, titleCase(t));
      // Rotate the template order a little each run so "Generate" again feels fresh.
      var shift = Math.floor(Math.random() * caps.length);
      caps = caps.slice(shift).concat(caps.slice(0, shift));
      generated = caps.map(function (c) { return c + '\n' + tagLine; });

      listBox.innerHTML = '';
      generated.forEach(function (full, i) {
        var card = document.createElement('div');
        card.style.cssText = 'border:1px solid #d7e0ee;border-radius:12px;padding:14px 16px;' +
          'background:#f8fafc';
        var p = document.createElement('p');
        p.style.cssText = 'margin:0 0 6px;line-height:1.55;color:#0b1f3a;white-space:pre-wrap;word-break:break-word';
        p.textContent = full;
        var meta = document.createElement('div');
        meta.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap';
        var count = document.createElement('span');
        count.style.cssText = 'font-size:13px;color:#64748b';
        count.textContent = full.length + ' characters';
        var copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'act ghost';
        copy.textContent = 'Copy Caption ' + (i + 1);
        copy.addEventListener('click', function () { copyText(full, copy); });
        meta.appendChild(copy);
        meta.appendChild(count);
        card.appendChild(p);
        card.appendChild(meta);
        listBox.appendChild(card);
      });

      var platName = platform.options[platform.selectedIndex].text;
      H.out(generated.length + ' captions ready for ' + platName + ' with ' + tags.length +
        ' hashtags each (' + tagLine + '). Copy the one you like, or copy the full list below. ' +
        'Press Generate again for a different order.');
      return true;
    }

    H.btn('Generate Captions & Hashtags', function () { generate(); });

    H.copyBtn(function () {
      if (!generated.length && !generate()) return '';
      return generated.join('\n\n');
    });

    topic.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') generate();
    });

    note(H, 'Hashtags are built from your topic and keywords plus common platform tags — they are ' +
      'suggestions, not a promise of views. Keep only the tags that truly match your video; ' +
      'irrelevant tags can hurt reach. On YouTube Shorts, keep #shorts in the title or description.');
  };
})();
