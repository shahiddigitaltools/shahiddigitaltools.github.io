// Shahid Digital Tools — Batch 3 (20 tools). All run in the browser; no data is uploaded.
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {
var TOOLS3 = window.TOOLS3;
function note(H, text) {
  var p = document.createElement('p');
  p.textContent = text;
  p.style.cssText = 'margin:10px 0;line-height:1.6;color:#44546a';
  H.app.appendChild(p);
  return p;
}
function isNum(v) { return v !== '' && v != null && isFinite(parseFloat(v)); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function fmtDate(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function prettyDate(d) {
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function parseDateInput(v) {
  if (!v) return null;
  var p = v.split('-');
  if (p.length !== 3) return null;
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  if (isNaN(d.getTime()) || d.getFullYear() !== +p[0] || d.getMonth() !== +p[1] - 1 || d.getDate() !== +p[2]) return null;
  return d;
}
function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function slider(H, label, min, max, val, step) {
  var i = H.inp('range', val);
  i.min = min; i.max = max; i.step = step || 1;
  i.style.width = '100%';
  var lab = label + ': ' + val;
  var f = H.field(lab, i);
  // Keep the visible label in sync: field() wraps label+input; find the label element.
  var wrap = f.parentNode;
  var l = wrap ? wrap.querySelector('label') : null;
  i.addEventListener('input', function () { if (l) l.textContent = label + ': ' + i.value; });
  return i;
}
function parseDelimited(text) {
  // Rows separated by new lines; cells by tab, comma or | (auto-detected per line set).
  var lines = (text || '').split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
  if (!lines.length) return [];
  var delim = '\t';
  if (lines[0].indexOf('\t') < 0) delim = lines[0].indexOf('|') >= 0 ? '|' : ',';
  return lines.map(function (l) {
    var cells = l.split(delim).map(function (c) { return c.trim(); });
    if (delim === '|') {
      if (cells.length && cells[0] === '') cells.shift();
      if (cells.length && cells[cells.length - 1] === '') cells.pop();
    }
    return cells;
  });
}
function parseCSV(text) {
  var rows = [], row = [], cur = '', inQ = false, i, c;
  text = (text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (i = 0; i < text.length; i++) {
    c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { return !(r.length === 1 && r[0] === ''); });
}
function toCSV(rows) {
  return rows.map(function (r) {
    return r.map(function (c) {
      c = c == null ? '' : '' + c;
      return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
    }).join(',');
  }).join('\n');
}

/* ---------------- 1. GPA / Percentage Converter ---------------- */
TOOLS3['gpa-percentage-converter'] = function (H) {
  var mode = H.field('Convert', H.sel([['gpa2pct', 'GPA to Percentage'], ['pct2gpa', 'Percentage to GPA']], 'gpa2pct'));
  var scale = H.field('GPA scale', H.sel([['4', '4.0 scale'], ['5', '5.0 scale']], '4'));
  var val = H.field('Value', H.inp('number', '', 'Example: 3.5  (or 87.5 for percentage)'));
  note(H, 'Formula used: Percentage = (GPA / Scale) x 100, and GPA = (Percentage / 100) x Scale. Some universities use a different conversion (for example GPA x 9.5, or a grade table), so always check your institution\u2019s official rule.');
  H.btn('Convert', function () {
    if (!isNum(val.value)) return H.out('Please enter a number first. Example: 3.5 for GPA, or 87.5 for percentage.');
    var v = parseFloat(val.value), s = parseFloat(scale.value);
    if (mode.value === 'gpa2pct') {
      if (v < 0 || v > s) return H.out('GPA must be between 0 and ' + s.toFixed(1) + ' on this scale. You entered ' + v + '.');
      H.out('GPA ' + H.fmt(v, 2) + ' / ' + s.toFixed(1) + '  =  ' + H.fmt(v / s * 100, 2) + '%\n\nFormula: (' + v + ' / ' + s.toFixed(1) + ') x 100 = ' + H.fmt(v / s * 100, 2) + '%');
    } else {
      if (v < 0 || v > 100) return H.out('Percentage must be between 0 and 100. You entered ' + v + '.');
      H.out(H.fmt(v, 2) + '%  =  GPA ' + H.fmt(v / 100 * s, 2) + ' / ' + s.toFixed(1) + '\n\nFormula: (' + v + ' / 100) x ' + s.toFixed(1) + ' = ' + H.fmt(v / 100 * s, 2));
    }
  });
};

/* ---------------- 2. Ideal Weight Calculator ---------------- */
TOOLS3['ideal-weight-calculator'] = function (H) {
  var gender = H.field('Gender', H.sel([['male', 'Male'], ['female', 'Female']], 'male'));
  var unit = H.field('Height unit', H.sel([['cm', 'Centimetres (cm)'], ['in', 'Inches (total)']], 'cm'));
  var height = H.field('Height', H.inp('number', '', 'Example: 170 cm  (or 67 inches)'));
  note(H, 'Uses the Devine and Hamwi formulas. These are rough estimates for adults only and do not account for muscle, age or body frame.');
  H.btn('Calculate Ideal Weight', function () {
    if (!isNum(height.value)) return H.out('Please enter your height first. Example: 170 (cm).');
    var inches = unit.value === 'cm' ? parseFloat(height.value) / 2.54 : parseFloat(height.value);
    if (inches < 48 || inches > 96) return H.out('Please enter a realistic adult height (about 122-244 cm / 48-96 inches).');
    var over = inches - 60, male = gender.value === 'male';
    var devine = (male ? 50 : 45.5) + 2.3 * over;
    var hamwi = (male ? 48 : 45.5) + (male ? 2.7 : 2.2) * over;
    var lo = Math.min(devine, hamwi), hi = Math.max(devine, hamwi);
    H.out('Height: ' + H.fmt(inches * 2.54, 1) + ' cm (' + H.fmt(inches, 1) + ' inches)\n' +
      'Devine formula: ' + H.fmt(devine, 1) + ' kg (' + H.fmt(devine * 2.20462, 1) + ' lb)\n' +
      'Hamwi formula: ' + H.fmt(hamwi, 1) + ' kg (' + H.fmt(hamwi * 2.20462, 1) + ' lb)\n' +
      'Suggested range (both formulas, +/- 10%): ' + H.fmt(lo * 0.9, 1) + ' - ' + H.fmt(hi * 1.1, 1) + ' kg\n\n' +
      'Disclaimer: This is an estimate only, not medical advice. Please consult a doctor or dietitian for personal guidance.');
  });
};

/* ---------------- 3. Body Fat Calculator (US Navy) ---------------- */
TOOLS3['body-fat-calculator'] = function (H) {
  var gender = H.field('Gender', H.sel([['male', 'Male'], ['female', 'Female']], 'male'));
  var height = H.field('Height (cm)', H.inp('number', '', 'Example: 170'));
  var neck = H.field('Neck circumference (cm)', H.inp('number', '', 'Example: 38'));
  var waist = H.field('Waist circumference (cm)', H.inp('number', '', 'Example: 85 — measure at the navel'));
  var hip = H.field('Hip circumference (cm) — women only', H.inp('number', '', 'Example: 95 — widest point'));
  note(H, 'US Navy circumference method. Measure with a tape, snug but not tight, and do not hold your breath.');
  H.btn('Calculate Body Fat', function () {
    var h = parseFloat(height.value), n = parseFloat(neck.value), w = parseFloat(waist.value), hp = parseFloat(hip.value);
    if (!isNum(height.value) || !isNum(neck.value) || !isNum(waist.value)) return H.out('Please enter height, neck and waist measurements in cm.');
    if (h < 100 || h > 250 || n <= 0 || w <= 0) return H.out('Please check your measurements — height should be in cm (for example 170).');
    var bf;
    if (gender.value === 'male') {
      if (w <= n) return H.out('Waist must be larger than neck for this formula. Please re-measure both in cm.');
      bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
    } else {
      if (!isNum(hip.value) || hp <= 0) return H.out('For women this method also needs hip circumference (cm). Please enter it.');
      if (w + hp <= n) return H.out('Waist + hip must be larger than neck for this formula. Please re-measure in cm.');
      bf = 495 / (1.29579 - 0.35004 * Math.log10(w + hp - n) + 0.22100 * Math.log10(h)) - 450;
    }
    if (!isFinite(bf) || bf < 1 || bf > 70) return H.out('The result is outside a realistic range (' + H.fmt(bf, 1) + '%). Please re-check that all measurements are in centimetres.');
    var cat;
    if (gender.value === 'male') cat = bf < 6 ? 'Essential fat range' : bf < 14 ? 'Athletes range' : bf < 18 ? 'Fitness range' : bf < 25 ? 'Average range' : 'Above average range';
    else cat = bf < 14 ? 'Essential fat range' : bf < 21 ? 'Athletes range' : bf < 25 ? 'Fitness range' : bf < 32 ? 'Average range' : 'Above average range';
    H.out('Estimated body fat: ' + H.fmt(bf, 1) + '%\nCategory (general guide): ' + cat + '\n\nDisclaimer: Tape-measure methods can be off by several percent. This is not a medical diagnosis — please consult a healthcare professional for personal advice.');
  });
};

/* ---------------- 4. Ovulation Calculator ---------------- */
TOOLS3['ovulation-calculator'] = function (H) {
  var lmp = H.field('First day of last period', H.inp('date', ''));
  var cycle = H.field('Average cycle length (days)', H.inp('number', '28', 'Example: 28'));
  note(H, 'Estimates ovulation as 14 days before the next expected period. Cycles vary, so treat the dates as a guide only.');
  H.btn('Calculate Fertile Window', function () {
    var start = parseDateInput(lmp.value);
    if (!start) return H.out('Please select the first day of your last period.');
    if (!isNum(cycle.value)) return H.out('Please enter your average cycle length in days. Example: 28.');
    var c = Math.round(parseFloat(cycle.value));
    if (c < 20 || c > 45) return H.out('Cycle length should be between 20 and 45 days for this estimate. You entered ' + c + '.');
    var next = addDays(start, c);
    var ov = addDays(next, -14);
    var fertileStart = addDays(ov, -5), fertileEnd = addDays(ov, 1);
    H.out('Last period started: ' + prettyDate(start) + '\n' +
      'Estimated ovulation day: ' + prettyDate(ov) + '\n' +
      'Estimated fertile window: ' + prettyDate(fertileStart) + ' to ' + prettyDate(fertileEnd) + '\n' +
      'Next period expected around: ' + prettyDate(next) + '\n\n' +
      'Disclaimer: This is an estimate only and must not be used as contraception or for medical decisions. If your cycles are irregular or you have health concerns, please consult a doctor.');
  });
};

/* ---------------- 5. Working Days Calculator ---------------- */
TOOLS3['working-days-calculator'] = function (H) {
  var from = H.field('Start date', H.inp('date', ''));
  var to = H.field('End date (inclusive)', H.inp('date', ''));
  var sat = H.field('Saturday is a working day?', H.sel([['no', 'No — weekend'], ['yes', 'Yes — working day']], 'no'));
  var holidays = H.field('Holidays to exclude (one per line, YYYY-MM-DD)', H.area('', '2027-01-01\n2027-03-23'));
  H.btn('Count Working Days', function () {
    var a = parseDateInput(from.value), b = parseDateInput(to.value);
    if (!a || !b) return H.out('Please select both a start date and an end date.');
    if (b < a) return H.out('End date is before start date. Please swap the dates.');
    var total = Math.round((b - a) / 86400000) + 1;
    if (total > 366 * 50) return H.out('Please choose a range of 50 years or less.');
    var hol = {};
    (holidays.value || '').split(/\r?\n/).forEach(function (l) {
      l = l.trim(); if (l) hol[l] = true;
    });
    var weekend = 0, holCount = 0, working = 0;
    for (var i = 0; i < total; i++) {
      var d = addDays(a, i), day = d.getDay();
      var isWeekend = day === 0 || (day === 6 && sat.value === 'no');
      if (isWeekend) weekend++;
      else if (hol[fmtDate(d)]) holCount++;
      else working++;
    }
    H.out('From ' + prettyDate(a) + ' to ' + prettyDate(b) + ' (inclusive)\n' +
      'Total days: ' + total + '\nWeekend days excluded: ' + weekend + '\nHolidays excluded (on working days): ' + holCount + '\n' +
      'Working days: ' + working);
  });
};

/* ---------------- 6. Time Duration Calculator ---------------- */
TOOLS3['time-duration-calculator'] = function (H) {
  note(H, 'Part 1 — duration between two date/times:');
  var start = H.field('Start date & time', H.inp('datetime-local', ''));
  var end = H.field('End date & time', H.inp('datetime-local', ''));
  H.btn('Calculate Duration', function () {
    if (!start.value || !end.value) return H.out('Please select both a start and an end date & time.');
    var a = new Date(start.value), b = new Date(end.value);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return H.out('One of the date/times is invalid. Please re-select them.');
    var ms = b - a, sign = ms < 0 ? '-' : '';
    ms = Math.abs(ms);
    var sec = Math.floor(ms / 1000), days = Math.floor(sec / 86400);
    var hrs = Math.floor(sec % 86400 / 3600), mins = Math.floor(sec % 3600 / 60), secs = sec % 60;
    H.out((sign ? 'End is before start by:\n' : 'Duration:\n') +
      days + ' day(s), ' + hrs + ' hour(s), ' + mins + ' minute(s), ' + secs + ' second(s)\n' +
      'Total: ' + H.fmt(ms / 3600000, 2) + ' hours = ' + H.fmt(ms / 60000, 1) + ' minutes = ' + H.fmt(ms / 1000, 0) + ' seconds');
  });
  note(H, 'Part 2 — add or subtract time from a date/time:');
  var base = H.field('Base date & time', H.inp('datetime-local', ''));
  var op = H.field('Operation', H.sel([['add', 'Add'], ['sub', 'Subtract']], 'add'));
  var amount = H.field('Amount', H.inp('number', '', 'Example: 36'));
  var unit = H.field('Unit', H.sel([['hours', 'Hours'], ['minutes', 'Minutes'], ['days', 'Days']], 'hours'));
  H.btn('Add / Subtract Time', function () {
    if (!base.value) return H.out('Please select a base date & time.');
    if (!isNum(amount.value)) return H.out('Please enter an amount. Example: 36.');
    var a = new Date(base.value);
    if (isNaN(a.getTime())) return H.out('The base date/time is invalid. Please re-select it.');
    var mult = unit.value === 'days' ? 86400000 : unit.value === 'minutes' ? 60000 : 3600000;
    var delta = parseFloat(amount.value) * mult * (op.value === 'sub' ? -1 : 1);
    var r = new Date(a.getTime() + delta);
    H.out(prettyDate(a) + ' ' + pad(a.getHours()) + ':' + pad(a.getMinutes()) + '\n' +
      (op.value === 'sub' ? 'minus ' : 'plus ') + amount.value + ' ' + unit.value + '\n= ' +
      prettyDate(r) + ' ' + pad(r.getHours()) + ':' + pad(r.getMinutes()));
  });
};

/* ---------------- 7. Shoe Size Converter ---------------- */
TOOLS3['shoe-size-converter'] = function (H) {
  // [UK, US, EU] — approximate standard charts. PK sizes are commonly sold as UK sizes.
  var MEN = [[5,5.5,38],[5.5,6,38.5],[6,6.5,39],[6.5,7,40],[7,7.5,40.5],[7.5,8,41],[8,8.5,42],[8.5,9,42.5],[9,9.5,43],[9.5,10,44],[10,10.5,44.5],[10.5,11,45],[11,11.5,46],[11.5,12,46.5],[12,12.5,47.5],[13,13.5,48.5]];
  var WOMEN = [[2.5,5,35],[3,5.5,35.5],[3.5,6,36],[4,6.5,37],[4.5,7,37.5],[5,7.5,38],[5.5,8,38.5],[6,8.5,39],[6.5,9,40],[7,9.5,40.5],[7.5,10,41],[8,10.5,42],[8.5,11,42.5],[9,11.5,43]];
  var gender = H.field('For', H.sel([['men', 'Men'], ['women', 'Women']], 'men'));
  var from = H.field('My size is in', H.sel([['uk', 'UK'], ['us', 'US'], ['eu', 'EU'], ['pk', 'Pakistan (PK)']], 'uk'));
  var size = H.field('Size', H.inp('number', '', 'Example: 9  (or 43 for EU)'));
  note(H, 'Approximate conversion. Brands and styles vary — if possible, also check the foot length in cm on the brand\u2019s own chart. Pakistani shoe sizes are usually the same numbering as UK sizes.');
  H.btn('Convert Shoe Size', function () {
    if (!isNum(size.value)) return H.out('Please enter your shoe size. Example: 9.');
    var v = parseFloat(size.value), table = gender.value === 'men' ? MEN : WOMEN;
    var idx = from.value === 'us' ? 1 : from.value === 'eu' ? 2 : 0; // pk uses UK column
    var best = null, bestDiff = 1e9;
    table.forEach(function (r) { var d = Math.abs(r[idx] - v); if (d < bestDiff) { bestDiff = d; best = r; } });
    var limit = from.value === 'eu' ? 1.5 : 0.75;
    if (!best || bestDiff > limit) return H.out('Size ' + v + ' is outside the usual ' + (gender.value === 'men' ? 'men\u2019s' : 'women\u2019s') + ' range in this chart. Please check the size and system.');
    H.out((gender.value === 'men' ? 'Men' : 'Women') + ' — approximate equivalents:\n' +
      'UK: ' + best[0] + '\nUS: ' + best[1] + '\nEU: ' + best[2] + '\nPakistan (PK): ' + best[0] + ' (usually same as UK)' +
      (bestDiff > 0 ? '\n\nNote: ' + v + ' was matched to the nearest standard size in the chart.' : ''));
  });
};

/* ---------------- 8. Cooking Measurement Converter ---------------- */
TOOLS3['cooking-measurement-converter'] = function (H) {
  var ITEMS = [
    ['water', 'Water / milk (240 g per cup)', 240], ['flour', 'All-purpose flour (120 g per cup)', 120],
    ['sugar', 'Granulated sugar (200 g per cup)', 200], ['brown', 'Brown sugar, packed (220 g per cup)', 220],
    ['butter', 'Butter (227 g per cup)', 227], ['rice', 'Rice, uncooked (185 g per cup)', 185],
    ['oil', 'Cooking oil (218 g per cup)', 218], ['honey', 'Honey (340 g per cup)', 340],
    ['cocoa', 'Cocoa powder (100 g per cup)', 100], ['oats', 'Rolled oats (90 g per cup)', 90],
    ['none', 'Volume only (no grams)', 0]
  ];
  var amount = H.field('Amount', H.inp('number', '', 'Example: 1.5'));
  var unit = H.field('Unit', H.sel([['cup', 'Cup'], ['tbsp', 'Tablespoon (tbsp)'], ['tsp', 'Teaspoon (tsp)'], ['ml', 'Millilitres (ml)'], ['l', 'Litres (L)'], ['floz', 'Fluid ounces (fl oz)'], ['gram', 'Grams (g) — needs an item below']], 'cup'));
  var item = H.field('Ingredient (for grams)', H.sel(ITEMS.map(function (i) { return [i[0], i[1]]; }), 'flour'));
  note(H, '1 cup = 240 ml = 16 tbsp = 48 tsp. Gram weights are common averages; how tightly you pack a cup changes the weight.');
  H.btn('Convert Measurement', function () {
    if (!isNum(amount.value) || parseFloat(amount.value) <= 0) return H.out('Please enter an amount greater than 0. Example: 1.5.');
    var v = parseFloat(amount.value);
    var gramsPerCup = 0;
    ITEMS.forEach(function (i) { if (i[0] === item.value) gramsPerCup = i[2]; });
    var ml;
    if (unit.value === 'gram') {
      if (!gramsPerCup) return H.out('To convert grams, please choose an ingredient above (not "Volume only").');
      ml = v / gramsPerCup * 240;
    } else {
      var toMl = { cup: 240, tbsp: 15, tsp: 5, ml: 1, l: 1000, floz: 29.5735 };
      ml = v * toMl[unit.value];
    }
    var lines = [
      'Cups: ' + H.fmt(ml / 240, 3), 'Tablespoons: ' + H.fmt(ml / 15, 2), 'Teaspoons: ' + H.fmt(ml / 5, 2),
      'Millilitres: ' + H.fmt(ml, 1) + ' ml', 'Litres: ' + H.fmt(ml / 1000, 3) + ' L',
      'Fluid ounces: ' + H.fmt(ml / 29.5735, 2) + ' fl oz'
    ];
    if (gramsPerCup) lines.push('Grams (approx. for selected ingredient): ' + H.fmt(ml / 240 * gramsPerCup, 1) + ' g');
    H.out(lines.join('\n'));
  });
};

/* ---------------- 9. SIP Investment Calculator ---------------- */
TOOLS3['sip-investment-calculator'] = function (H) {
  var monthly = H.field('Monthly investment', H.inp('number', '', 'Example: 10000'));
  var rate = H.field('Expected annual return (%)', H.inp('number', '', 'Example: 12'));
  var years = H.field('Time period (years)', H.inp('number', '', 'Example: 10'));
  note(H, 'Assumes the same amount is invested at the start of every month and returns are steady. Real market returns go up and down and are not guaranteed.');
  H.btn('Calculate SIP', function () {
    var p = parseFloat(monthly.value), r = parseFloat(rate.value), y = parseFloat(years.value);
    if (!isNum(monthly.value) || p <= 0) return H.out('Please enter a monthly investment greater than 0. Example: 10000.');
    if (!isNum(rate.value) || r < 0 || r > 100) return H.out('Please enter an expected annual return between 0 and 100%. Example: 12.');
    if (!isNum(years.value) || y <= 0 || y > 60) return H.out('Please enter a time period between 1 and 60 years. Example: 10.');
    var i = r / 100 / 12, n = Math.round(y * 12);
    function fv(months) { return i === 0 ? p * months : p * ((Math.pow(1 + i, months) - 1) / i) * (1 + i); }
    var maturity = fv(n), invested = p * n;
    var rows = 'Year | Invested | Estimated value\n';
    for (var yr = 1; yr <= Math.ceil(y); yr++) {
      var m = Math.min(yr * 12, n);
      rows += yr + ' | ' + H.fmt(p * m, 0) + ' | ' + H.fmt(fv(m), 0) + '\n';
    }
    H.out('Total invested: ' + H.fmt(invested, 0) + '\nEstimated gains: ' + H.fmt(maturity - invested, 0) + '\nEstimated maturity value: ' + H.fmt(maturity, 0) + '\n\n' + rows + '\nDisclaimer: This is an illustration only, not financial advice or a guarantee of returns.');
  });
};

/* ---------------- 10. Fixed Deposit (FD) Calculator ---------------- */
TOOLS3['fd-calculator'] = function (H) {
  var principal = H.field('Deposit amount (principal)', H.inp('number', '', 'Example: 100000'));
  var rate = H.field('Annual interest rate (%)', H.inp('number', '', 'Example: 10'));
  var years = H.field('Tenure (years)', H.inp('number', '', 'Example: 3  (use 0.5 for 6 months)'));
  var comp = H.field('Compounding', H.sel([['1', 'Yearly'], ['2', 'Half-yearly'], ['4', 'Quarterly'], ['12', 'Monthly']], '4'));
  H.btn('Calculate FD Maturity', function () {
    var p = parseFloat(principal.value), r = parseFloat(rate.value), y = parseFloat(years.value), k = parseFloat(comp.value);
    if (!isNum(principal.value) || p <= 0) return H.out('Please enter a deposit amount greater than 0. Example: 100000.');
    if (!isNum(rate.value) || r < 0 || r > 100) return H.out('Please enter an annual interest rate between 0 and 100%. Example: 10.');
    if (!isNum(years.value) || y <= 0 || y > 50) return H.out('Please enter a tenure between 0 and 50 years. Example: 3, or 0.5 for 6 months.');
    var maturity = p * Math.pow(1 + r / 100 / k, k * y);
    var eff = (Math.pow(1 + r / 100 / k, k) - 1) * 100;
    H.out('Principal: ' + H.fmt(p, 2) + '\nInterest earned: ' + H.fmt(maturity - p, 2) + '\nMaturity value: ' + H.fmt(maturity, 2) + '\nEffective annual rate: ' + H.fmt(eff, 2) + '%\n\nNote: Actual bank payouts can differ due to taxes, fees, exact day count and early-withdrawal rules. This is an estimate, not financial advice.');
  });
};

/* ---------------- 11. Excel to JSON ---------------- */
TOOLS3['excel-to-json'] = function (H) {
  var file = H.field('Choose Excel file (.xlsx / .xls)', H.fileIn('.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'));
  var mode = H.field('Sheets to convert', H.sel([['first', 'First sheet only'], ['all', 'All sheets (one JSON object)']], 'first'));
  var result = '';
  note(H, 'The first row of each sheet is used as the JSON keys. Your file is processed in your browser and is not uploaded.');
  H.btn('Convert to JSON', async function () {
    if (!file.files || !file.files[0]) return H.out('Please choose an Excel file first.');
    if (typeof XLSX === 'undefined') return H.out('The Excel library (SheetJS) could not be loaded. Please check your internet connection and reload the page.');
    var buf = await H.readBuf(file.files[0]);
    var wb = XLSX.read(new Uint8Array(buf), { type: 'array' });
    if (!wb.SheetNames || !wb.SheetNames.length) return H.out('No sheets were found in this file.');
    var data;
    if (mode.value === 'all') {
      data = {};
      wb.SheetNames.forEach(function (name) {
        data[name] = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' });
      });
    } else {
      data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    }
    result = JSON.stringify(data, null, 2);
    var rows = mode.value === 'all'
      ? wb.SheetNames.map(function (n) { return n + ': ' + data[n].length + ' row(s)'; }).join(', ')
      : data.length + ' row(s) from sheet "' + wb.SheetNames[0] + '"';
    var preview = result.length > 5000 ? result.slice(0, 5000) + '\n... (preview truncated — download for the full JSON)' : result;
    H.out('Converted ' + rows + '.\n\n' + preview);
  });
  H.btn('Download JSON', function () {
    if (!result) return H.out('Nothing to download yet. Convert an Excel file first.');
    H.dlText('excel-data.json', result, 'application/json;charset=utf-8');
  }, true);
  H.copyBtn(function () { return result; });
};

/* ---------------- 12. CSV Viewer & Editor ---------------- */
TOOLS3['csv-viewer-editor'] = function (H) {
  var paste = H.field('Paste CSV data', H.area('name,city,age\nAli,Lahore,30\nSara,Karachi,25', 'name,city\nAli,Lahore'));
  var file = H.field('...or choose a CSV file', H.fileIn('.csv,text/csv'));
  var tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow:auto;margin:14px 0;max-height:480px;border:1px solid #d7e0ee;border-radius:10px';
  H.app.appendChild(tableWrap);
  var rows = [];
  function render() {
    tableWrap.innerHTML = '';
    if (!rows.length) return;
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var table = document.createElement('table');
    table.style.cssText = 'border-collapse:collapse;width:100%';
    rows.forEach(function (r, ri) {
      var tr = document.createElement('tr');
      for (var ci = 0; ci < cols; ci++) {
        var td = document.createElement(ri === 0 ? 'th' : 'td');
        td.style.cssText = 'border:1px solid #d7e0ee;padding:2px' + (ri === 0 ? ';background:#eef3fb' : '');
        var inp = document.createElement('input');
        inp.type = 'text'; inp.value = r[ci] == null ? '' : r[ci];
        inp.style.cssText = 'border:none;width:100%;min-width:90px;padding:6px;background:transparent;' + (ri === 0 ? 'font-weight:700' : '');
        (function (ri2, ci2, el) {
          el.addEventListener('input', function () {
            while (rows[ri2].length <= ci2) rows[ri2].push('');
            rows[ri2][ci2] = el.value;
          });
        })(ri, ci, inp);
        td.appendChild(inp); tr.appendChild(td);
      }
      table.appendChild(tr);
    });
    tableWrap.appendChild(table);
  }
  function load(text, source) {
    rows = parseCSV(text);
    if (!rows.length) { tableWrap.innerHTML = ''; return H.out('No CSV data found. Paste CSV text (comma-separated) or choose a .csv file.'); }
    render();
    H.out('Loaded ' + rows.length + ' row(s) from ' + source + '. Click any cell to edit it, then download the updated CSV.');
  }
  H.btn('View / Edit CSV', async function () {
    if (file.files && file.files[0]) {
      var buf = await H.readBuf(file.files[0]);
      load(new TextDecoder('utf-8').decode(buf), '"' + file.files[0].name + '"');
    } else if ((paste.value || '').trim()) load(paste.value, 'pasted text');
    else H.out('Please paste CSV data or choose a .csv file first.');
  });
  H.btn('Add Row', function () {
    if (!rows.length) return H.out('Load some CSV data first, then add rows.');
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    rows.push(new Array(cols).fill('')); render();
    H.out('Row added. Total rows: ' + rows.length + '.');
  }, true);
  H.btn('Add Column', function () {
    if (!rows.length) return H.out('Load some CSV data first, then add columns.');
    rows.forEach(function (r, i) { r.push(i === 0 ? 'new_column' : ''); }); render();
    H.out('Column added. Click the header cell to rename it.');
  }, true);
  H.btn('Download CSV', function () {
    if (!rows.length) return H.out('Nothing to download yet. Load CSV data first.');
    H.dlText('edited-data.csv', toCSV(rows), 'text/csv;charset=utf-8');
    H.out('Downloading edited-data.csv (' + rows.length + ' row(s)).');
  }, true);
};

/* ---------------- 13. Markdown Table Generator ---------------- */
TOOLS3['markdown-table-generator'] = function (H) {
  var data = H.field('Table data (one row per line; separate cells with commas, tabs or |)', H.area('Name, City, Score\nAli, Lahore, 90\nSara, Karachi, 95', 'Name, City\nAli, Lahore'));
  var align = H.field('Column alignment', H.sel([['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 'left'));
  var result = '', htmlResult = '';
  H.btn('Generate Markdown Table', function () {
    var rows = parseDelimited(data.value);
    if (rows.length < 1 || !rows[0].length) return H.out('Please enter at least a header row. Example:\nName, City\nAli, Lahore');
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    rows = rows.map(function (r) { while (r.length < cols) r.push(''); return r; });
    var sep = align.value === 'center' ? ':---:' : align.value === 'right' ? '---:' : '---';
    function mdRow(r) { return '| ' + r.map(function (c) { return c.replace(/\|/g, '\\|'); }).join(' | ') + ' |'; }
    var md = [mdRow(rows[0]), '| ' + new Array(cols).fill(sep).join(' | ') + ' |']
      .concat(rows.slice(1).map(mdRow)).join('\n');
    var alignAttr = align.value === 'left' ? '' : ' style="text-align:' + align.value + '"';
    htmlResult = '<table>\n  <thead><tr>' + rows[0].map(function (c) { return '<th' + alignAttr + '>' + H.esc(c) + '</th>'; }).join('') + '</tr></thead>\n  <tbody>\n' +
      rows.slice(1).map(function (r) { return '    <tr>' + r.map(function (c) { return '<td' + alignAttr + '>' + H.esc(c) + '</td>'; }).join('') + '</tr>'; }).join('\n') +
      '\n  </tbody>\n</table>';
    result = md;
    H.outHTML('<div style="overflow:auto;margin-bottom:14px">' + htmlResult.replace('<table>', '<table style="border-collapse:collapse" border="1" cellpadding="6">') + '</div>' +
      '<strong>Markdown:</strong><pre style="white-space:pre-wrap">' + H.esc(md) + '</pre>' +
      '<strong>HTML:</strong><pre style="white-space:pre-wrap">' + H.esc(htmlResult) + '</pre>');
  });
  H.copyBtn(function () { return result; });
  H.btn('Copy HTML Instead', function () {
    if (!htmlResult) return H.out('Generate a table first, then copy the HTML.');
    if (navigator.clipboard) navigator.clipboard.writeText(htmlResult);
    H.out('HTML table code copied (if your browser allows clipboard access).');
  }, true);
};

/* ---------------- 14. HTML Table Generator ---------------- */
TOOLS3['html-table-generator'] = function (H) {
  var data = H.field('Table data (one row per line; separate cells with commas, tabs or |)', H.area('Product, Price, Stock\nKeyboard, 2500, 14\nMouse, 1200, 40', 'Product, Price\nKeyboard, 2500'));
  var header = H.field('First row is a header?', H.sel([['yes', 'Yes — use <th>'], ['no', 'No — all data rows']], 'yes'));
  var style = H.field('Style', H.sel([['border', 'Border + padding'], ['striped', 'Striped rows'], ['plain', 'Plain (no style)']], 'border'));
  var result = '';
  H.btn('Generate HTML Table', function () {
    var rows = parseDelimited(data.value);
    if (!rows.length || !rows[0].length) return H.out('Please enter table data first. Example:\nProduct, Price\nKeyboard, 2500');
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    rows = rows.map(function (r) { while (r.length < cols) r.push(''); return r; });
    var tableStyle = style.value === 'plain' ? '' : ' style="border-collapse:collapse;width:100%"';
    var cellStyle = style.value === 'plain' ? '' : ' style="border:1px solid #ccc;padding:8px;text-align:left"';
    var lines = ['<table' + tableStyle + '>'];
    var bodyRows = rows;
    if (header.value === 'yes') {
      lines.push('  <thead>');
      lines.push('    <tr>' + rows[0].map(function (c) { return '<th' + cellStyle + '>' + H.esc(c) + '</th>'; }).join('') + '</tr>');
      lines.push('  </thead>');
      bodyRows = rows.slice(1);
    }
    lines.push('  <tbody>');
    bodyRows.forEach(function (r, i) {
      var rowStyle = style.value === 'striped' && i % 2 === 1 ? ' style="background:#f2f6fc"' : '';
      lines.push('    <tr' + rowStyle + '>' + r.map(function (c) { return '<td' + cellStyle + '>' + H.esc(c) + '</td>'; }).join('') + '</tr>');
    });
    lines.push('  </tbody>');
    lines.push('</table>');
    result = lines.join('\n');
    H.outHTML('<div style="overflow:auto;margin-bottom:14px">' + result + '</div><strong>HTML code:</strong><pre style="white-space:pre-wrap">' + H.esc(result) + '</pre>');
  });
  H.copyBtn(function () { return result; });
  H.btn('Download HTML File', function () {
    if (!result) return H.out('Generate a table first, then download it.');
    H.dlText('table.html', '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>Table</title></head><body>\n' + result + '\n</body></html>', 'text/html;charset=utf-8');
  }, true);
};

/* ---------------- 15. CSS Button Generator ---------------- */
TOOLS3['css-button-generator'] = function (H) {
  var text = H.field('Button text', H.inp('text', 'Click Me', 'Click Me'));
  var bg = H.field('Background colour', H.inp('color', '#f97316'));
  var fg = H.field('Text colour', H.inp('color', '#ffffff'));
  var fontSize = slider(H, 'Font size (px)', 10, 32, 16);
  var radius = slider(H, 'Border radius (px)', 0, 50, 10);
  var padY = slider(H, 'Vertical padding (px)', 0, 40, 12);
  var padX = slider(H, 'Horizontal padding (px)', 0, 80, 28);
  var previewWrap = document.createElement('div');
  previewWrap.style.cssText = 'text-align:center;padding:26px 10px;margin:14px 0;border:1px dashed #b9c8dd;border-radius:12px';
  var previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewWrap.appendChild(previewBtn);
  H.app.appendChild(previewWrap);
  var css = '';
  function update() {
    var label = (text.value || '').trim() || 'Button';
    previewBtn.textContent = label;
    previewBtn.style.cssText = 'background:' + bg.value + ';color:' + fg.value + ';font-size:' + fontSize.value + 'px;' +
      'border:none;border-radius:' + radius.value + 'px;padding:' + padY.value + 'px ' + padX.value + 'px;cursor:pointer;font-weight:600';
    css = '.my-button {\n  background: ' + bg.value + ';\n  color: ' + fg.value + ';\n  font-size: ' + fontSize.value + 'px;\n' +
      '  font-weight: 600;\n  border: none;\n  border-radius: ' + radius.value + 'px;\n' +
      '  padding: ' + padY.value + 'px ' + padX.value + 'px;\n  cursor: pointer;\n}\n' +
      '.my-button:hover {\n  opacity: 0.9;\n}\n\n<!-- HTML -->\n<button class="my-button">' + H.esc(label) + '</button>';
    H.out(css);
  }
  [text, bg, fg, fontSize, radius, padY, padX].forEach(function (el) {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
  update();
  H.copyBtn(function () { return css; });
};

/* ---------------- 16. Border Radius Generator ---------------- */
TOOLS3['border-radius-generator'] = function (H) {
  var tl = slider(H, 'Top-left corner (px)', 0, 150, 24);
  var tr = slider(H, 'Top-right corner (px)', 0, 150, 24);
  var br = slider(H, 'Bottom-right corner (px)', 0, 150, 24);
  var bl = slider(H, 'Bottom-left corner (px)', 0, 150, 24);
  var box = document.createElement('div');
  box.style.cssText = 'width:220px;height:160px;margin:18px auto;background:linear-gradient(135deg,#0b1f3a,#f97316);border:2px solid #0b1f3a';
  H.app.appendChild(box);
  var css = '';
  function update() {
    var value = tl.value + 'px ' + tr.value + 'px ' + br.value + 'px ' + bl.value + 'px';
    box.style.borderRadius = value;
    css = 'border-radius: ' + value + ';';
    H.out(css + '\n\n/* Order: top-left, top-right, bottom-right, bottom-left */');
  }
  [tl, tr, br, bl].forEach(function (el) { el.addEventListener('input', update); });
  H.btn('Make All Corners Equal', function () {
    tr.value = br.value = bl.value = tl.value;
    [tr, br, bl].forEach(function (el) { el.dispatchEvent(new Event('input')); });
    update();
  }, true);
  update();
  H.copyBtn(function () { return css; });
};

/* ---------------- 17. Text Shadow Generator ---------------- */
TOOLS3['text-shadow-generator'] = function (H) {
  var text = H.field('Preview text', H.inp('text', 'Shadow Text', 'Shadow Text'));
  var x = slider(H, 'Horizontal offset (px)', -30, 30, 3);
  var y = slider(H, 'Vertical offset (px)', -30, 30, 3);
  var blur = slider(H, 'Blur radius (px)', 0, 40, 6);
  var color = H.field('Shadow colour', H.inp('color', '#64748b'));
  var preview = document.createElement('div');
  preview.style.cssText = 'text-align:center;font-size:42px;font-weight:800;color:#0b1f3a;padding:30px 10px;margin:14px 0;border:1px dashed #b9c8dd;border-radius:12px;word-break:break-word';
  H.app.appendChild(preview);
  var css = '';
  function update() {
    preview.textContent = (text.value || '').trim() || 'Shadow Text';
    var value = x.value + 'px ' + y.value + 'px ' + blur.value + 'px ' + color.value;
    preview.style.textShadow = value;
    css = 'text-shadow: ' + value + ';';
    H.out(css);
  }
  [text, x, y, blur, color].forEach(function (el) {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
  update();
  H.copyBtn(function () { return css; });
};

/* ---------------- 18. Cron Expression Generator ---------------- */
TOOLS3['cron-expression-generator'] = function (H) {
  function opts(list) { return list; }
  var minuteOpts = [['*', 'Every minute (*)'], ['*/5', 'Every 5 minutes (*/5)'], ['*/10', 'Every 10 minutes (*/10)'], ['*/15', 'Every 15 minutes (*/15)'], ['*/30', 'Every 30 minutes (*/30)'], ['0', 'At minute 0']];
  for (var m = 0; m < 60; m += 5) if (m !== 0) minuteOpts.push(['' + m, 'At minute ' + m]);
  var hourOpts = [['*', 'Every hour (*)'], ['*/2', 'Every 2 hours (*/2)'], ['*/6', 'Every 6 hours (*/6)'], ['*/12', 'Every 12 hours (*/12)']];
  for (var h = 0; h < 24; h++) hourOpts.push(['' + h, 'At hour ' + h + ' (' + pad(h) + ':xx)']);
  var domOpts = [['*', 'Every day of month (*)']];
  for (var d = 1; d <= 31; d++) domOpts.push(['' + d, 'On day ' + d + ' of the month']);
  var monthOpts = [['*', 'Every month (*)']];
  var monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  monthNames.forEach(function (n, i) { monthOpts.push(['' + (i + 1), 'In ' + n]); });
  var dowOpts = [['*', 'Every day of week (*)'], ['1-5', 'Monday to Friday (1-5)'], ['0,6', 'Saturday & Sunday (0,6)'],
    ['0', 'Sunday'], ['1', 'Monday'], ['2', 'Tuesday'], ['3', 'Wednesday'], ['4', 'Thursday'], ['5', 'Friday'], ['6', 'Saturday']];
  var minute = H.field('Minute', H.sel(opts(minuteOpts), '0'));
  var hour = H.field('Hour', H.sel(opts(hourOpts), '9'));
  var dom = H.field('Day of month', H.sel(opts(domOpts), '*'));
  var month = H.field('Month', H.sel(opts(monthOpts), '*'));
  var dow = H.field('Day of week', H.sel(opts(dowOpts), '1-5'));
  note(H, 'Standard 5-field cron: minute hour day-of-month month day-of-week. Note: when both day-of-month and day-of-week are restricted, most cron systems run when either one matches.');
  var result = '';
  function describe() {
    var parts = [];
    if (minute.value === '*') parts.push('every minute');
    else if (minute.value.indexOf('*/') === 0) parts.push('every ' + minute.value.slice(2) + ' minutes');
    else parts.push('at minute ' + minute.value);
    if (hour.value === '*') parts.push('of every hour');
    else if (hour.value.indexOf('*/') === 0) parts.push('every ' + hour.value.slice(2) + ' hours');
    else parts.push('past hour ' + hour.value + ' (' + pad(+hour.value) + ':' + (minute.value.indexOf('*') === 0 ? 'xx' : pad(+minute.value)) + ')');
    if (dom.value !== '*') parts.push('on day ' + dom.value + ' of the month');
    if (month.value !== '*') parts.push('in ' + monthNames[+month.value - 1]);
    if (dow.value === '1-5') parts.push('Monday through Friday');
    else if (dow.value === '0,6') parts.push('on Saturday and Sunday');
    else if (dow.value !== '*') parts.push('on ' + ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][+dow.value]);
    if (dom.value === '*' && dow.value === '*') parts.push('every day');
    return 'Runs ' + parts.join(', ') + '.';
  }
  function update() {
    result = [minute.value, hour.value, dom.value, month.value, dow.value].join(' ');
    H.out(result + '\n\n' + describe());
  }
  [minute, hour, dom, month, dow].forEach(function (el) { el.addEventListener('change', update); });
  update();
  H.copyBtn(function () { return result; });
};

/* ---------------- 19. Subnet Calculator ---------------- */
TOOLS3['subnet-calculator'] = function (H) {
  var ip = H.field('IP address / CIDR', H.inp('text', '', 'Example: 192.168.1.10/24'));
  note(H, 'Enter an IPv4 address with a CIDR prefix, for example 192.168.1.10/24.');
  H.btn('Calculate Subnet', function () {
    var raw = (ip.value || '').trim();
    if (!raw) return H.out('Please enter an IP address with CIDR. Example: 192.168.1.10/24');
    var m = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\s*\/\s*(\d{1,2}))?$/);
    if (!m) return H.out('That does not look like an IPv4/CIDR address. Example: 192.168.1.10/24');
    var octets = [+m[1], +m[2], +m[3], +m[4]];
    if (octets.some(function (o) { return o > 255; })) return H.out('Each part of the IP address must be between 0 and 255.');
    if (m[5] == null) return H.out('Please add a CIDR prefix, for example /24 at the end: ' + raw + '/24');
    var cidr = +m[5];
    if (cidr < 0 || cidr > 32) return H.out('CIDR prefix must be between /0 and /32.');
    var ipNum = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
    var mask = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0;
    var network = (ipNum & mask) >>> 0;
    var broadcast = (network | (~mask >>> 0)) >>> 0;
    function toIp(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
    var total = Math.pow(2, 32 - cidr);
    var usable = cidr >= 31 ? total : total - 2;
    var range = cidr === 32 ? toIp(network) + ' (single host)'
      : cidr === 31 ? toIp(network) + ' - ' + toIp(broadcast) + ' (point-to-point link)'
      : toIp(network + 1) + ' - ' + toIp(broadcast - 1);
    var isPrivate = octets[0] === 10 || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) || (octets[0] === 192 && octets[1] === 168);
    H.out('IP address: ' + toIp(ipNum) + '/' + cidr + (isPrivate ? '  (private range)' : '') + '\n' +
      'Subnet mask: ' + toIp(mask) + '\nWildcard mask: ' + toIp((~mask) >>> 0) + '\n' +
      'Network address: ' + toIp(network) + '\nBroadcast address: ' + toIp(broadcast) + '\n' +
      'Usable host range: ' + range + '\nTotal addresses: ' + H.fmt(total, 0) + '\nUsable hosts: ' + H.fmt(usable, 0));
  });
};

/* ---------------- 20. HTML Entity Encoder / Decoder ---------------- */
TOOLS3['html-entity-encoder'] = function (H) {
  var input = H.field('Text / HTML', H.area('', 'Example: <p>Tom & "Jerry"</p>'));
  var mode = H.field('Action', H.sel([
    ['encode', 'Encode (named entities: &amp; &lt; &gt; &quot; &#39;)'],
    ['numeric', 'Encode (numeric entities for special / non-ASCII characters)'],
    ['decode', 'Decode entities back to text']
  ], 'encode'));
  var result = '';
  var NAMED = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  var DECODE = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '\u00a9', reg: '\u00ae', trade: '\u2122', hellip: '\u2026', mdash: '\u2014', ndash: '\u2013', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', laquo: '\u00ab', raquo: '\u00bb', times: '\u00d7', divide: '\u00f7', plusmn: '\u00b1', deg: '\u00b0', pound: '\u00a3', euro: '\u20ac', cent: '\u00a2', yen: '\u00a5', rupee: '\u20b9' };
  H.btn('Convert', function () {
    var s = input.value || '';
    if (!s) return H.out('Please enter some text or HTML first. Example: <p>Tom & "Jerry"</p>');
    if (mode.value === 'encode') {
      result = s.replace(/[&<>"']/g, function (c) { return NAMED[c]; });
    } else if (mode.value === 'numeric') {
      result = s.split('').map(function (c) {
        var code = c.charCodeAt(0);
        return (NAMED[c] || code > 127) ? '&#' + code + ';' : c;
      }).join('');
    } else {
      result = s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g, function (whole, body) {
        if (body[0] === '#') {
          var code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
          return isNaN(code) ? whole : String.fromCodePoint(code);
        }
        return Object.prototype.hasOwnProperty.call(DECODE, body) ? DECODE[body] : whole;
      });
      if (result === s && /&[a-zA-Z#]/.test(s)) {
        H.out(result + '\n\nNote: no recognised entities were changed. Named entities outside the common set are left as-is.');
        return;
      }
    }
    H.out(result);
  });
  H.copyBtn(function () { return result; });
  H.btn('Use Result as Input', function () {
    if (!result) return H.out('Convert something first, then reuse the result.');
    input.value = result;
    H.out('Result copied into the input box. Choose an action and convert again.');
  }, true);
};
})();
