// Shahid Digital Tools — Batch 7: designer / prompt tools (TOOLS3).
// Canvas design tools with live preview + PNG download. All run in the
// browser; uploaded photos are never sent anywhere.
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {

  var SANS = "Arial, Helvetica, sans-serif";
  var SERIF = "Georgia, 'Times New Roman', serif";
  var DISPLAY = "'Arial Black', Arial, sans-serif";
  var CURSIVE = "'Brush Script MT', 'Segoe Script', cursive";
  var PHOTO_NOTE = 'Your photo stays on your device — it is never uploaded. ' +
    'The preview updates live as you type; download saves a full-size PNG.';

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
    p.style.cssText = 'margin:12px 0 0;font-weight:700;color:#0b1f3a;min-height:20px';
    H.app.appendChild(p);
    return p;
  }

  function checkField(H, label, checked) {
    var w = document.createElement('div');
    w.style.cssText = 'margin:12px 0;display:flex;align-items:center;gap:10px';
    var i = H.inp('checkbox');
    i.checked = !!checked;
    i.style.cssText = 'width:20px;height:20px;flex:0 0 auto;cursor:pointer';
    var l = document.createElement('label');
    l.textContent = label;
    l.style.cssText = 'font-weight:700;color:#0b1f3a;cursor:pointer';
    l.onclick = function () {
      i.checked = !i.checked;
      i.dispatchEvent(new Event('change'));
    };
    w.appendChild(i); w.appendChild(l);
    H.app.appendChild(w);
    return i;
  }

  function on(els, fn) {
    els.forEach(function (e) {
      if (!e) return;
      e.addEventListener('input', fn);
      e.addEventListener('change', fn);
    });
  }

  function mkCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function hexRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return { r: 11, g: 31, b: 58 };
    var n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function luminance(hex) {
    var c = hexRgb(hex);
    return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  }

  function contrastOn(hex) { return luminance(hex) > 0.62 ? '#0b1f3a' : '#ffffff'; }

  // amt -100 (black) .. +100 (white)
  function shade(hex, amt) {
    var c = hexRgb(hex), t = amt < 0 ? 0 : 255, p = Math.abs(amt) / 100;
    function f(v) { return Math.round(v + (t - v) * p); }
    return 'rgb(' + f(c.r) + ',' + f(c.g) + ',' + f(c.b) + ')';
  }

  function rgba(hex, a) {
    var c = hexRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }

  // CSS-style angle: 0 = to top, 90 = to right, 180 = to bottom.
  function grad(ctx, w, h, c1, c2, angle, c3) {
    var a = (angle == null ? 135 : angle) * Math.PI / 180;
    var dx = Math.sin(a), dy = -Math.cos(a);
    var len = Math.abs(w * dx) + Math.abs(h * dy);
    var cx = w / 2, cy = h / 2;
    var g = ctx.createLinearGradient(cx - dx * len / 2, cy - dy * len / 2,
                                     cx + dx * len / 2, cy + dy * len / 2);
    g.addColorStop(0, c1);
    if (c3) { g.addColorStop(0.5, c2); g.addColorStop(1, c3); }
    else g.addColorStop(1, c2);
    return g;
  }

  // Draw image covering the box (centre crop), optional zoom + % offsets.
  function cover(ctx, img, x, y, w, h, zoom, ox, oy) {
    var s = Math.max(w / img.width, h / img.height) * (zoom || 1);
    var dw = img.width * s, dh = img.height * s;
    var dx = x + (w - dw) / 2 + (ox || 0) / 100 * w;
    var dy = y + (h - dh) / 2 + (oy || 0) / 100 * h;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function deco(ctx, w, h, color) {
    ctx.save();
    ctx.fillStyle = color;
    var circles = [[w * 0.96, h * 0.06, Math.min(w, h) * 0.30],
                   [w * 0.90, h * 0.95, Math.min(w, h) * 0.20],
                   [w * 0.03, h * 0.92, Math.min(w, h) * 0.14],
                   [w * 0.55, -h * 0.10, Math.min(w, h) * 0.16]];
    circles.forEach(function (c) {
      ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function wrap(ctx, text, maxW) {
    var lines = [];
    String(text || '').split('\n').forEach(function (para) {
      var words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); return; }
      var line = words[0];
      for (var i = 1; i < words.length; i++) {
        if (ctx.measureText(line + ' ' + words[i]).width <= maxW) line += ' ' + words[i];
        else { lines.push(line); line = words[i]; }
      }
      lines.push(line);
    });
    return lines;
  }

  function fitSize(ctx, text, maxW, start, weight, family, min) {
    var s = start;
    min = min || 16;
    while (s > min) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 4;
    }
    return s;
  }

  // Draw wrapped text; returns the y just below the block.
  function textBlock(ctx, text, x, y, maxW, size, weight, family, lh, align, color) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'top';
    var lines = wrap(ctx, text, maxW);
    lines.forEach(function (line, i) {
      ctx.fillText(line, x, y + i * size * (lh || 1.25));
    });
    return y + lines.length * size * (lh || 1.25);
  }

  function ellipsize(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  function copyText(H, text, btn) {
    if (!text) { H.out('Nothing to copy yet — generate it first.'); return; }
    var done = function () {
      if (!btn) return;
      var o = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(function () { btn.textContent = o; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else fallback();
    function fallback() {
      try {
        var ta = H.area(text);
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } catch (e) { /* clipboard unavailable */ }
      done();
    }
  }

  function photoField(H, label, onload) {
    var f = H.field(label, H.fileIn('image/*'));
    f.addEventListener('change', function () {
      var file = f.files && f.files[0];
      if (!file) return;
      H.loadImg(file).then(onload).catch(function (e) {
        H.out('Error: ' + ((e && e.message) || e));
      });
    });
    return f;
  }

  // Item lines: "Name | description | 450", "Name | 450", "Name - 450",
  // "Name 450", or a category heading line starting with #.
  function parseItems(text) {
    var items = [];
    String(text || '').split('\n').forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      if (line.charAt(0) === '#') {
        items.push({ cat: line.replace(/^#+\s*/, '') });
        return;
      }
      var parts = line.split('|').map(function (p) { return p.trim(); }).filter(Boolean);
      if (parts.length >= 3) {
        items.push({ name: parts[0], desc: parts.slice(1, -1).join(' | '), price: parts[parts.length - 1] });
      } else if (parts.length === 2) {
        if (/\d/.test(parts[1])) items.push({ name: parts[0], desc: '', price: parts[1] });
        else items.push({ name: parts[0], desc: parts[1], price: '' });
      } else {
        var m = /^(.*?)\s*[-–—:]\s*([^-–—:]*\d[^-–—:]*)$/.exec(line) ||
                /^(.*\S)\s+([\d][\d,.]*)$/.exec(line);
        if (m) items.push({ name: m[1].trim(), desc: '', price: m[2].trim() });
        else items.push({ name: line, desc: '', price: '' });
      }
    });
    return items;
  }

  function priceFmt(cur, p) {
    if (!p) return '';
    p = String(p).trim();
    if (/^[^\d]/.test(p)) return p; // already carries a symbol / word
    var n = parseFloat(p.replace(/,/g, ''));
    if (!isNaN(n) && /^[\d,.]+$/.test(p)) {
      p = n.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    if (!cur) return p;
    return (cur.length > 1 ? cur + ' ' : cur) + p;
  }

  var CURRENCIES = [['Rs', 'Rs (Rupees)'], ['$', '$ (Dollar)'], ['€', '€ (Euro)'],
    ['£', '£ (Pound)'], ['AED', 'AED (Dirham)'], ['₹', '₹ (Indian Rupee)'],
    ['', 'No currency symbol']];

  /* ---------------- 1. AI Prompt Generator ---------------- */

  TOOLS3['ai-prompt-generator'] = function (H) {
    var STYLES = {
      photo: ['Photorealistic', 'photorealistic, shot on a full-frame DSLR camera, natural textures, true-to-life colours',
              'cartoon, illustration, painting, CGI, plastic skin'],
      cinematic: ['Cinematic film still', 'cinematic film still, anamorphic lens, film grain, dramatic colour grading, movie scene',
              'flat lighting, snapshot, cartoon'],
      anime: ['Anime', 'beautiful anime style, clean line art, vibrant cel shading, detailed anime background',
              'photorealistic, 3D render, western cartoon'],
      digital: ['Digital painting', 'rich digital painting, painterly brushstrokes, concept art, highly detailed artwork',
              'photograph, blurry, flat colours'],
      render3d: ['3D render', 'polished 3D render, octane render, soft studio reflections, Pixar-style quality',
              'flat 2D, sketch, photograph'],
      watercolor: ['Watercolor', 'delicate watercolor painting, soft colour washes, visible paper texture, gentle edges',
              'photograph, harsh lines, neon colours'],
      oil: ['Oil painting', 'classical oil painting on canvas, visible brushstrokes, rich deep colours, museum quality',
              'photograph, digital art, flat colours'],
      cyberpunk: ['Cyberpunk', 'cyberpunk style, neon lights, rain-soaked streets, futuristic technology, blade-runner atmosphere',
              'daylight, plain background, vintage'],
      minimalist: ['Minimalist', 'minimalist design, lots of negative space, simple shapes, calm limited colour palette',
              'cluttered, busy, ornate, chaotic'],
      vintage: ['Vintage film photo', 'vintage 1970s film photograph, warm faded colours, soft grain, nostalgic mood',
              'modern, digital sharpness, neon']
    };
    var MOODS = ['Joyful and uplifting', 'Calm and peaceful', 'Dramatic and intense',
      'Mysterious', 'Romantic', 'Melancholic', 'Epic and grand', 'Cozy and warm',
      'Dark and moody', 'Fresh and energetic'];
    var LIGHTS = ['Golden hour sunlight', 'Soft morning light', 'Bright midday sun',
      'Dramatic sunset', 'Moody low-key lighting', 'Neon night lighting',
      'Soft studio lighting', 'Candlelight', 'Foggy diffused light', 'Moonlight'];
    var CAMERAS = ['Eye-level shot', 'Close-up portrait', 'Wide establishing shot',
      'Low-angle heroic shot', 'Top-down flat lay', 'Over-the-shoulder view',
      'Extreme close-up detail', 'Aerial drone view', '85mm portrait lens, shallow depth of field',
      'Wide-angle 24mm lens'];
    var QUALITY = {
      standard: ['Standard', 'high quality, sharp focus'],
      high: ['High', 'ultra-detailed, 8K, sharp focus, professional colour grading'],
      ultra: ['Ultra / masterpiece', 'masterpiece, best quality, extremely detailed, 8K UHD, intricate details, award-winning']
    };

    var subject = H.field('Subject — what should the image show?',
      H.inp('text', 'a small tea stall in a busy old-city bazaar',
            'e.g. a young girl flying a colourful kite on a rooftop'));
    var details = H.field('Extra details (optional)',
      H.area('', 'e.g. steam rising from the kettle, people laughing, colourful shop signs, pigeons in the sky'));
    details.rows = 3;
    function opts(list) { return list.map(function (v) { return [v, v]; }); }
    var style = H.field('Art style', H.sel(
      Object.keys(STYLES).map(function (k) { return [k, STYLES[k][0]]; }), 'photo'));
    var mood = H.field('Mood', H.sel(opts(MOODS), MOODS[7]));
    var light = H.field('Lighting', H.sel(opts(LIGHTS), LIGHTS[0]));
    var camera = H.field('Camera / shot', H.sel(opts(CAMERAS), CAMERAS[0]));
    var quality = H.field('Quality level', H.sel(
      Object.keys(QUALITY).map(function (k) { return [k, QUALITY[k][0]]; }), 'high'));
    var aspect = H.field('Aspect ratio', H.sel(
      [['1:1', 'Square 1:1'], ['16:9', 'Wide 16:9 (YouTube)'], ['9:16', 'Tall 9:16 (Reels / Shorts)'],
       ['4:3', 'Classic 4:3'], ['3:2', 'Photo 3:2'], ['21:9', 'Cinematic 21:9']], '16:9'));
    var platform = H.field('Made for', H.sel(
      [['generic', 'Any AI image tool'], ['midjourney', 'Midjourney'],
       ['sd', 'Stable Diffusion'], ['dalle', 'DALL·E / ChatGPT']], 'generic'));

    var lastPrompt = '', lastNegative = '', lastShort = '';

    function generate() {
      var subj = subject.value.trim();
      if (!subj) {
        H.out('Please enter a subject first — for example: "a cat sitting by a rainy window".');
        subject.focus();
        return;
      }
      var st = STYLES[style.value], q = QUALITY[quality.value];
      var det = details.value.trim().replace(/\s*\n\s*/g, ', ').replace(/\.+$/, '');
      var core = subj.replace(/\.+$/, '') + (det ? ', ' + det : '');
      var parts = [core, st[1], mood.value.toLowerCase() + ' mood',
        light.value.toLowerCase(), camera.value.toLowerCase(), q[1]];
      var prompt = parts.join(', ');
      if (platform.value === 'midjourney') {
        prompt += ' --ar ' + aspect.value + ' --v 6.1 --style raw';
      } else if (platform.value === 'dalle') {
        prompt = 'Create an image of ' + core + '. Style: ' + st[1] + '. Mood: ' +
          mood.value.toLowerCase() + '. Lighting: ' + light.value.toLowerCase() +
          '. Shot: ' + camera.value.toLowerCase() + '. ' + q[1] +
          '. Aspect ratio ' + aspect.value + '.';
      } else if (platform.value === 'generic') {
        prompt += ', aspect ratio ' + aspect.value;
      }
      var negative = 'blurry, low quality, distorted, deformed hands, extra fingers, ' +
        'bad anatomy, watermark, text, logo, noisy, oversaturated, ' + st[2];
      var short = core + ', ' + st[0].toLowerCase() + ', ' +
        light.value.toLowerCase() + ', ' + mood.value.toLowerCase() + ' mood, ' + q[1];
      lastPrompt = prompt; lastNegative = negative; lastShort = short;

      function box(title, text) {
        return '<div style="margin:14px 0;padding:14px 16px;background:#f4f7fc;' +
          'border:1px solid #d7e0ee;border-radius:12px">' +
          '<strong style="color:#0b1f3a">' + title + '</strong>' +
          '<p style="margin:8px 0 0;line-height:1.65">' + H.esc(text) + '</p></div>';
      }
      H.outHTML(box('Your prompt — paste this into your AI image tool', prompt) +
        box('Negative prompt — what to avoid (Stable Diffusion / Leonardo etc.)', negative) +
        box('Short version — for tools with a character limit', short) +
        '<p style="color:#42526b;font-size:14px;line-height:1.6">Tip: keep the subject ' +
        'specific and change one thing at a time (style, light or mood) to see what each ' +
        'part does. Aspect ratio for this prompt: <strong>' + H.esc(aspect.value) +
        '</strong> — set the same ratio in your image tool if it asks separately.</p>');
    }

    H.btn('Generate Prompt', generate);
    H.btn('Copy Prompt', function (b) { copyText(H, lastPrompt, b); }, true);
    H.btn('Copy Negative Prompt', function (b) { copyText(H, lastNegative, b); }, true);
    H.btn('Copy Short Version', function (b) { copyText(H, lastShort, b); }, true);
    H.btn('Download as .txt', function () {
      if (!lastPrompt) { H.out('Generate a prompt first, then download it.'); return; }
      H.dlText('ai-prompt.txt',
        'PROMPT\n' + lastPrompt + '\n\nNEGATIVE PROMPT\n' + lastNegative +
        '\n\nSHORT VERSION\n' + lastShort + '\n');
    }, true);
    note(H, 'Works with Midjourney, Stable Diffusion, Leonardo, DALL·E, Ideogram, ' +
      'Firefly and similar tools. Nothing is uploaded — the prompt is built in your browser.');
    generate();
  };

  /* ---------------- 2. Banner Maker ---------------- */

  TOOLS3['banner-maker'] = function (H) {
    var PRESETS = {
      fbcover: ['Facebook cover (1640 × 624)', 1640, 624],
      ytthumb: ['YouTube thumbnail (1280 × 720)', 1280, 720],
      igpost: ['Instagram post (1080 × 1080)', 1080, 1080],
      igstory: ['Instagram / WhatsApp story (1080 × 1920)', 1080, 1920],
      xheader: ['X / Twitter header (1500 × 500)', 1500, 500],
      linkedin: ['LinkedIn banner (1584 × 396)', 1584, 396],
      fbad: ['Facebook ad / link image (1200 × 628)', 1200, 628],
      hero: ['Website hero banner (1920 × 640)', 1920, 640],
      custom: ['Custom size…', 0, 0]
    };
    var img = null;

    var preset = H.field('Banner size', H.sel(
      Object.keys(PRESETS).map(function (k) { return [k, PRESETS[k][0]]; }), 'fbcover'));
    var wIn = H.field('Width (px)', H.inp('number', 1640));
    var hIn = H.field('Height (px)', H.inp('number', 624));
    var heading = H.field('Heading', H.inp('text', 'Big Sale — Up to 50% Off',
      'Your main message'));
    var sub = H.field('Subtext (optional)', H.inp('text', 'Quality products, honest prices. Order today!',
      'One short supporting line'));
    var buttonText = H.field('Button text (optional — leave empty for no button)',
      H.inp('text', 'Shop Now', 'e.g. Shop Now, Order on WhatsApp'));
    var align = H.field('Text alignment', H.sel(
      [['left', 'Left'], ['center', 'Center']], 'left'));
    var bgType = H.field('Background', H.sel(
      [['gradient', 'Colour gradient'], ['solid', 'Solid colour'],
       ['photo', 'Full photo (needs a photo below)']], 'gradient'));
    var c1 = H.field('Background colour 1', H.inp('color', '#0b1f3a'));
    var c2 = H.field('Background colour 2 (gradient end)', H.inp('color', '#f97316'));
    var angle = H.field('Gradient angle (0–360)', H.inp('number', 120));
    var textColor = H.field('Text colour', H.inp('color', '#ffffff'));
    var accent = H.field('Button / accent colour', H.inp('color', '#f97316'));
    photoField(H, 'Photo (optional — shown as a panel, or full background)', function (im) {
      img = im; draw();
    });

    var cv = mkCanvas(1640, 624);
    var status = statusLine(H);

    function draw() {
      var w = Math.max(200, Math.min(4000, Math.round(H.num(wIn, 1640))));
      var h = Math.max(150, Math.min(4000, Math.round(H.num(hIn, 624))));
      cv.width = w; cv.height = h;
      var ctx = cv.getContext('2d');
      var fullPhoto = bgType.value === 'photo' && img;

      if (fullPhoto) {
        cover(ctx, img, 0, 0, w, h);
        var ov = ctx.createLinearGradient(0, 0, w, 0);
        ov.addColorStop(0, 'rgba(4,12,28,0.78)');
        ov.addColorStop(0.65, 'rgba(4,12,28,0.45)');
        ov.addColorStop(1, 'rgba(4,12,28,0.18)');
        ctx.fillStyle = ov; ctx.fillRect(0, 0, w, h);
      } else if (bgType.value === 'solid') {
        ctx.fillStyle = c1.value; ctx.fillRect(0, 0, w, h);
        deco(ctx, w, h, rgba('#ffffff', 0.07));
      } else {
        ctx.fillStyle = grad(ctx, w, h, c1.value, c2.value, H.num(angle, 120));
        ctx.fillRect(0, 0, w, h);
        deco(ctx, w, h, 'rgba(255,255,255,0.08)');
      }

      // Optional photo panel (right side on wide banners, bottom on tall ones)
      var textX = w * 0.07, textW = w * 0.86, textTop = 0, textH = h;
      if (img && !fullPhoto) {
        var px, py, pw, ph;
        if (w >= h * 1.15) {
          px = w * 0.63; py = h * 0.09; pw = w * 0.31; ph = h * 0.82;
          textW = w * 0.50;
        } else {
          px = w * 0.07; py = h * 0.56; pw = w * 0.86; ph = h * 0.38;
          textH = h * 0.52;
        }
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
        rr(ctx, px, py, pw, ph, Math.min(pw, ph) * 0.06);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        ctx.save();
        rr(ctx, px, py, pw, ph, Math.min(pw, ph) * 0.06); ctx.clip();
        cover(ctx, img, px, py, pw, ph);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(3, w * 0.003);
        rr(ctx, px, py, pw, ph, Math.min(pw, ph) * 0.06); ctx.stroke();
      }

      var head = heading.value.trim();
      var subT = sub.value.trim();
      var btnT = buttonText.value.trim();
      var center = align.value === 'center';
      var tx = center ? textX + textW / 2 : textX;
      var unit = Math.min(w, h);
      var headSize = Math.max(34, Math.min(unit * 0.16, w * 0.085));
      // Shrink heading until it fits in at most 3 lines
      var headLines;
      do {
        ctx.font = '800 ' + headSize + 'px ' + SANS;
        headLines = wrap(ctx, head || 'Your Heading Here', textW);
        if (headLines.length <= 3 || headSize <= 30) break;
        headSize -= 6;
      } while (true);
      var subSize = Math.max(20, headSize * 0.40);
      ctx.font = '400 ' + subSize + 'px ' + SANS;
      var subLines = subT ? wrap(ctx, subT, textW) : [];
      var btnH = btnT ? Math.max(44, headSize * 0.72) : 0;
      var gap = headSize * 0.35;
      var total = headLines.length * headSize * 1.12 +
        (subLines.length ? gap + subLines.length * subSize * 1.3 : 0) +
        (btnT ? gap + btnH : 0);
      var y = textTop + Math.max(h * 0.05, (textH - total) / 2);

      // Accent bar above heading (left-aligned designs)
      if (!center) {
        ctx.fillStyle = accent.value;
        rr(ctx, textX, y - headSize * 0.28, headSize * 1.1, Math.max(6, headSize * 0.11), 99);
        ctx.fill();
      }
      ctx.save();
      if (!head) ctx.globalAlpha = 0.55;
      y = textBlock(ctx, head || 'Your Heading Here', tx, y, textW,
        headSize, '800', SANS, 1.12, center ? 'center' : 'left', textColor.value);
      ctx.restore();
      if (subLines.length) {
        y += gap * 0.6;
        ctx.save(); ctx.globalAlpha = 0.92;
        y = textBlock(ctx, subT, tx, y, textW, subSize, '400', SANS, 1.3,
          center ? 'center' : 'left', textColor.value);
        ctx.restore();
      }
      if (btnT) {
        y += gap;
        var btnFont = Math.max(20, btnH * 0.42);
        ctx.font = '700 ' + btnFont + 'px ' + SANS;
        var btnW = ctx.measureText(btnT).width + btnH * 1.5;
        var bx = center ? tx - btnW / 2 : textX;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.30)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
        ctx.fillStyle = accent.value;
        rr(ctx, bx, y, btnW, btnH, btnH / 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = contrastOn(accent.value);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(btnT, bx + btnW / 2, y + btnH / 2 + 1);
      }
      status.textContent = head
        ? 'Preview ready — ' + w + ' × ' + h + ' px. Download saves the full-size PNG.'
        : 'Please enter a heading — the preview shows a placeholder until you do.';
    }

    preset.addEventListener('change', function () {
      var p = PRESETS[preset.value];
      if (p && p[1]) { wIn.value = p[1]; hIn.value = p[2]; }
      draw();
    });
    on([wIn, hIn], function () { preset.value = 'custom'; draw(); });
    on([heading, sub, buttonText, align, bgType, c1, c2, angle, textColor, accent], draw);

    H.btn('Download Banner PNG', function () {
      if (!heading.value.trim()) {
        H.out('Please enter a heading first, then download your banner.');
        heading.focus();
        return;
      }
      draw();
      H.canvasDL(cv, 'banner-' + cv.width + 'x' + cv.height + '.png');
    });
    H.preview(cv);
    note(H, PHOTO_NOTE);
    draw();
  };

  /* ---------------- 3. Invitation Card Maker ---------------- */

  TOOLS3['invitation-card-maker'] = function (H) {
    var img = null;
    var SIZES = {
      portrait: ['Portrait card 5 × 7 in (1500 × 2100)', 1500, 2100],
      square: ['Square (1080 × 1080)', 1080, 1080],
      story: ['Story / status (1080 × 1920)', 1080, 1920]
    };
    var EVENTS = {
      wedding: ['Wedding', 'The Wedding Of', 'rings'],
      engagement: ['Engagement', 'Engagement Celebration', 'rings'],
      birthday: ['Birthday', 'Birthday Party', 'balloon'],
      babyshower: ['Baby Shower', 'Baby Shower', 'star'],
      anniversary: ['Anniversary', 'Anniversary Celebration', 'heart'],
      housewarming: ['Housewarming', 'Housewarming Party', 'star'],
      corporate: ['Corporate Event', 'You Are Invited', 'star'],
      custom: ['Custom Event', 'You Are Invited', 'heart']
    };

    var eventType = H.field('Event type', H.sel(
      Object.keys(EVENTS).map(function (k) { return [k, EVENTS[k][0]]; }), 'wedding'));
    var size = H.field('Card size', H.sel(
      Object.keys(SIZES).map(function (k) { return [k, SIZES[k][0]]; }), 'portrait'));
    var title = H.field('Card title', H.inp('text', 'The Wedding Of',
      'e.g. The Wedding Of, Birthday Party'));
    var names = H.field('Names / guest of honour', H.inp('text', 'Sarah & James',
      'e.g. Sarah & James, or Baby Ahmed turns 1'));
    var message = H.field('Invitation message (optional)',
      H.area('Together with their families, request the honour of your presence',
             'A short warm line inviting your guests'));
    message.rows = 2;
    var date = H.field('Date', H.inp('text', 'Saturday, 14 February 2027',
      'e.g. Saturday, 14 February 2027'));
    var time = H.field('Time (optional)', H.inp('text', '7:00 PM onwards', 'e.g. 7:00 PM onwards'));
    var venue = H.field('Venue', H.inp('text', 'Rosewood Hall, Main Boulevard',
      'Hall / home name and area'));
    var rsvp = H.field('RSVP / contact (optional)', H.inp('text', 'RSVP: 0300 1234567',
      'Phone number for replies'));
    var design = H.field('Design style', H.sel(
      [['light', 'Light & elegant'], ['dark', 'Dark & elegant'],
       ['colourful', 'Colourful gradient']], 'light'));
    var colour = H.field('Design colour', H.inp('color', '#b8860b'));
    photoField(H, 'Photo (optional — shown in a round frame)', function (im) {
      img = im; draw();
    });

    var cv = mkCanvas(1500, 2100);
    var status = statusLine(H);

    function motif(ctx, kind, cx, cy, s, color) {
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.07);
      if (kind === 'rings') {
        ctx.beginPath(); ctx.arc(cx - s * 0.42, cy + s * 0.12, s * 0.52, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + s * 0.42, cy + s * 0.12, s * 0.52, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + s * 0.42, cy - s * 0.85);
        ctx.lineTo(cx + s * 0.62, cy - s * 0.55);
        ctx.lineTo(cx + s * 0.42, cy - s * 0.38);
        ctx.lineTo(cx + s * 0.22, cy - s * 0.55);
        ctx.closePath(); ctx.fill();
      } else if (kind === 'heart') {
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.75);
        ctx.bezierCurveTo(cx - s * 1.15, cy - s * 0.05, cx - s * 0.62, cy - s * 0.95, cx, cy - s * 0.35);
        ctx.bezierCurveTo(cx + s * 0.62, cy - s * 0.95, cx + s * 1.15, cy - s * 0.05, cx, cy + s * 0.75);
        ctx.fill();
      } else if (kind === 'balloon') {
        ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.25, s * 0.62, s * 0.78, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.12, cy + s * 0.55); ctx.lineTo(cx + s * 0.12, cy + s * 0.55);
        ctx.lineTo(cx, cy + s * 0.78); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.78);
        ctx.bezierCurveTo(cx - s * 0.3, cy + s * 1.05, cx + s * 0.3, cy + s * 1.2, cx, cy + s * 1.5);
        ctx.stroke();
      } else { // star
        ctx.beginPath();
        for (var i = 0; i < 10; i++) {
          var r = i % 2 ? s * 0.42 : s * 0.95;
          var a = -Math.PI / 2 + i * Math.PI / 5;
          var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    function divider(ctx, cx, y, w, color) {
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = Math.max(2, w * 0.006);
      ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx - w * 0.07, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + w * 0.07, y); ctx.lineTo(cx + w / 2, y); ctx.stroke();
      var d = w * 0.035;
      ctx.beginPath();
      ctx.moveTo(cx, y - d); ctx.lineTo(cx + d, y); ctx.lineTo(cx, y + d); ctx.lineTo(cx - d, y);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function draw() {
      var s = SIZES[size.value];
      var w = s[1], h = s[2];
      cv.width = w; cv.height = h;
      var ctx = cv.getContext('2d');
      var u = w / 1080; // scale unit
      var accent = colour.value;
      var bg, ink, soft;
      if (design.value === 'dark') {
        bg = '#141824'; ink = '#f7f1e3'; soft = '#cbbf9f';
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        deco(ctx, w, h, rgba(accent, 0.10));
      } else if (design.value === 'colourful') {
        ctx.fillStyle = grad(ctx, w, h, accent, shade(accent, -45), 150);
        ctx.fillRect(0, 0, w, h);
        deco(ctx, w, h, 'rgba(255,255,255,0.10)');
        ink = contrastOn(accent);
        soft = ink === '#ffffff' ? 'rgba(255,255,255,0.85)' : 'rgba(11,31,58,0.75)';
        accent = ink === '#ffffff' ? '#ffffff' : shade(colour.value, -30);
      } else {
        bg = '#fffaf1'; ink = '#33302a'; soft = '#7a7264';
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        deco(ctx, w, h, rgba(accent, 0.08));
      }

      // Double frame
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(34 * u, 34 * u, w - 68 * u, h - 68 * u);
      ctx.lineWidth = 1.2 * u;
      ctx.strokeRect(50 * u, 50 * u, w - 100 * u, h - 100 * u);
      // Corner dots
      ctx.fillStyle = accent;
      [[50, 50], [w / u - 50, 50], [50, h / u - 50], [w / u - 50, h / u - 50]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0] * u, p[1] * u, 6 * u, 0, Math.PI * 2); ctx.fill();
      });

      var cx = w / 2, maxW = w - 220 * u;
      var y = h * 0.085;

      if (img) {
        var r = Math.min(w, h) * 0.155;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, y + r, r, 0, Math.PI * 2); ctx.clip();
        cover(ctx, img, cx - r, y, r * 2, r * 2);
        ctx.restore();
        ctx.strokeStyle = accent; ctx.lineWidth = 6 * u;
        ctx.beginPath(); ctx.arc(cx, y + r, r + 4 * u, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath(); ctx.arc(cx, y + r, r + 14 * u, 0, Math.PI * 2); ctx.stroke();
        y += r * 2 + 55 * u;
      } else {
        motif(ctx, EVENTS[eventType.value][2], cx, y + 55 * u, 52 * u, accent);
        y += 175 * u;
      }

      var titleT = title.value.trim();
      if (titleT) {
        try { ctx.letterSpacing = Math.round(7 * u) + 'px'; } catch (e) { /* older browser */ }
        y = textBlock(ctx, titleT.toUpperCase(), cx, y, maxW, 40 * u, '700', SANS, 1.3, 'center', accent);
        try { ctx.letterSpacing = '0px'; } catch (e) { /* ignore */ }
        y += 26 * u;
      }

      var namesT = names.value.trim();
      var nameSize = fitSize(ctx, namesT || 'Your Names Here', maxW, 104 * u, '700', SERIF, 40 * u);
      ctx.save();
      if (!namesT) ctx.globalAlpha = 0.5;
      y = textBlock(ctx, namesT || 'Your Names Here', cx, y, maxW, nameSize, '700', SERIF, 1.18, 'center', ink);
      ctx.restore();

      y += 34 * u;
      divider(ctx, cx, y, w * 0.42, accent);
      y += 44 * u;

      var msg = message.value.trim();
      if (msg) {
        y = textBlock(ctx, msg, cx, y, maxW * 0.92, 37 * u, 'italic 400', SERIF, 1.45, 'center', soft);
        y += 40 * u;
      }

      var dateT = date.value.trim();
      if (dateT) {
        var dSize = fitSize(ctx, dateT, maxW, 56 * u, '700', SERIF, 30 * u);
        y = textBlock(ctx, dateT, cx, y, maxW, dSize, '700', SERIF, 1.25, 'center', ink);
        y += 14 * u;
      }
      var timeT = time.value.trim();
      if (timeT) {
        y = textBlock(ctx, timeT, cx, y, maxW, 40 * u, '400', SANS, 1.3, 'center', soft);
        y += 30 * u;
      }
      var venueT = venue.value.trim();
      if (venueT) {
        y = textBlock(ctx, venueT, cx, y, maxW * 0.94, 42 * u, '600', SANS, 1.35, 'center', ink);
        y += 26 * u;
      }
      var rsvpT = rsvp.value.trim();
      if (rsvpT) {
        // Pin RSVP near the bottom when there is room
        var rsvpY = Math.max(y, h - 150 * u);
        divider(ctx, cx, rsvpY - 34 * u, w * 0.30, accent);
        textBlock(ctx, rsvpT, cx, rsvpY, maxW, 36 * u, '400', SANS, 1.3, 'center', soft);
      }

      status.textContent = (namesT || titleT)
        ? 'Preview ready — ' + w + ' × ' + h + ' px. Download saves the full-size PNG.'
        : 'Please enter the names or a card title — the preview shows a placeholder until you do.';
    }

    eventType.addEventListener('change', function () {
      title.value = EVENTS[eventType.value][1];
      draw();
    });
    on([size, title, names, message, date, time, venue, rsvp, design, colour], draw);

    H.btn('Download Invitation PNG', function () {
      if (!names.value.trim() && !title.value.trim()) {
        H.out('Please enter the names (or a card title) first, then download your invitation.');
        names.focus();
        return;
      }
      if (!date.value.trim() || !venue.value.trim()) {
        H.out('Please add the date and venue so guests know when and where to come.');
        (!date.value.trim() ? date : venue).focus();
        return;
      }
      draw();
      H.canvasDL(cv, 'invitation-card.png');
    });
    H.preview(cv);
    note(H, PHOTO_NOTE + ' Print the portrait size at 5 × 7 inches, or send the ' +
      'story size on WhatsApp status.');
    draw();
  };

  /* ---------------- 4. Menu Maker ---------------- */

  TOOLS3['menu-maker'] = function (H) {
    var DESIGNS = {
      dark: { bg: '#17130f', ink: '#f5ead9', soft: '#c9b896', accent: '#d4af37', frame: '#d4af37' },
      light: { bg: '#fffdf7', ink: '#2b2118', soft: '#7a6a55', accent: '#a8741a', frame: '#c9a44c' },
      modern: { bg: '#ffffff', ink: '#17233b', soft: '#5b6b82', accent: '#ea580c', frame: '#f97316' }
    };
    var SAMPLE = '# Starters\n' +
      'Chicken Wings | Crispy wings tossed in house sauce | 450\n' +
      'Garden Salad | Fresh vegetables with lemon dressing | 300\n' +
      '# Main Course\n' +
      'Chicken Biryani | Spicy layered rice with raita and salad | 550\n' +
      'Beef Burger | Grilled patty, cheese and fries | 750\n' +
      'Alfredo Pasta | Creamy white sauce with grilled chicken | 850\n' +
      '# Drinks & Desserts\n' +
      'Mint Margarita | 250\n' +
      'Chocolate Brownie | Served warm with ice cream | 400';

    var name = H.field('Restaurant / café name', H.inp('text', 'The Royal Kitchen',
      'e.g. The Royal Kitchen'));
    var tagline = H.field('Tagline (optional)', H.inp('text', 'Fresh food, made with love',
      'e.g. Fresh food, made with love'));
    var itemsIn = H.field('Menu items — one per line: Name | description | price ' +
      '(start a line with # for a category heading)', H.area(SAMPLE));
    itemsIn.rows = 10;
    var currency = H.field('Currency', H.sel(CURRENCIES, 'Rs'));
    var design = H.field('Design', H.sel(
      [['dark', 'Dark & elegant (gold)'], ['light', 'Light & classic'],
       ['modern', 'Modern white & orange']], 'dark'));
    var footer = H.field('Footer note (optional — phone / address)',
      H.inp('text', 'Order: 0300 1234567  •  Main Boulevard', 'e.g. Order: 0300 1234567'));

    var cv = mkCanvas(1240, 1600);
    var status = statusLine(H);

    function draw() {
      var d = DESIGNS[design.value];
      var W = 1240, margin = 110, contentW = W - margin * 2;
      var items = parseItems(itemsIn.value);
      var realItems = items.filter(function (i) { return !i.cat; });
      var ctx = cv.getContext('2d');

      // First pass: measure row heights
      var rows = items.map(function (it) {
        if (it.cat) return { it: it, h: 104 };
        var price = priceFmt(currency.value, it.price);
        ctx.font = '700 40px ' + SERIF;
        var priceW = price ? ctx.measureText(price).width : 0;
        var nameLines = wrap(ctx, it.name, contentW - priceW - 70);
        var descLines = [];
        if (it.desc) {
          ctx.font = '400 31px ' + SANS;
          descLines = wrap(ctx, it.desc, contentW - 40);
        }
        return { it: it, price: price, priceW: priceW, nameLines: nameLines,
                 descLines: descLines,
                 h: nameLines.length * 50 + descLines.length * 42 + 34 };
      });
      var headerH = 330, footerH = footer.value.trim() ? 150 : 90;
      var bodyH = rows.reduce(function (a, r) { return a + r.h; }, 0);
      var Hgt = Math.max(1100, headerH + bodyH + footerH);
      cv.width = W; cv.height = Hgt;
      ctx = cv.getContext('2d');

      ctx.fillStyle = d.bg; ctx.fillRect(0, 0, W, Hgt);
      deco(ctx, W, Hgt, rgba(d.accent, 0.06));
      ctx.strokeStyle = d.frame; ctx.lineWidth = 3;
      ctx.strokeRect(30, 30, W - 60, Hgt - 60);
      ctx.lineWidth = 1;
      ctx.strokeRect(44, 44, W - 88, Hgt - 88);

      var cx = W / 2, y = 105;
      var nameT = name.value.trim();
      var nameSize = fitSize(ctx, nameT || 'Your Restaurant', contentW, 84, '700', SERIF, 38);
      ctx.save();
      if (!nameT) ctx.globalAlpha = 0.5;
      y = textBlock(ctx, nameT || 'Your Restaurant', cx, y, contentW, nameSize, '700', SERIF, 1.15, 'center', d.ink);
      ctx.restore();
      var tag = tagline.value.trim();
      if (tag) {
        y += 8;
        y = textBlock(ctx, tag, cx, y, contentW, 34, 'italic 400', SERIF, 1.3, 'center', d.soft);
      }
      // Ornament divider
      y += 34;
      ctx.strokeStyle = d.accent; ctx.fillStyle = d.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 210, y); ctx.lineTo(cx - 26, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 26, y); ctx.lineTo(cx + 210, y); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, y - 11); ctx.lineTo(cx + 11, y); ctx.lineTo(cx, y + 11); ctx.lineTo(cx - 11, y);
      ctx.closePath(); ctx.fill();
      y = headerH;

      if (!realItems.length) {
        textBlock(ctx, 'Add your menu items in the box above —\none dish per line, like:\nChicken Biryani | Spicy rice | 550',
          cx, y + 60, contentW, 36, '400', SANS, 1.5, 'center', d.soft);
      }

      rows.forEach(function (row) {
        var it = row.it;
        if (it.cat) {
          var cy = y + 58;
          ctx.font = '700 38px ' + SANS;
          var label = it.cat.toUpperCase();
          var lw = ctx.measureText(label).width;
          ctx.strokeStyle = rgba(d.accent, 0.65); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(margin, cy + 14); ctx.lineTo(cx - lw / 2 - 30, cy + 14); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + lw / 2 + 30, cy + 14); ctx.lineTo(W - margin, cy + 14); ctx.stroke();
          try { ctx.letterSpacing = '4px'; } catch (e) { /* ignore */ }
          textBlock(ctx, label, cx, cy - 20, contentW, 38, '700', SANS, 1.2, 'center', d.accent);
          try { ctx.letterSpacing = '0px'; } catch (e) { /* ignore */ }
        } else {
          var ny = y;
          row.nameLines.forEach(function (line, i) {
            ctx.font = '700 40px ' + SERIF;
            ctx.fillStyle = d.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
            ctx.fillText(line, margin, ny + i * 50);
            if (i === row.nameLines.length - 1 && row.price) {
              var nameW = ctx.measureText(line).width;
              var dotY = ny + i * 50 + 34;
              ctx.save();
              ctx.strokeStyle = d.soft; ctx.lineWidth = 3; ctx.setLineDash([2, 8]);
              ctx.beginPath();
              ctx.moveTo(margin + nameW + 18, dotY);
              ctx.lineTo(W - margin - row.priceW - 18, dotY);
              ctx.stroke();
              ctx.restore();
            }
          });
          if (row.price) {
            ctx.font = '700 40px ' + SERIF;
            ctx.fillStyle = d.accent; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
            ctx.fillText(row.price, W - margin, ny + (row.nameLines.length - 1) * 50);
          }
          var dy = ny + row.nameLines.length * 50 + 4;
          row.descLines.forEach(function (line, i) {
            ctx.font = '400 31px ' + SANS;
            ctx.fillStyle = d.soft; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
            ctx.fillText(line, margin, dy + i * 42);
          });
        }
        y += row.h;
      });

      var foot = footer.value.trim();
      if (foot) {
        textBlock(ctx, foot, cx, Hgt - 118, contentW, 32, '400', SANS, 1.3, 'center', d.soft);
      }
      status.textContent = !nameT
        ? 'Please enter your restaurant name.'
        : !realItems.length
          ? 'Please add at least one menu item (one dish per line).'
          : 'Preview ready — ' + realItems.length + ' items, ' + W + ' × ' + Hgt +
            ' px. The card grows automatically as you add dishes.';
    }

    on([name, tagline, itemsIn, currency, design, footer], draw);
    H.btn('Download Menu PNG', function () {
      if (!name.value.trim()) {
        H.out('Please enter your restaurant name first, then download the menu.');
        name.focus();
        return;
      }
      if (!parseItems(itemsIn.value).some(function (i) { return !i.cat; })) {
        H.out('Please add at least one menu item — one dish per line, like "Chicken Biryani | Spicy rice | 550".');
        itemsIn.focus();
        return;
      }
      draw();
      H.canvasDL(cv, 'menu.png');
    });
    H.preview(cv);
    note(H, 'Tip: start a line with # for a category heading (e.g. # Main Course). ' +
      'Descriptions are optional — "Mint Margarita | 250" works too. Print it, ' +
      'or share the PNG on WhatsApp and social media.');
    draw();
  };

  /* ---------------- 5. Price List Maker ---------------- */

  TOOLS3['price-list-maker'] = function (H) {
    var DESIGNS = {
      navy: { head: '#0b1f3a', accent: '#f97316', ink: '#17233b', soft: '#5b6b82',
              rowAlt: '#f2f6fc', line: '#d7e0ee', headInk: '#ffffff' },
      green: { head: '#14532d', accent: '#16a34a', ink: '#1c2b1e', soft: '#5c6f5e',
               rowAlt: '#eef7f0', line: '#cfe3d4', headInk: '#ffffff' },
      dark: { head: '#17130f', accent: '#d4af37', ink: '#f5ead9', soft: '#c9b896',
              rowAlt: '#241c14', line: '#3d3222', headInk: '#f5ead9', bg: '#1d1712' },
      light: { head: '#f1f5f9', accent: '#ea580c', ink: '#17233b', soft: '#5b6b82',
               rowAlt: '#f8fafc', line: '#e2e8f0', headInk: '#0b1f3a' }
    };
    var SAMPLE = 'Cooking Oil 1L | 620\n' +
      'Basmati Rice 5kg | 1450\n' +
      'Sugar 1kg | 175\n' +
      'Wheat Flour 10kg | 1180\n' +
      'Tea Pack 950g | 1350\n' +
      'Milk 1L | 220\n' +
      'Eggs (12) | 360\n' +
      'Chicken 1kg | 650';

    var shop = H.field('Shop / business name', H.inp('text', 'Shahid General Store',
      'e.g. Shahid General Store'));
    var subtitle = H.field('Subtitle (optional)', H.inp('text', 'Daily use items — best prices in town',
      'e.g. Wholesale & retail'));
    var itemsIn = H.field('Items and prices — one per line: Item | price ' +
      '(start a line with # for a section heading)', H.area(SAMPLE));
    itemsIn.rows = 10;
    var currency = H.field('Currency', H.sel(CURRENCIES, 'Rs'));
    var design = H.field('Design', H.sel(
      [['navy', 'Navy & orange'], ['green', 'Fresh green'],
       ['dark', 'Dark & gold'], ['light', 'Light minimal']], 'navy'));
    var columns = H.field('Layout', H.sel(
      [['1', 'One column'], ['2', 'Two columns (for long lists)']], '1'));
    var footer = H.field('Footer note (optional — phone / address)',
      H.inp('text', 'Order on WhatsApp: 0300 1234567', 'e.g. Prices may change without notice'));

    var cv = mkCanvas(1240, 1500);
    var status = statusLine(H);

    function draw() {
      var d = DESIGNS[design.value];
      var cols = columns.value === '2' ? 2 : 1;
      var items = parseItems(itemsIn.value);
      var realItems = items.filter(function (i) { return !i.cat; });
      var W = cols === 2 ? 1680 : 1240;
      var margin = 70, gap = 50;
      var colW = (W - margin * 2 - gap * (cols - 1)) / cols;
      var rowH = 64, catH = 72;
      var headerH = 300, footerH = footer.value.trim() ? 130 : 80;

      // Split rows into columns, keeping order (fill column 1 first)
      var rowHeights = items.map(function (i) { return i.cat ? catH : rowH; });
      var totalRowsH = rowHeights.reduce(function (a, b) { return a + b; }, 0);
      var colItems = [[]], colHeights = [0];
      if (cols === 2) { colItems.push([]); colHeights.push(0); }
      var target = totalRowsH / cols;
      items.forEach(function (it, idx) {
        var c = colItems.length - 1;
        if (cols === 2 && c === 0 && colHeights[0] >= target && colItems[0].length) c = 1;
        // start second column once first reaches half (checked above per item)
        if (cols === 2 && colHeights[0] >= target) c = 1;
        colItems[c].push(it);
        colHeights[c] += rowHeights[idx];
      });
      var bodyH = Math.max.apply(null, colHeights.concat([rowH]));
      var Hgt = headerH + 70 + bodyH + footerH;
      cv.width = W; cv.height = Hgt;
      var ctx = cv.getContext('2d');

      ctx.fillStyle = d.bg || '#ffffff'; ctx.fillRect(0, 0, W, Hgt);
      // Header band
      ctx.fillStyle = d.head; ctx.fillRect(0, 0, W, headerH - 40);
      ctx.fillStyle = d.accent; ctx.fillRect(0, headerH - 40, W, 10);
      deco(ctx, W, headerH, 'rgba(255,255,255,0.06)');
      var shopT = shop.value.trim();
      var shopSize = fitSize(ctx, shopT || 'Your Shop Name', W - margin * 2, 78, '800', SANS, 36);
      ctx.save();
      if (!shopT) ctx.globalAlpha = 0.55;
      var y = textBlock(ctx, shopT || 'Your Shop Name', W / 2, 62, W - margin * 2,
        shopSize, '800', SANS, 1.15, 'center', d.headInk);
      ctx.restore();
      var sub = subtitle.value.trim();
      if (sub) {
        textBlock(ctx, sub, W / 2, y + 14, W - margin * 2, 36, '400', SANS, 1.3, 'center',
          d.headInk === '#ffffff' ? 'rgba(255,255,255,0.85)' : d.soft);
      }
      try { ctx.letterSpacing = '6px'; } catch (e) { /* ignore */ }
      textBlock(ctx, 'PRICE LIST', W / 2, headerH - 108, W - margin * 2, 34, '700', SANS, 1.2,
        'center', d.accent);
      try { ctx.letterSpacing = '0px'; } catch (e) { /* ignore */ }

      var tableTop = headerH + 30;
      colItems.forEach(function (list, ci) {
        var x = margin + ci * (colW + gap);
        // Table header
        ctx.fillStyle = d.accent;
        rr(ctx, x, tableTop, colW, 58, 10); ctx.fill();
        ctx.fillStyle = contrastOn(d.accent);
        ctx.font = '700 30px ' + SANS; ctx.textBaseline = 'middle';
        ctx.textAlign = 'left'; ctx.fillText('#', x + 24, tableTop + 31);
        ctx.fillText('Item', x + 84, tableTop + 31);
        ctx.textAlign = 'right'; ctx.fillText('Price', x + colW - 24, tableTop + 31);

        var ry = tableTop + 70, num = 0, alt = false;
        // numbering continues across columns
        for (var k = 0; k < ci; k++) {
          num += colItems[k].filter(function (i) { return !i.cat; }).length;
        }
        list.forEach(function (it) {
          if (it.cat) {
            ctx.fillStyle = d.rowAlt;
            rr(ctx, x, ry + 6, colW, catH - 12, 10); ctx.fill();
            ctx.font = '700 32px ' + SANS;
            ctx.fillStyle = d.accent; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(ellipsize(ctx, it.cat.toUpperCase(), colW - 48), x + 24, ry + catH / 2 + 2);
            ry += catH;
            alt = false;
            return;
          }
          num++;
          if (alt) {
            ctx.fillStyle = d.rowAlt;
            ctx.fillRect(x, ry, colW, rowH);
          }
          alt = !alt;
          ctx.strokeStyle = d.line; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, ry + rowH); ctx.lineTo(x + colW, ry + rowH); ctx.stroke();
          var price = priceFmt(currency.value, it.price);
          ctx.font = '700 34px ' + SANS;
          var priceW = price ? ctx.measureText(price).width : 0;
          ctx.font = '400 32px ' + SANS;
          ctx.fillStyle = d.soft; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(String(num), x + 24, ry + rowH / 2 + 1);
          ctx.fillStyle = d.ink;
          var label = it.name + (it.desc ? ' — ' + it.desc : '');
          ctx.fillText(ellipsize(ctx, label, colW - 110 - priceW - 30), x + 84, ry + rowH / 2 + 1);
          if (price) {
            ctx.font = '700 34px ' + SANS;
            ctx.fillStyle = d.accent; ctx.textAlign = 'right';
            ctx.fillText(price, x + colW - 24, ry + rowH / 2 + 1);
          }
          ry += rowH;
        });
        if (!list.length) {
          textBlock(ctx, 'Add items above — one per line:\nCooking Oil 1L | 620',
            x + colW / 2, tableTop + 130, colW - 60, 34, '400', SANS, 1.5, 'center', d.soft);
        }
      });

      var foot = footer.value.trim();
      if (foot) {
        textBlock(ctx, foot, W / 2, Hgt - 92, W - margin * 2, 32, '400', SANS, 1.3, 'center', d.soft);
      }
      status.textContent = !shopT
        ? 'Please enter your shop name.'
        : !realItems.length
          ? 'Please add at least one item with its price.'
          : 'Preview ready — ' + realItems.length + ' items, ' + W + ' × ' + Hgt + ' px.';
    }

    on([shop, subtitle, itemsIn, currency, design, columns, footer], draw);
    H.btn('Download Price List PNG', function () {
      if (!shop.value.trim()) {
        H.out('Please enter your shop name first, then download the price list.');
        shop.focus();
        return;
      }
      if (!parseItems(itemsIn.value).some(function (i) { return !i.cat; })) {
        H.out('Please add at least one item — one per line, like "Cooking Oil 1L | 620".');
        itemsIn.focus();
        return;
      }
      draw();
      H.canvasDL(cv, 'price-list.png');
    });
    H.preview(cv);
    note(H, 'Tip: start a line with # for a section heading (e.g. # Grocery). ' +
      'Use two columns for long lists. Share the PNG on WhatsApp, Facebook or print it for your shop.');
    draw();
  };

  /* ---------------- 6. YouTube Banner Maker ---------------- */

  TOOLS3['youtube-banner-maker'] = function (H) {
    var W = 2560, Hgt = 1440;
    var SAFE_W = 1235, SAFE_H = 338;
    var SAFE_X = (W - SAFE_W) / 2, SAFE_Y = (Hgt - SAFE_H) / 2;
    var img = null;

    var channel = H.field('Channel name', H.inp('text', 'Tech Tips Daily',
      'Your YouTube channel name'));
    var tagline = H.field('Tagline (optional)', H.inp('text', 'New videos every week',
      'e.g. Urdu stories, tech tips, daily facts'));
    var schedule = H.field('Upload schedule pill (optional — leave empty to hide)',
      H.inp('text', 'New video every Friday', 'e.g. New video every Friday'));
    var bgType = H.field('Background', H.sel(
      [['gradient', 'Colour gradient'], ['solid', 'Solid colour'],
       ['photo', 'Full photo (needs a photo below)']], 'gradient'));
    var c1 = H.field('Background colour 1', H.inp('color', '#0b1f3a'));
    var c2 = H.field('Background colour 2 (gradient end)', H.inp('color', '#7c2d12'));
    var textColor = H.field('Text colour', H.inp('color', '#ffffff'));
    var accent = H.field('Accent colour', H.inp('color', '#f97316'));
    photoField(H, 'Channel logo / photo (optional — round, inside the safe area; ' +
      'or full background)', function (im) { img = im; draw(); });
    var guide = checkField(H, 'Show safe-area guide in preview (not in the download)', true);

    var cv = mkCanvas(W, Hgt);
    var status = statusLine(H);

    function draw(withGuide) {
      if (withGuide == null) withGuide = guide.checked;
      cv.width = W; cv.height = Hgt;
      var ctx = cv.getContext('2d');
      var fullPhoto = bgType.value === 'photo' && img;

      if (fullPhoto) {
        cover(ctx, img, 0, 0, W, Hgt);
        var ov = ctx.createLinearGradient(0, SAFE_Y - 260, 0, SAFE_Y + SAFE_H + 260);
        ov.addColorStop(0, 'rgba(4,12,28,0)');
        ov.addColorStop(0.5, 'rgba(4,12,28,0.72)');
        ov.addColorStop(1, 'rgba(4,12,28,0)');
        ctx.fillStyle = ov; ctx.fillRect(0, 0, W, Hgt);
      } else if (bgType.value === 'solid') {
        ctx.fillStyle = c1.value; ctx.fillRect(0, 0, W, Hgt);
        deco(ctx, W, Hgt, 'rgba(255,255,255,0.06)');
      } else {
        ctx.fillStyle = grad(ctx, W, Hgt, c1.value, c2.value, 120);
        ctx.fillRect(0, 0, W, Hgt);
        deco(ctx, W, Hgt, 'rgba(255,255,255,0.07)');
        // Accent glow behind the safe area
        var glow = ctx.createRadialGradient(W / 2, Hgt / 2, 60, W / 2, Hgt / 2, 950);
        glow.addColorStop(0, rgba(accent.value, 0.28));
        glow.addColorStop(1, rgba(accent.value, 0));
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, Hgt);
      }
      // Accent stripes top/bottom edges (TV view)
      ctx.fillStyle = accent.value;
      ctx.fillRect(0, 0, W, 14);
      ctx.fillRect(0, Hgt - 14, W, 14);

      // Text block lives inside the safe area
      var nameT = channel.value.trim();
      var tagT = tagline.value.trim();
      var schedT = schedule.value.trim();
      var textX = SAFE_X + 30, textW = SAFE_W - 60, center = true;
      if (img && !fullPhoto) {
        var r = 148, pcx = SAFE_X + 30 + r, pcy = Hgt / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
        ctx.beginPath(); ctx.arc(pcx, pcy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.arc(pcx, pcy, r, 0, Math.PI * 2); ctx.clip();
        cover(ctx, img, pcx - r, pcy - r, r * 2, r * 2);
        ctx.restore();
        ctx.strokeStyle = accent.value; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(pcx, pcy, r + 5, 0, Math.PI * 2); ctx.stroke();
        textX = SAFE_X + 30 + r * 2 + 55;
        textW = SAFE_X + SAFE_W - 30 - textX;
        center = false;
      }
      var tx = center ? W / 2 : textX;
      var nameSize = fitSize(ctx, nameT || 'Your Channel Name', textW, 138, '800', SANS, 54);
      ctx.font = '800 ' + nameSize + 'px ' + SANS;
      var nameLines = wrap(ctx, nameT || 'Your Channel Name', textW);
      var tagSize = 52;
      ctx.font = '400 ' + tagSize + 'px ' + SANS;
      var tagLines = tagT ? wrap(ctx, tagT, textW) : [];
      var pillH = schedT ? 66 : 0;
      var total = nameLines.length * nameSize * 1.12 +
        (tagLines.length ? 22 + tagLines.length * tagSize * 1.3 : 0) +
        (schedT ? 30 + pillH : 0);
      var y = Hgt / 2 - total / 2;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5;
      if (!nameT) ctx.globalAlpha = 0.55;
      y = textBlock(ctx, nameT || 'Your Channel Name', tx, y, textW, nameSize, '800', SANS,
        1.12, center ? 'center' : 'left', textColor.value);
      ctx.restore();
      if (tagLines.length) {
        y += 22;
        ctx.save(); ctx.globalAlpha = 0.94;
        y = textBlock(ctx, tagT, tx, y, textW, tagSize, '400', SANS, 1.3,
          center ? 'center' : 'left', textColor.value);
        ctx.restore();
      }
      if (schedT) {
        y += 30;
        ctx.font = '700 38px ' + SANS;
        var pillW = ctx.measureText(schedT).width + 84;
        var pillX = center ? W / 2 - pillW / 2 : textX;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
        ctx.fillStyle = accent.value;
        rr(ctx, pillX, y, pillW, pillH, pillH / 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = contrastOn(accent.value);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(schedT, pillX + pillW / 2, y + pillH / 2 + 2);
      }

      if (withGuide) {
        // Dim everything outside the safe area
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(0, 0, W, SAFE_Y);
        ctx.fillRect(0, SAFE_Y + SAFE_H, W, Hgt - SAFE_Y - SAFE_H);
        ctx.fillRect(0, SAFE_Y, SAFE_X, SAFE_H);
        ctx.fillRect(SAFE_X + SAFE_W, SAFE_Y, W - SAFE_X - SAFE_W, SAFE_H);
        ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 5; ctx.setLineDash([26, 18]);
        ctx.strokeRect(SAFE_X, SAFE_Y, SAFE_W, SAFE_H);
        ctx.setLineDash([]);
        ctx.font = '700 44px ' + SANS;
        var label = 'SAFE AREA 1235 × 338 — visible on phone, desktop & TV';
        var lw = ctx.measureText(label).width + 56;
        ctx.fillStyle = '#ff3355';
        rr(ctx, W / 2 - lw / 2, SAFE_Y - 92, lw, 68, 14); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, W / 2, SAFE_Y - 57);
        ctx.font = '600 40px ' + SANS;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText('TV shows the full image', W / 2, 90);
        ctx.fillText('Keep your name & logo inside the red box', W / 2, Hgt - 80);
      }

      status.textContent = nameT
        ? 'Preview ready — 2560 × 1440 px (YouTube recommended size). The red guide is preview-only.'
        : 'Please enter your channel name — the preview shows a placeholder until you do.';
    }

    on([channel, tagline, schedule, bgType, c1, c2, textColor, accent, guide],
      function () { draw(); });

    H.btn('Download YouTube Banner PNG', function () {
      if (!channel.value.trim()) {
        H.out('Please enter your channel name first, then download the banner.');
        channel.focus();
        return;
      }
      draw(false); // clean banner, no guide
      H.canvasDL(cv, 'youtube-banner-2560x1440.png');
      setTimeout(function () { draw(); }, 600); // restore guide preview
    });
    H.preview(cv);
    note(H, 'YouTube crops your banner differently on each device. Only the centre ' +
      '1235 × 338 px "safe area" (red box in the preview) is visible everywhere — ' +
      'phone, desktop and TV — so this tool keeps your channel name, tagline and logo ' +
      'inside it. The guide and dimmed edges are never in the downloaded file. ' + PHOTO_NOTE);
    draw();
  };

  /* ---------------- 7. Profile Picture Maker ---------------- */

  TOOLS3['profile-picture-maker'] = function (H) {
    var S = 1080;
    var img = null;

    photoField(H, 'Your photo', function (im) { img = im; draw(); });
    var shape = H.field('Output shape', H.sel(
      [['circle', 'Circle on a background (WhatsApp / YouTube style)'],
       ['square', 'Full square photo with frame']], 'circle'));
    var frame = H.field('Frame style', H.sel(
      [['ring', 'Single ring'], ['double', 'Double ring'],
       ['gradient', 'Gradient ring'], ['none', 'No frame']], 'gradient'));
    var frameColour = H.field('Frame colour', H.inp('color', '#f97316'));
    var frameColour2 = H.field('Frame colour 2 (gradient ring)', H.inp('color', '#0b1f3a'));
    var bgStyle = H.field('Background (circle shape)', H.sel(
      [['gradient', 'Gradient'], ['solid', 'Solid colour']], 'gradient'));
    var bgColour = H.field('Background colour', H.inp('color', '#0b1f3a'));
    var bgColour2 = H.field('Background colour 2 (gradient)', H.inp('color', '#1d4ed8'));
    var zoom = H.field('Zoom', H.inp('range', 100));
    zoom.min = 100; zoom.max = 300; zoom.step = 1;
    var offX = H.field('Move photo left / right', H.inp('range', 0));
    offX.min = -60; offX.max = 60; offX.step = 1;
    var offY = H.field('Move photo up / down', H.inp('range', 0));
    offY.min = -60; offY.max = 60; offY.step = 1;
    var name = H.field('Name on picture (optional)', H.inp('text', '',
      'e.g. Muhammad Shahid — shown in a pill at the bottom'));

    var cv = mkCanvas(S, S);
    var status = statusLine(H);

    function ringStroke(ctx, cx, cy, r, width) {
      if (frame.value === 'gradient' && ctx.createConicGradient) {
        var g = ctx.createConicGradient(-Math.PI / 2, cx, cy);
        g.addColorStop(0, frameColour.value);
        g.addColorStop(0.5, frameColour2.value);
        g.addColorStop(1, frameColour.value);
        ctx.strokeStyle = g;
      } else {
        ctx.strokeStyle = frameColour.value;
      }
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }

    function placeholder(ctx, x, y, w, h) {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x, y, w, h);
      var cx = x + w / 2, cy = y + h / 2;
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(cx, cy - h * 0.13, w * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.42, w * 0.30, h * 0.26, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 ' + Math.round(w * 0.055) + 'px ' + SANS;
      ctx.fillStyle = '#475569'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Upload a photo', cx, cy + h * 0.30);
    }

    function draw() {
      cv.width = S; cv.height = S;
      var ctx = cv.getContext('2d');
      var z = H.num(zoom, 100) / 100, ox = H.num(offX, 0), oy = H.num(offY, 0);
      var cx = S / 2, cy = S / 2;

      if (shape.value === 'square') {
        if (img) cover(ctx, img, 0, 0, S, S, z, ox, oy);
        else placeholder(ctx, 0, 0, S, S);
        if (frame.value !== 'none') {
          if (frame.value === 'gradient') {
            ctx.strokeStyle = grad(ctx, S, S, frameColour.value, frameColour2.value, 135);
          } else ctx.strokeStyle = frameColour.value;
          ctx.lineWidth = 26;
          ctx.strokeRect(13, 13, S - 26, S - 26);
          if (frame.value === 'double') {
            ctx.lineWidth = 6;
            ctx.strokeRect(48, 48, S - 96, S - 96);
          }
        }
      } else {
        if (bgStyle.value === 'gradient') {
          ctx.fillStyle = grad(ctx, S, S, bgColour.value, bgColour2.value, 135);
        } else ctx.fillStyle = bgColour.value;
        ctx.fillRect(0, 0, S, S);
        deco(ctx, S, S, 'rgba(255,255,255,0.08)');
        var r = 468;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        if (img) cover(ctx, img, cx - r, cy - r, r * 2, r * 2, z, ox, oy);
        else placeholder(ctx, cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
        if (frame.value === 'ring') ringStroke(ctx, cx, cy, r + 4, 18);
        else if (frame.value === 'gradient') ringStroke(ctx, cx, cy, r + 6, 24);
        else if (frame.value === 'double') {
          ringStroke(ctx, cx, cy, r + 4, 14);
          ctx.strokeStyle = frameColour.value; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, r + 30, 0, Math.PI * 2); ctx.stroke();
        }
      }

      var nameT = name.value.trim();
      if (nameT) {
        var size = fitSize(ctx, nameT, S * 0.72, 64, '700', SANS, 30);
        ctx.font = '700 ' + size + 'px ' + SANS;
        var pillW = ctx.measureText(nameT).width + 90;
        var pillH = size + 52;
        var pillX = cx - pillW / 2;
        var pillY = shape.value === 'circle' ? S - 150 - pillH / 2 : S - 70 - pillH;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
        ctx.fillStyle = frameColour.value;
        rr(ctx, pillX, pillY, pillW, pillH, pillH / 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = contrastOn(frameColour.value);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(nameT, cx, pillY + pillH / 2 + 2);
      }

      status.textContent = img
        ? 'Preview ready — 1080 × 1080 px. Use zoom and move sliders to frame your face.'
        : 'Please choose a photo above — the preview shows a placeholder until you do.';
    }

    on([shape, frame, frameColour, frameColour2, bgStyle, bgColour, bgColour2,
        zoom, offX, offY, name], draw);

    H.btn('Download Profile Picture PNG', function () {
      if (!img) {
        H.out('Please choose a photo first, then download your profile picture.');
        return;
      }
      draw();
      H.canvasDL(cv, 'profile-picture-1080x1080.png');
    });
    H.preview(cv);
    note(H, 'Perfect for WhatsApp, YouTube, Facebook, Instagram and TikTok profiles. ' + PHOTO_NOTE);
    draw();
  };

  /* ---------------- 8. Wallpaper Maker ---------------- */

  TOOLS3['wallpaper-maker'] = function (H) {
    var SIZES = {
      phone: ['Phone (1080 × 1920)', 1080, 1920],
      desktop: ['Desktop / laptop (1920 × 1080)', 1920, 1080],
      tablet: ['Tablet portrait (1536 × 2048)', 1536, 2048],
      square: ['Square (1440 × 1440)', 1440, 1440]
    };
    var FONTS = {
      modern: ['Modern sans', SANS, '700'],
      elegant: ['Elegant serif', SERIF, 'italic 600'],
      bold: ['Bold display', DISPLAY, '400'],
      handwritten: ['Handwritten', CURSIVE, '400']
    };
    var img = null;

    var size = H.field('Wallpaper size', H.sel(
      Object.keys(SIZES).map(function (k) { return [k, SIZES[k][0]]; }), 'phone'));
    var style = H.field('Background style', H.sel(
      [['gradient', 'Gradient'], ['pattern', 'Gradient + pattern'],
       ['photo', 'My photo (needs a photo below)']], 'gradient'));
    var pattern = H.field('Pattern (for pattern style)', H.sel(
      [['dots', 'Dots'], ['lines', 'Diagonal lines'], ['grid', 'Grid'],
       ['stars', 'Stars'], ['waves', 'Waves'], ['triangles', 'Triangles']], 'stars'));
    var c1 = H.field('Colour 1', H.inp('color', '#0b1f3a'));
    var c2 = H.field('Colour 2', H.inp('color', '#7c3aed'));
    var angle = H.field('Gradient angle (0–360)', H.inp('number', 160));
    photoField(H, 'Photo (optional — for photo style)', function (im) { img = im; draw(); });
    var quote = H.field('Quote / text', H.area(
      'The best time to plant a tree was 20 years ago. The second best time is now.',
      'Write your favourite quote, name or reminder'));
    quote.rows = 3;
    var author = H.field('Author / name (optional)', H.inp('text', '',
      'e.g. — Chinese proverb'));
    var font = H.field('Font style', H.sel(
      Object.keys(FONTS).map(function (k) { return [k, FONTS[k][0]]; }), 'elegant'));
    var textColour = H.field('Text colour', H.inp('color', '#ffffff'));
    var position = H.field('Text position', H.sel(
      [['center', 'Center'], ['top', 'Top third'], ['bottom', 'Bottom third']], 'center'));

    var cv = mkCanvas(1080, 1920);
    var status = statusLine(H);

    function drawPattern(ctx, w, h, kind, colour) {
      ctx.save();
      ctx.fillStyle = colour; ctx.strokeStyle = colour;
      var step = Math.min(w, h) / 9;
      var x, y, i;
      if (kind === 'dots') {
        for (y = step / 2; y < h; y += step) {
          for (x = step / 2; x < w; x += step) {
            ctx.beginPath(); ctx.arc(x, y, step * 0.09, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (kind === 'lines') {
        ctx.lineWidth = Math.max(3, step * 0.06);
        for (i = -h; i < w + h; i += step * 0.8) {
          ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
        }
      } else if (kind === 'grid') {
        ctx.lineWidth = Math.max(2, step * 0.04);
        for (x = step; x < w; x += step) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (y = step; y < h; y += step) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
      } else if (kind === 'stars') {
        // Deterministic pseudo-random star field
        var seed = 42;
        function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
        for (i = 0; i < 160; i++) {
          var sx = rnd() * w, sy = rnd() * h, sr = 2 + rnd() * step * 0.10;
          ctx.globalAlpha = 0.35 + rnd() * 0.65;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr * 2); ctx.lineTo(sx + sr * 0.6, sy - sr * 0.6);
          ctx.lineTo(sx + sr * 2, sy); ctx.lineTo(sx + sr * 0.6, sy + sr * 0.6);
          ctx.lineTo(sx, sy + sr * 2); ctx.lineTo(sx - sr * 0.6, sy + sr * 0.6);
          ctx.lineTo(sx - sr * 2, sy); ctx.lineTo(sx - sr * 0.6, sy - sr * 0.6);
          ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (kind === 'waves') {
        ctx.lineWidth = Math.max(3, step * 0.07);
        for (y = step * 0.6; y < h + step; y += step * 0.9) {
          ctx.beginPath();
          for (x = 0; x <= w; x += 14) {
            var yy = y + Math.sin(x / (step * 1.4)) * step * 0.22;
            if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
      } else { // triangles
        for (y = 0; y < h; y += step) {
          for (x = 0; x < w; x += step) {
            var up = ((x / step + y / step) % 2 === 0);
            ctx.beginPath();
            if (up) {
              ctx.moveTo(x + step / 2, y + step * 0.18);
              ctx.lineTo(x + step * 0.85, y + step * 0.82);
              ctx.lineTo(x + step * 0.15, y + step * 0.82);
            } else {
              ctx.moveTo(x + step / 2, y + step * 0.82);
              ctx.lineTo(x + step * 0.85, y + step * 0.18);
              ctx.lineTo(x + step * 0.15, y + step * 0.18);
            }
            ctx.closePath(); ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    function draw() {
      var s = SIZES[size.value];
      var w = s[1], h = s[2];
      cv.width = w; cv.height = h;
      var ctx = cv.getContext('2d');
      var usePhoto = style.value === 'photo' && img;

      if (usePhoto) {
        cover(ctx, img, 0, 0, w, h);
        var ov = ctx.createLinearGradient(0, 0, 0, h);
        ov.addColorStop(0, 'rgba(4,12,28,0.30)');
        ov.addColorStop(0.5, 'rgba(4,12,28,0.52)');
        ov.addColorStop(1, 'rgba(4,12,28,0.68)');
        ctx.fillStyle = ov; ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = grad(ctx, w, h, c1.value, c2.value, H.num(angle, 160));
        ctx.fillRect(0, 0, w, h);
        if (style.value === 'pattern') {
          var onDark = luminance(c1.value) < 0.55 || luminance(c2.value) < 0.55;
          drawPattern(ctx, w, h, pattern.value,
            onDark ? 'rgba(255,255,255,0.16)' : 'rgba(11,31,58,0.14)');
        } else {
          deco(ctx, w, h, 'rgba(255,255,255,0.07)');
        }
      }

      var quoteT = quote.value.trim();
      var authorT = author.value.trim();
      var f = FONTS[font.value];
      var maxW = w * 0.82;
      if (quoteT || authorT) {
        // Shrink the quote until it fits nicely
        var qSize = Math.round(Math.min(w, h) * (w > h ? 0.085 : 0.078));
        var lines;
        do {
          ctx.font = f[2] + ' ' + qSize + 'px ' + f[1];
          lines = wrap(ctx, quoteT, maxW);
          if (lines.length * qSize * 1.32 <= h * 0.52 || qSize <= 30) break;
          qSize -= 5;
        } while (true);
        var authorSize = Math.max(30, qSize * 0.46);
        var blockH = lines.length * qSize * 1.32 + (authorT ? authorSize * 2.0 : 0);
        var startY = position.value === 'top' ? h * 0.13
          : position.value === 'bottom' ? h * 0.87 - blockH
          : (h - blockH) / 2;
        // Big soft quote mark
        ctx.save();
        ctx.globalAlpha = 0.20;
        ctx.font = '700 ' + Math.round(qSize * 3.4) + 'px ' + SERIF;
        ctx.fillStyle = textColour.value;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('“', w / 2, startY - qSize * 1.55);
        ctx.restore();

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 4;
        var y = textBlock(ctx, quoteT, w / 2, startY, maxW, qSize, f[2], f[1], 1.32,
          'center', textColour.value);
        ctx.restore();
        if (authorT) {
          // Small divider + author
          ctx.fillStyle = textColour.value;
          ctx.globalAlpha = 0.75;
          rr(ctx, w / 2 - 55, y + authorSize * 0.55, 110, 5, 99); ctx.fill();
          ctx.globalAlpha = 1;
          textBlock(ctx, authorT, w / 2, y + authorSize * 1.05, maxW, authorSize,
            '400', SANS, 1.3, 'center', textColour.value);
        }
      } else {
        ctx.save(); ctx.globalAlpha = 0.6;
        textBlock(ctx, 'Your quote here', w / 2, h / 2 - 40, maxW,
          Math.round(Math.min(w, h) * 0.06), 'italic 600', SERIF, 1.3, 'center', textColour.value);
        ctx.restore();
      }

      status.textContent = (quoteT || usePhoto)
        ? 'Preview ready — ' + w + ' × ' + h + ' px. Download, then set it as your wallpaper.'
        : 'Please write a quote (or choose the photo style with a photo) — the preview shows a placeholder until you do.';
    }

    on([size, style, pattern, c1, c2, angle, quote, author, font, textColour, position], draw);

    H.btn('Download Wallpaper PNG', function () {
      if (!quote.value.trim() && !(style.value === 'photo' && img)) {
        H.out('Please write a quote first — or pick "My photo" style and choose a photo.');
        quote.focus();
        return;
      }
      if (style.value === 'photo' && !img && !quote.value.trim()) {
        H.out('Please choose a photo for the photo style, or write a quote.');
        return;
      }
      draw();
      H.canvasDL(cv, 'wallpaper-' + cv.width + 'x' + cv.height + '.png');
    });
    H.preview(cv);
    note(H, PHOTO_NOTE);
    draw();
  };

  /* ---------------- 9. Gradient Generator ---------------- */

  TOOLS3['gradient-generator'] = function (H) {
    var PRESETS = [
      ['Sunset', '#ff7e5f', '#feb47b', ''],
      ['Ocean', '#1d4ed8', '#06b6d4', ''],
      ['Royal', '#0b1f3a', '#7c3aed', '#db2777'],
      ['Forest', '#14532d', '#84cc16', ''],
      ['Peach', '#ffecd2', '#fcb69f', ''],
      ['Midnight', '#020617', '#1e3a8a', ''],
      ['Candy', '#ec4899', '#8b5cf6', '#06b6d4'],
      ['Gold', '#78350f', '#f59e0b', '#fde68a'],
      ['Rose', '#881337', '#f43f5e', ''],
      ['Mint', '#065f46', '#34d399', '#a7f3d0'],
      ['Navy Orange', '#0b1f3a', '#f97316', ''],
      ['Lavender', '#c4b5fd', '#fbcfe8', '']
    ];

    var type = H.field('Gradient type', H.sel(
      [['linear', 'Linear (straight)'], ['radial', 'Radial (from center)']], 'linear'));
    var c1 = H.field('Colour 1', H.inp('color', '#0b1f3a'));
    var c2 = H.field('Colour 2', H.inp('color', '#f97316'));
    var useThird = checkField(H, 'Add a third colour', false);
    var c3 = H.field('Colour 3', H.inp('color', '#db2777'));
    c3.disabled = true;
    var angleRange = H.field('Angle (linear only)', H.inp('range', 135));
    angleRange.min = 0; angleRange.max = 360; angleRange.step = 1;
    var angleNum = H.field('Angle in degrees (0–360)', H.inp('number', 135));

    // Preset swatches
    var presetLabel = document.createElement('p');
    presetLabel.textContent = 'Ready-made gradients — click one to use it:';
    presetLabel.style.cssText = 'margin:16px 0 8px;font-weight:700;color:#0b1f3a';
    H.app.appendChild(presetLabel);
    var swatchRow = document.createElement('div');
    swatchRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin:0 0 6px';
    H.app.appendChild(swatchRow);
    PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.title = p[0];
      b.setAttribute('aria-label', 'Use ' + p[0] + ' gradient');
      b.style.cssText = 'width:64px;height:44px;border-radius:10px;border:1px solid #d7e0ee;' +
        'cursor:pointer;padding:0;background:linear-gradient(135deg,' + p[1] + ',' + p[2] +
        (p[3] ? ',' + p[3] : '') + ')';
      b.onclick = function () {
        c1.value = p[1]; c2.value = p[2];
        if (p[3]) { useThird.checked = true; c3.value = p[3]; }
        else useThird.checked = false;
        c3.disabled = !useThird.checked;
        draw();
      };
      swatchRow.appendChild(b);
    });

    var codeBox = document.createElement('pre');
    codeBox.style.cssText = 'margin:16px 0 0;padding:14px 16px;background:#0b1f3a;color:#e2e8f0;' +
      'border-radius:12px;overflow-x:auto;line-height:1.6;font-size:14px;white-space:pre-wrap;word-break:break-all';
    var cv = mkCanvas(1200, 800);
    var status = statusLine(H);
    var cssText = '';

    function colours() {
      return useThird.checked ? [c1.value, c2.value, c3.value] : [c1.value, c2.value];
    }

    function buildCSS() {
      var cols = colours();
      var stops = cols.length === 3
        ? cols[0] + ' 0%, ' + cols[1] + ' 50%, ' + cols[2] + ' 100%'
        : cols[0] + ' 0%, ' + cols[1] + ' 100%';
      if (type.value === 'radial') {
        return 'background: radial-gradient(circle, ' + stops + ');';
      }
      return 'background: linear-gradient(' + Math.round(H.num(angleNum, 135)) + 'deg, ' + stops + ');';
    }

    function paint(ctx, w, h) {
      var cols = colours();
      if (type.value === 'radial') {
        var g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2,
          Math.max(w, h) * 0.72);
        g.addColorStop(0, cols[0]);
        if (cols.length === 3) { g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]); }
        else g.addColorStop(1, cols[1]);
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = grad(ctx, w, h, cols[0], cols[1], H.num(angleNum, 135), cols[2] || null);
      }
      ctx.fillRect(0, 0, w, h);
    }

    function draw() {
      cv.width = 1200; cv.height = 800;
      paint(cv.getContext('2d'), 1200, 800);
      cssText = buildCSS();
      codeBox.textContent = cssText + '\n/* Colours: ' + colours().join(', ') + ' */';
      status.textContent = 'Gradient ready — copy the CSS for your website, ' +
        'or download it as a 1920 × 1080 PNG background.';
    }

    function hslToHex(h, s, l) {
      s /= 100; l /= 100;
      var k = function (n) { return (n + h / 30) % 12; };
      var a = s * Math.min(l, 1 - l);
      var f = function (n) {
        var v = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        return Math.round(255 * v).toString(16).padStart(2, '0');
      };
      return '#' + f(0) + f(8) + f(4);
    }

    angleRange.addEventListener('input', function () {
      angleNum.value = angleRange.value; draw();
    });
    angleNum.addEventListener('input', function () {
      var v = Math.max(0, Math.min(360, H.num(angleNum, 135)));
      angleRange.value = v; draw();
    });
    useThird.addEventListener('change', function () {
      c3.disabled = !useThird.checked; draw();
    });
    on([type, c1, c2, c3], draw);

    H.btn('Random Gradient', function () {
      var h1 = Math.floor(Math.random() * 360);
      c1.value = hslToHex(h1, 72, 42);
      c2.value = hslToHex((h1 + 50 + Math.floor(Math.random() * 90)) % 360, 80, 58);
      if (useThird.checked) {
        c3.value = hslToHex((h1 + 160 + Math.floor(Math.random() * 80)) % 360, 75, 55);
      }
      angleNum.value = Math.floor(Math.random() * 360);
      angleRange.value = angleNum.value;
      draw();
    }, true);
    H.btn('Copy CSS Code', function (b) { copyText(H, cssText, b); });
    H.btn('Download PNG (1920 × 1080)', function () {
      var big = mkCanvas(1920, 1080);
      paint(big.getContext('2d'), 1920, 1080);
      H.canvasDL(big, 'gradient-1920x1080.png');
    }, true);
    H.preview(cv);
    H.app.appendChild(codeBox);
    note(H, 'Use the CSS in any website or blog design, or download the PNG as a ' +
      'desktop / presentation background. Angle guide: 0° points up, 90° points right, ' +
      '135° is the classic diagonal.');
    draw();
  };

  /* ---------------- 10. Font Preview Tool ---------------- */

  TOOLS3['font-preview-tool'] = function (H) {
    var FONTS = [
      ['Arial', 'Arial, Helvetica, sans-serif'],
      ['Helvetica', 'Helvetica, Arial, sans-serif'],
      ['Verdana', 'Verdana, Geneva, sans-serif'],
      ['Tahoma', 'Tahoma, Geneva, sans-serif'],
      ['Trebuchet MS', "'Trebuchet MS', Helvetica, sans-serif"],
      ['Segoe UI', "'Segoe UI', Tahoma, sans-serif"],
      ['Georgia', "Georgia, 'Times New Roman', serif"],
      ['Times New Roman', "'Times New Roman', Times, serif"],
      ['Garamond', "Garamond, 'Times New Roman', serif"],
      ['Palatino', "'Palatino Linotype', 'Book Antiqua', Palatino, serif"],
      ['Bookman', "'Bookman Old Style', Georgia, serif"],
      ['Century Gothic', "'Century Gothic', Futura, sans-serif"],
      ['Courier New', "'Courier New', Courier, monospace"],
      ['Lucida Console', "'Lucida Console', Monaco, monospace"],
      ['Consolas', "Consolas, 'Courier New', monospace"],
      ['Impact', "Impact, 'Arial Black', sans-serif"],
      ['Arial Black', "'Arial Black', Arial, sans-serif"],
      ['Comic Sans MS', "'Comic Sans MS', 'Comic Sans', cursive"],
      ['Brush Script MT', "'Brush Script MT', 'Segoe Script', cursive"],
      ['Segoe Script', "'Segoe Script', 'Brush Script MT', cursive"],
      ['Lucida Handwriting', "'Lucida Handwriting', cursive"],
      ['Copperplate', "Copperplate, 'Copperplate Gothic Light', serif"],
      ['Didot / Bodoni', "Didot, 'Bodoni MT', 'Playfair Display', serif"],
      ['Futura', "Futura, 'Century Gothic', sans-serif"],
      ['Gill Sans', "'Gill Sans', 'Gill Sans MT', Calibri, sans-serif"],
      ['Calibri', "Calibri, 'Segoe UI', sans-serif"],
      ['Cambria', "Cambria, Georgia, serif"],
      ['Rockwell', "Rockwell, 'Courier New', serif"]
    ];

    var text = H.field('Your text', H.inp('text',
      'The quick brown fox jumps over the lazy dog',
      'Type a name, heading or sentence to preview'));
    var filter = H.field('Filter fonts by name (optional)', H.inp('text', '',
      'e.g. georgia, script, mono…'));
    var sizeRange = H.field('Preview size', H.inp('range', 34));
    sizeRange.min = 16; sizeRange.max = 90; sizeRange.step = 1;
    var colour = H.field('Text colour', H.inp('color', '#0b1f3a'));
    var bgColour = H.field('Card background colour', H.inp('color', '#ffffff'));
    var weight = H.field('Weight', H.sel(
      [['400', 'Normal'], ['700', 'Bold']], '400'));
    var italic = checkField(H, 'Italic', false);

    var status = statusLine(H);
    var grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));' +
      'gap:12px;margin:14px 0 4px';
    H.app.appendChild(grid);

    var selected = 6; // Georgia
    var cards = FONTS.map(function (f, idx) {
      var card = document.createElement('div');
      card.style.cssText = 'border:2px solid #d7e0ee;border-radius:12px;padding:14px 16px;' +
        'cursor:pointer;overflow:hidden;background:#ffffff';
      card.title = 'Click to select ' + f[0];
      var label = document.createElement('div');
      label.textContent = f[0];
      label.style.cssText = 'font-size:12px;font-weight:700;letter-spacing:1.5px;' +
        'text-transform:uppercase;color:#8494ad;margin-bottom:8px;font-family:' + SANS;
      var sample = document.createElement('div');
      sample.style.cssText = 'line-height:1.3;word-break:break-word';
      card.appendChild(label);
      card.appendChild(sample);
      card.onclick = function () { selected = idx; render(); };
      grid.appendChild(card);
      return { card: card, label: label, sample: sample, font: f };
    });

    function render() {
      var t = text.value.trim();
      var size = H.num(sizeRange, 34);
      var q = filter.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c, idx) {
        var match = !q || c.font[0].toLowerCase().indexOf(q) > -1 ||
          c.font[1].toLowerCase().indexOf(q) > -1;
        c.card.style.display = match ? '' : 'none';
        if (match) shown++;
        c.card.style.background = bgColour.value;
        c.card.style.borderColor = idx === selected ? '#f97316' : '#d7e0ee';
        c.card.style.boxShadow = idx === selected ? '0 0 0 2px rgba(249,115,22,0.35)' : 'none';
        c.sample.textContent = t || 'Your text here';
        c.sample.style.fontFamily = c.font[1];
        c.sample.style.fontSize = size + 'px';
        c.sample.style.color = colour.value;
        c.sample.style.fontWeight = weight.value;
        c.sample.style.fontStyle = italic.checked ? 'italic' : 'normal';
        c.sample.style.opacity = t ? '1' : '0.45';
      });
      status.textContent = !t
        ? 'Please type some text above — previews show a placeholder until you do.'
        : 'Selected font: ' + FONTS[selected][0] + ' (' + shown + ' of ' + FONTS.length +
          ' fonts shown). Click any card to select it, then download it as a PNG.';
    }

    on([text, filter, sizeRange, colour, bgColour, weight, italic], render);

    H.btn('Download Selected Font PNG', function () {
      var t = text.value.trim();
      if (!t) {
        H.out('Please type some text first, then download it in the selected font.');
        text.focus();
        return;
      }
      var f = FONTS[selected];
      var size = Math.round(H.num(sizeRange, 34) * 2.4); // high-res render
      var W = 1600, pad = 90;
      var probe = mkCanvas(10, 10).getContext('2d');
      var wgt = (italic.checked ? 'italic ' : '') + weight.value;
      probe.font = wgt + ' ' + size + 'px ' + f[1];
      var lines = wrap(probe, t, W - pad * 2);
      var lineH = size * 1.32;
      var cv = mkCanvas(W, Math.ceil(lines.length * lineH + pad * 2));
      var ctx = cv.getContext('2d');
      ctx.fillStyle = bgColour.value;
      ctx.fillRect(0, 0, cv.width, cv.height);
      textBlock(ctx, t, W / 2, pad, W - pad * 2, size, wgt, f[1], 1.32, 'center', colour.value);
      H.canvasDL(cv, 'font-' + f[0].toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png');
    });
    H.btn('Copy CSS font-family', function (b) {
      copyText(H, 'font-family: ' + FONTS[selected][1] + ';', b);
    }, true);
    note(H, 'These are fonts already installed on most phones and computers, so the ' +
      'preview is exactly what your visitors will see. A font missing on your device ' +
      'falls back to a similar one — the CSS stack handles that automatically.');
    render();
  };

})();
