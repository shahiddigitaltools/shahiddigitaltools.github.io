/* Free Tools Website - Batch 2 (20 tools). Helper contract: see H in each tool. */
window.TOOLS3 = window.TOOLS3 || {};

/* ---------- shared internal helpers (batch 2 only) ---------- */
function _b2add(H, el) { if (el && H.app && H.app.appendChild) H.app.appendChild(el); return el; }
function _b2row(H, els) {
  var d = document.createElement('div');
  d.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin:10px 0';
  els.forEach(function (e) { if (e) { e.style && (e.style.flex = '1 1 160px'); d.appendChild(e); } });
  return _b2add(H, d);
}
function _b2note(H, text) {
  var p = document.createElement('p');
  p.textContent = text;
  p.style.cssText = 'font-size:13px;opacity:.75;margin:10px 0;line-height:1.5';
  return _b2add(H, p);
}
function _b2pos(H, input, label) {
  var v = H.num(input, NaN);
  if (!isFinite(v) || v <= 0) { H.out('Please enter a valid ' + label + ' (greater than 0).'); return null; }
  return v;
}
function _b2nonneg(H, input, label) {
  var v = H.num(input, NaN);
  if (!isFinite(v) || v < 0) { H.out('Please enter a valid ' + label + ' (0 or more).'); return null; }
  return v;
}
function _b2req(H, pairs) { /* pairs: [[input,label],...] returns values or null */
  var vals = [];
  for (var i = 0; i < pairs.length; i++) {
    var v = (pairs[i][0].value || '').trim();
    if (!v) { H.out('Please fill in: ' + pairs[i][1] + '.'); pairs[i][0].focus && pairs[i][0].focus(); return null; }
    vals.push(v);
  }
  return vals;
}
function _b2words(n) { /* simple amount in words (South Asian scale) */
  n = Math.round(Math.abs(n));
  if (n === 0) return 'Zero';
  var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function two(x) { return x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''); }
  function three(x) { return (x >= 100 ? ones[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : ''); }
  var parts = [];
  var crore = Math.floor(n / 10000000); n %= 10000000;
  var lakh = Math.floor(n / 100000); n %= 100000;
  var thou = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(three(crore) + ' Crore');
  if (lakh) parts.push(two(lakh) + ' Lakh');
  if (thou) parts.push(two(thou) + ' Thousand');
  if (n) parts.push(three(n));
  return parts.join(' ');
}
function _b2print(H, title, bodyHTML, plainText) {
  H.out(plainText); /* result always shows the text too */
  var w = window.open('', '_blank');
  if (!w) {
    H.out('Popup blocked: please allow popups for this site to open the print window.\n' +
      'The full text is shown below so you can copy it.\n\n' + plainText);
    return false;
  }
  w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + H.esc(title) + '</title>' +
    '<style>body{font-family:Georgia,"Times New Roman",serif;color:#111;margin:40px;line-height:1.6}' +
    'h1{font-size:22px;text-align:center;margin:0 0 4px}h2{font-size:16px;margin:22px 0 6px}' +
    '.sub{text-align:center;color:#444;margin:0 0 18px}.rule{border-top:2px solid #111;margin:14px 0}' +
    'table{width:100%;border-collapse:collapse;margin:12px 0}td,th{border:1px solid #999;padding:7px 10px;text-align:left;font-size:14px}' +
    'th{background:#f0f0f0}.right{text-align:right}.total{font-weight:bold}' +
    '.sig{margin-top:56px;display:flex;justify-content:space-between;gap:40px}.sig div{border-top:1px solid #111;padding-top:6px;min-width:200px;text-align:center}' +
    '.copy{border:1px dashed #888;padding:18px;margin-bottom:28px;page-break-inside:avoid}' +
    '@media print{body{margin:18mm}.noprint{display:none}}</style></head><body>' +
    bodyHTML +
    '<p class="noprint" style="text-align:center;margin-top:30px"><button onclick="window.print()" style="padding:10px 26px;font-size:15px;cursor:pointer">Print / Save as PDF</button></p>' +
    '<script>setTimeout(function(){window.print()},400)<\/script></body></html>');
  w.document.close();
  return true;
}
function _b2today() { return new Date().toISOString().slice(0, 10); }

/* ---------- 1. Electricity Bill Calculator ---------- */
TOOLS3['electricity-bill-calculator'] = function (H) {
  var units = H.inp('number', '', 'e.g. 250');
  var rate = H.inp('number', '', 'Your per-unit rate (Rs)');
  var fixed = H.inp('number', '0', 'Fixed / meter charges (Rs)');
  var fpa = H.inp('number', '0', 'Fuel price adjustment per unit (Rs)');
  var tax = H.inp('number', '0', 'Tax / surcharges (%)');
  _b2row(H, [H.field('Units consumed (kWh)', units), H.field('Per-unit rate (Rs) — editable', rate)]);
  _b2row(H, [H.field('Fixed charges (Rs)', fixed), H.field('FPA per unit (Rs)', fpa), H.field('Tax / surcharges (%)', tax)]);
  _b2add(H, H.btn('Calculate Estimated Bill', function () {
    var u = _b2pos(H, units, 'units consumed'); if (u === null) return;
    var r = _b2pos(H, rate, 'per-unit rate'); if (r === null) return;
    var fx = _b2nonneg(H, fixed, 'fixed charges'); if (fx === null) return;
    var fp = _b2nonneg(H, fpa, 'FPA per unit'); if (fp === null) return;
    var tx = _b2nonneg(H, tax, 'tax percentage'); if (tx === null) return;
    var energy = u * r, fpaTotal = u * fp, subtotal = energy + fpaTotal + fx;
    var taxAmt = subtotal * tx / 100, total = subtotal + taxAmt;
    H.out('Estimated Electricity Bill\n' +
      'Units: ' + H.fmt(u, 2) + ' kWh\n' +
      'Energy charges (' + H.fmt(u, 2) + ' x Rs ' + H.fmt(r, 2) + '): Rs ' + H.fmt(energy, 2) + '\n' +
      'Fuel price adjustment: Rs ' + H.fmt(fpaTotal, 2) + '\n' +
      'Fixed charges: Rs ' + H.fmt(fx, 2) + '\n' +
      'Subtotal: Rs ' + H.fmt(subtotal, 2) + '\n' +
      'Tax / surcharges (' + H.fmt(tx, 2) + '%): Rs ' + H.fmt(taxAmt, 2) + '\n' +
      'ESTIMATED TOTAL: Rs ' + H.fmt(total, 2) + '\n' +
      'Average cost per unit: Rs ' + H.fmt(total / u, 2) + '\n\n' +
      'Note: This is an estimate only. Real bills use slab-wise rates (different rate for each block of units), ' +
      'plus GST, electricity duty, TV fee, arrears and other charges. Please check the exact per-unit rate and slab on your own bill / DISCO tariff before relying on this figure.');
  }));
  _b2note(H, 'Enter the per-unit rate from your own bill — rates change by slab, consumer category and DISCO, so no fixed rate is assumed here.');
};

/* ---------- 2. Solar Panel Calculator ---------- */
TOOLS3['solar-panel-calculator'] = function (H) {
  var load = H.inp('number', '', 'e.g. 1000');
  var hours = H.inp('number', '5', 'Backup / usage hours per day');
  var panelW = H.inp('number', '550', 'Watts per panel');
  var sun = H.inp('number', '5', 'Peak sun hours per day');
  var battV = H.sel([['12', '12 V'], ['24', '24 V'], ['48', '48 V']], '24');
  _b2row(H, [H.field('Total load (watts)', load), H.field('Backup / usage hours per day', hours)]);
  _b2row(H, [H.field('Panel size (watts each)', panelW), H.field('Peak sun hours', sun), H.field('Battery bank voltage', battV)]);
  _b2add(H, H.btn('Calculate Solar Estimate', function () {
    var L = _b2pos(H, load, 'total load in watts'); if (L === null) return;
    var hr = _b2pos(H, hours, 'backup hours'); if (hr === null) return;
    var pw = _b2pos(H, panelW, 'panel watts'); if (pw === null) return;
    var sh = _b2pos(H, sun, 'peak sun hours'); if (sh === null) return;
    var V = parseFloat(battV.value);
    var energyWh = L * hr;
    var panels = Math.ceil(energyWh / (pw * sh * 0.75)); /* 75% system efficiency */
    var inverterVA = Math.ceil((L * 1.25) / 0.8 / 100) * 100; /* 25% headroom, 0.8 PF, round to 100VA */
    var battAh = energyWh / (V * 0.5 * 0.85); /* 50% depth of discharge, 85% inverter efficiency */
    H.out('Solar System Estimate\n' +
      'Daily energy needed: ' + H.fmt(energyWh, 0) + ' Wh (' + H.fmt(energyWh / 1000, 2) + ' kWh)\n' +
      'Solar panels: ' + panels + ' x ' + H.fmt(pw, 0) + ' W = ' + H.fmt(panels * pw, 0) + ' W total\n' +
      'Inverter size (approx): ' + H.fmt(inverterVA, 0) + ' VA or above\n' +
      'Battery bank (approx): ' + H.fmt(battAh, 0) + ' Ah at ' + V + ' V\n' +
      '  (e.g. about ' + Math.ceil(battAh / 200) + ' x 200 Ah batteries in the right series/parallel combination)\n\n' +
      'Assumptions: 75% overall solar system efficiency, 50% battery depth of discharge (lead-acid), 85% inverter efficiency, 25% inverter headroom.\n' +
      'Note: This is a rough estimate only. Actual sizing depends on your appliances\' surge current, roof shading, season, battery type (lithium allows deeper discharge) and installer design. Get a site survey and written quotation before buying.');
  }));
  _b2note(H, 'Add up the watts of fans, lights, fridge, TV etc. that will run on solar. Check each appliance label for its wattage.');
};

/* ---------- 3. UPS Battery Calculator ---------- */
TOOLS3['ups-battery-calculator'] = function (H) {
  var load = H.inp('number', '', 'e.g. 400');
  var ah = H.inp('number', '', 'e.g. 200');
  var volts = H.sel([['12', '12 V (1 battery)'], ['24', '24 V (2 batteries)'], ['48', '48 V (4 batteries)']], '12');
  var eff = H.inp('number', '85', 'UPS efficiency (%)');
  var dod = H.inp('number', '50', 'Usable battery capacity (%)');
  _b2row(H, [H.field('Load on UPS (watts)', load), H.field('Battery capacity (Ah, per battery)', ah), H.field('Battery voltage', volts)]);
  _b2row(H, [H.field('UPS efficiency (%)', eff), H.field('Usable capacity / depth of discharge (%)', dod)]);
  _b2add(H, H.btn('Calculate Backup Time', function () {
    var L = _b2pos(H, load, 'load in watts'); if (L === null) return;
    var A = _b2pos(H, ah, 'battery Ah'); if (A === null) return;
    var e = _b2pos(H, eff, 'efficiency percentage'); if (e === null) return;
    var d = _b2pos(H, dod, 'usable capacity percentage'); if (d === null) return;
    if (e > 100 || d > 100) { H.out('Efficiency and usable capacity cannot be more than 100%.'); return; }
    var V = parseFloat(volts.value);
    var usableWh = V * A * (e / 100) * (d / 100);
    var hrs = usableWh / L;
    var h = Math.floor(hrs), m = Math.round((hrs - h) * 60);
    if (m === 60) { h++; m = 0; }
    H.out('UPS Backup Time Estimate\n' +
      'Battery: ' + V + ' V, ' + H.fmt(A, 0) + ' Ah (total ' + H.fmt(V * A, 0) + ' Wh)\n' +
      'Usable energy: ' + H.fmt(usableWh, 0) + ' Wh\n' +
      'Load: ' + H.fmt(L, 0) + ' W\n' +
      'ESTIMATED BACKUP: ' + h + ' hour(s) ' + m + ' minute(s)  (' + H.fmt(hrs, 2) + ' hours)\n\n' +
      'Note: Estimate only. Real backup depends on battery age/health, actual load variation, temperature and UPS quality. ' +
      'Lead-acid batteries should not be drained fully (50% usable is a safe default); lithium batteries can use 80-90%.');
  }));
  _b2note(H, 'For 24 V / 48 V systems, enter the Ah of one battery — series batteries add voltage, not Ah.');
};

/* ---------- 4. Land Area Converter ---------- */
TOOLS3['land-area-converter'] = function (H) {
  var val = H.inp('number', '', 'e.g. 10');
  var from = H.sel([['marla', 'Marla'], ['kanal', 'Kanal'], ['acre', 'Acre'],
    ['sqft', 'Square Feet'], ['sqyd', 'Square Yards (Gaz)'], ['hectare', 'Hectare']], 'marla');
  _b2row(H, [H.field('Area value', val), H.field('From unit', from)]);
  _b2add(H, H.btn('Convert Area', function () {
    var v = _b2pos(H, val, 'area value'); if (v === null) return;
    var toSqft = { marla: 272.25, kanal: 5445, acre: 43560, sqft: 1, sqyd: 9, hectare: 107639.104 };
    var sqft = v * toSqft[from.value];
    H.out(H.fmt(v, 4) + ' ' + from.options[from.selectedIndex].text + ' =\n' +
      'Marla: ' + H.fmt(sqft / toSqft.marla, 4) + '\n' +
      'Kanal: ' + H.fmt(sqft / toSqft.kanal, 4) + '\n' +
      'Acre: ' + H.fmt(sqft / toSqft.acre, 6) + '\n' +
      'Square Feet: ' + H.fmt(sqft, 2) + '\n' +
      'Square Yards (Gaz): ' + H.fmt(sqft / toSqft.sqyd, 2) + '\n' +
      'Hectare: ' + H.fmt(sqft / toSqft.hectare, 6) + '\n\n' +
      'Note: Based on 1 Marla = 272.25 sq ft (9 x 30.25 ft, Punjab standard), 1 Kanal = 20 Marla, 1 Acre = 8 Kanal. ' +
      'Marla size can differ by region/tehsil — confirm the local standard in your revenue record (fard) before any deal.');
  }));
};

/* ---------- 5. Brick & Concrete (Mortar) Calculator ---------- */
TOOLS3['brick-concrete-calculator'] = function (H) {
  var len = H.inp('number', '', 'Wall length (feet)');
  var hgt = H.inp('number', '', 'Wall height (feet)');
  var thick = H.sel([['4.5', '4.5 inch (single brick)'], ['9', '9 inch (double brick)'], ['13.5', '13.5 inch']], '9');
  var ratio = H.sel([['6', '1 : 6 (cement : sand)'], ['4', '1 : 4 (cement : sand)'], ['5', '1 : 5 (cement : sand)']], '6');
  var wastage = H.inp('number', '5', 'Wastage (%)');
  _b2row(H, [H.field('Wall length (feet)', len), H.field('Wall height (feet)', hgt)]);
  _b2row(H, [H.field('Wall thickness', thick), H.field('Mortar ratio', ratio), H.field('Wastage (%)', wastage)]);
  _b2add(H, H.btn('Calculate Bricks, Cement & Sand', function () {
    var L = _b2pos(H, len, 'wall length'); if (L === null) return;
    var Ht = _b2pos(H, hgt, 'wall height'); if (Ht === null) return;
    var w = _b2nonneg(H, wastage, 'wastage percentage'); if (w === null) return;
    var T = parseFloat(thick.value), sandParts = parseFloat(ratio.value);
    var wallVol = L * Ht * (T / 12); /* cubic feet */
    /* Standard brick 9 x 4.5 x 3 inch; with mortar joints approx 9.5 x 5 x 3.5 inch */
    var brickWithMortarCuft = (9.5 * 5 * 3.5) / 1728;
    var brickOnlyCuft = (9 * 4.5 * 3) / 1728;
    var bricks = wallVol / brickWithMortarCuft;
    var bricksOrder = Math.ceil(bricks * (1 + w / 100));
    var wetMortar = wallVol - bricks * brickOnlyCuft;
    var dryMortar = wetMortar * 1.3; /* dry volume factor */
    var cementVol = dryMortar / (1 + sandParts);
    var sandVol = dryMortar * sandParts / (1 + sandParts);
    var cementBags = cementVol / 1.25; /* 1 bag = 1.25 cu ft */
    H.out('Brick Wall Material Estimate\n' +
      'Wall: ' + H.fmt(L, 2) + ' ft x ' + H.fmt(Ht, 2) + ' ft x ' + T + ' inch (' + H.fmt(wallVol, 1) + ' cu ft)\n' +
      'Bricks needed: ' + H.fmt(Math.ceil(bricks), 0) + '\n' +
      'Bricks to order (incl. ' + H.fmt(w, 1) + '% wastage): ' + H.fmt(bricksOrder, 0) + '\n' +
      'Cement: ' + H.fmt(cementBags, 2) + ' bags (order ' + Math.ceil(cementBags) + ' bags)\n' +
      'Sand: ' + H.fmt(sandVol, 1) + ' cu ft (' + H.fmt(sandVol / 100, 2) + ' brass / 100 cu ft units)\n\n' +
      'Assumptions: standard 9 x 4.5 x 3 inch bricks, mortar ratio 1:' + sandParts + ', dry mortar factor 1.3, 1 cement bag = 1.25 cu ft. ' +
      'Openings (doors/windows) are not deducted. This is an estimate — confirm quantities and current material rates with your mason/supplier before ordering.');
  }));
  _b2note(H, 'For a wall with big door/window openings, reduce the length or height accordingly, or calculate in parts.');
};

/* ---------- 6. Paint Calculator ---------- */
TOOLS3['paint-calculator'] = function (H) {
  var len = H.inp('number', '', 'Room length (feet)');
  var wid = H.inp('number', '', 'Room width (feet)');
  var hgt = H.inp('number', '10', 'Wall height (feet)');
  var doors = H.inp('number', '1', 'Number of doors');
  var windows = H.inp('number', '2', 'Number of windows');
  var coats = H.inp('number', '2', 'Number of coats');
  var ceiling = H.sel([['no', 'No'], ['yes', 'Yes']], 'no');
  var coverage = H.inp('number', '110', 'Coverage (sq ft per litre, per coat)');
  _b2row(H, [H.field('Room length (feet)', len), H.field('Room width (feet)', wid), H.field('Wall height (feet)', hgt)]);
  _b2row(H, [H.field('Doors', doors), H.field('Windows', windows), H.field('Coats', coats)]);
  _b2row(H, [H.field('Paint ceiling too?', ceiling), H.field('Coverage (sq ft / litre / coat)', coverage)]);
  _b2add(H, H.btn('Calculate Paint Needed', function () {
    var L = _b2pos(H, len, 'room length'); if (L === null) return;
    var W = _b2pos(H, wid, 'room width'); if (W === null) return;
    var Ht = _b2pos(H, hgt, 'wall height'); if (Ht === null) return;
    var d = _b2nonneg(H, doors, 'number of doors'); if (d === null) return;
    var wn = _b2nonneg(H, windows, 'number of windows'); if (wn === null) return;
    var c = _b2pos(H, coats, 'number of coats'); if (c === null) return;
    var cov = _b2pos(H, coverage, 'coverage'); if (cov === null) return;
    var wallArea = 2 * (L + W) * Ht;
    var openings = d * 21 + wn * 15; /* door ~3x7 ft, window ~3x5 ft */
    var paintArea = wallArea - openings + (ceiling.value === 'yes' ? L * W : 0);
    if (paintArea <= 0) { H.out('Doors/windows area is larger than the wall area. Please check your room size and counts.'); return; }
    var litres = paintArea * c / cov;
    H.out('Paint Estimate\n' +
      'Wall area: ' + H.fmt(wallArea, 0) + ' sq ft\n' +
      'Less doors/windows: ' + H.fmt(openings, 0) + ' sq ft' +
      (ceiling.value === 'yes' ? '\nPlus ceiling: ' + H.fmt(L * W, 0) + ' sq ft' : '') + '\n' +
      'Area to paint: ' + H.fmt(paintArea, 0) + ' sq ft x ' + H.fmt(c, 0) + ' coat(s)\n' +
      'PAINT NEEDED: approx ' + H.fmt(litres, 2) + ' litres (buy ' + H.fmt(Math.ceil(litres * 2) / 2, 1) + ' litres to be safe)\n\n' +
      'Note: Estimate only. Actual coverage depends on paint brand/quality, wall condition, primer use and colour change. ' +
      'Check the coverage printed on your paint tin and enter it above; confirm quantity and price with the shop before buying.');
  }));
};

/* ---------- 7. Tile Calculator ---------- */
TOOLS3['tile-calculator'] = function (H) {
  var fl = H.inp('number', '', 'Floor length (feet)');
  var fw = H.inp('number', '', 'Floor width (feet)');
  var tl = H.inp('number', '24', 'Tile length (inches)');
  var tw = H.inp('number', '24', 'Tile width (inches)');
  var wastage = H.inp('number', '10', 'Wastage / cutting (%)');
  var perBox = H.inp('number', '', 'Tiles per box (optional)');
  _b2row(H, [H.field('Floor length (feet)', fl), H.field('Floor width (feet)', fw)]);
  _b2row(H, [H.field('Tile length (inches)', tl), H.field('Tile width (inches)', tw)]);
  _b2row(H, [H.field('Wastage (%)', wastage), H.field('Tiles per box (optional)', perBox)]);
  _b2add(H, H.btn('Calculate Tiles', function () {
    var L = _b2pos(H, fl, 'floor length'); if (L === null) return;
    var W = _b2pos(H, fw, 'floor width'); if (W === null) return;
    var TL = _b2pos(H, tl, 'tile length'); if (TL === null) return;
    var TW = _b2pos(H, tw, 'tile width'); if (TW === null) return;
    var w = _b2nonneg(H, wastage, 'wastage percentage'); if (w === null) return;
    var floorSqft = L * W, tileSqft = (TL / 12) * (TW / 12);
    var tiles = Math.ceil(floorSqft / tileSqft * (1 + w / 100));
    var boxText = '';
    var pb = H.num(perBox, NaN);
    if (isFinite(pb) && pb > 0) boxText = '\nBoxes to buy (' + H.fmt(pb, 0) + ' tiles/box): ' + Math.ceil(tiles / pb) + ' box(es)';
    else if ((perBox.value || '').trim() !== '') { H.out('Please enter a valid tiles-per-box number, or leave it empty.'); return; }
    H.out('Tile Estimate\n' +
      'Floor area: ' + H.fmt(floorSqft, 1) + ' sq ft\n' +
      'One tile covers: ' + H.fmt(tileSqft, 2) + ' sq ft\n' +
      'Tiles without wastage: ' + Math.ceil(floorSqft / tileSqft) + '\n' +
      'TILES TO BUY (incl. ' + H.fmt(w, 1) + '% wastage): ' + tiles + boxText + '\n\n' +
      'Note: Estimate only. Diagonal patterns, borders and many cuts need extra tiles. Keep a few spare tiles from the same batch for future repairs, and confirm box coverage/price with the shop.');
  }));
};

/* ---------- 8. Fuel Cost Calculator ---------- */
TOOLS3['fuel-cost-calculator'] = function (H) {
  var dist = H.inp('number', '', 'Distance (km)');
  var avg = H.inp('number', '', 'Average (km per litre)');
  var price = H.inp('number', '', 'Fuel price per litre (Rs)');
  var persons = H.inp('number', '1', 'Persons sharing cost');
  var trip = H.sel([['one', 'One way'], ['round', 'Round trip (x2)']], 'one');
  _b2row(H, [H.field('Distance (km)', dist), H.field('Vehicle average (km/litre)', avg)]);
  _b2row(H, [H.field('Fuel price (Rs/litre) — check current rate', price), H.field('Persons sharing', persons), H.field('Trip type', trip)]);
  _b2add(H, H.btn('Calculate Fuel Cost', function () {
    var d = _b2pos(H, dist, 'distance'); if (d === null) return;
    var a = _b2pos(H, avg, 'vehicle average'); if (a === null) return;
    var p = _b2pos(H, price, 'fuel price'); if (p === null) return;
    var n = _b2pos(H, persons, 'number of persons'); if (n === null) return;
    var totalDist = trip.value === 'round' ? d * 2 : d;
    var litres = totalDist / a, cost = litres * p;
    H.out('Fuel Cost Estimate\n' +
      'Total distance: ' + H.fmt(totalDist, 1) + ' km' + (trip.value === 'round' ? ' (round trip)' : '') + '\n' +
      'Fuel needed: ' + H.fmt(litres, 2) + ' litres\n' +
      'TOTAL FUEL COST: Rs ' + H.fmt(cost, 2) + '\n' +
      'Cost per km: Rs ' + H.fmt(cost / totalDist, 2) + '\n' +
      (n > 1 ? 'Per person (' + H.fmt(n, 0) + ' persons): Rs ' + H.fmt(cost / n, 2) + '\n' : '') +
      '\nNote: Estimate only. Real average varies with traffic, AC, load and driving style. Fuel prices change frequently — enter today\'s pump price yourself.');
  }));
};

/* ---------- 9. Gold Weight Converter ---------- */
TOOLS3['gold-weight-converter'] = function (H) {
  var val = H.inp('number', '', 'e.g. 1');
  var from = H.sel([['tola', 'Tola'], ['gram', 'Gram'], ['masha', 'Masha'],
    ['ratti', 'Ratti'], ['ounce', 'Troy Ounce']], 'tola');
  var price = H.inp('number', '', 'Price per tola (Rs, optional)');
  _b2row(H, [H.field('Gold weight', val), H.field('From unit', from)]);
  _b2row(H, [H.field('Gold price per tola (Rs, optional — enter today\'s rate)', price)]);
  _b2add(H, H.btn('Convert Gold Weight', function () {
    var v = _b2pos(H, val, 'gold weight'); if (v === null) return;
    var toGram = { tola: 11.6638, gram: 1, masha: 11.6638 / 12, ratti: 11.6638 / 96, ounce: 31.1035 };
    var grams = v * toGram[from.value];
    var tola = grams / toGram.tola;
    var valueText = '';
    var p = H.num(price, NaN);
    if (isFinite(p) && p > 0) valueText = '\nEstimated value at Rs ' + H.fmt(p, 0) + '/tola: Rs ' + H.fmt(tola * p, 2);
    else if ((price.value || '').trim() !== '') { H.out('Please enter a valid price per tola, or leave it empty.'); return; }
    H.out(H.fmt(v, 4) + ' ' + from.options[from.selectedIndex].text + ' =\n' +
      'Tola: ' + H.fmt(tola, 4) + '\n' +
      'Gram: ' + H.fmt(grams, 3) + '\n' +
      'Masha: ' + H.fmt(grams / toGram.masha, 3) + '\n' +
      'Ratti: ' + H.fmt(grams / toGram.ratti, 2) + '\n' +
      'Troy Ounce: ' + H.fmt(grams / toGram.ounce, 4) + valueText + '\n\n' +
      'Note: 1 Tola = 11.6638 g, 1 Tola = 12 Masha = 96 Ratti, 1 Troy Ounce = 31.1035 g. ' +
      'Gold price changes daily and jewellers add making charges / deduct wastage — check today\'s rate and karat (24K/22K/21K) with your jeweller. Value above assumes the entered rate applies to this gold.');
  }));
};

/* ---------- 10. Hijri Date Converter ---------- */
TOOLS3['hijri-date-converter'] = function (H) {
  var gDate = H.inp('date', _b2today(), '');
  var hDay = H.inp('number', '', 'Day (1-30)');
  var hMonth = H.sel([['1', '1 - Muharram'], ['2', '2 - Safar'], ['3', '3 - Rabi al-Awwal'],
    ['4', '4 - Rabi al-Thani'], ['5', '5 - Jumada al-Awwal'], ['6', '6 - Jumada al-Thani'],
    ['7', '7 - Rajab'], ['8', '8 - Shaban'], ['9', '9 - Ramadan'], ['10', '10 - Shawwal'],
    ['11', '11 - Dhul Qadah'], ['12', '12 - Dhul Hijjah']], '9');
  var hYear = H.inp('number', '', 'Hijri year e.g. 1447');
  _b2row(H, [H.field('Gregorian date', gDate)]);
  _b2add(H, H.btn('Gregorian → Hijri', function () {
    if (!gDate.value) { H.out('Please select a Gregorian date.'); return; }
    var d = new Date(gDate.value + 'T12:00:00');
    if (isNaN(d)) { H.out('That date is not valid. Please pick a correct date.'); return; }
    try {
      var en = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).format(d);
      var ar = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
      H.out('Gregorian: ' + d.toDateString() + '\nHijri: ' + en + '\nHijri (Arabic): ' + ar +
        '\n\nNote: Calculated with the browser\'s Islamic (tabular/Umm al-Qura) calendar. Actual Hijri dates depend on moon sighting in your country and may differ by 1 day.');
    } catch (e) { H.out('Your browser does not support the Islamic calendar conversion. Please try a modern browser.'); }
  }));
  _b2row(H, [H.field('Hijri day', hDay), H.field('Hijri month', hMonth), H.field('Hijri year (AH)', hYear)]);
  _b2add(H, H.btn('Hijri → Gregorian', function () {
    var day = _b2pos(H, hDay, 'Hijri day'); if (day === null) return;
    var year = _b2pos(H, hYear, 'Hijri year'); if (year === null) return;
    var month = parseInt(hMonth.value, 10);
    day = Math.floor(day); year = Math.floor(year);
    if (day > 30) { H.out('Hijri day must be between 1 and 30.'); return; }
    function parts(date) {
      var p = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(date);
      var o = {};
      p.forEach(function (x) { if (x.type === 'day' || x.type === 'month' || x.type === 'year') o[x.type] = parseInt(x.value, 10); });
      return o;
    }
    try {
      /* Estimate Gregorian date, then binary-search the exact day. */
      var estYear = Math.floor(year * 0.970224 + 621.564);
      var lo = new Date(Date.UTC(estYear - 2, 0, 1)), hi = new Date(Date.UTC(estYear + 3, 0, 1));
      var target = year * 372 + month * 31 + day;
      var found = null;
      for (var i = 0; i < 40 && lo <= hi; i++) {
        var mid = new Date((lo.getTime() + hi.getTime()) / 2);
        mid.setUTCHours(12, 0, 0, 0);
        var p = parts(mid), cur = p.year * 372 + p.month * 31 + p.day;
        if (cur === target) { found = mid; break; }
        if (cur < target) lo = new Date(mid.getTime() + 86400000); else hi = new Date(mid.getTime() - 86400000);
      }
      if (!found) { H.out('Could not convert that Hijri date. It may not exist (some Hijri months have only 29 days) — please check the day and try again.'); return; }
      H.out('Hijri: ' + day + ' ' + hMonth.options[hMonth.selectedIndex].text.split(' - ')[1] + ' ' + year + ' AH\n' +
        'Gregorian (approx): ' + found.toUTCString().slice(0, 16) +
        '\n\nNote: Approximate conversion using the browser\'s Islamic calendar. Moon-sighting based dates in your country may differ by 1 day.');
    } catch (e) { H.out('Your browser does not support the Islamic calendar conversion. Please try a modern browser.'); }
  }, true));
  _b2note(H, 'Both directions are supported. For Ramadan/Eid, always follow your local moon-sighting announcement.');
};

/* ---------- 11. Prayer Times ---------- */
TOOLS3['prayer-times'] = function (H) {
  var city = H.inp('text', '', 'e.g. Lahore');
  var country = H.inp('text', 'Pakistan', 'e.g. Pakistan');
  var method = H.sel([['1', 'University of Islamic Sciences, Karachi'], ['2', 'ISNA (North America)'],
    ['3', 'Muslim World League'], ['4', 'Umm al-Qura, Makkah'], ['5', 'Egyptian General Authority']], '1');
  _b2row(H, [H.field('City', city), H.field('Country', country)]);
  _b2row(H, [H.field('Calculation method', method)]);
  _b2add(H, H.btn('Get Prayer Times', function () {
    var v = _b2req(H, [[city, 'City'], [country, 'Country']]); if (!v) return;
    H.out('Loading prayer times for ' + v[0] + ', ' + v[1] + ' ...');
    var url = 'https://api.aladhan.com/v1/timingsByCity?city=' + encodeURIComponent(v[0]) +
      '&country=' + encodeURIComponent(v[1]) + '&method=' + encodeURIComponent(method.value);
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.code !== 200 || !j.data || !j.data.timings) throw new Error('bad data');
      var t = j.data.timings, d = j.data.date, meta = j.data.meta || {};
      var order = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
      var lines = order.map(function (k) { return k + ': ' + (t[k] || '-'); }).join('\n');
      H.out('Prayer Times — ' + v[0] + ', ' + v[1] + '\n' +
        'Date: ' + (d && d.readable ? d.readable : '') +
        (d && d.hijri ? '  |  Hijri: ' + d.hijri.day + ' ' + d.hijri.month.en + ' ' + d.hijri.year + ' AH' : '') + '\n' +
        (meta.timezone ? 'Timezone: ' + meta.timezone + '\n' : '') + '\n' + lines +
        '\n\nSource: Aladhan API. Times are calculated; your local mosque timetable may differ by a few minutes — follow your mosque for congregation.');
    }).catch(function () {
      H.out('Could not load prayer times. Please check the city/country spelling and your internet connection, then try again.\n' +
        'Example: City = Lahore, Country = Pakistan.');
    });
  }));
  _b2note(H, 'Needs internet. Default method is University of Islamic Sciences, Karachi (commonly used in Pakistan).');
};

/* ---------- 12. Qibla Direction ---------- */
TOOLS3['qibla-direction'] = function (H) {
  var lat = H.inp('number', '', 'e.g. 31.5204 (Lahore)');
  var lng = H.inp('number', '', 'e.g. 74.3587 (Lahore)');
  _b2row(H, [H.field('Your latitude', lat), H.field('Your longitude', lng)]);
  var canvas = document.createElement('canvas');
  canvas.width = 280; canvas.height = 280;
  canvas.style.cssText = 'display:block;margin:14px auto;max-width:100%';
  function draw(bearing) {
    var ctx = canvas.getContext('2d'), cx = 140, cy = 140, R = 118;
    ctx.clearRect(0, 0, 280, 280);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#888'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var dirs = [['N', 0], ['E', 90], ['S', 180], ['W', 270]];
    dirs.forEach(function (d) {
      var a = (d[1] - 90) * Math.PI / 180;
      ctx.fillStyle = d[0] === 'N' ? '#c0392b' : '#555';
      ctx.fillText(d[0], cx + Math.cos(a) * (R - 16), cy + Math.sin(a) * (R - 16));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - 30), cy + Math.sin(a) * (R - 30));
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1; ctx.stroke();
    });
    if (bearing !== null && isFinite(bearing)) {
      var a2 = (bearing - 90) * Math.PI / 180;
      var x = cx + Math.cos(a2) * (R - 34), y = cy + Math.sin(a2) * (R - 34);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y);
      ctx.strokeStyle = '#1a7f4b'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - Math.cos(a2 - 0.42) * 16, y - Math.sin(a2 - 0.42) * 16);
      ctx.lineTo(x - Math.cos(a2 + 0.42) * 16, y - Math.sin(a2 + 0.42) * 16);
      ctx.closePath(); ctx.fillStyle = '#1a7f4b'; ctx.fill();
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#1a7f4b';
      ctx.fillText('Qibla', cx + Math.cos(a2) * (R - 52), cy + Math.sin(a2) * (R - 52));
    }
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = '#333'; ctx.fill();
  }
  draw(null);
  function calc() {
    var la = H.num(lat, NaN), lo = H.num(lng, NaN);
    if (!isFinite(la) || !isFinite(lo)) { H.out('Please enter your latitude and longitude, or use the "Use My Location" button.'); return; }
    if (la < -90 || la > 90 || lo < -180 || lo > 180) { H.out('Latitude must be between -90 and 90, longitude between -180 and 180.'); return; }
    var kaabaLat = 21.4225 * Math.PI / 180, kaabaLng = 39.8262 * Math.PI / 180;
    var phi = la * Math.PI / 180, dLng = kaabaLng - lo * Math.PI / 180;
    var y = Math.sin(dLng);
    var x = Math.cos(phi) * Math.tan(kaabaLat) - Math.sin(phi) * Math.cos(dLng);
    var bearing = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    var names = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
    draw(bearing);
    H.out('Qibla Direction\nFrom: ' + H.fmt(la, 4) + ', ' + H.fmt(lo, 4) + '\n' +
      'QIBLA BEARING: ' + H.fmt(bearing, 1) + '° from True North (clockwise)\n' +
      'General direction: ' + names[Math.round(bearing / 45) % 8] + '\n\n' +
      'How to use: Hold a compass flat, find North, then turn clockwise ' + H.fmt(bearing, 0) + '° — that is the Qibla. ' +
      'Note: Phone compasses can be off due to metal/magnetic interference; calibrate away from electronics. Bearing is to the Kaaba (21.4225, 39.8262).');
  }
  _b2row(H, [H.btn('Calculate Qibla', calc),
    H.btn('Use My Location', function () {
      if (!navigator.geolocation) { H.out('Geolocation is not supported by this browser. Please enter latitude/longitude manually.'); return; }
      H.out('Getting your location... please allow location permission.');
      navigator.geolocation.getCurrentPosition(function (pos) {
        lat.value = pos.coords.latitude.toFixed(6);
        lng.value = pos.coords.longitude.toFixed(6);
        calc();
      }, function () {
        H.out('Location permission denied or unavailable. Please enter your latitude and longitude manually (you can copy them from Google Maps).');
      }, { timeout: 10000 });
    }, true)]);
  _b2add(H, canvas);
  _b2note(H, 'The green arrow shows the Qibla direction on a North-up compass.');
};

/* ---------- 13. Urdu Keyboard ---------- */
TOOLS3['urdu-keyboard'] = function (H) {
  var area = H.area('', 'یہاں اردو لکھیں…');
  area.setAttribute('dir', 'rtl');
  area.style.cssText = 'width:100%;min-height:130px;font-size:24px;line-height:1.9;text-align:right';
  var size = H.sel([['18', 'Small (18px)'], ['24', 'Medium (24px)'], ['32', 'Large (32px)'], ['42', 'Extra Large (42px)']], '24');
  size.addEventListener('change', function () { area.style.fontSize = size.value + 'px'; });
  _b2add(H, H.field('اردو متن (Urdu text)', area));
  var rows = [
    ['ق', 'و', 'ع', 'ر', 'ت', 'ے', 'ء', 'ی', 'ہ', 'پ'],
    ['ا', 'س', 'د', 'ف', 'گ', 'ھ', 'ج', 'ک', 'ل'],
    ['ز', 'ش', 'چ', 'ط', 'ب', 'ن', 'م', '،', '۔', '؟'],
    ['ٹ', 'ڈ', 'ڑ', 'ژ', 'خ', 'ذ', 'ض', 'ث', 'ص', 'ظ'],
    ['غ', 'ں', 'ؤ', 'ئ', 'آ', 'أ', 'إ', 'ۃ', 'ٰ', 'ٓ']
  ];
  function insert(ch) {
    var s = area.selectionStart != null ? area.selectionStart : area.value.length;
    var e = area.selectionEnd != null ? area.selectionEnd : area.value.length;
    area.value = area.value.slice(0, s) + ch + area.value.slice(e);
    area.focus();
    try { area.setSelectionRange(s + ch.length, s + ch.length); } catch (err) {}
  }
  rows.forEach(function (row) {
    var d = document.createElement('div');
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'display:flex;gap:6px;justify-content:center;margin:6px 0;flex-wrap:wrap';
    row.forEach(function (ch) {
      var b = H.btn(ch, function () { insert(ch); }, true);
      b.style.cssText += ';min-width:46px;font-size:22px;padding:8px 0';
      d.appendChild(b);
    });
    _b2add(H, d);
  });
  _b2row(H, [
    H.btn('Space (جگہ)', function () { insert(' '); }, true),
    H.btn('⌫ Backspace', function () {
      var s = area.selectionStart != null ? area.selectionStart : area.value.length;
      if (s > 0) { area.value = area.value.slice(0, s - 1) + area.value.slice(area.selectionEnd || s); }
      area.focus();
      try { area.setSelectionRange(Math.max(0, s - 1), Math.max(0, s - 1)); } catch (err) {}
    }, true),
    H.btn('Enter ↵', function () { insert('\n'); }, true),
    H.btn('Clear (صاف کریں)', function () { area.value = ''; area.focus(); }, true)
  ]);
  _b2row(H, [H.field('Font size', size), H.copyBtn(function () { return area.value; })]);
  _b2note(H, 'Click the Urdu keys to type, or type directly in the box. Use Copy to copy your Urdu text anywhere.');
};

/* ---------- 14. English ⇄ Urdu Translator ---------- */
TOOLS3['english-urdu-translator'] = function (H) {
  var text = H.area('', 'Type text to translate...');
  text.style.cssText = 'width:100%;min-height:110px';
  var dir = H.sel([['en|ur', 'English → Urdu (اردو)'], ['ur|en', 'Urdu (اردو) → English']], 'en|ur');
  _b2add(H, H.field('Text to translate', text));
  _b2row(H, [H.field('Direction', dir),
    H.btn('Swap Direction', function () {
      dir.value = dir.value === 'en|ur' ? 'ur|en' : 'en|ur';
      text.setAttribute('dir', dir.value === 'ur|en' ? 'rtl' : 'ltr');
    }, true)]);
  var lastResult = '';
  _b2row(H, [H.btn('Translate', function () {
    var q = (text.value || '').trim();
    if (!q) { H.out('Please type some text first.'); return; }
    if (q.length > 500) { H.out('Text is too long for the free translation service (max about 500 characters). Please translate in smaller parts.'); return; }
    H.out('Translating...');
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) +
      '&langpair=' + encodeURIComponent(dir.value);
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var out = j && j.responseData && j.responseData.translatedText;
      if (!out) throw new Error('no result');
      if (/QUERY LENGTH LIMIT|INVALID|NO QUERY/i.test(out)) throw new Error(out);
      lastResult = out;
      H.out(out + '\n\n— Translated via MyMemory (free service). Machine translation can make mistakes; check important text. Free daily limit applies.');
    }).catch(function (e) {
      lastResult = '';
      H.out('Translation failed. The free MyMemory service may have reached its daily limit, or there is no internet connection. Please try again later with shorter text.');
    });
  }), H.copyBtn(function () { return lastResult; })]);
  _b2note(H, 'Free MyMemory translation — needs internet, about 500 characters at a time, daily free limit applies.');
};

/* ---------- 15. Marriage Biodata Maker ---------- */
TOOLS3['marriage-biodata-maker'] = function (H) {
  var name = H.inp('text', '', 'Full name');
  var dob = H.inp('date', '', '');
  var height = H.inp('text', '', 'e.g. 5 ft 8 in');
  var edu = H.inp('text', '', 'e.g. BS Computer Science');
  var job = H.inp('text', '', 'e.g. Software Engineer');
  var income = H.inp('text', '', 'e.g. Rs 150,000 / month (optional)');
  var father = H.inp('text', '', "Father's name & occupation");
  var mother = H.inp('text', '', "Mother's name & occupation");
  var siblings = H.inp('text', '', 'e.g. 1 brother, 2 sisters');
  var city = H.inp('text', '', 'Current city');
  var sect = H.inp('text', '', 'Caste / sect (optional)');
  var contact = H.inp('text', '', 'Contact number / email');
  var about = H.area('', 'A few lines about yourself, hobbies, expectations... (optional)');
  about.style.cssText = 'width:100%;min-height:80px';
  _b2row(H, [H.field('Full name *', name), H.field('Date of birth', dob), H.field('Height', height)]);
  _b2row(H, [H.field('Education', edu), H.field('Occupation', job), H.field('Monthly income', income)]);
  _b2row(H, [H.field("Father's name / occupation", father), H.field("Mother's name / occupation", mother)]);
  _b2row(H, [H.field('Siblings', siblings), H.field('City', city), H.field('Caste / sect (optional)', sect)]);
  _b2row(H, [H.field('Contact', contact)]);
  _b2add(H, H.field('About me (optional)', about));
  _b2add(H, H.btn('Create & Print Biodata', function () {
    var v = _b2req(H, [[name, 'Full name']]); if (!v) return;
    var age = '';
    if (dob.value) {
      var b = new Date(dob.value + 'T12:00:00'), now = new Date();
      if (!isNaN(b) && b < now) {
        var a = now.getFullYear() - b.getFullYear();
        if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) a--;
        age = a + ' years';
      }
    }
    var rows = [['Name', name.value], ['Date of Birth', dob.value], ['Age', age], ['Height', height.value],
      ['Education', edu.value], ['Occupation', job.value], ['Monthly Income', income.value],
      ["Father", father.value], ['Mother', mother.value], ['Siblings', siblings.value],
      ['City', city.value], ['Caste / Sect', sect.value], ['Contact', contact.value]]
      .filter(function (r) { return (r[1] || '').trim(); });
    var plain = 'MARRIAGE BIODATA\n' + rows.map(function (r) { return r[0] + ': ' + r[1].trim(); }).join('\n') +
      (about.value.trim() ? '\n\nAbout Me:\n' + about.value.trim() : '');
    var html = '<h1>Marriage Biodata</h1><p class="sub">Bismillah-ir-Rahman-ir-Rahim</p><div class="rule"></div>' +
      '<table>' + rows.map(function (r) {
        return '<tr><th style="width:34%">' + H.esc(r[0]) + '</th><td>' + H.esc(r[1].trim()) + '</td></tr>';
      }).join('') + '</table>' +
      (about.value.trim() ? '<h2>About Me</h2><p>' + H.esc(about.value.trim()).replace(/\n/g, '<br>') + '</p>' : '');
    _b2print(H, 'Marriage Biodata - ' + name.value.trim(), html, plain);
  }));
  _b2note(H, 'Only filled fields appear in the biodata. Share contact details only with people you trust.');
};

/* ---------- 16. Rent Receipt Generator ---------- */
TOOLS3['rent-receipt-generator'] = function (H) {
  var no = H.inp('text', '', 'Receipt no. e.g. 101');
  var date = H.inp('date', _b2today(), '');
  var landlord = H.inp('text', '', 'Landlord / owner name');
  var tenant = H.inp('text', '', 'Tenant name');
  var property = H.inp('text', '', 'House / shop address');
  var month = H.inp('text', '', 'e.g. January 2027');
  var amount = H.inp('number', '', 'Rent amount (Rs)');
  var mode = H.sel([['Cash', 'Cash'], ['Bank Transfer', 'Bank Transfer'], ['Cheque', 'Cheque'], ['JazzCash / EasyPaisa', 'JazzCash / EasyPaisa']], 'Cash');
  _b2row(H, [H.field('Receipt no.', no), H.field('Date', date), H.field('Rent month *', month)]);
  _b2row(H, [H.field('Landlord name *', landlord), H.field('Tenant name *', tenant)]);
  _b2row(H, [H.field('Property address', property), H.field('Rent amount (Rs) *', amount), H.field('Payment mode', mode)]);
  _b2add(H, H.btn('Create & Print Receipt', function () {
    var v = _b2req(H, [[landlord, 'Landlord name'], [tenant, 'Tenant name'], [month, 'Rent month']]); if (!v) return;
    var amt = _b2pos(H, amount, 'rent amount'); if (amt === null) return;
    var words = _b2words(amt) + ' Rupees Only';
    var plain = 'RENT RECEIPT' + (no.value.trim() ? '  No: ' + no.value.trim() : '') + '\nDate: ' + date.value + '\n' +
      'Received with thanks from ' + tenant.value.trim() + ' the sum of Rs ' + H.fmt(amt, 2) + ' (' + words + ') ' +
      'as rent for the month of ' + month.value.trim() +
      (property.value.trim() ? ' for the property at ' + property.value.trim() : '') +
      ', paid via ' + mode.value + '.\nLandlord: ' + landlord.value.trim();
    var html = '<h1>Rent Receipt</h1><p class="sub">' +
      (no.value.trim() ? 'Receipt No: ' + H.esc(no.value.trim()) + ' &nbsp;|&nbsp; ' : '') + 'Date: ' + H.esc(date.value) + '</p>' +
      '<div class="rule"></div><p>Received with thanks from <strong>' + H.esc(tenant.value.trim()) + '</strong> ' +
      'the sum of <strong>Rs ' + H.fmt(amt, 2) + '</strong> (' + H.esc(words) + ') as rent for the month of ' +
      '<strong>' + H.esc(month.value.trim()) + '</strong>' +
      (property.value.trim() ? ' for the property situated at <strong>' + H.esc(property.value.trim()) + '</strong>' : '') +
      ', paid via ' + H.esc(mode.value) + '.</p>' +
      '<table><tr><th>Tenant</th><td>' + H.esc(tenant.value.trim()) + '</td><th>Amount</th><td class="right">Rs ' + H.fmt(amt, 2) + '</td></tr>' +
      '<tr><th>Rent Month</th><td>' + H.esc(month.value.trim()) + '</td><th>Payment Mode</th><td>' + H.esc(mode.value) + '</td></tr></table>' +
      '<div class="sig"><div>Tenant Signature</div><div>' + H.esc(landlord.value.trim()) + '<br>Landlord Signature</div></div>';
    _b2print(H, 'Rent Receipt - ' + month.value.trim(), html, plain);
  }));
};

/* ---------- 17. Experience Letter Generator ---------- */
TOOLS3['experience-letter-generator'] = function (H) {
  var company = H.inp('text', '', 'Company name');
  var address = H.inp('text', '', 'Company address (optional)');
  var employee = H.inp('text', '', 'Employee full name');
  var designation = H.inp('text', '', 'e.g. Sales Executive');
  var from = H.inp('date', '', '');
  var to = H.inp('date', '', '');
  var duties = H.area('', 'Main duties / skills (optional, one per line)');
  duties.style.cssText = 'width:100%;min-height:70px';
  var signatory = H.inp('text', '', 'Signatory name');
  var signTitle = H.inp('text', '', 'e.g. HR Manager');
  var date = H.inp('date', _b2today(), '');
  _b2row(H, [H.field('Company name *', company), H.field('Company address', address), H.field('Letter date', date)]);
  _b2row(H, [H.field('Employee name *', employee), H.field('Designation *', designation)]);
  _b2row(H, [H.field('Worked from *', from), H.field('Worked to *', to)]);
  _b2add(H, H.field('Duties / skills (optional)', duties));
  _b2row(H, [H.field('Signatory name', signatory), H.field('Signatory title', signTitle)]);
  _b2add(H, H.btn('Create & Print Letter', function () {
    var v = _b2req(H, [[company, 'Company name'], [employee, 'Employee name'], [designation, 'Designation'],
      [from, 'Worked from date'], [to, 'Worked to date']]); if (!v) return;
    if (to.value < from.value) { H.out('"Worked to" date cannot be before "Worked from" date.'); return; }
    var dutyLines = duties.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    var plain = company.value.trim() + (address.value.trim() ? '\n' + address.value.trim() : '') +
      '\nDate: ' + date.value + '\n\nEXPERIENCE LETTER\n\n' +
      'This is to certify that ' + employee.value.trim() + ' worked at ' + company.value.trim() +
      ' as ' + designation.value.trim() + ' from ' + from.value + ' to ' + to.value + '.\n' +
      (dutyLines.length ? 'During this period, responsibilities included:\n- ' + dutyLines.join('\n- ') + '\n' : '') +
      'We found ' + employee.value.trim() + ' to be sincere, hardworking and professional. We wish them success in future endeavours.\n\n' +
      (signatory.value.trim() || 'Authorized Signatory') + (signTitle.value.trim() ? '\n' + signTitle.value.trim() : '') +
      '\n' + company.value.trim();
    var html = '<h1>' + H.esc(company.value.trim()) + '</h1>' +
      (address.value.trim() ? '<p class="sub">' + H.esc(address.value.trim()) + '</p>' : '') +
      '<div class="rule"></div><p style="text-align:right">Date: ' + H.esc(date.value) + '</p>' +
      '<h2 style="text-align:center;text-decoration:underline">Experience Letter</h2>' +
      '<p>This is to certify that <strong>' + H.esc(employee.value.trim()) + '</strong> worked at <strong>' +
      H.esc(company.value.trim()) + '</strong> as <strong>' + H.esc(designation.value.trim()) + '</strong> from ' +
      H.esc(from.value) + ' to ' + H.esc(to.value) + '.</p>' +
      (dutyLines.length ? '<p>During this period, responsibilities included:</p><ul>' +
        dutyLines.map(function (d) { return '<li>' + H.esc(d) + '</li>'; }).join('') + '</ul>' : '') +
      '<p>We found ' + H.esc(employee.value.trim()) + ' to be sincere, hardworking and professional in conduct. ' +
      'We wish them every success in their future endeavours.</p>' +
      '<div class="sig"><div style="text-align:left;border-top:none"></div><div>' +
      H.esc(signatory.value.trim() || 'Authorized Signatory') +
      (signTitle.value.trim() ? '<br>' + H.esc(signTitle.value.trim()) : '') +
      '<br>' + H.esc(company.value.trim()) + '</div></div>';
    _b2print(H, 'Experience Letter - ' + employee.value.trim(), html, plain);
  }));
  _b2note(H, 'Use only true employment details — the letter should be issued/signed by the employer.');
};

/* ---------- 18. Offer Letter Generator ---------- */
TOOLS3['offer-letter-generator'] = function (H) {
  var company = H.inp('text', '', 'Company name');
  var candidate = H.inp('text', '', 'Candidate full name');
  var position = H.inp('text', '', 'e.g. Graphic Designer');
  var salary = H.inp('number', '', 'Monthly salary (Rs)');
  var joining = H.inp('date', '', '');
  var location = H.inp('text', '', 'Work location / Remote');
  var type = H.sel([['Full-time', 'Full-time'], ['Part-time', 'Part-time'], ['Contract', 'Contract'], ['Internship', 'Internship']], 'Full-time');
  var probation = H.inp('text', '', 'e.g. 3 months (optional)');
  var signatory = H.inp('text', '', 'Signatory name');
  var signTitle = H.inp('text', '', 'e.g. CEO / HR Manager');
  var date = H.inp('date', _b2today(), '');
  _b2row(H, [H.field('Company name *', company), H.field('Letter date', date)]);
  _b2row(H, [H.field('Candidate name *', candidate), H.field('Position *', position)]);
  _b2row(H, [H.field('Monthly salary (Rs) *', salary), H.field('Joining date *', joining), H.field('Job type', type)]);
  _b2row(H, [H.field('Work location', location), H.field('Probation period', probation)]);
  _b2row(H, [H.field('Signatory name', signatory), H.field('Signatory title', signTitle)]);
  _b2add(H, H.btn('Create & Print Offer Letter', function () {
    var v = _b2req(H, [[company, 'Company name'], [candidate, 'Candidate name'], [position, 'Position'], [joining, 'Joining date']]);
    if (!v) return;
    var sal = _b2pos(H, salary, 'monthly salary'); if (sal === null) return;
    var plain = company.value.trim() + '\nDate: ' + date.value + '\n\nOFFER LETTER\n\nDear ' + candidate.value.trim() + ',\n' +
      'We are pleased to offer you the position of ' + position.value.trim() + ' (' + type.value + ') at ' + company.value.trim() + '.\n' +
      'Monthly salary: Rs ' + H.fmt(sal, 2) + ' (' + _b2words(sal) + ' Rupees Only)\n' +
      'Joining date: ' + joining.value + (location.value.trim() ? '\nWork location: ' + location.value.trim() : '') +
      (probation.value.trim() ? '\nProbation period: ' + probation.value.trim() : '') +
      '\nPlease confirm your acceptance by signing and returning a copy of this letter.\nWe look forward to welcoming you to the team.\n\n' +
      (signatory.value.trim() || 'Authorized Signatory') + (signTitle.value.trim() ? '\n' + signTitle.value.trim() : '') +
      '\n' + company.value.trim() + '\n\nAccepted by: ' + candidate.value.trim() + '  Signature: __________  Date: __________';
    var html = '<h1>' + H.esc(company.value.trim()) + '</h1><div class="rule"></div>' +
      '<p style="text-align:right">Date: ' + H.esc(date.value) + '</p>' +
      '<h2 style="text-align:center;text-decoration:underline">Offer Letter</h2>' +
      '<p>Dear <strong>' + H.esc(candidate.value.trim()) + '</strong>,</p>' +
      '<p>We are pleased to offer you the position of <strong>' + H.esc(position.value.trim()) + '</strong> (' +
      H.esc(type.value) + ') at <strong>' + H.esc(company.value.trim()) + '</strong> on the following terms:</p>' +
      '<table><tr><th style="width:40%">Position</th><td>' + H.esc(position.value.trim()) + '</td></tr>' +
      '<tr><th>Monthly Salary</th><td>Rs ' + H.fmt(sal, 2) + ' (' + H.esc(_b2words(sal)) + ' Rupees Only)</td></tr>' +
      '<tr><th>Joining Date</th><td>' + H.esc(joining.value) + '</td></tr>' +
      (location.value.trim() ? '<tr><th>Work Location</th><td>' + H.esc(location.value.trim()) + '</td></tr>' : '') +
      (probation.value.trim() ? '<tr><th>Probation Period</th><td>' + H.esc(probation.value.trim()) + '</td></tr>' : '') +
      '</table><p>Please confirm your acceptance by signing and returning a copy of this letter. ' +
      'We look forward to welcoming you to the team.</p>' +
      '<div class="sig"><div>Accepted by<br>' + H.esc(candidate.value.trim()) + '</div><div>' +
      H.esc(signatory.value.trim() || 'Authorized Signatory') +
      (signTitle.value.trim() ? '<br>' + H.esc(signTitle.value.trim()) : '') +
      '<br>' + H.esc(company.value.trim()) + '</div></div>';
    _b2print(H, 'Offer Letter - ' + candidate.value.trim(), html, plain);
  }));
};

/* ---------- 19. Leave Application Generator ---------- */
TOOLS3['leave-application-generator'] = function (H) {
  var name = H.inp('text', '', 'Your full name');
  var designation = H.inp('text', '', 'Your designation / class');
  var toWhom = H.inp('text', '', 'e.g. The Manager, ABC Company / The Principal');
  var type = H.sel([['Casual Leave', 'Casual Leave'], ['Sick Leave', 'Sick Leave'],
    ['Annual Leave', 'Annual Leave'], ['Emergency Leave', 'Emergency Leave'], ['Leave', 'Leave (general)']], 'Casual Leave');
  var from = H.inp('date', '', '');
  var to = H.inp('date', '', '');
  var reason = H.area('', 'Reason for leave...');
  reason.style.cssText = 'width:100%;min-height:80px';
  var date = H.inp('date', _b2today(), '');
  _b2row(H, [H.field('Your name *', name), H.field('Designation / class', designation), H.field('Application date', date)]);
  _b2row(H, [H.field('Addressed to *', toWhom), H.field('Leave type', type)]);
  _b2row(H, [H.field('Leave from *', from), H.field('Leave to *', to)]);
  _b2add(H, H.field('Reason *', reason));
  _b2add(H, H.btn('Create & Print Application', function () {
    var v = _b2req(H, [[name, 'Your name'], [toWhom, 'Addressed to'], [from, 'Leave from date'],
      [to, 'Leave to date'], [reason, 'Reason']]); if (!v) return;
    if (to.value < from.value) { H.out('"Leave to" date cannot be before "Leave from" date.'); return; }
    var days = Math.round((new Date(to.value) - new Date(from.value)) / 86400000) + 1;
    var plain = 'To,\n' + toWhom.value.trim() + '\nDate: ' + date.value + '\n\n' +
      'Subject: Application for ' + type.value + ' (' + days + ' day' + (days > 1 ? 's' : '') + ')\n\nRespected Sir/Madam,\n' +
      'With due respect, I request ' + type.value.toLowerCase() + ' from ' + from.value + ' to ' + to.value +
      ' (' + days + ' day' + (days > 1 ? 's' : '') + ') due to the following reason:\n' + reason.value.trim() + '\n' +
      'I shall be grateful if you kindly grant me leave for the above-mentioned period.\n\nYours obediently,\n' +
      name.value.trim() + (designation.value.trim() ? '\n' + designation.value.trim() : '');
    var html = '<p>To,<br><strong>' + H.esc(toWhom.value.trim()) + '</strong></p>' +
      '<p style="text-align:right">Date: ' + H.esc(date.value) + '</p>' +
      '<p><strong>Subject: Application for ' + H.esc(type.value) + ' (' + days + ' day' + (days > 1 ? 's' : '') + ')</strong></p>' +
      '<p>Respected Sir/Madam,</p>' +
      '<p>With due respect, I request ' + H.esc(type.value.toLowerCase()) + ' from <strong>' + H.esc(from.value) +
      '</strong> to <strong>' + H.esc(to.value) + '</strong> (' + days + ' day' + (days > 1 ? 's' : '') +
      ') due to the following reason:</p><p>' + H.esc(reason.value.trim()).replace(/\n/g, '<br>') + '</p>' +
      '<p>I shall be grateful if you kindly grant me leave for the above-mentioned period.</p>' +
      '<p style="margin-top:36px">Yours obediently,<br><strong>' + H.esc(name.value.trim()) + '</strong>' +
      (designation.value.trim() ? '<br>' + H.esc(designation.value.trim()) : '') + '</p>';
    _b2print(H, 'Leave Application - ' + name.value.trim(), html, plain);
  }));
};

/* ---------- 20. Fee Challan Generator ---------- */
TOOLS3['fee-challan-generator'] = function (H) {
  var school = H.inp('text', '', 'School / institute name');
  var student = H.inp('text', '', 'Student name');
  var cls = H.inp('text', '', 'e.g. Class 8-A');
  var roll = H.inp('text', '', 'Roll / admission no.');
  var month = H.inp('text', '', 'e.g. January 2027');
  var challanNo = H.inp('text', '', 'Challan no. (optional)');
  var tuition = H.inp('number', '', 'Tuition fee (Rs)');
  var admission = H.inp('number', '0', 'Admission fee (Rs)');
  var exam = H.inp('number', '0', 'Exam fee (Rs)');
  var other = H.inp('number', '0', 'Other charges (Rs)');
  var due = H.inp('date', '', '');
  var bank = H.inp('text', '', 'Bank / branch (optional)');
  _b2row(H, [H.field('School / institute name *', school), H.field('Challan no.', challanNo), H.field('Fee month *', month)]);
  _b2row(H, [H.field('Student name *', student), H.field('Class / section', cls), H.field('Roll no.', roll)]);
  _b2row(H, [H.field('Tuition fee (Rs) *', tuition), H.field('Admission fee (Rs)', admission)]);
  _b2row(H, [H.field('Exam fee (Rs)', exam), H.field('Other charges (Rs)', other)]);
  _b2row(H, [H.field('Due date', due), H.field('Bank / branch', bank)]);
  _b2add(H, H.btn('Create & Print Fee Challan', function () {
    var v = _b2req(H, [[school, 'School name'], [student, 'Student name'], [month, 'Fee month']]); if (!v) return;
    var t = _b2nonneg(H, tuition, 'tuition fee'); if (t === null) return;
    var a = _b2nonneg(H, admission, 'admission fee'); if (a === null) return;
    var e = _b2nonneg(H, exam, 'exam fee'); if (e === null) return;
    var o = _b2nonneg(H, other, 'other charges'); if (o === null) return;
    var total = t + a + e + o;
    if (total <= 0) { H.out('Total fee is 0. Please enter at least one fee amount.'); return; }
    var items = [['Tuition Fee', t], ['Admission Fee', a], ['Exam Fee', e], ['Other Charges', o]]
      .filter(function (i) { return i[1] > 0; });
    var words = _b2words(total) + ' Rupees Only';
    var plain = school.value.trim() + '\nFEE CHALLAN' + (challanNo.value.trim() ? '  No: ' + challanNo.value.trim() : '') +
      '\nStudent: ' + student.value.trim() + (cls.value.trim() ? '  Class: ' + cls.value.trim() : '') +
      (roll.value.trim() ? '  Roll No: ' + roll.value.trim() : '') +
      '\nFee Month: ' + month.value.trim() + (due.value ? '  Due Date: ' + due.value : '') + '\n' +
      items.map(function (i) { return i[0] + ': Rs ' + H.fmt(i[1], 2); }).join('\n') +
      '\nTOTAL PAYABLE: Rs ' + H.fmt(total, 2) + ' (' + words + ')' +
      (bank.value.trim() ? '\nPayable at: ' + bank.value.trim() : '');
    function copyHTML(label) {
      return '<div class="copy"><h1>' + H.esc(school.value.trim()) + '</h1>' +
        '<p class="sub">Fee Challan — ' + label + ' Copy' +
        (challanNo.value.trim() ? ' &nbsp;|&nbsp; No: ' + H.esc(challanNo.value.trim()) : '') + '</p>' +
        '<table><tr><th>Student</th><td>' + H.esc(student.value.trim()) + '</td><th>Class</th><td>' + H.esc(cls.value.trim() || '-') + '</td></tr>' +
        '<tr><th>Roll No</th><td>' + H.esc(roll.value.trim() || '-') + '</td><th>Fee Month</th><td>' + H.esc(month.value.trim()) + '</td></tr>' +
        '<tr><th>Due Date</th><td>' + H.esc(due.value || '-') + '</td><th>Bank / Branch</th><td>' + H.esc(bank.value.trim() || '-') + '</td></tr></table>' +
        '<table><tr><th>Description</th><th class="right">Amount (Rs)</th></tr>' +
        items.map(function (i) { return '<tr><td>' + H.esc(i[0]) + '</td><td class="right">' + H.fmt(i[1], 2) + '</td></tr>'; }).join('') +
        '<tr class="total"><td>Total Payable</td><td class="right">Rs ' + H.fmt(total, 2) + '</td></tr></table>' +
        '<p>Amount in words: <strong>' + H.esc(words) + '</strong></p>' +
        '<div class="sig"><div>Depositor Signature</div><div>Bank / School Stamp &amp; Signature</div></div></div>';
    }
    _b2print(H, 'Fee Challan - ' + student.value.trim(), copyHTML('School') + copyHTML('Student'), plain);
  }));
  _b2note(H, 'Prints two copies (School + Student) on one page. Amount in words is generated automatically.');
};
