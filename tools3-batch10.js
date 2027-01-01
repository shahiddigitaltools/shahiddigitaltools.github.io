// Shahid Digital Tools — Batch 10 (11 tools). Browser-based; the DNS tool
// queries Google Public DNS (dns.google) for real records. Wi-Fi QR uses the
// QRCode global (qrcodejs) and image-splitter uses the JSZip global, both
// loaded by the page. Nothing else is uploaded anywhere.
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
  function mkCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function blobOf(cv, type, q) {
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, type, q); });
  }
  function baseName(name) { return (name || 'image').replace(/\.[^.]+$/, '') || 'image'; }
  function safeName(s, def) {
    s = (s || '').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-');
    return s || def;
  }
  function fileField(H, label) {
    var f = H.field(label, H.inp('file'));
    f.accept = 'image/*';
    return f;
  }
  function loadImg(H, file) {
    if (H.loadImg) return H.loadImg(file);
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Could not open this image. Please choose a JPG, PNG or WebP file.')); };
      im.src = url;
    });
  }
  function checkField(H, label, checked) {
    var i = H.field(label, H.inp('checkbox'));
    i.checked = !!checked;
    i.style.width = 'auto';
    return i;
  }
  function colorField(H, label, val) {
    var i = H.field(label, H.inp('color', val));
    i.style.cssText = 'width:90px;height:42px;padding:2px;cursor:pointer';
    return i;
  }
  function todayISO() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function longDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function money(n) {
    return (+n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function tableHTML(H, head, rows) {
    var h = '<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;font-size:14px">';
    h += '<tr>' + head.map(function (c) {
      return '<th style="text-align:left;padding:8px;border:1px solid #d7e0ee;background:#f4f7fc;color:#0b1f3a">' + H.esc(c) + '</th>';
    }).join('') + '</tr>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (c) {
        return '<td style="padding:8px;border:1px solid #d7e0ee;vertical-align:top">' + H.esc(c) + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</table></div>';
  }
  function printHTML(H, title, bodyHTML) {
    var w = window.open('', '_blank');
    if (!w) { H.out('Your browser blocked the print window. Please allow pop-ups for this site, then press Print again.'); return; }
    w.document.write('<!DOCTYPE html><html><head><title>' + H.esc(title) + '</title>' +
      '<style>body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:40px;line-height:1.6}' +
      'h1{font-size:22px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:8px;text-align:left}' +
      'pre{white-space:pre-wrap;font-family:inherit}</style></head><body>' + bodyHTML +
      '<script>setTimeout(function(){window.print()},300)<\/script></body></html>');
    w.document.close();
    w.focus();
  }
  var STOP = {};
  ('the a an and or but if then else of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they this that these those as to in on from not no so than too very just also more most other some such only own same s t don').split(' ')
    .forEach(function (w) { STOP[w] = 1; });
  function splitSentences(text) {
    var clean = (text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    var m = clean.match(/[^.!?]+(?:[.!?]+["'”’)\]]*)?/g) || [];
    return m.map(function (s) { return s.trim(); }).filter(function (s) { return /[A-Za-z0-9]/.test(s); });
  }
  function wordsOf(text) {
    return (text || '').match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
  }

  /* ---------------- 1. Wi-Fi QR code generator ---------------- */
  TOOLS3['wifi-qr-code-generator'] = function (H) {
    var ssid = H.field('Wi-Fi network name (SSID)', H.inp('text', '', 'e.g. HomeWiFi'));
    var pass = H.field('Wi-Fi password', H.inp('text', '', 'Password for this network'));
    var sec = H.field('Security type', H.sel([
      ['WPA', 'WPA / WPA2 / WPA3 (most home routers)'],
      ['WEP', 'WEP (old routers)'],
      ['nopass', 'No password (open network)']
    ], 'WPA'));
    var hidden = checkField(H, 'This is a hidden network (SSID not broadcast)', false);
    var qrBox = document.createElement('div');
    qrBox.style.cssText = 'margin:18px auto;text-align:center;min-height:0';
    H.app.appendChild(qrBox);
    var generated = false;

    function escWifi(s) {
      return s.replace(/\\/g, '\\\\').replace(/([;,:"])/g, '\\$1');
    }
    H.btn('Generate Wi-Fi QR Code', function () {
      var name = ssid.value.trim(), pw = pass.value;
      qrBox.innerHTML = ''; generated = false;
      if (!name) return H.out('Please enter your Wi-Fi network name (SSID) first.');
      if (sec.value !== 'nopass' && !pw) return H.out('Please enter the Wi-Fi password, or choose "No password (open network)" if this network has none.');
      if (typeof QRCode === 'undefined') return H.out('The QR code library did not load on this page. Please check your internet connection and refresh the page, then try again.');
      var payload = 'WIFI:T:' + sec.value + ';S:' + escWifi(name) + ';';
      if (sec.value !== 'nopass') payload += 'P:' + escWifi(pw) + ';';
      if (hidden.checked) payload += 'H:true;';
      payload += ';';
      try {
        new QRCode(qrBox, { text: payload, width: 280, height: 280, correctLevel: QRCode.CorrectLevel.M });
      } catch (e) {
        return H.out('Could not create the QR code. The network name or password may be too long — please check them and try again.');
      }
      generated = true;
      H.out('QR code ready for network "' + name + '". Guests can scan it with their phone camera to join automatically.\n' +
        'Keep it private: anyone who scans this code can connect to your Wi-Fi, because the password is inside the code.');
    });
    H.btn('Download QR as PNG', function () {
      if (!generated) return H.out('Please generate the QR code first, then download it.');
      var src = qrBox.querySelector('canvas');
      var finish = function (img) {
        var out = mkCanvas(1024, 1024), ctx = out.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1024, 1024);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 72, 72, 880, 880);
        H.canvasDL(out, 'wifi-qr-' + safeName(ssid.value, 'network') + '.png', 'image/png');
        H.out('Downloading the Wi-Fi QR code as a 1024 × 1024 PNG with a white border, ready to print or share.');
      };
      if (src) { finish(src); return; }
      var img = qrBox.querySelector('img');
      if (img && img.src) {
        var im = new Image();
        im.onload = function () { finish(im); };
        im.onerror = function () { H.out('Could not prepare the PNG download. Please generate the QR code again and retry.'); };
        im.src = img.src;
        return;
      }
      H.out('Could not find the generated QR code. Please generate it again, then download.');
    }, true);
    H.out('Enter your Wi-Fi name and password to make a QR code guests can scan to connect. Everything is created in your browser — your password is not sent anywhere.');
  };

  /* ---------------- 2. Text summarizer (extractive) ---------------- */
  TOOLS3['text-summarizer'] = function (H) {
    var text = H.field('Paste your text', H.area('', 'Paste an article, essay or long paragraph here…'));
    text.rows = 10;
    var count = H.field('Summary length (number of sentences)', H.inp('number', 3, 'e.g. 3'));
    var summary = '';
    H.btn('Summarize Text', function () {
      summary = '';
      var raw = text.value.trim();
      if (!raw) return H.out('Please paste some text first, then press Summarize Text.');
      var sentences = splitSentences(raw);
      if (sentences.length < 2) return H.out('This text has only ' + sentences.length + ' sentence, so there is nothing to shorten. Paste a longer text with several sentences.');
      var want = Math.floor(H.num(count, 3));
      if (!(want >= 1)) return H.out('Please enter a summary length of at least 1 sentence.');
      if (want > 50) want = 50;
      if (want >= sentences.length) {
        summary = sentences.join(' ');
        return H.out('You asked for ' + want + ' sentences but the text only has ' + sentences.length + ', so the full text is shown below:\n\n' + summary);
      }
      var freq = {};
      sentences.forEach(function (s) {
        wordsOf(s.toLowerCase()).forEach(function (w) {
          if (!STOP[w] && w.length > 2) freq[w] = (freq[w] || 0) + 1;
        });
      });
      var scored = sentences.map(function (s, i) {
        var ws = wordsOf(s.toLowerCase()).filter(function (w) { return !STOP[w] && w.length > 2; });
        var score = 0;
        ws.forEach(function (w) { score += freq[w] || 0; });
        score = ws.length ? score / Math.sqrt(ws.length) : 0;
        if (i === 0) score *= 1.25;                 // opening sentence usually states the topic
        else if (i === 1) score *= 1.1;
        if (ws.length < 4) score *= 0.5;            // very short fragments carry little meaning
        return { s: s, i: i, score: score };
      });
      var chosen = scored.slice().sort(function (a, b) { return b.score - a.score; })
        .slice(0, want).sort(function (a, b) { return a.i - b.i; });
      summary = chosen.map(function (c) { return c.s; }).join(' ');
      var origWords = wordsOf(raw).length, sumWords = wordsOf(summary).length;
      var pct = origWords ? Math.round((1 - sumWords / origWords) * 100) : 0;
      H.out('Summary (' + want + ' of ' + sentences.length + ' sentences, ' + sumWords + ' of ' + origWords +
        ' words — about ' + pct + '% shorter):\n\n' + summary +
        '\n\nNote: this is an extractive summary. It picks the most important original sentences and copies them exactly; it does not rewrite the text, so please read it once to check the meaning still flows.');
    });
    H.copyBtn(function () { return summary; });
    H.btn('Download Summary (.txt)', function () {
      if (!summary) return H.out('Please summarize your text first, then download the summary.');
      H.dlText('summary.txt', summary);
    }, true);
    note(H, 'Works best on articles and essays of at least a few paragraphs. The summary is made in your browser; your text is not uploaded.');
  };

  /* ---------------- 3. Readability checker ---------------- */
  TOOLS3['readability-checker'] = function (H) {
    var text = H.field('Paste your text', H.area('', 'Paste the article, essay or paragraph you want to check…'));
    text.rows = 10;
    function syllables(word) {
      var w = word.toLowerCase().replace(/[^a-z]/g, '');
      if (!w) return 0;
      if (w.length <= 3) return 1;
      w = w.replace(/(?:[^laeiouy]e|ed|es)$/, '');
      var groups = w.match(/[aeiouy]+/g);
      return Math.max(1, groups ? groups.length : 1);
    }
    H.btn('Check Readability', function () {
      var raw = text.value.trim();
      if (!raw) return H.out('Please paste some text first, then press Check Readability.');
      var words = wordsOf(raw);
      var sentences = splitSentences(raw);
      if (!words.length || !sentences.length) return H.out('No readable words or sentences were found. Please paste normal sentences of text.');
      var syl = 0;
      words.forEach(function (w) { syl += syllables(w); });
      var wps = words.length / sentences.length;          // words per sentence
      var spw = syl / words.length;                       // syllables per word
      var flesch = 206.835 - 1.015 * wps - 84.6 * spw;
      var grade = 0.39 * wps + 11.8 * spw - 15.59;
      var label, audience;
      if (flesch >= 90) { label = 'Very easy'; audience = 'easily understood by an average 11-year-old'; }
      else if (flesch >= 80) { label = 'Easy'; audience = 'conversational English for consumers'; }
      else if (flesch >= 70) { label = 'Fairly easy'; audience = 'easily understood by 13–15-year-olds'; }
      else if (flesch >= 60) { label = 'Standard / plain English'; audience = 'easily understood by 13–15-year-olds'; }
      else if (flesch >= 50) { label = 'Fairly difficult'; audience = 'best understood by high-school students and above'; }
      else if (flesch >= 30) { label = 'Difficult'; audience = 'best understood by university graduates'; }
      else { label = 'Very confusing'; audience = 'best understood by university graduates'; }
      var rows = [
        ['Flesch Reading Ease score', flesch.toFixed(1) + ' / 100  (' + label + ')'],
        ['Who can read it', 'Text this level is ' + audience + '.'],
        ['Flesch–Kincaid Grade Level', Math.max(0, grade).toFixed(1) + '  (approx. US school grade needed)'],
        ['Words', H.fmt(words.length, 0)],
        ['Sentences', H.fmt(sentences.length, 0)],
        ['Syllables (estimated)', H.fmt(syl, 0)],
        ['Average words per sentence', wps.toFixed(1)],
        ['Average syllables per word', spw.toFixed(2)],
        ['Reading time', 'about ' + Math.max(1, Math.round(words.length / 200)) + ' minute(s) at 200 words per minute']
      ];
      var html = tableHTML(H, ['Measure', 'Result'], rows);
      if (words.length < 100) html += '<p style="margin:12px 0 0;line-height:1.6;color:#42526b">Note: this text is under 100 words, so the score can swing a lot with one long sentence. For a reliable result, check at least 100–200 words.</p>';
      html += '<p style="margin:12px 0 0;line-height:1.6;color:#42526b">Tip: shorter sentences and simpler words raise the Flesch score. For most web articles, 60–70 (plain English) is a good target.</p>';
      H.outHTML(html);
    });
    H.out('Paste your text to get its Flesch Reading Ease score, grade level, word and sentence counts. The check runs in your browser.');
  };

  /* ---------------- 4. DNS lookup (Google Public DNS API) ---------------- */
  TOOLS3['dns-lookup-tool'] = function (H) {
    var domain = H.field('Domain name', H.inp('text', '', 'e.g. example.com'));
    var type = H.field('Record type', H.sel([
      ['ALL', 'All common records (A, AAAA, MX, TXT, NS, CNAME)'],
      ['A', 'A — IPv4 address'],
      ['AAAA', 'AAAA — IPv6 address'],
      ['MX', 'MX — mail servers'],
      ['TXT', 'TXT — text records (SPF, verification…)'],
      ['NS', 'NS — name servers'],
      ['CNAME', 'CNAME — alias']
    ], 'ALL'));
    var TYPE_NAMES = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 15: 'MX', 16: 'TXT', 28: 'AAAA', 33: 'SRV', 257: 'CAA' };
    var STATUS = { 0: 'OK', 1: 'Format error — the query was not understood', 2: 'Server failure — the DNS server could not answer', 3: 'NXDOMAIN — this domain does not exist', 4: 'Not implemented', 5: 'Refused by the DNS server' };
    var lastText = '';

    function cleanDomain(s) {
      s = (s || '').trim().toLowerCase();
      s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
      s = s.split('/')[0].split('?')[0].split('#')[0];
      s = s.replace(/:\d+$/, '').replace(/\.$/, '');
      return s;
    }
    function validDomain(d) {
      if (!d || d.length > 253 || d.indexOf('.') < 0) return false;
      return d.split('.').every(function (label) {
        return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
      }) && /[a-z]/.test(d.split('.').pop());
    }
    function lookup(d, t) {
      var url = 'https://dns.google/resolve?name=' + encodeURIComponent(d) + '&type=' + encodeURIComponent(t);
      return fetch(url, { headers: { 'Accept': 'application/dns-json' } }).then(function (res) {
        if (!res.ok) throw new Error('Google DNS answered with HTTP ' + res.status);
        return res.json();
      }).then(function (json) { return { type: t, json: json }; });
    }
    H.btn('Look Up DNS Records', function () {
      var d = cleanDomain(domain.value);
      lastText = '';
      if (!d) return H.out('Please enter a domain name first, for example example.com.');
      if (!validDomain(d)) return H.out('"' + d + '" does not look like a valid domain name. Enter it like example.com — without https://, paths or spaces.');
      var types = type.value === 'ALL' ? ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'] : [type.value];
      H.out('Looking up ' + types.join(', ') + ' records for ' + d + ' via Google Public DNS…');
      return Promise.all(types.map(function (t) {
        return lookup(d, t).then(function (r) { return r; }, function (e) { return { type: t, error: e }; });
      })).then(function (results) {
        var rows = [], lines = ['DNS records for ' + d + ' (via Google Public DNS)', ''];
        var anyAnswer = false, anyError = false, statusNotes = [];
        results.forEach(function (r) {
          if (r.error) {
            anyError = true;
            rows.push([r.type, '—', '—', 'Lookup failed: ' + ((r.error && r.error.message) || r.error)]);
            lines.push(r.type + ': lookup failed — ' + ((r.error && r.error.message) || r.error));
            return;
          }
          var json = r.json;
          if (json.Status !== 0) {
            statusNotes.push(r.type + ': ' + (STATUS[json.Status] || ('DNS status ' + json.Status)));
            rows.push([r.type, '—', '—', STATUS[json.Status] || ('DNS status ' + json.Status)]);
            lines.push(r.type + ': ' + (STATUS[json.Status] || ('DNS status ' + json.Status)));
            return;
          }
          var answers = (json.Answer || []).filter(function (a) { return (TYPE_NAMES[a.type] || '') === r.type; });
          if (!answers.length) {
            rows.push([r.type, '—', '—', 'No ' + r.type + ' record found']);
            lines.push(r.type + ': no record found');
            return;
          }
          anyAnswer = true;
          answers.forEach(function (a) {
            rows.push([r.type, a.name.replace(/\.$/, ''), a.TTL + 's', a.data]);
            lines.push(r.type + '  ' + a.name.replace(/\.$/, '') + '  TTL ' + a.TTL + 's  ' + a.data);
          });
        });
        lastText = lines.join('\n');
        var html = '<p style="margin:0 0 12px;line-height:1.6">Live results for <b>' + H.esc(d) + '</b> from Google Public DNS:</p>' +
          tableHTML(H, ['Type', 'Name', 'TTL', 'Value'], rows);
        if (!anyAnswer && !anyError && !statusNotes.length) {
          html += '<p style="margin:12px 0 0;line-height:1.6;color:#42526b">No records of the selected type exist for this domain right now.</p>';
        }
        html += '<p style="margin:12px 0 0;line-height:1.6;color:#42526b">TTL is how many seconds other servers may cache the record. If you just changed DNS settings, old values can keep showing until the TTL expires (propagation).</p>';
        H.outHTML(html);
      }).catch(function (e) {
        H.out('The DNS lookup could not be completed: ' + ((e && e.message) || e) +
          '. Please check your internet connection and try again. No records are shown because none were received.');
      });
    });
    H.copyBtn(function () { return lastText; });
    H.out('Enter a domain to see its real, live DNS records from Google Public DNS (dns.google).');
  };

  /* ---------------- 5. Image border / frame adder ---------------- */
  TOOLS3['image-border-adder'] = function (H) {
    var f = fileField(H, 'Choose image (JPG, PNG or WebP)');
    var color = colorField(H, 'Border colour', '#0b1f3a');
    var thick = H.field('Border thickness (pixels)', H.inp('number', 40, 'e.g. 20, 40, 100'));
    var style = H.field('Frame style', H.sel([
      ['solid', 'Solid border'],
      ['double', 'Double frame (outer border + thin inner line)'],
      ['rounded', 'Rounded corners']
    ], 'solid'));
    var fmt = H.field('Download format', H.sel([
      ['image/png', 'PNG (best quality)'],
      ['image/jpeg', 'JPG (smaller file)']
    ], 'image/png'));
    var rendered = null, renderedName = 'image-with-border';

    function render() {
      var file = f.files[0];
      if (!file) { H.out('Please choose an image first.'); return Promise.resolve(null); }
      var t = Math.round(H.num(thick, 0));
      if (!(t >= 1 && t <= 1000)) { H.out('Please enter a border thickness between 1 and 1000 pixels.'); return Promise.resolve(null); }
      return loadImg(H, file).then(function (img) {
        var W = img.naturalWidth, Ht = img.naturalHeight;
        var cv = mkCanvas(W + t * 2, Ht + t * 2), ctx = cv.getContext('2d');
        if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); }
        if (style.value === 'rounded') {
          var r = Math.min(t * 1.5, cv.width / 2, cv.height / 2);
          ctx.beginPath();
          ctx.moveTo(r, 0);
          ctx.arcTo(cv.width, 0, cv.width, cv.height, r);
          ctx.arcTo(cv.width, cv.height, 0, cv.height, r);
          ctx.arcTo(0, cv.height, 0, 0, r);
          ctx.arcTo(0, 0, cv.width, 0, r);
          ctx.closePath();
          ctx.fillStyle = color.value; ctx.fill();
          ctx.save(); ctx.clip();
          ctx.drawImage(img, t, t, W, Ht);
          ctx.restore();
        } else {
          ctx.fillStyle = color.value;
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, t, t, W, Ht);
          if (style.value === 'double') {
            var gap = Math.max(6, Math.round(t * 0.35));
            var line = Math.max(2, Math.round(t * 0.12));
            ctx.strokeStyle = color.value;
            ctx.lineWidth = line;
            ctx.strokeRect(t + gap + line / 2, t + gap + line / 2, W - gap * 2 - line, Ht - gap * 2 - line);
          }
        }
        rendered = cv;
        renderedName = baseName(file.name) + '-border';
        H.preview(cv);
        H.out('Border added. Original: ' + W + ' × ' + Ht + ' px → With border: ' + cv.width + ' × ' + cv.height +
          ' px (' + t + ' px ' + style.value + ' frame).\nPress Download to save it as ' + (fmt.value === 'image/jpeg' ? 'JPG' : 'PNG') + '.');
        return cv;
      });
    }
    H.btn('Add Border & Preview', function () { return render(); });
    H.btn('Download Image', function () {
      var save = function (cv) {
        if (!cv) return;
        var ext = fmt.value === 'image/jpeg' ? 'jpg' : 'png';
        H.canvasDL(cv, safeName(renderedName, 'image-with-border') + '.' + ext, fmt.value, 0.92);
      };
      if (rendered) { save(rendered); return; }
      return render().then(save);
    }, true);
    f.addEventListener('change', function () { rendered = null; });
    H.out('Add a coloured border or frame around any photo. The picture is processed in your browser and is not uploaded.');
  };

  /* ---------------- 6. Multiplication table generator ---------------- */
  TOOLS3['multiplication-table-generator'] = function (H) {
    var numIn = H.field('Number (table of)', H.inp('number', 7, 'e.g. 7, 12, 25'));
    var from = H.field('Multiply from', H.inp('number', 1, 'e.g. 1'));
    var to = H.field('Multiply up to', H.inp('number', 10, 'e.g. 10, 20, 100'));
    var resultText = '', resultRows = [], tableOf = null;

    function cleanNum(n) {
      var r = Math.round(n * 1e10) / 1e10;
      return r.toLocaleString(undefined, { maximumFractionDigits: 10 });
    }
    function generate() {
      resultText = ''; resultRows = [];
      if (numIn.value.trim() === '') { H.out('Please enter a number first, for example 7.'); return false; }
      var n = H.num(numIn, NaN), a = Math.floor(H.num(from, NaN)), b = Math.floor(H.num(to, NaN));
      if (isNaN(n)) { H.out('Please enter a valid number for the table, for example 7 or 12.'); return false; }
      if (isNaN(a) || isNaN(b)) { H.out('Please enter whole numbers for "Multiply from" and "Multiply up to", for example 1 and 10.'); return false; }
      if (a > b) { var tmp = a; a = b; b = tmp; }
      if (b - a + 1 > 1000) { H.out('That range has more than 1000 rows. Please use a smaller range, for example 1 to 100.'); return false; }
      tableOf = n;
      var lines = ['Multiplication Table of ' + cleanNum(n), ''];
      for (var i = a; i <= b; i++) {
        var row = cleanNum(n) + ' × ' + i + ' = ' + cleanNum(n * i);
        resultRows.push([cleanNum(n) + ' × ' + i, cleanNum(n * i)]);
        lines.push(row);
      }
      resultText = lines.join('\n');
      H.outHTML('<p style="margin:0 0 12px;line-height:1.6"><b>Multiplication Table of ' + H.esc(cleanNum(n)) +
        '</b> (' + (b - a + 1) + ' rows)</p>' + tableHTML(H, ['Calculation', 'Answer'], resultRows));
      return true;
    }
    H.btn('Generate Table', function () { generate(); });
    H.copyBtn(function () { return resultText; });
    H.btn('Download Table (.txt)', function () {
      if (!resultText && !generate()) return;
      H.dlText('table-of-' + safeName(String(tableOf), 'number') + '.txt', resultText);
    }, true);
    H.btn('Print Table', function () {
      if (!resultText && !generate()) return;
      printHTML(H, 'Multiplication Table of ' + tableOf,
        '<h1>Multiplication Table of ' + H.esc(cleanNum(tableOf)) + '</h1><pre>' +
        H.esc(resultText.split('\n').slice(2).join('\n')) + '</pre>');
    }, true);
    H.out('Enter a number and a range to generate its multiplication table — for example table of 7, from 1 to 20. You can copy, download or print it.');
  };

  /* ---------------- 7. Letter counter (detailed text analysis) ---------------- */
  TOOLS3['letter-counter-tool'] = function (H) {
    var text = H.field('Type or paste your text', H.area('', 'Type or paste text here — the counts update as you type…'));
    text.rows = 8;
    var lastText = '';

    function analyse() {
      var raw = text.value;
      if (!raw.trim()) {
        lastText = '';
        H.out('Please type or paste some text first — letters, words, sentences, paragraphs and reading time will be counted here.');
        return;
      }
      var letters = (raw.match(/\p{L}/gu) || []).length;
      var upper = (raw.match(/\p{Lu}/gu) || []).length;
      var lower = (raw.match(/\p{Ll}/gu) || []).length;
      var vowels = (raw.match(/[aeiouAEIOU]/g) || []).length;
      var consonants = (raw.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g) || []).length;
      var digits = (raw.match(/\p{N}/gu) || []).length;
      var spaces = (raw.match(/ /g) || []).length;
      var whitespace = (raw.match(/\s/g) || []).length;
      var punctuation = (raw.match(/[.,;:!?'"()[\]{}<>«»“”‘’—–-]/g) || []).length;
      var words = wordsOf(raw);
      var unique = {};
      words.forEach(function (w) { unique[w.toLowerCase()] = 1; });
      var sentences = splitSentences(raw).length;
      var paragraphs = raw.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length;
      var lines = raw.split('\n').filter(function (l) { return l.trim(); }).length;
      var totalLettersInWords = words.reduce(function (s, w) { return s + w.replace(/[^A-Za-z0-9]/g, '').length; }, 0);
      var longest = words.reduce(function (a, w) { return w.length > a.length ? w : a; }, '');
      var readMin = words.length / 200, speakMin = words.length / 130;
      function timeStr(min) {
        if (min < 1) return Math.max(1, Math.round(min * 60)) + ' seconds';
        return min.toFixed(1).replace(/\.0$/, '') + ' minutes';
      }
      var rows = [
        ['Letters (all alphabets)', H.fmt(letters, 0)],
        ['Uppercase letters', H.fmt(upper, 0)],
        ['Lowercase letters', H.fmt(lower, 0)],
        ['Vowels (a, e, i, o, u)', H.fmt(vowels, 0)],
        ['Consonants (English)', H.fmt(consonants, 0)],
        ['Digits / numbers', H.fmt(digits, 0)],
        ['Words', H.fmt(words.length, 0)],
        ['Unique words', H.fmt(Object.keys(unique).length, 0)],
        ['Sentences', H.fmt(sentences, 0)],
        ['Paragraphs', H.fmt(paragraphs, 0)],
        ['Lines with text', H.fmt(lines, 0)],
        ['Characters (with spaces)', H.fmt(raw.length, 0)],
        ['Characters (without spaces)', H.fmt(raw.length - whitespace, 0)],
        ['Spaces', H.fmt(spaces, 0)],
        ['Punctuation marks', H.fmt(punctuation, 0)],
        ['Average word length', words.length ? (totalLettersInWords / words.length).toFixed(1) + ' letters' : '—'],
        ['Longest word', longest ? longest + ' (' + longest.length + ' letters)' : '—'],
        ['Reading time', timeStr(readMin) + ' (at 200 words/minute)'],
        ['Speaking time', timeStr(speakMin) + ' (at 130 words/minute)']
      ];
      lastText = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
      H.outHTML(tableHTML(H, ['Count', 'Result'], rows));
    }
    text.addEventListener('input', analyse);
    H.btn('Count Letters', analyse);
    H.copyBtn(function () { return lastText; });
    H.btn('Clear Text', function () {
      text.value = ''; lastText = '';
      H.out('Cleared. Type or paste new text to count it.');
    }, true);
    H.out('Type or paste text for a full breakdown: letters, uppercase/lowercase, vowels, consonants, words, sentences, paragraphs and reading time. Counts update as you type.');
  };

  /* ---------------- 8. Text to handwriting ---------------- */
  TOOLS3['text-to-handwriting'] = function (H) {
    var text = H.field('Your text', H.area('', 'Write or paste the text you want in handwriting style…'));
    text.rows = 7;
    var fontStyle = H.field('Handwriting style', H.sel([
      ['casual', 'Casual handwriting'],
      ['cursive', 'Cursive / joined writing'],
      ['neat', 'Neat handwriting']
    ], 'casual'));
    var ink = colorField(H, 'Ink colour', '#1a2a6c');
    var paper = H.field('Paper style', H.sel([
      ['lined', 'Ruled notebook lines'],
      ['plain', 'Plain paper'],
      ['grid', 'Grid / graph paper']
    ], 'lined'));
    var sizeIn = H.field('Writing size (pixels)', H.inp('number', 34, 'e.g. 28, 34, 44'));
    var FONTS = {
      casual: '"Segoe Print","Bradley Hand","Comic Sans MS","Chalkboard SE",cursive',
      cursive: '"Segoe Script","Brush Script MT","Apple Chancery","Lucida Handwriting",cursive',
      neat: '"Comic Sans MS","Chalkboard SE","Segoe Print",cursive'
    };
    var rendered = null;

    function seededRand(seed) {
      var s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
    }
    function render() {
      var raw = text.value.replace(/\r\n/g, '\n');
      if (!raw.trim()) { H.out('Please write or paste some text first, then press Create Handwriting Image.'); return null; }
      if (raw.length > 8000) { H.out('This text is very long (' + H.fmt(raw.length, 0) + ' characters). Please split it into parts of about 8,000 characters or less so the image stays readable.'); return null; }
      var size = Math.round(H.num(sizeIn, 34));
      if (!(size >= 16 && size <= 90)) { H.out('Please enter a writing size between 16 and 90 pixels.'); return null; }
      var W = 1240, margin = 90, maxW = W - margin * 2;
      var lineH = Math.round(size * 1.7);
      var meas = mkCanvas(10, 10).getContext('2d');
      meas.font = size + 'px ' + FONTS[fontStyle.value];
      var lines = [];
      raw.split('\n').forEach(function (para) {
        if (!para.trim()) { lines.push(''); return; }
        var line = '';
        para.split(/\s+/).filter(Boolean).forEach(function (word) {
          var t = line ? line + ' ' + word : word;
          if (meas.measureText(t).width <= maxW || !line) line = t;
          else { lines.push(line); line = word; }
        });
        if (line) lines.push(line);
      });
      var topPad = lineH + 30;
      var Ht = topPad + lines.length * lineH + 50;
      if (Ht > 12000) { H.out('This would make an extremely tall image. Please shorten the text or use a smaller writing size.'); return null; }
      var cv = mkCanvas(W, Ht), ctx = cv.getContext('2d');
      ctx.fillStyle = '#fffdf5'; ctx.fillRect(0, 0, W, Ht);
      if (paper.value === 'lined' || paper.value === 'grid') {
        ctx.strokeStyle = '#b9d2ee'; ctx.lineWidth = 1.5;
        for (var y = topPad; y < Ht - 20; y += lineH) {
          ctx.beginPath(); ctx.moveTo(0, y + Math.round(size * 0.22)); ctx.lineTo(W, y + Math.round(size * 0.22)); ctx.stroke();
        }
        if (paper.value === 'grid') {
          for (var x = 0; x < W; x += lineH) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Ht); ctx.stroke();
          }
        } else {
          ctx.strokeStyle = '#f0a8a8'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(margin - 28, 0); ctx.lineTo(margin - 28, Ht); ctx.stroke();
        }
      }
      ctx.fillStyle = ink.value;
      ctx.font = size + 'px ' + FONTS[fontStyle.value];
      ctx.textBaseline = 'alphabetic';
      var rand = seededRand(1234567 + raw.length);
      lines.forEach(function (line, li) {
        if (!line) return;
        var baseY = topPad + li * lineH;
        var x = margin + (rand() - 0.5) * 4;
        line.split(' ').forEach(function (word) {
          var wWidth = ctx.measureText(word + ' ').width;
          ctx.save();
          ctx.translate(x, baseY + (rand() - 0.5) * size * 0.07);
          ctx.rotate((rand() - 0.5) * 0.012);
          ctx.fillText(word, 0, 0);
          ctx.restore();
          x += wWidth;
        });
      });
      rendered = cv;
      H.preview(cv);
      H.out('Handwriting image ready: ' + cv.width + ' × ' + cv.height + ' px, ' + lines.length + ' line(s).\n' +
        'Press Download PNG to save it. Note: the exact handwriting look depends on the cursive fonts installed on your device, so it may look slightly different on another phone or computer.');
      return cv;
    }
    H.btn('Create Handwriting Image', function () { render(); });
    H.btn('Download PNG', function () {
      var cv = rendered || render();
      if (cv) H.canvasDL(cv, 'handwriting.png', 'image/png');
    }, true);
    text.addEventListener('input', function () { rendered = null; });
    H.out('Turn typed text into a handwriting-style image on notebook paper. Everything is drawn in your browser.');
  };

  /* ---------------- 9. Image splitter (grid pieces, ZIP) ---------------- */
  TOOLS3['image-splitter'] = function (H) {
    var f = fileField(H, 'Choose image (JPG, PNG or WebP)');
    var rowsIn = H.field('Rows (horizontal pieces)', H.inp('number', 3, 'e.g. 3'));
    var colsIn = H.field('Columns (vertical pieces)', H.inp('number', 3, 'e.g. 3'));
    var fmt = H.field('Piece format', H.sel([
      ['image/png', 'PNG (best quality)'],
      ['image/jpeg', 'JPG (smaller files)']
    ], 'image/png'));

    function grid() {
      var r = Math.floor(H.num(rowsIn, 0)), c = Math.floor(H.num(colsIn, 0));
      if (!(r >= 1 && r <= 20) || !(c >= 1 && c <= 20)) return null;
      return { rows: r, cols: c };
    }
    H.btn('Preview Grid', function () {
      var file = f.files[0];
      if (!file) return H.out('Please choose an image first.');
      var g = grid();
      if (!g) return H.out('Please enter rows and columns between 1 and 20 (for example 3 × 3 for nine pieces).');
      return loadImg(H, file).then(function (img) {
        var W = img.naturalWidth, Ht = img.naturalHeight;
        var scale = Math.min(1, 900 / W);
        var cv = mkCanvas(W * scale, Ht * scale), ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        ctx.strokeStyle = '#ff6a00'; ctx.lineWidth = Math.max(2, cv.width / 300);
        for (var i = 1; i < g.cols; i++) {
          var x = Math.round(i * W / g.cols) * scale;
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cv.height); ctx.stroke();
        }
        for (var j = 1; j < g.rows; j++) {
          var y = Math.round(j * Ht / g.rows) * scale;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y); ctx.stroke();
        }
        H.preview(cv);
        H.out('Preview: ' + W + ' × ' + Ht + ' px image split into ' + g.rows + ' rows × ' + g.cols + ' columns = ' +
          (g.rows * g.cols) + ' pieces, each about ' + Math.round(W / g.cols) + ' × ' + Math.round(Ht / g.rows) +
          ' px.\nPress "Split & Download ZIP" to get all pieces in one ZIP file.');
      });
    });
    H.btn('Split & Download ZIP', function () {
      var file = f.files[0];
      if (!file) return H.out('Please choose an image first.');
      var g = grid();
      if (!g) return H.out('Please enter rows and columns between 1 and 20 (for example 3 × 3 for nine pieces).');
      if (g.rows === 1 && g.cols === 1) return H.out('A 1 × 1 grid makes just one piece — the whole image. Please choose at least 2 rows or 2 columns to split it.');
      if (typeof JSZip === 'undefined') return H.out('The ZIP library (JSZip) did not load on this page, so the pieces cannot be packed into a ZIP right now. Please check your internet connection, refresh the page, and try again.');
      H.out('Splitting the image into ' + (g.rows * g.cols) + ' pieces and packing the ZIP…');
      return loadImg(H, file).then(function (img) {
        var W = img.naturalWidth, Ht = img.naturalHeight;
        if (W < g.cols || Ht < g.rows) throw new Error('This image (' + W + ' × ' + Ht + ' px) is smaller than the ' + g.rows + ' × ' + g.cols + ' grid. Please use fewer rows/columns or a bigger image.');
        var ext = fmt.value === 'image/jpeg' ? 'jpg' : 'png';
        var zip = new JSZip();
        var jobs = [];
        for (var r = 0; r < g.rows; r++) {
          for (var c = 0; c < g.cols; c++) {
            (function (r, c) {
              var x0 = Math.round(c * W / g.cols), x1 = Math.round((c + 1) * W / g.cols);
              var y0 = Math.round(r * Ht / g.rows), y1 = Math.round((r + 1) * Ht / g.rows);
              var cv = mkCanvas(x1 - x0, y1 - y0), ctx = cv.getContext('2d');
              if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); }
              ctx.drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
              var name = baseName(file.name) + '-row' + (r + 1) + '-col' + (c + 1) + '.' + ext;
              jobs.push(blobOf(cv, fmt.value, 0.92).then(function (blob) {
                if (!blob) throw new Error('One piece could not be created in this browser. Please try PNG format.');
                zip.file(name, blob);
              }));
            })(r, c);
          }
        }
        return Promise.all(jobs).then(function () {
          return zip.generateAsync({ type: 'blob' });
        }).then(function (zipBlob) {
          H.dl(safeName(baseName(file.name), 'image') + '-split-' + g.rows + 'x' + g.cols + '.zip', zipBlob);
          H.out('Done. ' + (g.rows * g.cols) + ' pieces (' + g.rows + ' rows × ' + g.cols + ' columns) are downloading as one ZIP file. ' +
            'Pieces are named row1-col1, row1-col2 and so on, so you can rebuild the full picture in order — handy for Instagram grid posts and puzzles.');
        });
      }).catch(function (e) {
        H.out('Could not split this image: ' + ((e && e.message) || e));
      });
    }, true);
    H.out('Split one photo into a grid of equal pieces (for example 3 × 3 for an Instagram profile grid) and download them all as a ZIP. The image stays in your browser.');
  };

  /* ---------------- 10. Work order generator ---------------- */
  TOOLS3['work-order-generator'] = function (H) {
    var company = H.field('Your company / business name', H.inp('text', '', 'e.g. Shahid Digital Designs'));
    var customer = H.field('Customer name', H.inp('text', '', 'e.g. Ahmed Traders'));
    var orderNo = H.field('Work order number', H.inp('text', 'WO-' + todayISO().replace(/-/g, ''), 'e.g. WO-1001'));
    var dateIn = H.field('Date', H.inp('date', todayISO()));
    var dueIn = H.field('Due / completion date (optional)', H.inp('date', ''));
    var job = H.field('Job title / work description', H.area('', 'Describe the work to be done…'));
    job.rows = 3;
    var items = H.field('Items — one per line: Description | Quantity | Rate', H.area('', 'Logo design | 1 | 5000\nBusiness cards (1000 pcs) | 2 | 1500'));
    items.rows = 5;
    var currency = H.field('Currency', H.inp('text', 'Rs.', 'e.g. Rs., $, £'));
    var taxIn = H.field('Tax % (optional, 0 for none)', H.inp('number', 0, 'e.g. 5'));
    var notes = H.field('Notes / terms (optional)', H.area('', 'e.g. 50% advance, balance on delivery.'));
    notes.rows = 2;
    var lastText = '', lastHTML = '';

    function generate() {
      lastText = ''; lastHTML = '';
      if (!company.value.trim()) { H.out('Please enter your company or business name first.'); return false; }
      if (!customer.value.trim()) { H.out('Please enter the customer name.'); return false; }
      if (!job.value.trim() && !items.value.trim()) {
        H.out('Please describe the job, or add at least one item line like: Logo design | 1 | 5000');
        return false;
      }
      var cur = currency.value.trim() || 'Rs.';
      var parsed = [], errors = [], subtotal = 0;
      items.value.split('\n').forEach(function (line, idx) {
        if (!line.trim()) return;
        var parts = line.split('|').map(function (p) { return p.trim(); });
        if (parts.length === 1) { parsed.push({ desc: parts[0], qty: null, rate: null, amount: null }); return; }
        var qty = parseFloat(parts[1]), rate = parseFloat((parts[2] || '').replace(/,/g, ''));
        if (!parts[0] || isNaN(qty) || isNaN(rate) || qty < 0 || rate < 0) {
          errors.push('Line ' + (idx + 1) + ': "' + line.trim() + '" — use the format Description | Quantity | Rate, for example: Logo design | 1 | 5000');
          return;
        }
        var amount = qty * rate;
        subtotal += amount;
        parsed.push({ desc: parts[0], qty: qty, rate: rate, amount: amount });
      });
      if (errors.length) { H.out('Some item lines could not be read:\n\n' + errors.join('\n')); return false; }
      var taxPct = H.num(taxIn, 0);
      if (taxPct < 0 || taxPct > 100) { H.out('Please enter a tax percentage between 0 and 100.'); return false; }
      var tax = subtotal * taxPct / 100;
      var total = subtotal + tax;
      var lines = [];
      lines.push(company.value.trim().toUpperCase());
      lines.push('WORK ORDER');
      lines.push('Work Order No: ' + (orderNo.value.trim() || '—'));
      lines.push('Date: ' + (longDate(dateIn.value) || '—'));
      if (dueIn.value) lines.push('Due Date: ' + longDate(dueIn.value));
      lines.push('Customer: ' + customer.value.trim());
      lines.push('');
      if (job.value.trim()) { lines.push('Job Details:'); lines.push(job.value.trim()); lines.push(''); }
      if (parsed.length) {
        lines.push('Items:');
        parsed.forEach(function (it, i) {
          if (it.amount == null) lines.push((i + 1) + '. ' + it.desc);
          else lines.push((i + 1) + '. ' + it.desc + ' — ' + it.qty + ' × ' + cur + ' ' + money(it.rate) + ' = ' + cur + ' ' + money(it.amount));
        });
        lines.push('');
        lines.push('Subtotal: ' + cur + ' ' + money(subtotal));
        if (taxPct > 0) lines.push('Tax (' + taxPct + '%): ' + cur + ' ' + money(tax));
        lines.push('TOTAL: ' + cur + ' ' + money(total));
        lines.push('');
      }
      if (notes.value.trim()) { lines.push('Notes / Terms:'); lines.push(notes.value.trim()); lines.push(''); }
      lines.push('Prepared by: ' + company.value.trim());
      lines.push('Customer signature: ______________________');
      lastText = lines.join('\n');

      var rows = parsed.map(function (it, i) {
        return [String(i + 1), it.desc,
          it.qty == null ? '—' : String(it.qty),
          it.rate == null ? '—' : cur + ' ' + money(it.rate),
          it.amount == null ? '—' : cur + ' ' + money(it.amount)];
      });
      lastHTML = '<h1 style="margin:0 0 4px;color:#0b1f3a">' + H.esc(company.value.trim()) + '</h1>' +
        '<p style="margin:0 0 14px;font-weight:700;letter-spacing:2px">WORK ORDER</p>' +
        '<p style="margin:0 0 4px;line-height:1.7"><b>Work Order No:</b> ' + H.esc(orderNo.value.trim() || '—') +
        '<br><b>Date:</b> ' + H.esc(longDate(dateIn.value) || '—') +
        (dueIn.value ? '<br><b>Due Date:</b> ' + H.esc(longDate(dueIn.value)) : '') +
        '<br><b>Customer:</b> ' + H.esc(customer.value.trim()) + '</p>' +
        (job.value.trim() ? '<p style="margin:12px 0;line-height:1.7"><b>Job Details:</b><br>' + H.esc(job.value.trim()).replace(/\n/g, '<br>') + '</p>' : '') +
        (parsed.length ? tableHTML(H, ['#', 'Description', 'Qty', 'Rate', 'Amount'], rows) +
          '<p style="margin:12px 0 0;line-height:1.8;text-align:right">Subtotal: ' + H.esc(cur) + ' ' + money(subtotal) +
          (taxPct > 0 ? '<br>Tax (' + taxPct + '%): ' + H.esc(cur) + ' ' + money(tax) : '') +
          '<br><b style="font-size:17px">TOTAL: ' + H.esc(cur) + ' ' + money(total) + '</b></p>' : '') +
        (notes.value.trim() ? '<p style="margin:12px 0 0;line-height:1.7"><b>Notes / Terms:</b><br>' + H.esc(notes.value.trim()).replace(/\n/g, '<br>') + '</p>' : '') +
        '<p style="margin:26px 0 0;line-height:1.7">Prepared by: ' + H.esc(company.value.trim()) +
        '<br><br>Customer signature: ______________________</p>';
      H.outHTML(lastHTML);
      return true;
    }
    H.btn('Generate Work Order', function () { generate(); });
    H.copyBtn(function () { return lastText; });
    H.btn('Download (.txt)', function () {
      if (!lastText && !generate()) return;
      H.dlText('work-order-' + safeName(orderNo.value, 'order') + '.txt', lastText);
    }, true);
    H.btn('Print Work Order', function () {
      if (!lastHTML && !generate()) return;
      printHTML(H, 'Work Order ' + (orderNo.value.trim() || ''), lastHTML);
    }, true);
    H.out('Fill in the company, customer and job details. Add items one per line as Description | Quantity | Rate and the total is calculated for you. Copy, download or print the finished work order.');
  };

  /* ---------------- 11. Appointment letter generator ---------------- */
  TOOLS3['appointment-letter-generator'] = function (H) {
    var employee = H.field('Employee full name', H.inp('text', '', 'e.g. Ali Raza'));
    var jobTitle = H.field('Job title / position', H.inp('text', '', 'e.g. Sales Executive'));
    var company = H.field('Company name', H.inp('text', '', 'e.g. Shahid Digital Designs'));
    var department = H.field('Department (optional)', H.inp('text', '', 'e.g. Sales Department'));
    var salary = H.field('Salary amount', H.inp('number', '', 'e.g. 60000'));
    var currency = H.field('Currency', H.inp('text', 'Rs.', 'e.g. Rs., $, £'));
    var period = H.field('Salary period', H.sel([
      ['per month', 'Per month'],
      ['per year', 'Per year'],
      ['per week', 'Per week']
    ], 'per month'));
    var startDate = H.field('Joining / start date', H.inp('date', todayISO()));
    var empType = H.field('Employment type', H.sel([
      ['full-time', 'Full-time'],
      ['part-time', 'Part-time'],
      ['contract', 'Contract'],
      ['internship', 'Internship']
    ], 'full-time'));
    var location = H.field('Work location (optional)', H.inp('text', '', 'e.g. Faisalabad office / Remote'));
    var manager = H.field('Reporting to (optional)', H.inp('text', '', 'e.g. Mr. Ahmed, Sales Manager'));
    var probation = H.field('Probation period (optional)', H.inp('text', '', 'e.g. 3 months'));
    var signer = H.field('Signed by (name & title, optional)', H.inp('text', '', 'e.g. Muhammad Shahid, Owner'));
    var lastText = '';

    function generate() {
      lastText = '';
      if (!employee.value.trim()) { H.out('Please enter the employee full name first.'); return false; }
      if (!jobTitle.value.trim()) { H.out('Please enter the job title / position.'); return false; }
      if (!company.value.trim()) { H.out('Please enter the company name.'); return false; }
      var sal = H.num(salary, NaN);
      if (salary.value.trim() === '' || isNaN(sal) || sal <= 0) { H.out('Please enter a valid salary amount, for example 60000.'); return false; }
      if (!startDate.value) { H.out('Please choose the joining / start date.'); return false; }
      var cur = currency.value.trim() || 'Rs.';
      var salText = cur + ' ' + (+sal).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' ' + period.value;
      var L = [];
      L.push(company.value.trim().toUpperCase());
      L.push('APPOINTMENT LETTER');
      L.push('Date: ' + longDate(todayISO()));
      L.push('');
      L.push('Dear ' + employee.value.trim() + ',');
      L.push('');
      L.push('We are pleased to appoint you as ' + jobTitle.value.trim() +
        (department.value.trim() ? ' in the ' + department.value.trim() : '') +
        ' at ' + company.value.trim() + ', on a ' + empType.value + ' basis, effective from ' + longDate(startDate.value) + '.');
      L.push('');
      L.push('Your salary will be ' + salText + ', payable in accordance with the company payroll schedule.');
      if (location.value.trim()) L.push('Your place of work will be: ' + location.value.trim() + '.');
      if (manager.value.trim()) L.push('You will report to ' + manager.value.trim() + '.');
      if (probation.value.trim()) {
        L.push('You will be on probation for the first ' + probation.value.trim() +
          '. Your performance will be reviewed during this period, after which your appointment may be confirmed in writing.');
      }
      L.push('');
      L.push('During your employment, you are expected to follow company policies, maintain confidentiality of company and client information, and perform your duties honestly and professionally.');
      L.push('');
      L.push('Please sign and return a copy of this letter to confirm your acceptance of this appointment. We look forward to working with you and wish you every success in your new role.');
      L.push('');
      L.push('Yours sincerely,');
      L.push('');
      L.push(signer.value.trim() || ('For ' + company.value.trim()));
      L.push('');
      L.push('Accepted by: ______________________    Date: ______________');
      L.push('(' + employee.value.trim() + ')');
      lastText = L.join('\n');
      H.out(lastText + '\n\n—\nNote: this is a general template. Please review it against your company policy and local labour requirements before issuing.');
      return true;
    }
    H.btn('Generate Appointment Letter', function () { generate(); });
    H.copyBtn(function () { return lastText; });
    H.btn('Download Letter (.txt)', function () {
      if (!lastText && !generate()) return;
      H.dlText('appointment-letter-' + safeName(employee.value, 'employee') + '.txt', lastText);
    }, true);
    H.btn('Print Letter', function () {
      if (!lastText && !generate()) return;
      printHTML(H, 'Appointment Letter — ' + employee.value.trim(),
        '<pre>' + H.esc(lastText) + '</pre>');
    }, true);
    H.out('Enter the employee, position, company, salary and joining date to generate a professional appointment letter you can copy, download or print.');
  };
})();
