// Shahid Digital Tools — Batch 4 tools (TOOLS3). All run in the browser; no data leaves the device.
'use strict';
window.TOOLS3 = window.TOOLS3 || {};
(function () {
  var T = window.TOOLS3;

  /* ---------- shared local helpers ---------- */
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function linesOf(v) {
    return (v || '').split(/[\n,]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(a) {
    var seen = {}, out = [];
    a.forEach(function (x) { var k = x.toLowerCase(); if (x && !seen[k]) { seen[k] = 1; out.push(x); } });
    return out;
  }
  function titleCase(s) {
    return clean(s).toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function hashTag(s) {
    var w = clean(s).replace(/[^a-zA-Z0-9 ]/g, '').split(' ').filter(Boolean);
    if (!w.length) return '';
    return '#' + w.map(function (x, i) { return i === 0 ? x.toLowerCase() : titleCase(x); }).join('');
  }
  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }
  function listHTML(items) {
    return items.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n');
  }

  /* ================= 1. YouTube Tags Generator ================= */
  T['youtube-tags-generator'] = function (H) {
    var topic = H.field('Video topic / title keywords', H.inp('text', '', 'e.g. chicken biryani recipe'));
    var extra = H.field('Extra keywords (optional, comma separated)', H.inp('text', '', 'e.g. easy, homemade, spicy'));
    var result = '';
    H.btn('Generate Tags', function () {
      var t = clean(topic.value).toLowerCase();
      if (!t) { result = ''; return H.out('Please enter your video topic first, e.g. "chicken biryani recipe".'); }
      var year = new Date().getFullYear();
      var words = t.split(' ').filter(function (w) { return w.length > 2; });
      var tags = [
        t, t + ' tutorial', 'how to ' + t, t + ' for beginners', 'best ' + t,
        t + ' tips', t + ' guide', 'learn ' + t, t + ' explained', t + ' step by step',
        t + ' ' + year, 'easy ' + t, t + ' at home', t + ' full guide', t + ' basics',
        t + ' tricks', t + ' secrets', t + ' mistakes to avoid', t + ' complete course',
        t + ' in urdu', t + ' in hindi', t + ' english', 'viral ' + t, t + ' shorts'
      ];
      words.forEach(function (w) { tags.push(w); tags.push(w + ' tips'); });
      if (words.length > 1) {
        tags.push(words.slice(0, 2).join(' '));
        tags.push(words.slice(-2).join(' '));
      }
      linesOf(extra.value).forEach(function (k) {
        tags.push(k.toLowerCase());
        tags.push(t + ' ' + k.toLowerCase());
      });
      tags = uniq(tags.map(clean)).filter(function (x) { return x.length <= 60; });
      // YouTube allows 500 characters of tags in total — keep the list inside it.
      var kept = [], total = 0;
      tags.forEach(function (tag) {
        var add = tag.length + (kept.length ? 2 : 0);
        if (total + add <= 500) { kept.push(tag); total += add; }
      });
      result = kept.join(', ');
      H.out(kept.length + ' tags • ' + result.length + ' / 500 characters\n\n' + result +
        '\n\nTip: paste these into the Tags box in YouTube Studio. Tags help discovery a little — your title and thumbnail matter much more.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 2. TikTok Caption Generator ================= */
  T['tiktok-caption-generator'] = function (H) {
    var topic = H.field('What is your video about?', H.inp('text', '', 'e.g. morning workout at home'));
    var mood = H.field('Mood / style', H.sel([
      ['funny', 'Funny'], ['motivational', 'Motivational'], ['sad', 'Sad / Emotional'],
      ['attitude', 'Attitude'], ['romantic', 'Romantic'], ['business', 'Business / Money'],
      ['educational', 'Educational / Facts'], ['food', 'Food'], ['travel', 'Travel']
    ], 'motivational'));
    var result = '';
    var bank = {
      funny: ['POV: {t} and nobody was ready for this 😂', 'Wait for the end… {t} gone wrong!', 'Me trying {t} like a pro 🤣', 'Tag that friend who does {t} exactly like this', 'Day 1 of {t} — send help 😅', 'Nobody: … Me: {t} at 3am', 'This is your sign to try {t} (results may vary 😂)', 'Rating my {t} skills: 2/10 but full confidence'],
      motivational: ['Small steps every day. {t} is proof 💪', 'Nobody claps for you in the beginning. Keep going. {t}', 'Discipline beats motivation. {t}, day by day.', 'Your future self is watching you right now. {t} 🔥', 'Start where you are. {t} changed everything for me.', 'Hard days build strong people. {t}', 'One year from now you will wish you started today. {t}', 'No excuses. Just {t}.'],
      sad: ['Some days {t} is the only thing that understands 💔', 'Smiling outside, {t} inside…', 'They left, but {t} stayed.', 'This one is for everyone silently fighting. {t} 🥀', 'Not every pain needs words. {t}', 'Missing the old days… {t}', 'Healing takes time. {t}'],
      attitude: ['I do not chase, I attract. {t} 😎', 'Born to stand out. {t}', 'My silence says more than your words. {t} 🔥', 'Level up so quietly they cannot copy you. {t}', 'Kings do not explain. {t} 👑', 'Attitude is my style. {t}'],
      romantic: ['Every love story is beautiful, but {t} is my favourite ❤️', 'You + me + {t} = perfect', 'Falling for you was never a choice. {t} 💕', 'Home is wherever {t} with you is.', 'Love looks good on us. {t} ✨'],
      business: ['How {t} actually makes money (nobody tells you this)', 'I tried {t} for 30 days — honest results 💰', 'Stop scrolling. {t} can change your income.', '3 lessons from {t} I wish I knew earlier', 'Rich people think differently about {t}', 'Your first step to {t} starts today 📈'],
      educational: ['Did you know this about {t}? 🤯', '3 facts about {t} that will surprise you', 'Nobody teaches you this about {t} in school', 'Save this: {t} explained in 30 seconds 📌', 'The truth about {t} (part 1)', 'Watch till the end to understand {t}'],
      food: ['The crispiest {t} you will ever make 🤤', 'Secret ingredient revealed: {t}', 'Rating {t} until I find a 10/10', 'This {t} broke the internet for a reason 🔥', 'Save this recipe: {t} in 10 minutes 📌', 'POV: mom made {t} today ❤️'],
      travel: ['Places in {t} that do not look real 😍', 'POV: you finally reached {t} ✈️', 'Hidden gem alert: {t}', '24 hours in {t} — full guide', 'This view of {t} healed something in me 🌄', 'Add {t} to your bucket list now']
    };
    var moodTags = {
      funny: ['#funny', '#comedy', '#relatable', '#viral', '#fyp'],
      motivational: ['#motivation', '#mindset', '#success', '#nevergiveup', '#fyp'],
      sad: ['#sad', '#emotional', '#broken', '#feelings', '#fyp'],
      attitude: ['#attitude', '#king', '#style', '#confidence', '#fyp'],
      romantic: ['#love', '#romantic', '#couple', '#cute', '#fyp'],
      business: ['#business', '#money', '#entrepreneur', '#hustle', '#fyp'],
      educational: ['#facts', '#learnontiktok', '#didyouknow', '#education', '#fyp'],
      food: ['#foodtok', '#recipe', '#yummy', '#cooking', '#fyp'],
      travel: ['#travel', '#wanderlust', '#hiddenGems', '#traveltok', '#fyp']
    };
    H.btn('Generate Captions', function () {
      var t = clean(topic.value);
      if (!t) { result = ''; return H.out('Please write what your video is about first.'); }
      var caps = shuffle(bank[mood.value] || bank.motivational).slice(0, 8).map(function (c) {
        return c.replace(/\{t\}/g, t);
      });
      var tags = uniq([hashTag(t)].concat(t.split(' ').filter(function (w) { return w.length > 3; }).map(hashTag))
        .concat(moodTags[mood.value] || []).concat(['#foryou', '#trending'])).filter(Boolean).slice(0, 12);
      result = caps.map(function (c, i) { return (i + 1) + '. ' + c + '\n   ' + tags.join(' '); }).join('\n\n');
      H.out(result + '\n\nHashtags: ' + tags.join(' '));
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 3 & 4. Social Post Makers ================= */
  function wrapLines(cx, text, maxW) {
    var words = clean(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var test = cur ? cur + ' ' + w : w;
      if (cx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function postMaker(H, W, Hgt, fileName, label) {
    var photo = H.field('Background photo (optional)', H.fileIn('image/*'));
    var head = H.field('Headline text', H.area('', 'e.g. Big Sale — 50% Off Today Only!'));
    var sub = H.field('Small text (optional)', H.inp('text', '', 'e.g. @yourpage • Order now'));
    var bg = H.field('Background colour (used without a photo)', H.inp('color', '#0b3d91'));
    var fg = H.field('Text colour', H.inp('color', '#ffffff'));
    var accent = H.field('Accent colour (bar + small text)', H.inp('color', '#ffb703'));
    var size = H.field('Headline size', H.sel([['64', 'Medium'], ['84', 'Large'], ['110', 'Extra large'], ['48', 'Small']], '84'));
    var img = null, cv = null;
    photo.onchange = async function () {
      if (!photo.files[0]) { img = null; return; }
      try { img = await H.loadImg(photo.files[0]); H.out('Photo loaded. Now press "Create Post".'); }
      catch (e) { img = null; H.out('Could not open that photo. Please choose a JPG or PNG image.'); }
    };
    function draw() {
      var text = clean(head.value);
      if (!text && !img) { H.out('Please write a headline or choose a photo first.'); return null; }
      cv = document.createElement('canvas'); cv.width = W; cv.height = Hgt;
      var cx = cv.getContext('2d');
      // background
      var grad = cx.createLinearGradient(0, 0, W, Hgt);
      grad.addColorStop(0, bg.value); grad.addColorStop(1, shade(bg.value, -45));
      cx.fillStyle = grad; cx.fillRect(0, 0, W, Hgt);
      if (img) {
        var sc = Math.max(W / img.naturalWidth, Hgt / img.naturalHeight);
        var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
        cx.drawImage(img, (W - dw) / 2, (Hgt - dh) / 2, dw, dh);
        cx.fillStyle = 'rgba(0,0,0,0.45)'; cx.fillRect(0, 0, W, Hgt);
      }
      // decorative circles
      cx.globalAlpha = 0.16; cx.fillStyle = accent.value;
      cx.beginPath(); cx.arc(W * 0.92, Hgt * 0.08, Math.min(W, Hgt) * 0.22, 0, 7); cx.fill();
      cx.beginPath(); cx.arc(W * 0.05, Hgt * 0.95, Math.min(W, Hgt) * 0.16, 0, 7); cx.fill();
      cx.globalAlpha = 1;
      // headline (auto-shrink until it fits)
      var fs = +size.value, lines = [];
      if (text) {
        do {
          cx.font = '800 ' + fs + 'px Arial, sans-serif';
          lines = wrapLines(cx, text, W - 140);
          if (lines.length * fs * 1.22 <= Hgt * 0.62 || fs <= 30) break;
          fs -= 6;
        } while (true);
      }
      var blockH = lines.length * fs * 1.22 + (clean(sub.value) ? 90 : 30);
      var y = (Hgt - blockH) / 2 + fs * 0.85;
      // accent bar
      cx.fillStyle = accent.value;
      cx.fillRect(W / 2 - 60, y - fs - 34, 120, 10);
      cx.textAlign = 'center'; cx.fillStyle = fg.value;
      cx.shadowColor = 'rgba(0,0,0,0.35)'; cx.shadowBlur = 8; cx.shadowOffsetY = 3;
      lines.forEach(function (ln) { cx.fillText(ln, W / 2, y); y += fs * 1.22; });
      cx.shadowBlur = 0; cx.shadowOffsetY = 0;
      if (clean(sub.value)) {
        cx.font = '700 ' + Math.max(30, Math.round(fs * 0.42)) + 'px Arial, sans-serif';
        cx.fillStyle = accent.value;
        cx.fillText(clean(sub.value), W / 2, y + 34);
      }
      H.preview(cv);
      H.out(label + ' ready: ' + W + ' × ' + Hgt + ' px. Press "Download PNG" to save it.');
      return cv;
    }
    H.btn('Create Post', function () { draw(); });
    H.btn('Download PNG', function () {
      var c = cv || draw();
      if (c) { H.canvasDL(c, fileName, 'image/png'); H.out('Downloading ' + fileName + ' (' + W + ' × ' + Hgt + ' px).'); }
    }, true);
  }
  function shade(hex, amt) {
    var n = parseInt((hex || '#0b3d91').slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  T['instagram-post-maker'] = function (H) { postMaker(H, 1080, 1080, 'instagram-post.png', 'Instagram post'); };
  T['facebook-post-maker'] = function (H) { postMaker(H, 1200, 630, 'facebook-post.png', 'Facebook post'); };

  /* ================= 5. Random Name Picker ================= */
  T['random-name-picker'] = function (H) {
    var names = H.field('Names (one per line, or comma separated)',
      H.area('Ali\nFatima\nAhmed\nAyesha\nBilal\nHassan', 'Type names here'));
    var remove = H.field('Remove winner after each pick?', H.sel([
      ['no', 'No — keep everyone in'], ['yes', 'Yes — remove winner (no repeat winners)']
    ], 'no'));
    var display = el('div', 'margin:18px 0;padding:26px 16px;text-align:center;font-size:34px;font-weight:800;color:#0b1f3a;background:#eef4ff;border:2px dashed #9db9e8;border-radius:16px;min-height:44px', 'Press "Pick a Winner"');
    H.app.appendChild(display);
    var original = [], pool = [], spinning = false, lastWinner = '';
    function syncPool(force) {
      var list = linesOf(names.value);
      if (force || list.join('|') !== original.join('|')) { original = list; pool = list.slice(); }
      return pool;
    }
    H.btn('🎡 Pick a Winner', function () {
      if (spinning) return;
      syncPool(false);
      if (!pool.length) {
        display.textContent = 'No names left!';
        return H.out(original.length
          ? 'Everyone has already won and been removed. Press "Reset Names" to start again.'
          : 'Please enter at least 2 names first (one per line).');
      }
      if (pool.length === 1 && original.length === 1) {
        return H.out('Please enter at least 2 names so the pick is fair.');
      }
      spinning = true;
      var ticks = 0, total = 22 + Math.floor(Math.random() * 10);
      var iv = setInterval(function () {
        display.textContent = pick(pool);
        display.style.transform = 'scale(' + (1 + Math.random() * 0.06) + ')';
        ticks++;
        if (ticks >= total) {
          clearInterval(iv); spinning = false;
          lastWinner = pick(pool);
          display.textContent = '🏆 ' + lastWinner;
          display.style.transform = 'scale(1.08)';
          setTimeout(function () { display.style.transform = 'scale(1)'; }, 250);
          var removed = false;
          if (remove.value === 'yes') {
            pool.splice(pool.indexOf(lastWinner), 1); removed = true;
          }
          H.out('Winner: ' + lastWinner + (removed
            ? '\nRemoved from the list. ' + pool.length + ' name(s) remaining.'
            : '\n' + pool.length + ' name(s) in the draw. Pick again any time.'));
        }
      }, 80);
    });
    H.btn('Reset Names', function () {
      syncPool(true);
      display.textContent = 'Press "Pick a Winner"';
      H.out(pool.length ? 'Reset done. ' + pool.length + ' name(s) back in the draw.' : 'Please enter some names first.');
    }, true);
    H.copyBtn(function () { return lastWinner ? 'Winner: ' + lastWinner : ''; });
  };

  /* ================= 6. Team Generator ================= */
  T['team-generator'] = function (H) {
    var names = H.field('Player / member names (one per line)', H.area('', 'Ali\nFatima\nAhmed\nAyesha\nBilal\nHassan\nUsman\nZainab'));
    var count = H.field('Number of teams', H.inp('number', 2));
    count.min = 2; count.max = 20;
    var result = '';
    H.btn('Generate Random Teams', function () {
      var list = uniq(linesOf(names.value));
      var n = Math.round(H.num(count, 2));
      if (list.length < 2) { result = ''; return H.out('Please enter at least 2 names (one per line).'); }
      if (isNaN(n) || n < 2) { result = ''; return H.out('Number of teams must be 2 or more.'); }
      if (n > list.length) { result = ''; return H.out('You asked for ' + n + ' teams but only entered ' + list.length + ' names. Add more names or reduce the teams.'); }
      var shuffled = shuffle(list), teams = [];
      for (var i = 0; i < n; i++) teams.push([]);
      shuffled.forEach(function (name, i) { teams[i % n].push(name); });
      result = teams.map(function (t, i) {
        return 'Team ' + (i + 1) + ' (' + t.length + '):\n' + t.map(function (x) { return '• ' + x; }).join('\n');
      }).join('\n\n');
      H.out(result + '\n\nTeams are shuffled fairly — sizes differ by at most 1 player.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 7. Sudoku Generator ================= */
  T['sudoku-generator'] = function (H) {
    var diff = H.field('Difficulty', H.sel([
      ['easy', 'Easy (about 40 clues)'], ['medium', 'Medium (about 32 clues)'], ['hard', 'Hard (about 27 clues)']
    ], 'medium'));
    var boardWrap = el('div', 'margin:16px 0;text-align:center');
    H.app.appendChild(boardWrap);
    var puzzle = null, solution = null, inputs = [];

    function candidates(grid, idx) {
      var r = Math.floor(idx / 9), c = idx % 9, used = {};
      for (var i = 0; i < 9; i++) {
        used[grid[r * 9 + i]] = 1; used[grid[i * 9 + c]] = 1;
        used[grid[(Math.floor(r / 3) * 3 + Math.floor(i / 3)) * 9 + Math.floor(c / 3) * 3 + (i % 3)]] = 1;
      }
      var out = [];
      for (var d = 1; d <= 9; d++) if (!used[d]) out.push(d);
      return out;
    }
    function fillGrid(grid) {
      var idx = grid.indexOf(0);
      if (idx < 0) return true;
      var opts = shuffle(candidates(grid, idx));
      for (var i = 0; i < opts.length; i++) {
        grid[idx] = opts[i];
        if (fillGrid(grid)) return true;
        grid[idx] = 0;
      }
      return false;
    }
    function countSolutions(grid, limit) {
      // MRV search, stops at `limit` — used to keep the puzzle uniquely solvable.
      var best = -1, bestOpts = null;
      for (var i = 0; i < 81; i++) {
        if (grid[i]) continue;
        var opts = candidates(grid, i);
        if (!opts.length) return 0;
        if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
      }
      if (best < 0) return 1;
      var total = 0;
      for (var j = 0; j < bestOpts.length; j++) {
        grid[best] = bestOpts[j];
        total += countSolutions(grid, limit - total);
        grid[best] = 0;
        if (total >= limit) return total;
      }
      return total;
    }
    function generate() {
      solution = new Array(81).fill(0);
      fillGrid(solution);
      puzzle = solution.slice();
      var targetClues = diff.value === 'easy' ? 40 : diff.value === 'hard' ? 27 : 32;
      var order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }));
      var clues = 81, deadline = Date.now() + 4000;
      for (var k = 0; k < order.length && clues > targetClues; k++) {
        if (Date.now() > deadline) break; // never freeze the page
        var idx = order[k], backup = puzzle[idx];
        puzzle[idx] = 0;
        if (countSolutions(puzzle.slice(), 2) !== 1) puzzle[idx] = backup;
        else clues--;
      }
      render(false);
      H.out('New ' + diff.value + ' puzzle ready (' + clues + ' clues, exactly one solution). Fill the empty boxes, then press "Check My Answers".');
    }
    function render(showSolution) {
      boardWrap.innerHTML = ''; inputs = [];
      var table = el('table', 'border-collapse:collapse;margin:0 auto;background:#fff');
      for (var r = 0; r < 9; r++) {
        var tr = document.createElement('tr');
        for (var c = 0; c < 9; c++) {
          var idx = r * 9 + c, td = document.createElement('td');
          td.style.cssText = 'width:38px;height:38px;padding:0;text-align:center;border:1px solid #b9c6da;' +
            (c % 3 === 0 ? 'border-left:3px solid #0b1f3a;' : '') + (c === 8 ? 'border-right:3px solid #0b1f3a;' : '') +
            (r % 3 === 0 ? 'border-top:3px solid #0b1f3a;' : '') + (r === 8 ? 'border-bottom:3px solid #0b1f3a;' : '');
          if (puzzle[idx]) {
            td.textContent = puzzle[idx];
            td.style.cssText += 'font-weight:800;font-size:19px;color:#0b1f3a;background:#eef4ff';
          } else if (showSolution) {
            td.textContent = solution[idx];
            td.style.cssText += 'font-size:19px;color:#0a7d33;background:#eafaf0';
          } else {
            var inp = document.createElement('input');
            inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 1;
            inp.style.cssText = 'width:100%;height:100%;border:0;text-align:center;font-size:19px;color:#b3540a;background:transparent;outline:none;padding:0';
            inp.dataset.idx = idx;
            inp.oninput = function () { this.value = this.value.replace(/[^1-9]/g, ''); this.style.background = ''; };
            inputs.push(inp); td.appendChild(inp);
          }
          tr.appendChild(td);
        }
        table.appendChild(tr);
      }
      boardWrap.appendChild(table);
    }
    H.btn('New Puzzle', generate);
    H.btn('Check My Answers', function () {
      if (!puzzle) return H.out('Press "New Puzzle" first.');
      var filled = 0, wrong = 0, empty = 0;
      inputs.forEach(function (inp) {
        var idx = +inp.dataset.idx;
        if (!inp.value) { empty++; inp.style.background = ''; return; }
        filled++;
        if (+inp.value === solution[idx]) inp.style.background = '#d9f5e3';
        else { wrong++; inp.style.background = '#fde0e0'; }
      });
      if (!filled) return H.out('You have not filled any boxes yet. Type numbers 1–9 in the empty boxes.');
      if (wrong) return H.out(wrong + ' wrong answer(s) marked red, ' + (filled - wrong) + ' correct, ' + empty + ' box(es) still empty. Keep going!');
      if (empty) return H.out('All ' + filled + ' filled boxes are correct. ' + empty + ' to go — almost there!');
      H.out('🎉 Perfect! You solved the whole Sudoku correctly.');
    }, true);
    H.btn('Show Solution', function () {
      if (!puzzle) return H.out('Press "New Puzzle" first.');
      render(true);
      H.out('Solution shown (green numbers). Press "New Puzzle" for another game.');
    }, true);
    H.btn('Print Puzzle', function () {
      if (!puzzle) return H.out('Press "New Puzzle" first.');
      var rows = '';
      for (var r = 0; r < 9; r++) {
        rows += '<tr>';
        for (var c = 0; c < 9; c++) {
          var v = puzzle[r * 9 + c];
          rows += '<td style="width:44px;height:44px;text-align:center;font-size:22px;font-family:Arial;border:1px solid #999;' +
            (c % 3 === 0 ? 'border-left:3px solid #000;' : '') + (r % 3 === 0 ? 'border-top:3px solid #000;' : '') +
            (c === 8 ? 'border-right:3px solid #000;' : '') + (r === 8 ? 'border-bottom:3px solid #000;' : '') +
            (v ? 'font-weight:bold' : '') + '">' + (v || '') + '</td>';
        }
        rows += '</tr>';
      }
      var w = window.open ? window.open('', '_blank') : null;
      if (!w) return H.out('Your browser blocked the print window. Please allow pop-ups for this site and try again.');
      w.document.write('<html><head><title>Sudoku Puzzle</title></head><body style="text-align:center;font-family:Arial">' +
        '<h2>Sudoku — ' + H.esc(diff.value) + '</h2><table style="border-collapse:collapse;margin:20px auto">' + rows +
        '</table><p>Shahid Digital Tools</p></body></html>');
      w.document.close(); w.focus(); w.print();
      H.out('Print window opened with your puzzle.');
    }, true);
    generate();
  };

  /* ================= 8. Tic Tac Toe vs Computer ================= */
  T['tic-tac-toe'] = function (H) {
    var level = H.field('Computer level', H.sel([
      ['easy', 'Easy (computer plays randomly)'], ['medium', 'Medium'], ['hard', 'Hard (never loses)']
    ], 'medium'));
    var status = el('div', 'margin:14px 0;font-size:20px;font-weight:800;color:#0b1f3a;text-align:center', 'Your turn — you are X');
    H.app.appendChild(status);
    var grid = el('div', 'display:grid;grid-template-columns:repeat(3,84px);gap:8px;justify-content:center;margin:10px 0');
    H.app.appendChild(grid);
    var scoreEl = el('div', 'text-align:center;font-weight:700;color:#33475f;margin:8px 0');
    H.app.appendChild(scoreEl);
    var board, over, score = { you: 0, cpu: 0, draw: 0 }, cells = [];
    var WIN = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function winner(b) {
      for (var i = 0; i < WIN.length; i++) {
        var w = WIN[i];
        if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) return { p: b[w[0]], line: w };
      }
      return b.every(Boolean) ? { p: 'draw', line: [] } : null;
    }
    function minimax(b, isMax) {
      var w = winner(b);
      if (w) return w.p === 'O' ? 10 : w.p === 'X' ? -10 : 0;
      var best = isMax ? -1e9 : 1e9;
      for (var i = 0; i < 9; i++) {
        if (b[i]) continue;
        b[i] = isMax ? 'O' : 'X';
        var s = minimax(b, !isMax);
        b[i] = '';
        best = isMax ? Math.max(best, s) : Math.min(best, s);
      }
      return best;
    }
    function cpuMove() {
      var empty = board.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
      if (!empty.length) return;
      var move;
      if (level.value === 'easy' || (level.value === 'medium' && Math.random() < 0.45)) {
        move = pick(empty);
      } else {
        var bestScore = -1e9;
        empty.forEach(function (i) {
          board[i] = 'O';
          var s = minimax(board, false);
          board[i] = '';
          if (s > bestScore) { bestScore = s; move = i; }
        });
      }
      board[move] = 'O';
    }
    function render(winLine) {
      cells.forEach(function (btnEl, i) {
        btnEl.textContent = board[i];
        btnEl.style.color = board[i] === 'X' ? '#0b5ed7' : '#d6336c';
        btnEl.style.background = winLine && winLine.indexOf(i) >= 0 ? '#d9f5e3' : '#f4f8ff';
        btnEl.disabled = !!board[i] || over;
      });
      scoreEl.textContent = 'Score — You (X): ' + score.you + '   •   Computer (O): ' + score.cpu + '   •   Draws: ' + score.draw;
    }
    function finish(w) {
      over = true;
      if (w.p === 'X') { score.you++; status.textContent = '🎉 You win! Well played.'; }
      else if (w.p === 'O') { score.cpu++; status.textContent = 'Computer wins this round. Try again!'; }
      else { score.draw++; status.textContent = 'It is a draw!'; }
      render(w.line);
      H.out(status.textContent + '\nScore — You: ' + score.you + ', Computer: ' + score.cpu + ', Draws: ' + score.draw + '. Press "New Round" to play again.');
    }
    function reset() {
      board = new Array(9).fill(''); over = false;
      status.textContent = 'Your turn — you are X';
      render(null);
    }
    for (var i = 0; i < 9; i++) {
      (function (idx) {
        var b = el('button', 'width:84px;height:84px;font-size:42px;font-weight:900;border:2px solid #c4d4ec;border-radius:14px;background:#f4f8ff;cursor:pointer');
        b.type = 'button';
        b.onclick = function () {
          if (over || board[idx]) return;
          board[idx] = 'X';
          var w = winner(board);
          if (w) return finish(w);
          status.textContent = 'Computer is thinking…';
          render(null);
          setTimeout(function () {
            cpuMove();
            var w2 = winner(board);
            if (w2) return finish(w2);
            status.textContent = 'Your turn — you are X';
            render(null);
          }, 350);
        };
        cells.push(b); grid.appendChild(b);
      })(i);
    }
    H.btn('New Round', reset);
    H.btn('Reset Score', function () { score = { you: 0, cpu: 0, draw: 0 }; reset(); H.out('Score reset to zero.'); }, true);
    reset();
  };

  /* ================= 9. Memory Game ================= */
  T['memory-game'] = function (H) {
    var pairsSel = H.field('Difficulty (pairs of cards)', H.sel([
      ['6', 'Easy — 6 pairs (12 cards)'], ['8', 'Medium — 8 pairs (16 cards)'], ['10', 'Hard — 10 pairs (20 cards)']
    ], '8'));
    var info = el('div', 'margin:14px 0;text-align:center;font-weight:800;color:#0b1f3a;font-size:18px');
    H.app.appendChild(info);
    var grid = el('div', 'display:grid;gap:8px;justify-content:center;margin:10px 0');
    H.app.appendChild(grid);
    var SYMBOLS = ['★', '♥', '●', '▲', '◆', '☀', '☾', '✿', '♞', '⚑'];
    var COLORS = ['#d6336c', '#0b5ed7', '#0a7d33', '#e8590c', '#7048e8', '#0b7285', '#a61e4d', '#5f3dc4', '#087f5b', '#b3540a'];
    var first = null, lock = false, moves = 0, matched = 0, totalPairs = 8, startAt = 0, timer = null, seconds = 0;
    function showInfo() {
      info.textContent = 'Moves: ' + moves + '   •   Matched: ' + matched + '/' + totalPairs + '   •   Time: ' + seconds + 's';
    }
    function start() {
      totalPairs = +pairsSel.value;
      var deck = shuffle(SYMBOLS.slice(0, totalPairs).concat(SYMBOLS.slice(0, totalPairs)));
      first = null; lock = false; moves = 0; matched = 0; seconds = 0; startAt = 0;
      if (timer) { clearInterval(timer); timer = null; }
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = 'repeat(' + (totalPairs <= 6 ? 4 : totalPairs <= 8 ? 4 : 5) + ', 64px)';
      deck.forEach(function (sym) {
        var card = el('button', 'width:64px;height:80px;font-size:32px;font-weight:900;border:2px solid #9db9e8;border-radius:12px;background:#0b3d91;color:#fff;cursor:pointer', '?');
        card.type = 'button';
        card.dataset.sym = sym; card.dataset.state = 'down';
        card.onclick = function () {
          if (lock || card.dataset.state !== 'down') return;
          if (!startAt) {
            startAt = Date.now();
            timer = setInterval(function () {
              if (!document.body.contains(grid)) { clearInterval(timer); return; }
              seconds = Math.floor((Date.now() - startAt) / 1000); showInfo();
            }, 500);
          }
          flip(card, true);
          if (!first) { first = card; return; }
          moves++; showInfo();
          if (first.dataset.sym === card.dataset.sym) {
            first.dataset.state = card.dataset.state = 'matched';
            first.style.background = card.style.background = '#d9f5e3';
            first = null; matched++; showInfo();
            if (matched === totalPairs) {
              if (timer) clearInterval(timer);
              seconds = Math.floor((Date.now() - startAt) / 1000); showInfo();
              H.out('🎉 You matched all ' + totalPairs + ' pairs in ' + moves + ' moves and ' + seconds + ' seconds! Press "New Game" to play again.');
            }
          } else {
            lock = true;
            var a = first; first = null;
            setTimeout(function () { flip(a, false); flip(card, false); lock = false; }, 750);
          }
        };
        grid.appendChild(card);
      });
      showInfo();
      H.out('Find the matching pairs. Click a card to flip it — the timer starts on your first flip.');
    }
    function flip(card, up) {
      if (up) {
        card.textContent = card.dataset.sym;
        card.style.background = '#fff';
        card.style.color = COLORS[SYMBOLS.indexOf(card.dataset.sym)] || '#0b1f3a';
        card.dataset.state = 'up';
      } else {
        card.textContent = '?';
        card.style.background = '#0b3d91'; card.style.color = '#fff';
        card.dataset.state = 'down';
      }
    }
    H.btn('New Game', start);
    pairsSel.onchange = start;
    start();
  };

  /* ================= 10. Chess Clock ================= */
  T['chess-clock'] = function (H) {
    var mins = H.field('Time per player (minutes)', H.inp('number', 10));
    mins.min = 1; mins.max = 180;
    var inc = H.field('Increment per move (seconds, 0 = none)', H.inp('number', 0));
    inc.min = 0; inc.max = 60;
    var wrap = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0');
    H.app.appendChild(wrap);
    function clockBtn(name) {
      var b = el('button', 'padding:28px 8px;border-radius:16px;border:3px solid #c4d4ec;background:#f4f8ff;cursor:pointer;text-align:center');
      b.type = 'button';
      b.innerHTML = '<div style="font-weight:800;color:#33475f">' + name + '</div>' +
        '<div class="t" style="font-size:44px;font-weight:900;color:#0b1f3a;font-variant-numeric:tabular-nums">10:00</div>' +
        '<div class="hint" style="font-size:13px;color:#667">tap after your move</div>';
      wrap.appendChild(b);
      return b;
    }
    var btns = [clockBtn('Player 1 (White)'), clockBtn('Player 2 (Black)')];
    var times = [600, 600], active = -1, running = false, lastTick = 0, iv = null, flagged = -1;
    function fmtT(s) {
      s = Math.max(0, s);
      var m = Math.floor(s / 60), sec = Math.floor(s % 60), tenth = Math.floor((s * 10) % 10);
      return m + ':' + (sec < 10 ? '0' : '') + sec + (s < 20 ? '.' + tenth : '');
    }
    function render() {
      btns.forEach(function (b, i) {
        b.querySelector('.t').textContent = fmtT(times[i]);
        var isActive = running && active === i;
        b.style.background = flagged === i ? '#fde0e0' : isActive ? '#d9f5e3' : '#f4f8ff';
        b.style.borderColor = flagged === i ? '#e03131' : isActive ? '#0a7d33' : '#c4d4ec';
        b.querySelector('.hint').textContent = flagged === i ? '⏰ Time up!' : isActive ? 'thinking… tap after move' : 'tap after your move';
      });
    }
    function stopTimer() { if (iv) { clearInterval(iv); iv = null; } }
    function tick() {
      if (!document.body.contains(wrap)) { stopTimer(); return; }
      if (!running || active < 0) return;
      var now = Date.now();
      times[active] -= (now - lastTick) / 1000;
      lastTick = now;
      if (times[active] <= 0) {
        times[active] = 0; flagged = active; running = false; stopTimer();
        H.out('⏰ ' + (active === 0 ? 'Player 1 (White)' : 'Player 2 (Black)') + ' ran out of time! ' +
          (active === 0 ? 'Player 2 (Black)' : 'Player 1 (White)') + ' wins on time. Press Reset for a new game.');
      }
      render();
    }
    function ensureTimer() { if (!iv) iv = setInterval(tick, 100); }
    btns.forEach(function (b, i) {
      b.onclick = function () {
        if (flagged >= 0) return H.out('Game over — time is up. Press Reset to start a new game.');
        if (active === -1) {
          // first tap: that player's clock starts (normally Black presses after White moves,
          // so tapping Player 2 starts Player 1's clock and vice versa is confusing — keep simple:
          // tapping your own side ends your move and starts the opponent).
          active = 1 - i; running = true; lastTick = Date.now(); ensureTimer();
          H.out('Clock running. ' + (active === 0 ? 'Player 1 (White)' : 'Player 2 (Black)') + ' to move — tap your side after each move.');
        } else if (running && active === i) {
          times[i] += Math.max(0, H.num(inc, 0));
          active = 1 - i; lastTick = Date.now();
        } else if (!running) {
          return H.out('Clock is paused. Press Resume to continue.');
        } else {
          return; // tapped opponent's side while your clock is not running — ignore
        }
        render();
      };
    });
    H.btn('Pause', function () {
      if (!running) return H.out('Clock is not running yet. Tap a player side to start.');
      tick(); running = false; render();
      H.out('Paused. Press Resume when ready.');
    }, true);
    H.btn('Resume', function () {
      if (flagged >= 0) return H.out('Game over — press Reset for a new game.');
      if (active < 0) return H.out('Tap a player side first to start the clock.');
      if (running) return H.out('Clock is already running.');
      running = true; lastTick = Date.now(); ensureTimer(); render();
      H.out('Clock resumed.');
    }, true);
    H.btn('Reset', function () {
      var m = H.num(mins, 10);
      if (isNaN(m) || m < 1 || m > 180) return H.out('Please enter minutes per player between 1 and 180.');
      times = [m * 60, m * 60]; active = -1; running = false; flagged = -1; stopTimer(); render();
      H.out('Reset to ' + m + ' minute(s) each' + (H.num(inc, 0) > 0 ? ' with ' + H.num(inc, 0) + 's increment' : '') + '. White moves first — then tap the White side.');
    });
    render();
    H.out('Set the time, press Reset, then tap the White side after White\'s first move. Each tap stops your clock and starts your opponent\'s.');
  };

  /* ================= 11. Decision Maker ================= */
  T['decision-maker'] = function (H) {
    var opts = H.field('Your options (one per line)', H.area('Pizza\nBurger\nBiryani\nShawarma', 'e.g. Yes\nNo'));
    var display = el('div', 'margin:16px 0;padding:24px 14px;text-align:center;font-size:30px;font-weight:800;color:#0b1f3a;background:#fff7e6;border:2px dashed #f0b429;border-radius:16px;min-height:42px', 'Press "Decide For Me"');
    H.app.appendChild(display);
    var spinning = false, last = '';
    H.btn('🎲 Decide For Me', function () {
      if (spinning) return;
      var list = uniq(linesOf(opts.value));
      if (list.length < 2) { display.textContent = 'Add at least 2 options'; return H.out('Please enter at least 2 options (one per line) so I can choose fairly.'); }
      spinning = true;
      var ticks = 0, total = 20 + Math.floor(Math.random() * 12);
      var iv = setInterval(function () {
        display.textContent = pick(list);
        ticks++;
        if (ticks >= total) {
          clearInterval(iv); spinning = false;
          last = pick(list);
          display.textContent = '✅ ' + last;
          H.out('Decision made: ' + last + '\nChosen randomly from ' + list.length + ' options. Not happy? Press again — but the first answer is usually the honest one!');
        }
      }, 90);
    });
    H.copyBtn(function () { return last ? 'Decision: ' + last : ''; });
  };

  /* ================= 12. Urdu Typing Test ================= */
  T['typing-test-urdu'] = function (H) {
    var PARAS = [
      'محنت کامیابی کی کنجی ہے۔ جو انسان سچے دل سے کوشش کرتا ہے وہ ایک دن ضرور کامیاب ہوتا ہے۔ وقت کی قدر کرو کیونکہ گزرا ہوا وقت کبھی واپس نہیں آتا۔ علم حاصل کرنا ہر انسان پر فرض ہے۔',
      'پاکستان ایک خوبصورت ملک ہے۔ یہاں کے لوگ مہمان نواز اور محنتی ہیں۔ ہمارے ملک میں پہاڑ، دریا اور سرسبز میدان ہیں۔ ہمیں اپنے وطن سے محبت کرنی چاہیے اور اس کی ترقی کے لیے کام کرنا چاہیے۔',
      'صحت اللہ تعالیٰ کی بڑی نعمت ہے۔ روزانہ ورزش کرنے سے جسم مضبوط رہتا ہے۔ صاف پانی پینا اور اچھی خوراک کھانا صحت کے لیے ضروری ہے۔ بیمار ہونے پر فوراً ڈاکٹر سے رجوع کرنا چاہیے۔',
      'کتابیں انسان کی بہترین دوست ہیں۔ مطالعہ کرنے سے علم میں اضافہ ہوتا ہے اور سوچ وسیع ہوتی ہے۔ ہر روز کچھ وقت پڑھنے کے لیے ضرور نکالنا چاہیے۔ اچھی کتابیں زندگی بدل دیتی ہیں۔',
      'سچ بولنا ہمیشہ فائدہ دیتا ہے۔ جھوٹ سے وقتی فائدہ تو ہو سکتا ہے مگر آخر کار نقصان ہی ہوتا ہے۔ ایمانداری اور دیانت داری سے لوگوں کا اعتماد حاصل ہوتا ہے۔ یہی کامیاب زندگی کا راز ہے۔'
    ];
    var para = el('div', 'margin:14px 0;padding:18px;background:#f4f8ff;border:1px solid #c4d4ec;border-radius:14px;font-size:24px;line-height:2.1;direction:rtl;text-align:right;color:#0b1f3a');
    H.app.appendChild(para);
    var input = H.field('Type the paragraph above here (Urdu keyboard)', H.area('', 'یہاں لکھنا شروع کریں…'));
    input.style.direction = 'rtl'; input.style.textAlign = 'right'; input.style.fontSize = '22px'; input.style.lineHeight = '1.9';
    var live = el('div', 'text-align:center;font-weight:800;color:#33475f;margin:8px 0', 'Timer starts when you type the first letter.');
    H.app.appendChild(live);
    var target = '', startAt = 0, finished = false;
    function stats() {
      var typed = input.value;
      var correct = 0;
      for (var i = 0; i < typed.length && i < target.length; i++) if (typed[i] === target[i]) correct++;
      var mins = startAt ? Math.max((Date.now() - startAt) / 60000, 1 / 600) : 0;
      var wpm = mins ? (correct / 5) / mins : 0;
      var acc = typed.length ? (correct / typed.length) * 100 : 100;
      return { correct: correct, typed: typed.length, wpm: wpm, acc: acc };
    }
    function showLive() {
      var s = stats();
      live.textContent = 'Speed: ' + H.fmt(s.wpm, 0) + ' WPM   •   Accuracy: ' + H.fmt(s.acc, 0) + '%   •   Typed: ' + s.typed + '/' + target.length + ' characters';
    }
    function load(idx) {
      target = PARAS[idx == null ? Math.floor(Math.random() * PARAS.length) : idx % PARAS.length];
      para.textContent = target;
      input.value = ''; startAt = 0; finished = false;
      live.textContent = 'Timer starts when you type the first letter. Paragraph: ' + target.length + ' characters.';
      H.out('Read the Urdu paragraph and type it exactly in the box. Your speed (WPM) and accuracy update as you type.');
    }
    input.oninput = function () {
      if (!startAt && input.value.length) startAt = Date.now();
      if (!input.value.length) { startAt = 0; }
      showLive();
      if (!finished && input.value.length >= target.length) {
        finished = true;
        var s = stats();
        H.out('🏁 Finished!\nSpeed: ' + H.fmt(s.wpm, 1) + ' words per minute\nAccuracy: ' + H.fmt(s.acc, 1) + '%\nCorrect characters: ' + s.correct + ' of ' + target.length +
          '\n\n' + (s.wpm >= 35 ? 'Excellent Urdu typing speed!' : s.wpm >= 22 ? 'Good speed — keep practising to reach 35+ WPM.' : 'Good start. Practise a little every day and your speed will grow.') +
          '\nPress "New Paragraph" to try again.');
      }
    };
    H.btn('New Paragraph', function () { load(); });
    H.btn('Check Result Now', function () {
      if (!input.value.trim()) return H.out('Please type the paragraph first — the timer starts on your first letter.');
      var s = stats();
      H.out('Current result:\nSpeed: ' + H.fmt(s.wpm, 1) + ' WPM\nAccuracy: ' + H.fmt(s.acc, 1) + '%\nProgress: ' + s.typed + ' of ' + target.length + ' characters typed.');
    }, true);
    load(0);
  };

  /* ================= 13. Interview Questions Generator ================= */
  T['interview-questions-generator'] = function (H) {
    var role = H.field('Job role', H.sel([
      ['software', 'Software Developer'], ['marketing', 'Digital Marketer'], ['sales', 'Sales Executive'],
      ['teacher', 'Teacher'], ['accountant', 'Accountant'], ['support', 'Customer Support'],
      ['designer', 'Graphic Designer'], ['data', 'Data Analyst'], ['nurse', 'Nurse / Healthcare'],
      ['general', 'General / Any Job']
    ], 'general'));
    var level = H.field('Experience level', H.sel([
      ['fresher', 'Fresher / Entry level'], ['mid', '1–3 years experience'], ['senior', 'Senior (4+ years)']
    ], 'fresher'));
    var BANK = {
      software: ['Explain the difference between a class and an object with an example.', 'How do you debug a problem you have never seen before?', 'What is version control and how do you use Git in a team?', 'Describe a project you built and the hardest bug you fixed.', 'How would you make a slow web page load faster?', 'What is an API? Give a real-life example.', 'How do you test your code before delivering it?', 'Tell me about a time you learned a new technology quickly.'],
      marketing: ['How would you grow a new Instagram page from zero?', 'What is the difference between SEO and paid ads?', 'How do you measure if a campaign is successful?', 'Describe a campaign idea for a small local business.', 'What tools do you use for keyword research and analytics?', 'How do you write a post that people actually share?', 'A client has a tiny budget — where do you spend it first?', 'How do you stay updated with social media trends?'],
      sales: ['How do you handle a customer who says "it is too expensive"?', 'Describe how you would sell this pen to me.', 'How do you find and qualify new leads?', 'Tell me about a target you achieved and how.', 'What do you do after a customer says no?', 'How do you build trust with a new client?', 'How do you organise your daily follow-ups?', 'Why should we hire you over other sales candidates?'],
      teacher: ['How do you keep a class engaged for a full period?', 'How do you help a student who is falling behind?', 'Describe your lesson planning process.', 'How do you handle a disruptive student?', 'How do you check whether students understood the topic?', 'How do you communicate with parents about progress?', 'What technology do you use in your teaching?', 'Why do you want to teach at this school?'],
      accountant: ['Explain the difference between debit and credit.', 'How do you prepare a monthly balance sheet?', 'Which accounting software have you used?', 'How do you find and fix an error in the books?', 'What is the difference between cash and accrual accounting?', 'How do you handle month-end closing deadlines?', 'Explain depreciation in simple words.', 'How do you keep financial records confidential and safe?'],
      support: ['How do you calm an angry customer?', 'Describe a time you solved a difficult customer problem.', 'How do you handle many tickets at the same time?', 'What does good customer service mean to you?', 'How do you explain a technical issue in simple words?', 'A customer asks something you do not know — what do you do?', 'How do you follow up after resolving an issue?', 'How do you stay patient during a long shift?'],
      designer: ['Walk me through your design process from brief to delivery.', 'Which tools do you use daily and why?', 'How do you choose colours and fonts for a brand?', 'Tell me about a design a client rejected — what did you do?', 'How do you design for both mobile and print?', 'Show me a project you are proud of and explain your choices.', 'How do you handle tight deadlines with many revisions?', 'How do you keep your design skills up to date?'],
      data: ['How do you clean messy data before analysis?', 'Explain the difference between mean, median and mode.', 'Which tools do you use — Excel, SQL, Python?', 'Describe a report or dashboard you built.', 'How do you check your analysis is correct?', 'How do you explain data findings to a non-technical manager?', 'What is a pivot table and when do you use it?', 'Tell me about an insight you found that changed a decision.'],
      nurse: ['How do you prioritise patients during a busy shift?', 'Describe how you handle a medical emergency.', 'How do you communicate with a worried patient family?', 'How do you prevent infection in your ward?', 'Tell me about a difficult patient and how you managed.', 'How do you keep accurate patient records?', 'What do you do if you disagree with a doctor\'s instruction?', 'Why did you choose nursing as a career?'],
      general: ['Tell me about yourself.', 'Why do you want this job?', 'What are your strengths and weaknesses?', 'Where do you see yourself in five years?', 'Why should we hire you?', 'Describe a challenge you faced and how you solved it.', 'How do you work under pressure?', 'Do you have any questions for us?']
    };
    var LEVEL_Q = {
      fresher: ['What did you learn in your studies that fits this role?', 'Are you willing to learn new tools quickly?', 'Describe any internship, course or personal project related to this job.'],
      mid: ['What was your biggest achievement in your last job?', 'How do you handle disagreements with your manager?', 'What would your previous team say about you?'],
      senior: ['How do you mentor junior team members?', 'Describe a big decision you owned and its result.', 'How would you improve our current process in the first 90 days?']
    };
    var result = '';
    H.btn('Generate Questions', function () {
      var qs = shuffle((BANK[role.value] || BANK.general).slice()).slice(0, 8)
        .concat(shuffle(LEVEL_Q[level.value].slice()).slice(0, 3))
        .concat(['Tell me about yourself in one minute.', 'Do you have any questions for us?']);
      result = listHTML(uniq(qs));
      var label = role.options[role.selectedIndex].text;
      H.out('Interview questions for: ' + label + ' (' + level.options[level.selectedIndex].text + ')\n\n' + result +
        '\n\nTip: prepare a short real example for each question — stories are remembered, lists are forgotten.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 14. Email Subject Line Generator ================= */
  T['email-subject-generator'] = function (H) {
    var topic = H.field('Email topic / offer', H.inp('text', '', 'e.g. 50% off winter shoes'));
    var tone = H.field('Tone', H.sel([
      ['sales', 'Sales / Offer'], ['curious', 'Curiosity'], ['urgent', 'Urgent / Limited time'],
      ['friendly', 'Friendly'], ['professional', 'Professional'], ['question', 'Question style']
    ], 'sales'));
    var result = '';
    H.btn('Generate Subject Lines', function () {
      var t = clean(topic.value);
      if (!t) { result = ''; return H.out('Please enter your email topic first, e.g. "50% off winter shoes".'); }
      var T = titleCase(t), year = new Date().getFullYear();
      var all = {
        sales: [T + ' — Don\'t Miss Out!', '🔥 ' + T + ' (Limited Stock)', 'You Asked, We Delivered: ' + T, T + ' Is Finally Here', 'Save Big: ' + T, 'Last Chance for ' + T, T + ' — Prices Go Up Soon', 'Members Only: ' + T],
        curious: ['The Truth About ' + T + '…', 'Nobody Tells You This About ' + T, 'I Tried ' + T + ' — Here\'s What Happened', '3 Mistakes People Make With ' + T, 'What If ' + T + ' Was Easy?', 'The Secret Behind ' + T, 'You Won\'t Believe This ' + T + ' Trick', 'Before You Try ' + T + ', Read This'],
        urgent: ['⏰ Ends Tonight: ' + T, 'Only a Few Hours Left — ' + T, 'Final Call: ' + T, 'Hurry! ' + T + ' Almost Gone', 'Today Only: ' + T, 'Your ' + T + ' Offer Expires Soon', 'Don\'t Wait — ' + T + ' Closing Fast', '⚠️ Last Reminder: ' + T],
        friendly: ['Hey! Something Special: ' + T, 'We Made This For You: ' + T, 'A Little Gift — ' + T, 'Thinking of You: ' + T, 'Good News About ' + T + ' 🎉', 'You\'ll Love This: ' + T, 'Just For You: ' + T, 'Hi There! ' + T + ' Is Ready'],
        professional: [T + ' — Details Inside', 'Introducing ' + T, T + ': What You Need to Know', 'Update: ' + T + ' (' + year + ')', 'Your Guide to ' + T, T + ' — Next Steps', 'Invitation: ' + T, 'Report: ' + T + ' Results'],
        question: ['Ready for ' + T + '?', 'Have You Tried ' + T + ' Yet?', 'Want ' + T + ' Without the Hassle?', 'Is ' + T + ' Right For You?', 'Struggling With ' + T + '?', 'What\'s Stopping You From ' + T + '?', 'Can ' + T + ' Really Work?', 'Did You See ' + T + '?']
      };
      var list = uniq((all[tone.value] || all.sales).concat([
        T, T + ' — ' + year + ' Guide', 'How to Get ' + T, T + ' Explained Simply'
      ]));
      result = list.join('\n');
      H.out(list.map(function (s, i) {
        return (i + 1) + '. ' + s + '  (' + s.length + ' chars' + (s.length > 60 ? ' — may be cut on mobile' : '') + ')';
      }).join('\n') + '\n\nTip: subject lines under 50 characters display best on mobile phones.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 15. Cold Email Generator ================= */
  T['cold-email-generator'] = function (H) {
    var yourName = H.field('Your name', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var yourCompany = H.field('Your company / service', H.inp('text', '', 'e.g. Shahid Digital Designs'));
    var theirName = H.field('Recipient name (optional)', H.inp('text', '', 'e.g. Ahmed'));
    var theirCompany = H.field('Recipient company (optional)', H.inp('text', '', 'e.g. ABC Traders'));
    var offer = H.field('What you offer', H.area('', 'e.g. professional logo and social media designs for small businesses'));
    var benefit = H.field('Main benefit / result (optional)', H.inp('text', '', 'e.g. more customers from Instagram'));
    var cta = H.field('Call to action', H.sel([
      ['call', 'Ask for a short call'], ['reply', 'Ask for a reply'], ['sample', 'Offer free samples'], ['meeting', 'Ask for a meeting']
    ], 'reply'));
    var result = '';
    H.btn('Write Cold Email', function () {
      var name = clean(yourName.value), comp = clean(yourCompany.value), off = clean(offer.value);
      if (!name || !comp || !off) {
        result = '';
        return H.out('Please fill in your name, your company/service, and what you offer — these three are needed for a proper email.');
      }
      var hi = clean(theirName.value) ? 'Hi ' + clean(theirName.value) + ',' : 'Hello,';
      var theirCo = clean(theirCompany.value);
      var ben = clean(benefit.value);
      var ctaText = {
        call: 'Would you be open to a quick 10-minute call this week to discuss it?',
        reply: 'If this sounds useful, just reply to this email and I will share full details and prices.',
        sample: 'I would be happy to send you a few free samples first — no commitment at all. Shall I send them?',
        meeting: 'Could we meet for 15 minutes this week? I can come to your office or we can talk online, whichever suits you.'
      }[cta.value];
      var subject = 'Quick idea for ' + (theirCo || 'your business');
      var body = hi + '\n\n' +
        'I hope you are doing well. My name is ' + name + ' from ' + comp + '.\n\n' +
        'I am writing because we help businesses like ' + (theirCo || 'yours') + ' with ' + off + '.' +
        (ben ? ' Our clients usually see ' + ben + ' within the first few weeks.' : '') + '\n\n' +
        'I noticed your business has great potential, and I believe we can genuinely help you grow without wasting your time or money.\n\n' +
        ctaText + '\n\n' +
        'Thank you for your time.\n\nBest regards,\n' + name + '\n' + comp;
      var short = hi + '\n\nI am ' + name + ' from ' + comp + '. We provide ' + off +
        (ben ? ' — helping clients get ' + ben : '') + '.\n\n' + ctaText + '\n\nBest regards,\n' + name;
      result = 'Subject: ' + subject + '\n\n' + body + '\n\n——— Short version ———\n\nSubject: ' + subject + '\n\n' + short;
      H.out(result + '\n\nTip: personalise one line about their business before sending — it doubles replies. Never send bulk spam; email people who may genuinely need your service.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 16. Professional Bio Generator ================= */
  T['professional-bio-generator'] = function (H) {
    var name = H.field('Your full name', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var role = H.field('Your role / profession', H.inp('text', '', 'e.g. Graphic Designer'));
    var skills = H.field('Key skills (comma separated)', H.inp('text', '', 'e.g. logo design, social media posts, branding'));
    var years = H.field('Years of experience (0 if fresher)', H.inp('number', 2));
    years.min = 0; years.max = 60;
    var city = H.field('City / country (optional)', H.inp('text', '', 'e.g. Faisalabad, Pakistan'));
    var tone = H.field('Tone', H.sel([
      ['professional', 'Professional'], ['friendly', 'Friendly'], ['confident', 'Confident / Bold']
    ], 'professional'));
    var result = '';
    H.btn('Generate Bio', function () {
      var n = clean(name.value), r = clean(role.value);
      if (!n || !r) { result = ''; return H.out('Please enter your name and your role/profession first.'); }
      var sk = linesOf(skills.value);
      var y = Math.max(0, Math.round(H.num(years, 0)));
      var where = clean(city.value);
      var skillText = sk.length
        ? 'specialising in ' + sk.slice(0, 3).join(', ') + (sk.length > 3 ? ' and more' : '')
        : 'focused on quality work and client satisfaction';
      var expText = y > 0 ? 'with ' + y + '+ year' + (y === 1 ? '' : 's') + ' of experience' : 'with a fresh, creative approach';
      var openers = {
        professional: n + ' is a ' + r + ' ' + expText + (where ? ', based in ' + where : '') + ', ' + skillText + '.',
        friendly: 'Hi, I am ' + n + '! I am a ' + r + ' ' + expText + (where ? ' from ' + where : '') + ', ' + skillText + '.',
        confident: n + ' — ' + r + ' who delivers results. ' + titleCase(expText) + (where ? ', based in ' + where : '') + ', ' + skillText + '.'
      };
      var short = openers[tone.value] + ' Known for honest communication, on-time delivery and work that clients are proud to share.';
      var long = openers[tone.value] + '\n\n' +
        (sk.length ? 'Core skills include ' + sk.join(', ') + '. ' : '') +
        'Every project is handled personally from start to finish, with clear updates at each step and revisions until the client is fully satisfied. ' +
        (y > 0 ? 'Over the past ' + y + ' year' + (y === 1 ? '' : 's') + ', ' + n.split(' ')[0] + ' has helped businesses and individuals present themselves professionally and grow with confidence. ' : '') +
        'If you are looking for a reliable ' + r.toLowerCase() + ' who treats your project like their own, ' + n.split(' ')[0] + ' would love to work with you.';
      result = 'SHORT BIO (for profiles):\n' + short + '\n\nLONG BIO (for websites / proposals):\n' + long;
      H.out(result);
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 17. Slogan Generator ================= */
  T['slogan-generator'] = function (H) {
    var kw = H.field('Business name or keyword', H.inp('text', '', 'e.g. Fresh Bakers'));
    var industry = H.field('Industry', H.sel([
      ['general', 'General'], ['food', 'Food / Restaurant'], ['tech', 'Technology'], ['fashion', 'Fashion / Clothing'],
      ['health', 'Health / Fitness'], ['education', 'Education'], ['beauty', 'Beauty / Salon'], ['construction', 'Construction / Home']
    ], 'general'));
    var result = '';
    H.btn('Generate Slogans', function () {
      var k = clean(kw.value);
      if (!k) { result = ''; return H.out('Please enter your business name or a keyword first.'); }
      var K = titleCase(k);
      var generic = [
        K + ' — Quality You Can Trust', 'Think ' + K + ', Think Quality', K + ': Where Quality Meets Care',
        'Your Satisfaction, Our Promise — ' + K, K + ' — Made With Passion', 'Experience the ' + K + ' Difference',
        K + ' — Simply the Best', 'We Deliver, You Smile — ' + K, K + ': Small Name, Big Trust',
        'Choose Smart. Choose ' + K + '.', K + ' — Because You Deserve Better', 'Quality First, Always — ' + K
      ];
      var byIndustry = {
        food: [K + ' — Taste the Love in Every Bite', 'Fresh. Hot. ' + K + '.', K + ': Where Flavour Lives', 'Hungry? ' + K + ' Has You Covered'],
        tech: [K + ' — Technology Made Simple', 'Innovate With ' + K, K + ': Your Digital Partner', 'Smart Solutions by ' + K],
        fashion: [K + ' — Wear Your Confidence', 'Style Starts at ' + K, K + ': Dress Like You Mean It', 'Look Good, Feel Great — ' + K],
        health: [K + ' — Your Health, Our Priority', 'Stronger Every Day With ' + K, K + ': Care You Can Feel', 'Live Healthy, Live ' + K],
        education: [K + ' — Learn Today, Lead Tomorrow', 'Knowledge Begins at ' + K, K + ': Building Bright Futures', 'Study Smart With ' + K],
        beauty: [K + ' — Reveal Your Natural Glow', 'Beauty Begins at ' + K, K + ': Look Stunning, Feel Amazing', 'Your Glow, Our Craft — ' + K],
        construction: [K + ' — Built to Last', 'Strong Foundations by ' + K, K + ': We Build Your Dreams', 'Quality Construction, Honest Prices — ' + K],
        general: []
      };
      var list = uniq(shuffle(generic).slice(0, 9).concat(byIndustry[industry.value] || []));
      result = list.join('\n');
      H.out(listHTML(list) + '\n\nTip: a great slogan is short, easy to say, and promises one clear benefit.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 18. Domain Name Generator ================= */
  T['domain-name-generator'] = function (H) {
    var kw = H.field('Keyword(s) for your website', H.inp('text', '', 'e.g. fresh bakery'));
    var style = H.field('Style', H.sel([
      ['all', 'All styles'], ['brand', 'Brandable (short invented names)'], ['exact', 'Keyword based'], ['prefix', 'With prefix/suffix (get, try, hub…)']
    ], 'all'));
    var result = '';
    H.btn('Generate Domain Ideas', function () {
      var raw = clean(kw.value).toLowerCase().replace(/[^a-z0-9 ]/g, '');
      var words = raw.split(' ').filter(Boolean);
      if (!words.length) { result = ''; return H.out('Please enter a keyword first, e.g. "fresh bakery".'); }
      var base = words.join('');
      var names = [];
      if (style.value === 'all' || style.value === 'exact') {
        names.push(base, words.join('-'));
        if (words.length > 1) names.push(words[0] + words[1].slice(0, 4), words[words.length - 1] + words[0]);
        names.push(base + 'online', base + 'shop', base + 'store', base + 'pk', base + 'pro', base + 'services');
      }
      if (style.value === 'all' || style.value === 'prefix') {
        ['get', 'try', 'go', 'my', 'the', 'use', 'join'].forEach(function (p) { names.push(p + base); });
        ['hub', 'lab', 'zone', 'point', 'world', 'nest', 'base', 'ly', 'ify', 'io'].forEach(function (s) { names.push(base + s); });
      }
      if (style.value === 'all' || style.value === 'brand') {
        var root = words[0].slice(0, Math.max(3, words[0].length - 1));
        ['ora', 'iva', 'eno', 'ara', 'iq', 'ex', 'zo', 'va', 'nix', 'ora'].forEach(function (s) { names.push(root + s); });
        if (words.length > 1) names.push(words[0].slice(0, 3) + words[1].slice(0, 3));
        names.push(base.replace(/a/g, '').slice(0, 10));
      }
      names = uniq(names.filter(function (n) { return n.length >= 3 && n.length <= 24 && !/^-|-$/.test(n); })).slice(0, 30);
      var tlds = ['.com', '.co', '.io', '.net', '.org', '.pk'];
      var lines = names.map(function (n, i) { return n + tlds[i % 3]; });
      result = lines.join('\n');
      H.out('Domain name ideas for "' + raw + '":\n\n' + listHTML(lines) +
        '\n\nOther extensions to try for any name above: ' + tlds.join('  ') +
        '\n\n⚠️ Important: this tool only creates name ideas — it does NOT check whether a domain is available or free to register. ' +
        'Check availability and price on a domain registrar (e.g. Namecheap, Cloudflare, or your hosting company) before planning around a name. ' +
        'A name shown here may already be taken or trademarked.');
    });
    H.copyBtn(function () { return result; });
  };

  /* ================= 19. ASCII Art Generator ================= */
  var GLYPHS = {
    A: ' ### /#   #/#####/#   #/#   #', B: '#### /#   #/#### /#   #/#### ',
    C: ' ####/#    /#    /#    / ####', D: '#### /#   #/#   #/#   #/#### ',
    E: '#####/#    /#### /#    /#####', F: '#####/#    /#### /#    /#    ',
    G: ' ####/#    /#  ##/#   #/ ### ', H: '#   #/#   #/#####/#   #/#   #',
    I: '#####/  #  /  #  /  #  /#####', J: '#####/    #/    #/#   #/ ### ',
    K: '#   #/#  # /###  /#  # /#   #', L: '#    /#    /#    /#    /#####',
    M: '#   #/## ##/# # #/#   #/#   #', N: '#   #/##  #/# # #/#  ##/#   #',
    O: ' ### /#   #/#   #/#   #/ ### ', P: '#### /#   #/#### /#    /#    ',
    Q: ' ### /#   #/#   #/#  # / ## #', R: '#### /#   #/#### /#  # /#   #',
    S: ' ####/#    / ### /    #/#### ', T: '#####/  #  /  #  /  #  /  #  ',
    U: '#   #/#   #/#   #/#   #/ ### ', V: '#   #/#   #/#   #/ # # /  #  ',
    W: '#   #/#   #/# # #/## ##/#   #', X: '#   #/ # # /  #  / # # /#   #',
    Y: '#   #/ # # /  #  /  #  /  #  ', Z: '#####/   # /  #  / #   /#####',
    '0': ' ### /#  ##/# # #/##  #/ ### ', '1': '  #  / ##  /  #  /  #  /#####',
    '2': ' ### /#   #/   # /  #  /#####', '3': '#### /    #/ ### /    #/#### ',
    '4': '   # /  ## / # # /#####/   # ', '5': '#####/#    /#### /    #/#### ',
    '6': ' ### /#    /#### /#   #/ ### ', '7': '#####/    #/   # /  #  /  #  ',
    '8': ' ### /#   #/ ### /#   #/ ### ', '9': ' ### /#   #/ ####/    #/ ### ',
    ' ': '     /     /     /     /     ', '!': '  #  /  #  /  #  /     /  #  ',
    '?': ' ### /#   #/   # /     /  #  ', '.': '     /     /     /     /  #  ',
    "'": '  #  /  #  /     /     /     ', '-': '     /     /#####/     /     ',
    '&': ' ##  /#  # / # # /#  # / ## #', '+': '     /  #  /#####/  #  /     ',
    '*': '     /# # #/ ### /# # #/     ', ':': '     /  #  /     /  #  /     '
  };
  T['ascii-art-generator'] = function (H) {
    var text = H.field('Your text (letters, numbers — max 14 characters)', H.inp('text', 'HELLO', 'e.g. SALE 50'));
    var style = H.field('Style', H.sel([
      ['#', 'Classic (#)'], ['█', 'Solid blocks (█)'], ['*', 'Stars (*)'],
      ['@', 'Bold (@)'], ['shadow', 'Shadow effect'], ['box', 'Boxed banner']
    ], '#'));
    var result = '';
    function render(word, ch) {
      var rows = ['', '', '', '', ''];
      word.split('').forEach(function (c) {
        var g = (GLYPHS[c] || GLYPHS['?']).split('/');
        for (var r = 0; r < 5; r++) rows[r] += g[r].split('').map(function (p) { return p === '#' ? ch : ' '; }).join('') + ' ';
      });
      return rows.map(function (r) { return r.replace(/\s+$/, ''); });
    }
    H.btn('Generate ASCII Art', function () {
      var raw = clean(text.value).toUpperCase();
      if (!raw) { result = ''; return H.out('Please type some text first, e.g. HELLO.'); }
      var unsupported = raw.split('').filter(function (c) { return !GLYPHS[c]; });
      var word = raw.split('').filter(function (c) { return GLYPHS[c]; }).join('').slice(0, 14);
      if (!word) { result = ''; return H.out('Please use English letters or numbers — Urdu and emoji cannot be drawn as ASCII art.'); }
      var lines;
      if (style.value === 'shadow') {
        var main = render(word, '█'), sh = render(word, '░');
        lines = main.map(function (r, i) { return r; });
        lines.push(' ' + sh[4]);
        // simple drop shadow: offset copy behind, shown as a light row set
        lines = main.concat([' ' + sh[0].replace(/░/g, '·')]);
      } else if (style.value === 'box') {
        var body = render(word, '#');
        var w = Math.max.apply(null, body.map(function (r) { return r.length; }));
        var border = '+' + new Array(w + 3).join('-') + '+';
        lines = [border].concat(body.map(function (r) {
          return '| ' + r + new Array(w - r.length + 2).join(' ') + '|';
        })).concat([border]);
      } else {
        lines = render(word, style.value);
      }
      result = lines.join('\n');
      H.outHTML('<pre style="font-family:Consolas,monospace;font-size:13px;line-height:1.25;overflow-x:auto;background:#0b1f3a;color:#7CFC9A;padding:16px;border-radius:12px">' +
        H.esc(result) + '</pre>' +
        (unsupported.length ? '<p>Note: these characters are not supported and were skipped: ' + H.esc(uniq(unsupported).join(' ')) + '</p>' : '') +
        (raw.length > 14 ? '<p>Note: text was shortened to 14 characters so the banner stays readable.</p>' : '') +
        '<p>Copy it into WhatsApp, comments, code or a text file. Use a monospace font to keep the shape.</p>');
    });
    H.copyBtn(function () { return result; });
    H.btn('Download .txt', function () {
      if (!result) return H.out('Generate the ASCII art first, then download it.');
      H.dlText('ascii-art.txt', result);
      H.out('Downloading ascii-art.txt');
    }, true);
  };

  /* ================= 20. Image to ASCII ================= */
  T['image-to-ascii'] = function (H) {
    var file = H.field('Choose an image', H.fileIn('image/*'));
    var widthSel = H.field('Detail / width', H.sel([
      ['60', 'Small — 60 characters wide (best for chat)'],
      ['100', 'Medium — 100 characters wide'],
      ['150', 'Large — 150 characters wide (best detail)']
    ], '100'));
    var invert = H.field('Invert (for dark backgrounds)', H.sel([
      ['no', 'No — dark parts are dense'], ['yes', 'Yes — light parts are dense']
    ], 'no'));
    var pre = el('pre', 'margin:16px 0;padding:14px;background:#0b1f3a;color:#e8f2ff;border-radius:12px;overflow:auto;font-family:Consolas,monospace;line-height:1.05;font-size:7px;white-space:pre');
    pre.textContent = 'Your ASCII art will appear here.';
    H.app.appendChild(pre);
    var result = '';
    H.btn('Convert to ASCII', async function () {
      if (!file.files[0]) { result = ''; return H.out('Please choose an image first (JPG or PNG).'); }
      H.out('Converting…');
      var img;
      try { img = await H.loadImg(file.files[0]); }
      catch (e) { return H.out('Could not open that image. Please choose a JPG or PNG file.'); }
      var W = +widthSel.value;
      // characters are about twice as tall as wide, so halve the height
      var Hh = Math.max(1, Math.round(W * (img.naturalHeight / img.naturalWidth) * 0.5));
      var cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
      var cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, Hh);
      cx.drawImage(img, 0, 0, W, Hh);
      var data;
      try { data = cx.getImageData(0, 0, W, Hh).data; }
      catch (e) { return H.out('This image could not be read by the browser. Try a different JPG/PNG file.'); }
      var ramp = ' .:-=+*#%@'; // light -> dark
      if (invert.value === 'yes') ramp = ramp.split('').reverse().join('');
      var lines = [];
      for (var y = 0; y < Hh; y++) {
        var line = '';
        for (var x = 0; x < W; x++) {
          var i = (y * W + x) * 4;
          var lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          var idx = Math.min(ramp.length - 1, Math.floor((1 - lum) * ramp.length));
          line += ramp[idx];
        }
        lines.push(line.replace(/\s+$/, ''));
      }
      result = lines.join('\n');
      pre.textContent = result;
      pre.style.fontSize = W <= 60 ? '11px' : W <= 100 ? '8px' : '6px';
      H.out('Done! ASCII art is ' + W + ' characters wide × ' + Hh + ' lines. Copy it or download the .txt file. ' +
        'Tip: simple, high-contrast photos (faces, logos, objects) look best.');
    });
    H.copyBtn(function () { return result; });
    H.btn('Download .txt', function () {
      if (!result) return H.out('Convert an image first, then download the ASCII art.');
      H.dlText('image-ascii.txt', result);
      H.out('Downloading image-ascii.txt');
    }, true);
  };
})();
