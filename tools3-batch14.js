// Shahid Digital Tools — Batch 14: 3D tools (TOOLS3).
// Real canvas 3D effects: layered extrusion, shaded rotating cube/sphere/star,
// mouse/touch tilt parallax. Video via canvas.captureStream + MediaRecorder
// (MP4 when the browser supports it, otherwise WebM). Nothing is uploaded.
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

  function colorField(H, label, val) {
    var i = H.inp('color', val);
    i.style.cssText = 'width:84px;height:42px;padding:2px;cursor:pointer';
    H.field(label, i);
    return i;
  }

  function hexRgb(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) n = 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // factor < 1 darkens, > 1 lightens (towards white).
  function shade(hex, factor, alpha) {
    var c = hexRgb(hex), r, g, b;
    if (factor <= 1) { r = c[0] * factor; g = c[1] * factor; b = c[2] * factor; }
    else {
      var t = Math.min(1, factor - 1);
      r = c[0] + (255 - c[0]) * t; g = c[1] + (255 - c[1]) * t; b = c[2] + (255 - c[2]) * t;
    }
    return 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' +
      (alpha == null ? 1 : alpha) + ')';
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function makeCanvas(H, w, h) {
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    H.preview(cv);
    return cv;
  }

  function paintBg(ctx, w, h, color) {
    var g = ctx.createRadialGradient(w / 2, h * 0.38, 60, w / 2, h / 2, Math.max(w, h) * 0.75);
    g.addColorStop(0, shade(color, 1.35));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, 0.55));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function groundShadow(ctx, cx, cy, rx, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.22);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(0,0,0,' + alpha + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Layered-extrusion 3D text centred on (cx, cy). dirX/dirY = extrusion
  // direction per layer (unit-ish), depth = number of layers.
  function draw3DText(ctx, text, cx, cy, fontPx, family, face, side, depth, dirX, dirY) {
    ctx.save();
    ctx.font = '900 ' + fontPx + 'px ' + family;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    // Soft cast shadow from the deepest layer.
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = fontPx * 0.18;
    ctx.shadowOffsetX = dirX * depth * 0.7;
    ctx.shadowOffsetY = Math.abs(dirY) * depth * 0.7 + fontPx * 0.08;
    ctx.fillStyle = shade(side, 0.5);
    ctx.fillText(text, cx + dirX * depth, cy + dirY * depth);
    ctx.restore();
    // Extrusion layers, darkest at the back.
    var layers = Math.max(0, Math.round(depth));
    for (var i = layers; i >= 1; i--) {
      var f = layers ? 0.35 + 0.55 * (1 - i / layers) : 1;
      ctx.fillStyle = shade(side, f);
      ctx.fillText(text, cx + dirX * i, cy + dirY * i);
    }
    // Face with a vertical light gradient + outline + top shine.
    var g = ctx.createLinearGradient(0, cy - fontPx * 0.55, 0, cy + fontPx * 0.55);
    g.addColorStop(0, shade(face, 1.55));
    g.addColorStop(0.45, face);
    g.addColorStop(1, shade(face, 0.72));
    ctx.fillStyle = g;
    ctx.fillText(text, cx, cy);
    ctx.lineWidth = Math.max(1.5, fontPx * 0.022);
    ctx.strokeStyle = shade(face, 0.45, 0.85);
    ctx.strokeText(text, cx, cy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - ctx.measureText(text).width / 2 - 4, cy - fontPx * 0.55,
      ctx.measureText(text).width + 8, fontPx * 0.34);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillText(text, cx, cy - fontPx * 0.012);
    ctx.restore();
    ctx.restore();
  }

  function fitFontPx(ctx, text, family, maxWidth, maxPx) {
    var px = maxPx;
    ctx.font = '900 ' + px + 'px ' + family;
    var w = ctx.measureText(text).width;
    if (w > maxWidth && w > 0) px = Math.max(18, Math.floor(px * maxWidth / w));
    return px;
  }

  function pickMime() {
    if (typeof MediaRecorder === 'undefined') return null;
    var cands = ['video/mp4;codecs="avc1.42E01E"', 'video/mp4',
      'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    if (!MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) { /* next */ }
    }
    return '';
  }

  // Records the live canvas for `seconds` in real time, then downloads it.
  // onStart/onEnd let the caller lock controls / drive a scripted animation.
  function recordCanvas(H, canvas, seconds, baseName, btnEl, onStart, onEnd) {
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      H.out('Your browser cannot record video from a canvas. Please use the latest Chrome or Edge, or download the PNG instead.');
      return;
    }
    var mime = pickMime();
    var stream = canvas.captureStream(30);
    var opts = { videoBitsPerSecond: 8000000 };
    if (mime) opts.mimeType = mime;
    var rec;
    try { rec = new MediaRecorder(stream, opts); }
    catch (e) {
      try { rec = new MediaRecorder(stream); } catch (e2) {
        H.out('Video recording could not start in this browser. Please try the latest Chrome or Edge, or download the PNG instead.');
        return;
      }
    }
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    var label = btnEl ? btnEl.textContent : '';
    if (btnEl) btnEl.disabled = true;
    if (onStart) onStart();
    var t0 = Date.now();
    var tick = setInterval(function () {
      var pct = Math.min(100, Math.round((Date.now() - t0) / (seconds * 10)));
      H.out('Recording video… ' + pct + '% — keep this tab open and visible until it finishes.');
    }, 200);
    rec.onstop = function () {
      clearInterval(tick);
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = label; }
      if (onEnd) onEnd();
      var type = rec.mimeType || mime || 'video/webm';
      var ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
      var blob = new Blob(chunks, { type: type });
      if (!blob.size) {
        H.out('The recording came out empty. Keep this tab visible and try again, or download the PNG instead.');
        return;
      }
      H.dl(baseName + '.' + ext, blob);
      H.out('Done — your ' + seconds + '-second video downloaded as ' + baseName + '.' + ext +
        ' (' + (blob.size / 1048576).toFixed(2) + ' MB, ' + ext.toUpperCase() +
        (ext === 'mp4' ? '' : ' — your browser records WebM instead of MP4') + ').');
    };
    H.out('Recording video… 0% — keep this tab open and visible until it finishes.');
    rec.start(250);
    setTimeout(function () { if (rec.state !== 'inactive') rec.stop(); }, seconds * 1000);
  }

  var VIDEO_NOTE = 'Video is recorded in real time, so it takes as long as the clip itself. ' +
    'Keep this tab open and visible while recording. Format: MP4 if your browser supports it, otherwise WebM.';

  /* ---------------- 1. 3D Text Maker ---------------- */

  TOOLS3['3d-text-maker'] = function (H) {
    note(H, 'Type your text, pick colours, and move the depth and angle sliders — the 3D preview updates live. Then download it as a PNG.');
    var text = H.inp('text', '3D TEXT', 'Type your text');
    H.field('Text', text);
    var font = H.sel([
      ['"Arial Black", Arial, sans-serif', 'Arial Black (bold)'],
      ['Impact, "Arial Black", sans-serif', 'Impact (tall)'],
      ['Georgia, "Times New Roman", serif', 'Georgia (serif)'],
      ['Verdana, Geneva, sans-serif', 'Verdana (wide)'],
      ['"Courier New", monospace', 'Courier (typewriter)']
    ]);
    H.field('Font', font);
    var face = colorField(H, 'Text colour', '#f97316');
    var side = colorField(H, '3D depth colour', '#7c2d12');
    var bg = colorField(H, 'Background colour', '#0b1f3a');
    var transparentWrap = document.createElement('label');
    transparentWrap.style.cssText = 'display:flex;gap:8px;align-items:center;margin:4px 0 8px;font-weight:600;color:#0b1f3a;cursor:pointer';
    var transparent = H.inp('checkbox');
    transparentWrap.appendChild(transparent);
    transparentWrap.appendChild(document.createTextNode('Transparent background (PNG only)'));
    H.app.appendChild(transparentWrap);
    var depth = slider(H, '3D depth', 0, 60, 26, 1, ' px');
    var angle = slider(H, 'Depth angle', -180, 180, 38, 1, '°');
    var size = slider(H, 'Text size', 40, 260, 170, 2, ' px');

    var cv = makeCanvas(H, 1280, 720);
    var ctx = cv.getContext('2d');

    function draw() {
      var t = (text.value || '').trim() || '3D TEXT';
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!transparent.checked) paintBg(ctx, cv.width, cv.height, bg.value);
      var rad = H.num(angle, 38) * Math.PI / 180;
      var dirX = Math.cos(rad), dirY = Math.sin(rad);
      var d = H.num(depth, 26);
      var px = fitFontPx(ctx, t, font.value, cv.width - 160 - Math.abs(dirX) * d * 2, H.num(size, 170));
      // Centre the whole extruded block, not just the face.
      var cx = cv.width / 2 - dirX * d / 2;
      var cy = cv.height / 2 - dirY * d / 2;
      if (!transparent.checked) groundShadow(ctx, cv.width / 2, cy + px * 0.85, px * 2.1, 0.35);
      draw3DText(ctx, t, cx, cy, px, font.value, face.value, side.value, d, dirX, dirY);
    }

    [text, font, face, side, bg, transparent, depth, angle, size].forEach(function (el) {
      el.addEventListener('input', draw);
      el.addEventListener('change', draw);
    });
    draw();

    H.btn('Download PNG', function () {
      draw();
      H.canvasDL(cv, '3d-text.png');
      H.out('Your 3D text PNG (1280 × 720' + (transparent.checked ? ', transparent background' : '') + ') is downloading.');
    });
    note(H, 'Tip: a bigger depth and an angle around 30–45° gives the classic 3D look. ' +
      'Long text automatically shrinks to fit the picture.');
  };

  /* ---------------- 2. 3D Animation Maker ---------------- */

  function starPath(ctx, cx, cy, outer, inner, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = rot + i * Math.PI / 5 - Math.PI / 2;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawCube(ctx, cx, cy, size, rotY, rotX, color) {
    var v = [];
    [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) {
      v.push([x, y, z]);
    }); }); });
    // v index: x-major, then y, then z. Faces as [indices, normal].
    var faces = [
      [[1, 3, 7, 5], [0, 0, 1]], [[0, 4, 6, 2], [0, 0, -1]],
      [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]],
      [[4, 5, 7, 6], [1, 0, 0]], [[0, 2, 3, 1], [-1, 0, 0]]
    ];
    function rot(p) {
      var x = p[0], y = p[1], z = p[2];
      var x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
      var z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
      var y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
      var z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
      return [x1, y2, z2];
    }
    var pts = v.map(function (p) {
      var r = rot(p);
      var persp = 3.2 / (3.2 - r[2] * 0.55);
      return { x: cx + r[0] * size * persp, y: cy + r[1] * size * persp, z: r[2] };
    });
    var drawn = faces.map(function (f) {
      var n = rot(f[1]);
      var avgZ = f[0].reduce(function (s, i) { return s + pts[i].z; }, 0) / 4;
      return { idx: f[0], nz: n[2], nx: n[0], ny: n[1], avgZ: avgZ };
    }).filter(function (f) { return f.nz > 0.02; })
      .sort(function (a, b) { return a.avgZ - b.avgZ; });
    drawn.forEach(function (f) {
      // Light from upper-left-front.
      var light = 0.45 + 0.75 * Math.max(0, f.nz * 0.8 - f.nx * 0.35 - f.ny * 0.45);
      ctx.beginPath();
      f.idx.forEach(function (i, k) {
        if (k === 0) ctx.moveTo(pts[i].x, pts[i].y); else ctx.lineTo(pts[i].x, pts[i].y);
      });
      ctx.closePath();
      ctx.fillStyle = shade(color, Math.min(1.5, light));
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = shade(color, 0.4, 0.9);
      ctx.stroke();
    });
  }

  function drawSphere(ctx, cx, cy, r, rot, color) {
    var g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r * 1.15);
    g.addColorStop(0, shade(color, 1.7));
    g.addColorStop(0.45, color);
    g.addColorStop(1, shade(color, 0.35));
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.lineWidth = 2.5;
    // Rotating longitude lines give the spinning-globe 3D feel.
    for (var i = 0; i < 6; i++) {
      var phase = rot + i * Math.PI / 6;
      var rx = Math.abs(Math.cos(phase)) * r;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.12 + 0.3 * Math.abs(Math.sin(phase))) + ')';
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx), r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    [-0.55, 0, 0.55].forEach(function (f) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + f * r, r * Math.sqrt(1 - f * f), r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Specular highlight.
    var hg = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.48, 0, cx - r * 0.42, cy - r * 0.48, r * 0.55);
    hg.addColorStop(0, 'rgba(255,255,255,0.75)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = shade(color, 0.45, 0.8); ctx.stroke();
  }

  TOOLS3['3d-animation-maker'] = function (H) {
    note(H, 'Pick text or a 3D shape, choose how it moves, watch the live preview, then download it as a video.');
    var subject = H.sel([
      ['text', '3D text'], ['cube', '3D cube'], ['sphere', '3D sphere (ball)'], ['star', '3D star']
    ]);
    H.field('What to animate', subject);
    var text = H.inp('text', 'WOW!', 'Text (for 3D text)');
    H.field('Text', text);
    var anim = H.sel([
      ['rotate', 'Rotate (3D turn)'], ['bounce', 'Bounce'], ['spin', 'Spin (round and round)']
    ]);
    H.field('Animation', anim);
    var color = colorField(H, 'Colour', '#f97316');
    var bg = colorField(H, 'Background colour', '#0b1f3a');
    var speed = slider(H, 'Speed', 1, 10, 4, 1, '');
    var duration = slider(H, 'Video length', 2, 15, 5, 1, ' seconds');

    var cv = makeCanvas(H, 1280, 720);
    var ctx = cv.getContext('2d');
    var start = performance.now();

    function frame(now) {
      var t = (now - start) / 1000;
      var sp = H.num(speed, 4) * 0.45; // radians-ish per second factor
      var kind = anim.value, subj = subject.value;
      paintBg(ctx, cv.width, cv.height, bg.value);
      var cx = cv.width / 2, cy = cv.height / 2 - 20;
      var bounceH = 0, squash = 1, rotZ = 0, rotY = t * sp, shadowScale = 1, shadowAlpha = 0.4;

      if (kind === 'bounce') {
        var ph = Math.abs(Math.sin(t * sp * 1.6));
        bounceH = ph * 190;
        squash = 0.82 + 0.18 * Math.min(1, ph * 3); // squash near the ground
        rotY = Math.sin(t * sp * 0.8) * 0.7;
        shadowScale = 1.15 - ph * 0.45;
        shadowAlpha = 0.45 - ph * 0.25;
      } else if (kind === 'spin') {
        rotZ = t * sp * 1.4;
        rotY = Math.sin(t * sp) * 0.55;
      }
      var y = cy - bounceH;
      groundShadow(ctx, cx, cv.height / 2 + 235, 250 * shadowScale, shadowAlpha);

      ctx.save();
      ctx.translate(cx, y);
      ctx.rotate(rotZ);
      ctx.scale(1, squash);
      ctx.translate(-cx, -y);

      if (subj === 'cube') {
        drawCube(ctx, cx, y, 165, rotY, kind === 'spin' ? 0.35 : 0.5 + Math.sin(t * sp * 0.6) * 0.25, color.value);
      } else if (subj === 'sphere') {
        drawSphere(ctx, cx, y, 185, rotY, color.value);
      } else if (subj === 'star') {
        var flip = kind === 'rotate' ? Math.cos(rotY) : 1;
        ctx.save();
        ctx.translate(cx, y); ctx.scale(Math.max(-1, Math.min(1, flip)) || 0.05, 1); ctx.translate(-cx, -y);
        for (var i = 22; i >= 1; i--) {
          starPath(ctx, cx + i * 0.9, y + i * 0.9, 200, 86, 0);
          ctx.fillStyle = shade(color.value, 0.35 + 0.5 * (1 - i / 22));
          ctx.fill();
        }
        starPath(ctx, cx, y, 200, 86, 0);
        var sg = ctx.createLinearGradient(0, y - 200, 0, y + 200);
        sg.addColorStop(0, shade(color.value, 1.6));
        sg.addColorStop(0.5, color.value);
        sg.addColorStop(1, shade(color.value, 0.7));
        ctx.fillStyle = sg; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = shade(color.value, 0.45, 0.9); ctx.stroke();
        ctx.restore();
      } else {
        var txt = (text.value || '').trim() || 'WOW!';
        var family = '"Arial Black", Arial, sans-serif';
        var px = fitFontPx(ctx, txt, family, cv.width - 260, 230);
        if (kind === 'rotate') {
          // True Y-axis turn: width follows cos, extrusion swings with sin.
          var c = Math.cos(rotY), s = Math.sin(rotY);
          ctx.save();
          ctx.translate(cx, y);
          ctx.scale(Math.abs(c) < 0.06 ? (c < 0 ? -0.06 : 0.06) : c, 1);
          ctx.translate(-cx, -y);
          draw3DText(ctx, txt, cx, y, px, family, color.value, shade(color.value, 0.45),
            16 + Math.abs(s) * 26, s >= 0 ? 0.85 : -0.85, 0.5);
          ctx.restore();
        } else {
          draw3DText(ctx, txt, cx, y, px, family, color.value, shade(color.value, 0.45),
            24, 0.75, 0.66);
        }
      }
      ctx.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    H.btn('Download Video', function (b) {
      recordCanvas(H, cv, Math.round(H.num(duration, 5)), '3d-animation', b);
    });
    H.btn('Download PNG (current frame)', function () {
      H.canvasDL(cv, '3d-animation.png');
      H.out('PNG of the current frame is downloading.');
    }, true);
    note(H, VIDEO_NOTE);
  };

  /* ---------------- 3. 3D Photo Effect Maker ---------------- */

  TOOLS3['3d-photo-effect-maker'] = function (H) {
    note(H, 'Upload a photo, then move your mouse (or finger) over the preview — the photo tilts in 3D with parallax and shine. Download a PNG, or a short video of the tilt movement.');
    var file = H.fileIn('image/*');
    H.field('Your photo', file);
    var frameSel = H.sel([
      ['white', 'White frame'], ['gold', 'Gold frame'], ['dark', 'Dark frame'], ['none', 'No frame']
    ]);
    H.field('Frame', frameSel);
    var caption = H.inp('text', '', 'Optional caption, e.g. My Family');
    H.field('Caption text (optional)', caption);
    var bg = colorField(H, 'Background colour', '#0b1f3a');
    var depth = slider(H, '3D tilt strength', 0, 30, 16, 1, '');
    var duration = slider(H, 'Video length', 2, 8, 4, 1, ' seconds');

    var cv = makeCanvas(H, 1280, 960);
    cv.style.touchAction = 'none';
    cv.style.cursor = 'grab';
    var ctx = cv.getContext('2d');
    var img = null;
    var target = { x: 0, y: 0 };   // -1..1
    var current = { x: 0, y: 0 };
    var recording = null;          // {t0, seconds} while a video is being made

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      H.loadImg(f).then(function (im) {
        img = im;
        H.out('Photo loaded. Move your mouse or finger over the preview to tilt it, then download a PNG or video.');
      }).catch(function (e) { H.out(e.message || 'Could not open this image.'); });
    });

    function pointerTilt(e) {
      var r = cv.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      target.x = Math.max(-1, Math.min(1, px * 2 - 1));
      target.y = Math.max(-1, Math.min(1, py * 2 - 1));
    }
    cv.addEventListener('pointermove', pointerTilt);
    cv.addEventListener('pointerdown', pointerTilt);
    cv.addEventListener('pointerleave', function () { target.x = 0; target.y = 0; });
    cv.addEventListener('pointerup', function () { target.x = 0; target.y = 0; });

    function drawDemoScene(x, y, w, h, parX, parY) {
      // Built-in demo picture so the effect can be tried before uploading.
      var g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.6, '#e0f2fe'); g.addColorStop(1, '#bbf7d0');
      ctx.fillStyle = g; ctx.fillRect(x - 30, y - 30, w + 60, h + 60);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(x + w * 0.78 + parX * 0.4, y + h * 0.24 + parY * 0.4, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(x - 30, y + h); ctx.lineTo(x + w * 0.32 + parX, y + h * 0.34);
      ctx.lineTo(x + w * 0.62, y + h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y + h); ctx.lineTo(x + w * 0.68 + parX * 1.4, y + h * 0.46);
      ctx.lineTo(x + w + 30, y + h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(11,31,58,0.75)';
      ctx.font = '700 34px Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Upload your photo above', x + w / 2, y + h * 0.86);
    }

    function draw() {
      if (recording) {
        var p = (performance.now() - recording.t0) / (recording.seconds * 1000);
        target.x = Math.sin(p * Math.PI * 2);
        target.y = Math.sin(p * Math.PI * 4) * 0.55;
      }
      current.x += (target.x - current.x) * 0.09;
      current.y += (target.y - current.y) * 0.09;
      var strength = H.num(depth, 16);
      var tiltY = current.x * strength * Math.PI / 180;  // left-right tilt
      var tiltX = current.y * strength * Math.PI / 180;  // up-down tilt

      paintBg(ctx, cv.width, cv.height, bg.value);
      // Parallax background blobs move opposite to the tilt.
      [[220, 180, 150, '#f97316'], [1080, 240, 110, '#38bdf8'], [980, 800, 170, '#f97316'], [260, 820, 90, '#38bdf8']]
        .forEach(function (b) {
          ctx.fillStyle = shade(b[3], 1, 0.16);
          ctx.beginPath();
          ctx.arc(b[0] - current.x * 34, b[1] - current.y * 34, b[2], 0, Math.PI * 2);
          ctx.fill();
        });

      var cardW = 880, cardH = 640;
      var cap = (caption.value || '').trim();
      var frameW = frameSel.value === 'none' ? 0 : 26;
      var capH = cap ? 92 : 0;
      var cx = cv.width / 2, cy = cv.height / 2 - capH / 2;

      // Layered shadow, offset against the tilt for depth.
      for (var s = 3; s >= 1; s--) {
        ctx.save();
        ctx.translate(cx - current.x * 26 * s, cy + 34 + s * 10 - current.y * 18 * s);
        ctx.transform(Math.cos(tiltY), Math.sin(tiltY) * 0.16, -Math.sin(tiltX) * 0.16, Math.cos(tiltX), 0, 0);
        roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH + capH, 26);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.1 + 0.07 * s) + ')';
        ctx.fill();
        ctx.restore();
      }

      // The card itself, perspective-tilted.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.transform(Math.cos(tiltY), Math.sin(tiltY) * 0.16, -Math.sin(tiltX) * 0.16, Math.cos(tiltX), 0, 0);

      var frameColors = { white: '#ffffff', gold: '#d4a017', dark: '#1f2937', none: '#ffffff' };
      roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH + capH, 26);
      ctx.fillStyle = frameColors[frameSel.value] || '#ffffff';
      ctx.fill();

      var ix = -cardW / 2 + frameW, iy = -cardH / 2 + frameW;
      var iw = cardW - frameW * 2, ih = cardH - frameW * 2;
      ctx.save();
      roundRect(ctx, ix, iy, iw, ih, 16);
      ctx.clip();
      var parX = current.x * 26, parY = current.y * 26;
      if (img) {
        // Cover-fit, drawn slightly larger and shifted = inner parallax.
        var scale = Math.max((iw + 64) / img.naturalWidth, (ih + 64) / img.naturalHeight);
        var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
        ctx.drawImage(img, ix + (iw - dw) / 2 - parX, iy + (ih - dh) / 2 - parY, dw, dh);
      } else {
        drawDemoScene(ix, iy, iw, ih, -parX, -parY);
      }
      // Moving gloss that follows the tilt.
      var gloss = ctx.createLinearGradient(ix - iw * 0.4 + current.x * iw * 0.7, iy,
        ix + iw * 0.5 + current.x * iw * 0.7, iy + ih);
      gloss.addColorStop(0, 'rgba(255,255,255,0)');
      gloss.addColorStop(0.5, 'rgba(255,255,255,' + (0.1 + Math.abs(current.x) * 0.22) + ')');
      gloss.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gloss;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.restore();

      if (cap) {
        ctx.fillStyle = frameSel.value === 'dark' ? '#ffffff' : '#0b1f3a';
        var px = fitFontPx(ctx, cap, 'Georgia, serif', cardW - 120, 52);
        ctx.font = '700 ' + px + 'px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cap, 0, cardH / 2 + capH / 2 - 4);
      }
      // Card edge highlight on the side facing the light.
      roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH + capH, 26);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + Math.abs(current.x) * 0.4) + ')';
      ctx.stroke();
      ctx.restore();

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

    H.btn('Download PNG', function () {
      H.canvasDL(cv, '3d-photo.png');
      H.out(img ? 'Your 3D photo PNG (1280 × 960) is downloading.'
        : 'PNG downloaded with the demo picture — upload your own photo above for your picture.');
    });
    H.btn('Download Video (tilt movement)', function (b) {
      var secs = Math.round(H.num(duration, 4));
      recordCanvas(H, cv, secs, '3d-photo', b,
        function () { recording = { t0: performance.now(), seconds: secs }; },
        function () { recording = null; target.x = 0; target.y = 0; });
    }, true);
    note(H, VIDEO_NOTE + ' During the video the photo tilts by itself, so you do not need to move the mouse.');
  };
})();
