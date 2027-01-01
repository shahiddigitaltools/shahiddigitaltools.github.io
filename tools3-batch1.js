// Shahid Digital Tools — Batch 1 (20 tools). All processing runs in the browser; files are not uploaded.
window.TOOLS3 = window.TOOLS3 || {};
(function () {
'use strict';
var TOOLS3 = window.TOOLS3;

/* ---------- shared helpers ---------- */
function kb(b) { if (b < 1024) return b + ' B'; if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'; return (b / 1048576).toFixed(2) + ' MB'; }
function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function blobOf(cv, type, q) { return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, type, q); }); }
function div(H, css) { var d = document.createElement('div'); if (css) d.style.cssText = css; H.app.appendChild(d); return d; }
function baseName(name) { return (name || 'file').replace(/\.[^.]+$/, '') || 'file'; }
function safeName(s, def) { s = (s || '').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-'); return s || def; }
function slider(H, label, min, max, val, step, oninput) {
  var i = H.field(label, H.inp('range', val)); i.min = min; i.max = max; i.step = step || 1;
  var s = document.createElement('span'); s.textContent = ' ' + val; s.style.fontWeight = '700';
  if (i.parentNode) i.parentNode.appendChild(s);
  i.addEventListener('input', function () { s.textContent = ' ' + i.value; if (oninput) oninput(); });
  return i;
}
function check(H, label, checked) { var i = H.field(label, H.inp('checkbox')); i.checked = !!checked; i.style.width = 'auto'; return i; }
function colorIn(H, label, val) { var i = H.field(label, H.inp('color', val)); i.style.cssText = 'width:90px;height:42px;padding:2px;cursor:pointer'; return i; }
function scaledPreview(H, cv, maxW) {
  if (cv.width <= (maxW || 900)) { H.preview(cv); return cv; }
  var s = (maxW || 900) / cv.width, p = mkCanvas(cv.width * s, cv.height * s);
  p.getContext('2d').drawImage(cv, 0, 0, p.width, p.height); H.preview(p); return p;
}
function hexRgb(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim()); if (!m) return null;
  var n = parseInt(m[1], 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbHex(r, g, b) {
  function p(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
  return ('#' + p(r) + p(g) + p(b)).toUpperCase();
}
function hexHsl(hex) {
  var c = hexRgb(hex); if (!c) return null;
  var r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
  if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
  return { h: h, s: s * 100, l: l * 100 };
}
function hslHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
  var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return rgbHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
function wrapLines(ctx, text, maxW) {
  var lines = [];
  String(text).split('\n').forEach(function (para) {
    var words = para.split(/\s+/).filter(Boolean); if (!words.length) { lines.push(''); return; }
    var line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW || !line) line = t;
      else { lines.push(line); line = w; }
    });
    if (line) lines.push(line);
  });
  return lines;
}
function fitFont(ctx, text, weight, family, start, maxW, min) {
  var size = start;
  while (size > (min || 10)) { ctx.font = weight + ' ' + size + 'px ' + family; if (ctx.measureText(text).width <= maxW) break; size -= Math.max(1, Math.round(size * 0.05)); }
  ctx.font = weight + ' ' + size + 'px ' + family; return size;
}
function wavBlob(channels, sampleRate) {
  var nCh = channels.length, len = channels[0].length, bytes = 44 + len * nCh * 2;
  var buf = new ArrayBuffer(bytes), v = new DataView(buf);
  function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
  str(0, 'RIFF'); v.setUint32(4, bytes - 8, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nCh, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * nCh * 2, true);
  v.setUint16(32, nCh * 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, len * nCh * 2, true);
  var o = 44;
  for (var i = 0; i < len; i++) for (var c = 0; c < nCh; c++) {
    var s = Math.max(-1, Math.min(1, channels[c][i])); v.setInt16(o, s < 0 ? s * 32768 : s * 32767, true); o += 2;
  }
  return new Blob([buf], { type: 'audio/wav' });
}
function decodeAudio(file) {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return Promise.reject(new Error('Web Audio is not supported in this browser.'));
  var ctx = new AC();
  return file.arrayBuffer().then(function (buf) { return ctx.decodeAudioData(buf); })
    .then(function (b) { ctx.close(); return b; }, function (e) { ctx.close(); throw e; });
}
function parsePages(str, total) {
  str = (str || '').trim().toLowerCase();
  if (!str || str === 'all') { var all = []; for (var i = 0; i < total; i++) all.push(i); return all; }
  var set = [];
  str.split(',').forEach(function (p) {
    p = p.trim(); if (!p) return;
    var m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) { var a = Math.min(+m[1], +m[2]), b = Math.max(+m[1], +m[2]); for (var i = a; i <= b; i++) if (i >= 1 && i <= total && set.indexOf(i - 1) < 0) set.push(i - 1); }
    else { var n = parseInt(p, 10); if (n >= 1 && n <= total && set.indexOf(n - 1) < 0) set.push(n - 1); }
  });
  return set.sort(function (a, b) { return a - b; });
}
function printImage(blob, wMm, hMm, title) {
  var w = window.open('', '_blank');
  if (!w) return false;
  var url = URL.createObjectURL(blob);
  w.document.write('<!DOCTYPE html><html><head><title>' + title + '</title><style>@page{size:A4;margin:0}body{margin:0;text-align:center}img{width:' + wMm + 'mm;height:' + hMm + 'mm;object-fit:contain}</style></head><body><img src="' + url + '" onload="setTimeout(function(){window.print()},300)"></body></html>');
  w.document.close(); w.focus(); return true;
}

/* ---------- 1. WebP / JPG / PNG converter ---------- */
TOOLS3['webp-converter'] = function (H) {
  var f = H.field('Choose image (JPG, PNG or WebP)', H.fileIn('image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'));
  var fmt = H.field('Convert to', H.sel([['image/webp', 'WebP'], ['image/jpeg', 'JPG'], ['image/png', 'PNG']], 'image/webp'));
  var q = slider(H, 'Quality (JPG/WebP only)', 10, 100, 90);
  H.out('Convert between JPG, PNG and WebP in your browser. Note: JPG has no transparency, so transparent areas become white. PNG ignores the quality setting.');
  H.btn('Convert & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an image first.');
    var img = await H.loadImg(file);
    var cv = mkCanvas(img.naturalWidth, img.naturalHeight), ctx = cv.getContext('2d');
    if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.drawImage(img, 0, 0);
    var blob = await blobOf(cv, fmt.value, (+q.value) / 100);
    if (!blob) return H.out('Conversion failed in this browser. Please try a different format.');
    if (blob.type !== fmt.value) return H.out('This browser cannot encode ' + fmt.value.split('/')[1].toUpperCase() + ' (it produced ' + (blob.type || 'another format') + ' instead), so nothing was downloaded. Try Chrome/Edge, or choose JPG/PNG.');
    var ext = fmt.value === 'image/jpeg' ? 'jpg' : fmt.value.split('/')[1];
    scaledPreview(H, cv, 800); H.dl(baseName(file.name) + '.' + ext, blob);
    H.out('Done. ' + cv.width + ' × ' + cv.height + ' px\nOriginal: ' + kb(file.size) + '  →  New ' + ext.toUpperCase() + ': ' + kb(blob.size) + '\nYour file is downloading.');
  });
};

/* ---------- 2. Image to target KB ---------- */
TOOLS3['image-to-kb'] = function (H) {
  var f = H.field('Choose image (JPG, PNG or WebP)', H.fileIn('image/*'));
  var target = H.field('Target size (KB)', H.inp('number', 100, 'e.g. 50, 100, 200'));
  var fmt = H.field('Output format', H.sel([['image/jpeg', 'JPG (best for photos / forms)'], ['image/webp', 'WebP (smaller, less widely accepted)']], 'image/jpeg'));
  H.out('We adjust quality first, then dimensions if needed, to get at or under your target KB. Very small targets on detailed photos will lose visible quality — the actual final size is always shown.');
  H.btn('Resize to Target KB & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an image first.');
    var tKB = H.num(target, 0);
    if (!(tKB >= 1)) return H.out('Please enter a target size of at least 1 KB (for example 50 or 100).');
    if (tKB > 51200) return H.out('Target is too large. Please enter 51200 KB (50 MB) or less.');
    var targetBytes = tKB * 1024;
    var img = await H.loadImg(file);
    H.out('Working… trying quality and size combinations.');
    async function encode(scale, quality) {
      var w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
      var cv = mkCanvas(w, h), ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      var blob = await blobOf(cv, fmt.value, quality);
      return { blob: blob, w: w, h: h, q: quality, cv: cv };
    }
    var scale = 1, bestUnder = null, smallest = null;
    for (var iter = 0; iter < 8; iter++) {
      var lo = 0.05, hi = 0.95, found = null, low = null;
      for (var i = 0; i < 9; i++) {
        var quality = (lo + hi) / 2, r = await encode(scale, quality);
        if (!r.blob) return H.out('This browser could not encode the image. Please try JPG format.');
        if (r.blob.type !== fmt.value) return H.out('This browser cannot encode WebP. Please choose JPG instead.');
        if (!low || r.blob.size < low.blob.size) low = r;
        if (r.blob.size <= targetBytes) { found = r; lo = quality; } else hi = quality;
      }
      if (!smallest || low.blob.size < smallest.blob.size) smallest = low;
      if (found) {
        if (!bestUnder || found.q > bestUnder.q) bestUnder = found;
        if (found.q >= 0.45) break;
        scale *= 0.8; // a slightly smaller image may allow much better quality at the same KB
      } else {
        scale *= Math.min(0.9, Math.sqrt(targetBytes / low.blob.size) * 0.92);
      }
      if (img.naturalWidth * scale < 16 || img.naturalHeight * scale < 16) break;
    }
    var best = bestUnder || smallest;
    var ext = fmt.value === 'image/jpeg' ? 'jpg' : 'webp';
    scaledPreview(H, best.cv, 800);
    H.dl(baseName(file.name) + '-' + tKB + 'kb.' + ext, best.blob);
    var actualKB = best.blob.size / 1024;
    if (best.blob.size <= targetBytes) {
      H.out('Done. Actual size: ' + actualKB.toFixed(1) + ' KB (target ' + tKB + ' KB)\nDimensions: ' + best.w + ' × ' + best.h + ' px, quality ' + Math.round(best.q * 100) + '%\nOriginal: ' + kb(file.size) + '. Your file is downloading.');
    } else {
      H.out('Closest possible result: ' + actualKB.toFixed(1) + ' KB — still above your ' + tKB + ' KB target even at minimum quality and reduced dimensions (' + best.w + ' × ' + best.h + ' px). This smallest version is downloading; try a larger target for better quality.');
    }
  });
};

/* ---------- 3. Photo editor / filters ---------- */
TOOLS3['photo-editor-filters'] = function (H) {
  var f = H.field('Choose photo', H.fileIn('image/*'));
  var img = null;
  function render() { if (img) draw(true); }
  var bright = slider(H, 'Brightness (%)', 0, 200, 100, 1, render);
  var contrast = slider(H, 'Contrast (%)', 0, 200, 100, 1, render);
  var sat = slider(H, 'Saturation (%)', 0, 200, 100, 1, render);
  var gray = slider(H, 'Grayscale (%)', 0, 100, 0, 1, render);
  var sepia = slider(H, 'Sepia (%)', 0, 100, 0, 1, render);
  var blur = slider(H, 'Blur (px)', 0, 20, 0, 0.5, render);
  var fmt = H.field('Download format', H.sel([['image/png', 'PNG (best quality)'], ['image/jpeg', 'JPG (smaller file)']], 'image/png'));
  H.out('Choose a photo, then move the sliders — the preview updates live. Download keeps the original dimensions.');
  function filterStr(scale) {
    return 'brightness(' + bright.value + '%) contrast(' + contrast.value + '%) saturate(' + sat.value + '%) grayscale(' + gray.value + '%) sepia(' + sepia.value + '%) blur(' + ((+blur.value) * scale) + 'px)';
  }
  function draw(previewOnly) {
    var scale = previewOnly ? Math.min(1, 1000 / img.naturalWidth) : 1;
    var cv = mkCanvas(img.naturalWidth * scale, img.naturalHeight * scale), ctx = cv.getContext('2d');
    if (typeof ctx.filter === 'undefined') { H.out('Photo filters are not supported in this browser. Please try Chrome, Edge or Firefox.'); return null; }
    if (!previewOnly && fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.filter = filterStr(scale); ctx.drawImage(img, 0, 0, cv.width, cv.height); ctx.filter = 'none';
    if (previewOnly) H.preview(cv);
    return cv;
  }
  f.addEventListener('change', async function () {
    if (!f.files[0]) return;
    try { img = await H.loadImg(f.files[0]); draw(true); H.out('Photo loaded: ' + img.naturalWidth + ' × ' + img.naturalHeight + ' px. Adjust the sliders, then download.'); }
    catch (e) { img = null; H.out('Error: ' + e.message + ' Please choose a valid image file.'); }
  });
  H.btn('Reset Filters', function () {
    [[bright, 100], [contrast, 100], [sat, 100], [gray, 0], [sepia, 0], [blur, 0]].forEach(function (p) {
      p[0].value = p[1]; p[0].dispatchEvent(new Event('input'));
    });
    H.out(img ? 'Filters reset to the original photo.' : 'Filters reset. Please choose a photo to begin.');
  }, true);
  H.btn('Download Edited Photo', async function () {
    if (!img) return H.out('Please choose a photo first.');
    var cv = draw(false); if (!cv) return;
    var ext = fmt.value === 'image/jpeg' ? 'jpg' : 'png';
    var blob = await blobOf(cv, fmt.value, 0.92);
    if (!blob) return H.out('Download failed in this browser. Please try PNG format.');
    H.dl(baseName(f.files[0].name) + '-edited.' + ext, blob);
    H.out('Done. Edited photo (' + cv.width + ' × ' + cv.height + ' px, ' + kb(blob.size) + ') is downloading.');
  });
};

/* ---------- 4. Image upscaler (resize + sharpen, NOT AI) ---------- */
TOOLS3['image-upscaler'] = function (H) {
  var f = H.field('Choose image', H.fileIn('image/*'));
  var scaleSel = H.field('Upscale size', H.sel([['2', '2x larger'], ['4', '4x larger']], '2'));
  var sharp = slider(H, 'Sharpening strength', 0, 100, 40);
  var fmt = H.field('Download format', H.sel([['image/png', 'PNG'], ['image/jpeg', 'JPG']], 'image/png'));
  H.out('Honest note: this is NOT AI upscaling. It enlarges with high-quality smoothing plus sharpening, so edges look cleaner but no new real detail is created. Blurry or very small images will still look soft.');
  H.btn('Upscale & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an image first.');
    var img = await H.loadImg(file), s = +scaleSel.value;
    var w = img.naturalWidth * s, h = img.naturalHeight * s;
    if (w * h > 36000000) return H.out('That would create a ' + w + ' × ' + h + ' px image (over 36 megapixels), which is too large for browser memory. Please choose 2x or a smaller starting image.');
    H.out('Upscaling to ' + w + ' × ' + h + ' px…');
    await new Promise(function (r) { setTimeout(r, 30); });
    var cv = mkCanvas(w, h), ctx = cv.getContext('2d');
    if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    var a = (+sharp.value) / 100;
    if (a > 0) {
      var src = ctx.getImageData(0, 0, w, h), out = ctx.createImageData(w, h);
      var d = src.data, o = out.data; o.set(d);
      for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) {
        var i = (y * w + x) * 4;
        for (var c = 0; c < 3; c++) {
          o[i + c] = d[i + c] * (1 + 4 * a) - a * (d[i - 4 + c] + d[i + 4 + c] + d[i - w * 4 + c] + d[i + w * 4 + c]);
        }
      }
      ctx.putImageData(out, 0, 0);
    }
    var ext = fmt.value === 'image/jpeg' ? 'jpg' : 'png';
    var blob = await blobOf(cv, fmt.value, 0.92);
    if (!blob) return H.out('Download failed — the image may be too large for this browser. Try 2x or JPG.');
    scaledPreview(H, cv, 900);
    H.dl(baseName(file.name) + '-' + s + 'x.' + ext, blob);
    H.out('Done. ' + img.naturalWidth + ' × ' + img.naturalHeight + ' px → ' + w + ' × ' + h + ' px (' + kb(blob.size) + ').\nReminder: smoothing + sharpening only — no AI detail was added. Your file is downloading.');
  });
};

/* ---------- 5. QR scanner (from image, jsQR) ---------- */
TOOLS3['qr-scanner'] = function (H) {
  var f = H.field('Choose image containing a QR code (screenshot or photo)', H.fileIn('image/*'));
  var lastText = '';
  H.out('Upload a screenshot or photo that contains a QR code and we will read the text or link inside it. The image stays in your browser.');
  H.btn('Scan QR Code', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an image first.');
    if (typeof jsQR === 'undefined') return H.out('The QR scanning library (jsQR) did not load on this page, so scanning is unavailable right now. Please refresh the page and try again.');
    var img = await H.loadImg(file);
    var scale = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
    if (Math.max(img.naturalWidth, img.naturalHeight) < 400) scale = 2;
    var cv = mkCanvas(img.naturalWidth * scale, img.naturalHeight * scale), ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    scaledPreview(H, cv, 700);
    var data = ctx.getImageData(0, 0, cv.width, cv.height);
    var code = jsQR(data.data, data.width, data.height, { inversionAttempts: 'attemptBoth' });
    if (!code || !code.data) {
      lastText = '';
      return H.out('No QR code found in this image. Tips: use a sharper image, crop closer to the QR code, avoid glare/shadows, and make sure the whole code (including its white border) is visible.');
    }
    lastText = code.data;
    var isUrl = /^https?:\/\/\S+$/i.test(lastText.trim());
    H.outHTML('<strong>QR code content:</strong><br>' + H.esc(lastText) +
      (isUrl ? '<br><br><a href="' + H.esc(lastText.trim()) + '" target="_blank" rel="noopener noreferrer">Open this link</a> (check the address first — only open links you trust)' : ''));
  });
  H.copyBtn(function () { return lastText; });
};

/* ---------- 6. EXIF viewer & metadata remover ---------- */
TOOLS3['image-exif-viewer-remover'] = function (H) {
  var f = H.field('Choose photo (JPEG for full EXIF details)', H.fileIn('image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'));
  H.out('View hidden photo metadata (camera, date, settings, GPS if present), then download a clean copy with metadata removed. Everything happens in your browser — the photo is not uploaded.');
  function parseExif(buf) {
    var v = new DataView(buf), u8 = new Uint8Array(buf);
    if (buf.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
    var off = 2, tiff = -1;
    while (off + 4 <= buf.byteLength) {
      var marker = v.getUint16(off);
      if ((marker & 0xFF00) !== 0xFF00 || marker === 0xFFDA) break;
      var len = v.getUint16(off + 2);
      if (len < 2 || off + 2 + len > buf.byteLength) break;
      if (marker === 0xFFE1 && len > 8) {
        var s = String.fromCharCode(u8[off + 4], u8[off + 5], u8[off + 6], u8[off + 7]);
        if (s === 'Exif') { tiff = off + 10; break; }
      }
      off += 2 + len;
    }
    if (tiff < 0 || tiff + 8 > buf.byteLength) return {};
    var little = v.getUint16(tiff) === 0x4949;
    function u16(o) { return v.getUint16(o, little); }
    function u32(o) { return v.getUint32(o, little); }
    function i32(o) { return v.getInt32(o, little); }
    if (u16(tiff + 2) !== 42) return {};
    var sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    function readIFD(rel) {
      var map = {}, start = tiff + rel;
      if (rel <= 0 || start + 2 > buf.byteLength) return map;
      var count = u16(start);
      for (var i = 0; i < count; i++) {
        var e = start + 2 + i * 12;
        if (e + 12 > buf.byteLength) break;
        var tag = u16(e), type = u16(e + 2), num = u32(e + 4), size = (sizes[type] || 1) * num;
        var pos = size <= 4 ? e + 8 : tiff + u32(e + 8);
        if (pos < 0 || pos + size > buf.byteLength) continue;
        var val;
        if (type === 2) { val = ''; for (var j = 0; j < num; j++) { var ch = u8[pos + j]; if (!ch) break; val += String.fromCharCode(ch); } val = val.trim(); }
        else if (type === 3) { val = []; for (var a = 0; a < num; a++) val.push(u16(pos + a * 2)); }
        else if (type === 4) { val = []; for (var b = 0; b < num; b++) val.push(u32(pos + b * 4)); }
        else if (type === 5) { val = []; for (var c = 0; c < num; c++) { var den = u32(pos + c * 8 + 4); val.push(den ? u32(pos + c * 8) / den : 0); } }
        else if (type === 10) { val = []; for (var d2 = 0; d2 < num; d2++) { var den2 = i32(pos + d2 * 8 + 4); val.push(den2 ? i32(pos + d2 * 8) / den2 : 0); } }
        else if (type === 1 || type === 7) { val = []; for (var g = 0; g < Math.min(num, 32); g++) val.push(u8[pos + g]); }
        else if (type === 9) { val = []; for (var k = 0; k < num; k++) val.push(i32(pos + k * 4)); }
        else continue;
        map[tag] = (Array.isArray(val) && val.length === 1) ? val[0] : val;
      }
      return map;
    }
    var ifd0 = readIFD(u32(tiff + 4));
    var exif = ifd0[0x8769] ? readIFD(ifd0[0x8769]) : {};
    var gps = ifd0[0x8825] ? readIFD(ifd0[0x8825]) : {};
    return { ifd0: ifd0, exif: exif, gps: gps };
  }
  function fmtVal(x) { return Array.isArray(x) ? x.map(function (n) { return typeof n === 'number' ? (+n.toFixed(4)) : n; }).join(', ') : x; }
  H.btn('View Metadata', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose a photo first.');
    var buf = await H.readBuf(file), lines = ['File: ' + file.name + ' (' + kb(file.size) + ')'];
    try { var im = await H.loadImg(file); lines.push('Dimensions: ' + im.naturalWidth + ' × ' + im.naturalHeight + ' px'); } catch (e) {}
    var meta = parseExif(buf);
    if (meta === null) { lines.push('', 'This is not a JPEG, so detailed EXIF reading is not available. You can still use "Remove Metadata & Download" — the image is re-encoded cleanly.'); return H.out(lines.join('\n')); }
    var a = meta.ifd0 || {}, b = meta.exif || {}, g = meta.gps || {};
    var orient = { 1: 'Normal', 3: 'Upside down (180°)', 6: 'Rotated 90° CW', 8: 'Rotated 90° CCW' };
    var rows = [
      ['Camera make', a[0x010F]], ['Camera model', a[0x0110]], ['Software', a[0x0131]],
      ['Date / time', a[0x0132]], ['Date taken (original)', b[0x9003]], ['Artist', a[0x013B]], ['Copyright', a[0x8298]],
      ['Orientation', a[0x0112] ? (orient[a[0x0112]] || a[0x0112]) : null],
      ['Exposure time', b[0x829A] ? (b[0x829A] < 1 ? '1/' + Math.round(1 / b[0x829A]) + ' s' : (+b[0x829A].toFixed(2)) + ' s') : null],
      ['Aperture', b[0x829D] ? 'f/' + (+b[0x829D].toFixed(1)) : null],
      ['ISO', b[0x8827]], ['Focal length', b[0x920A] ? (+b[0x920A].toFixed(1)) + ' mm' : null],
      ['Flash', b[0x9209] != null ? ((b[0x9209] & 1) ? 'Fired' : 'Did not fire') : null],
      ['Image size (EXIF)', (b[0xA002] && b[0xA003]) ? b[0xA002] + ' × ' + b[0xA003] + ' px' : null]
    ];
    var shown = 0;
    rows.forEach(function (r) { if (r[1] !== undefined && r[1] !== null && r[1] !== '') { lines.push(r[0] + ': ' + fmtVal(r[1])); shown++; } });
    if (Array.isArray(g[2]) && Array.isArray(g[4])) {
      var lat = g[2][0] + g[2][1] / 60 + g[2][2] / 3600, lon = g[4][0] + g[4][1] / 60 + g[4][2] / 3600;
      if (g[1] === 'S') lat = -lat; if (g[3] === 'W') lon = -lon;
      lines.push('GPS location: ' + lat.toFixed(6) + ', ' + lon.toFixed(6) + '  ⚠ This photo reveals where it was taken. Remove metadata before sharing publicly.');
      shown++;
    }
    if (!shown) lines.push('', 'No EXIF metadata found in this JPEG. It may already be clean (many apps strip EXIF when sharing).');
    H.out(lines.join('\n'));
  });
  H.btn('Remove Metadata & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose a photo first.');
    var buf = await H.readBuf(file), v = new DataView(buf), u8 = new Uint8Array(buf);
    if (buf.byteLength >= 4 && v.getUint16(0) === 0xFFD8) {
      // Lossless JPEG segment strip: drop EXIF/XMP (APP1), Photoshop/IPTC (APP13) and comments (COM).
      var parts = [u8.slice(0, 2)], off = 2, removed = 0;
      while (off + 4 <= buf.byteLength) {
        var marker = v.getUint16(off);
        if ((marker & 0xFF00) !== 0xFF00) break;
        if (marker === 0xFFDA) { parts.push(u8.slice(off)); off = buf.byteLength; break; } // scan data: copy rest as-is
        var len = v.getUint16(off + 2);
        if (len < 2 || off + 2 + len > buf.byteLength) break;
        if (marker === 0xFFE1 || marker === 0xFFED || marker === 0xFFFE) removed += 2 + len;
        else parts.push(u8.slice(off, off + 2 + len));
        off += 2 + len;
      }
      if (off < buf.byteLength) parts.push(u8.slice(off));
      if (!removed) return H.out('No EXIF/XMP/comment metadata segments were found in this JPEG, so there is nothing to remove. The file is already clean.');
      var blob = new Blob(parts, { type: 'image/jpeg' });
      H.dl(baseName(file.name) + '-clean.jpg', blob);
      return H.out('Done. Removed ' + kb(removed) + ' of metadata (EXIF, XMP, Photoshop/IPTC, comments) with no quality loss — the photo pixels are untouched.\nClean file: ' + kb(blob.size) + ' (was ' + kb(file.size) + '). Downloading now.');
    }
    var img = await H.loadImg(file);
    var cv = mkCanvas(img.naturalWidth, img.naturalHeight);
    cv.getContext('2d').drawImage(img, 0, 0);
    var png = await blobOf(cv, 'image/png');
    if (!png) return H.out('Could not re-encode this image in this browser.');
    H.dl(baseName(file.name) + '-clean.png', png);
    H.out('Done. The image was re-encoded as a clean PNG (' + kb(png.size) + ') with no metadata carried over. Downloading now.');
  });
};

/* ---------- 7. Passport photo sheet (A4) ---------- */
TOOLS3['passport-photo-sheet'] = function (H) {
  var f = H.field('Choose portrait photo', H.fileIn('image/*'));
  var copies = H.field('Number of copies on A4 sheet', H.sel([['4', '4 copies'], ['6', '6 copies'], ['8', '8 copies'], ['12', '12 copies'], ['16', '16 copies'], ['20', '20 copies'], ['25', '25 copies (full sheet)']], '8'));
  H.out('Makes a print-ready A4 sheet of 35 × 45 mm passport-size photos (300 DPI) with light cut lines. The photo is centre-cropped to passport ratio — check the preview so the face is centred and not cut. Print at 100% / "Actual size", not "Fit to page".');
  var lastBlob = null;
  async function build() {
    var file = f.files[0]; if (!file) { H.out('Please choose a portrait photo first.'); return null; }
    var img = await H.loadImg(file);
    var W = 2480, Hh = 3508, pw = Math.round(35 / 25.4 * 300), ph = Math.round(45 / 25.4 * 300), gap = 35;
    var n = +copies.value, cols = Math.min(5, Math.ceil(Math.sqrt(n * 1.4))), rows = Math.ceil(n / cols);
    while (cols > 1 && cols * pw + (cols - 1) * gap > W - 120) cols--;
    rows = Math.ceil(n / cols);
    var blockW = cols * pw + (cols - 1) * gap, blockH = rows * ph + (rows - 1) * gap;
    var x0 = (W - blockW) / 2, y0 = Math.max(60, (Hh - blockH) / 2);
    var cv = mkCanvas(W, Hh), ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, Hh);
    var targetRatio = 35 / 45, srcRatio = img.naturalWidth / img.naturalHeight, sw, sh, sx, sy;
    if (srcRatio > targetRatio) { sh = img.naturalHeight; sw = sh * targetRatio; sx = (img.naturalWidth - sw) / 2; sy = 0; }
    else { sw = img.naturalWidth; sh = sw / targetRatio; sx = 0; sy = (img.naturalHeight - sh) * 0.15; }
    ctx.strokeStyle = '#c9d4e4'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
    for (var i = 0; i < n; i++) {
      var x = x0 + (i % cols) * (pw + gap), y = y0 + Math.floor(i / cols) * (ph + gap);
      ctx.drawImage(img, sx, sy, sw, sh, x, y, pw, ph);
      ctx.strokeRect(x, y, pw, ph);
    }
    ctx.setLineDash([]);
    scaledPreview(H, cv, 620);
    lastBlob = await blobOf(cv, 'image/png');
    return lastBlob;
  }
  H.btn('Preview Sheet', async function () {
    if (await build()) H.out('Preview ready: ' + copies.value + ' copies of 35 × 45 mm on A4. Check the face position, then download or print.');
  }, true);
  H.btn('Download A4 Sheet (PNG)', async function () {
    var blob = await build(); if (!blob) return;
    H.dl('passport-photo-sheet-a4.png', blob);
    H.out('Done. A4 sheet (' + copies.value + ' copies, 2480 × 3508 px, ' + kb(blob.size) + ') is downloading. Print at 100% / Actual size on A4.');
  });
  H.btn('Print Sheet', async function () {
    var blob = lastBlob || await build(); if (!blob) return;
    if (!printImage(blob, 210, 297, 'Passport Photo Sheet')) H.out('Your browser blocked the print window. Please download the PNG sheet and print it at 100% / Actual size on A4.');
    else H.out('Print window opened. Choose A4 paper, 100% / Actual size (not "Fit"), then print.');
  }, true);
};

/* ---------- 8. Logo maker (real canvas vector shapes) ---------- */
TOOLS3['logo-maker'] = function (H) {
  var name = H.field('Business name', H.inp('text', '', 'e.g. Shahid Digital Designs'));
  var tagline = H.field('Tagline (optional)', H.inp('text', '', 'e.g. Create • Download • Grow'));
  var initial = H.field('Icon letter (optional — blank uses first letter of name)', H.inp('text', '', 'e.g. S'));
  var shape = H.field('Icon shape', H.sel([['circle', 'Circle'], ['hexagon', 'Hexagon'], ['shield', 'Shield'], ['leaf', 'Leaf'], ['star', 'Star'], ['bolt', 'Lightning bolt']], 'circle'));
  var layout = H.field('Layout', H.sel([['top', 'Icon above name'], ['left', 'Icon left of name']], 'top'));
  var font = H.field('Font style', H.sel([
    ['Arial, Helvetica, sans-serif', 'Modern (Arial)'], ['Georgia, "Times New Roman", serif', 'Classic (Georgia)'],
    ['Verdana, Geneva, sans-serif', 'Clean (Verdana)'], ['"Trebuchet MS", Arial, sans-serif', 'Friendly (Trebuchet)'],
    ['"Courier New", monospace', 'Typewriter (Courier)']], 'Arial, Helvetica, sans-serif'));
  var primary = colorIn(H, 'Icon colour 1', '#0b3d91');
  var secondary = colorIn(H, 'Icon colour 2 (gradient)', '#f59e0b');
  var textColor = colorIn(H, 'Text colour', '#0b1f3a');
  var bgMode = H.field('Background', H.sel([['transparent', 'Transparent (best for websites/documents)'], ['color', 'Solid colour']], 'transparent'));
  var bgColor = colorIn(H, 'Background colour (if solid)', '#ffffff');
  H.out('Design a real logo: vector icon shape + your name and tagline. Preview updates as you type. Download a transparent PNG at 1024 px or full 4K (4096 px).');
  function shapePath(ctx, kind, cx, cy, r) {
    ctx.beginPath();
    if (kind === 'circle') ctx.arc(cx, cy, r, 0, Math.PI * 2);
    else if (kind === 'hexagon' || kind === 'star') {
      var points = kind === 'hexagon' ? 6 : 10;
      for (var i = 0; i < points; i++) {
        var rr = kind === 'star' && i % 2 ? r * 0.48 : r;
        var ang = -Math.PI / 2 + i * Math.PI * 2 / points;
        var x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (kind === 'shield') {
      ctx.moveTo(cx - r * 0.82, cy - r * 0.85);
      ctx.quadraticCurveTo(cx, cy - r * 0.62, cx + r * 0.82, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.82, cy + r * 0.05);
      ctx.quadraticCurveTo(cx + r * 0.82, cy + r * 0.72, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.82, cy + r * 0.72, cx - r * 0.82, cy + r * 0.05);
      ctx.closePath();
    } else if (kind === 'leaf') {
      ctx.moveTo(cx - r * 0.75, cy + r * 0.8);
      ctx.bezierCurveTo(cx - r * 0.85, cy - r * 0.25, cx - r * 0.1, cy - r * 0.95, cx + r * 0.85, cy - r * 0.9);
      ctx.bezierCurveTo(cx + r * 0.8, cy + r * 0.25, cx + r * 0.15, cy + r * 0.85, cx - r * 0.75, cy + r * 0.8);
      ctx.closePath();
    } else if (kind === 'bolt') {
      var pts = [[0.25, -1], [-0.55, 0.18], [-0.02, 0.18], [-0.28, 1], [0.58, -0.22], [0.05, -0.22]];
      pts.forEach(function (p, i) { var x = cx + p[0] * r, y = cy + p[1] * r; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath();
    }
  }
  function render(size) {
    var cv = mkCanvas(size, size), ctx = cv.getContext('2d');
    if (bgMode.value === 'color') { ctx.fillStyle = bgColor.value; ctx.fillRect(0, 0, size, size); }
    var bizName = name.value.trim() || 'Your Business';
    var letter = (initial.value.trim() || bizName.charAt(0) || 'S').slice(0, 2).toUpperCase();
    var left = layout.value === 'left';
    var cx = left ? size * 0.23 : size / 2, cy = left ? size / 2 : size * 0.31, r = size * (left ? 0.17 : 0.2);
    var grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    grad.addColorStop(0, primary.value); grad.addColorStop(1, secondary.value);
    shapePath(ctx, shape.value, cx, cy, r); ctx.fillStyle = grad; ctx.fill();
    if (shape.value === 'circle' || shape.value === 'hexagon') {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = Math.max(2, size * 0.006); ctx.stroke();
    }
    if (shape.value === 'leaf') {
      ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy + r * 0.65);
      ctx.quadraticCurveTo(cx, cy, cx + r * 0.65, cy - r * 0.7);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = Math.max(2, size * 0.008); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 ' + (r * (letter.length > 1 ? 0.72 : 0.95)) + 'px ' + font.value;
    ctx.fillText(letter, cx, cy + r * 0.04);
    var textX = left ? size * 0.46 : size / 2, maxW = left ? size * 0.5 : size * 0.88;
    ctx.textAlign = left ? 'left' : 'center'; ctx.fillStyle = textColor.value;
    var nameY = left ? size * 0.44 : size * 0.66;
    fitFont(ctx, bizName, '800', font.value, size * (left ? 0.085 : 0.105), maxW, size * 0.03);
    ctx.fillText(bizName, textX, nameY);
    var lineY = nameY + size * 0.075;
    ctx.fillStyle = secondary.value;
    var lineW = size * 0.16;
    ctx.fillRect(left ? textX : size / 2 - lineW / 2, lineY, lineW, Math.max(3, size * 0.008));
    if (tagline.value.trim()) {
      ctx.fillStyle = textColor.value; ctx.globalAlpha = 0.78;
      fitFont(ctx, tagline.value.trim(), '600', font.value, size * 0.04, maxW, size * 0.02);
      try { ctx.letterSpacing = Math.round(size * 0.006) + 'px'; } catch (e) {}
      ctx.fillText(tagline.value.trim(), textX, lineY + size * 0.07);
      try { ctx.letterSpacing = '0px'; } catch (e) {}
      ctx.globalAlpha = 1;
    }
    return cv;
  }
  function preview() {
    var cv = render(1024); H.preview(cv);
    if (bgMode.value === 'transparent') cv.style.background = 'repeating-conic-gradient(#e8edf5 0% 25%, #ffffff 0% 50%) 0 0 / 26px 26px';
    cv.style.maxHeight = '520px'; cv.style.width = 'auto';
  }
  [name, tagline, initial, shape, layout, font, primary, secondary, textColor, bgMode, bgColor].forEach(function (el) {
    el.addEventListener('input', preview); el.addEventListener('change', preview);
  });
  preview();
  function download(size) {
    if (!name.value.trim()) { H.out('Please type your business name first — the preview is only a sample until you do.'); name.focus(); return; }
    var cv = render(size);
    H.canvasDL(cv, safeName(name.value, 'logo') + '-logo-' + size + 'px.png', 'image/png');
    H.out('Done. Logo PNG ' + size + ' × ' + size + ' px (' + (bgMode.value === 'transparent' ? 'transparent background' : 'solid background') + ') is downloading.');
  }
  H.btn('Download PNG (1024 px)', function () { download(1024); });
  H.btn('Download PNG 4K (4096 px)', function () { download(4096); }, true);
};

/* ---------- 9. Business card maker (front) ---------- */
TOOLS3['business-card-maker'] = function (H) {
  var person = H.field('Your name', H.inp('text', '', 'e.g. Muhammad Shahid'));
  var job = H.field('Job title', H.inp('text', '', 'e.g. Web Designer & SEO Expert'));
  var company = H.field('Company / brand (optional)', H.inp('text', '', 'e.g. Shahid Digital Designs'));
  var phone = H.field('Phone (optional)', H.inp('text', '', 'e.g. +92 300 0000000'));
  var email = H.field('Email (optional)', H.inp('email', '', 'e.g. you@example.com'));
  var website = H.field('Website (optional)', H.inp('text', '', 'e.g. www.example.com'));
  var style = H.field('Design style', H.sel([['modern', 'Modern (side bar)'], ['centered', 'Centered'], ['minimal', 'Minimal']], 'modern'));
  var accent = colorIn(H, 'Accent colour', '#f59e0b');
  var bg = colorIn(H, 'Background colour', '#0b1f3a');
  var fg = colorIn(H, 'Text colour', '#ffffff');
  H.out('Design the front of a standard 3.5 × 2 inch business card (1050 × 600 px at 300 DPI). Preview updates as you type. This makes the front only — check trim/bleed requirements with your printer before bulk printing.');
  var FAM = 'Arial, Helvetica, sans-serif';
  function render() {
    var W = 1050, Hh = 600, cv = mkCanvas(W, Hh), ctx = cv.getContext('2d');
    ctx.fillStyle = bg.value; ctx.fillRect(0, 0, W, Hh);
    ctx.textBaseline = 'alphabetic';
    var contact = [];
    if (phone.value.trim()) contact.push('Phone:  ' + phone.value.trim());
    if (email.value.trim()) contact.push('Email:  ' + email.value.trim());
    if (website.value.trim()) contact.push('Web:  ' + website.value.trim());
    var displayName = person.value.trim() || 'Your Name';
    if (style.value === 'centered') {
      ctx.fillStyle = accent.value; ctx.fillRect(0, 0, W, 16); ctx.fillRect(0, Hh - 16, W, 16);
      ctx.textAlign = 'center';
      var y = 185;
      if (company.value.trim()) { ctx.fillStyle = accent.value; fitFont(ctx, company.value.trim().toUpperCase(), '700', FAM, 34, W - 160, 18); ctx.fillText(company.value.trim().toUpperCase(), W / 2, y); y += 78; }
      ctx.fillStyle = fg.value; fitFont(ctx, displayName, '800', FAM, 72, W - 140, 30); ctx.fillText(displayName, W / 2, y); y += 52;
      if (job.value.trim()) { ctx.fillStyle = accent.value; fitFont(ctx, job.value.trim(), '600', FAM, 36, W - 160, 18); ctx.fillText(job.value.trim(), W / 2, y); y += 34; }
      ctx.fillStyle = accent.value; ctx.fillRect(W / 2 - 70, y, 140, 5); y += 58;
      ctx.fillStyle = fg.value; ctx.font = '400 31px ' + FAM;
      contact.forEach(function (line) { fitFont(ctx, line, '400', FAM, 31, W - 140, 18); ctx.fillText(line, W / 2, y); y += 44; });
    } else {
      if (style.value === 'modern') {
        ctx.fillStyle = accent.value; ctx.fillRect(0, 0, 34, Hh);
        ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(W - 40, 30, 230, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      } else { ctx.fillStyle = accent.value; ctx.fillRect(80, 78, 90, 7); }
      ctx.textAlign = 'left';
      var x = 92, yy = style.value === 'minimal' ? 175 : 150;
      if (company.value.trim()) { ctx.fillStyle = accent.value; fitFont(ctx, company.value.trim().toUpperCase(), '700', FAM, 33, W - x - 70, 17); ctx.fillText(company.value.trim().toUpperCase(), x, yy); yy += 76; }
      ctx.fillStyle = fg.value; fitFont(ctx, displayName, '800', FAM, 70, W - x - 70, 28); ctx.fillText(displayName, x, yy); yy += 54;
      if (job.value.trim()) { ctx.fillStyle = accent.value; fitFont(ctx, job.value.trim(), '600', FAM, 36, W - x - 70, 17); ctx.fillText(job.value.trim(), x, yy); yy += 30; }
      ctx.fillStyle = accent.value; ctx.fillRect(x, yy + 12, 130, 5);
      ctx.fillStyle = fg.value;
      var cy = Hh - 58 - Math.max(0, contact.length - 1) * 45;
      contact.forEach(function (line) { fitFont(ctx, line, '400', FAM, 32, W - x - 70, 17); ctx.fillText(line, x, cy); cy += 45; });
    }
    return cv;
  }
  function preview() { H.preview(render()); }
  [person, job, company, phone, email, website, style, accent, bg, fg].forEach(function (el) {
    el.addEventListener('input', preview); el.addEventListener('change', preview);
  });
  preview();
  function valid() {
    if (!person.value.trim() && !company.value.trim()) { H.out('Please enter your name (or at least your company name) first — the preview is only a sample until you do.'); person.focus(); return false; }
    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { H.out('The email address does not look valid. Please check it, or leave it blank.'); email.focus(); return false; }
    return true;
  }
  H.btn('Download Card PNG (300 DPI)', function () {
    if (!valid()) return;
    H.canvasDL(render(), safeName(person.value || company.value, 'business-card') + '-card.png', 'image/png');
    H.out('Done. Business card front (1050 × 600 px, 3.5 × 2 inch at 300 DPI) is downloading. Double-check spelling and phone number before printing.');
  });
  H.btn('Print Card', async function () {
    if (!valid()) return;
    var blob = await blobOf(render(), 'image/png');
    if (!printImage(blob, 89, 51, 'Business Card')) H.out('Your browser blocked the print window. Please download the PNG and print it at 89 × 51 mm.');
    else H.out('Print window opened at 89 × 51 mm. For professional results, send the downloaded PNG to a print shop.');
  }, true);
};

/* ---------- 10. Poster / flyer maker ---------- */
TOOLS3['poster-flyer-maker'] = function (H) {
  var sizeSel = H.field('Poster size', H.sel([
    ['a4', 'A4 portrait — print (2480 × 3508)'],
    ['ig', 'Instagram post — square (1080 × 1080)'],
    ['story', 'Instagram / WhatsApp story (1080 × 1920)']], 'a4'));
  var title = H.field('Main title', H.inp('text', '', 'e.g. Grand Opening Sale'));
  var subtitle = H.field('Subtitle (optional)', H.inp('text', '', 'e.g. Up to 50% OFF this weekend'));
  var details = H.field('Details (optional — date, place, phone; one line each)', H.area('', 'Saturday 10 AM – 8 PM\nMain Bazaar, Faisalabad\nCall: 0300 0000000'));
  var photo = H.field('Photo (optional — shown at the top)', H.fileIn('image/*'));
  var bg = colorIn(H, 'Background colour', '#0b1f3a');
  var accent = colorIn(H, 'Accent colour', '#f59e0b');
  var fg = colorIn(H, 'Text colour', '#ffffff');
  H.out('Create a poster or flyer with your title, details and an optional photo, then download it as a PNG. Check spelling carefully before printing or posting.');
  var FAM = 'Arial, Helvetica, sans-serif';
  H.btn('Preview Poster', async function () {
    if (!title.value.trim()) return H.out('Please enter a main title first.');
    var cv = await render(); if (cv) { scaledPreview(H, cv, 640); H.out('Preview ready (' + cv.width + ' × ' + cv.height + ' px). Download for the full-size PNG.'); }
  }, true);
  H.btn('Download Poster PNG', async function () {
    if (!title.value.trim()) return H.out('Please enter a main title first.');
    var cv = await render(); if (!cv) return;
    scaledPreview(H, cv, 640);
    var blob = await blobOf(cv, 'image/png');
    if (!blob) return H.out('Download failed in this browser. Please try the Instagram size.');
    H.dl(safeName(title.value, 'poster') + '-poster.png', blob);
    H.out('Done. Poster ' + cv.width + ' × ' + cv.height + ' px (' + kb(blob.size) + ') is downloading.');
  });
  async function render() {
    var dims = { a4: [2480, 3508], ig: [1080, 1080], story: [1080, 1920] }[sizeSel.value];
    var W = dims[0], Hh = dims[1], cv = mkCanvas(W, Hh), ctx = cv.getContext('2d');
    ctx.fillStyle = bg.value; ctx.fillRect(0, 0, W, Hh);
    var u = W / 1080; // design unit
    var textTop = 150 * u;
    if (photo.files[0]) {
      var img;
      try { img = await H.loadImg(photo.files[0]); }
      catch (e) { H.out('Error: ' + e.message + ' Please choose a valid photo, or remove it.'); return null; }
      var ph = Math.round(Hh * 0.42);
      var s = Math.max(W / img.naturalWidth, ph / img.naturalHeight);
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ph); ctx.clip();
      ctx.drawImage(img, (W - dw) / 2, (ph - dh) / 2, dw, dh); ctx.restore();
      ctx.fillStyle = accent.value; ctx.fillRect(0, ph, W, 14 * u);
      textTop = ph + 110 * u;
    } else {
      ctx.fillStyle = accent.value; ctx.globalAlpha = 0.18;
      ctx.beginPath(); ctx.arc(W * 0.92, Hh * 0.06, W * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W * 0.02, Hh * 0.98, W * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillRect(W / 2 - 90 * u, textTop - 70 * u, 180 * u, 10 * u);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var maxW = W - 140 * u, y = textTop;
    var titleSize = 118 * u, lines;
    while (titleSize > 34 * u) {
      ctx.font = '800 ' + titleSize + 'px ' + FAM;
      lines = wrapLines(ctx, title.value.trim(), maxW);
      if (lines.length <= 3) break;
      titleSize -= 8 * u;
    }
    ctx.font = '800 ' + titleSize + 'px ' + FAM; ctx.fillStyle = fg.value;
    lines.forEach(function (line) { y += titleSize * 1.12; ctx.fillText(line, W / 2, y); });
    if (subtitle.value.trim()) {
      y += 34 * u;
      var subSize = fitFont(ctx, subtitle.value.trim(), '700', FAM, 54 * u, maxW, 24 * u);
      // wrap if still too long at minimum size
      var subLines = wrapLines(ctx, subtitle.value.trim(), maxW);
      ctx.fillStyle = accent.value; ctx.font = '700 ' + subSize + 'px ' + FAM;
      subLines.slice(0, 3).forEach(function (line) { y += subSize * 1.25; ctx.fillText(line, W / 2, y); });
    }
    if (details.value.trim()) {
      y += 70 * u;
      ctx.fillStyle = accent.value; ctx.fillRect(W / 2 - 70 * u, y - 34 * u, 140 * u, 6 * u);
      ctx.fillStyle = fg.value; ctx.globalAlpha = 0.92;
      ctx.font = '400 ' + (42 * u) + 'px ' + FAM;
      wrapLines(ctx, details.value.trim(), maxW).slice(0, 8).forEach(function (line) {
        if (y > Hh - 60 * u) return;
        y += 42 * u * 1.45; ctx.fillText(line, W / 2, y);
      });
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = accent.value; ctx.fillRect(0, Hh - 18 * u, W, 18 * u);
    return cv;
  }
};

/* ---------- 11. YouTube thumbnail downloader (public thumbnail only) ---------- */
TOOLS3['youtube-thumbnail-downloader'] = function (H) {
  var input = H.field('YouTube video URL or video ID', H.inp('text', '', 'e.g. https://www.youtube.com/watch?v=VIDEO_ID'));
  var results = div(H, 'margin-top:16px');
  H.out('Paste a public YouTube video link to preview and download its thumbnail image in available sizes. This tool only fetches the public thumbnail picture — it does not download the video. Respect the creator\'s copyright when reusing a thumbnail.');
  function extractId(s) {
    s = (s || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    var m = s.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
    return m ? m[1] : null;
  }
  var sizes = [
    ['maxresdefault', 'Maximum (1280 × 720)'], ['sddefault', 'Standard (640 × 480)'],
    ['hqdefault', 'High (480 × 360)'], ['mqdefault', 'Medium (320 × 180)'], ['default', 'Small (120 × 90)']
  ];
  H.btn('Get Thumbnails', function () {
    var id = extractId(input.value);
    results.innerHTML = '';
    if (!id) return H.out('Please paste a valid YouTube video URL (youtube.com/watch?v=…, youtu.be/…, /shorts/…) or the 11-character video ID.');
    H.out('Loading thumbnails for video ID ' + id + '…');
    var checked = 0, available = 0;
    sizes.forEach(function (sz) {
      var url = 'https://i.ytimg.com/vi/' + id + '/' + sz[0] + '.jpg';
      var card = document.createElement('div');
      card.style.cssText = 'border:1px solid #d7e0ee;border-radius:12px;padding:12px;margin:12px 0;text-align:center';
      var label = document.createElement('div');
      label.style.cssText = 'font-weight:700;margin-bottom:8px;color:#0b1f3a';
      label.textContent = sz[1] + ' — checking…';
      var img = document.createElement('img');
      img.alt = 'YouTube thumbnail ' + sz[1];
      img.style.cssText = 'max-width:100%;height:auto;border-radius:8px;display:block;margin:0 auto 10px';
      var dlBtn = document.createElement('button');
      dlBtn.type = 'button'; dlBtn.className = 'act'; dlBtn.textContent = 'Download ' + sz[1].split(' ')[0];
      dlBtn.style.display = 'none';
      dlBtn.onclick = async function () {
        dlBtn.disabled = true; dlBtn.textContent = 'Downloading…';
        try {
          var res = await fetch(url);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          H.dl('youtube-thumbnail-' + id + '-' + sz[0] + '.jpg', await res.blob());
          H.out('Downloading ' + sz[1] + ' thumbnail.');
        } catch (e) {
          window.open(url, '_blank', 'noopener');
          H.out('Direct download was blocked by the browser, so the thumbnail opened in a new tab — right-click / long-press it to save.');
        }
        dlBtn.disabled = false; dlBtn.textContent = 'Download ' + sz[1].split(' ')[0];
      };
      img.onload = function () {
        checked++;
        // YouTube returns a 120x90 placeholder when a size does not exist.
        var placeholder = img.naturalWidth <= 120 && sz[0] !== 'default';
        if (placeholder) { label.textContent = sz[1] + ' — not available for this video'; img.style.display = 'none'; }
        else {
          available++;
          label.textContent = sz[1] + ' — actual ' + img.naturalWidth + ' × ' + img.naturalHeight + ' px';
          dlBtn.style.display = '';
        }
        if (checked === sizes.length) {
          H.out(available ? 'Found ' + available + ' thumbnail size(s) for this public video. Use the Download button under the size you need.' :
            'No thumbnails found. Check the link/ID — the video may be private, deleted, or the ID may be wrong.');
        }
      };
      img.onerror = function () {
        checked++; label.textContent = sz[1] + ' — could not load'; img.style.display = 'none';
        if (checked === sizes.length && !available) H.out('No thumbnails could be loaded. Check the link/ID and your internet connection.');
      };
      card.appendChild(label); card.appendChild(img); card.appendChild(dlBtn);
      results.appendChild(card);
      img.src = url;
    });
  });
};

/* ---------- 12. Voice recorder ---------- */
TOOLS3['voice-recorder'] = function (H) {
  var status = div(H, 'font-weight:700;margin:14px 0;color:#0b1f3a');
  status.textContent = 'Ready. Press Start Recording and allow microphone access.';
  var playerWrap = div(H, 'margin:12px 0');
  var player = document.createElement('audio'); player.controls = true; player.style.cssText = 'width:100%;display:none';
  playerWrap.appendChild(player);
  H.out('Record your voice with your microphone, play it back, and download it. Recording stays in your browser — nothing is uploaded. Maximum 10 minutes per recording.');
  var recorder = null, chunks = [], stream = null, timer = null, startedAt = 0, lastBlob = null, lastExt = 'webm';
  function setStatus(t) { status.textContent = t; }
  function fmtTime(sec) { var m = Math.floor(sec / 60), s = Math.floor(sec % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  var startBtn = H.btn('Start Recording', async function () {
    if (recorder && recorder.state === 'recording') return H.out('Already recording. Press Stop Recording when you finish.');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      return H.out('Voice recording is not supported in this browser. Please try Chrome, Edge, Firefox or Safari 14.1+.');
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) return H.out('Microphone permission was denied. Please allow microphone access in your browser site settings, then press Start Recording again.');
      if (e && e.name === 'NotFoundError') return H.out('No microphone was found on this device. Please connect a microphone and try again.');
      return H.out('Could not start the microphone: ' + (e && e.message || e));
    }
    var mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].filter(function (m) {
      return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m);
    })[0];
    chunks = []; lastBlob = null;
    recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    lastExt = (recorder.mimeType || '').indexOf('mp4') >= 0 ? 'm4a' : (recorder.mimeType || '').indexOf('ogg') >= 0 ? 'ogg' : 'webm';
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = function () {
      clearInterval(timer);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      lastBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      player.src = URL.createObjectURL(lastBlob); player.style.display = '';
      var secs = Math.round((Date.now() - startedAt) / 1000);
      setStatus('Recording finished: ' + fmtTime(secs) + ' (' + kb(lastBlob.size) + ', .' + lastExt + ')');
      H.out('Play it back above, or press Download Recording. Format: ' + lastExt.toUpperCase() + ' (the format your browser records in).');
      startBtn.disabled = false; stopBtn.disabled = true;
    };
    recorder.start(250);
    startedAt = Date.now();
    startBtn.disabled = true; stopBtn.disabled = false;
    setStatus('● Recording… 0:00');
    timer = setInterval(function () {
      var secs = (Date.now() - startedAt) / 1000;
      setStatus('● Recording… ' + fmtTime(secs));
      if (secs >= 600 && recorder.state === 'recording') { recorder.stop(); H.out('Stopped automatically at the 10-minute limit.'); }
    }, 500);
    H.out('Recording… speak now, then press Stop Recording.');
  });
  var stopBtn = H.btn('Stop Recording', function () {
    if (!recorder || recorder.state !== 'recording') return H.out('Nothing is recording right now. Press Start Recording first.');
    recorder.stop();
  }, true);
  stopBtn.disabled = true;
  H.btn('Download Recording', function () {
    if (!lastBlob) return H.out('Please record something first, then download it.');
    H.dl('voice-recording.' + lastExt, lastBlob);
    H.out('Your recording (' + kb(lastBlob.size) + ') is downloading.');
  }, true);
};

/* ---------- 13. Audio converter (WAV / MP3 via lamejs) ---------- */
TOOLS3['audio-converter'] = function (H) {
  var f = H.field('Choose audio file (MP3, WAV, OGG, M4A…)', H.fileIn('audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm'));
  var fmt = H.field('Convert to', H.sel([['wav', 'WAV (lossless, larger file)'], ['mp3', 'MP3 (128 kbps, smaller file)']], 'wav'));
  H.out('Convert audio in your browser. Only formats your browser can decode are supported (MP3/WAV/OGG usually work; some M4A/AAC files may not). Very long files use a lot of memory — keep files under about 100 MB.');
  H.btn('Convert & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an audio file first.');
    if (fmt.value === 'mp3' && typeof lamejs === 'undefined') {
      return H.out('MP3 encoding library (lamejs) did not load on this page, so MP3 is unavailable right now. Please choose WAV, or refresh the page and try again.');
    }
    H.out('Decoding audio…');
    var buffer;
    try { buffer = await decodeAudio(file); }
    catch (e) { return H.out('Could not decode this audio file. It may be corrupted or in a format this browser cannot read. Try MP3, WAV or OGG.'); }
    var info = 'Duration ' + buffer.duration.toFixed(1) + ' s, ' + buffer.sampleRate + ' Hz, ' + buffer.numberOfChannels + ' channel(s).';
    if (fmt.value === 'wav') {
      var channels = [];
      for (var c = 0; c < buffer.numberOfChannels; c++) channels.push(buffer.getChannelData(c));
      var wav = wavBlob(channels, buffer.sampleRate);
      H.dl(baseName(file.name) + '.wav', wav);
      return H.out('Done. ' + info + '\nWAV file (' + kb(wav.size) + ') is downloading.');
    }
    // MP3: resample to 44.1 kHz for encoder compatibility, max 2 channels.
    H.out('Encoding MP3… ' + info);
    await new Promise(function (r) { setTimeout(r, 30); });
    var nCh = Math.min(2, buffer.numberOfChannels), targetRate = 44100, work = buffer;
    if (buffer.sampleRate !== targetRate || buffer.numberOfChannels > 2) {
      var off = new OfflineAudioContext(nCh, Math.ceil(buffer.duration * targetRate), targetRate);
      var src = off.createBufferSource(); src.buffer = buffer; src.connect(off.destination); src.start();
      work = await off.startRendering();
    }
    function toInt16(data, start, count) {
      var out = new Int16Array(count);
      for (var i = 0; i < count; i++) { var s = Math.max(-1, Math.min(1, data[start + i] || 0)); out[i] = s < 0 ? s * 32768 : s * 32767; }
      return out;
    }
    var encoder = new lamejs.Mp3Encoder(nCh, targetRate, 128);
    var left = work.getChannelData(0), right = nCh > 1 ? work.getChannelData(1) : null;
    var parts = [], block = 1152;
    for (var i = 0; i < left.length; i += block) {
      var count = Math.min(block, left.length - i);
      var chunk = right ? encoder.encodeBuffer(toInt16(left, i, count), toInt16(right, i, count))
                        : encoder.encodeBuffer(toInt16(left, i, count));
      if (chunk.length) parts.push(new Uint8Array(chunk));
    }
    var end = encoder.flush();
    if (end.length) parts.push(new Uint8Array(end));
    var mp3 = new Blob(parts, { type: 'audio/mpeg' });
    H.dl(baseName(file.name) + '.mp3', mp3);
    H.out('Done. ' + info + '\nMP3 file (128 kbps, 44.1 kHz, ' + kb(mp3.size) + ') is downloading.');
  });
};

/* ---------- 14. Audio trimmer ---------- */
TOOLS3['audio-trimmer'] = function (H) {
  var f = H.field('Choose audio file', H.fileIn('audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm'));
  var startIn = H.field('Start (seconds)', H.inp('number', 0, 'e.g. 5'));
  startIn.step = '0.1'; startIn.min = '0';
  var endIn = H.field('End (seconds) — leave blank for the end of the file', H.inp('number', '', 'e.g. 25'));
  endIn.step = '0.1'; endIn.min = '0';
  var playerWrap = div(H, 'margin:12px 0');
  var player = document.createElement('audio'); player.controls = true; player.style.cssText = 'width:100%;display:none';
  playerWrap.appendChild(player);
  H.out('Cut a section from an audio file and download it as WAV. Choose the file first to see its total duration, then set start and end seconds.');
  var cache = { key: '', buffer: null };
  async function load() {
    var file = f.files[0]; if (!file) return null;
    var key = file.name + ':' + file.size + ':' + file.lastModified;
    if (cache.key === key && cache.buffer) return cache.buffer;
    var buffer = await decodeAudio(file);
    cache = { key: key, buffer: buffer };
    return buffer;
  }
  f.addEventListener('change', async function () {
    if (!f.files[0]) return;
    H.out('Loading audio…');
    try {
      var b = await load();
      H.out('Audio loaded. Total duration: ' + b.duration.toFixed(2) + ' seconds (' + b.sampleRate + ' Hz). Set start/end and press Trim.');
      if (!endIn.value) endIn.placeholder = 'e.g. ' + Math.floor(b.duration) + ' (full length ' + b.duration.toFixed(1) + ' s)';
    } catch (e) { cache = { key: '', buffer: null }; H.out('Could not decode this audio file. It may be corrupted or in a format this browser cannot read. Try MP3, WAV or OGG.'); }
  });
  H.btn('Trim & Download WAV', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose an audio file first.');
    var buffer;
    try { buffer = await load(); }
    catch (e) { return H.out('Could not decode this audio file. Try MP3, WAV or OGG.'); }
    var start = H.num(startIn, 0);
    var end = endIn.value === '' ? buffer.duration : H.num(endIn, NaN);
    if (isNaN(start) || isNaN(end)) return H.out('Please enter start and end as numbers of seconds (for example start 5, end 25).');
    if (start < 0) return H.out('Start cannot be negative. This file is ' + buffer.duration.toFixed(2) + ' seconds long.');
    if (start >= buffer.duration) return H.out('Start (' + start + ' s) is beyond the end of the file (' + buffer.duration.toFixed(2) + ' s). Enter a smaller start.');
    if (end <= start) return H.out('End must be greater than start. Example: start 5, end 25.');
    var clamped = false;
    if (end > buffer.duration) { end = buffer.duration; clamped = true; }
    var sr = buffer.sampleRate, from = Math.floor(start * sr), to = Math.ceil(end * sr), channels = [];
    for (var c = 0; c < buffer.numberOfChannels; c++) channels.push(buffer.getChannelData(c).subarray(from, to));
    var blob = wavBlob(channels, sr);
    player.src = URL.createObjectURL(blob); player.style.display = '';
    H.dl(baseName(file.name) + '-trimmed.wav', blob);
    H.out('Done. Trimmed ' + start.toFixed(2) + ' s → ' + end.toFixed(2) + ' s (' + (end - start).toFixed(2) + ' seconds, ' + kb(blob.size) + ' WAV) is downloading.' +
      (clamped ? '\nNote: your end time was past the file length, so it was set to the actual end (' + buffer.duration.toFixed(2) + ' s).' : '') +
      '\nYou can play the trimmed audio above.');
  });
};

/* ---------- 15. ZIP creator (JSZip) ---------- */
TOOLS3['zip-creator'] = function (H) {
  var f = H.field('Choose files to zip (you can select many)', H.fileIn('', true));
  var nameIn = H.field('ZIP file name', H.inp('text', 'my-files', 'my-files'));
  var comp = H.field('Compression', H.sel([['DEFLATE', 'Compress (smaller file)'], ['STORE', 'Store only (faster, no compression)']], 'DEFLATE'));
  H.out('Combine multiple files into one ZIP archive in your browser. Files are not uploaded. Very large totals (several hundred MB) may exceed browser memory.');
  f.addEventListener('change', function () {
    if (!f.files.length) return;
    var total = 0; for (var i = 0; i < f.files.length; i++) total += f.files[i].size;
    H.out(f.files.length + ' file(s) selected, total ' + kb(total) + '. Press Create ZIP.');
  });
  H.btn('Create ZIP & Download', async function () {
    if (!f.files.length) return H.out('Please choose at least one file first.');
    if (typeof JSZip === 'undefined') return H.out('The ZIP library (JSZip) did not load on this page, so ZIP creation is unavailable right now. Please refresh the page and try again.');
    var zip = new JSZip(), used = {}, total = 0;
    for (var i = 0; i < f.files.length; i++) {
      var file = f.files[i]; total += file.size;
      var entryName = file.name, n = 1;
      while (used[entryName.toLowerCase()]) {
        var dot = file.name.lastIndexOf('.');
        entryName = dot > 0 ? file.name.slice(0, dot) + ' (' + (++n) + ')' + file.name.slice(dot) : file.name + ' (' + (++n) + ')';
      }
      used[entryName.toLowerCase()] = true;
      zip.file(entryName, file);
    }
    H.out('Creating ZIP… 0%');
    var blob = await zip.generateAsync(
      { type: 'blob', compression: comp.value, compressionOptions: { level: 6 } },
      function (meta) { H.out('Creating ZIP… ' + Math.round(meta.percent) + '%'); }
    );
    var zipName = safeName(nameIn.value, 'my-files') + '.zip';
    H.dl(zipName, blob);
    H.out('Done. ' + f.files.length + ' file(s) (' + kb(total) + ') → ' + zipName + ' (' + kb(blob.size) + ') is downloading.');
  });
};

/* ---------- 16. ZIP extractor (JSZip) ---------- */
TOOLS3['zip-extractor'] = function (H) {
  var f = H.field('Choose ZIP file', H.fileIn('.zip,application/zip,application/x-zip-compressed'));
  var list = div(H, 'margin-top:16px');
  H.out('Open a ZIP archive and download individual files from it — nothing is uploaded. Password-protected ZIPs cannot be extracted here. Only open files from sources you trust, and scan downloads with antivirus.');
  var entries = [];
  H.btn('Open ZIP & List Files', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose a ZIP file first.');
    if (typeof JSZip === 'undefined') return H.out('The ZIP library (JSZip) did not load on this page, so extraction is unavailable right now. Please refresh the page and try again.');
    list.innerHTML = ''; entries = [];
    H.out('Reading ZIP…');
    var zip;
    try { zip = await JSZip.loadAsync(file); }
    catch (e) { return H.out('Could not open this file as a ZIP archive. It may be corrupted, password-protected, or not really a ZIP (RAR/7z are not supported).'); }
    var totalSize = 0, fileCount = 0;
    Object.keys(zip.files).sort().forEach(function (path) {
      var entry = zip.files[path];
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px solid #d7e0ee;border-radius:10px;padding:10px 12px;margin:8px 0;word-break:break-all';
      var label = document.createElement('span');
      var size = entry._data && typeof entry._data.uncompressedSize === 'number' ? entry._data.uncompressedSize : null;
      if (entry.dir) {
        label.textContent = '📁 ' + path;
      } else {
        fileCount++; if (size) totalSize += size;
        label.textContent = path + (size != null ? '  (' + kb(size) + ')' : '');
        entries.push(entry);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'act ghost'; b.textContent = 'Download';
        b.style.flexShrink = '0';
        b.onclick = async function () {
          b.disabled = true; b.textContent = 'Extracting…';
          try {
            var blob = await entry.async('blob');
            H.dl(path.split('/').pop() || 'file', blob);
            H.out('Downloading ' + path + ' (' + kb(blob.size) + ').');
          } catch (e) {
            H.out('Could not extract ' + path + '. It may be password-protected or corrupted.');
          }
          b.disabled = false; b.textContent = 'Download';
        };
        row.appendChild(label); row.appendChild(b); list.appendChild(row);
        return;
      }
      row.appendChild(label); list.appendChild(row);
    });
    if (!fileCount) return H.out('This ZIP archive contains no files (only folders, or it is empty).');
    H.out('ZIP opened: ' + fileCount + ' file(s)' + (totalSize ? ', ' + kb(totalSize) + ' uncompressed' : '') + '. Use the Download button next to each file, or Download All below.');
  });
  H.btn('Download All Files', async function () {
    if (!entries.length) return H.out('Please open a ZIP file first, then use Download All.');
    H.out('Downloading ' + entries.length + ' file(s) one by one. If your browser asks about multiple downloads, allow them for this site.');
    for (var i = 0; i < entries.length; i++) {
      try {
        var blob = await entries[i].async('blob');
        H.dl(entries[i].name.split('/').pop() || 'file', blob);
      } catch (e) { H.out('Could not extract ' + entries[i].name + ' (password-protected or corrupted). Continuing with the rest…'); }
      await new Promise(function (r) { setTimeout(r, 450); });
    }
    H.out('Finished sending ' + entries.length + ' file(s) to your downloads.');
  }, true);
};

/* ---------- 17. File hash checker (SHA-256/384/512) ---------- */
TOOLS3['file-hash-checker'] = function (H) {
  var f = H.field('Choose file', H.fileIn(''));
  var algo = H.field('Hash algorithm', H.sel([['SHA-256', 'SHA-256'], ['SHA-384', 'SHA-384'], ['SHA-512', 'SHA-512']], 'SHA-256'));
  var compare = H.field('Expected hash to compare (optional — paste from the download page)', H.area('', 'Paste the expected hash here'));
  var lastHash = '', lastAlgo = '';
  H.out('Calculate a file\'s SHA hash and compare it with the publisher\'s hash to verify the download is genuine and uncorrupted. The file is processed locally. Very large files (over ~500 MB) may exceed browser memory.');
  function verdict() {
    var expected = (compare.value || '').replace(/[\s:]/g, '').toLowerCase();
    if (!expected || !lastHash) return '';
    return expected === lastHash
      ? '\n\n✅ MATCH — the file hash equals the expected ' + lastAlgo + ' hash.'
      : '\n\n❌ NO MATCH — the file hash differs from the expected hash. The file may be corrupted, modified, or you pasted a hash for a different algorithm/file.';
  }
  H.btn('Calculate Hash', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose a file first.');
    if (!window.crypto || !crypto.subtle) return H.out('Secure hashing (crypto.subtle) is unavailable here. This tool needs a secure HTTPS page in a modern browser.');
    H.out('Calculating ' + algo.value + ' for ' + file.name + ' (' + kb(file.size) + ')…');
    var digest = await crypto.subtle.digest(algo.value, await H.readBuf(file));
    lastHash = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    lastAlgo = algo.value;
    H.out(file.name + ' (' + kb(file.size) + ')\n' + lastAlgo + ':\n' + lastHash + verdict());
  });
  compare.addEventListener('input', function () {
    if (lastHash) H.out(lastAlgo + ':\n' + lastHash + verdict());
  });
  H.copyBtn(function () { return lastHash; });
};

/* ---------- 18. Image compare (side by side + difference %) ---------- */
TOOLS3['image-compare'] = function (H) {
  var fa = H.field('First image (A)', H.fileIn('image/*'));
  var fb = H.field('Second image (B)', H.fileIn('image/*'));
  H.out('Compare two images side by side with a pixel-difference score. If the dimensions differ, image B is resized to match A for the calculation (this is stated in the result). Transparency is flattened onto white.');
  H.btn('Compare Images', async function () {
    if (!fa.files[0] || !fb.files[0]) return H.out('Please choose both images (A and B) first.');
    var imgA = await H.loadImg(fa.files[0]), imgB = await H.loadImg(fb.files[0]);
    var scale = Math.min(1, 800 / Math.max(imgA.naturalWidth, imgA.naturalHeight));
    var w = Math.max(1, Math.round(imgA.naturalWidth * scale)), h = Math.max(1, Math.round(imgA.naturalHeight * scale));
    function pixels(img) {
      var cv = mkCanvas(w, h), ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h);
    }
    var pa = pixels(imgA), pb = pixels(imgB);
    var diff = new ImageData(w, h);
    var totalAbs = 0, changed = 0, px = w * h;
    for (var i = 0; i < pa.data.length; i += 4) {
      var dr = Math.abs(pa.data[i] - pb.data[i]), dg = Math.abs(pa.data[i + 1] - pb.data[i + 1]), db = Math.abs(pa.data[i + 2] - pb.data[i + 2]);
      totalAbs += dr + dg + db;
      if (Math.max(dr, dg, db) > 16) changed++;
      diff.data[i] = Math.min(255, dr * 3); diff.data[i + 1] = Math.min(255, dg * 3); diff.data[i + 2] = Math.min(255, db * 3); diff.data[i + 3] = 255;
    }
    var diffPct = (totalAbs / (px * 3)) / 255 * 100;
    var changedPct = changed / px * 100;
    // Side-by-side panel: A | B | Difference
    var panelW = 420, panelH = 330, labelH = 34;
    var cv = mkCanvas(panelW * 3 + 16, panelH + labelH), ctx = cv.getContext('2d');
    ctx.fillStyle = '#eef2f8'; ctx.fillRect(0, 0, cv.width, cv.height);
    var diffCv = mkCanvas(w, h); diffCv.getContext('2d').putImageData(diff, 0, 0);
    var panels = [[imgA, 'A — ' + fa.files[0].name], [imgB, 'B — ' + fb.files[0].name], [diffCv, 'Difference (bright = changed)']];
    panels.forEach(function (p, idx) {
      var x = idx * (panelW + 8);
      var iw = p[0].naturalWidth || p[0].width, ih = p[0].naturalHeight || p[0].height;
      var s = Math.min(panelW / iw, panelH / ih);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 0, panelW, panelH);
      ctx.drawImage(p[0], x + (panelW - iw * s) / 2, (panelH - ih * s) / 2, iw * s, ih * s);
      ctx.fillStyle = '#0b1f3a'; ctx.font = '700 17px Arial, sans-serif'; ctx.textAlign = 'center';
      var label = p[1].length > 42 ? p[1].slice(0, 42) + '…' : p[1];
      ctx.fillText(label, x + panelW / 2, panelH + 24);
    });
    H.preview(cv);
    var sameSize = imgA.naturalWidth === imgB.naturalWidth && imgA.naturalHeight === imgB.naturalHeight;
    H.out(
      'Image A: ' + imgA.naturalWidth + ' × ' + imgA.naturalHeight + ' px (' + kb(fa.files[0].size) + ')\n' +
      'Image B: ' + imgB.naturalWidth + ' × ' + imgB.naturalHeight + ' px (' + kb(fb.files[0].size) + ')\n\n' +
      'Average pixel difference: ' + diffPct.toFixed(2) + '%\n' +
      'Pixels visibly changed: ' + changedPct.toFixed(2) + '% of pixels\n\n' +
      (diffPct === 0 ? 'The images are pixel-identical' + (sameSize ? '.' : ' after resizing B to A\'s dimensions.') :
        diffPct < 1 ? 'The images are nearly identical (tiny compression-level differences).' :
        diffPct < 10 ? 'The images are similar with noticeable differences — see the bright areas in the Difference panel.' :
        'The images are substantially different — see the Difference panel.') +
      (sameSize ? '' : '\nNote: dimensions differ, so B was resized to ' + w + ' × ' + h + ' px for this calculation.'));
  });
};

/* ---------- 19. Colour palette generator ---------- */
TOOLS3['color-palette-generator'] = function (H) {
  var base = colorIn(H, 'Base colour', '#0b3d91');
  var hexIn = H.field('…or type a hex colour', H.inp('text', '#0B3D91', '#0B3D91'));
  var harmony = H.field('Harmony type', H.sel([
    ['complementary', 'Complementary'], ['analogous', 'Analogous'], ['triadic', 'Triadic'],
    ['split', 'Split-complementary'], ['tetradic', 'Tetradic (square)'], ['mono', 'Monochromatic']], 'complementary'));
  var swatches = div(H, 'display:flex;flex-wrap:wrap;gap:12px;margin:18px 0');
  H.out('Pick a base colour and harmony type to generate a matching 5-colour palette. Click any swatch to copy its hex code.');
  var palette = [];
  var recipes = {
    complementary: [[0, 0, 0], [180, 0, 0], [0, -10, 20], [180, -10, -18], [0, 5, -22]],
    analogous: [[-40, 0, 8], [-20, 0, 0], [0, 0, 0], [20, 0, 0], [40, 0, -8]],
    triadic: [[0, 0, 0], [120, 0, 0], [240, 0, 0], [120, -15, 20], [240, -15, -18]],
    split: [[0, 0, 0], [150, 0, 0], [210, 0, 0], [150, -15, 20], [210, -15, -18]],
    tetradic: [[0, 0, 0], [90, 0, 0], [180, 0, 0], [270, 0, 0], [0, -10, 22]],
    mono: [[0, 10, -28], [0, 5, -14], [0, 0, 0], [0, -12, 16], [0, -25, 32]]
  };
  function copyText(t, doneMsg) {
    function done() { H.out(doneMsg); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { H.out(t); });
    else H.out(t);
  }
  function generate() {
    var hsl = hexHsl(base.value);
    if (!hsl) { H.out('Please pick a valid base colour.'); return; }
    palette = recipes[harmony.value].map(function (r, i) {
      return (r[0] === 0 && r[1] === 0 && r[2] === 0 && i !== 4) ? base.value.toUpperCase()
        : hslHex(hsl.h + r[0], hsl.s + r[1], Math.max(6, Math.min(94, hsl.l + r[2])));
    });
    // Ensure the exact base colour appears once
    if (palette.indexOf(base.value.toUpperCase()) < 0) palette[2] = base.value.toUpperCase();
    swatches.innerHTML = '';
    palette.forEach(function (hex) {
      var c = hexRgb(hex), lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
      var card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'flex:1 1 120px;min-width:110px;height:130px;border:1px solid #d7e0ee;border-radius:14px;cursor:pointer;background:' + hex +
        ';color:' + (lum > 0.6 ? '#0b1f3a' : '#ffffff') + ';font-weight:800;font-size:16px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:12px;gap:4px';
      card.innerHTML = '<span>' + hex + '</span><span style="font-size:12px;font-weight:600;opacity:.85">Click to copy</span>';
      card.onclick = function () { copyText(hex, 'Copied ' + hex + ' to your clipboard.'); };
      swatches.appendChild(card);
    });
    H.out('Palette from ' + base.value.toUpperCase() + ' (' + harmony.options[harmony.selectedIndex].text + '):\n' + palette.join('   ') + '\nClick a swatch to copy its hex code.');
  }
  base.addEventListener('input', function () { hexIn.value = base.value.toUpperCase(); generate(); });
  harmony.addEventListener('change', generate);
  hexIn.addEventListener('change', function () {
    var v = hexIn.value.trim(); if (v && v.charAt(0) !== '#') v = '#' + v;
    if (!hexRgb(v)) { H.out('"' + hexIn.value + '" is not a valid hex colour. Use the format #RRGGBB, for example #0B3D91.'); return; }
    base.value = v; hexIn.value = v.toUpperCase(); generate();
  });
  H.btn('Generate Palette', generate);
  H.btn('Copy All Hex Codes', function () {
    if (!palette.length) generate();
    copyText(palette.join(', '), 'Copied all hex codes: ' + palette.join(', '));
  }, true);
  H.btn('Copy CSS Variables', function () {
    if (!palette.length) generate();
    var css = ':root {\n' + palette.map(function (hex, i) { return '  --color-' + (i + 1) + ': ' + hex + ';'; }).join('\n') + '\n}';
    copyText(css, 'Copied CSS variables:\n' + css);
  }, true);
  H.btn('Download Palette PNG', function () {
    if (!palette.length) generate();
    var cv = mkCanvas(1200, 630), ctx = cv.getContext('2d');
    palette.forEach(function (hex, i) {
      var x = i * 240, c = hexRgb(hex), lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
      ctx.fillStyle = hex; ctx.fillRect(x, 0, 240, 630);
      ctx.fillStyle = lum > 0.6 ? '#0b1f3a' : '#ffffff';
      ctx.font = '800 34px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(hex, x + 120, 570);
    });
    H.canvasDL(cv, 'colour-palette-' + base.value.replace('#', '') + '.png', 'image/png');
    H.out('Palette image (1200 × 630 px) is downloading.');
  }, true);
  generate();
};

/* ---------- 20. PDF editor — add text / page numbers / date (PDFLib) ---------- */
TOOLS3['pdf-editor-add-text'] = function (H) {
  var f = H.field('Choose PDF file', H.fileIn('.pdf,application/pdf'));
  var text = H.field('Text to add (optional — one or more lines)', H.area('', 'e.g. Approved by Shahid Digital Designs'));
  var pagesIn = H.field('Apply text to pages ("all", or e.g. 1, 3-5)', H.inp('text', 'all', 'all'));
  var pos = H.field('Text position', H.sel([
    ['top-left', 'Top left'], ['top-center', 'Top centre'], ['center', 'Centre of page'],
    ['bottom-left', 'Bottom left'], ['bottom-center', 'Bottom centre'], ['bottom-right', 'Bottom right']], 'bottom-center'));
  var fontSize = H.field('Text size (points)', H.inp('number', 14, '14'));
  var color = colorIn(H, 'Text colour', '#c0392b');
  var pageNums = check(H, 'Add page numbers ("Page X of Y", bottom centre, all pages)', true);
  var dateStamp = check(H, 'Add today\'s date stamp (top right, all pages)', false);
  H.out('Add overlay text, page numbers and/or a date stamp to a PDF, then download the edited copy. Honest limit: this adds new text on top — it cannot edit or remove text already inside the PDF. Password-protected PDFs are not supported. Text must use English/Latin characters.');
  H.btn('Add to PDF & Download', async function () {
    var file = f.files[0]; if (!file) return H.out('Please choose a PDF file first.');
    if (typeof PDFLib === 'undefined') return H.out('The PDF library (PDFLib) did not load on this page, so PDF editing is unavailable right now. Please refresh the page and try again.');
    var lines = text.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length && !pageNums.checked && !dateStamp.checked) {
      return H.out('Nothing to add. Type some text, or tick page numbers / date stamp.');
    }
    var size = H.num(fontSize, 14);
    if (!(size >= 6 && size <= 72)) return H.out('Text size must be between 6 and 72 points.');
    var badChar = lines.join(' ').match(/[^\x20-\x7E\xA0-\xFF‘’“”–—•€]/);
    if (badChar) return H.out('The text contains a character ("' + badChar[0] + '") that the standard PDF font cannot print. Please use English/Latin characters only.');
    var doc;
    try { doc = await PDFLib.PDFDocument.load(await H.readBuf(file)); }
    catch (e) { return H.out('Could not open this PDF. It may be password-protected or corrupted. Password-protected PDFs are not supported by this tool.'); }
    var total = doc.getPageCount();
    var targets = parsePages(pagesIn.value, total);
    if (lines.length && !targets.length) return H.out('No valid pages selected. This PDF has ' + total + ' page(s) — use "all" or numbers like 1, 3-5.');
    var font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    var rgb = hexRgb(color.value) || { r: 192, g: 57, b: 43 };
    var col = PDFLib.rgb(rgb.r / 255, rgb.g / 255, rgb.b / 255);
    var today = new Date();
    var dateStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    doc.getPages().forEach(function (page, idx) {
      var pw = page.getWidth(), ph = page.getHeight(), margin = 36;
      if (lines.length && targets.indexOf(idx) >= 0) {
        // Auto-shrink if a line is wider than the page
        var fs = size, maxLineW = Math.max.apply(null, lines.map(function (l) { return font.widthOfTextAtSize(l, fs); }));
        while (maxLineW > pw - margin * 2 && fs > 6) { fs -= 1; maxLineW = Math.max.apply(null, lines.map(function (l) { return font.widthOfTextAtSize(l, fs); })); }
        var lineH = fs * 1.3, blockH = lineH * lines.length;
        var startY;
        if (pos.value.indexOf('top') === 0) startY = ph - margin - fs;
        else if (pos.value === 'center') startY = ph / 2 + blockH / 2 - fs;
        else startY = margin + blockH - fs + (pageNums.checked && pos.value === 'bottom-center' ? 20 : 0);
        lines.forEach(function (line, li) {
          var lw = font.widthOfTextAtSize(line, fs), x;
          if (pos.value.indexOf('left') > 0) x = margin;
          else if (pos.value.indexOf('right') > 0) x = pw - margin - lw;
          else x = (pw - lw) / 2;
          page.drawText(line, { x: x, y: startY - li * lineH, size: fs, font: font, color: col });
        });
      }
      if (pageNums.checked) {
        var label = 'Page ' + (idx + 1) + ' of ' + total, ls = 10;
        page.drawText(label, { x: (pw - font.widthOfTextAtSize(label, ls)) / 2, y: 24, size: ls, font: font, color: col });
      }
      if (dateStamp.checked) {
        var ds = 10;
        page.drawText(dateStr, { x: pw - margin - font.widthOfTextAtSize(dateStr, ds), y: ph - margin, size: ds, font: font, color: col });
      }
    });
    var bytes = await doc.save();
    H.dl(baseName(file.name) + '-edited.pdf', new Blob([bytes], { type: 'application/pdf' }));
    var done = [];
    if (lines.length) done.push('text on ' + targets.length + ' page(s)');
    if (pageNums.checked) done.push('page numbers');
    if (dateStamp.checked) done.push('date stamp ' + dateStr);
    H.out('Done. Added ' + done.join(', ') + ' to this ' + total + '-page PDF. The edited copy is downloading — your original file is unchanged.');
  });
};

})();
