// Shahid Digital Tools — Batch 11 (TOOLS3): PDF/CSV, audio speed & ringtone,
// upside-down/mirror text, age/date/time and percentage-change calculators.
// All run in the browser. PDF reading uses the pdf.js global (pdfjsLib) and
// MP3 encoding uses the lamejs global, loaded by the page where needed.
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {
  var TOOLS3 = window.TOOLS3;

  /* ---------------- shared helpers ---------------- */

  function div(H, css) {
    var d = document.createElement('div');
    if (css) d.style.cssText = css;
    H.app.appendChild(d);
    return d;
  }
  function kb(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  }
  function baseName(name) { return (name || 'file').replace(/\.[^.]+$/, '') || 'file'; }
  function note(H, text) {
    var p = document.createElement('p');
    p.style.cssText = 'margin:14px 0 0;line-height:1.6;color:#42526b;font-size:14px';
    p.textContent = text;
    H.app.appendChild(p);
    return p;
  }
  function decodeAudio(file) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.reject(new Error('Web Audio is not supported in this browser.'));
    var ctx = new AC();
    return file.arrayBuffer().then(function (buf) { return ctx.decodeAudioData(buf); })
      .then(function (b) { ctx.close(); return b; },
            function (e) { ctx.close(); throw e; });
  }
  // Render (a section of) an AudioBuffer through an OfflineAudioContext at
  // 44.1 kHz, optionally at a playback rate and with a fade-out, then encode
  // MP3 with lamejs. Returns a Promise<Blob>.
  function renderMp3(buffer, opts) {
    opts = opts || {};
    var start = Math.max(0, opts.start || 0);
    var end = Math.min(buffer.duration, opts.end == null ? buffer.duration : opts.end);
    var rate = opts.rate || 1;
    var fadeOut = opts.fadeOut || 0; // seconds, in output time
    var nCh = Math.min(2, buffer.numberOfChannels);
    var targetRate = 44100;
    var outDur = (end - start) / rate;
    var off = new OfflineAudioContext(nCh, Math.max(1, Math.ceil(outDur * targetRate)), targetRate);
    var src = off.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    var gain = off.createGain();
    if (fadeOut > 0 && outDur > fadeOut) {
      gain.gain.setValueAtTime(1, outDur - fadeOut);
      gain.gain.linearRampToValueAtTime(0, outDur);
    }
    src.connect(gain); gain.connect(off.destination);
    src.start(0, start, end - start);
    return off.startRendering().then(function (work) {
      function toInt16(data, from, count) {
        var a = new Int16Array(count);
        for (var i = 0; i < count; i++) {
          var s = Math.max(-1, Math.min(1, data[from + i] || 0));
          a[i] = s < 0 ? s * 32768 : s * 32767;
        }
        return a;
      }
      var encoder = new lamejs.Mp3Encoder(nCh, targetRate, 128);
      var left = work.getChannelData(0);
      var right = nCh > 1 ? work.getChannelData(1) : null;
      var parts = [], block = 1152;
      for (var i = 0; i < left.length; i += block) {
        var count = Math.min(block, left.length - i);
        var chunk = right
          ? encoder.encodeBuffer(toInt16(left, i, count), toInt16(right, i, count))
          : encoder.encodeBuffer(toInt16(left, i, count));
        if (chunk.length) parts.push(new Uint8Array(chunk));
      }
      var tail = encoder.flush();
      if (tail.length) parts.push(new Uint8Array(tail));
      return new Blob(parts, { type: 'audio/mpeg' });
    });
  }
  function audioPlayer(H) {
    var wrap = div(H, 'margin:12px 0');
    var player = document.createElement('audio');
    player.controls = true;
    player.style.cssText = 'width:100%;display:none';
    wrap.appendChild(player);
    return player;
  }
  function parseDateInput(v) {
    if (!v) return null;
    var p = v.split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(d.getTime()) || d.getFullYear() !== +p[0] || d.getMonth() !== +p[1] - 1 || d.getDate() !== +p[2]) return null;
    return d;
  }
  // Calendar difference from a to b (a <= b): {years, months, days}
  function ymdDiff(a, b) {
    var y = b.getFullYear() - a.getFullYear();
    var m = b.getMonth() - a.getMonth();
    var d = b.getDate() - a.getDate();
    if (d < 0) {
      m--;
      var prevMonthDays = new Date(b.getFullYear(), b.getMonth(), 0).getDate();
      d += prevMonthDays;
    }
    if (m < 0) { y--; m += 12; }
    return { years: y, months: m, days: d };
  }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function ymdText(t) {
    return plural(t.years, 'year') + ', ' + plural(t.months, 'month') + ', ' + plural(t.days, 'day');
  }

  /* ---------------- 1. PDF to CSV ---------------- */
  TOOLS3['pdf-to-csv'] = function (H) {
    var f = H.field('Choose PDF file', H.fileIn('application/pdf,.pdf'));
    var mode = H.field('How to split text into columns', H.sel([
      ['smart', 'Smart columns — split where there is a wide gap (best for tables)'],
      ['line', 'One column per line — whole line in a single cell']
    ], 'smart'));
    var pageCol = H.field('Add a "Page" column', H.sel([
      ['yes', 'Yes — first column shows the page number'],
      ['no', 'No']
    ], 'yes'));
    var preview = H.field('CSV preview (first lines)', H.area('', 'Converted CSV will appear here…'));
    preview.readOnly = true;
    var csvText = '', csvName = 'converted.csv';
    H.out('Extract the text lines from a PDF and download them as a CSV file you can open in Excel or Google Sheets. Scanned/photo PDFs have no text layer — use OCR Image to Text for those.');
    H.btn('Convert PDF to CSV', async function () {
      var file = f.files[0];
      if (!file) return H.out('Please choose a PDF file first.');
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
        return H.out('That does not look like a PDF file. Please choose a file ending in .pdf.');
      }
      if (typeof pdfjsLib === 'undefined') {
        return H.out('PDF reader (pdf.js) did not load on this page. Check your internet connection and refresh, then try again.');
      }
      H.out('Reading PDF…');
      csvText = ''; preview.value = '';
      var pdf;
      try {
        if(pdfjsLib.GlobalWorkerOptions)pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        pdf = await pdfjsLib.getDocument({ data: await H.readBuf(file) }).promise;
      } catch (e) {
        return H.out('Could not read this PDF (' + ((e && e.message) || e) + '). It may be corrupted or password-protected.');
      }
      function csvCell(s) {
        s = String(s == null ? '' : s);
        return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      var rows = [], totalLines = 0;
      try {
        for (var p = 1; p <= pdf.numPages; p++) {
          var page = await pdf.getPage(p);
          var tc = await page.getTextContent();
          var items = tc.items.filter(function (it) {
            return typeof it.str === 'string' && it.str.trim() !== '';
          }).map(function (it) {
            return { str: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0,
                     h: it.height || Math.abs(it.transform[3]) || 10 };
          });
          // Group items into lines by vertical position (tolerance ~ half line height).
          items.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
          var lines = [];
          items.forEach(function (it) {
            var line = null;
            for (var i = 0; i < lines.length; i++) {
              if (Math.abs(lines[i].y - it.y) <= Math.max(2, it.h * 0.5)) { line = lines[i]; break; }
            }
            if (!line) { line = { y: it.y, items: [] }; lines.push(line); }
            line.items.push(it);
          });
          lines.sort(function (a, b) { return b.y - a.y; });
          lines.forEach(function (line) {
            line.items.sort(function (a, b) { return a.x - b.x; });
            var cells;
            if (mode.value === 'line') {
              cells = [line.items.map(function (it) { return it.str.trim(); }).join(' ')];
            } else {
              cells = [];
              var cur = null, prevEnd = null;
              line.items.forEach(function (it) {
                var gap = prevEnd == null ? 0 : it.x - prevEnd;
                // Wide gap (more than ~1.2 characters) starts a new column;
                // a small gap is just a space inside the same cell.
                if (cur === null || gap > Math.max(10, it.h * 1.2)) {
                  cur = it.str.trim();
                  cells.push(cur);
                } else {
                  cur += (gap > it.h * 0.25 ? ' ' : '') + it.str.trim();
                  cells[cells.length - 1] = cur;
                }
                prevEnd = it.x + it.w;
              });
            }
            if (pageCol.value === 'yes') cells.unshift(String(p));
            rows.push(cells.map(csvCell).join(','));
            totalLines++;
          });
        }
      } catch (e) {
        return H.out('Something went wrong while extracting text (' + ((e && e.message) || e) + '). Try another PDF.');
      }
      if (!totalLines) {
        return H.out('No text was found in this PDF (' + pdf.numPages + ' page(s)). It is probably scanned images — use the OCR Image to Text tool instead. No CSV was created.');
      }
      csvText = rows.join('\r\n');
      csvName = baseName(file.name) + '.csv';
      var shown = rows.slice(0, 30);
      preview.value = shown.join('\n') + (rows.length > 30 ? '\n… (' + (rows.length - 30) + ' more lines in the download)' : '');
      H.out('Done. Extracted ' + totalLines + ' line(s) from ' + pdf.numPages + ' page(s). Check the preview, then press Download CSV. If columns look merged, try the other split option and convert again.');
    });
    H.btn('Download CSV', function () {
      if (!csvText) return H.out('Nothing to download yet — choose a PDF and press Convert PDF to CSV first.');
      // BOM so Excel opens UTF-8 text correctly.
      H.dlText(csvName, '﻿' + csvText, 'text/csv;charset=utf-8');
      H.out('Your CSV file (' + csvName + ') is downloading.');
    }, true);
  };

  /* ---------------- 2. CSV to PDF ---------------- */
  TOOLS3['csv-to-pdf'] = function (H) {
    var f = H.field('Choose CSV file (or paste CSV below)', H.fileIn('text/csv,.csv,.txt'));
    var paste = H.field('…or paste CSV text here', H.area('', 'Name,City,Score\nAli,Lahore,85\nSara,Karachi,92'));
    var title = H.field('Table title (optional)', H.inp('text', '', 'e.g. Student Results'));
    var header = H.field('First row is a header', H.sel([['yes', 'Yes'], ['no', 'No']], 'yes'));
    var orient = H.field('Page orientation', H.sel([
      ['portrait', 'Portrait'], ['landscape', 'Landscape (better for wide tables)']
    ], 'portrait'));
    var tableWrap = div(H, 'margin:14px 0;overflow-x:auto');
    var parsed = null;
    H.out('Turn a CSV file into a clean printable table. Press Print / Save as PDF and choose "Save as PDF" in the print window.');

    function parseCsv(text) {
      var rows = [], row = [], cell = '', inQuotes = false, i, c;
      text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      for (i = 0; i < text.length; i++) {
        c = text[i];
        if (inQuotes) {
          if (c === '"') {
            if (text[i + 1] === '"') { cell += '"'; i++; }
            else inQuotes = false;
          } else cell += c;
        } else if (c === '"') inQuotes = true;
        else if (c === ',') { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += c;
      }
      if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
      return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
    }
    function tableHtml(rows, forPrint) {
      var maxCols = 0;
      rows.forEach(function (r) { if (r.length > maxCols) maxCols = r.length; });
      var html = '<table style="border-collapse:collapse;width:100%;font-size:' + (forPrint ? '12px' : '14px') + '">';
      rows.forEach(function (r, ri) {
        var isHead = header.value === 'yes' && ri === 0;
        html += '<tr>';
        for (var ci = 0; ci < maxCols; ci++) {
          var v = r[ci] == null ? '' : r[ci];
          html += '<' + (isHead ? 'th' : 'td') + ' style="border:1px solid #b9c6da;padding:6px 8px;text-align:left;vertical-align:top;' +
            (isHead ? 'background:#0b1f3a;color:#fff;' : (ri % 2 ? 'background:#f4f7fc;' : '')) + '">' +
            H.esc(v) + '</' + (isHead ? 'th' : 'td') + '>';
        }
        html += '</tr>';
      });
      return html + '</table>';
    }
    async function getRows() {
      var text = paste.value.trim();
      if (!text && f.files[0]) text = await f.files[0].text();
      if (!text) return null;
      return parseCsv(text);
    }
    H.btn('Preview Table', async function () {
      var rows;
      try { rows = await getRows(); }
      catch (e) { return H.out('Could not read that file. Please choose a plain .csv file, or paste the CSV text.'); }
      if (!rows || !rows.length) {
        tableWrap.innerHTML = ''; parsed = null;
        return H.out('No CSV data found. Choose a CSV file or paste CSV text (one row per line, commas between columns), then press Preview Table.');
      }
      parsed = rows;
      var shown = rows.slice(0, 100);
      tableWrap.innerHTML = tableHtml(shown, false);
      H.out('Preview: ' + rows.length + ' row(s), ' + Math.max.apply(null, rows.map(function (r) { return r.length; })) +
        ' column(s).' + (rows.length > 100 ? ' Only the first 100 rows are previewed; all rows will print.' : '') +
        ' Press Print / Save as PDF when it looks right.');
    });
    H.btn('Print / Save as PDF', async function () {
      var rows = parsed;
      if (!rows) {
        try { rows = await getRows(); } catch (e) { rows = null; }
      }
      if (!rows || !rows.length) {
        return H.out('No CSV data yet. Choose a CSV file or paste CSV text, then press Preview Table first.');
      }
      var w = window.open('', '_blank');
      if (!w) {
        return H.out('Your browser blocked the print window (popup blocker). Allow popups for this site, then press Print / Save as PDF again.');
      }
      var t = title.value.trim();
      w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' +
        H.esc(t || 'CSV Table') + '</title><style>' +
        '@page{size:A4 ' + orient.value + ';margin:14mm}' +
        'body{font-family:Arial,Helvetica,sans-serif;color:#0b1f3a;margin:0}' +
        'h1{font-size:20px;margin:0 0 14px}table{page-break-inside:auto}' +
        'tr{page-break-inside:avoid}</style></head><body>' +
        (t ? '<h1>' + H.esc(t) + '</h1>' : '') +
        tableHtml(rows, true) +
        '</body></html>');
      w.document.close();
      w.focus();
      setTimeout(function () { w.print(); }, 350);
      H.out('Print window opened with ' + rows.length + ' row(s). In the print dialog choose "Save as PDF" as the destination to download the PDF file.');
    }, true);
  };

  /* ---------------- 3. Audio speed changer ---------------- */
  TOOLS3['audio-speed-changer'] = function (H) {
    var f = H.field('Choose audio file (MP3, WAV, OGG, M4A…)', H.fileIn('audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm'));
    var speed = H.field('Speed (0.5× slow – 2× fast)', H.inp('range', '1'));
    speed.min = '0.5'; speed.max = '2'; speed.step = '0.05';
    speed.style.width = '100%';
    var speedLabel = div(H, 'font-weight:700;color:#0b1f3a;margin:2px 0 8px');
    var pitch = H.field('Keep original pitch while playing', H.sel([
      ['keep', 'Yes — voice pitch stays natural (playback only)'],
      ['change', 'No — pitch rises/falls with speed (also in the download)']
    ], 'keep'));
    var player = audioPlayer(H);
    var cache = { key: '', buffer: null, url: '' };
    function rate() { return Math.min(2, Math.max(0.5, parseFloat(speed.value) || 1)); }
    function showSpeed() {
      var r = rate();
      speedLabel.textContent = 'Speed: ' + r.toFixed(2) + '×' +
        (cache.buffer ? ' — new length about ' + (cache.buffer.duration / r).toFixed(1) + ' s (original ' + cache.buffer.duration.toFixed(1) + ' s)' : '');
      player.playbackRate = r;
      player.preservesPitch = pitch.value === 'keep';
      if ('mozPreservesPitch' in player) player.mozPreservesPitch = pitch.value === 'keep';
      if ('webkitPreservesPitch' in player) player.webkitPreservesPitch = pitch.value === 'keep';
    }
    speed.addEventListener('input', showSpeed);
    pitch.addEventListener('change', showSpeed);
    showSpeed();
    H.out('Play any audio file slower or faster, then download the changed-speed version as MP3. Note: in the downloaded file the pitch changes with the speed (faster = higher voice), like a sped-up recording.');
    async function load() {
      var file = f.files[0]; if (!file) return null;
      var key = file.name + ':' + file.size + ':' + file.lastModified;
      if (cache.key === key && cache.buffer) return cache.buffer;
      var buffer = await decodeAudio(file);
      if (cache.url) URL.revokeObjectURL(cache.url);
      cache = { key: key, buffer: buffer, url: URL.createObjectURL(file) };
      player.src = cache.url;
      player.style.display = 'block';
      showSpeed();
      return buffer;
    }
    f.addEventListener('change', async function () {
      if (!f.files[0]) return;
      H.out('Loading audio…');
      try {
        var b = await load();
        H.out('Audio loaded (' + b.duration.toFixed(1) + ' seconds). Move the speed slider and press play to hear it, then download when happy.');
      } catch (e) {
        cache = { key: '', buffer: null, url: '' };
        H.out('Could not decode this audio file. It may be corrupted or in a format this browser cannot read. Try MP3, WAV or OGG.');
      }
    });
    H.btn('Download at This Speed (MP3)', async function () {
      var file = f.files[0];
      if (!file) return H.out('Please choose an audio file first.');
      if (typeof lamejs === 'undefined') {
        return H.out('MP3 encoding library (lamejs) did not load on this page, so the download is unavailable right now. Refresh the page and try again. You can still play the file at any speed above.');
      }
      var buffer;
      try { buffer = await load(); }
      catch (e) { return H.out('Could not decode this audio file. Try MP3, WAV or OGG.'); }
      var r = rate();
      H.out('Rendering audio at ' + r.toFixed(2) + '×…');
      try {
        var mp3 = await renderMp3(buffer, { rate: r });
        H.dl(baseName(file.name) + '-' + r.toFixed(2) + 'x.mp3', mp3);
        H.out('Done. MP3 at ' + r.toFixed(2) + '× speed (' + (buffer.duration / r).toFixed(1) +
          ' seconds, ' + kb(mp3.size) + ') is downloading. Pitch in the file changes with speed, as noted above.');
      } catch (e) {
        H.out('Could not render this file (' + ((e && e.message) || e) + '). Very long files can run out of memory — try a shorter file.');
      }
    });
  };

  /* ---------------- 4. Ringtone maker ---------------- */
  TOOLS3['ringtone-maker'] = function (H) {
    var f = H.field('Choose audio / song file', H.fileIn('audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm'));
    var startIn = H.field('Start at (seconds)', H.inp('number', 0, 'e.g. 45'));
    startIn.step = '0.1'; startIn.min = '0';
    var lenIn = H.field('Ringtone length (seconds, max 30)', H.inp('number', 30, 'e.g. 30'));
    lenIn.step = '1'; lenIn.min = '1'; lenIn.max = '30';
    var fade = H.field('Fade out at the end', H.sel([
      ['yes', 'Yes — gentle 1.5 second fade out'],
      ['no', 'No — cut off sharply']
    ], 'yes'));
    var player = audioPlayer(H);
    var cache = { key: '', buffer: null, url: '' };
    var stopTimer = null;
    H.out('Cut up to 30 seconds from a song and download it as an MP3 ringtone. Choose the file, set the start second, preview the clip, then make the ringtone. (iPhone ringtones need the file converted to .m4r in iTunes/Finder; Android uses MP3 directly.)');
    async function load() {
      var file = f.files[0]; if (!file) return null;
      var key = file.name + ':' + file.size + ':' + file.lastModified;
      if (cache.key === key && cache.buffer) return cache.buffer;
      var buffer = await decodeAudio(file);
      if (cache.url) URL.revokeObjectURL(cache.url);
      cache = { key: key, buffer: buffer, url: URL.createObjectURL(file) };
      player.src = cache.url;
      player.style.display = 'block';
      return buffer;
    }
    function clipRange(buffer) {
      var start = H.num(startIn, NaN);
      var len = H.num(lenIn, NaN);
      if (isNaN(start) || isNaN(len)) return { error: 'Please enter the start and length as numbers of seconds (for example start 45, length 30).' };
      if (start < 0) return { error: 'Start cannot be negative. This file is ' + buffer.duration.toFixed(1) + ' seconds long.' };
      if (start >= buffer.duration) return { error: 'Start (' + start + ' s) is beyond the end of the file (' + buffer.duration.toFixed(1) + ' s). Enter a smaller start.' };
      if (len <= 0) return { error: 'Length must be at least 1 second.' };
      var capped = false;
      if (len > 30) { len = 30; capped = true; }
      var end = Math.min(buffer.duration, start + len);
      return { start: start, end: end, len: end - start, capped: capped, shortened: end < start + len };
    }
    f.addEventListener('change', async function () {
      if (!f.files[0]) return;
      H.out('Loading audio…');
      try {
        var b = await load();
        H.out('Audio loaded. Total duration: ' + b.duration.toFixed(1) + ' seconds. Set the start second where your favourite part begins, then preview.');
      } catch (e) {
        cache = { key: '', buffer: null, url: '' };
        H.out('Could not decode this audio file. It may be corrupted or in a format this browser cannot read. Try MP3, WAV or OGG.');
      }
    });
    H.btn('Preview Clip', async function () {
      if (!f.files[0]) return H.out('Please choose an audio file first.');
      var buffer;
      try { buffer = await load(); }
      catch (e) { return H.out('Could not decode this audio file. Try MP3, WAV or OGG.'); }
      var r = clipRange(buffer);
      if (r.error) return H.out(r.error);
      if (stopTimer) clearTimeout(stopTimer);
      player.currentTime = r.start;
      player.play();
      stopTimer = setTimeout(function () { player.pause(); }, r.len * 1000);
      H.out('Playing ' + r.len.toFixed(1) + ' seconds from ' + r.start + ' s…' +
        (r.capped ? ' (Length capped at 30 seconds.)' : '') +
        (r.shortened ? ' (Clip ends at the end of the file.)' : ''));
    }, true);
    H.btn('Make Ringtone MP3 & Download', async function () {
      var file = f.files[0];
      if (!file) return H.out('Please choose an audio file first.');
      if (typeof lamejs === 'undefined') {
        return H.out('MP3 encoding library (lamejs) did not load on this page, so the ringtone cannot be made right now. Refresh the page and try again.');
      }
      var buffer;
      try { buffer = await load(); }
      catch (e) { return H.out('Could not decode this audio file. Try MP3, WAV or OGG.'); }
      var r = clipRange(buffer);
      if (r.error) return H.out(r.error);
      H.out('Making your ringtone…');
      try {
        var mp3 = await renderMp3(buffer, {
          start: r.start, end: r.end,
          fadeOut: fade.value === 'yes' ? Math.min(1.5, r.len / 2) : 0
        });
        H.dl(baseName(file.name) + '-ringtone.mp3', mp3);
        H.out('Done. Your ' + r.len.toFixed(1) + '-second ringtone MP3 (' + kb(mp3.size) + ') is downloading.' +
          (r.capped ? ' Length was capped at 30 seconds.' : '') +
          (r.shortened ? ' The clip ran to the end of the file, so it is shorter than requested.' : ''));
      } catch (e) {
        H.out('Could not make the ringtone (' + ((e && e.message) || e) + '). Try a shorter file or refresh the page.');
      }
    });
  };

  /* ---------------- 5. Upside-down text ---------------- */
  var FLIP = {
    a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ı', j: 'ɾ',
    k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ',
    u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
    A: '∀', B: 'ᗷ', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ',
    K: 'ꓘ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ', S: 'S', T: '⊥',
    U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
    '0': '0', '1': 'Ɩ', '2': 'ᘔ', '3': 'Ɛ', '4': 'ᔭ', '5': 'ϛ', '6': '9', '7': 'ㄥ',
    '8': '8', '9': '6',
    '.': '˙', ',': "'", '?': '¿', '!': '¡', "'": ',', '"': '„',
    '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
    '&': '⅋', '_': '‾', ';': '؛'
  };
  TOOLS3['upside-down-text'] = function (H) {
    var input = H.field('Type or paste your text', H.area('', 'e.g. Hello World'));
    var result = H.field('Upside-down text', H.area('', 'Flipped text will appear here…'));
    result.readOnly = true;
    function flip() {
      var s = input.value;
      if (!s.trim()) { result.value = ''; return; }
      // Whole text is reversed and each character flipped, so the block
      // reads correctly when the screen is turned upside down.
      result.value = Array.from(s).reverse().map(function (c) {
        return FLIP[c] || c;
      }).join('');
    }
    input.addEventListener('input', flip);
    H.out('Type anything and it flips upside down instantly using Unicode characters — copy it into WhatsApp, Facebook, TikTok or anywhere. A few characters have no exact upside-down form, so the closest match is used.');
    H.btn('Flip Text', function () {
      if (!input.value.trim()) return H.out('Please type some text first, then press Flip Text.');
      flip();
      H.out('Done — your upside-down text is in the box above. Press Copy Result to copy it.');
    });
    H.copyBtn(function () { return result.value; });
  };

  /* ---------------- 6. Mirror text generator ---------------- */
  var MIRROR = {
    a: 'ɒ', b: 'd', c: 'ɔ', d: 'b', e: 'ɘ', f: 'ꟻ', g: 'ƍ', h: 'ʜ', i: 'i', j: 'ꞁ',
    k: 'ʞ', l: 'l', m: 'm', n: 'n', o: 'o', p: 'q', q: 'p', r: 'ɿ', s: 'ƨ', t: 'ꞇ',
    u: 'u', v: 'v', w: 'w', x: 'x', y: 'ʏ', z: 'ƹ',
    A: 'A', B: 'ᙠ', C: 'Ɔ', D: 'ꓷ', E: 'Ǝ', F: 'ꟻ', G: 'Ꭾ', H: 'H', I: 'I', J: 'ꞁ',
    K: 'ꓘ', L: '⅃', M: 'M', N: 'ᴎ', O: 'O', P: 'ꟼ', Q: 'Ό', R: 'Я', S: 'Ƨ', T: 'T',
    U: 'U', V: 'V', W: 'W', X: 'X', Y: 'Y', Z: 'ƹ',
    '0': '0', '1': '1', '2': 'Ƨ', '3': 'Ɛ', '4': 'ᔭ', '5': 'ᔕ', '6': '9', '7': 'ㄥ',
    '8': '8', '9': '9',
    '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
    '/': '\\', '\\': '/'
  };
  TOOLS3['mirror-text-generator'] = function (H) {
    var input = H.field('Type or paste your text', H.area('', 'e.g. Mirror Magic'));
    var result = H.field('Mirror text (read it in a mirror)', H.area('', 'Mirrored text will appear here…'));
    result.readOnly = true;
    function mirror() {
      var s = input.value;
      if (!s.trim()) { result.value = ''; return; }
      // Each line is reversed and every character replaced with its
      // mirror-image Unicode look-alike, like text seen in a mirror.
      result.value = s.split('\n').map(function (line) {
        return Array.from(line).reverse().map(function (c) {
          return MIRROR[c] || c;
        }).join('');
      }).join('\n');
    }
    input.addEventListener('input', mirror);
    H.out('Type anything and get its mirror image instantly — hold it up to a mirror to read it back. Some letters have no exact mirrored Unicode character, so the closest look-alike is used.');
    H.btn('Generate Mirror Text', function () {
      if (!input.value.trim()) return H.out('Please type some text first, then press Generate Mirror Text.');
      mirror();
      H.out('Done — your mirror text is in the box above. Press Copy Result to copy it.');
    });
    H.copyBtn(function () { return result.value; });
  };

  /* ---------------- 7. Age difference calculator ---------------- */
  TOOLS3['age-difference-calculator'] = function (H) {
    var d1 = H.field('Person 1 — date of birth', H.inp('date'));
    var d2 = H.field('Person 2 — date of birth', H.inp('date'));
    H.out('Pick two dates of birth to find the exact age gap between two people — in years, months and days, plus total days.');
    H.btn('Calculate Age Difference', function () {
      var a = parseDateInput(d1.value), b = parseDateInput(d2.value);
      if (!a || !b) return H.out('Please select both dates of birth first.');
      var today = new Date(); today.setHours(0, 0, 0, 0);
      if (a > today || b > today) {
        return H.out('A date of birth cannot be in the future. Please check the dates and try again.');
      }
      if (a.getTime() === b.getTime()) {
        return H.out('Both people were born on the same day (' + a.toDateString() + ') — the age difference is 0 days. They are exactly the same age.');
      }
      var older = a < b ? 'Person 1' : 'Person 2';
      var younger = a < b ? 'Person 2' : 'Person 1';
      var from = a < b ? a : b, to = a < b ? b : a;
      var diff = ymdDiff(from, to);
      var totalDays = Math.round((to - from) / 86400000);
      var age1 = ymdDiff(a, today), age2 = ymdDiff(b, today);
      H.out(older + ' is older than ' + younger + ' by ' + ymdText(diff) + '.\n' +
        'That is ' + H.fmt(totalDays, 0) + ' days in total (' +
        H.fmt(Math.floor(totalDays / 7), 0) + ' weeks and ' + plural(totalDays % 7, 'day') + ').\n\n' +
        'Person 1 age today: ' + ymdText(age1) + '\n' +
        'Person 2 age today: ' + ymdText(age2));
    });
  };

  /* ---------------- 8. Date difference calculator ---------------- */
  TOOLS3['date-difference-calculator'] = function (H) {
    var s = H.field('Start date', H.inp('date'));
    var e = H.field('End date', H.inp('date'));
    var incl = H.field('Count the end date too?', H.sel([
      ['no', 'No — standard difference'],
      ['yes', 'Yes — include both start and end day (+1 day)']
    ], 'no'));
    H.out('Find how many days, weeks, months and years are between two dates.');
    H.btn('Calculate Difference', function () {
      var a = parseDateInput(s.value), b = parseDateInput(e.value);
      if (!a || !b) return H.out('Please select both the start date and the end date first.');
      var reversed = b < a;
      var from = reversed ? b : a, to = reversed ? a : b;
      var days = Math.round((to - from) / 86400000);
      var diff = ymdDiff(from, to);
      var totalMonths = diff.years * 12 + diff.months;
      var shownDays = days + (incl.value === 'yes' ? 1 : 0);
      H.out((reversed ? 'Note: the end date is before the start date, so the gap is shown the other way round.\n\n' : '') +
        'Difference: ' + ymdText(diff) + '\n' +
        'Total days: ' + H.fmt(shownDays, 0) + (incl.value === 'yes' ? ' (including both start and end day)' : '') + '\n' +
        'Total weeks: ' + H.fmt(Math.floor(days / 7), 0) + ' weeks and ' + plural(days % 7, 'day') +
        ' (' + (days / 7).toFixed(2) + ' weeks)\n' +
        'Total months: ' + plural(totalMonths, 'month') + ' and ' + plural(diff.days, 'day') + '\n' +
        'Total hours: ' + H.fmt(days * 24, 0) + ' hours\n' +
        'Total minutes: ' + H.fmt(days * 1440, 0) + ' minutes\n' +
        'Total seconds: ' + H.fmt(days * 86400, 0) + ' seconds');
    });
  };

  /* ---------------- 9. Time calculator ---------------- */
  TOOLS3['time-calculator'] = function (H) {
    var t = H.field('Start time', H.inp('time', '09:00'));
    var op = H.field('Add or subtract', H.sel([
      ['add', 'Add time'], ['sub', 'Subtract time']
    ], 'add'));
    var hh = H.field('Hours', H.inp('number', 1, 'e.g. 2'));
    hh.min = '0'; hh.step = '1';
    var mm = H.field('Minutes', H.inp('number', 30, 'e.g. 45'));
    mm.min = '0'; mm.step = '1';
    var ss = H.field('Seconds', H.inp('number', 0, 'e.g. 0'));
    ss.min = '0'; ss.step = '1';
    H.out('Add or subtract hours, minutes and seconds from a time of day. The result tells you if it falls on the next or previous day.');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    H.btn('Calculate Time', function () {
      if (!t.value) return H.out('Please enter a start time first (for example 09:00).');
      var p = t.value.split(':');
      var startSec = (+p[0]) * 3600 + (+p[1]) * 60 + (+(p[2] || 0));
      if (isNaN(startSec)) return H.out('That start time is not valid. Please enter it as hours:minutes, for example 14:30.');
      var h = H.num(hh, NaN), m = H.num(mm, NaN), sec = H.num(ss, NaN);
      if (isNaN(h) || isNaN(m) || isNaN(sec)) {
        return H.out('Please enter hours, minutes and seconds as numbers (use 0 for any you do not need).');
      }
      if (h < 0 || m < 0 || sec < 0) {
        return H.out('Hours, minutes and seconds cannot be negative — use the Add/Subtract option instead.');
      }
      var delta = Math.round(h) * 3600 + Math.round(m) * 60 + Math.round(sec);
      var total = startSec + (op.value === 'add' ? delta : -delta);
      var dayOffset = Math.floor(total / 86400);
      var within = ((total % 86400) + 86400) % 86400;
      var rh = Math.floor(within / 3600), rm = Math.floor((within % 3600) / 60), rs = within % 60;
      var ampm = rh < 12 ? 'AM' : 'PM';
      var h12 = rh % 12 === 0 ? 12 : rh % 12;
      var dayText = dayOffset === 0 ? 'the same day'
        : dayOffset === 1 ? 'the next day'
        : dayOffset === -1 ? 'the previous day'
        : (dayOffset > 0 ? dayOffset + ' days later' : Math.abs(dayOffset) + ' days earlier');
      var durH = Math.floor(delta / 3600), durM = Math.floor((delta % 3600) / 60), durS = delta % 60;
      H.out(pad(+p[0]) + ':' + pad(+p[1]) + (op.value === 'add' ? ' + ' : ' − ') +
        durH + 'h ' + durM + 'm ' + durS + 's = ' +
        pad(rh) + ':' + pad(rm) + ':' + pad(rs) + ' (' + h12 + ':' + pad(rm) + ' ' + ampm + '), ' + dayText + '.\n' +
        'Total ' + (op.value === 'add' ? 'added' : 'subtracted') + ': ' + H.fmt(delta / 60, 2) + ' minutes (' + (delta / 3600).toFixed(3) + ' hours).');
    });
  };

  /* ---------------- 10. Percentage change calculator ---------------- */
  TOOLS3['percentage-change-calculator'] = function (H) {
    var oldV = H.field('Original value', H.inp('number', '', 'e.g. 200'));
    oldV.step = 'any';
    var newV = H.field('New value', H.inp('number', '', 'e.g. 250'));
    newV.step = 'any';
    H.out('Work out the percentage increase or decrease between two values — prices, marks, sales, weight, anything.');
    H.btn('Calculate Percentage Change', function () {
      var o = H.num(oldV, NaN), n = H.num(newV, NaN);
      if (isNaN(o) || isNaN(n)) {
        return H.out('Please enter both the original value and the new value as numbers (for example original 200, new 250).');
      }
      if (o === 0) {
        return H.out('Percentage change from 0 cannot be calculated (division by zero). The change is ' +
          H.fmt(n) + ' in absolute terms. Enter a non-zero original value to get a percentage.');
      }
      var diff = n - o;
      var pct = (diff / Math.abs(o)) * 100;
      var kind = diff > 0 ? 'increase' : diff < 0 ? 'decrease' : 'no change';
      var lines = [];
      if (diff === 0) {
        lines.push('No change: both values are ' + H.fmt(o) + ', so the percentage change is 0%.');
      } else {
        lines.push('Percentage ' + kind + ': ' + H.fmt(Math.abs(pct)) + '%');
        lines.push('Change: ' + (diff > 0 ? '+' : '−') + H.fmt(Math.abs(diff)) +
          ' (from ' + H.fmt(o) + ' to ' + H.fmt(n) + ')');
        lines.push('Formula: ((' + H.fmt(n) + ' − ' + H.fmt(o) + ') ÷ ' + H.fmt(Math.abs(o)) + ') × 100 = ' +
          H.fmt(pct) + '%');
        if (o !== 0 && n / o > 0) {
          lines.push('The new value is ' + H.fmt(n / o) + '× the original value.');
        }
        // Reverse check: what change takes the new value back to the original?
        if (n !== 0) {
          var back = ((o - n) / Math.abs(n)) * 100;
          lines.push('To go back from ' + H.fmt(n) + ' to ' + H.fmt(o) + ' would be a ' +
            H.fmt(Math.abs(back)) + '% ' + (back > 0 ? 'increase' : 'decrease') + '.');
        }
      }
      H.out(lines.join('\n'));
    });
  };
})();
