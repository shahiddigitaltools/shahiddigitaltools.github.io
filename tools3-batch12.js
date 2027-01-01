// Shahid Digital Tools — Batch 12: calculators, Pakistan money tools, photo frame & QR tools (TOOLS3).
// All run in the browser. QR tools use the QRCode library loaded on the page.
// Pakistan income tax uses FY 2025-26 salaried slabs as an estimate only —
// users are told clearly to verify with the official FBR.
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

  // Pakistani / Indian digit grouping: 12,34,567 (lakh, crore style).
  function groupPK(n) {
    var neg = n < 0;
    var s = String(Math.round(Math.abs(n)));
    if (s.length <= 3) return (neg ? '-' : '') + s;
    var last3 = s.slice(-3);
    var rest = s.slice(0, -3);
    var parts = [];
    while (rest.length > 2) { parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); }
    if (rest) parts.unshift(rest);
    return (neg ? '-' : '') + parts.join(',') + ',' + last3;
  }

  function money(n, dec) {
    var v = Math.abs(n);
    var whole = dec ? Math.floor(v) : Math.round(v);
    var frac = '';
    if (dec) {
      var f = Math.round((v - whole) * 100);
      if (f === 100) { whole += 1; f = 0; }
      frac = '.' + (f < 10 ? '0' : '') + f;
    }
    return (n < 0 ? '-' : '') + groupPK(whole) + frac;
  }

  /* -------- amount in words (lakh / crore system) -------- */

  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
    'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function twoWords(n) {
    if (n < 20) return ONES[n];
    return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  }

  // Whole number -> words in the lakh/crore system. Handles any size by
  // recursing on crore (e.g. 100 crore, 1,000 crore).
  function wordsPK(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'Zero';
    var parts = [];
    if (n >= 10000000) { // crore
      parts.push(wordsPK(Math.floor(n / 10000000)) + ' Crore');
      n = n % 10000000;
    }
    if (n >= 100000) { // lakh
      parts.push(twoWords(Math.floor(n / 100000)) + ' Lakh');
      n = n % 100000;
    }
    if (n >= 1000) {
      parts.push(twoWords(Math.floor(n / 1000)) + ' Thousand');
      n = n % 1000;
    }
    if (n >= 100) {
      parts.push(ONES[Math.floor(n / 100)] + ' Hundred');
      n = n % 100;
    }
    if (n > 0) parts.push(twoWords(n));
    return parts.join(' ');
  }

  // Full cheque-style wording, e.g. "Rupees Twelve Lakh Thirty Four Thousand
  // Five Hundred Sixty Seven Only". Paisa part is added when present.
  function amountWords(amount, opts) {
    opts = opts || {};
    var neg = amount < 0;
    var v = Math.abs(amount);
    var whole = Math.floor(v);
    var paisa = Math.round((v - whole) * 100);
    if (paisa === 100) { whole += 1; paisa = 0; }
    var w = wordsPK(whole);
    if (paisa > 0) w += ' and ' + twoWords(paisa) + ' Paisa';
    if (opts.currency !== false) w = 'Rupees ' + w;
    if (opts.only !== false) w += ' Only';
    return (neg ? 'Minus ' : '') + w;
  }

  /* -------- QR code (page provides the QRCode global) -------- */

  // Returns a Promise for a canvas with a white quiet-zone margin around the QR.
  // Supports the qrcodejs constructor style used on this site, and also the
  // QRCode.toCanvas style if that is what the page loaded.
  function qrCanvas(text, size, dark) {
    return new Promise(function (resolve, reject) {
      if (typeof QRCode === 'undefined') {
        reject(new Error('QR library could not load. Check your internet connection and refresh the page.'));
        return;
      }
      var margin = Math.round(size * 0.06);
      function finish(srcCanvas) {
        var cv = document.createElement('canvas');
        cv.width = size + margin * 2;
        cv.height = size + margin * 2;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(srcCanvas, margin, margin, size, size);
        resolve(cv);
      }
      try {
        if (typeof QRCode.toCanvas === 'function') {
          var c = document.createElement('canvas');
          QRCode.toCanvas(c, text, {
            width: size, margin: 0, errorCorrectionLevel: 'H',
            color: { dark: dark || '#000000', light: '#ffffff' }
          }, function (err) {
            if (err) reject(new Error('This text is too long for a QR code. Please shorten it and try again.'));
            else finish(c);
          });
          return;
        }
        var holder = document.createElement('div');
        holder.style.cssText = 'position:absolute;left:-9999px;top:-9999px';
        document.body.appendChild(holder);
        new QRCode(holder, {
          text: text, width: size, height: size,
          colorDark: dark || '#000000', colorLight: '#ffffff',
          correctLevel: (QRCode.CorrectLevel && QRCode.CorrectLevel.H != null)
            ? QRCode.CorrectLevel.H : undefined
        });
        var c2 = holder.querySelector('canvas');
        if (c2) { finish(c2); holder.remove(); return; }
        var img = holder.querySelector('img');
        if (img) {
          var im = new Image();
          im.onload = function () {
            var c3 = document.createElement('canvas');
            c3.width = size; c3.height = size;
            c3.getContext('2d').drawImage(im, 0, 0, size, size);
            holder.remove(); finish(c3);
          };
          im.onerror = function () {
            holder.remove();
            reject(new Error('Could not create the QR code. Please try again.'));
          };
          im.src = img.src;
          return;
        }
        holder.remove();
        reject(new Error('Could not create the QR code. Please try again.'));
      } catch (e) {
        reject(new Error('This text is too long for a QR code. Please shorten it and try again.'));
      }
    });
  }

  function wrapText(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  function printCanvas(cv, title) {
    var frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(frame);
    var doc = frame.contentWindow.document;
    doc.open();
    doc.write('<!DOCTYPE html><html><head><title>' + title + '</title>' +
      '<style>@page{margin:12mm}body{margin:0;text-align:center}' +
      'img{max-width:100%}</style></head><body>' +
      '<img src="' + cv.toDataURL('image/png') + '"></body></html>');
    doc.close();
    var img = doc.querySelector('img');
    var go = function () {
      frame.contentWindow.focus();
      frame.contentWindow.print();
      setTimeout(function () { frame.remove(); }, 1500);
    };
    if (img.complete) setTimeout(go, 150);
    else img.onload = function () { setTimeout(go, 150); };
  }

  /* ================= 1. Average Calculator ================= */

  TOOLS3['average-calculator'] = function (H) {
    var input = H.field('Numbers (separate with commas, spaces or new lines)',
      H.area('10, 20, 30, 40, 50', 'e.g. 10, 20, 30, 40'));
    var result = '';
    H.btn('Calculate Average', function () {
      var tokens = input.value.split(/[\s,;]+/).filter(Boolean);
      if (!tokens.length) { H.out('Please enter at least one number first.'); return; }
      var nums = [], bad = [];
      tokens.forEach(function (t) {
        var v = Number(t);
        if (isFinite(v)) nums.push(v); else bad.push(t);
      });
      if (!nums.length) {
        H.out('No valid numbers found. Please enter numbers only, e.g. 10, 20, 30.');
        return;
      }
      var sorted = nums.slice().sort(function (a, b) { return a - b; });
      var count = nums.length;
      var sum = nums.reduce(function (a, b) { return a + b; }, 0);
      var mean = sum / count;
      var mid = Math.floor(count / 2);
      var median = count % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      var freq = {}, maxFreq = 0;
      nums.forEach(function (v) {
        freq[v] = (freq[v] || 0) + 1;
        if (freq[v] > maxFreq) maxFreq = freq[v];
      });
      var modes = Object.keys(freq).filter(function (k) { return freq[k] === maxFreq; })
        .map(Number).sort(function (a, b) { return a - b; });
      var modeText = maxFreq === 1
        ? 'No mode (every number appears only once)'
        : modes.map(function (m) { return H.fmt(m, 6); }).join(', ') +
          ' (appears ' + maxFreq + ' times)';
      var min = sorted[0], max = sorted[count - 1];
      result =
        'Mean (average): ' + H.fmt(mean, 6) + '\n' +
        'Median (middle value): ' + H.fmt(median, 6) + '\n' +
        'Mode (most frequent): ' + modeText + '\n' +
        'Range: ' + H.fmt(max - min, 6) + '  (' + H.fmt(min, 6) + ' to ' + H.fmt(max, 6) + ')\n' +
        'Count: ' + count + '\n' +
        'Sum: ' + H.fmt(sum, 6) + '\n' +
        'Sorted numbers: ' + sorted.map(function (v) { return H.fmt(v, 6); }).join(', ') +
        (bad.length ? '\nIgnored (not numbers): ' + bad.join(', ') : '');
      H.out(result);
    });
    H.copyBtn(function () { return result; });
    note(H, 'Mean is the average of all numbers. Median is the middle value after sorting. ' +
      'Mode is the number that appears most often. Range is the largest number minus the smallest.');
  };

  /* ================= 2. Fraction Calculator ================= */

  TOOLS3['fraction-calculator'] = function (H) {
    var n1 = H.field('First fraction — numerator (top number)', H.inp('number', '1', 'e.g. 1'));
    var d1 = H.field('First fraction — denominator (bottom number)', H.inp('number', '2', 'e.g. 2'));
    var op = H.field('Operation', H.sel([
      ['add', 'Add  (+)'], ['sub', 'Subtract  (−)'],
      ['mul', 'Multiply  (×)'], ['div', 'Divide  (÷)']
    ], 'add'));
    var n2 = H.field('Second fraction — numerator (top number)', H.inp('number', '1', 'e.g. 1'));
    var d2 = H.field('Second fraction — denominator (bottom number)', H.inp('number', '3', 'e.g. 3'));
    var result = '';

    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
    function whole(input, label) {
      var v = Number(input.value);
      if (input.value.trim() === '' || !isFinite(v) || Math.floor(v) !== v) {
        throw new Error('Please enter a whole number for ' + label + '.');
      }
      return v;
    }

    H.btn('Calculate', function () {
      var a = whole(n1, 'the first numerator');
      var b = whole(d1, 'the first denominator');
      var c = whole(n2, 'the second numerator');
      var d = whole(d2, 'the second denominator');
      if (b === 0 || d === 0) {
        H.out('Denominator cannot be zero. Please change the bottom number of the fraction.');
        return;
      }
      var num, den, sign;
      if (op.value === 'add') { num = a * d + c * b; den = b * d; sign = '+'; }
      else if (op.value === 'sub') { num = a * d - c * b; den = b * d; sign = '−'; }
      else if (op.value === 'mul') { num = a * c; den = b * d; sign = '×'; }
      else {
        if (c === 0) { H.out('Cannot divide by a fraction that equals zero. Please change the second fraction.'); return; }
        num = a * d; den = b * c; sign = '÷';
      }
      if (den < 0) { den = -den; num = -num; }
      var g = gcd(num, den);
      var sn = num / g, sd = den / g;
      var decimal = sn / sd;
      var mixed = '';
      if (Math.abs(sn) > sd && sd !== 1) {
        var wholePart = Math.trunc(sn / sd);
        var rem = Math.abs(sn) % sd;
        if (rem) mixed = '\nAs a mixed number: ' + wholePart + ' ' + rem + '/' + sd;
      }
      result =
        a + '/' + b + ' ' + sign + ' ' + c + '/' + d + ' = ' +
        (g > 1 ? num + '/' + den + ' = ' : '') + sn + '/' + sd +
        (sd === 1 ? '  (whole number: ' + sn + ')' : '') +
        mixed +
        '\nAs a decimal: ' + H.fmt(decimal, 8) +
        '\nAs a percentage: ' + H.fmt(decimal * 100, 4) + '%';
      H.out(result);
    });
    H.copyBtn(function () { return result; });
    note(H, 'The answer is always simplified to its lowest terms automatically. ' +
      'Example: 1/2 + 1/3 = 5/6.');
  };

  /* ================= 3. Tip Calculator ================= */

  TOOLS3['tip-calculator'] = function (H) {
    var bill = H.field('Bill amount', H.inp('number', '', 'e.g. 2500'));
    var tipPct = H.field('Tip percentage (%)', H.inp('number', '10', 'e.g. 10'));
    [5, 10, 15, 20].forEach(function (p) {
      H.btn(p + '% tip', function () { tipPct.value = p; }, true);
    });
    var people = H.field('Number of people sharing the bill', H.inp('number', '1', 'e.g. 4'));
    var currency = H.field('Currency symbol', H.sel([
      ['Rs ', 'Rs (Pakistani Rupee)'], ['$ ', '$ (US Dollar)'],
      ['£ ', '£ (British Pound)'], ['€ ', '€ (Euro)'], ['', 'No symbol']
    ], 'Rs '));
    var roundUp = H.field('Round the total up to the nearest 10', H.inp('checkbox'));
    var result = '';
    H.btn('Calculate Tip', function () {
      var b = H.num(bill, NaN);
      if (isNaN(b) || b < 0) { H.out('Please enter the bill amount first (0 or more).'); return; }
      var t = H.num(tipPct, NaN);
      if (isNaN(t) || t < 0) { H.out('Please enter a tip percentage (0 or more).'); return; }
      var p = Math.floor(H.num(people, NaN));
      if (isNaN(p) || p < 1) { H.out('Number of people must be at least 1.'); return; }
      var cur = currency.value;
      var tip = b * t / 100;
      var total = b + tip;
      var roundedNote = '';
      if (roundUp.checked && total % 10 !== 0) {
        var rounded = Math.ceil(total / 10) * 10;
        roundedNote = '\nTotal rounded up: ' + cur + money(rounded, true) +
          ' (extra ' + cur + money(rounded - total, true) + ' added to the tip)';
        tip += rounded - total;
        total = rounded;
      }
      result =
        'Bill amount: ' + cur + money(b, true) + '\n' +
        'Tip (' + H.fmt(t) + '%): ' + cur + money(tip, true) + '\n' +
        'Total to pay: ' + cur + money(total, true) + roundedNote + '\n' +
        'Per person (' + p + (p === 1 ? ' person' : ' people') + '): ' + cur + money(total / p, true) +
        (p > 1 ? '\nTip per person: ' + cur + money(tip / p, true) : '');
      H.out(result);
    });
    H.copyBtn(function () { return result; });
    note(H, 'Use the quick tip buttons (5%, 10%, 15%, 20%) or type any percentage. ' +
      'The total is split equally between everyone.');
  };

  /* ================= 4. Income Tax Calculator Pakistan ================= */

  // FY 2025-26 salaried slabs (annual taxable salary, PKR).
  var TAX_SLABS = [
    { from: 0,       to: 600000,   rate: 0,  base: 0,      label: 'Up to Rs 600,000' },
    { from: 600000,  to: 1200000,  rate: 1,  base: 0,      label: 'Rs 600,001 – Rs 1,200,000' },
    { from: 1200000, to: 2200000,  rate: 11, base: 6000,   label: 'Rs 1,200,001 – Rs 2,200,000' },
    { from: 2200000, to: 3200000,  rate: 23, base: 116000, label: 'Rs 2,200,001 – Rs 3,200,000' },
    { from: 3200000, to: 4100000,  rate: 30, base: 346000, label: 'Rs 3,200,001 – Rs 4,100,000' },
    { from: 4100000, to: Infinity, rate: 35, base: 616000, label: 'Above Rs 4,100,000' }
  ];

  function taxFor(annual) {
    for (var i = 0; i < TAX_SLABS.length; i++) {
      var s = TAX_SLABS[i];
      if (annual <= s.to) {
        return { tax: s.base + (annual - s.from) * s.rate / 100, slab: s, index: i };
      }
    }
    var last = TAX_SLABS[TAX_SLABS.length - 1];
    return { tax: last.base + (annual - last.from) * last.rate / 100, slab: last, index: TAX_SLABS.length - 1 };
  }

  TOOLS3['income-tax-calculator-pakistan'] = function (H) {
    var amount = H.field('Salary amount (PKR)', H.inp('number', '', 'e.g. 150000'));
    var period = H.field('This salary is', H.sel([
      ['monthly', 'Monthly salary'], ['annual', 'Annual (yearly) salary']
    ], 'monthly'));
    var tableBox = document.createElement('div');
    tableBox.style.cssText = 'margin-top:18px;overflow-x:auto';
    H.app.appendChild(tableBox);

    function slabTable(activeIndex) {
      var rows = TAX_SLABS.map(function (s, i) {
        var formula = s.rate === 0
          ? 'No tax'
          : (s.base ? 'Rs ' + groupPK(s.base) + ' + ' : '') + s.rate + '% of amount above Rs ' + groupPK(s.from);
        var bg = i === activeIndex ? 'background:#fff1e0;font-weight:700' : '';
        return '<tr style="' + bg + '">' +
          '<td style="padding:8px 10px;border:1px solid #d7e0ee">' + H.esc(s.label) + '</td>' +
          '<td style="padding:8px 10px;border:1px solid #d7e0ee">' + H.esc(formula) + '</td></tr>';
      }).join('');
      return '<h3 style="margin:0 0 8px;color:#0b1f3a;font-size:16px">' +
        'Pakistan salaried income tax slabs (FY 2025-26, estimate)</h3>' +
        '<table style="border-collapse:collapse;width:100%;font-size:14px;color:#22344f">' +
        '<tr style="background:#0b1f3a;color:#fff">' +
        '<th style="padding:8px 10px;text-align:left">Annual taxable salary</th>' +
        '<th style="padding:8px 10px;text-align:left">Tax</th></tr>' + rows + '</table>';
    }
    tableBox.innerHTML = slabTable(-1);

    H.btn('Calculate Tax', function () {
      var v = H.num(amount, NaN);
      if (isNaN(v) || v < 0) { H.out('Please enter your salary amount first (0 or more).'); return; }
      var annual = period.value === 'monthly' ? v * 12 : v;
      var r = taxFor(annual);
      var tax = Math.max(0, r.tax);
      var eff = annual > 0 ? tax / annual * 100 : 0;
      tableBox.innerHTML = slabTable(r.index);
      H.out(
        'Annual salary: Rs ' + money(annual) + '\n' +
        'Tax slab: ' + r.slab.label + (r.slab.rate ? ' (' + r.slab.rate + '% marginal rate)' : ' (no tax)') + '\n' +
        'Estimated annual tax: Rs ' + money(tax) + '\n' +
        'Estimated monthly tax deduction: Rs ' + money(tax / 12) + '\n' +
        'Take-home salary (monthly): Rs ' + money(annual / 12 - tax / 12) + '\n' +
        'Take-home salary (annual): Rs ' + money(annual - tax) + '\n' +
        'Effective tax rate: ' + H.fmt(eff) + '% of salary\n\n' +
        'Note: This is an estimate for salaried income only, using FY 2025-26 slabs. ' +
        'It does not include surcharge, rebates, allowances, tax credits or other income. ' +
        'Please verify the current slabs and your exact tax with the official FBR (Federal Board of Revenue) before filing or making any payment decision.'
      );
    });
    note(H, 'Your slab is highlighted in the table after calculation. ' +
      'Always verify with the official FBR — tax rules can change with each budget.');
  };

  /* ================= 5. Amount in Words Pakistan ================= */

  TOOLS3['amount-in-words-pakistan'] = function (H) {
    var amount = H.field('Amount (PKR)', H.inp('number', '', 'e.g. 1234567'));
    var style = H.field('Wording style', H.sel([
      ['cheque', 'Cheque style — "Rupees ... Only"'],
      ['plain', 'Plain words only'],
      ['rupees', 'With "Rupees" (no "Only")']
    ], 'cheque'));
    var result = '';
    H.btn('Convert to Words', function () {
      var v = H.num(amount, NaN);
      if (isNaN(v)) { H.out('Please enter an amount first, e.g. 1234567.'); return; }
      if (v < 0) { H.out('Please enter a positive amount. Negative amounts are not used on cheques.'); return; }
      var words = amountWords(v, {
        currency: style.value !== 'plain',
        only: style.value === 'cheque'
      });
      result = 'Rs ' + money(v, v % 1 !== 0) + '\n' + words;
      H.out(result);
    });
    H.copyBtn(function () { return result ? result.split('\n')[1] : ''; });
    note(H, 'Uses the Pakistani lakh / crore system. Example: 12,34,567 = ' +
      '"Rupees Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven Only". ' +
      'Paisa is added automatically when you enter decimals, e.g. 1500.50.');
  };

  /* ================= 6. Cheque Writer ================= */

  TOOLS3['cheque-writer'] = function (H) {
    var bank = H.field('Bank name', H.inp('text', '', 'e.g. Meezan Bank'));
    var branch = H.field('Branch (optional)', H.inp('text', '', 'e.g. Main Branch, Faisalabad'));
    var payee = H.field('Pay to (payee name)', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var amount = H.field('Amount (PKR)', H.inp('number', '', 'e.g. 50000'));
    var date = H.field('Date', H.inp('date', new Date().toISOString().slice(0, 10)));
    var chequeNo = H.field('Cheque number (optional)', H.inp('text', '', 'e.g. 12345678'));
    var accountTitle = H.field('Account title / signature name (optional)', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var crossed = H.field('Add "Account Payee Only" crossing', H.inp('checkbox'));
    crossed.checked = true;
    var lastCanvas = null;

    function drawCheque() {
      var amt = H.num(amount, NaN);
      if (!bank.value.trim()) throw new Error('Please enter the bank name first.');
      if (!payee.value.trim()) throw new Error('Please enter the payee name (who the cheque is paid to).');
      if (isNaN(amt) || amt <= 0) throw new Error('Please enter a valid amount (more than 0).');
      var cv = document.createElement('canvas');
      cv.width = 1700; cv.height = 760;
      var ctx = cv.getContext('2d');
      // paper
      ctx.fillStyle = '#fdfdf8'; ctx.fillRect(0, 0, cv.width, cv.height);
      var grad = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      grad.addColorStop(0, 'rgba(11,31,58,0.05)');
      grad.addColorStop(0.5, 'rgba(249,115,22,0.04)');
      grad.addColorStop(1, 'rgba(11,31,58,0.07)');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, cv.width - 28, cv.height - 28);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, cv.width - 52, cv.height - 52);
      // bank header
      ctx.fillStyle = '#0b1f3a'; ctx.textAlign = 'left';
      ctx.font = 'bold 54px Arial, sans-serif';
      ctx.fillText(bank.value.trim(), 70, 110);
      if (branch.value.trim()) {
        ctx.font = '30px Arial, sans-serif'; ctx.fillStyle = '#42526b';
        ctx.fillText(branch.value.trim(), 72, 156);
      }
      // date boxes
      var d = date.value ? date.value.replace(/-/g, '') : ''; // YYYYMMDD
      var ddmmyyyy = d.length === 8 ? d.slice(6, 8) + d.slice(4, 6) + d.slice(0, 4) : '';
      ctx.font = 'bold 26px Arial, sans-serif'; ctx.fillStyle = '#0b1f3a';
      ctx.textAlign = 'right';
      ctx.fillText('Date  D D M M Y Y Y Y', cv.width - 70, 84);
      ctx.textAlign = 'center';
      var bw = 46, startX = cv.width - 70 - bw * 8;
      for (var i = 0; i < 8; i++) {
        ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 2;
        ctx.strokeRect(startX + i * bw, 100, bw - 4, 56);
        ctx.font = 'bold 34px Arial, sans-serif'; ctx.fillStyle = '#12263f';
        if (ddmmyyyy[i]) ctx.fillText(ddmmyyyy[i], startX + i * bw + (bw - 4) / 2, 140);
      }
      // payee line
      ctx.textAlign = 'left'; ctx.fillStyle = '#0b1f3a';
      ctx.font = 'bold 32px Arial, sans-serif';
      ctx.fillText('Pay', 70, 262);
      ctx.font = '40px Arial, sans-serif'; ctx.fillStyle = '#12263f';
      ctx.fillText(payee.value.trim(), 150, 262);
      ctx.strokeStyle = '#8aa0bd'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(145, 278); ctx.lineTo(cv.width - 70, 278); ctx.stroke();
      ctx.font = '26px Arial, sans-serif'; ctx.fillStyle = '#42526b';
      ctx.fillText('or bearer', cv.width - 220, 312);
      // amount in words
      ctx.fillStyle = '#0b1f3a'; ctx.font = 'bold 32px Arial, sans-serif';
      ctx.fillText('Rupees', 70, 392);
      ctx.font = '38px Arial, sans-serif'; ctx.fillStyle = '#12263f';
      var words = amountWords(amt, { currency: false, only: true });
      var lines = wrapText(ctx, words, cv.width - 330);
      lines.slice(0, 2).forEach(function (ln, idx) {
        ctx.fillText(ln, 230, 392 + idx * 58);
        ctx.strokeStyle = '#8aa0bd';
        ctx.beginPath(); ctx.moveTo(225, 408 + idx * 58); ctx.lineTo(cv.width - 70, 408 + idx * 58); ctx.stroke();
      });
      // amount in figures box
      var boxY = 520;
      ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 3;
      ctx.strokeRect(cv.width - 560, boxY, 490, 92);
      ctx.fillStyle = '#0b1f3a'; ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText('Rs', cv.width - 535, boxY + 60);
      ctx.textAlign = 'right'; ctx.font = 'bold 46px Arial, sans-serif'; ctx.fillStyle = '#12263f';
      ctx.fillText(money(amt, amt % 1 !== 0) + (amt % 1 === 0 ? '/-' : ''), cv.width - 95, boxY + 62);
      ctx.textAlign = 'left';
      // crossing
      if (crossed.checked) {
        ctx.save();
        ctx.translate(120, 70); ctx.rotate(-0.42);
        ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-90, -34); ctx.lineTo(230, -34); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-90, 34); ctx.lineTo(230, 34); ctx.stroke();
        ctx.fillStyle = '#0b1f3a'; ctx.font = 'bold 30px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ACCOUNT PAYEE ONLY', 70, 10);
        ctx.restore();
      }
      // footer: cheque no + signature
      ctx.fillStyle = '#42526b'; ctx.font = '28px Arial, sans-serif'; ctx.textAlign = 'left';
      if (chequeNo.value.trim()) ctx.fillText('Cheque No: ' + chequeNo.value.trim(), 70, cv.height - 70);
      ctx.strokeStyle = '#8aa0bd'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cv.width - 560, cv.height - 110); ctx.lineTo(cv.width - 70, cv.height - 110); ctx.stroke();
      ctx.fillStyle = '#42526b'; ctx.font = '26px Arial, sans-serif';
      ctx.fillText('Signature', cv.width - 560, cv.height - 70);
      if (accountTitle.value.trim()) {
        ctx.textAlign = 'right'; ctx.fillStyle = '#12263f'; ctx.font = '30px Arial, sans-serif';
        ctx.fillText(accountTitle.value.trim(), cv.width - 70, cv.height - 70);
        ctx.textAlign = 'left';
      }
      return cv;
    }

    H.btn('Create Cheque Design', function () {
      lastCanvas = drawCheque();
      H.preview(lastCanvas);
      H.out('Cheque design is ready. Amount in words: ' +
        amountWords(H.num(amount, 0)) +
        '\nDownload it as PNG or print it below.');
    });
    H.btn('Download PNG', function () {
      if (!lastCanvas) lastCanvas = drawCheque();
      H.preview(lastCanvas);
      H.canvasDL(lastCanvas, 'cheque-design.png');
    }, true);
    H.btn('Print Cheque', function () {
      if (!lastCanvas) lastCanvas = drawCheque();
      H.preview(lastCanvas);
      printCanvas(lastCanvas, 'Cheque');
    }, true);
    note(H, 'This creates a cheque-style design / filling preview with the amount written ' +
      'in words and figures. For an actual payment, always use your bank\'s official cheque ' +
      'leaf and sign it yourself — a printed design is not a bank cheque.');
  };

  /* ================= 7. Rent Affordability Calculator ================= */

  TOOLS3['rent-affordability-calculator'] = function (H) {
    var income = H.field('Monthly income (take-home, PKR)', H.inp('number', '', 'e.g. 120000'));
    var debts = H.field('Monthly debts / fixed payments (optional, PKR)', H.inp('number', '', 'e.g. 10000'));
    var pct = H.field('Rent rule', H.sel([
      ['25', '25% of income (very safe)'],
      ['30', '30% of income (standard rule)'],
      ['35', '35% of income (tight)'],
      ['40', '40% of income (risky)']
    ], '30'));
    var currentRent = H.field('Rent you are considering (optional, PKR)', H.inp('number', '', 'e.g. 35000'));
    var result = '';
    H.btn('Calculate Affordable Rent', function () {
      var inc = H.num(income, NaN);
      if (isNaN(inc) || inc <= 0) { H.out('Please enter your monthly take-home income first.'); return; }
      var debt = Math.max(0, H.num(debts, 0));
      var p = Number(pct.value);
      var maxRent = inc * p / 100;
      // Common landlord rule: rent + debts should stay under ~36% of income.
      var debtAdjusted = Math.max(0, inc * 0.36 - debt);
      var recommended = Math.min(maxRent, debt > 0 ? debtAdjusted : maxRent);
      var lines = [
        'Monthly income: Rs ' + money(inc),
        'Maximum rent at ' + p + '% rule: Rs ' + money(maxRent) + ' / month',
        'Maximum rent per year: Rs ' + money(maxRent * 12)
      ];
      if (debt > 0) {
        lines.push('After monthly debts of Rs ' + money(debt) +
          ', a safer rent is: Rs ' + money(recommended) + ' / month');
      }
      lines.push('Money left after rent: Rs ' + money(inc - recommended - debt) + ' / month');
      lines.push('Suggested budget split (50/30/20): needs Rs ' + money(inc * 0.5) +
        ', wants Rs ' + money(inc * 0.3) + ', savings Rs ' + money(inc * 0.2));
      var rent = H.num(currentRent, NaN);
      if (!isNaN(rent) && rent > 0) {
        var rentPct = rent / inc * 100;
        var verdict = rentPct <= 30
          ? 'This rent looks affordable (within the 30% rule).'
          : rentPct <= 40
            ? 'This rent is on the higher side. Budget carefully for bills, food and savings.'
            : 'This rent is likely too high for this income. It may leave too little for other expenses and savings.';
        lines.push('');
        lines.push('Rent you are considering: Rs ' + money(rent) +
          ' = ' + H.fmt(rentPct, 1) + '% of your income.');
        lines.push(verdict);
      }
      result = lines.join('\n');
      H.out(result);
    });
    H.copyBtn(function () { return result; });
    note(H, 'The standard rule is to spend no more than 30% of your monthly take-home ' +
      'income on rent. Remember to also budget for utility bills, maintenance and advance/deposit.');
  };

  /* ================= 8. Photo Frame Maker ================= */

  TOOLS3['photo-frame-maker'] = function (H) {
    var file = H.field('Choose a photo', H.fileIn('image/*'));
    var style = H.field('Frame design', H.sel([
      ['classic', 'Classic (double border + corners)'],
      ['modern', 'Modern (thick border, clean line)'],
      ['polaroid', 'Polaroid (white, wide bottom)'],
      ['floral', 'Floral corners'],
      ['wood', 'Wooden frame']
    ], 'classic'));
    var color = H.field('Frame colour', H.inp('color', '#0b1f3a'));
    var width = H.field('Frame thickness', H.inp('range', '60'));
    width.min = 16; width.max = 160; width.step = 4;
    var caption = H.field('Caption text (optional)', H.inp('text', '', 'e.g. Family Trip 2026'));
    var captionColor = H.field('Caption colour', H.inp('color', '#ffffff'));
    var lastCanvas = null;

    function drawFrame(img) {
      var t = Number(width.value) || 60;
      var scale = Math.min(1100 / img.naturalWidth, 1100 / img.naturalHeight, 1);
      var iw = Math.max(50, Math.round(img.naturalWidth * scale));
      var ih = Math.max(50, Math.round(img.naturalHeight * scale));
      var isPolaroid = style.value === 'polaroid';
      var bottom = isPolaroid ? Math.round(t * 2.4) : t;
      var capH = (!isPolaroid && caption.value.trim()) ? 96 : 0;
      var cv = document.createElement('canvas');
      cv.width = iw + t * 2;
      cv.height = ih + t + bottom + capH;
      var ctx = cv.getContext('2d');
      var frameColor = isPolaroid ? '#ffffff' : color.value;

      // frame background
      if (style.value === 'wood') {
        var g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
        g.addColorStop(0, '#8a5a2b'); g.addColorStop(0.5, '#6f451d'); g.addColorStop(1, '#8a5a2b');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = frameColor;
      }
      ctx.fillRect(0, 0, cv.width, cv.height);

      if (style.value === 'wood') {
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
        for (var y = 8; y < cv.height; y += 14) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y + 6); ctx.stroke();
        }
      }

      // photo
      ctx.drawImage(img, t, t, iw, ih);

      // inner decoration
      if (style.value === 'classic') {
        ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 5;
        ctx.strokeRect(t - 12, t - 12, iw + 24, ih + 24);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, cv.width - 20, cv.height - capH - 20);
        // corner squares
        ctx.fillStyle = '#f5c542';
        var cs = Math.min(34, t - 6);
        [[8, 8], [cv.width - 8 - cs, 8], [8, cv.height - capH - 8 - cs],
         [cv.width - 8 - cs, cv.height - capH - 8 - cs]].forEach(function (pos) {
          ctx.fillRect(pos[0], pos[1], cs, cs);
        });
      } else if (style.value === 'modern') {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
        ctx.strokeRect(t - 10, t - 10, iw + 20, ih + 20);
      } else if (style.value === 'floral') {
        var corners = [[t / 2, t / 2], [cv.width - t / 2, t / 2],
          [t / 2, cv.height - capH - t / 2], [cv.width - t / 2, cv.height - capH - t / 2]];
        corners.forEach(function (c) {
          for (var i = 0; i < 6; i++) {
            var ang = i * Math.PI / 3;
            ctx.fillStyle = i % 2 ? '#f9a8d4' : '#f472b6';
            ctx.beginPath();
            ctx.arc(c[0] + Math.cos(ang) * t * 0.26, c[1] + Math.sin(ang) * t * 0.26,
              Math.max(7, t * 0.17), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(6, t * 0.15), 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
        ctx.strokeRect(t - 8, t - 8, iw + 16, ih + 16);
      } else if (style.value === 'polaroid') {
        ctx.strokeStyle = '#d7e0ee'; ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, cv.width - 2, cv.height - 2);
      }

      // caption
      if (caption.value.trim()) {
        ctx.textAlign = 'center';
        if (isPolaroid) {
          ctx.fillStyle = '#22344f';
          ctx.font = 'italic bold 44px Georgia, serif';
          ctx.fillText(caption.value.trim(), cv.width / 2, t + ih + bottom / 2 + 16, cv.width - 60);
        } else {
          ctx.fillStyle = captionColor.value;
          ctx.font = 'bold 42px Arial, sans-serif';
          ctx.fillText(caption.value.trim(), cv.width / 2, cv.height - 34, cv.width - 60);
        }
      }
      return cv;
    }

    async function make() {
      var f = file.files && file.files[0];
      if (!f) throw new Error('Please choose a photo first.');
      var img = await H.loadImg(f);
      lastCanvas = drawFrame(img);
      H.preview(lastCanvas);
      return lastCanvas;
    }

    H.btn('Make Framed Photo', async function () {
      await make();
      H.out('Your framed photo is ready (' + lastCanvas.width + ' × ' + lastCanvas.height +
        ' px). Change the design, colour or thickness and make it again, or download it as PNG.');
    });
    H.btn('Download PNG', async function () {
      var cv = lastCanvas || await make();
      H.canvasDL(cv, 'framed-photo.png');
    }, true);
    note(H, 'Your photo stays on your device — nothing is uploaded. ' +
      'Polaroid style ignores the frame colour and always uses a white frame.');
  };

  /* ================= 9. QR Code with Logo ================= */

  TOOLS3['qr-code-with-logo'] = function (H) {
    var text = H.field('Text or website link (URL)', H.inp('text', '', 'e.g. https://example.com'));
    var logoFile = H.field('Logo image for the centre (optional)', H.fileIn('image/*'));
    var sizeSel = H.field('QR size', H.sel([
      ['512', '512 × 512 px'], ['800', '800 × 800 px (recommended)'], ['1024', '1024 × 1024 px']
    ], '800'));
    var dark = H.field('QR colour', H.inp('color', '#000000'));
    var logoSize = H.field('Logo size', H.sel([
      ['0.16', 'Small'], ['0.20', 'Medium (recommended)'], ['0.24', 'Large']
    ], '0.20'));
    var lastCanvas = null;

    async function make() {
      var t = text.value.trim();
      if (!t) throw new Error('Please enter the text or website link first.');
      var size = Number(sizeSel.value);
      var cv = await qrCanvas(t, size, dark.value);
      var f = logoFile.files && logoFile.files[0];
      if (f) {
        var img = await H.loadImg(f);
        var ctx = cv.getContext('2d');
        var box = Math.round(cv.width * Number(logoSize.value));
        var pad = Math.round(box * 0.14);
        var x = (cv.width - box) / 2, y = (cv.height - box) / 2;
        // white rounded backing so the logo stays readable
        ctx.fillStyle = '#ffffff';
        var r = Math.round(box * 0.16);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + box, y, x + box, y + box, r);
        ctx.arcTo(x + box, y + box, x, y + box, r);
        ctx.arcTo(x, y + box, x, y, r);
        ctx.arcTo(x, y, x + box, y, r);
        ctx.closePath(); ctx.fill();
        // logo fitted inside (cover, centred, clipped to rounded box)
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + pad, y + pad, box - pad * 2, box - pad * 2);
        ctx.clip();
        var inner = box - pad * 2;
        var s = Math.max(inner / img.naturalWidth, inner / img.naturalHeight);
        var w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.drawImage(img, x + pad + (inner - w) / 2, y + pad + (inner - h) / 2, w, h);
        ctx.restore();
      }
      lastCanvas = cv;
      H.preview(cv);
      return cv;
    }

    H.btn('Create QR Code', async function () {
      var hadLogo = !!(logoFile.files && logoFile.files[0]);
      await make();
      H.out('QR code is ready' + (hadLogo ? ' with your logo in the centre.' : '.') +
        ' Please scan it with your phone camera to test it before printing or sharing.' +
        (hadLogo ? ' If it does not scan, choose a smaller logo size.' : ''));
    });
    H.btn('Download PNG', async function () {
      var cv = lastCanvas || await make();
      H.canvasDL(cv, 'qr-code-with-logo.png');
    }, true);
    note(H, 'High error-correction is used so the QR still scans with a logo in the centre. ' +
      'Keep the logo small or medium, and always test-scan before printing.');
  };

  /* ================= 10. vCard QR Generator ================= */

  TOOLS3['vcard-qr-generator'] = function (H) {
    var name = H.field('Full name', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var phone = H.field('Phone number', H.inp('tel', '', 'e.g. +92 300 1234567'));
    var email = H.field('Email (optional)', H.inp('email', '', 'e.g. name@example.com'));
    var company = H.field('Company / organisation (optional)', H.inp('text', '', 'e.g. Shahid Digital Designs'));
    var job = H.field('Job title (optional)', H.inp('text', '', 'e.g. Web Designer'));
    var website = H.field('Website (optional)', H.inp('text', '', 'e.g. https://example.com'));
    var address = H.field('Address (optional)', H.inp('text', '', 'e.g. Faisalabad, Pakistan'));
    var lastCanvas = null, lastVCard = '';

    function escV(s) {
      return String(s || '').trim()
        .replace(/\\/g, '\\\\').replace(/;/g, '\\;')
        .replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    }

    function buildVCard() {
      if (!name.value.trim()) throw new Error('Please enter your full name first.');
      if (!phone.value.trim() && !email.value.trim()) {
        throw new Error('Please enter at least a phone number or an email address.');
      }
      var parts = name.value.trim().split(/\s+/);
      var last = parts.length > 1 ? parts[parts.length - 1] : '';
      var first = parts.slice(0, parts.length > 1 ? -1 : 1).join(' ');
      var lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:' + escV(name.value),
        'N:' + escV(last) + ';' + escV(first) + ';;;'
      ];
      if (company.value.trim()) lines.push('ORG:' + escV(company.value));
      if (job.value.trim()) lines.push('TITLE:' + escV(job.value));
      if (phone.value.trim()) lines.push('TEL;TYPE=CELL:' + escV(phone.value));
      if (email.value.trim()) lines.push('EMAIL;TYPE=INTERNET:' + escV(email.value));
      if (website.value.trim()) {
        var url = website.value.trim();
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        lines.push('URL:' + escV(url));
      }
      if (address.value.trim()) lines.push('ADR;TYPE=WORK:;;' + escV(address.value) + ';;;;');
      lines.push('END:VCARD');
      return lines.join('\r\n');
    }

    async function make() {
      lastVCard = buildVCard();
      lastCanvas = await qrCanvas(lastVCard, 800, '#000000');
      H.preview(lastCanvas);
      return lastCanvas;
    }

    H.btn('Create vCard QR Code', async function () {
      await make();
      H.out('vCard QR code is ready for ' + name.value.trim() +
        '. Anyone who scans it can save your contact details to their phone. ' +
        'Please test-scan it with your phone camera before printing or sharing.');
    });
    H.btn('Download QR PNG', async function () {
      var cv = lastCanvas || await make();
      H.canvasDL(cv, 'vcard-qr-code.png');
    }, true);
    H.btn('Download .vcf Contact File', function () {
      var vcf = buildVCard();
      H.dlText('contact.vcf', vcf, 'text/vcard;charset=utf-8');
    }, true);
    H.copyBtn(function () { return lastVCard || buildVCard(); });
    note(H, 'Only the fields you fill in are included. Your details are turned into a ' +
      'standard vCard inside the QR code on your device — nothing is uploaded.');
  };
})();
