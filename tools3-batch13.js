// Shahid Digital Tools — Batch 13: data, text & label tools (TOOLS3).
// All run in the browser; files are not uploaded. SheetJS (XLSX) and
// JsBarcode globals are loaded by the page where a tool needs them.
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

  function xlsxMissing(H) {
    if (typeof XLSX !== 'undefined') return false;
    H.out('The Excel library (SheetJS) could not be loaded. Please check your internet connection and reload the page. CSV options in this tool still work without it.');
    return true;
  }

  // Parse delimited text (CSV/TSV) with quoted-field support.
  function parseDelimited(text, delim) {
    var rows = [], row = [], cell = '', inQuotes = false, i, ch, next;
    text = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    for (i = 0; i < text.length; i++) {
      ch = text[i]; next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else if (ch === '"' && cell === '') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(cell); cell = '';
      } else if (ch === '\n') {
        row.push(cell); cell = ''; rows.push(row); row = [];
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    // Drop fully-empty trailing rows.
    while (rows.length && rows[rows.length - 1].every(function (c) { return String(c).trim() === ''; })) rows.pop();
    return rows;
  }

  function detectDelim(text) {
    var firstLine = String(text || '').split(/\r?\n/)[0] || '';
    return firstLine.indexOf('\t') !== -1 ? '\t' : ',';
  }

  function toCSV(rows) {
    return rows.map(function (r) {
      return r.map(function (c) {
        var s = c == null ? '' : String(c);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
  }

  function downloadExcel(H, rows, filename, sheetName) {
    if (xlsxMissing(H)) return false;
    var ws = XLSX.utils.aoa_to_sheet(rows);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Sheet1');
    XLSX.writeFile(wb, filename);
    return true;
  }

  // Read-only preview table (first `limit` rows) appended to the app.
  function previewTable(H, rows, limit) {
    var wrap = document.createElement('div');
    wrap.style.cssText = 'overflow:auto;margin:14px 0;max-height:420px;border:1px solid #d7e0ee;border-radius:10px;display:none';
    H.app.appendChild(wrap);
    return {
      show: function (data) {
        wrap.innerHTML = '';
        if (!data || !data.length) { wrap.style.display = 'none'; return; }
        var cols = Math.max.apply(null, data.map(function (r) { return r.length; }));
        var table = document.createElement('table');
        table.style.cssText = 'border-collapse:collapse;width:100%;font-size:14px';
        data.slice(0, limit || 50).forEach(function (r, ri) {
          var tr = document.createElement('tr');
          for (var ci = 0; ci < cols; ci++) {
            var td = document.createElement(ri === 0 ? 'th' : 'td');
            td.style.cssText = 'border:1px solid #d7e0ee;padding:6px 8px;text-align:left;word-break:break-word' +
              (ri === 0 ? ';background:#eef3fb;font-weight:700' : '');
            td.textContent = r[ci] == null ? '' : String(r[ci]);
            tr.appendChild(td);
          }
          table.appendChild(tr);
        });
        wrap.appendChild(table);
        wrap.style.display = 'block';
      }
    };
  }

  function resultArea(H, label) {
    var t = H.field(label, H.area('', ''));
    t.rows = 8;
    t.readOnly = true;
    return t;
  }

  /* ---------------- 1. Excel Duplicate Remover ---------------- */

  TOOLS3['excel-duplicate-remover'] = function (H) {
    var file = H.field('Choose Excel or CSV file (.xlsx / .xls / .csv)',
      H.fileIn('.xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv'));
    var paste = H.field('...or paste rows here (CSV or tab-separated, e.g. copied from Excel)',
      H.area('', 'name,city\nAli,Lahore\nAli,Lahore\nSara,Karachi'));
    var header = H.field('First row is a header', H.sel([
      ['yes', 'Yes — always keep the first row'], ['no', 'No — treat every row as data']
    ], 'yes'));
    var caseOpt = H.field('Matching', H.sel([
      ['exact', 'Exact match (Ali and ali are different)'],
      ['ignore', 'Ignore letter case (Ali and ali are duplicates)']
    ], 'exact'));
    var trimOpt = H.field('Spaces', H.sel([
      ['trim', 'Ignore extra spaces at start/end of cells'],
      ['keep', 'Spaces matter']
    ], 'trim'));
    var table = previewTable(H, [], 50);
    var cleaned = null;

    note(H, 'A duplicate means the whole row is identical to an earlier row; the first copy is kept ' +
      'and later copies are removed. For an Excel file only the first sheet is processed. ' +
      'Your file is processed in your browser and is not uploaded.');

    function clean(rows, source) {
      if (!rows.length) {
        cleaned = null; table.show([]);
        return H.out('No rows found in ' + source + '. Please choose a file or paste some rows first.');
      }
      var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
      var norm = rows.map(function (r) {
        var out = [];
        for (var i = 0; i < cols; i++) out.push(r[i] == null ? '' : String(r[i]));
        return out;
      });
      var start = header.value === 'yes' ? 1 : 0;
      var seen = {}, kept = [], removed = 0;
      if (start === 1 && norm.length) kept.push(norm[0]);
      for (var ri = start; ri < norm.length; ri++) {
        var key = norm[ri].map(function (c) {
          var s = trimOpt.value === 'trim' ? c.trim() : c;
          return caseOpt.value === 'ignore' ? s.toLowerCase() : s;
        }).join('\u0001');
        if (seen[key]) { removed++; continue; }
        seen[key] = 1; kept.push(norm[ri]);
      }
      cleaned = kept;
      table.show(kept);
      H.out('Source: ' + source + '\nOriginal rows: ' + norm.length +
        (start === 1 ? ' (including header)' : '') +
        '\nDuplicate rows removed: ' + removed +
        '\nRows remaining: ' + kept.length +
        (kept.length > 50 ? '\n\nPreview shows the first 50 rows. Download for the full result.' : '') +
        '\n\nNow download the cleaned data as CSV or Excel below.');
    }

    H.btn('Remove Duplicate Rows', async function () {
      if (file.files && file.files[0]) {
        var f = file.files[0];
        var isCsv = /\.csv$/i.test(f.name) || f.type === 'text/csv';
        var buf = await H.readBuf(f);
        if (isCsv) {
          var text = new TextDecoder('utf-8').decode(buf);
          clean(parseDelimited(text, detectDelim(text)), '"' + f.name + '"');
        } else {
          if (xlsxMissing(H)) return;
          var wb = XLSX.read(new Uint8Array(buf), { type: 'array' });
          if (!wb.SheetNames || !wb.SheetNames.length) return H.out('No sheets were found in this Excel file.');
          var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],
            { header: 1, defval: '', raw: false });
          clean(rows, '"' + f.name + '" (sheet "' + wb.SheetNames[0] + '")');
        }
      } else if ((paste.value || '').trim()) {
        clean(parseDelimited(paste.value, detectDelim(paste.value)), 'pasted rows');
      } else {
        H.out('Please choose an Excel/CSV file or paste some rows first.');
      }
    });
    H.btn('Download Cleaned CSV', function () {
      if (!cleaned) return H.out('Nothing to download yet. Remove duplicates first.');
      H.dlText('cleaned-data.csv', '\uFEFF' + toCSV(cleaned), 'text/csv;charset=utf-8');
      H.out('Downloading cleaned-data.csv with ' + cleaned.length + ' row(s).');
    }, true);
    H.btn('Download Cleaned Excel (.xlsx)', function () {
      if (!cleaned) return H.out('Nothing to download yet. Remove duplicates first.');
      if (downloadExcel(H, cleaned, 'cleaned-data.xlsx', 'Cleaned')) {
        H.out('Downloading cleaned-data.xlsx with ' + cleaned.length + ' row(s).');
      }
    }, true);
  };

  /* ---------------- 2. List Sorter ---------------- */

  TOOLS3['list-sorter'] = function (H) {
    var input = H.field('Paste your list (one item per line)',
      H.area('Banana\napple\nCherry\n10\n2\napple', 'One item per line'));
    input.rows = 9;
    var mode = H.field('Sort by', H.sel([
      ['az', 'A to Z (alphabetical)'],
      ['za', 'Z to A (reverse alphabetical)'],
      ['numAsc', 'Number — smallest to largest'],
      ['numDesc', 'Number — largest to smallest'],
      ['lenAsc', 'Length — shortest to longest'],
      ['lenDesc', 'Length — longest to shortest'],
      ['reverse', 'Reverse the current order'],
      ['shuffle', 'Shuffle (random order)']
    ], 'az'));
    var dup = H.field('Duplicates', H.sel([
      ['keep', 'Keep duplicate lines'], ['remove', 'Remove duplicate lines']
    ], 'keep'));
    var tidy = H.field('Clean up', H.sel([
      ['yes', 'Trim spaces and remove empty lines'],
      ['no', 'Keep lines exactly as typed (empty lines still removed)']
    ], 'yes'));
    var result = resultArea(H, 'Sorted list');

    var collator = (window.Intl && Intl.Collator)
      ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }) : null;
    function alpha(a, b) { return collator ? collator.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }

    H.btn('Sort List', function () {
      var lines = String(input.value || '').split(/\r?\n/);
      if (tidy.value === 'yes') lines = lines.map(function (s) { return s.trim(); });
      lines = lines.filter(function (s) { return s.trim() !== ''; });
      if (!lines.length) {
        result.value = '';
        return H.out('Please paste at least one item (one per line) first.');
      }
      var before = lines.length;
      if (dup.value === 'remove') {
        var seen = {};
        lines = lines.filter(function (s) {
          var k = tidy.value === 'yes' ? s.toLowerCase() : s;
          if (seen[k]) return false;
          seen[k] = 1; return true;
        });
      }
      var m = mode.value;
      if (m === 'az') lines.sort(alpha);
      else if (m === 'za') lines.sort(function (a, b) { return alpha(b, a); });
      else if (m === 'numAsc' || m === 'numDesc') {
        var bad = lines.filter(function (s) { return isNaN(parseFloat(s.replace(/,/g, ''))); });
        lines.sort(function (a, b) {
          var x = parseFloat(a.replace(/,/g, '')), y = parseFloat(b.replace(/,/g, ''));
          if (isNaN(x) && isNaN(y)) return alpha(a, b);
          if (isNaN(x)) return 1;   // non-numbers go last
          if (isNaN(y)) return -1;
          return m === 'numAsc' ? x - y : y - x;
        });
        if (bad.length) {
          result.value = lines.join('\n');
          return H.out('Sorted ' + lines.length + ' line(s). Note: ' + bad.length +
            ' line(s) are not numbers, so they were placed at the end.');
        }
      }
      else if (m === 'lenAsc') lines.sort(function (a, b) { return a.length - b.length || alpha(a, b); });
      else if (m === 'lenDesc') lines.sort(function (a, b) { return b.length - a.length || alpha(a, b); });
      else if (m === 'reverse') lines.reverse();
      else if (m === 'shuffle') {
        for (var i = lines.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = lines[i]; lines[i] = lines[j]; lines[j] = t;
        }
      }
      result.value = lines.join('\n');
      H.out('Sorted ' + lines.length + ' line(s)' +
        (dup.value === 'remove' && before !== lines.length
          ? ' (' + (before - lines.length) + ' duplicate/empty line(s) removed)' : '') +
        '. Copy the result or download it below.');
    });
    H.copyBtn(function () { return result.value; });
    H.btn('Download as Text File', function () {
      if (!result.value) return H.out('Nothing to download yet. Sort your list first.');
      H.dlText('sorted-list.txt', result.value);
    }, true);
    note(H, 'A to Z uses natural ordering, so numbers inside text sort sensibly (item2 before item10).');
  };

  /* ---------------- 3. XML to JSON Converter ---------------- */

  TOOLS3['xml-to-json-converter'] = function (H) {
    var input = H.field('Paste XML',
      H.area('<bookstore>\n  <book category="fiction">\n    <title>Sample Story</title>\n    <price>499</price>\n  </book>\n  <book category="tech">\n    <title>Web Guide</title>\n    <price>899</price>\n  </book>\n</bookstore>',
        '<root><item>value</item></root>'));
    input.rows = 10;
    var file = H.field('...or choose an XML file', H.fileIn('.xml,text/xml,application/xml'));
    var indent = H.field('JSON formatting', H.sel([
      ['2', 'Pretty (2 spaces)'], ['4', 'Pretty (4 spaces)'], ['0', 'Compact (one line)']
    ], '2'));
    var result = resultArea(H, 'JSON result');
    result.rows = 12;

    function nodeToValue(node) {
      var obj = {}, hasContent = false, text = '';
      if (node.attributes) {
        for (var a = 0; a < node.attributes.length; a++) {
          obj['@' + node.attributes[a].name] = node.attributes[a].value;
          hasContent = true;
        }
      }
      for (var i = 0; i < node.childNodes.length; i++) {
        var child = node.childNodes[i];
        if (child.nodeType === 1) {           // element
          hasContent = true;
          var val = nodeToValue(child);
          if (Object.prototype.hasOwnProperty.call(obj, child.nodeName)) {
            if (!Array.isArray(obj[child.nodeName])) obj[child.nodeName] = [obj[child.nodeName]];
            obj[child.nodeName].push(val);
          } else obj[child.nodeName] = val;
        } else if (child.nodeType === 3 || child.nodeType === 4) {  // text / CDATA
          text += child.nodeValue;
        }
      }
      text = text.trim();
      if (!hasContent) return text;
      if (text) obj['#text'] = text;
      return obj;
    }

    function convert(xmlText, source) {
      if (!xmlText || !xmlText.trim()) {
        result.value = '';
        return H.out('Please paste XML or choose an XML file first.');
      }
      var doc = new DOMParser().parseFromString(xmlText, 'text/xml');
      var err = doc.getElementsByTagName('parsererror')[0];
      if (err || !doc.documentElement) {
        result.value = '';
        return H.out('This XML could not be parsed. Please check that every tag is closed correctly ' +
          'and that there is one root element.' +
          (err ? '\n\nParser message: ' + err.textContent.trim().slice(0, 300) : ''));
      }
      var root = {};
      root[doc.documentElement.nodeName] = nodeToValue(doc.documentElement);
      var spaces = parseInt(indent.value, 10);
      result.value = spaces ? JSON.stringify(root, null, spaces) : JSON.stringify(root);
      H.out('Converted XML from ' + source + ' to JSON (' + result.value.length +
        ' characters). Attributes appear as "@name", repeated elements become arrays, ' +
        'and element text appears as "#text" when the element also has attributes or children. ' +
        'All values stay as text, exactly as written in the XML.');
    }

    H.btn('Convert XML to JSON', async function () {
      if (file.files && file.files[0]) {
        var buf = await H.readBuf(file.files[0]);
        convert(new TextDecoder('utf-8').decode(buf), '"' + file.files[0].name + '"');
      } else convert(input.value, 'pasted text');
    });
    H.copyBtn(function () { return result.value; });
    H.btn('Download JSON', function () {
      if (!result.value) return H.out('Nothing to download yet. Convert XML first.');
      H.dlText('converted.json', result.value, 'application/json;charset=utf-8');
    }, true);
    note(H, 'Your XML is converted in your browser and is not uploaded.');
  };

  /* ---------------- 4. Base64 Image Converter ---------------- */

  TOOLS3['base64-image-converter'] = function (H) {
    var imgBox = document.createElement('div');
    imgBox.style.cssText = 'margin:14px 0;text-align:center;display:none';
    var img = document.createElement('img');
    img.alt = 'Image preview';
    img.style.cssText = 'max-width:100%;max-height:360px;border:1px solid #d7e0ee;border-radius:12px';
    imgBox.appendChild(img);
    var info = document.createElement('p');
    info.style.cssText = 'color:#42526b;font-size:14px;margin:8px 0 0';
    imgBox.appendChild(info);

    var file = H.field('Image to Base64 — choose an image (PNG / JPG / GIF / WebP / SVG)',
      H.fileIn('image/*'));
    var code = H.field('Base64 code (result, or paste code here to turn it back into an image)',
      H.area('', 'data:image/png;base64,iVBORw0KGgo...  — or paste raw Base64 without the data: part'));
    code.rows = 7;
    var pasteType = H.field('If pasting raw Base64, the image type is', H.sel([
      ['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/gif', 'GIF'],
      ['image/webp', 'WebP'], ['image/svg+xml', 'SVG']
    ], 'image/png'));
    H.app.appendChild(imgBox);

    var currentDataUrl = '';

    function showImage(dataUrl, label) {
      currentDataUrl = dataUrl;
      img.onload = function () {
        imgBox.style.display = 'block';
        info.textContent = label + ' — ' + img.naturalWidth + ' × ' + img.naturalHeight +
          ' pixels, about ' + H.fmt(Math.round(dataUrl.length * 3 / 4 / 1024), 1) + ' KB as a file.';
      };
      img.onerror = function () {
        imgBox.style.display = 'none';
        H.out('That code could not be shown as an image. Please check the Base64 code is complete ' +
          'and the image type is correct.');
      };
      img.src = dataUrl;
    }

    H.btn('Convert Image to Base64', function () {
      if (!file.files || !file.files[0]) return H.out('Please choose an image file first.');
      var f = file.files[0];
      if (f.size > 8 * 1024 * 1024) {
        return H.out('This image is ' + H.fmt(f.size / 1024 / 1024, 1) +
          ' MB. Base64 text becomes very long for big files — please use an image under 8 MB.');
      }
      var reader = new FileReader();
      reader.onload = function () {
        code.value = String(reader.result || '');
        showImage(code.value, f.name);
        H.out('Done. The Base64 data URL for "' + f.name + '" is in the box above (' +
          code.value.length + ' characters). Copy it for use in HTML/CSS, ' +
          'or download it as a text file. Your image is not uploaded.');
      };
      reader.onerror = function () { H.out('Could not read this image file. Please try another file.'); };
      reader.readAsDataURL(f);
    });

    H.btn('Convert Base64 to Image', function () {
      var raw = (code.value || '').trim().replace(/\s+/g, '');
      if (!raw) return H.out('Please paste a Base64 code in the box first.');
      var dataUrl;
      if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(raw)) {
        dataUrl = raw;
      } else if (/^[A-Za-z0-9+/=]+$/.test(raw) && raw.length >= 20) {
        dataUrl = 'data:' + pasteType.value + ';base64,' + raw;
      } else {
        return H.out('This does not look like Base64 image code. Paste either a full ' +
          '"data:image/...;base64,..." code or the raw Base64 characters only.');
      }
      showImage(dataUrl, 'Decoded image');
      H.out('Image decoded from the Base64 code. Use "Download Image" below to save it as a file.');
    });

    H.copyBtn(function () { return code.value; });
    H.btn('Download Base64 as Text', function () {
      if (!(code.value || '').trim()) return H.out('Nothing to download yet. Convert an image first.');
      H.dlText('image-base64.txt', code.value.trim());
    }, true);
    H.btn('Download Image', function () {
      if (!currentDataUrl) return H.out('No image yet. Convert an image or paste Base64 code first.');
      var m = currentDataUrl.match(/^data:image\/([a-zA-Z0-9.+-]+);base64,(.*)$/);
      if (!m) return H.out('Could not read the image data. Please convert again.');
      var ext = m[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
      try {
        var bin = atob(m[2]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        H.dl('decoded-image.' + ext, new Blob([bytes], { type: 'image/' + m[1] }));
        H.out('Downloading decoded-image.' + ext + '.');
      } catch (e) {
        H.out('The Base64 code is damaged, so the image file could not be created. Please paste the complete code.');
      }
    }, true);
    note(H, 'Base64 makes an image about 33% bigger than the original file, so it suits small ' +
      'icons and logos. Everything happens in your browser; nothing is uploaded.');
  };

  /* ---------------- 5. URL Parser Tool ---------------- */

  TOOLS3['url-parser-tool'] = function (H) {
    var input = H.field('Paste a URL',
      H.inp('text', 'https://www.example.com:8080/products/shoes?color=red&size=42&utm_source=google#reviews',
        'https://www.example.com/page?id=123'));
    var table = previewTable(H, [], 100);
    var parsedText = '';

    H.btn('Parse URL', function () {
      var raw = (input.value || '').trim();
      if (!raw) { table.show([]); return H.out('Please paste a URL first. Example: https://www.example.com/page?id=123'); }
      var assumed = false;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) { raw = 'https://' + raw; assumed = true; }
      var u;
      try { u = new URL(raw); }
      catch (e) {
        table.show([]);
        return H.out('This is not a valid URL. Please check it and try again. ' +
          'Example: https://www.example.com/page?id=123');
      }
      var rows = [['Part', 'Value']];
      function add(label, value) { rows.push([label, value === '' || value == null ? '(none)' : value]); }
      add('Full URL', u.href);
      add('Protocol', u.protocol.replace(/:$/, ''));
      add('Host (domain + port)', u.host);
      add('Domain (hostname)', u.hostname);
      add('Port', u.port || '(default for ' + u.protocol.replace(/:$/, '') + ')');
      add('Origin', u.origin === 'null' ? '(none)' : u.origin);
      add('Path', u.pathname);
      try { add('Path (decoded)', decodeURIComponent(u.pathname)); } catch (e) { /* keep raw only */ }
      var segments = u.pathname.split('/').filter(Boolean);
      add('Path segments', segments.length ? segments.join('  →  ') : '(none)');
      add('Query string', u.search ? u.search.slice(1) : '');
      add('Hash / fragment', u.hash ? u.hash.slice(1) : '');
      if (u.username) add('Username', u.username);
      if (u.password) add('Password', '(present — not shown)');
      var params = [];
      u.searchParams.forEach(function (v, k) { params.push([k, v]); });
      if (params.length) {
        rows.push(['— Query parameters (' + params.length + ') —', '']);
        params.forEach(function (p) { rows.push([p[0], p[1] === '' ? '(empty value)' : p[1]]); });
      } else rows.push(['Query parameters', '(none)']);
      table.show(rows);
      parsedText = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
      H.out((assumed ? 'No protocol was given, so https:// was assumed.\n' : '') +
        'Parsed the URL into ' + (rows.length - 1) + ' part(s)' +
        (params.length ? ', including ' + params.length + ' query parameter(s) shown decoded in the table.' : ', with no query parameters.'));
    });
    H.copyBtn(function () { return parsedText; });
    note(H, 'Query parameter values are shown decoded (for example %20 becomes a space). ' +
      'The URL is parsed in your browser; nothing is sent anywhere.');
  };

  /* ---------------- 6. MAC Address Generator ---------------- */

  TOOLS3['mac-address-generator'] = function (H) {
    var count = H.field('How many MAC addresses?', H.inp('number', '10', 'Example: 10'));
    var format = H.field('Format', H.sel([
      ['colon', 'Colon — AA:BB:CC:DD:EE:FF'],
      ['hyphen', 'Hyphen — AA-BB-CC-DD-EE-FF'],
      ['dot', 'Cisco dot — AABB.CCDD.EEFF'],
      ['none', 'No separator — AABBCCDDEEFF']
    ], 'colon'));
    var letterCase = H.field('Letter case', H.sel([
      ['upper', 'UPPERCASE'], ['lower', 'lowercase']
    ], 'upper'));
    var prefix = H.field('Prefix / OUI (optional, first 3 bytes in hex)',
      H.inp('text', '', 'Example: 00:1A:2B  — leave empty for fully random'));
    var result = resultArea(H, 'Generated MAC addresses');

    function randomBytes(n) {
      var b = new Uint8Array(n);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
      else for (var i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256);
      return b;
    }

    H.btn('Generate MAC Addresses', function () {
      var n = parseInt(count.value, 10);
      if (isNaN(n) || n < 1 || n > 1000) {
        return H.out('Please enter a count between 1 and 1000. Example: 10.');
      }
      var pre = (prefix.value || '').trim().replace(/[:.\-\s]/g, '');
      if (pre && !/^[0-9a-fA-F]{6}$/.test(pre)) {
        return H.out('The prefix must be exactly 3 bytes of hex (6 hex characters), ' +
          'for example 00:1A:2B — or leave it empty for fully random addresses.');
      }
      var list = [], seen = {}, guard = 0;
      while (list.length < n && guard < n * 50) {
        guard++;
        var bytes = [];
        if (pre) {
          for (var p = 0; p < 3; p++) bytes.push(parseInt(pre.substr(p * 2, 2), 16));
          var rest = randomBytes(3);
          for (var r = 0; r < 3; r++) bytes.push(rest[r]);
        } else {
          var all = randomBytes(6);
          for (var i = 0; i < 6; i++) bytes.push(all[i]);
          // Locally administered, unicast: set bit 1, clear bit 0 of first byte.
          bytes[0] = (bytes[0] & 0xFE) | 0x02;
        }
        var hex = bytes.map(function (b) {
          return ('0' + b.toString(16)).slice(-2);
        });
        var addr;
        if (format.value === 'colon') addr = hex.join(':');
        else if (format.value === 'hyphen') addr = hex.join('-');
        else if (format.value === 'dot') addr = hex[0] + hex[1] + '.' + hex[2] + hex[3] + '.' + hex[4] + hex[5];
        else addr = hex.join('');
        addr = letterCase.value === 'upper' ? addr.toUpperCase() : addr.toLowerCase();
        if (seen[addr]) continue;
        seen[addr] = 1; list.push(addr);
      }
      result.value = list.join('\n');
      H.out('Generated ' + list.length + ' unique MAC address(es)' +
        (pre ? ' with prefix ' + pre.toUpperCase() + '.' :
          '. Without a prefix these are locally administered unicast addresses (safe for virtual machines and testing).'));
    });
    H.copyBtn(function () { return result.value; });
    H.btn('Download as Text File', function () {
      if (!result.value) return H.out('Nothing to download yet. Generate MAC addresses first.');
      H.dlText('mac-addresses.txt', result.value);
    }, true);
    note(H, 'Note: only use a generated MAC address on devices/networks you own or manage, ' +
      'and make sure it does not clash with another device on the same network.');
  };

  /* ---------------- 7. Prime Number Checker ---------------- */

  TOOLS3['prime-number-checker'] = function (H) {
    var single = H.field('Check one number (whole number up to 1,000,000,000,000)',
      H.inp('number', '97', 'Example: 97'));
    var from = H.field('Prime list — from', H.inp('number', '1', 'Example: 1'));
    var to = H.field('Prime list — to (maximum 10,000,000)', H.inp('number', '100', 'Example: 100'));
    var result = resultArea(H, 'Prime list result');

    function isPrime(n) {
      if (n < 2) return false;
      if (n % 2 === 0) return n === 2;
      if (n % 3 === 0) return n === 3;
      for (var i = 5; i * i <= n; i += 6) {
        if (n % i === 0 || n % (i + 2) === 0) return false;
      }
      return true;
    }
    function factorize(n) {
      var factors = [], d = 2, x = n;
      while (d * d <= x) {
        while (x % d === 0) { factors.push(d); x = x / d; }
        d += d === 2 ? 1 : 2;
      }
      if (x > 1) factors.push(x);
      return factors;
    }

    H.btn('Check Number', function () {
      var raw = String(single.value || '').trim();
      var n = Number(raw);
      if (!raw || !Number.isInteger(n) || n < 0 || n > 1000000000000) {
        return H.out('Please enter a whole number between 0 and 1,000,000,000,000. Example: 97.');
      }
      if (n < 2) {
        return H.out(n + ' is neither prime nor composite. Prime numbers start from 2.');
      }
      var prime = isPrime(n);
      var lines = [];
      if (prime) {
        lines.push(n.toLocaleString() + ' is a PRIME number.');
        lines.push('Its only divisors are 1 and ' + n.toLocaleString() + '.');
      } else {
        var f = factorize(n);
        lines.push(n.toLocaleString() + ' is NOT prime (it is composite).');
        lines.push('Prime factorization: ' + n.toLocaleString() + ' = ' +
          f.map(function (x) { return x.toLocaleString(); }).join(' × '));
        if (n <= 1000000) {
          var divisors = [];
          for (var d = 1; d * d <= n; d++) {
            if (n % d === 0) { divisors.push(d); if (d * d !== n) divisors.push(n / d); }
          }
          divisors.sort(function (a, b) { return a - b; });
          lines.push('All divisors (' + divisors.length + '): ' + divisors.join(', '));
        }
      }
      var prev = n - 1; while (prev >= 2 && !isPrime(prev)) prev--;
      var next = n + 1; while (!isPrime(next)) next++;
      if (prev >= 2) lines.push('Previous prime: ' + prev.toLocaleString());
      lines.push('Next prime: ' + next.toLocaleString());
      H.out(lines.join('\n'));
    });

    H.btn('List Primes in Range', function () {
      var a = Number(from.value), b = Number(to.value);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b > 10000000 || a > b) {
        result.value = '';
        return H.out('Please enter a valid range: from 0 up to 10,000,000, with "from" not larger than "to". Example: 1 to 100.');
      }
      // Sieve of Eratosthenes.
      var sieve = new Uint8Array(b + 1);
      for (var i = 2; i * i <= b; i++) {
        if (!sieve[i]) for (var j = i * i; j <= b; j += i) sieve[j] = 1;
      }
      var primes = [];
      for (var k = Math.max(2, a); k <= b; k++) if (!sieve[k]) primes.push(k);
      result.value = primes.join(', ');
      H.out('There are ' + primes.length.toLocaleString() + ' prime number(s) between ' +
        a.toLocaleString() + ' and ' + b.toLocaleString() + '.' +
        (primes.length ? ' The full list is in the box below.' : ''));
    });
    H.copyBtn(function () { return result.value; });
    H.btn('Download Prime List', function () {
      if (!result.value) return H.out('Nothing to download yet. List primes in a range first.');
      H.dlText('prime-numbers.txt', result.value);
    }, true);
  };

  /* ---------------- 8. Word Table to Excel ---------------- */

  TOOLS3['word-table-to-excel'] = function (H) {
    note(H, 'How to use: in Microsoft Word, select your table and press Ctrl+C, then click the box ' +
      'below and press Ctrl+V. You can also paste tab-separated text (for example copied from Excel). ' +
      'Then preview the table and download it as Excel or CSV. Nothing is uploaded.');
    var label = document.createElement('label');
    label.textContent = 'Paste your Word table here';
    label.style.cssText = 'display:block;font-weight:700;margin:12px 0 6px;color:#0b1f3a';
    H.app.appendChild(label);
    var box = document.createElement('div');
    box.contentEditable = 'true';
    box.style.cssText = 'min-height:130px;border:1px solid #c9d6ea;border-radius:10px;padding:12px;' +
      'background:#fff;overflow:auto;max-height:340px;line-height:1.5';
    box.innerHTML = '<span style="color:#7a8aa0">Click here and press Ctrl+V to paste the table copied from Word…</span>';
    H.app.appendChild(box);
    var firstPaste = true;
    box.addEventListener('focus', function () {
      if (firstPaste) { box.innerHTML = ''; firstPaste = false; }
    });
    var table = previewTable(H, [], 100);
    var rows = null;

    function parseBox() {
      var tables = box.querySelectorAll('table');
      var out = [];
      if (tables.length) {
        var trs = tables[0].querySelectorAll('tr');
        for (var i = 0; i < trs.length; i++) {
          var cells = trs[i].querySelectorAll('th,td'), row = [];
          for (var c = 0; c < cells.length; c++) {
            row.push(cells[c].textContent.replace(/\s+/g, ' ').trim());
          }
          if (row.length) out.push(row);
        }
        return out;
      }
      var text = box.innerText || '';
      if (!text.trim() || /Click here and press/.test(text)) return [];
      return parseDelimited(text, detectDelim(text))
        .map(function (r) { return r.map(function (c) { return String(c).trim(); }); })
        .filter(function (r) { return r.some(function (c) { return c !== ''; }); });
    }

    H.btn('Preview Table', function () {
      rows = parseBox();
      if (!rows.length) {
        table.show([]);
        return H.out('No table found yet. Copy a table in Word (select it, Ctrl+C), click the box above, ' +
          'press Ctrl+V, then click Preview Table.');
      }
      var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
      table.show(rows);
      H.out('Found a table with ' + rows.length + ' row(s) and up to ' + cols + ' column(s).' +
        (rows.length > 100 ? ' Preview shows the first 100 rows.' : '') +
        ' Download it as Excel or CSV below.');
    });
    H.btn('Download Excel (.xlsx)', function () {
      if (!rows || !rows.length) rows = parseBox();
      if (!rows || !rows.length) return H.out('Nothing to download yet. Paste your Word table first.');
      if (downloadExcel(H, rows, 'word-table.xlsx', 'Table')) {
        H.out('Downloading word-table.xlsx with ' + rows.length + ' row(s). ' +
          'Cell text is kept as shown; check numbers/dates in Excel if you need them as values.');
      }
    }, true);
    H.btn('Download CSV', function () {
      if (!rows || !rows.length) rows = parseBox();
      if (!rows || !rows.length) return H.out('Nothing to download yet. Paste your Word table first.');
      H.dlText('word-table.csv', '\uFEFF' + toCSV(rows), 'text/csv;charset=utf-8');
      H.out('Downloading word-table.csv with ' + rows.length + ' row(s).');
    }, true);
    H.btn('Clear Box', function () {
      box.innerHTML = ''; rows = null; table.show([]);
      H.out('Cleared. Paste another table when ready.');
    }, true);
  };

  /* ---------------- 9. Telegram Link Generator ---------------- */

  TOOLS3['telegram-link-generator'] = function (H) {
    var username = H.field('Telegram username', H.inp('text', '', 'Example: yourname  (with or without @)'));
    var message = H.field('Message to share (optional)',
      H.area('', 'Example: Hello! Please check this out.'));
    message.rows = 3;
    var result = resultArea(H, 'Your Telegram link');
    result.rows = 3;
    var shareResult = resultArea(H, 'Share link with message (only if you typed a message)');
    shareResult.rows = 3;

    H.btn('Generate Telegram Link', function () {
      var raw = (username.value || '').trim();
      raw = raw.replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '').replace(/^@/, '')
        .split(/[/?#\s]/)[0];
      if (!raw) {
        result.value = ''; shareResult.value = '';
        return H.out('Please enter a Telegram username first. Example: yourname');
      }
      if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(raw)) {
        result.value = ''; shareResult.value = '';
        return H.out('"' + raw + '" does not look like a valid Telegram username. Usernames are ' +
          '5–32 characters, start with a letter, and use only letters, numbers and underscores.');
      }
      var link = 'https://t.me/' + raw;
      result.value = link;
      var msg = (message.value || '').trim();
      if (msg) {
        shareResult.value = 'https://t.me/share/url?url=' + encodeURIComponent(link) +
          '&text=' + encodeURIComponent(msg);
        H.out('Your Telegram link is ready: ' + link + '\n\n' +
          'Telegram does not pre-fill a message in a direct chat link, so the second link is a ' +
          'Telegram share link: whoever opens it can pick a chat and send your message with your link attached.');
      } else {
        shareResult.value = '';
        H.out('Your Telegram link is ready: ' + link + '\n' +
          'Anyone who opens it can view the profile/channel and start a chat or join. ' +
          'Add a message above if you also want a share link.');
      }
    });
    H.copyBtn(function () { return result.value; });
    H.btn('Copy Share Link', function (b) {
      if (!shareResult.value) return H.out('No share link yet. Type a message and generate again.');
      var done = function () {
        var o = b.textContent; b.textContent = 'Copied!';
        setTimeout(function () { b.textContent = o; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareResult.value).then(done).catch(done);
      } else { shareResult.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } done(); }
    }, true);
    H.btn('Open Link to Test', function () {
      if (!result.value) return H.out('Generate a link first, then test it.');
      window.open(result.value, '_blank', 'noopener');
    }, true);
    note(H, 'Note: this tool only builds the link from the username you type — it does not check ' +
      'whether that username exists or belongs to you, so please test the link before sharing it.');
  };

  /* ---------------- 10. Barcode Label Sheet Maker ---------------- */

  TOOLS3['barcode-label-sheet-maker'] = function (H) {
    var name = H.field('Product name', H.inp('text', 'Sample Product', 'Example: Wireless Mouse'));
    var price = H.field('Price (optional, shown as typed)', H.inp('text', 'Rs. 1,499', 'Example: Rs. 1,499 or $9.99'));
    var code = H.field('Barcode code / SKU', H.inp('text', 'SKU-1001', 'Example: SKU-1001'));
    var format = H.field('Barcode type', H.sel([
      ['CODE128', 'CODE128 — letters, numbers and symbols (recommended for SKUs)'],
      ['CODE39', 'CODE39 — uppercase letters, numbers and - . $ / + %'],
      ['EAN13', 'EAN-13 — 12 or 13 digits only'],
      ['UPC', 'UPC-A — 11 or 12 digits only']
    ], 'CODE128'));
    var count = H.field('Number of labels', H.inp('number', '24', 'Example: 24'));
    var cols = H.field('Labels per row', H.sel([
      ['2', '2 per row (large labels)'], ['3', '3 per row'], ['4', '4 per row (small labels)']
    ], '3'));
    var sheet = document.createElement('div');
    sheet.style.cssText = 'display:none;margin:16px 0;border:1px solid #d7e0ee;border-radius:12px;padding:14px;background:#fff';
    H.app.appendChild(sheet);
    var ready = false;

    function buildLabels(forPrint) {
      var n = parseInt(count.value, 10);
      var c = parseInt(cols.value, 10);
      var grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(' + c + ',1fr);gap:10px';
      for (var i = 0; i < n; i++) {
        var label = document.createElement('div');
        label.style.cssText = 'border:1px dashed #b9c7dd;border-radius:8px;padding:10px 8px;' +
          'text-align:center;page-break-inside:avoid;break-inside:avoid;font-family:Arial,sans-serif';
        var title = document.createElement('div');
        title.style.cssText = 'font-weight:700;font-size:15px;color:#0b1f3a;word-break:break-word';
        title.textContent = (name.value || '').trim();
        label.appendChild(title);
        if ((price.value || '').trim()) {
          var p = document.createElement('div');
          p.style.cssText = 'font-size:17px;font-weight:700;color:#0b1f3a;margin:2px 0';
          p.textContent = price.value.trim();
          label.appendChild(p);
        }
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.style.cssText = 'max-width:100%;height:auto';
        label.appendChild(svg);
        grid.appendChild(label);
        // JsBarcode throws on an invalid code for the chosen format.
        JsBarcode(svg, code.value.trim(), {
          format: format.value, displayValue: true,
          height: forPrint ? 52 : 46, width: 1.6, fontSize: 13, margin: 4
        });
      }
      return grid;
    }

    function validate() {
      if (typeof JsBarcode === 'undefined') {
        H.out('The barcode library (JsBarcode) could not be loaded. Please check your internet connection and reload the page.');
        return false;
      }
      if (!(name.value || '').trim()) { H.out('Please enter a product name. Example: Wireless Mouse'); return false; }
      if (!(code.value || '').trim()) { H.out('Please enter a barcode code / SKU. Example: SKU-1001'); return false; }
      var n = parseInt(count.value, 10);
      if (isNaN(n) || n < 1 || n > 200) { H.out('Please enter a label count between 1 and 200. Example: 24.'); return false; }
      var digits = code.value.trim();
      if (format.value === 'EAN13' && !/^\d{12,13}$/.test(digits)) {
        H.out('EAN-13 needs 12 or 13 digits only. Your code is "' + digits +
          '". Either fix the code or choose CODE128 for SKU-style codes.');
        return false;
      }
      if (format.value === 'UPC' && !/^\d{11,12}$/.test(digits)) {
        H.out('UPC-A needs 11 or 12 digits only. Your code is "' + digits +
          '". Either fix the code or choose CODE128 for SKU-style codes.');
        return false;
      }
      return true;
    }

    H.btn('Make Label Sheet', function () {
      if (!validate()) { ready = false; return; }
      try {
        sheet.innerHTML = '';
        sheet.appendChild(buildLabels(false));
        sheet.style.display = 'block';
        ready = true;
        H.out('Label sheet ready: ' + parseInt(count.value, 10) + ' label(s), ' + cols.value +
          ' per row, for "' + name.value.trim() + '". Check the preview, then click Print Label Sheet. ' +
          'Tip: scan one printed label with your phone/barcode app to confirm it reads correctly.');
      } catch (e) {
        ready = false; sheet.style.display = 'none';
        H.out('This code is not valid for ' + format.value + '. Please check the code, ' +
          'or choose CODE128 which accepts most SKU codes.');
      }
    });

    H.btn('Print Label Sheet', function () {
      if (!validate()) return;
      var grid;
      try { grid = buildLabels(true); }
      catch (e) {
        return H.out('This code is not valid for ' + format.value + '. Please check the code, ' +
          'or choose CODE128 which accepts most SKU codes.');
      }
      var w = window.open('', '_blank');
      if (!w) {
        return H.out('Your browser blocked the print window. Please allow pop-ups for this site, ' +
          'or press Ctrl+P and print this page (the preview sheet will be included).');
      }
      w.document.write('<!DOCTYPE html><html><head><title>Barcode Labels — ' +
        H.esc(name.value.trim()) + '</title><style>' +
        '@page{margin:10mm}body{font-family:Arial,sans-serif;margin:0}' +
        '</style></head><body></body></html>');
      w.document.close();
      if (!w.document.body) { return H.out('Print window could not open properly. Please allow pop-ups and try again.'); }
      w.document.body.appendChild(grid);
      w.focus();
      setTimeout(function () { w.print(); }, 250);
      H.out('Print window opened with ' + parseInt(count.value, 10) +
        ' label(s). In the print dialog you can also choose "Save as PDF". ' +
        'Cut along the dashed lines after printing.');
    }, true);
    note(H, 'All labels on the sheet are for the same product, price and code. ' +
      'For shop barcodes that scanners must read at checkout, use the exact code printed by the ' +
      'manufacturer (usually EAN-13 or UPC-A); CODE128 suits your own internal SKUs.');
  };

})();
