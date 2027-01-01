// Shahid Digital Tools — Batch 6: website / form tools (10 tools).
// All code is generated in the browser; nothing is uploaded.
// Generated forms/pages are ready-to-use code — a static website still needs a
// backend or a form service (e.g. FormSubmit) to receive form submissions.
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
function div(H, css) {
  var d = document.createElement('div');
  if (css) d.style.cssText = css;
  H.app.appendChild(d);
  return d;
}
function v(input) { return (input && input.value ? input.value : '').trim(); }
function today() { return new Date().toISOString().slice(0, 10); }
function slugify(s, fallback) {
  var out = (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return out || fallback || 'field';
}
function check(H, label, checked) {
  var i = H.field(label, H.inp('checkbox'));
  i.checked = !!checked; i.style.width = 'auto';
  return i;
}
function colorIn(H, label, val) {
  var i = H.field(label, H.inp('color', val));
  i.style.cssText = 'width:90px;height:42px;padding:2px;cursor:pointer';
  return i;
}
// Copy + Download buttons bound to a result holder {text:''}.
// Download re-runs generate() first so the file always matches the inputs.
function copyDownload(H, holder, filename, type, generate) {
  H.copyBtn(function () { return holder.text; });
  H.btn('Download ' + filename, function () {
    if (generate && generate() === false) return;
    if (!holder.text) { H.out('Nothing to download yet. Fill in the fields above and click Generate first.'); return; }
    H.dlText(filename, holder.text, type || 'text/plain;charset=utf-8');
  }, true);
}
// Live character counter under a field (SEO length guidance).
function counter(H, input, ideal) {
  var s = document.createElement('span');
  s.style.cssText = 'display:block;margin-top:4px;font-size:13px;color:#5b6b82';
  if (input.parentNode) input.parentNode.appendChild(s);
  function upd() {
    var n = input.value.length;
    s.textContent = n + ' characters' + (ideal ? ' (aim for about ' + ideal + ')' : '');
    s.style.color = ideal && n > ideal ? '#b3261e' : '#5b6b82';
  }
  input.addEventListener('input', upd); upd();
  return s;
}
// Small remove button for dynamic rows.
function removeBtn(row) {
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = 'Remove';
  b.className = 'act ghost';
  b.style.cssText = 'margin:0;padding:8px 12px;flex:0 0 auto';
  b.onclick = function () { row.remove(); };
  return b;
}
function rowInput(H, type, val, ph, flex) {
  var i = H.inp(type, val, ph);
  i.style.cssText = 'flex:' + (flex || '1 1 140px') + ';min-width:0;margin:0';
  return i;
}
function rowLabel(text) {
  var s = document.createElement('span');
  s.textContent = text;
  s.style.cssText = 'font-weight:700;color:#0b1f3a;flex:0 0 auto';
  return s;
}
// Preview iframe (sandboxed) shown above the result box.
function previewFrame(H, height) {
  var wrap = div(H, 'display:none;margin:16px 0 0');
  var cap = document.createElement('p');
  cap.textContent = 'Live preview:';
  cap.style.cssText = 'margin:0 0 6px;font-weight:700;color:#0b1f3a';
  var f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts');
  f.title = 'Preview';
  f.style.cssText = 'width:100%;height:' + (height || 420) + 'px;border:1px solid #d7e0ee;border-radius:12px;background:#fff';
  wrap.appendChild(cap); wrap.appendChild(f);
  return {
    show: function (html) { f.srcdoc = html; wrap.style.display = 'block'; },
    hide: function () { f.srcdoc = ''; wrap.style.display = 'none'; }
  };
}
function isHttpUrl(s) { return /^https?:\/\/[^\s]+$/i.test(s || ''); }

/* ================================================================
   1. HTML Form Generator
   ================================================================ */
TOOLS3['html-form-generator'] = function (H) {
  var title = H.field('Form title', H.inp('text', 'Contact Us', 'e.g. Contact Us'));
  var action = H.field('Form action URL (where submissions are sent)',
    H.inp('url', '', 'https://formsubmit.co/your@email.com'));
  var method = H.field('Method', H.sel([['POST', 'POST (recommended)'], ['GET', 'GET']], 'POST'));
  var submitText = H.field('Submit button text', H.inp('text', 'Send Message'));
  var accent = colorIn(H, 'Button / accent colour', '#f97316');

  var head = div(H, 'margin:18px 0 6px;font-weight:700;color:#0b1f3a');
  head.textContent = 'Form fields (label, type, placeholder or options, required):';
  var rowsBox = div(H, '');
  var TYPES = [['text', 'Text'], ['email', 'Email'], ['tel', 'Phone'], ['number', 'Number'],
    ['date', 'Date'], ['password', 'Password'], ['url', 'Website URL'], ['textarea', 'Long text (textarea)'],
    ['select', 'Dropdown (select)'], ['radio', 'Radio choices'], ['checkbox', 'Checkbox'], ['file', 'File upload']];

  function addRow(label, type, ph, req) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0';
    var l = rowInput(H, 'text', label || '', 'Field label, e.g. Full Name', '2 1 150px');
    var t = H.sel(TYPES, type || 'text');
    t.style.cssText = 'flex:1 1 130px;min-width:0;margin:0';
    var p = rowInput(H, 'text', ph || '', 'Placeholder — or options, comma separated', '2 1 170px');
    var reqWrap = document.createElement('label');
    reqWrap.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:14px;flex:0 0 auto';
    var r = H.inp('checkbox'); r.checked = !!req; r.style.width = 'auto'; r.style.margin = '0';
    reqWrap.appendChild(r); reqWrap.appendChild(document.createTextNode('Required'));
    row.appendChild(l); row.appendChild(t); row.appendChild(p); row.appendChild(reqWrap);
    row.appendChild(removeBtn(row));
    row._label = l; row._type = t; row._ph = p; row._req = r;
    rowsBox.appendChild(row);
    return row;
  }
  addRow('Full Name', 'text', 'Your full name', true);
  addRow('Email Address', 'email', 'you@example.com', true);
  addRow('Message', 'textarea', 'Write your message…', true);
  H.btn('+ Add Field', function () { addRow('', 'text', '', false); }, true);

  var preview = previewFrame(H, 460);
  var holder = { text: '' };

  function generate() {
    var rows = Array.prototype.slice.call(rowsBox.children)
      .filter(function (row) { return v(row._label); });
    if (!rows.length) {
      holder.text = ''; preview.hide();
      H.out('Please add at least one field with a label, then click Generate Form Code.');
      return false;
    }
    var used = {}, fieldsHtml = [];
    rows.forEach(function (row, idx) {
      var label = v(row._label), type = row._type.value, ph = v(row._ph), req = row._req.checked;
      var name = slugify(label, 'field_' + (idx + 1));
      if (used[name]) name = name + '_' + (idx + 1);
      used[name] = true;
      var id = 'f_' + name;
      var reqAttr = req ? ' required' : '';
      var star = req ? ' <span class="req">*</span>' : '';
      if (type === 'textarea') {
        fieldsHtml.push('    <label for="' + id + '">' + H.esc(label) + star + '</label>\n' +
          '    <textarea id="' + id + '" name="' + name + '" rows="5"' +
          (ph ? ' placeholder="' + H.esc(ph) + '"' : '') + reqAttr + '></textarea>');
      } else if (type === 'select') {
        var opts = ph ? ph.split(',').map(function (o) { return o.trim(); }).filter(Boolean) : ['Option 1', 'Option 2'];
        var optHtml = opts.map(function (o) {
          return '      <option value="' + H.esc(o) + '">' + H.esc(o) + '</option>';
        }).join('\n');
        fieldsHtml.push('    <label for="' + id + '">' + H.esc(label) + star + '</label>\n' +
          '    <select id="' + id + '" name="' + name + '"' + reqAttr + '>\n' +
          '      <option value="">— Select —</option>\n' + optHtml + '\n    </select>');
      } else if (type === 'radio') {
        var ropts = ph ? ph.split(',').map(function (o) { return o.trim(); }).filter(Boolean) : ['Yes', 'No'];
        var radioHtml = ropts.map(function (o, i) {
          return '      <label class="choice"><input type="radio" name="' + name + '" value="' +
            H.esc(o) + '"' + (req && i === 0 ? ' required' : '') + '> ' + H.esc(o) + '</label>';
        }).join('\n');
        fieldsHtml.push('    <fieldset>\n      <legend>' + H.esc(label) + star + '</legend>\n' +
          radioHtml + '\n    </fieldset>');
      } else if (type === 'checkbox') {
        fieldsHtml.push('    <label class="choice"><input type="checkbox" id="' + id + '" name="' +
          name + '" value="yes"' + reqAttr + '> ' + H.esc(label) + star + '</label>');
      } else {
        fieldsHtml.push('    <label for="' + id + '">' + H.esc(label) + star + '</label>\n' +
          '    <input type="' + type + '" id="' + id + '" name="' + name + '"' +
          (ph && type !== 'file' && type !== 'date' ? ' placeholder="' + H.esc(ph) + '"' : '') + reqAttr + '>');
      }
    });

    var act = v(action) || 'https://formsubmit.co/your@email.com';
    var hasFile = rows.some(function (row) { return row._type.value === 'file'; });
    var code =
'<!-- ' + H.esc(v(title) || 'Form') + ' — paste this code into your web page -->\n' +
'<style>\n' +
'  .sdt-form{max-width:560px;margin:24px auto;padding:28px;background:#fff;border:1px solid #e2e8f0;\n' +
'    border-radius:14px;font-family:Arial,Helvetica,sans-serif;color:#0b1f3a;box-sizing:border-box}\n' +
'  .sdt-form h2{margin:0 0 18px;font-size:24px}\n' +
'  .sdt-form label{display:block;font-weight:700;margin:14px 0 6px;font-size:14px}\n' +
'  .sdt-form .req{color:#b3261e}\n' +
'  .sdt-form input[type=text],.sdt-form input[type=email],.sdt-form input[type=tel],\n' +
'  .sdt-form input[type=number],.sdt-form input[type=date],.sdt-form input[type=password],\n' +
'  .sdt-form input[type=url],.sdt-form input[type=file],.sdt-form select,.sdt-form textarea{\n' +
'    width:100%;padding:11px 12px;border:1px solid #cbd5e1;border-radius:9px;font-size:15px;\n' +
'    box-sizing:border-box;font-family:inherit;background:#fff}\n' +
'  .sdt-form input:focus,.sdt-form select:focus,.sdt-form textarea:focus{\n' +
'    outline:2px solid ' + accent.value + ';border-color:' + accent.value + '}\n' +
'  .sdt-form fieldset{border:1px solid #e2e8f0;border-radius:9px;margin:14px 0 0;padding:10px 14px}\n' +
'  .sdt-form legend{font-weight:700;font-size:14px;padding:0 6px}\n' +
'  .sdt-form .choice{display:flex;align-items:center;gap:8px;font-weight:400;margin:8px 0}\n' +
'  .sdt-form button{margin-top:20px;width:100%;padding:13px;border:0;border-radius:9px;cursor:pointer;\n' +
'    background:' + accent.value + ';color:#fff;font-size:16px;font-weight:700}\n' +
'  .sdt-form button:hover{filter:brightness(.92)}\n' +
'</style>\n' +
'<form class="sdt-form" action="' + H.esc(act) + '" method="' + method.value + '"' +
  (hasFile ? ' enctype="multipart/form-data"' : '') + '>\n' +
'  <h2>' + H.esc(v(title) || 'Contact Us') + '</h2>\n' +
fieldsHtml.join('\n') + '\n' +
'  <button type="submit">' + H.esc(v(submitText) || 'Submit') + '</button>\n' +
'</form>\n';

    holder.text = code;
    preview.show('<!DOCTYPE html><html><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
      '<body style="margin:0;background:#f4f7fb">' + code + '</body></html>');
    var warn = v(action) ? '' :
      '\n\nNote: no action URL was entered, so the placeholder https://formsubmit.co/your@email.com is used — replace it with your own.';
    H.out(code + warn);
    return true;
  }
  H.btn('Generate Form Code', generate);
  copyDownload(H, holder, 'form.html', 'text/html;charset=utf-8', generate);
  note(H, 'Important: this code is ready to paste into any web page, but a static website cannot ' +
    'receive submissions by itself — the form needs a backend or a form service such as FormSubmit ' +
    '(free, sends submissions to your email), Formspree or your own server script. Put that service\'s ' +
    'URL in the "Form action URL" box above. For dropdown and radio fields, type the choices in the ' +
    'placeholder box separated by commas, e.g. "Basic, Standard, Premium".');
};

/* ================================================================
   2. Meta Tag Generator
   ================================================================ */
TOOLS3['meta-tag-generator'] = function (H) {
  var title = H.field('Page title', H.inp('text', '', 'e.g. Free Online Tools — Shahid Digital Tools'));
  counter(H, title, 60);
  var desc = H.field('Meta description', H.area('', 'A short summary of the page shown in Google search results…'));
  desc.rows = 3; counter(H, desc, 160);
  var keywords = H.field('Keywords (comma separated, optional)', H.inp('text', '', 'free tools, pdf tools, image tools'));
  var author = H.field('Author (optional)', H.inp('text', '', 'Your name or company'));
  var canonical = H.field('Canonical URL (optional)', H.inp('url', '', 'https://example.com/this-page'));
  var robots = H.field('Robots (search engine indexing)', H.sel([
    ['index, follow', 'index, follow — allow indexing (normal page)'],
    ['noindex, follow', 'noindex, follow — hide page, follow links'],
    ['index, nofollow', 'index, nofollow — index page, ignore links'],
    ['noindex, nofollow', 'noindex, nofollow — hide page completely']
  ], 'index, follow'));
  var viewport = check(H, 'Include responsive viewport tag (recommended)', true);
  var charset = check(H, 'Include charset UTF-8 tag (recommended)', true);
  var holder = { text: '' };

  function generate() {
    if (!v(title) && !v(desc)) {
      holder.text = '';
      H.out('Please enter at least a page title or a meta description, then click Generate Meta Tags.');
      return false;
    }
    var lines = [];
    if (charset.checked) lines.push('<meta charset="UTF-8">');
    if (viewport.checked) lines.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">');
    if (v(title)) lines.push('<title>' + H.esc(v(title)) + '</title>');
    if (v(desc)) lines.push('<meta name="description" content="' + H.esc(v(desc)) + '">');
    if (v(keywords)) lines.push('<meta name="keywords" content="' + H.esc(v(keywords)) + '">');
    if (v(author)) lines.push('<meta name="author" content="' + H.esc(v(author)) + '">');
    lines.push('<meta name="robots" content="' + robots.value + '">');
    if (v(canonical)) lines.push('<link rel="canonical" href="' + H.esc(v(canonical)) + '">');
    holder.text = lines.join('\n') + '\n';

    var notes = [];
    if (v(title).length > 60) notes.push('Title is ' + v(title).length + ' characters — Google usually shows about 50–60, so it may be cut off.');
    if (!v(title)) notes.push('No title entered — every page should have a unique title.');
    if (v(desc).length > 160) notes.push('Description is ' + v(desc).length + ' characters — Google usually shows about 150–160, so it may be cut off.');
    if (!v(desc)) notes.push('No description entered — Google will pick its own text from the page.');
    if (v(canonical) && !isHttpUrl(v(canonical))) notes.push('Canonical URL should be a full address starting with https://');
    H.out(holder.text + (notes.length ? '\nNotes:\n• ' + notes.join('\n• ') : '\nLooks good — paste these tags inside the <head> of your page.'));
    return true;
  }
  H.btn('Generate Meta Tags', generate);
  copyDownload(H, holder, 'meta-tags.html', 'text/html;charset=utf-8', generate);
  note(H, 'Paste the generated tags inside the <head>…</head> section of your HTML page, near the top. ' +
    'Each page should have its own unique title and description. Keywords are largely ignored by Google ' +
    'today, but some other search engines still read them.');
};

/* ================================================================
   3. Open Graph Generator
   ================================================================ */
TOOLS3['open-graph-generator'] = function (H) {
  var title = H.field('Title (shown when the link is shared)', H.inp('text', '', 'e.g. 192 Free Online Tools'));
  counter(H, title, 60);
  var desc = H.field('Description', H.area('', 'A short, inviting summary for Facebook / WhatsApp / X previews…'));
  desc.rows = 3; counter(H, desc, 160);
  var url = H.field('Page URL', H.inp('url', '', 'https://example.com/this-page'));
  var image = H.field('Preview image URL (1200 × 630 px recommended)', H.inp('url', '', 'https://example.com/preview.jpg'));
  var siteName = H.field('Website name (optional)', H.inp('text', '', 'e.g. Shahid Digital Tools'));
  var type = H.field('Content type', H.sel([
    ['website', 'website'], ['article', 'article'], ['product', 'product'],
    ['video.other', 'video'], ['profile', 'profile']
  ], 'website'));
  var card = H.field('X (Twitter) card type', H.sel([
    ['summary_large_image', 'summary_large_image — big preview image'],
    ['summary', 'summary — small thumbnail']
  ], 'summary_large_image'));
  var twitterSite = H.field('X (Twitter) username (optional)', H.inp('text', '', '@yourusername'));
  var holder = { text: '' };

  function generate() {
    if (!v(title) && !v(url)) {
      holder.text = '';
      H.out('Please enter at least a title or the page URL, then click Generate Open Graph Tags.');
      return false;
    }
    var lines = ['<!-- Open Graph (Facebook, WhatsApp, LinkedIn) -->'];
    lines.push('<meta property="og:type" content="' + type.value + '">');
    if (v(title)) lines.push('<meta property="og:title" content="' + H.esc(v(title)) + '">');
    if (v(desc)) lines.push('<meta property="og:description" content="' + H.esc(v(desc)) + '">');
    if (v(url)) lines.push('<meta property="og:url" content="' + H.esc(v(url)) + '">');
    if (v(image)) lines.push('<meta property="og:image" content="' + H.esc(v(image)) + '">');
    if (v(siteName)) lines.push('<meta property="og:site_name" content="' + H.esc(v(siteName)) + '">');
    lines.push('', '<!-- X (Twitter) Card -->');
    lines.push('<meta name="twitter:card" content="' + card.value + '">');
    if (v(title)) lines.push('<meta name="twitter:title" content="' + H.esc(v(title)) + '">');
    if (v(desc)) lines.push('<meta name="twitter:description" content="' + H.esc(v(desc)) + '">');
    if (v(image)) lines.push('<meta name="twitter:image" content="' + H.esc(v(image)) + '">');
    if (v(twitterSite)) {
      var handle = v(twitterSite).charAt(0) === '@' ? v(twitterSite) : '@' + v(twitterSite);
      lines.push('<meta name="twitter:site" content="' + H.esc(handle) + '">');
    }
    holder.text = lines.join('\n') + '\n';

    var notes = [];
    if (!v(image)) notes.push('No preview image — shared links will show no picture. Add a 1200 × 630 px image URL for a much better preview.');
    if (v(image) && !isHttpUrl(v(image))) notes.push('Image URL must be a full public address starting with https:// — relative paths do not work for sharing previews.');
    if (v(url) && !isHttpUrl(v(url))) notes.push('Page URL should be a full address starting with https://');
    if (!v(desc)) notes.push('No description — add one so the shared preview explains the page.');
    H.out(holder.text + (notes.length ? '\nNotes:\n• ' + notes.join('\n• ') : '\nLooks good — paste these tags inside the <head> of your page.'));
    return true;
  }
  H.btn('Generate Open Graph Tags', generate);
  copyDownload(H, holder, 'open-graph-tags.html', 'text/html;charset=utf-8', generate);
  note(H, 'These tags control how your link looks when shared on Facebook, WhatsApp, LinkedIn and X. ' +
    'Paste them inside the <head>…</head> of the page. After changing tags, Facebook may keep the old ' +
    'preview for a while — use Facebook\'s Sharing Debugger to refresh it.');
};

/* ================================================================
   4. Robots.txt Generator
   ================================================================ */
TOOLS3['robots-txt-generator'] = function (H) {
  var agent = H.field('User-agent (which crawlers these rules apply to)',
    H.sel([['*', '* — all search engines'], ['Googlebot', 'Googlebot (Google)'],
      ['Bingbot', 'Bingbot (Bing)'], ['GPTBot', 'GPTBot (OpenAI)'],
      ['CCBot', 'CCBot (Common Crawl)']], '*'));
  var disallow = H.field('Disallow — paths to block, one per line', H.area('/admin/\n/private/', '/admin/'));
  disallow.rows = 4;
  var allow = H.field('Allow — exceptions inside blocked paths, one per line (optional)', H.area('', '/admin/public-page.html'));
  allow.rows = 3;
  var sitemap = H.field('Sitemap URL (optional, recommended)', H.inp('url', '', 'https://example.com/sitemap.xml'));
  var crawlDelay = H.field('Crawl-delay in seconds (optional, Google ignores this)', H.inp('number', '', 'e.g. 10'));
  var holder = { text: '' };

  function paths(text) {
    return text.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (p) {
      if (p === '/' || p.charAt(0) === '/' || p.charAt(0) === '*') return p;
      return '/' + p;
    });
  }
  function generate() {
    var dis = paths(disallow.value), all = paths(allow.value);
    if (!dis.length && !all.length && !v(sitemap)) {
      holder.text = '';
      H.out('Please enter at least one Disallow path, one Allow path, or a sitemap URL, then click Generate robots.txt.');
      return false;
    }
    var lines = ['User-agent: ' + agent.value];
    all.forEach(function (p) { lines.push('Allow: ' + p); });
    if (dis.length) dis.forEach(function (p) { lines.push('Disallow: ' + p); });
    else lines.push('Disallow:');
    var delay = parseFloat(crawlDelay.value);
    if (!isNaN(delay) && delay > 0) lines.push('Crawl-delay: ' + delay);
    if (v(sitemap)) lines.push('', 'Sitemap: ' + v(sitemap));
    holder.text = lines.join('\n') + '\n';

    var notes = [];
    if (dis.indexOf('/') > -1) notes.push('WARNING: "Disallow: /" blocks your whole website from search engines. Only use this on a site you truly want hidden.');
    if (!v(sitemap)) notes.push('No sitemap line — adding your sitemap URL helps search engines find all your pages.');
    if (v(sitemap) && !isHttpUrl(v(sitemap))) notes.push('Sitemap should be a full address starting with https://');
    H.out(holder.text + (notes.length ? '\nNotes:\n• ' + notes.join('\n• ') : ''));
    return true;
  }
  H.btn('Generate robots.txt', generate);
  copyDownload(H, holder, 'robots.txt', 'text/plain;charset=utf-8', generate);
  note(H, 'Upload the downloaded file to the root of your website so it opens at ' +
    'https://yourwebsite.com/robots.txt — that exact location is where search engines look for it. ' +
    'robots.txt is a request, not a lock: it does not password-protect anything, and blocked pages ' +
    'can still appear in search results without a description.');
};

/* ================================================================
   5. Sitemap Generator
   ================================================================ */
TOOLS3['sitemap-generator'] = function (H) {
  var base = H.field('Website base URL (optional — lets you paste paths like /about.html)',
    H.inp('url', '', 'https://example.com'));
  var urls = H.field('Page URLs — one per line', H.area('',
    'https://example.com/\nhttps://example.com/about.html\nhttps://example.com/contact.html'));
  urls.rows = 9;
  var freq = H.field('Change frequency (how often pages change)', H.sel([
    ['weekly', 'weekly'], ['daily', 'daily'], ['monthly', 'monthly'],
    ['yearly', 'yearly'], ['always', 'always'], ['hourly', 'hourly'], ['never', 'never']
  ], 'weekly'));
  var priority = H.field('Priority (0.0 – 1.0, homepage is usually 1.0)', H.sel([
    ['0.8', '0.8'], ['1.0', '1.0'], ['0.6', '0.6'], ['0.5', '0.5'], ['0.4', '0.4']
  ], '0.8'));
  var lastmod = H.field('Last modified date', H.inp('date', today()));
  var includeLastmod = check(H, 'Include last-modified date for every URL', true);
  var holder = { text: '' };

  function generate() {
    var raw = urls.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (!raw.length) {
      holder.text = '';
      H.out('Please paste at least one page URL (one per line), then click Generate Sitemap.');
      return false;
    }
    var baseUrl = v(base).replace(/\/+$/, '');
    var seen = {}, good = [], bad = [];
    raw.forEach(function (line) {
      var u = line;
      if (u.charAt(0) === '/' && baseUrl) u = baseUrl + u;
      else if (!isHttpUrl(u) && baseUrl) u = baseUrl + '/' + u.replace(/^\/+/, '');
      if (!isHttpUrl(u) || /\s/.test(u)) { bad.push(line); return; }
      if (seen[u]) return;
      seen[u] = true; good.push(u);
    });
    if (!good.length) {
      holder.text = '';
      H.out('No valid URLs found. Each line must be a full address starting with https:// ' +
        '(or enter your website base URL above and paste paths like /about.html).\n\nNot valid:\n• ' + bad.join('\n• '));
      return false;
    }
    var xmlEsc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var entries = good.map(function (u, i) {
      var p = i === 0 && priority.value !== '1.0' ? '1.0' : priority.value;
      var e = '  <url>\n    <loc>' + xmlEsc(u) + '</loc>\n';
      if (includeLastmod.checked && v(lastmod)) e += '    <lastmod>' + v(lastmod) + '</lastmod>\n';
      e += '    <changefreq>' + freq.value + '</changefreq>\n' +
           '    <priority>' + p + '</priority>\n  </url>';
      return e;
    });
    holder.text = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      entries.join('\n') + '\n</urlset>\n';

    var msg = holder.text + '\n' + good.length + ' URL(s) included' +
      (raw.length !== good.length + bad.length ? ', duplicates removed' : '') + '.';
    if (bad.length) msg += '\nSkipped as not valid:\n• ' + bad.join('\n• ');
    if (good.length > 50000) msg += '\nNote: one sitemap file may hold at most 50,000 URLs — split larger sites into several sitemaps.';
    H.out(msg);
    return true;
  }
  H.btn('Generate Sitemap', generate);
  copyDownload(H, holder, 'sitemap.xml', 'application/xml;charset=utf-8', generate);
  note(H, 'Upload the downloaded sitemap.xml to the root of your website ' +
    '(https://yourwebsite.com/sitemap.xml), then submit that address in Google Search Console ' +
    'under Sitemaps. The first URL in your list is treated as the homepage and given priority 1.0.');
};

/* ================================================================
   6. Schema Markup Generator (JSON-LD)
   ================================================================ */
TOOLS3['schema-markup-generator'] = function (H) {
  var type = H.field('Schema type', H.sel([
    ['faq', 'FAQ Page — questions & answers'],
    ['local', 'Local Business — shop / office'],
    ['product', 'Product — item for sale']
  ], 'faq'));

  /* --- FAQ section --- */
  var faqBox = div(H, '');
  var faqHead = document.createElement('p');
  faqHead.textContent = 'Questions and answers:';
  faqHead.style.cssText = 'margin:14px 0 4px;font-weight:700;color:#0b1f3a';
  faqBox.appendChild(faqHead);
  var faqRows = document.createElement('div');
  faqBox.appendChild(faqRows);
  function addFaq(q, a) {
    var row = document.createElement('div');
    row.style.cssText = 'border:1px solid #d7e0ee;border-radius:10px;padding:12px;margin:10px 0';
    var qi = H.inp('text', q || '', 'Question, e.g. Do you deliver to Lahore?');
    qi.style.margin = '0 0 8px';
    var ai = H.area(a || '', 'Answer in plain text…');
    ai.rows = 3; ai.style.margin = '0 0 8px';
    row.appendChild(qi); row.appendChild(ai); row.appendChild(removeBtn(row));
    row._q = qi; row._a = ai;
    faqRows.appendChild(row);
  }
  addFaq('', ''); addFaq('', '');
  var addFaqBtn = document.createElement('button');
  addFaqBtn.type = 'button'; addFaqBtn.className = 'act ghost';
  addFaqBtn.textContent = '+ Add Question';
  addFaqBtn.onclick = function () { addFaq('', ''); };
  faqBox.appendChild(addFaqBtn);

  /* --- LocalBusiness section --- */
  var localBox = div(H, 'display:none');
  function localField(label, ph, type2) {
    var w = document.createElement('div'); w.style.margin = '12px 0';
    var l = document.createElement('label'); l.textContent = label;
    l.style.cssText = 'display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a';
    var i = H.inp(type2 || 'text', '', ph || '');
    w.appendChild(l); w.appendChild(i); localBox.appendChild(w);
    return i;
  }
  var lbName = localField('Business name *', 'e.g. Shahid Digital Designs');
  var lbDesc = localField('Description', 'What your business does, in one or two lines');
  var lbUrl = localField('Website URL', 'https://example.com', 'url');
  var lbPhone = localField('Phone', '+92-300-0000000', 'tel');
  var lbEmail = localField('Email', 'you@example.com', 'email');
  var lbStreet = localField('Street address', 'Shop 12, Main Bazaar');
  var lbCity = localField('City', 'Faisalabad');
  var lbPostal = localField('Postal code', '38000');
  var lbCountry = localField('Country code', 'PK');
  var lbPrice = localField('Price range (optional)', 'Rs 500 – Rs 5,000');
  var lbHours = localField('Opening hours (optional)', 'Mo-Sa 09:00-21:00');

  /* --- Product section --- */
  var prodBox = div(H, 'display:none');
  function prodField(label, ph, type2) {
    var w = document.createElement('div'); w.style.margin = '12px 0';
    var l = document.createElement('label'); l.textContent = label;
    l.style.cssText = 'display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a';
    var i = H.inp(type2 || 'text', '', ph || '');
    w.appendChild(l); w.appendChild(i); prodBox.appendChild(w);
    return i;
  }
  var prName = prodField('Product name *', 'e.g. Excel Budget Template Pack');
  var prDesc = prodField('Description', 'Short product description');
  var prImage = prodField('Image URL', 'https://example.com/product.jpg', 'url');
  var prBrand = prodField('Brand (optional)', 'e.g. Shahid Digital Designs');
  var prSku = prodField('SKU (optional)', 'e.g. SDT-001');
  var prPrice = prodField('Price *', 'e.g. 9.99', 'number');
  var prCurrency = prodField('Currency code', 'USD / PKR / EUR');
  prCurrency.value = 'USD';
  var prAvailWrap = document.createElement('div'); prAvailWrap.style.margin = '12px 0';
  var prAvailLabel = document.createElement('label'); prAvailLabel.textContent = 'Availability';
  prAvailLabel.style.cssText = 'display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a';
  var prAvail = H.sel([['https://schema.org/InStock', 'In stock'],
    ['https://schema.org/OutOfStock', 'Out of stock'],
    ['https://schema.org/PreOrder', 'Pre-order']], 'https://schema.org/InStock');
  prAvailWrap.appendChild(prAvailLabel); prAvailWrap.appendChild(prAvail);
  prodBox.appendChild(prAvailWrap);
  var prRating = prodField('Average rating 1–5 (optional, only if real reviews exist)', 'e.g. 4.8', 'number');
  var prReviews = prodField('Number of reviews (optional)', 'e.g. 37', 'number');

  function syncSections() {
    faqBox.style.display = type.value === 'faq' ? 'block' : 'none';
    localBox.style.display = type.value === 'local' ? 'block' : 'none';
    prodBox.style.display = type.value === 'product' ? 'block' : 'none';
  }
  type.addEventListener('change', syncSections); syncSections();

  var holder = { text: '' };
  function finish(obj, notes) {
    holder.text = '<script type="application/ld+json">\n' +
      JSON.stringify(obj, null, 2) + '\n<\/script>\n';
    H.out(holder.text + (notes && notes.length ? '\nNotes:\n• ' + notes.join('\n• ') :
      '\nPaste this inside the <head> or near the end of the <body> of the matching page.'));
    return true;
  }
  function fail(msg) { holder.text = ''; H.out(msg); return false; }

  function generate() {
    if (type.value === 'faq') {
      var items = Array.prototype.slice.call(faqRows.children)
        .map(function (row) { return { q: v(row._q), a: v(row._a) }; })
        .filter(function (it) { return it.q && it.a; });
      if (!items.length) return fail('Please fill in at least one complete question AND answer, then click Generate Schema Markup.');
      return finish({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': items.map(function (it) {
          return { '@type': 'Question', 'name': it.q,
            'acceptedAnswer': { '@type': 'Answer', 'text': it.a } };
        })
      }, ['The questions and answers must also be visible on the page itself — Google may ignore hidden FAQ schema.']);
    }
    if (type.value === 'local') {
      if (!v(lbName)) return fail('Please enter your business name, then click Generate Schema Markup.');
      var obj = { '@context': 'https://schema.org', '@type': 'LocalBusiness', 'name': v(lbName) };
      if (v(lbDesc)) obj.description = v(lbDesc);
      if (v(lbUrl)) obj.url = v(lbUrl);
      if (v(lbPhone)) obj.telephone = v(lbPhone);
      if (v(lbEmail)) obj.email = v(lbEmail);
      if (v(lbPrice)) obj.priceRange = v(lbPrice);
      if (v(lbHours)) obj.openingHours = v(lbHours);
      var addr = { '@type': 'PostalAddress' };
      if (v(lbStreet)) addr.streetAddress = v(lbStreet);
      if (v(lbCity)) addr.addressLocality = v(lbCity);
      if (v(lbPostal)) addr.postalCode = v(lbPostal);
      if (v(lbCountry)) addr.addressCountry = v(lbCountry).toUpperCase();
      if (Object.keys(addr).length > 1) obj.address = addr;
      var notes = [];
      if (!obj.address) notes.push('No address added — a full address helps Google show your business in local results.');
      if (!v(lbPhone)) notes.push('No phone number added.');
      return finish(obj, notes);
    }
    // product
    if (!v(prName)) return fail('Please enter the product name, then click Generate Schema Markup.');
    var price = parseFloat(prPrice.value);
    if (isNaN(price) || price < 0) return fail('Please enter a valid product price (numbers only, e.g. 9.99), then click Generate Schema Markup.');
    var p = { '@context': 'https://schema.org', '@type': 'Product', 'name': v(prName) };
    if (v(prDesc)) p.description = v(prDesc);
    if (v(prImage)) p.image = v(prImage);
    if (v(prSku)) p.sku = v(prSku);
    if (v(prBrand)) p.brand = { '@type': 'Brand', 'name': v(prBrand) };
    p.offers = { '@type': 'Offer', 'price': price.toFixed(2),
      'priceCurrency': (v(prCurrency) || 'USD').toUpperCase(),
      'availability': prAvail.value };
    var rating = parseFloat(prRating.value), reviews = parseInt(prReviews.value, 10);
    var pnotes = [];
    if (!isNaN(rating) && rating >= 1 && rating <= 5 && !isNaN(reviews) && reviews > 0) {
      p.aggregateRating = { '@type': 'AggregateRating',
        'ratingValue': String(rating), 'reviewCount': String(reviews) };
    } else if (v(prRating) || v(prReviews)) {
      pnotes.push('Rating was left out — it needs both a rating between 1 and 5 and a review count above 0. Only add ratings from real customer reviews.');
    }
    if (!v(prImage)) pnotes.push('No product image URL — Google prefers product schema with an image.');
    return finish(p, pnotes);
  }
  H.btn('Generate Schema Markup', generate);
  copyDownload(H, holder, 'schema-markup.html', 'text/html;charset=utf-8', generate);
  note(H, 'Schema markup (JSON-LD) tells Google exactly what your page contains and can earn richer ' +
    'search results. Only mark up content that is genuinely on the page, and test the result with ' +
    'Google\'s Rich Results Test after publishing.');
};

/* ================================================================
   7. Privacy Policy Generator
   ================================================================ */
TOOLS3['privacy-policy-generator'] = function (H) {
  var site = H.field('Website / app name *', H.inp('text', '', 'e.g. Shahid Digital Tools'));
  var url = H.field('Website URL', H.inp('url', '', 'https://example.com'));
  var email = H.field('Contact email for privacy questions *', H.inp('email', '', 'you@example.com'));
  var date = H.field('Effective date', H.inp('date', today()));
  var country = H.field('Your country (optional)', H.inp('text', '', 'e.g. Pakistan'));
  var cContact = check(H, 'We collect names / email addresses (contact forms, sign-ups)', true);
  var cCookies = check(H, 'We use cookies or analytics (e.g. Google Analytics)', true);
  var cAds = check(H, 'We show ads (e.g. Google AdSense)', false);
  var cPayment = check(H, 'We take payments or sell products', false);
  var cAccounts = check(H, 'Visitors can create an account', false);
  var holder = { text: '' };

  function generate() {
    if (!v(site) || !v(email)) {
      holder.text = '';
      H.out('Please enter your website name and a contact email, then click Generate Privacy Policy.');
      return false;
    }
    var name = v(site), siteUrl = v(url) || 'our website', mail = v(email);
    var when = v(date) || today();
    var collect = [];
    if (cContact.checked) collect.push('• Contact information you give us, such as your name and email address, when you fill in a form, subscribe, or contact us.');
    if (cAccounts.checked) collect.push('• Account information, such as your username and the details you add to your profile.');
    if (cPayment.checked) collect.push('• Order information, such as the products you buy. Card payments are processed by our payment provider; we do not store your full card number.');
    collect.push('• Technical information your browser sends automatically, such as your IP address, browser type, device type and the pages you visit.');
    if (cCookies.checked) collect.push('• Usage information collected through cookies and similar technologies, as explained below.');

    var parts = [];
    parts.push('Privacy Policy for ' + name);
    parts.push('Effective date: ' + when);
    parts.push('This Privacy Policy explains how ' + name + ' ("we", "us", "our") collects, uses and ' +
      'protects your information when you use ' + siteUrl + ' (the "Service"). By using the Service, ' +
      'you agree to the practices described in this policy.');
    parts.push('1. Information We Collect\n\n' + collect.join('\n'));
    parts.push('2. How We Use Your Information\n\nWe use the information we collect to:\n' +
      '• Provide, operate and improve the Service;\n' +
      '• Respond to your messages and support requests;\n' +
      (cAccounts.checked ? '• Create and manage your account;\n' : '') +
      (cPayment.checked ? '• Process orders and deliver purchased products;\n' : '') +
      '• Understand how visitors use the Service so we can make it better;\n' +
      '• Protect the Service against misuse, fraud and security threats;\n' +
      '• Comply with our legal obligations.');
    if (cCookies.checked || cAds.checked) {
      var cookieText = '3. Cookies and Similar Technologies\n\n' +
        'We use cookies — small text files stored on your device — to remember your preferences and ' +
        'to understand how the Service is used.';
      if (cCookies.checked) cookieText += ' We may use analytics services such as Google Analytics, ' +
        'which collect information about your use of the Service through cookies.';
      if (cAds.checked) cookieText += ' We may show advertising through services such as Google AdSense. ' +
        'Third-party vendors, including Google, use cookies to serve ads based on your previous visits ' +
        'to this and other websites. You can opt out of personalised advertising in your Google Ads settings.';
      cookieText += '\n\nYou can disable cookies in your browser settings, but some parts of the Service may then not work correctly.';
      parts.push(cookieText);
    }
    parts.push('4. Sharing Your Information\n\n' +
      'We do not sell your personal information. We may share information only:\n' +
      '• With service providers who help us run the Service (such as hosting, analytics' +
      (cPayment.checked ? ', payment processing' : '') + ' and email providers), who may use it only to provide those services;\n' +
      '• If required by law, a court order, or a lawful request from a public authority;\n' +
      '• To protect the rights, property or safety of ' + name + ', our users, or others.');
    parts.push('5. Data Retention\n\n' +
      'We keep personal information only for as long as needed for the purposes described in this ' +
      'policy, unless a longer period is required by law. When it is no longer needed, we delete or ' +
      'anonymise it.');
    parts.push('6. Your Rights\n\n' +
      'Depending on where you live, you may have the right to access, correct, download or delete your ' +
      'personal information, and to object to or restrict certain processing. To exercise any of these ' +
      'rights, contact us at ' + mail + '. We will respond within a reasonable time.');
    parts.push('7. Children\'s Privacy\n\n' +
      'The Service is not directed at children under 13, and we do not knowingly collect personal ' +
      'information from children. If you believe a child has given us personal information, please ' +
      'contact us at ' + mail + ' and we will delete it.');
    parts.push('8. Security\n\n' +
      'We take reasonable technical and organisational measures to protect your information. However, ' +
      'no method of transmission over the internet or electronic storage is completely secure, and we ' +
      'cannot guarantee absolute security.');
    parts.push('9. Links to Other Websites\n\n' +
      'The Service may contain links to other websites. We are not responsible for the privacy ' +
      'practices or content of those websites, and we encourage you to read their privacy policies.');
    parts.push('10. Changes to This Policy\n\n' +
      'We may update this Privacy Policy from time to time. When we do, we will post the new version ' +
      'on this page and update the effective date above. Continued use of the Service after a change ' +
      'means you accept the updated policy.');
    parts.push('11. Contact Us\n\n' +
      'If you have any questions about this Privacy Policy, please contact us:\n\n' +
      name + (v(url) ? '\n' + v(url) : '') + '\nEmail: ' + mail +
      (v(country) ? '\nCountry: ' + v(country) : ''));

    holder.text = parts.join('\n\n') + '\n';
    H.out(holder.text + '\n— — —\nNote: this is a general template, not legal advice. ' +
      'Read it carefully, remove anything that does not apply to your website, and consider having ' +
      'a qualified lawyer review it, especially if you collect sensitive data or have users in the EU/UK or California.');
    return true;
  }
  H.btn('Generate Privacy Policy', generate);
  copyDownload(H, holder, 'privacy-policy.txt', 'text/plain;charset=utf-8', generate);
  note(H, 'Tick only the boxes that truly apply to your website — the policy must match what you ' +
    'actually collect. This generator creates a starting template, not legal advice.');
};

/* ================================================================
   8. Terms & Conditions Generator
   ================================================================ */
TOOLS3['terms-conditions-generator'] = function (H) {
  var site = H.field('Website / business name *', H.inp('text', '', 'e.g. Shahid Digital Designs'));
  var url = H.field('Website URL', H.inp('url', '', 'https://example.com'));
  var email = H.field('Contact email *', H.inp('email', '', 'you@example.com'));
  var date = H.field('Effective date', H.inp('date', today()));
  var country = H.field('Country whose laws apply (governing law)', H.inp('text', '', 'e.g. Pakistan'));
  var cSell = check(H, 'We sell products or services on this website', false);
  var cAccounts = check(H, 'Visitors can create an account', false);
  var cContent = check(H, 'Users can post content (comments, uploads, reviews)', false);
  var holder = { text: '' };

  function generate() {
    if (!v(site) || !v(email)) {
      holder.text = '';
      H.out('Please enter your website/business name and a contact email, then click Generate Terms & Conditions.');
      return false;
    }
    var name = v(site), siteUrl = v(url) || 'this website', mail = v(email);
    var when = v(date) || today(), law = v(country);
    var parts = [];
    parts.push('Terms and Conditions for ' + name);
    parts.push('Effective date: ' + when);
    parts.push('1. Acceptance of These Terms\n\n' +
      'By accessing or using ' + siteUrl + ' (the "Service"), operated by ' + name + ' ("we", "us", "our"), ' +
      'you agree to be bound by these Terms and Conditions. If you do not agree with any part of these ' +
      'terms, please do not use the Service.');
    parts.push('2. Use of the Service\n\n' +
      'You may use the Service only for lawful purposes and in accordance with these terms. You agree not to:\n' +
      '• Use the Service in any way that breaks applicable laws or regulations;\n' +
      '• Attempt to gain unauthorised access to the Service, its servers, or any connected systems;\n' +
      '• Interfere with or disrupt the Service or the networks connected to it;\n' +
      '• Copy, scrape or harvest content or data from the Service by automated means without our written permission;\n' +
      '• Upload or transmit viruses, malware, or any other harmful code.');
    if (cAccounts.checked) {
      parts.push('3. Accounts\n\n' +
        'When you create an account, you must provide accurate and complete information and keep it up ' +
        'to date. You are responsible for keeping your password confidential and for all activity under ' +
        'your account. Please notify us immediately at ' + mail + ' if you suspect any unauthorised use ' +
        'of your account.');
    }
    if (cContent.checked) {
      parts.push('4. User Content\n\n' +
        'You keep ownership of content you post on the Service. By posting content, you give us a ' +
        'non-exclusive, worldwide, royalty-free licence to use, display and distribute it in connection ' +
        'with operating the Service. You are responsible for your content and must not post anything ' +
        'unlawful, infringing, abusive or misleading. We may remove content that breaks these terms.');
    }
    parts.push('5. Intellectual Property\n\n' +
      'All content on the Service — including text, graphics, logos, images and software — is owned by ' +
      name + ' or its licensors and is protected by copyright and other intellectual property laws. ' +
      'You may view and use the content for your personal, non-commercial use only, unless we give you ' +
      'written permission or a product licence states otherwise.');
    if (cSell.checked) {
      parts.push('6. Products, Prices and Payment\n\n' +
        'We try to describe products and prices accurately, but errors can occur; if we find an error in ' +
        'the price or description of something you ordered, we will contact you before processing it. ' +
        'Prices may change at any time, but changes will not affect orders already confirmed. ' +
        'Digital products are delivered electronically after payment is confirmed. ' +
        'Refund requests are handled according to our refund policy as stated on the product page; ' +
        'because digital products cannot be returned, refunds are given only where the product is ' +
        'faulty or materially different from its description, or where the law requires one.');
    }
    parts.push('7. Disclaimer\n\n' +
      'The Service is provided "as is" and "as available", without warranties of any kind, whether ' +
      'express or implied. We do not guarantee that the Service will always be available, uninterrupted, ' +
      'or free of errors.');
    parts.push('8. Limitation of Liability\n\n' +
      'To the fullest extent permitted by law, ' + name + ' will not be liable for any indirect, ' +
      'incidental or consequential damages arising from your use of, or inability to use, the Service. ' +
      'Nothing in these terms limits liability that cannot be limited under applicable law.');
    parts.push('9. Termination\n\n' +
      'We may suspend or terminate your access to the Service at any time, without notice, if you break ' +
      'these terms or use the Service in a way that could harm us, other users, or third parties.');
    parts.push('10. Changes to These Terms\n\n' +
      'We may update these Terms and Conditions from time to time. The updated version will be posted on ' +
      'this page with a new effective date. Continued use of the Service after a change means you accept ' +
      'the updated terms.');
    parts.push('11. Governing Law\n\n' +
      (law
        ? 'These terms are governed by the laws of ' + law + '. Any disputes arising from these terms or ' +
          'the Service will be subject to the courts of ' + law + ', unless the law where you live gives ' +
          'you the right to bring a claim elsewhere.'
        : 'These terms are governed by the laws applicable where ' + name + ' is based, unless the law ' +
          'where you live gives you the right to bring a claim elsewhere.'));
    parts.push('12. Contact Us\n\n' +
      'If you have any questions about these Terms and Conditions, please contact us:\n\n' +
      name + (v(url) ? '\n' + v(url) : '') + '\nEmail: ' + mail);

    // Renumber sections sequentially (optional sections shift the numbers).
    var n = 0;
    holder.text = parts.map(function (p) {
      return p.replace(/^\d+\.\s/, function () { n += 1; return n + '. '; });
    }).join('\n\n') + '\n';
    H.out(holder.text + '\n— — —\nNote: this is a general template, not legal advice. ' +
      'Read it carefully, adjust it to how your website really works, and consider having a qualified ' +
      'lawyer review it before you rely on it.');
    return true;
  }
  H.btn('Generate Terms & Conditions', generate);
  copyDownload(H, holder, 'terms-and-conditions.txt', 'text/plain;charset=utf-8', generate);
  note(H, 'Tick only the boxes that truly apply to your website. This generator creates a starting ' +
    'template, not legal advice — have it reviewed if your website sells products or has many users.');
};

/* ================================================================
   9. HTML Editor (live preview)
   ================================================================ */
TOOLS3['html-editor-live'] = function (H) {
  var htmlIn = H.field('HTML', H.area(
    '<h1>Hello, world!</h1>\n<p>Edit the HTML, CSS and JavaScript, then watch the preview update.</p>\n<button id="btn">Click me</button>',
    'Write your HTML here…'));
  htmlIn.rows = 7;
  htmlIn.style.fontFamily = 'Consolas,Menlo,monospace';
  var cssIn = H.field('CSS', H.area(
    'body{font-family:Arial,sans-serif;text-align:center;padding:40px;color:#0b1f3a}\nh1{color:#f97316}\nbutton{background:#0b1f3a;color:#fff;border:0;padding:12px 22px;border-radius:9px;cursor:pointer;font-size:15px}',
    'Write your CSS here…'));
  cssIn.rows = 6;
  cssIn.style.fontFamily = 'Consolas,Menlo,monospace';
  var jsIn = H.field('JavaScript', H.area(
    'document.getElementById("btn").addEventListener("click", function () {\n  alert("It works!");\n});',
    'Write your JavaScript here…'));
  jsIn.rows = 5;
  jsIn.style.fontFamily = 'Consolas,Menlo,monospace';
  var auto = check(H, 'Update preview automatically as I type', true);
  var preview = previewFrame(H, 420);
  var holder = { text: '' };

  function combined() {
    var css = cssIn.value.replace(/<\/style/gi, '<\\/style');
    var js = jsIn.value.replace(/<\/script/gi, '<\\/script');
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '<title>My Page</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' +
      htmlIn.value + '\n<script>\n' + js + '\n<\/script>\n</body>\n</html>\n';
  }
  function run(showCode) {
    if (!htmlIn.value.trim() && !cssIn.value.trim() && !jsIn.value.trim()) {
      holder.text = ''; preview.hide();
      H.out('The editor is empty. Write some HTML, CSS or JavaScript above, then click Run Preview.');
      return false;
    }
    holder.text = combined();
    preview.show(holder.text);
    if (showCode) H.out(holder.text);
    return true;
  }
  var timer = null;
  [htmlIn, cssIn, jsIn].forEach(function (el) {
    el.addEventListener('input', function () {
      if (!auto.checked) return;
      clearTimeout(timer);
      timer = setTimeout(function () { run(false); }, 500);
    });
  });
  H.btn('Run Preview', function () { run(true); });
  H.btn('Clear Editor', function () {
    htmlIn.value = ''; cssIn.value = ''; jsIn.value = '';
    holder.text = ''; preview.hide();
    H.out('Editor cleared. Write some HTML, CSS or JavaScript above, then click Run Preview.');
  }, true);
  copyDownload(H, holder, 'index.html', 'text/html;charset=utf-8', function () { return run(true); });
  run(false);
  H.out('Preview is running above. Click Run Preview to also see the complete index.html code here, ' +
    'or use Copy / Download to save it as a ready-to-upload page.');
  note(H, 'Your code runs in a sandboxed preview frame in your own browser — nothing is uploaded or ' +
    'saved on a server, so copy or download your work before leaving the page. The download is a ' +
    'single self-contained index.html with your CSS and JavaScript inside it.');
};

/* ================================================================
   10. Landing Page Generator
   ================================================================ */
TOOLS3['landing-page-generator'] = function (H) {
  var pageTitle = H.field('Page title (browser tab / Google)', H.inp('text', '', 'e.g. Excel Templates — Shahid Digital Designs'));
  var heading = H.field('Main heading *', H.inp('text', '', 'e.g. Ready-Made Excel Templates That Save You Hours'));
  var subtext = H.field('Subtext (one or two lines under the heading)',
    H.area('', 'e.g. Download professional, easy-to-edit templates for budgets, invoices and reports.'));
  subtext.rows = 3;
  var btnText = H.field('Button text', H.inp('text', 'Get Started'));
  var btnLink = H.field('Button link', H.inp('url', '', 'https://example.com/shop'));
  var image = H.field('Image URL (optional)', H.inp('url', '', 'https://example.com/hero.jpg'));
  var features = H.field('Features — one per line, optionally "Title | Description" (optional)',
    H.area('', 'Instant Download | Get your files right after checkout\nEasy to Edit | No advanced Excel skills needed\nLifetime Access | Pay once, use forever'));
  features.rows = 4;
  var bg = colorIn(H, 'Background colour', '#0b1f3a');
  var accent = colorIn(H, 'Button / accent colour', '#f97316');
  var footer = H.field('Footer text (optional)', H.inp('text', '', '© 2027 Your Business. All rights reserved.'));
  var preview = previewFrame(H, 520);
  var holder = { text: '' };

  function luminance(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return 0;
    var n = parseInt(m[1], 16);
    return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  }
  function generate() {
    if (!v(heading)) {
      holder.text = ''; preview.hide();
      H.out('Please enter a main heading, then click Generate Landing Page.');
      return false;
    }
    var dark = luminance(bg.value) < 0.55;
    var fg = dark ? '#ffffff' : '#0b1f3a';
    var muted = dark ? 'rgba(255,255,255,.82)' : '#42526b';
    var cardBg = dark ? 'rgba(255,255,255,.08)' : '#ffffff';
    var cardBorder = dark ? 'rgba(255,255,255,.16)' : '#e2e8f0';
    var btnFg = luminance(accent.value) < 0.6 ? '#ffffff' : '#0b1f3a';

    var featLines = features.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var featHtml = '';
    if (featLines.length) {
      var cards = featLines.map(function (line) {
        var bits = line.split('|');
        var t = bits[0].trim(), d = bits.slice(1).join('|').trim();
        return '      <div class="card">\n        <h3>' + H.esc(t) + '</h3>' +
          (d ? '\n        <p>' + H.esc(d) + '</p>' : '') + '\n      </div>';
      }).join('\n');
      featHtml = '\n  <section class="features">\n' + cards + '\n  </section>\n';
    }
    var imgHtml = v(image)
      ? '\n    <img class="hero-img" src="' + H.esc(v(image)) + '" alt="' + H.esc(v(heading)) + '">'
      : '';
    var ctaHtml = v(btnText)
      ? '\n    <a class="cta" href="' + H.esc(v(btnLink) || '#') + '">' + H.esc(v(btnText)) + '</a>'
      : '';
    var footHtml = v(footer)
      ? '\n  <footer>' + H.esc(v(footer)) + '</footer>\n'
      : '';

    holder.text =
'<!DOCTYPE html>\n' +
'<html lang="en">\n' +
'<head>\n' +
'<meta charset="UTF-8">\n' +
'<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
'<title>' + H.esc(v(pageTitle) || v(heading)) + '</title>\n' +
(v(subtext) ? '<meta name="description" content="' + H.esc(v(subtext)) + '">\n' : '') +
'<style>\n' +
'  *{box-sizing:border-box}\n' +
'  body{margin:0;font-family:Arial,Helvetica,sans-serif;background:' + bg.value + ';color:' + fg + '}\n' +
'  .hero{max-width:920px;margin:0 auto;padding:72px 24px 40px;text-align:center}\n' +
'  .hero h1{font-size:clamp(30px,5.5vw,52px);line-height:1.15;margin:0 0 18px}\n' +
'  .hero p{font-size:18px;line-height:1.65;color:' + muted + ';max-width:680px;margin:0 auto 30px}\n' +
'  .cta{display:inline-block;background:' + accent.value + ';color:' + btnFg + ';text-decoration:none;\n' +
'    font-size:17px;font-weight:700;padding:15px 34px;border-radius:10px}\n' +
'  .cta:hover{filter:brightness(.92)}\n' +
'  .hero-img{display:block;max-width:100%;height:auto;margin:40px auto 0;border-radius:16px;\n' +
'    box-shadow:0 18px 45px rgba(0,0,0,.28)}\n' +
'  .features{max-width:1020px;margin:0 auto;padding:26px 24px 64px;display:grid;\n' +
'    grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}\n' +
'  .card{background:' + cardBg + ';border:1px solid ' + cardBorder + ';border-radius:14px;padding:24px}\n' +
'  .card h3{margin:0 0 10px;font-size:18px}\n' +
'  .card p{margin:0;line-height:1.6;color:' + muted + '}\n' +
'  footer{text-align:center;padding:26px 20px 36px;font-size:14px;color:' + muted + '}\n' +
'</style>\n' +
'</head>\n' +
'<body>\n' +
'  <main class="hero">\n' +
'    <h1>' + H.esc(v(heading)) + '</h1>\n' +
(v(subtext) ? '    <p>' + H.esc(v(subtext)) + '</p>' : '') + ctaHtml + imgHtml + '\n' +
'  </main>\n' +
featHtml + footHtml +
'</body>\n' +
'</html>\n';

    preview.show(holder.text);
    var notes = [];
    if (v(btnText) && !v(btnLink)) notes.push('No button link entered — the button currently points to "#" (nowhere). Add the real link before publishing.');
    if (v(image) && !isHttpUrl(v(image))) notes.push('Image URL is not a full https:// address — if you upload index.html alone, the image file must sit next to it with that exact name.');
    H.out(holder.text + (notes.length ? '\nNotes:\n• ' + notes.join('\n• ') : ''));
    return true;
  }
  H.btn('Generate Landing Page', generate);
  copyDownload(H, holder, 'index.html', 'text/html;charset=utf-8', generate);
  note(H, 'The download is one complete, responsive index.html file — upload it to any web host ' +
    '(GitHub Pages, Netlify, your own hosting) and the page is live. If you used an image URL, the ' +
    'image stays hosted at that address; make sure you have the right to use it.');
};

})();
