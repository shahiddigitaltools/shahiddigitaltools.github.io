// Shahid Digital Tools — Batch 8: useful daily tools (10). All processing runs in the browser.
// Tracker/list tools save data only in this browser via localStorage; nothing is uploaded.
window.TOOLS3 = window.TOOLS3 || {};
(function () {
'use strict';
var TOOLS3 = window.TOOLS3;

/* ---------- shared helpers ---------- */
function div(H, css, html) {
  var d = document.createElement('div');
  if (css) d.style.cssText = css;
  if (html != null) d.innerHTML = html;
  H.app.appendChild(d);
  return d;
}
function note(H, text) {
  return div(H, 'margin:10px 0;padding:10px 14px;background:#fff7e8;border:1px solid #f3d9a4;border-radius:10px;color:#6b4e12;font-size:14px;line-height:1.5', H.esc(text));
}
var LS_NOTE = 'Your data is saved only in this browser (localStorage) on this device. It is not uploaded anywhere. Clearing your browser data will delete it, so download a copy if it is important.';
function load(key, fallback) {
  try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; }
  catch (e) { return false; }
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function todayKey() { return dateKey(new Date()); }
function bigDisplay(H, text) {
  return div(H, 'margin:16px 0;padding:22px 12px;text-align:center;background:#0b1f3a;color:#fff;border-radius:14px;font-size:52px;font-weight:800;letter-spacing:2px;font-variant-numeric:tabular-nums', H.esc(text));
}
function beep(times) {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC(), t = ctx.currentTime;
    for (var i = 0; i < (times || 3); i++) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, t + i * 0.35);
      g.gain.exponentialRampToValueAtTime(0.35, t + i * 0.35 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.35 + 0.3);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + i * 0.35); o.stop(t + i * 0.35 + 0.32);
    }
    setTimeout(function () { ctx.close(); }, (times || 3) * 350 + 500);
  } catch (e) { /* sound is optional */ }
}
function tableWrap(inner) {
  return '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:15px">' + inner + '</table></div>';
}
var TH = 'style="text-align:left;padding:8px;border-bottom:2px solid #d7e0ee;color:#0b1f3a"';
var TD = 'style="padding:8px;border-bottom:1px solid #e6ecf5;vertical-align:middle"';
var SMALLBTN = 'style="cursor:pointer;border:1px solid #c9d6ea;background:#fff;border-radius:8px;padding:4px 10px;font-size:13px"';

/* ================= 1. Pomodoro Timer ================= */
TOOLS3['pomodoro-timer'] = function (H) {
  var focusIn = H.field('Focus minutes', H.inp('number', 25));
  var breakIn = H.field('Short break minutes', H.inp('number', 5));
  var longIn = H.field('Long break minutes (after every 4 focus sessions)', H.inp('number', 15));
  var phaseEl = div(H, 'text-align:center;font-size:20px;font-weight:800;color:#0b1f3a;margin-top:14px', 'Ready — Focus');
  var disp = bigDisplay(H, '25:00');
  var barWrap = div(H, 'height:12px;background:#e6ecf5;border-radius:99px;overflow:hidden;margin:0 0 8px');
  var bar = document.createElement('div');
  bar.style.cssText = 'height:100%;width:0%;background:#f97316;border-radius:99px;transition:width .3s linear';
  barWrap.appendChild(bar);
  var info = div(H, 'text-align:center;color:#445;font-size:15px;margin-bottom:8px', 'Completed focus sessions: 0');

  var phase = 'focus', cycles = 0, totalSec = 25 * 60, remainSec = totalSec, timer = null, endAt = 0;

  function phaseLabel() {
    return phase === 'focus' ? 'Focus' : (phase === 'long' ? 'Long Break' : 'Short Break');
  }
  function phaseMinutes() {
    var v = phase === 'focus' ? H.num(focusIn, 25) : (phase === 'long' ? H.num(longIn, 15) : H.num(breakIn, 5));
    return Math.max(1, Math.min(180, v || 1));
  }
  function render() {
    var m = Math.floor(remainSec / 60), s = remainSec % 60;
    disp.textContent = pad(m) + ':' + pad(s);
    phaseEl.textContent = (timer ? '' : (remainSec < totalSec ? 'Paused — ' : 'Ready — ')) + phaseLabel();
    bar.style.width = (totalSec ? ((totalSec - remainSec) / totalSec) * 100 : 0) + '%';
    bar.style.background = phase === 'focus' ? '#f97316' : '#16a34a';
    info.textContent = 'Completed focus sessions: ' + cycles + '  •  Next long break after session ' + (Math.floor(cycles / 4) * 4 + 4);
    document.title = pad(m) + ':' + pad(s) + ' ' + phaseLabel() + ' — Pomodoro Timer';
  }
  function setPhase(p) {
    phase = p;
    totalSec = Math.round(phaseMinutes() * 60);
    remainSec = totalSec;
    render();
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function finish() {
    stopTimer();
    beep(3);
    if (phase === 'focus') {
      cycles++;
      var next = (cycles % 4 === 0) ? 'long' : 'break';
      setPhase(next);
      H.out('Focus session ' + cycles + ' complete. Time for a ' + phaseLabel().toLowerCase() + ' (' + phaseMinutes() + ' minutes). Press Start when you are ready.');
    } else {
      setPhase('focus');
      H.out('Break finished. Press Start for your next ' + phaseMinutes() + '-minute focus session.');
    }
    render();
  }
  function tick() {
    remainSec = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    render();
    if (remainSec <= 0) finish();
  }
  H.btn('Start', function () {
    if (timer) { H.out('Timer is already running.'); return; }
    if (remainSec <= 0 || remainSec >= totalSec) { totalSec = Math.round(phaseMinutes() * 60); remainSec = totalSec; }
    endAt = Date.now() + remainSec * 1000;
    timer = setInterval(tick, 250);
    H.out(phaseLabel() + ' started: ' + Math.ceil(remainSec / 60) + ' minute(s). Stay on this tab for the beep at the end.');
    render();
  });
  H.btn('Pause', function () {
    if (!timer) { H.out('Timer is not running. Press Start first.'); return; }
    remainSec = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    stopTimer();
    H.out('Paused at ' + disp.textContent + '. Press Start to continue.');
    render();
  }, true);
  H.btn('Skip Phase', function () {
    stopTimer();
    if (phase === 'focus') { cycles++; setPhase(cycles % 4 === 0 ? 'long' : 'break'); }
    else setPhase('focus');
    H.out('Skipped to: ' + phaseLabel() + ' (' + phaseMinutes() + ' minutes). Press Start when ready.');
  }, true);
  H.btn('Reset', function () {
    stopTimer(); cycles = 0; setPhase('focus');
    H.out('Reset. Focus ' + phaseMinutes() + ' minutes, short break ' + Math.max(1, H.num(breakIn, 5)) + ' minutes. Press Start to begin.');
  }, true);
  [focusIn, breakIn, longIn].forEach(function (i) {
    i.min = 1; i.max = 180;
    i.addEventListener('change', function () { if (!timer) setPhase(phase); });
  });
  render();
  H.out('Classic Pomodoro: 25 minutes focus, 5 minutes break, long break after every 4 focus sessions. Change the minutes above if you like, then press Start.');
};

/* ================= 2. Habit Tracker ================= */
TOOLS3['habit-tracker'] = function (H) {
  note(H, LS_NOTE);
  var nameIn = H.field('New habit (e.g. Read 10 pages)', H.inp('text', '', 'Type a habit name'));
  var listEl = div(H, 'margin-top:14px');
  var KEY = 'sdt-habits-v1';
  var habits = load(KEY, []);
  if (!Array.isArray(habits)) habits = [];

  function last7() {
    var days = [], now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      days.push(d);
    }
    return days;
  }
  function streak(h) {
    var count = 0, d = new Date();
    if (!h.done[dateKey(d)]) d.setDate(d.getDate() - 1); // today not done yet: streak can still run from yesterday
    while (h.done[dateKey(d)]) { count++; d.setDate(d.getDate() - 1); }
    return count;
  }
  function render() {
    if (!habits.length) {
      listEl.innerHTML = '<p style="color:#556">No habits yet. Type a habit above and press “Add Habit”.</p>';
      return;
    }
    var days = last7();
    var head = '<tr><th ' + TH + '>Habit</th>' + days.map(function (d) {
      var isToday = dateKey(d) === todayKey();
      return '<th ' + TH + ' style="text-align:center;padding:8px;border-bottom:2px solid #d7e0ee;' + (isToday ? 'color:#f97316' : 'color:#0b1f3a') + '">' +
        ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + '<br>' + d.getDate() + '/' + (d.getMonth() + 1) + (isToday ? '<br>Today' : '') + '</th>';
    }).join('') + '<th ' + TH + '>Streak</th><th ' + TH + '>Last 7 days</th><th ' + TH + '></th></tr>';
    var rows = habits.map(function (h) {
      var doneCount = days.filter(function (d) { return h.done[dateKey(d)]; }).length;
      var cells = days.map(function (d) {
        var k = dateKey(d);
        return '<td ' + TD + ' style="text-align:center;padding:8px;border-bottom:1px solid #e6ecf5">' +
          '<input type="checkbox" data-habit="' + h.id + '" data-day="' + k + '"' + (h.done[k] ? ' checked' : '') +
          ' style="width:20px;height:20px;cursor:pointer" aria-label="Mark done"></td>';
      }).join('');
      return '<tr><td ' + TD + '><strong>' + H.esc(h.name) + '</strong></td>' + cells +
        '<td ' + TD + '>' + streak(h) + ' day(s)</td><td ' + TD + '>' + doneCount + '/7 (' + Math.round(doneCount / 7 * 100) + '%)</td>' +
        '<td ' + TD + '><button type="button" data-del="' + h.id + '" ' + SMALLBTN + '>Delete</button></td></tr>';
    }).join('');
    listEl.innerHTML = tableWrap(head + rows);
    listEl.querySelectorAll('input[type=checkbox]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var h = habits.filter(function (x) { return x.id === cb.getAttribute('data-habit'); })[0];
        if (!h) return;
        if (cb.checked) h.done[cb.getAttribute('data-day')] = true;
        else delete h.done[cb.getAttribute('data-day')];
        save(KEY, habits); render();
        H.out('Saved. “' + h.name + '” streak: ' + streak(h) + ' day(s).');
      });
    });
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var h = habits.filter(function (x) { return x.id === b.getAttribute('data-del'); })[0];
        habits = habits.filter(function (x) { return x.id !== b.getAttribute('data-del'); });
        save(KEY, habits); render();
        H.out('Deleted habit' + (h ? ' “' + h.name + '”' : '') + '.');
      });
    });
  }
  function add() {
    var name = nameIn.value.trim();
    if (!name) { H.out('Please type a habit name first, for example “Morning walk”.'); nameIn.focus(); return; }
    if (habits.some(function (h) { return h.name.toLowerCase() === name.toLowerCase(); })) {
      H.out('That habit is already in your list.'); return;
    }
    habits.push({ id: uid(), name: name, done: {} });
    save(KEY, habits);
    nameIn.value = '';
    render();
    H.out('Habit added: “' + name + '”. Tick today’s box when you do it.');
  }
  H.btn('Add Habit', add);
  nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  render();
  if (habits.length) H.out('You have ' + habits.length + ' habit(s). Tick a day’s box to mark it done — it saves automatically in this browser.');
};

/* ================= 3. To-Do List Maker ================= */
TOOLS3['todo-list-maker'] = function (H) {
  note(H, LS_NOTE);
  var taskIn = H.field('New task', H.inp('text', '', 'e.g. Buy groceries'));
  var priIn = H.field('Priority', H.sel([['normal', 'Normal'], ['high', 'High'], ['low', 'Low']], 'normal'));
  var filterIn = H.field('Show', H.sel([['all', 'All tasks'], ['active', 'Not done yet'], ['done', 'Done']], 'all'));
  var listEl = div(H, 'margin-top:14px');
  var KEY = 'sdt-todos-v1';
  var tasks = load(KEY, []);
  if (!Array.isArray(tasks)) tasks = [];

  function visible() {
    if (filterIn.value === 'active') return tasks.filter(function (t) { return !t.done; });
    if (filterIn.value === 'done') return tasks.filter(function (t) { return t.done; });
    return tasks;
  }
  function render() {
    var done = tasks.filter(function (t) { return t.done; }).length;
    if (!tasks.length) {
      listEl.innerHTML = '<p style="color:#556">Your list is empty. Type a task above and press “Add Task”.</p>';
      return;
    }
    var rows = visible().map(function (t) {
      var badge = t.pri === 'high' ? '<span style="color:#dc2626;font-weight:700">High</span>'
        : t.pri === 'low' ? '<span style="color:#64748b">Low</span>' : '<span style="color:#b45309">Normal</span>';
      return '<tr><td ' + TD + ' style="width:36px;text-align:center;padding:8px;border-bottom:1px solid #e6ecf5">' +
        '<input type="checkbox" data-toggle="' + t.id + '"' + (t.done ? ' checked' : '') + ' style="width:20px;height:20px;cursor:pointer"></td>' +
        '<td ' + TD + '>' + (t.done ? '<s style="color:#94a3b8">' + H.esc(t.text) + '</s>' : '<strong>' + H.esc(t.text) + '</strong>') + '</td>' +
        '<td ' + TD + '>' + badge + '</td>' +
        '<td ' + TD + '><button type="button" data-del="' + t.id + '" ' + SMALLBTN + '>Delete</button></td></tr>';
    }).join('');
    listEl.innerHTML = '<p style="font-weight:700;color:#0b1f3a">' + done + ' of ' + tasks.length + ' done (' +
      Math.round(done / tasks.length * 100) + '%)</p>' +
      (rows ? tableWrap(rows) : '<p style="color:#556">No tasks in this view.</p>');
    listEl.querySelectorAll('[data-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var t = tasks.filter(function (x) { return x.id === cb.getAttribute('data-toggle'); })[0];
        if (t) { t.done = cb.checked; save(KEY, tasks); render(); }
      });
    });
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        tasks = tasks.filter(function (x) { return x.id !== b.getAttribute('data-del'); });
        save(KEY, tasks); render(); H.out('Task deleted.');
      });
    });
  }
  function add() {
    var text = taskIn.value.trim();
    if (!text) { H.out('Please type a task first.'); taskIn.focus(); return; }
    tasks.push({ id: uid(), text: text, pri: priIn.value, done: false });
    save(KEY, tasks);
    taskIn.value = '';
    render();
    H.out('Added: “' + text + '”. Total tasks: ' + tasks.length + '.');
  }
  function asText() {
    return 'My To-Do List (' + todayKey() + ')\n' + tasks.map(function (t, i) {
      return (i + 1) + '. [' + (t.done ? 'x' : ' ') + '] ' + t.text + ' (' + t.pri + ')';
    }).join('\n');
  }
  H.btn('Add Task', add);
  taskIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  filterIn.addEventListener('change', render);
  H.btn('Print List', function () {
    if (!tasks.length) { H.out('Nothing to print yet — add a task first.'); return; }
    var w = window.open('', '_blank');
    if (!w) { H.out('Your browser blocked the print window. Use “Download TXT” instead, or allow pop-ups for this site.'); return; }
    w.document.write('<!DOCTYPE html><html><head><title>To-Do List</title></head><body style="font-family:Arial,sans-serif;padding:24px">' +
      '<h1>My To-Do List</h1><p>' + H.esc(todayKey()) + '</p><ol>' +
      tasks.map(function (t) { return '<li>' + (t.done ? '<s>' : '') + H.esc(t.text) + (t.done ? '</s>' : '') + ' (' + H.esc(t.pri) + ')</li>'; }).join('') +
      '</ol></body></html>');
    w.document.close(); w.focus(); w.print();
  }, true);
  H.btn('Download TXT', function () {
    if (!tasks.length) { H.out('Nothing to download yet — add a task first.'); return; }
    H.dlText('todo-list.txt', asText());
    H.out('Downloaded todo-list.txt with ' + tasks.length + ' task(s).');
  }, true);
  H.btn('Clear Done Tasks', function () {
    var before = tasks.length;
    tasks = tasks.filter(function (t) { return !t.done; });
    save(KEY, tasks); render();
    H.out(before === tasks.length ? 'No completed tasks to clear.' : 'Cleared ' + (before - tasks.length) + ' completed task(s).');
  }, true);
  render();
};

/* ================= 4. Notes App ================= */
TOOLS3['notes-app'] = function (H) {
  note(H, LS_NOTE);
  var titleIn = H.field('Note title', H.inp('text', '', 'e.g. Shopping ideas'));
  var bodyIn = H.field('Note', H.area('', 'Write your note here…'));
  var searchIn = H.field('Search notes', H.inp('text', '', 'Type to filter by title or text'));
  var listEl = div(H, 'margin-top:14px');
  var KEY = 'sdt-notes-v1';
  var notes = load(KEY, []);
  if (!Array.isArray(notes)) notes = [];
  var editingId = null;

  function render() {
    var q = searchIn.value.trim().toLowerCase();
    var shown = notes.filter(function (n) {
      return !q || n.title.toLowerCase().indexOf(q) >= 0 || n.body.toLowerCase().indexOf(q) >= 0;
    });
    if (!notes.length) {
      listEl.innerHTML = '<p style="color:#556">No notes yet. Write a title and note above, then press “Save Note”.</p>';
      return;
    }
    if (!shown.length) {
      listEl.innerHTML = '<p style="color:#556">No notes match “' + H.esc(searchIn.value.trim()) + '”. Clear the search to see all ' + notes.length + ' note(s).</p>';
      return;
    }
    listEl.innerHTML = shown.map(function (n) {
      return '<div style="border:1px solid #d7e0ee;border-radius:12px;padding:14px;margin:10px 0;background:#fff">' +
        '<div style="font-weight:800;color:#0b1f3a;font-size:17px">' + H.esc(n.title || 'Untitled') + '</div>' +
        '<div style="color:#64748b;font-size:13px;margin:2px 0 8px">' + H.esc(n.updated) + '</div>' +
        '<div style="white-space:pre-wrap;line-height:1.55">' + H.esc(n.body) + '</div>' +
        '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" data-edit="' + n.id + '" ' + SMALLBTN + '>Edit</button>' +
        '<button type="button" data-dl="' + n.id + '" ' + SMALLBTN + '>Download TXT</button>' +
        '<button type="button" data-del="' + n.id + '" ' + SMALLBTN + '>Delete</button></div></div>';
    }).join('');
    listEl.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = notes.filter(function (x) { return x.id === b.getAttribute('data-edit'); })[0];
        if (!n) return;
        editingId = n.id; titleIn.value = n.title; bodyIn.value = n.body;
        titleIn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        H.out('Editing “' + (n.title || 'Untitled') + '”. Change the text above and press “Save Note”.');
      });
    });
    listEl.querySelectorAll('[data-dl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = notes.filter(function (x) { return x.id === b.getAttribute('data-dl'); })[0];
        if (!n) return;
        H.dlText(((n.title || 'note').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'note') + '.txt',
          (n.title || 'Untitled') + '\n' + n.updated + '\n\n' + n.body);
        H.out('Downloaded that note as a .txt file.');
      });
    });
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        notes = notes.filter(function (x) { return x.id !== b.getAttribute('data-del'); });
        if (editingId === b.getAttribute('data-del')) { editingId = null; titleIn.value = ''; bodyIn.value = ''; }
        save(KEY, notes); render(); H.out('Note deleted. ' + notes.length + ' note(s) left.');
      });
    });
  }
  H.btn('Save Note', function () {
    var title = titleIn.value.trim(), body = bodyIn.value.trim();
    if (!title && !body) { H.out('Please write a title or some note text first — both are empty.'); titleIn.focus(); return; }
    var stamp = new Date().toLocaleString();
    if (editingId) {
      var n = notes.filter(function (x) { return x.id === editingId; })[0];
      if (n) { n.title = title; n.body = body; n.updated = stamp; }
      editingId = null;
      H.out('Note updated: “' + (title || 'Untitled') + '”.');
    } else {
      notes.unshift({ id: uid(), title: title, body: body, updated: stamp });
      H.out('Note saved: “' + (title || 'Untitled') + '”. You now have ' + notes.length + ' note(s) in this browser.');
    }
    save(KEY, notes);
    titleIn.value = ''; bodyIn.value = '';
    render();
  });
  H.btn('New Note (clear form)', function () {
    editingId = null; titleIn.value = ''; bodyIn.value = ''; titleIn.focus();
    H.out('Form cleared. Write a new note above.');
  }, true);
  H.btn('Download All Notes TXT', function () {
    if (!notes.length) { H.out('No notes to download yet.'); return; }
    H.dlText('my-notes.txt', notes.map(function (n) {
      return (n.title || 'Untitled') + '\n' + n.updated + '\n\n' + n.body;
    }).join('\n\n----------------\n\n'));
    H.out('Downloaded my-notes.txt with ' + notes.length + ' note(s).');
  }, true);
  searchIn.addEventListener('input', render);
  render();
};

/* ================= 5. Expense Tracker ================= */
TOOLS3['expense-tracker'] = function (H) {
  note(H, LS_NOTE);
  var dateIn = H.field('Date', H.inp('date', todayKey()));
  var itemIn = H.field('Item', H.inp('text', '', 'e.g. Groceries'));
  var amtIn = H.field('Amount', H.inp('number', '', 'e.g. 1500'));
  var catIn = H.field('Category', H.sel([
    ['Food', 'Food'], ['Transport', 'Transport'], ['Bills', 'Bills'], ['Shopping', 'Shopping'],
    ['Health', 'Health'], ['Education', 'Education'], ['Entertainment', 'Entertainment'], ['Other', 'Other']
  ], 'Food'));
  var listEl = div(H, 'margin-top:14px');
  var KEY = 'sdt-expenses-v1';
  var items = load(KEY, []);
  if (!Array.isArray(items)) items = [];

  function money(n) { return H.fmt(n, 2); }
  function render() {
    if (!items.length) {
      listEl.innerHTML = '<p style="color:#556">No expenses yet. Fill in date, item and amount above, then press “Add Expense”.</p>';
      return;
    }
    var sorted = items.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var total = items.reduce(function (s, x) { return s + x.amount; }, 0);
    var month = todayKey().slice(0, 7);
    var monthTotal = items.filter(function (x) { return x.date.slice(0, 7) === month; })
      .reduce(function (s, x) { return s + x.amount; }, 0);
    var byCat = {};
    items.forEach(function (x) { byCat[x.cat] = (byCat[x.cat] || 0) + x.amount; });
    var catLine = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })
      .map(function (c) { return H.esc(c) + ': ' + money(byCat[c]); }).join('  •  ');
    var rows = sorted.map(function (x) {
      return '<tr><td ' + TD + '>' + H.esc(x.date) + '</td><td ' + TD + '><strong>' + H.esc(x.item) + '</strong></td>' +
        '<td ' + TD + '>' + H.esc(x.cat) + '</td><td ' + TD + ' style="text-align:right;padding:8px;border-bottom:1px solid #e6ecf5">' + money(x.amount) + '</td>' +
        '<td ' + TD + '><button type="button" data-del="' + x.id + '" ' + SMALLBTN + '>Delete</button></td></tr>';
    }).join('');
    listEl.innerHTML =
      '<p style="font-weight:800;color:#0b1f3a;font-size:17px">Total: ' + money(total) +
      ' &nbsp;•&nbsp; This month: ' + money(monthTotal) + ' &nbsp;•&nbsp; Entries: ' + items.length + '</p>' +
      '<p style="color:#445">' + catLine + '</p>' +
      tableWrap('<tr><th ' + TH + '>Date</th><th ' + TH + '>Item</th><th ' + TH + '>Category</th>' +
        '<th ' + TH + ' style="text-align:right;padding:8px;border-bottom:2px solid #d7e0ee;color:#0b1f3a">Amount</th><th ' + TH + '></th></tr>' + rows);
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        items = items.filter(function (x) { return x.id !== b.getAttribute('data-del'); });
        save(KEY, items); render(); H.out('Expense deleted.');
      });
    });
  }
  function add() {
    var item = itemIn.value.trim(), amount = parseFloat(amtIn.value), date = dateIn.value || todayKey();
    if (!item) { H.out('Please type what you spent on, for example “Groceries”.'); itemIn.focus(); return; }
    if (isNaN(amount) || amount <= 0) { H.out('Please enter an amount greater than 0.'); amtIn.focus(); return; }
    items.push({ id: uid(), date: date, item: item, amount: amount, cat: catIn.value });
    save(KEY, items);
    itemIn.value = ''; amtIn.value = '';
    render();
    H.out('Added ' + money(amount) + ' for “' + item + '” (' + catIn.value + ', ' + date + ').');
  }
  H.btn('Add Expense', add);
  itemIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  amtIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  H.btn('Download CSV', function () {
    if (!items.length) { H.out('No expenses to download yet.'); return; }
    function q(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }
    var csv = 'Date,Item,Category,Amount\n' + items.slice()
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
      .map(function (x) { return [x.date, q(x.item), q(x.cat), x.amount].join(','); }).join('\n');
    H.dlText('expenses.csv', csv, 'text/csv;charset=utf-8');
    H.out('Downloaded expenses.csv (' + items.length + ' rows). It opens in Excel or Google Sheets.');
  }, true);
  H.btn('Clear All Expenses', function () {
    if (!items.length) { H.out('There are no expenses to clear.'); return; }
    if (!window.confirm('Delete all ' + items.length + ' expense entries from this browser? Download the CSV first if you need a copy.')) {
      H.out('Cancelled — nothing was deleted.'); return;
    }
    items = []; save(KEY, items); render();
    H.out('All expenses cleared from this browser.');
  }, true);
  render();
};

/* ================= 6. Countdown Timer ================= */
TOOLS3['countdown-timer'] = function (H) {
  var nameIn = H.field('Event name', H.inp('text', '', 'e.g. Birthday, Exam, Trip'));
  var whenIn = H.field('Event date and time', H.inp('datetime-local'));
  var titleEl = div(H, 'text-align:center;font-size:22px;font-weight:800;color:#0b1f3a;margin-top:14px', 'Your countdown');
  var boxes = div(H, 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0');
  var units = ['Days', 'Hours', 'Minutes', 'Seconds'], cells = [];
  units.forEach(function (u) {
    var c = document.createElement('div');
    c.style.cssText = 'background:#0b1f3a;color:#fff;border-radius:14px;padding:16px 10px;min-width:84px;text-align:center';
    c.innerHTML = '<div style="font-size:40px;font-weight:800;font-variant-numeric:tabular-nums">--</div>' +
      '<div style="font-size:13px;opacity:.85">' + u + '</div>';
    boxes.appendChild(c);
    cells.push(c.firstChild);
  });
  var timer = null, target = null, eventName = '';

  function render() {
    if (!target) return;
    var diff = target - Date.now();
    if (diff <= 0) {
      cells.forEach(function (c) { c.textContent = '00'; });
      if (timer) { clearInterval(timer); timer = null; beep(3); }
      H.out('🎉 “' + eventName + '” is here! The countdown has finished.');
      titleEl.textContent = eventName + ' — time is up!';
      return;
    }
    var s = Math.floor(diff / 1000);
    var vals = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    vals.forEach(function (v, i) { cells[i].textContent = pad(v); });
    H.out('“' + eventName + '” in ' + vals[0] + ' day(s), ' + vals[1] + ' hour(s), ' + vals[2] + ' minute(s), ' + vals[3] + ' second(s).');
  }
  H.btn('Start Countdown', function () {
    eventName = nameIn.value.trim() || 'Your event';
    if (!whenIn.value) { H.out('Please pick the event date and time first.'); whenIn.focus(); return; }
    target = new Date(whenIn.value).getTime();
    if (isNaN(target)) { H.out('That date and time could not be read. Please pick it again.'); return; }
    if (target <= Date.now()) {
      if (timer) { clearInterval(timer); timer = null; }
      cells.forEach(function (c) { c.textContent = '00'; });
      titleEl.textContent = eventName;
      H.out('That date and time is already in the past. Pick a future date and time to start a countdown.');
      return;
    }
    titleEl.textContent = 'Counting down to: ' + eventName;
    if (timer) clearInterval(timer);
    render();
    timer = setInterval(render, 1000);
  });
  H.btn('Stop', function () {
    if (timer) { clearInterval(timer); timer = null; H.out('Countdown stopped. Press “Start Countdown” to run it again.'); }
    else H.out('No countdown is running.');
  }, true);
  H.out('Type an event name, pick its date and time, then press “Start Countdown”. It updates every second.');
};

/* ================= 7. Spin Wheel Picker ================= */
TOOLS3['spin-wheel-picker'] = function (H) {
  var namesIn = H.field('Names or choices (one per line)', H.area('Ali\nSara\nAhmed\nFatima\nBilal\nAyesha', 'One name per line'));
  var wrap = div(H, 'text-align:center;margin:16px 0;position:relative');
  var pointer = document.createElement('div');
  pointer.textContent = '▼';
  pointer.style.cssText = 'font-size:30px;color:#dc2626;line-height:1;margin-bottom:-6px;position:relative;z-index:2';
  wrap.appendChild(pointer);
  var cv = document.createElement('canvas');
  cv.width = 380; cv.height = 380;
  cv.style.cssText = 'max-width:100%;height:auto;display:block;margin:0 auto';
  wrap.appendChild(cv);
  var COLORS = ['#f97316', '#0b1f3a', '#16a34a', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#ca8a04', '#2563eb', '#059669'];
  var rotation = 0, spinning = false, winner = '';

  function names() {
    return namesIn.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function draw() {
    var list = names(), ctx = cv.getContext('2d'), cx = 190, cy = 190, r = 182;
    ctx.clearRect(0, 0, 380, 380);
    if (!list.length) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#e6ecf5'; ctx.fill();
      ctx.fillStyle = '#556'; ctx.font = '700 17px Arial'; ctx.textAlign = 'center';
      ctx.fillText('Add names above', cx, cy);
      return;
    }
    var arc = Math.PI * 2 / list.length;
    list.forEach(function (name, i) {
      var a0 = rotation - Math.PI / 2 + i * arc;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a0 + arc); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(a0 + arc / 2);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'right';
      ctx.font = '700 ' + (list.length > 12 ? 13 : 16) + 'px Arial';
      var label = name.length > 16 ? name.slice(0, 15) + '…' : name;
      ctx.fillText(label, r - 14, 6);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#d7e0ee'; ctx.stroke();
    ctx.fillStyle = '#0b1f3a'; ctx.font = '800 14px Arial'; ctx.textAlign = 'center';
    ctx.fillText('SPIN', cx, cy + 5);
  }
  H.btn('Spin the Wheel', function () {
    var list = names();
    if (list.length < 2) { H.out('Please enter at least 2 names or choices, one per line.'); namesIn.focus(); return; }
    if (spinning) { H.out('The wheel is already spinning…'); return; }
    spinning = true; winner = '';
    draw();
    var startRot = rotation;
    var delta = Math.PI * 2 * 6 + Math.random() * Math.PI * 2;
    var start = performance.now(), dur = 5200;
    H.out('Spinning…');
    function frame(now) {
      var p = Math.min(1, (now - start) / dur);
      var ease = 1 - Math.pow(1 - p, 4);
      rotation = startRot + delta * ease;
      draw();
      if (p < 1) { requestAnimationFrame(frame); return; }
      spinning = false;
      var arc = Math.PI * 2 / list.length;
      var rel = ((-rotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      winner = list[Math.floor(rel / arc) % list.length];
      beep(2);
      H.out('🎉 Winner: ' + winner + '  (picked from ' + list.length + ' choices)');
    }
    requestAnimationFrame(frame);
  });
  H.btn('Remove Winner & Spin Again', function () {
    if (!winner) { H.out('Spin the wheel first — there is no winner to remove yet.'); return; }
    var list = names(), idx = list.indexOf(winner);
    if (idx >= 0) list.splice(idx, 1);
    namesIn.value = list.join('\n');
    H.out('Removed “' + winner + '”. ' + list.length + ' choice(s) left.' +
      (list.length < 2 ? ' Add more names to spin again.' : ' Press “Spin the Wheel”.'));
    winner = '';
    draw();
  }, true);
  H.btn('Shuffle Names', function () {
    var list = names();
    if (list.length < 2) { H.out('Enter at least 2 names first, then shuffle.'); return; }
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t;
    }
    namesIn.value = list.join('\n');
    draw();
    H.out('Names shuffled. Press “Spin the Wheel”.');
  }, true);
  namesIn.addEventListener('input', draw);
  draw();
  H.out('Enter names or choices (one per line), then press “Spin the Wheel”. The name under the red arrow wins.');
};

/* ================= 8. Dice Roller ================= */
TOOLS3['dice-roller'] = function (H) {
  var countIn = H.field('How many dice?', H.sel([
    ['1', '1 die'], ['2', '2 dice'], ['3', '3 dice'], ['4', '4 dice'], ['5', '5 dice'], ['6', '6 dice']
  ], '2'));
  var tray = div(H, 'display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:18px 0;min-height:92px;align-items:center',
    '<span style="color:#556">Press “Roll Dice”</span>');
  var history = [];
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  function dieHTML(v) {
    var cells = '';
    for (var i = 0; i < 9; i++) {
      cells += '<span style="width:16px;height:16px;border-radius:50%;' +
        (PIPS[v].indexOf(i) >= 0 ? 'background:#0b1f3a' : 'background:transparent') + '"></span>';
    }
    return '<div role="img" aria-label="Die showing ' + v + '" style="width:88px;height:88px;background:#fff;border:2px solid #0b1f3a;' +
      'border-radius:16px;display:grid;grid-template-columns:repeat(3,16px);grid-template-rows:repeat(3,16px);' +
      'gap:6px;place-content:center;box-shadow:0 4px 14px rgba(11,31,58,.15)">' + cells + '</div>';
  }
  function show(vals) { tray.innerHTML = vals.map(dieHTML).join(''); }
  var rolling = false;
  H.btn('Roll Dice', function () {
    if (rolling) return;
    var n = parseInt(countIn.value, 10) || 1;
    rolling = true;
    var shuffles = 0;
    var iv = setInterval(function () {
      var vals = [];
      for (var i = 0; i < n; i++) vals.push(1 + Math.floor(Math.random() * 6));
      show(vals);
      if (++shuffles >= 10) {
        clearInterval(iv);
        rolling = false;
        var total = vals.reduce(function (s, v) { return s + v; }, 0);
        history.unshift(vals.join(' + ') + (n > 1 ? ' = ' + total : ''));
        if (history.length > 20) history.pop();
        H.out('You rolled: ' + vals.join(', ') + (n > 1 ? '  •  Total: ' + total : '') +
          '\n\nHistory (latest first):\n' + history.map(function (h, i) { return (i + 1) + '. ' + h; }).join('\n'));
      }
    }, 70);
  });
  H.btn('Clear History', function () {
    history = [];
    H.out('Roll history cleared. Press “Roll Dice” to roll again.');
  }, true);
  show([6, 3]);
  H.out('Choose 1 to 6 dice and press “Roll Dice”. Each roll is random, and your last 20 rolls are listed as history.');
};

/* ================= 9. Coin Flip ================= */
TOOLS3['coin-flip'] = function (H) {
  var wrap = div(H, 'text-align:center;margin:18px 0');
  var coin = document.createElement('div');
  coin.style.cssText = 'width:150px;height:150px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
    'background:radial-gradient(circle at 35% 30%,#fde68a,#f59e0b 65%,#b45309);border:6px solid #b45309;color:#78350f;' +
    'font-size:26px;font-weight:900;letter-spacing:1px;box-shadow:0 10px 24px rgba(180,83,9,.35);transition:transform .12s linear';
  coin.textContent = 'HEADS';
  wrap.appendChild(coin);
  var scoreEl = div(H, 'text-align:center;font-size:17px;font-weight:700;color:#0b1f3a', 'Heads: 0  •  Tails: 0  •  Total flips: 0');
  var heads = 0, tails = 0, last = '', streak = 0, flipping = false, history = [];

  function renderScore() {
    scoreEl.textContent = 'Heads: ' + heads + '  •  Tails: ' + tails + '  •  Total flips: ' + (heads + tails) +
      (streak > 1 ? '  •  Current streak: ' + streak + '× ' + last : '');
  }
  H.btn('Flip Coin', function () {
    if (flipping) return;
    flipping = true;
    var result = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
    var flips = 0;
    var iv = setInterval(function () {
      flips++;
      coin.style.transform = 'rotateY(' + (flips % 2 ? 90 : 0) + 'deg) scale(' + (flips % 2 ? 0.92 : 1) + ')';
      if (flips % 2 === 0) coin.textContent = coin.textContent === 'HEADS' ? 'TAILS' : 'HEADS';
      if (flips >= 14) {
        clearInterval(iv);
        coin.style.transform = 'rotateY(0deg) scale(1)';
        coin.textContent = result;
        flipping = false;
        if (result === 'HEADS') heads++; else tails++;
        streak = (last === result) ? streak + 1 : 1;
        last = result;
        history.unshift(result === 'HEADS' ? 'H' : 'T');
        if (history.length > 30) history.pop();
        renderScore();
        H.out('Result: ' + result + '!\nScore — Heads: ' + heads + ', Tails: ' + tails +
          ' (total ' + (heads + tails) + ' flips).\nRecent flips (latest first): ' + history.join(' '));
      }
    }, 85);
  });
  H.btn('Reset Score', function () {
    heads = 0; tails = 0; last = ''; streak = 0; history = [];
    coin.textContent = 'HEADS';
    renderScore();
    H.out('Score reset to zero. Press “Flip Coin” to start again.');
  }, true);
  H.out('Press “Flip Coin” for a fair 50/50 heads or tails. Your score is kept while this page stays open.');
};

/* ================= 10. Stopwatch Online ================= */
TOOLS3['stopwatch-online'] = function (H) {
  var disp = bigDisplay(H, '00:00.00');
  var lapEl = div(H, 'margin-top:14px');
  var running = false, startAt = 0, elapsed = 0, timer = null, laps = [];

  function fmtTime(ms) {
    var cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60,
      m = Math.floor(ms / 60000) % 60, h = Math.floor(ms / 3600000);
    return (h ? pad(h) + ':' : '') + pad(m) + ':' + pad(s) + '.' + pad(cs);
  }
  function now() { return elapsed + (running ? Date.now() - startAt : 0); }
  function render() { disp.textContent = fmtTime(now()); }
  function renderLaps() {
    if (!laps.length) { lapEl.innerHTML = ''; return; }
    var times = laps.map(function (l) { return l.lap; });
    var fastest = Math.min.apply(null, times), slowest = Math.max.apply(null, times);
    var rows = laps.map(function (l, i) {
      var tag = laps.length > 1 && l.lap === fastest ? ' <span style="color:#16a34a;font-weight:700">(fastest)</span>'
        : laps.length > 1 && l.lap === slowest ? ' <span style="color:#dc2626;font-weight:700">(slowest)</span>' : '';
      return '<tr><td ' + TD + '>Lap ' + (i + 1) + tag + '</td><td ' + TD + '>' + fmtTime(l.lap) +
        '</td><td ' + TD + '>' + fmtTime(l.total) + '</td></tr>';
    }).join('');
    lapEl.innerHTML = tableWrap('<tr><th ' + TH + '>Lap</th><th ' + TH + '>Lap time</th><th ' + TH + '>Total time</th></tr>' + rows);
  }
  H.btn('Start / Pause', function () {
    if (running) {
      elapsed = now(); running = false;
      clearInterval(timer); timer = null;
      render();
      H.out('Paused at ' + fmtTime(elapsed) + '. Press “Start / Pause” to continue, or Reset to clear.');
    } else {
      running = true; startAt = Date.now();
      timer = setInterval(render, 31);
      H.out('Stopwatch running… Press Lap to record a lap time.');
    }
  });
  H.btn('Lap', function () {
    if (!running && !elapsed) { H.out('Start the stopwatch first, then press Lap.'); return; }
    var total = now();
    var prev = laps.length ? laps[laps.length - 1].total : 0;
    laps.push({ lap: total - prev, total: total });
    renderLaps();
    H.out('Lap ' + laps.length + ': ' + fmtTime(total - prev) + ' (total ' + fmtTime(total) + ').');
  }, true);
  H.btn('Reset', function () {
    running = false; elapsed = 0; laps = [];
    if (timer) { clearInterval(timer); timer = null; }
    render(); renderLaps();
    H.out('Stopwatch reset to 00:00.00. Press “Start / Pause” to begin.');
  }, true);
  H.copyBtn(function () {
    if (!laps.length && !elapsed) return '';
    var lines = ['Stopwatch: ' + fmtTime(now())];
    laps.forEach(function (l, i) { lines.push('Lap ' + (i + 1) + ': ' + fmtTime(l.lap) + ' (total ' + fmtTime(l.total) + ')'); });
    return lines.join('\n');
  });
  render();
  H.out('Press “Start / Pause” to start. Use Lap to record split times — fastest and slowest laps are marked.');
};

})();
