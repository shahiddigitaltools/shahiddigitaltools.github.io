// Shahid Digital Tools — Batch 9: social & name tools (TOOLS3).
// All run in the browser. Name ideas are generated locally from word banks;
// no availability check is performed or claimed — users must check each
// name themselves on the relevant platform.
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

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function numSuffix() {
    var r = Math.random();
    if (r < 0.35) return String(2 + Math.floor(Math.random() * 98));        // 2–99
    if (r < 0.65) return String(100 + Math.floor(Math.random() * 900));     // 100–999
    if (r < 0.85) return String(2000 + Math.floor(Math.random() * 27));     // 2000–2026
    return pick(['07', '01', '11', '21', '99', '786', '007', '123', '360', '24']);
  }

  // Lowercase letters/digits only, words joined with sep.
  function cleanKey(s, sep) {
    return (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim()
      .split(/\s+/).filter(Boolean).join(sep || '');
  }

  function title(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim()
      .split(/\s+/).filter(Boolean)
      .map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  function copyText(text, b) {
    var done = function () {
      var o = b.textContent; b.textContent = 'Copied!';
      setTimeout(function () { b.textContent = o; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta);
        ta.select(); document.execCommand('copy'); ta.remove();
      } catch (e) { /* clipboard unavailable */ }
      done();
    }
  }

  // Result list: every name gets its own Copy button.
  // items: strings, or {name, sub} where sub is a small grey line (e.g. meaning).
  function resultBox(H) {
    var box = document.createElement('div');
    box.style.cssText = 'margin-top:18px;display:grid;gap:8px';
    H.app.appendChild(box);
    return {
      show: function (items) {
        box.innerHTML = '';
        if (!items.length) {
          var p = document.createElement('p');
          p.style.cssText = 'color:#42526b;line-height:1.6;margin:0';
          p.textContent = 'No names matched. Try a different keyword or filter, then generate again.';
          box.appendChild(p);
          return;
        }
        items.forEach(function (it) {
          var name = typeof it === 'string' ? it : it.name;
          var sub = typeof it === 'string' ? '' : (it.sub || '');
          var row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:10px;background:#f4f7fc;' +
            'border:1px solid #d7e0ee;border-radius:10px;padding:9px 12px';
          var left = document.createElement('div');
          left.style.cssText = 'flex:1;min-width:0;word-break:break-word';
          var main = document.createElement('div');
          main.style.cssText = 'font-weight:700;color:#0b1f3a;font-size:16px';
          main.textContent = name;
          left.appendChild(main);
          if (sub) {
            var s = document.createElement('div');
            s.style.cssText = 'color:#5b6b82;font-size:13px;margin-top:2px';
            s.textContent = sub;
            left.appendChild(s);
          }
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = 'Copy';
          b.style.cssText = 'flex:none;background:#0b1f3a;color:#fff;border:0;border-radius:8px;' +
            'padding:7px 14px;font-weight:700;cursor:pointer;font-size:13px';
          b.onclick = function () { copyText(name, b); };
          row.appendChild(left);
          row.appendChild(b);
          box.appendChild(row);
        });
      }
    };
  }

  // Generate `count` unique names by repeatedly calling make(); gives up
  // gracefully if the word banks cannot produce that many combinations.
  function genUnique(count, make) {
    var seen = {}, out = [], tries = 0;
    while (out.length < count && tries < count * 40) {
      tries++;
      var n = make();
      if (!n) continue;
      var k = n.toLowerCase();
      if (seen[k]) continue;
      seen[k] = 1; out.push(n);
    }
    return out;
  }

  var STYLE_BANKS = {
    cool: {
      adj: ['shadow', 'neon', 'vortex', 'blaze', 'frost', 'storm', 'echo', 'nova', 'pixel',
        'turbo', 'rogue', 'cosmic', 'hyper', 'quantum', 'solar', 'lunar', 'velvet', 'iron',
        'ghost', 'phantom', 'volt', 'onyx', 'zephyr', 'drift'],
      suf: ['vibes', 'zone', 'hub', 'world', 'daily', 'central', 'club', 'squad', 'verse',
        'craft', 'works', 'studio', 'media', 'life', 'diary', 'corner', 'nest', 'wave',
        'spark', 'lab', 'hq', 'base', 'point', 'den']
    },
    professional: {
      adj: ['prime', 'apex', 'pinnacle', 'summit', 'sterling', 'elite', 'premier', 'global',
        'united', 'strategic', 'bright', 'clear', 'north', 'true', 'first'],
      suf: ['consulting', 'solutions', 'group', 'partners', 'associates', 'ventures',
        'advisory', 'enterprises', 'services', 'network', 'connect', 'works']
    },
    cute: {
      adj: ['honey', 'sunny', 'bubble', 'peachy', 'mochi', 'pudding', 'daisy', 'blossom',
        'cupcake', 'marshmallow', 'cotton', 'sugar', 'butter', 'milky', 'rosy'],
      suf: ['bunny', 'bear', 'pie', 'puff', 'sprout', 'blossom', 'kitty', 'peach', 'cloud',
        'bean', 'drop', 'cake', 'panda', 'ducky', 'muffin']
    },
    dark: {
      adj: ['midnight', 'raven', 'obsidian', 'phantom', 'venom', 'grim', 'hollow', 'eclipse',
        'nightfall', 'dusk', 'shadow', 'onyx', 'ashen', 'void', 'sable'],
      suf: ['shade', 'fang', 'crypt', 'abyss', 'thorn', 'veil', 'hunter', 'wolf', 'reaper',
        'blade', 'soul', 'grave', 'curse', 'storm', 'king']
    },
    aesthetic: {
      adj: ['golden', 'velvet', 'ivory', 'opal', 'aurora', 'celeste', 'luna', 'pearl',
        'serene', 'ethereal', 'amber', 'willow', 'meadow', 'crystal', 'silken'],
      suf: ['glow', 'bloom', 'muse', 'aura', 'reverie', 'dusk', 'dawn', 'mist', 'petal',
        'sky', 'light', 'dream', 'moon', 'star', 'rose']
    },
    funny: {
      adj: ['wobbly', 'snazzy', 'bouncy', 'pickle', 'waffle', 'noodle', 'banana', 'cheesy',
        'dizzy', 'grumpy', 'soggy', 'chunky', 'wonky', 'fluffy', 'sleepy'],
      suf: ['pants', 'nugget', 'muffin', 'potato', 'pickle', 'goblin', 'pancake', 'socks',
        'banana', 'waffle', 'noodle', 'biscuit', 'taco', 'donut', 'penguin']
    }
  };

  var STYLE_OPTS = [
    ['cool', 'Cool'], ['professional', 'Professional'], ['cute', 'Cute'],
    ['dark', 'Dark'], ['aesthetic', 'Aesthetic'], ['funny', 'Funny']
  ];

  // Shared username-style generator used by username / TikTok / Instagram.
  // opts: {platform, seps, prefixes, maxLen, noteText, defaultKey}
  function usernameTool(H, opts) {
    var kw = H.field(opts.kwLabel, H.inp('text', '', opts.kwPh));
    var style = H.field('Style', H.sel(STYLE_OPTS, opts.defaultStyle || 'cool'));
    var nums = H.field('Numbers', H.sel(
      [['mix', 'Mix — some with numbers'], ['yes', 'Always add numbers'], ['no', 'No numbers']], 'mix'));
    var box = resultBox(H);

    function make() {
      var bank = STYLE_BANKS[style.value] || STYLE_BANKS.cool;
      var k = cleanKey(kw.value) || pick(opts.defaultKeys);
      var adj = pick(bank.adj), suf = pick(bank.suf), sep = pick(opts.seps);
      var pre = pick(opts.prefixes);
      var patterns = [
        function () { return k + sep + suf; },
        function () { return adj + sep + k; },
        function () { return k + sep + adj; },
        function () { return pre + sep + k; },
        function () { return pre + sep + k + sep + suf; },
        function () { return adj + sep + suf + sep + k; },
        function () { return k + suf; },
        function () { return adj + k; },
        function () { return k + sep + suf + sep + adj; },
        function () { return 'the' + sep + k + sep + suf; }
      ];
      var name = pick(patterns)();
      var mode = nums.value;
      if (mode === 'yes' || (mode === 'mix' && Math.random() < 0.45)) {
        name += (Math.random() < 0.3 ? sep : '') + numSuffix();
      }
      name = name.replace(/^[._]+|[._]+$/g, '').replace(/([._])\1+/g, '$1');
      if (name.length < 3 || name.length > opts.maxLen) return null;
      return name;
    }

    function generate() { box.show(genUnique(24, make)); }
    H.btn('Generate Names', generate);
    H.btn('Generate More', generate, true);
    note(H, opts.noteText);
    generate();
  }

  /* ---------------- 1. Username Generator ---------------- */

  TOOLS3['username-generator'] = function (H) {
    usernameTool(H, {
      kwLabel: 'Your name or keyword (optional)',
      kwPh: 'e.g. ahmed, gamer, chef',
      seps: ['.', '_', '', '_', '.'],
      prefixes: ['its', 'hey', 'just', 'mr', 'the', 'im'],
      maxLen: 30,
      defaultKeys: ['alex', 'sam', 'rio', 'kai', 'leo', 'mia', 'zain', 'aria'],
      noteText: 'Note: This tool only creates username ideas from your keyword and style words. ' +
        'It does not check availability — please check the username yourself on the platform ' +
        'where you want to use it before relying on it.'
    });
  };

  /* ---------------- 2. YouTube Channel Name Generator ---------------- */

  TOOLS3['youtube-channel-name-generator'] = function (H) {
    var kw = H.field('Channel topic or your name', H.inp('text', '', 'e.g. cooking, tech reviews, ahmed'));
    var cat = H.field('Category', H.sel([
      ['general', 'General'], ['gaming', 'Gaming'], ['tech', 'Tech'], ['cooking', 'Cooking & Food'],
      ['education', 'Education'], ['vlogs', 'Vlogs & Lifestyle'], ['finance', 'Finance & Business'],
      ['fitness', 'Fitness & Health'], ['comedy', 'Comedy'], ['stories', 'Stories'],
      ['beauty', 'Beauty & Fashion'], ['travel', 'Travel']
    ], 'general'));
    var style = H.field('Style', H.sel([
      ['catchy', 'Catchy'], ['professional', 'Professional'], ['fun', 'Fun'], ['short', 'Short & Brandable']
    ], 'catchy'));
    var box = resultBox(H);

    var CAT = {
      general: ['Hub', 'Studio', 'World', 'Daily', 'Central', 'Corner', 'Channel', 'TV', 'Space', 'Point'],
      gaming: ['Plays', 'Gaming', 'Arcade', 'Quest', 'Respawn', 'Pixel Play', 'Game Zone', 'Level Up', 'Playbook'],
      tech: ['Tech', 'Gadgets', 'Reviews', 'Tech Lab', 'Bytes', 'Circuit', 'Tech Talk', 'Unboxed', 'Digital'],
      cooking: ['Kitchen', 'Recipes', 'Flavours', 'Taste', 'Cookbook', 'Food Lab', 'Home Kitchen', 'Eats', 'Platter'],
      education: ['Academy', 'Lessons', 'Classroom', 'Explained', 'School', 'Learn', 'Study Hub', 'Tutor', 'Concepts'],
      vlogs: ['Vlogs', 'Diaries', 'Life', 'Journey', 'Daily Life', 'Unfiltered', 'Moments', 'Stories', 'Chronicles'],
      finance: ['Finance', 'Money Talks', 'Wealth', 'Invest', 'Markets', 'Money Lab', 'Capital', 'Growth', 'Ledger'],
      fitness: ['Fitness', 'Fit Life', 'Strength', 'Workout', 'Gym', 'Fit Lab', 'Power', 'Active', 'Strong'],
      comedy: ['Comedy', 'Laughs', 'Funny', 'Giggle Hub', 'Comedy Club', 'Skit Lab', 'Jokes', 'Haha TV'],
      stories: ['Stories', 'Tales', 'Chronicles', 'Story Hub', 'Narratives', 'Fables', 'Story Time', 'Legends'],
      beauty: ['Beauty', 'Glow', 'Style', 'Glam Lab', 'Beauty Bar', 'Makeup', 'Radiance', 'Chic'],
      travel: ['Travels', 'Journeys', 'Wander', 'Explorer', 'Trips', 'Voyages', 'Roads', 'Destinations']
    };
    var ADJ = {
      catchy: ['Daily', 'Golden', 'Bright', 'Happy', 'Epic', 'Ultimate', 'Super', 'Mega', 'Royal', 'Prime'],
      professional: ['Prime', 'Apex', 'Elite', 'Premier', 'Global', 'United', 'North', 'Sterling'],
      fun: ['Crazy', 'Wacky', 'Bouncy', 'Cheesy', 'Silly', 'Jolly', 'Wobbly', 'Snazzy'],
      short: ['Nova', 'Echo', 'Pixel', 'Orbit', 'Zen', 'Flux', 'Aura', 'Vibe', 'Loop', 'Peak']
    };
    var BLEND = ['ora', 'via', 'ly', 'hub', 'nest', 'forge', 'bloom', 'peak', 'wave', 'craft', 'loop', 'mint', 'nova', 'verse'];

    function make() {
      var k = title(kw.value) || pick(['Ahmed', 'Sara', 'Daily Life', 'Home', 'Star', 'City', 'Dream', 'Skill']);
      var c = pick(CAT[cat.value] || CAT.general);
      var a = pick(ADJ[style.value] || ADJ.catchy);
      var firstWord = k.split(' ')[0];
      var patterns = [
        function () { return k + ' ' + c; },
        function () { return 'The ' + k + ' ' + c; },
        function () { return a + ' ' + k; },
        function () { return a + ' ' + k + ' ' + c; },
        function () { return k + ' ' + pick(['TV', 'Hub', 'Studio', 'World', 'Daily', 'Central']); },
        function () { return 'Inside ' + k; },
        function () { return 'All About ' + k; },
        function () { return k + ' ' + pick(['Unplugged', 'Diaries', 'Chronicles', 'Explained', 'Unfiltered', 'Live']); },
        function () { return firstWord + pick(BLEND) + ' ' + c; },
        function () { return k + ' & ' + pick(['Co', 'Friends', 'Family', 'More', 'Beyond']); },
        function () { return pick(['Welcome to', 'Meet', 'Discover']) + ' ' + k; },
        function () { return k + ' ' + c + ' ' + pick(['HD', 'Official Channel', 'Plus', 'Pro']); }
      ];
      // "Official" claims can mislead viewers, so drop that variant.
      var name = pick(patterns)().replace(' Official Channel', ' Channel');
      if (name.length > 50) return null;
      return name;
    }

    function generate() { box.show(genUnique(24, make)); }
    H.btn('Generate Channel Names', generate);
    H.btn('Generate More', generate, true);
    note(H, 'Tip: short, easy-to-spell names are easier for viewers to remember and search. ' +
      'Note: This tool only creates channel name ideas. It does not check whether a name or ' +
      '@handle is available — please check it yourself on YouTube (and check trademarks) before using it.');
    generate();
  };

  /* ---------------- 3. TikTok Username Generator ---------------- */

  TOOLS3['tiktok-username-generator'] = function (H) {
    usernameTool(H, {
      kwLabel: 'Your name or keyword (optional)',
      kwPh: 'e.g. sara, dance, comedy',
      seps: ['.', '_', '.', '', '_'],
      prefixes: ['its', 'hey', 'just', 'im', 'the', 'x'],
      maxLen: 24,
      defaultStyle: 'cool',
      defaultKeys: ['rio', 'kai', 'mia', 'zoya', 'leo', 'aria', 'noor', 'ivan'],
      noteText: 'TikTok usernames can use letters, numbers, underscores and periods, and must be ' +
        'at least 2 characters. Note: This tool only creates username ideas. It does not check ' +
        'availability — please check the username yourself in the TikTok app before relying on it.'
    });
  };

  /* ---------------- 4. Instagram Username Generator ---------------- */

  TOOLS3['instagram-username-generator'] = function (H) {
    usernameTool(H, {
      kwLabel: 'Your name or keyword (optional)',
      kwPh: 'e.g. fatima, travel, foodie',
      seps: ['.', '_', '.', '.', '_'],
      prefixes: ['its', 'hey', 'just', 'the', 'im', 'dear'],
      maxLen: 30,
      defaultStyle: 'aesthetic',
      defaultKeys: ['aria', 'luna', 'mia', 'noor', 'zara', 'ella', 'ivy', 'rose'],
      noteText: 'Instagram usernames can use letters, numbers, periods and underscores (max 30 ' +
        'characters). Note: This tool only creates username ideas. It does not check ' +
        'availability — please check the username yourself in the Instagram app before relying on it.'
    });
  };

  /* ---------------- 5. Business Name Generator ---------------- */

  TOOLS3['business-name-generator'] = function (H) {
    var kw = H.field('Keyword (your product, service or name)', H.inp('text', '', 'e.g. bakery, shoes, ahmed'));
    var ind = H.field('Industry', H.sel([
      ['general', 'General'], ['tech', 'Technology'], ['food', 'Food & Restaurant'],
      ['fashion', 'Fashion & Clothing'], ['health', 'Health & Wellness'],
      ['education', 'Education'], ['realestate', 'Real Estate'], ['finance', 'Finance'],
      ['beauty', 'Beauty & Salon'], ['home', 'Home Services']
    ], 'general'));
    var style = H.field('Style', H.sel([
      ['modern', 'Modern'], ['luxury', 'Luxury'], ['friendly', 'Friendly'],
      ['classic', 'Classic'], ['short', 'Short & Brandable']
    ], 'modern'));
    var box = resultBox(H);

    var IND = {
      general: ['Studio', 'Works', 'Group', 'Collective', 'Ventures', 'Company', 'House', 'Lab'],
      tech: ['Technologies', 'Labs', 'Softworks', 'Digital', 'Systems', 'Tech', 'Solutions', 'Cloud'],
      food: ['Kitchen', 'Foods', 'Bites', 'Table', 'Eats', 'Cafe', 'Grill', 'Diner', 'Bakery'],
      fashion: ['Apparel', 'Threads', 'Boutique', 'Style', 'Wear', 'Clothing', 'Wardrobe', 'Atelier'],
      health: ['Wellness', 'Care', 'Health', 'Vitality', 'Clinic', 'Therapy', 'Fitness', 'Remedy'],
      education: ['Academy', 'Learning', 'Institute', 'Tutors', 'School', 'Classes', 'Study Hub'],
      realestate: ['Properties', 'Estates', 'Realty', 'Homes', 'Residences', 'Developers'],
      finance: ['Capital', 'Finance', 'Wealth', 'Advisory', 'Partners', 'Investments'],
      beauty: ['Beauty', 'Glow', 'Salon', 'Cosmetics', 'Beauty Bar', 'Spa', 'Radiance'],
      home: ['Home Services', 'Repairs', 'Solutions', 'Works', 'Care', 'Fixers', 'Masters']
    };
    var ADJ = {
      modern: ['Nova', 'Next', 'Bright', 'Urban', 'Pure', 'True', 'Swift', 'Bold', 'Smart', 'Fresh'],
      luxury: ['Golden', 'Royal', 'Imperial', 'Velvet', 'Crystal', 'Elite', 'Grand', 'Regal', 'Opal'],
      friendly: ['Happy', 'Sunny', 'Cozy', 'Friendly', 'Little', 'Sweet', 'Warm', 'Jolly'],
      classic: ['United', 'Premier', 'Sterling', 'Heritage', 'Pioneer', 'Liberty', 'Crown', 'Liberty'],
      short: ['Nova', 'Echo', 'Orbit', 'Zen', 'Flux', 'Aura', 'Loop', 'Peak', 'Mint', 'Onyx']
    };
    var BLEND = ['ora', 'via', 'ly', 'hub', 'nest', 'forge', 'bloom', 'peak', 'wave', 'craft',
      'loop', 'mint', 'nova', 'verse', 'wise', 'path', 'line', 'mark', 'point', 'base'];

    function make() {
      var k = title(kw.value) || pick(['Star', 'City', 'Dream', 'Home', 'Fresh', 'Prime', 'Green', 'Blue']);
      var s = pick(IND[ind.value] || IND.general);
      var a = pick(ADJ[style.value] || ADJ.modern);
      var first = k.split(' ')[0];
      var stem = first.length > 5 ? first.slice(0, Math.max(3, first.length - 2)) : first;
      var patterns = [
        function () { return k + ' ' + s; },
        function () { return a + ' ' + k; },
        function () { return a + ' ' + k + ' ' + s; },
        function () { return 'The ' + k + ' ' + s; },
        function () { return first + pick(BLEND); },
        function () { return stem + pick(BLEND) + ' ' + s; },
        function () { return k + ' & ' + pick(['Co.', 'Sons', 'Partners', 'Associates', 'Brothers']); },
        function () { return a + first; },
        function () { return k + ' ' + pick(['Hub', 'Nest', 'Forge', 'Works', 'Lab', 'Point', 'Base']); },
        function () { return pick(['House of', 'Home of']) + ' ' + k; }
      ];
      var name = pick(patterns)();
      if (name.length > 45) return null;
      return name;
    }

    function generate() { box.show(genUnique(24, make)); }
    H.btn('Generate Business Names', generate);
    H.btn('Generate More', generate, true);
    note(H, 'Note: This tool only creates business name ideas. It does not check whether a name ' +
      'is free to use — please check business registration, trademarks and domain availability ' +
      'yourself before using a name.');
    generate();
  };

  /* ---------------- 6. Gaming Name Generator ---------------- */

  TOOLS3['gaming-name-generator'] = function (H) {
    var kw = H.field('Your name or keyword (optional)', H.inp('text', '', 'e.g. ali, dragon, sniper'));
    var style = H.field('Game style', H.sel([
      ['fps', 'FPS / Shooter'], ['rpg', 'RPG / Fantasy'], ['racing', 'Racing'],
      ['horror', 'Horror / Dark'], ['cute', 'Cute'], ['pro', 'Pro / Esports']
    ], 'fps'));
    var sym = H.field('Symbols', H.sel([
      ['mix', 'Mix — some with symbols'], ['yes', 'Always add symbols'], ['no', 'No symbols']
    ], 'mix'));
    var box = resultBox(H);

    var NOUN = {
      fps: ['Sniper', 'Trigger', 'Recoil', 'Headshot', 'Tactical', 'Bullet', 'Crosshair', 'Marksman', 'Viper', 'Falcon'],
      rpg: ['Dragon', 'Knight', 'Wizard', 'Quest', 'Rune', 'Blade', 'Phoenix', 'Paladin', 'Archer', 'Mage'],
      racing: ['Turbo', 'Nitro', 'Drift', 'Apex', 'Velocity', 'Gear', 'Racer', 'Comet', 'Storm', 'Blaze'],
      horror: ['Ghost', 'Phantom', 'Nightmare', 'Crypt', 'Reaper', 'Hollow', 'Raven', 'Wraith', 'Shadow', 'Void'],
      cute: ['Mochi', 'Bubble', 'Pudding', 'Bunny', 'Peach', 'Panda', 'Cupcake', 'Kitty', 'Muffin', 'Cloud'],
      pro: ['Elite', 'Prime', 'Legend', 'Champion', 'Master', 'Ace', 'Titan', 'Veteran', 'Captain', 'King']
    };
    var ADJ = ['Shadow', 'Silent', 'Crimson', 'Frost', 'Iron', 'Neon', 'Cosmic', 'Rogue',
      'Savage', 'Swift', 'Golden', 'Dark', 'Storm', 'Blaze', 'Ghost', 'Lunar', 'Solar', 'Venom'];
    var WRAP = [
      function (n) { return 'xX' + n + 'Xx'; },
      function (n) { return '[' + n + ']'; },
      function (n) { return '꧁' + n + '꧂'; },
      function (n) { return '『' + n + '』'; },
      function (n) { return n + 'ツ'; },
      function (n) { return '•' + n + '•'; },
      function (n) { return '★' + n + '★'; },
      function (n) { return n + '亗'; }
    ];

    function make() {
      var nouns = NOUN[style.value] || NOUN.fps;
      var kRaw = title(kw.value).replace(/ /g, '');
      var k = kRaw || pick(nouns);
      var adj = pick(ADJ), noun = pick(nouns);
      var patterns = [
        function () { return adj + noun; },
        function () { return k + noun; },
        function () { return adj + k; },
        function () { return noun + k; },
        function () { return k + pick(['OP', 'Pro', 'X', 'Z', 'King', 'Boss', 'God', 'Hero']); },
        function () { return adj + noun + numSuffix(); },
        function () { return k + numSuffix(); },
        function () { return 'Its' + k; },
        function () { return 'Mr' + k; },
        function () { return adj + k + noun; }
      ];
      var name = pick(patterns)();
      var mode = sym.value;
      if (mode === 'yes' || (mode === 'mix' && Math.random() < 0.35)) name = pick(WRAP)(name);
      if (name.length > 32) return null;
      return name;
    }

    function generate() { box.show(genUnique(24, make)); }
    H.btn('Generate Gaming Names', generate);
    H.btn('Generate More', generate, true);
    note(H, 'Note: This tool only creates gaming name ideas. It does not check availability, and ' +
      'some games do not allow symbols — please check the name yourself inside your game before relying on it.');
    generate();
  };

  /* ---------------- 7. WiFi Name Generator ---------------- */

  TOOLS3['wifi-name-generator'] = function (H) {
    var kw = H.field('Your name, home or business (optional)', H.inp('text', '', 'e.g. ahmed, khan family, cafe'));
    var style = H.field('Style', H.sel([
      ['funny', 'Funny'], ['cool', 'Cool'], ['professional', 'Professional / Business'], ['cute', 'Cute / Cozy']
    ], 'funny'));
    var box = resultBox(H);

    var FUNNY = ['Pretty Fly for a WiFi', 'The LAN Before Time', 'Bill Wi the Science Fi',
      'Wu-Tang LAN', 'Drop It Like Its Hotspot', 'Get Off My LAN', 'Silence of the LANs',
      'LAN of the Free', 'House LANister', 'No More Mr WiFi', 'Wi Believe I Can Fi',
      'Tell My WiFi Love Her', 'It Burns When IP', 'Loading...', 'Searching...',
      '404 WiFi Not Found', 'Abraham Linksys', 'Benjamin FrankLAN', 'Winternet Is Coming',
      'The Promised LAN', 'LAN Solo', 'Obi-WAN Kenobi', 'You Shall Not Pass-word',
      'Cute But No Internet', 'WiFi So Serious', 'LAN Down Under', 'Router? Hardly Know Her',
      'Hide Yo Kids Hide Yo WiFi', 'The WiFi Downstairs', 'Free WiFi For Guests Only'];
    var COOL_ADJ = ['Neon', 'Shadow', 'Cosmic', 'Turbo', 'Quantum', 'Solar', 'Lunar', 'Velvet',
      'Iron', 'Phantom', 'Volt', 'Onyx', 'Echo', 'Nova', 'Storm', 'Frost'];
    var COOL_SUF = ['Network', 'Signal', 'Wave', 'Link', 'Connect', 'Zone', 'Hub', 'Grid', 'Stream'];
    var CUTE_ADJ = ['Honey', 'Sunny', 'Cozy', 'Peachy', 'Rosy', 'Milky', 'Golden', 'Happy'];
    var CUTE_SUF = ['Nest', 'Home', 'Corner', 'Cottage', 'Nook', 'Haven', 'Den', 'Burrow'];

    function make() {
      var k = title(kw.value);
      var st = style.value;
      var name;
      if (st === 'funny') {
        var pats = [function () { return pick(FUNNY); }];
        if (k) {
          pats.push(
            function () { return k + '-Fi'; },
            function () { return k + "'s WiFi"; },
            function () { return 'House of ' + k; },
            function () { return k + ' LAN Party'; },
            function () { return k + ' Internet Club'; },
            function () { return 'The ' + k + ' Network'; },
            function () { return k + ' Connected'; },
            function () { return k + ' Home WiFi'; }
          );
        }
        name = pick(pats)();
      } else if (st === 'cool') {
        var a = pick(COOL_ADJ), s = pick(COOL_SUF);
        name = pick([
          function () { return a + ' ' + s; },
          function () { return a + s; },
          function () { return k ? k + ' ' + s : a + ' ' + s + ' 5G'; },
          function () { return k ? a + ' ' + k : a + ' ' + s; },
          function () { return (k || a) + ' ' + s + ' 5G'; },
          function () { return a + ' ' + s + ' ' + numSuffix(); }
        ])();
      } else if (st === 'professional') {
        var base = k || pick(['Office', 'Business', 'Company', 'Studio']);
        name = pick([
          function () { return base + ' WiFi'; },
          function () { return base + ' Guest'; },
          function () { return base + ' Staff'; },
          function () { return base + ' Network'; },
          function () { return base + ' Main'; },
          function () { return base + ' 5G'; },
          function () { return base + ' Guest 5G'; },
          function () { return base + ' Office ' + pick(['A', 'B', '1', '2']); }
        ])();
      } else {
        var ca = pick(CUTE_ADJ), cs = pick(CUTE_SUF);
        name = pick([
          function () { return ca + ' ' + cs; },
          function () { return k ? k + "'s " + cs : ca + ' ' + cs; },
          function () { return k ? 'The ' + k + ' ' + cs : ca + ' Home'; },
          function () { return ca + ' Home WiFi'; },
          function () { return (k || ca) + ' ' + cs + ' WiFi'; }
        ])();
      }
      // WiFi network names (SSID) are limited to 32 characters.
      if (!name || name.length > 32) return null;
      return name;
    }

    function generate() { box.show(genUnique(24, make)); }
    H.btn('Generate WiFi Names', generate);
    H.btn('Generate More', generate, true);
    note(H, 'How to use: copy a name, then set it as your network name (SSID) in your router ' +
      'settings. Names are kept within the 32-character WiFi limit. For safety, do not put your ' +
      'home address or your password in the network name, and keep a strong separate WiFi password. ' +
      'For a business, a separate Guest network is safer than sharing your main one.');
    generate();
  };

  /* ---------------- 8. Baby Name Generator ---------------- */

  var BABY = {
    muslimBoy: [
      ['Muhammad', 'Praised, praiseworthy'], ['Ahmed', 'Most praised'], ['Ali', 'Exalted, noble'],
      ['Umar', 'Long-lived, flourishing'], ['Usman', 'Name of the third caliph'],
      ['Hamza', 'Lion, strong'], ['Bilal', 'Moisture, freshness'], ['Yusuf', 'God increases'],
      ['Ibrahim', 'Father of nations'], ['Ismail', 'God hears'], ['Hassan', 'Good, handsome'],
      ['Hussain', 'Good, handsome (diminutive)'], ['Abdullah', 'Servant of Allah'],
      ['Abdul Rahman', 'Servant of the Most Merciful'], ['Zayd', 'Growth, abundance'],
      ['Tariq', 'Morning star'], ['Khalid', 'Eternal'], ['Salman', 'Safe, sound'],
      ['Farhan', 'Happy, joyful'], ['Adil', 'Just, fair'], ['Ayaan', 'Gift of God'],
      ['Rayan', 'Gate of Paradise for those who fast'], ['Azan', 'Call to prayer'],
      ['Daniyal', 'God is my judge'], ['Isa', 'Name of Prophet Jesus'], ['Musa', 'Name of Prophet Moses'],
      ['Haroon', 'Name of Prophet Aaron'], ['Sulaiman', 'Man of peace'],
      ['Dawud', 'Beloved'], ['Yahya', 'Name of Prophet John'], ['Zakariya', 'God remembers'],
      ['Ilyas', 'Name of a prophet'], ['Idris', 'Name of a prophet'], ['Arham', 'Most merciful'],
      ['Fahad', 'Lynx, panther'], ['Faisal', 'Decisive, judge'], ['Imran', 'Prosperity, long life'],
      ['Junaid', 'Little soldier'], ['Kamran', 'Successful, fortunate'], ['Rizwan', 'Satisfaction, keeper of Paradise'],
      ['Shahid', 'Witness'], ['Talha', 'Name of a companion of the Prophet'], ['Waqas', 'Warrior, brave'],
      ['Yasir', 'Easy, wealthy'], ['Zain', 'Beauty, grace'], ['Danish', 'Wisdom, knowledge'],
      ['Hammad', 'One who praises'], ['Kashif', 'Discoverer'], ['Luqman', 'Name of a wise man in the Quran'],
      ['Nasir', 'Helper, supporter'], ['Qasim', 'One who distributes'], ['Rashid', 'Rightly guided'],
      ['Saad', 'Good fortune'], ['Saif', 'Sword'], ['Sameer', 'Companion in evening talk'],
      ['Shoaib', 'Name of a prophet'], ['Umair', 'Long-lived'], ['Waleed', 'Newborn child'],
      ['Yasin', 'Opening letters of a Quranic chapter'], ['Zubair', 'Strong, wise']
    ],
    muslimGirl: [
      ['Fatima', 'Name of the daughter of Prophet Muhammad'], ['Aisha', 'Alive, living'],
      ['Maryam', 'Name of the mother of Prophet Isa'], ['Khadija', 'Name of the first wife of Prophet Muhammad'],
      ['Zainab', 'Fragrant flower'], ['Hira', 'Name of the cave of first revelation'],
      ['Amina', 'Trustworthy, faithful'], ['Hafsa', 'Young lioness'], ['Asma', 'Supreme, exalted'],
      ['Amna', 'Peaceful, safe'], ['Anaya', 'Care, protection'], ['Areeba', 'Wise, intelligent'],
      ['Dua', 'Prayer, supplication'], ['Iman', 'Faith'], ['Fiza', 'Breeze, atmosphere'],
      ['Hadia', 'Guide to righteousness'], ['Hana', 'Happiness, bliss'], ['Inaya', 'Care, concern'],
      ['Iqra', 'Read'], ['Jannat', 'Paradise'], ['Kainat', 'Universe'], ['Laiba', 'Angel of Paradise'],
      ['Mahnoor', 'Light of the moon'], ['Maira', 'Moon-like'], ['Mehwish', 'Moon-like, beautiful'],
      ['Minahil', 'Spring of fresh water'], ['Nimra', 'Pure, clean'], ['Noor', 'Light'],
      ['Rabia', 'Spring, garden'], ['Rania', 'Queen, gazing'], ['Rimsha', 'Bouquet of flowers'],
      ['Safa', 'Purity, clarity'], ['Sahar', 'Dawn'], ['Sana', 'Praise, brilliance'],
      ['Shiza', 'Gift, precious'], ['Sidra', 'Lote tree of Paradise'], ['Tahira', 'Pure, chaste'],
      ['Tayyaba', 'Pure, good'], ['Wardah', 'Rose'], ['Yusra', 'Ease, prosperity'],
      ['Zahra', 'Bright, radiant'], ['Zara', 'Blooming flower'], ['Zoya', 'Loving, caring'],
      ['Aleena', 'Soft, delicate'], ['Alisha', 'Protected by God'], ['Arooj', 'Ascension, rise'],
      ['Eshal', 'Flower of Paradise'], ['Haniya', 'Happy, delighted'], ['Hoor', 'Maiden of Paradise'],
      ['Javeria', 'Name of a wife of Prophet Muhammad'], ['Kashaf', 'Revelation, unveiling'],
      ['Kinza', 'Hidden treasure'], ['Maham', 'Full moon'], ['Malaika', 'Angels'],
      ['Minal', 'Flower of Paradise'], ['Momina', 'Believing woman'], ['Nashra', 'Helper, supporter'],
      ['Rida', 'Contentment'], ['Saba', 'Morning breeze'], ['Sadia', 'Fortunate, happy'],
      ['Saima', 'Fasting woman'], ['Shifa', 'Healing, cure'], ['Sundas', 'Fine silk of Paradise'],
      ['Tasneem', 'Spring in Paradise'], ['Tooba', 'Tree in Paradise'], ['Urooj', 'Ascension'],
      ['Uzma', 'Greatest'], ['Yasmeen', 'Jasmine flower'], ['Yumna', 'Blessed, right-hand side'],
      ['Zunaira', 'Name of a companion of the Prophet']
    ],
    englishBoy: [
      ['James', 'Supplanter'], ['Liam', 'Strong-willed warrior'], ['Noah', 'Rest, comfort'],
      ['Oliver', 'Olive tree'], ['Elijah', 'My God is the Lord'], ['Lucas', 'Light'],
      ['Mason', 'Stone worker'], ['Logan', 'Little hollow'], ['Ethan', 'Strong, firm'],
      ['Alexander', 'Defender of men'], ['Henry', 'Home ruler'], ['Owen', 'Young warrior'],
      ['Daniel', 'God is my judge'], ['Leo', 'Lion'], ['Jack', 'God is gracious'],
      ['Ryan', 'Little king'], ['Adam', 'Man, earth'], ['Luke', 'Light-giving'],
      ['Nathan', 'Gift of God'], ['Caleb', 'Faithful, whole-hearted'], ['Isaac', 'Laughter'],
      ['Aaron', 'Mountain of strength'], ['Charles', 'Free man'], ['Thomas', 'Twin'],
      ['George', 'Farmer'], ['Harry', 'Home ruler'], ['Samuel', 'God has heard'],
      ['David', 'Beloved'], ['Joseph', 'God will increase'], ['Benjamin', 'Son of the right hand'],
      ['Dylan', 'Son of the sea'], ['Gabriel', 'God is my strength'], ['Carter', 'Cart maker'],
      ['Anthony', 'Priceless'], ['Lincoln', 'Lake colony'], ['Joshua', 'God is salvation'],
      ['Andrew', 'Manly, brave'], ['Theodore', 'Gift of God'], ['Adrian', 'From Hadria'],
      ['Jonathan', 'Gift of God'], ['Nolan', 'Champion'], ['Christian', 'Follower of Christ'],
      ['Hunter', 'Hunter'], ['Levi', 'Joined, attached'], ['Josiah', 'God supports'],
      ['William', 'Resolute protector'], ['Michael', 'Who is like God'], ['Edward', 'Wealthy guardian'],
      ['Arthur', 'Bear, noble'], ['Oscar', 'Deer lover, champion']
    ],
    englishGirl: [
      ['Olivia', 'Olive tree'], ['Emma', 'Universal, whole'], ['Ava', 'Life, bird'],
      ['Sophia', 'Wisdom'], ['Isabella', 'Devoted to God'], ['Mia', 'Beloved, mine'],
      ['Evelyn', 'Wished-for child'], ['Harper', 'Harp player'], ['Luna', 'Moon'],
      ['Gianna', 'God is gracious'], ['Abigail', "Father's joy"], ['Ella', 'Light, fairy maiden'],
      ['Elizabeth', 'God is my oath'], ['Avery', 'Ruler of elves'], ['Scarlett', 'Red'],
      ['Emily', 'Striving, eager'], ['Aria', 'Melody, song'], ['Penelope', 'Weaver'],
      ['Layla', 'Night'], ['Nora', 'Honor, light'], ['Grace', 'Grace, kindness'],
      ['Chloe', 'Blooming'], ['Victoria', 'Victory'], ['Riley', 'Courageous'],
      ['Lily', 'Lily flower'], ['Aubrey', 'Noble ruler'], ['Zoey', 'Life'],
      ['Hannah', 'Grace'], ['Hazel', 'Hazel tree'], ['Violet', 'Purple flower'],
      ['Aurora', 'Dawn'], ['Natalie', 'Born at Christmas'], ['Savannah', 'Open plain'],
      ['Bella', 'Beautiful'], ['Claire', 'Clear, bright'], ['Skylar', 'Scholar'],
      ['Lucy', 'Light'], ['Paisley', 'Church'], ['Everly', 'Wild boar clearing'],
      ['Anna', 'Grace'], ['Caroline', 'Free woman'], ['Nova', 'New star'],
      ['Emilia', 'Striving'], ['Stella', 'Star'], ['Maya', 'Water, dream'],
      ['Valentina', 'Strong, healthy'], ['Isla', 'Island'], ['Eliana', 'God has answered'],
      ['Quinn', 'Wisdom, chief'], ['Ivy', 'Ivy plant'], ['Willow', 'Willow tree']
    ]
  };

  TOOLS3['baby-name-generator'] = function (H) {
    var culture = H.field('Name style', H.sel([
      ['muslim', 'Muslim names'], ['english', 'English names'], ['both', 'Muslim + English']
    ], 'muslim'));
    var gender = H.field('For', H.sel([
      ['boy', 'Baby boy'], ['girl', 'Baby girl'], ['both', 'Boy + girl']
    ], 'boy'));
    var letter = H.field('Starting letter (optional)', H.inp('text', '', 'e.g. A'));
    letter.maxLength = 1;
    var box = resultBox(H);

    function pool() {
      var lists = [];
      var cultures = culture.value === 'both' ? ['muslim', 'english'] : [culture.value];
      var genders = gender.value === 'both' ? ['Boy', 'Girl'] : [gender.value === 'boy' ? 'Boy' : 'Girl'];
      cultures.forEach(function (c) {
        genders.forEach(function (g) {
          (BABY[c + g] || []).forEach(function (pair) {
            lists.push({ name: pair[0], sub: pair[1] + ' · ' + (c === 'muslim' ? 'Muslim' : 'English') + ' ' + g.toLowerCase() });
          });
        });
      });
      var L = (letter.value || '').trim().toUpperCase();
      if (L) lists = lists.filter(function (it) { return it.name.charAt(0).toUpperCase() === L; });
      return lists;
    }

    function generate() {
      var items = shuffle(pool());
      box.show(items.slice(0, 20));
      if (!items.length) {
        H.out('No names in the list start with "' + (letter.value || '').toUpperCase() +
          '" for this filter. Clear the starting letter or choose another filter.');
      } else if (items.length <= 20) {
        H.out('Showing all ' + items.length + ' matching name(s) from the built-in list. ' +
          'Generate again to shuffle the order.');
      } else {
        H.out('Showing 20 random names from ' + items.length + ' matching names in the built-in list.');
      }
    }
    H.btn('Generate Baby Names', generate);
    H.btn('Shuffle / Generate More', generate, true);
    note(H, 'Names and meanings come from a built-in list in this tool (Muslim and English, boys ' +
      'and girls). Meanings are the commonly given ones and can vary by source, so please verify ' +
      'the meaning and spelling of your final choice before registering it.');
    generate();
  };

  /* ---------------- 9. Stylish Name Generator ---------------- */

  // Map A-Z / a-z / 0-9 onto a Unicode math-alphanumeric block, with the
  // well-known exceptions (letters that already existed elsewhere in Unicode).
  function unicodeMap(str, upper, lower, digit, exceptions) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str[i], code = str.charCodeAt(i);
      if (exceptions && exceptions[ch]) { out += exceptions[ch]; continue; }
      if (code >= 65 && code <= 90 && upper) out += String.fromCodePoint(upper + code - 65);
      else if (code >= 97 && code <= 122 && lower) out += String.fromCodePoint(lower + code - 97);
      else if (code >= 48 && code <= 57 && digit) out += String.fromCodePoint(digit + code - 48);
      else out += ch;
    }
    return out;
  }

  TOOLS3['stylish-name-generator'] = function (H) {
    var nameIn = H.field('Your name', H.inp('text', '', 'e.g. Ahmed Khan'));
    var box = resultBox(H);

    var SMALL_CAPS = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
      j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ꞯ', r: 'ʀ', s: 'ꜱ',
      t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
    var FLIP = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ',
      j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's',
      t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', ' ': ' ' };

    function circled(str) {
      var out = '';
      for (var i = 0; i < str.length; i++) {
        var ch = str[i], code = str.charCodeAt(i);
        if (code >= 65 && code <= 90) out += String.fromCodePoint(0x24B6 + code - 65);
        else if (code >= 97 && code <= 122) out += String.fromCodePoint(0x24D0 + code - 97);
        else if (ch === '0') out += '⓪';
        else if (code >= 49 && code <= 57) out += String.fromCodePoint(0x2460 + code - 49);
        else out += ch;
      }
      return out;
    }
    function combining(str, mark) {
      return str.split('').map(function (c) { return c === ' ' ? ' ' : c + mark; }).join('');
    }
    function mapChars(str, map) {
      return str.split('').map(function (c) {
        return map[c.toLowerCase()] || c;
      }).join('');
    }

    function styles(n) {
      var bold = unicodeMap(n, 0x1D400, 0x1D41A, 0x1D7CE);
      var script = unicodeMap(n, 0x1D49C, 0x1D4B6, 0,
        { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' });
      var fraktur = unicodeMap(n, 0x1D504, 0x1D51E, 0,
        { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' });
      return [
        { name: bold, sub: 'Bold' },
        { name: unicodeMap(n, 0x1D434, 0x1D44E, 0, { h: 'ℎ' }), sub: 'Italic' },
        { name: unicodeMap(n, 0x1D468, 0x1D482, 0), sub: 'Bold italic' },
        { name: script, sub: 'Script' },
        { name: unicodeMap(n, 0x1D4D0, 0x1D4EA, 0), sub: 'Bold script' },
        { name: fraktur, sub: 'Fraktur / Gothic' },
        { name: unicodeMap(n, 0x1D538, 0x1D552, 0x1D7D8,
            { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }), sub: 'Double-struck' },
        { name: unicodeMap(n, 0x1D670, 0x1D68A, 0x1D7F6), sub: 'Monospace' },
        { name: unicodeMap(n, 0x1D5A0, 0x1D5BA, 0x1D7E2), sub: 'Sans-serif' },
        { name: unicodeMap(n, 0x1D5D4, 0x1D5EE, 0x1D7EC), sub: 'Sans bold' },
        { name: unicodeMap(n, 0x1D608, 0x1D622, 0), sub: 'Sans italic' },
        { name: unicodeMap(n, 0x1D63C, 0x1D656, 0), sub: 'Sans bold italic' },
        { name: circled(n), sub: 'Circled' },
        { name: unicodeMap(n, 0xFF21, 0xFF41, 0xFF10).replace(/ /g, '　'), sub: 'Fullwidth' },
        { name: mapChars(n, SMALL_CAPS), sub: 'Small caps' },
        { name: mapChars(n, FLIP).split('').reverse().join(''), sub: 'Upside down' },
        { name: combining(n, '̶'), sub: 'Strikethrough' },
        { name: combining(n, '̲'), sub: 'Underlined' },
        { name: n.split('').join(' '), sub: 'Spaced letters' },
        { name: '꧁༺ ' + n + ' ༻꧂', sub: 'Decorated — royal' },
        { name: '★彡 ' + n + ' 彡★', sub: 'Decorated — stars' },
        { name: '『 ' + n + ' 』', sub: 'Decorated — brackets' },
        { name: '•°¯`•• ' + n + ' ••´¯°•', sub: 'Decorated — waves' },
        { name: '✿ ' + script + ' ✿', sub: 'Script with flowers' },
        { name: '♛ ' + fraktur + ' ♛', sub: 'Gothic with crowns' },
        { name: '⚡ ' + bold + ' ⚡', sub: 'Bold with lightning' }
      ];
    }

    function generate() {
      var n = (nameIn.value || '').trim();
      if (!n) { H.out('Please type your name first.'); box.show([]); return; }
      H.out('');
      box.show(styles(n));
    }
    nameIn.addEventListener('input', generate);
    H.btn('Generate Stylish Names', generate);
    note(H, 'These are real Unicode characters, so they copy and paste into most apps (games, ' +
      'Instagram, TikTok, WhatsApp). Some platforms limit which characters a username may ' +
      'contain — if a style is rejected there, try another one. Screen readers may read fancy ' +
      'letters poorly, so keep your plain name somewhere too.');
    nameIn.value = 'Your Name';
    generate();
    nameIn.value = '';
    nameIn.placeholder = 'e.g. Ahmed Khan — type to see styles live';
  };

  /* ---------------- 10. Signature Generator ---------------- */

  TOOLS3['signature-generator'] = function (H) {
    var mode = H.field('How do you want to make your signature?', H.sel([
      ['draw', 'Draw it (mouse or touch)'], ['type', 'Type it in a handwriting font']
    ], 'draw'));
    var textIn = H.field('Your name (for typed signature)', H.inp('text', '', 'e.g. Muhammad Shahid'));
    var fontSel = H.field('Handwriting font', H.sel([
      ['"Brush Script MT","Segoe Script",cursive', 'Brush script'],
      ['"Segoe Script","Brush Script MT",cursive', 'Segoe script'],
      ['"Snell Roundhand","Apple Chancery",cursive', 'Roundhand'],
      ['"Comic Sans MS","Segoe Print",cursive', 'Casual handwriting'],
      ['Georgia,"Times New Roman",serif', 'Elegant italic serif'],
      ['cursive', 'Device cursive font']
    ], '"Brush Script MT","Segoe Script",cursive'));
    var colorIn = H.field('Ink colour', H.inp('color', '#0b1f3a'));
    var sizeIn = H.field('Pen thickness / text size', H.inp('range', '4'));
    sizeIn.min = '1'; sizeIn.max = '14'; sizeIn.step = '1';

    var cv = document.createElement('canvas');
    cv.width = 1000; cv.height = 400;
    // Checkerboard is only the preview background — the PNG stays transparent.
    cv.style.cssText = 'display:block;width:100%;max-width:720px;height:auto;margin:18px auto;' +
      'border:1px solid #d7e0ee;border-radius:12px;touch-action:none;cursor:crosshair;' +
      'background:repeating-conic-gradient(#eef2f8 0% 25%,#ffffff 0% 50%) 0 0/24px 24px';
    H.app.appendChild(cv);
    var ctx = cv.getContext('2d');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    var strokes = [];   // each: {color, width, points:[[x,y],...]}
    var drawing = null;

    function redraw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (mode.value === 'type') {
        var t = (textIn.value || '').trim();
        if (!t) return;
        var size = 40 + (+sizeIn.value) * 14;   // slider 1–14 → 54–236px
        ctx.save();
        ctx.translate(cv.width / 2, cv.height / 2);
        ctx.transform(1, 0, -0.12, 1, 0, 0);    // slight handwriting slant
        ctx.font = 'italic ' + size + 'px ' + fontSel.value;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = colorIn.value;
        // Shrink to fit if the name is long.
        var w = ctx.measureText(t).width;
        if (w > cv.width - 80) {
          size = Math.floor(size * (cv.width - 80) / w);
          ctx.font = 'italic ' + size + 'px ' + fontSel.value;
        }
        ctx.fillText(t, 0, 0);
        // Flourish underline.
        ctx.strokeStyle = colorIn.value;
        ctx.lineWidth = Math.max(2, size / 28);
        ctx.beginPath();
        var uw = Math.min(ctx.measureText(t).width * 0.62, cv.width - 160);
        ctx.moveTo(-uw / 2, size * 0.48);
        ctx.quadraticCurveTo(0, size * 0.72, uw / 2, size * 0.42);
        ctx.stroke();
        ctx.restore();
        return;
      }
      strokes.forEach(function (s) {
        if (s.points.length < 2) {
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.points[0][0], s.points[0][1], s.width / 2, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.strokeStyle = s.color; ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.points[0][0], s.points[0][1]);
        for (var i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i][0], s.points[i][1]);
        ctx.stroke();
      });
    }

    function pos(e) {
      var r = cv.getBoundingClientRect();
      return [(e.clientX - r.left) * cv.width / r.width,
              (e.clientY - r.top) * cv.height / r.height];
    }
    cv.addEventListener('pointerdown', function (e) {
      if (mode.value !== 'draw') return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* older browser */ }
      drawing = { color: colorIn.value, width: +sizeIn.value, points: [pos(e)] };
      strokes.push(drawing);
      redraw();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing || mode.value !== 'draw') return;
      e.preventDefault();
      drawing.points.push(pos(e));
      redraw();
    });
    function endStroke() { drawing = null; }
    cv.addEventListener('pointerup', endStroke);
    cv.addEventListener('pointercancel', endStroke);

    mode.addEventListener('change', redraw);
    textIn.addEventListener('input', function () { if (mode.value === 'type') redraw(); });
    fontSel.addEventListener('change', redraw);
    colorIn.addEventListener('input', redraw);
    sizeIn.addEventListener('input', redraw);

    H.btn('Download PNG (transparent)', function () {
      if (mode.value === 'draw' && !strokes.length) {
        H.out('Draw your signature in the box first, then download.');
        return;
      }
      if (mode.value === 'type' && !(textIn.value || '').trim()) {
        H.out('Type your name first, then download.');
        return;
      }
      redraw();
      H.canvasDL(cv, 'signature.png');
      H.out('Downloading signature.png with a transparent background — you can place it over ' +
        'documents and images.');
    });
    H.btn('Undo Last Stroke', function () {
      if (mode.value !== 'draw') { H.out('Undo works in Draw mode.'); return; }
      strokes.pop(); redraw();
    }, true);
    H.btn('Clear', function () {
      strokes = []; redraw();
      H.out(mode.value === 'draw' ? 'Cleared. Draw your signature in the box.' :
        'Cleared the drawing. Your typed name is still in the box above.');
    }, true);

    note(H, 'Draw with your mouse, finger or stylus, or switch to Type mode and pick a ' +
      'handwriting font. The checkerboard is only a preview — the downloaded PNG has a ' +
      'transparent background. Typed fonts depend on the fonts installed on your device, so ' +
      'the same style can look slightly different on another phone or computer. Nothing is uploaded.');
    redraw();
  };

})();
