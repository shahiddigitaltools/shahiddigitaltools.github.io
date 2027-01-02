/* Shahid Digital Tools — 30 Professional ideas:
   1 Search synonyms 2 Roman Urdu search 3 Filter 4 Sort 5 Grid/List
   6 Compact cards 7 Load More 8 Sample file 9 Drag & Drop anywhere
   10 Paste clipboard 11 Before/After 12 Undo 13 Presets 14 Settings save
   15 Share settings link 16 PWA Share Target (manifest+share-target.html)
   17 App shortcuts (manifest) 18 Update notification 19 Offline fallback
   20 Accessibility 21 Reduced motion 22 Help Center 23 Trust Center
   24 Roadmap 25 Seasonal 26 Pakistan section 27 Embed 28 Broken-link check
   29 AdSense-ready layout 30 Performance budget */
(function(){
if(window.__sdtPro30)return;window.__sdtPro30=1;
var page=(location.pathname.split('/').pop()||'index.html');
var isHome=(page===''||page==='index.html');
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function copy(t,btn){function done(){if(btn){var o=btn.textContent;btn.textContent='Copied ✓';setTimeout(function(){btn.textContent=o},1600)}}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){fallback()})}else fallback();
 function fallback(){var ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}}

/* ---------- CSS: view modes, accessibility, reduced motion, ads, embed ---------- */
var css=document.createElement('style');css.textContent=[
'.pro30-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0;padding:12px;background:#fff;border:1px solid #dbe3ef;border-radius:16px}',
'.pro30-bar label{font-weight:800;color:#0b1f3a;font-size:14px}',
'.pro30-bar select,.pro30-btn{padding:9px 13px;border:2px solid #cbd5e1;border-radius:999px;background:#fff;font-weight:700;cursor:pointer;font-size:14px;color:#0b1f3a}',
'.pro30-btn:hover,.pro30-btn.on{border-color:#ff7a00;background:#fff4e8}',
'.pro30-btn:focus-visible,.pro30-bar select:focus-visible,a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #ff7a00;outline-offset:2px}',
'.pro30-strip{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0;padding:11px 13px;background:#0b1f3a;border-radius:16px;color:#fff}',
'.pro30-strip b{color:#ffb066}.pro30-strip a{color:#fff;background:rgba(255,255,255,.13);padding:6px 11px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px}',
'.pro30-strip a:hover{background:#ff7a00}',
'.pro30-syn{display:none!important}.pro30-cap-hidden{display:none!important}',
'body.pro30-list .grid{grid-template-columns:1fr!important}',
'body.pro30-list .grid .card{display:flex;align-items:center;gap:14px;text-align:left}',
'body.pro30-list .grid .card .icon{flex:0 0 54px}body.pro30-list .grid .card p{flex:1}',
'body.pro30-compact .grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:9px!important}',
'body.pro30-compact .grid .card{padding:11px!important}body.pro30-compact .grid .card p{display:none}',
'body.pro30-compact .grid .card .icon img{width:44px!important;height:44px!important}',
'.pro30-loadmore{display:block;margin:18px auto;padding:13px 30px;border:0;border-radius:999px;background:#ff7a00;color:#fff;font-weight:900;font-size:16px;cursor:pointer}',
'.pro30-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}',
'.pro30-note{background:#fff4e8;border:1px solid #ffd3a8;border-radius:12px;padding:10px 13px;margin:10px 0;font-weight:600}',
'#pro30Drop{position:fixed;inset:14px;z-index:9998;background:rgba(11,31,58,.92);color:#fff;border:3px dashed #ff7a00;border-radius:22px;display:none;align-items:center;justify-content:center;font-size:24px;font-weight:900;text-align:center;padding:20px;pointer-events:none}',
'#pro30Update{position:fixed;left:14px;right:14px;bottom:76px;z-index:9999;background:#0b1f3a;color:#fff;border-radius:16px;padding:14px;display:none;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 10px 30px rgba(0,0,0,.3)}',
'#pro30Update button{background:#ff7a00;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:900;cursor:pointer}',
'.pro30-skip{position:absolute;left:-9999px;top:0;background:#ff7a00;color:#fff;padding:10px 16px;z-index:10000;font-weight:900}',
'.pro30-skip:focus{left:10px;top:10px}',
'.ad-slot{display:none;min-height:100px;margin:16px auto;max-width:970px;border:1px dashed #cbd5e1;border-radius:14px;align-items:center;justify-content:center;color:#64748b;font-size:13px;background:#f8fafc}',
'body.pro30-ads .ad-slot{display:flex}',
'@media(min-width:760px){.ad-slot{min-height:120px}}',
'body.pro30-embed header,body.pro30-embed footer,body.pro30-embed nav,body.pro30-embed .bottomnav,body.pro30-embed #sdt24Bottom{display:none!important}',
'.pro30-ba{margin:16px 0;background:#fff;border:1px solid #dbe3ef;border-radius:16px;padding:14px}',
'.pro30-ba-stage{position:relative;max-width:640px;margin:auto;overflow:hidden;border-radius:12px;background:#e2e8f0;min-height:180px}',
'.pro30-ba-stage img{width:100%;display:block}.pro30-ba-after{position:absolute;inset:0;clip-path:inset(0 0 0 50%)}',
'.pro30-ba input[type=range]{width:100%;margin-top:10px}',
'body.pro30-reduced *,body.pro30-reduced *::before,body.pro30-reduced *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}',
'@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
].join('\n');document.head.appendChild(css);
if(/[?&]embed=1/.test(location.search))document.body.classList.add('pro30-embed');
if(/[?&]ads=preview/.test(location.search)||load('sdt_ads_enabled',0))document.body.classList.add('pro30-ads');
var reduced=load('sdt30_reduced_motion',null);
if(reduced===null)reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(reduced)document.body.classList.add('pro30-reduced');

/* ---------- 20 Accessibility + 30 Performance ---------- */
function accessibility(){
 var main=document.querySelector('main')||document.querySelector('h1');
 if(main&&!main.id)main.id='mainContent';
 if(main){var sk=document.createElement('a');sk.className='pro30-skip';sk.href='#'+main.id;sk.textContent='Skip to main content';document.body.insertBefore(sk,document.body.firstChild);}
 document.querySelectorAll('button').forEach(function(b){
  if(!b.getAttribute('aria-label')&&!b.textContent.trim())b.setAttribute('aria-label',b.title||'Button');
 });
 document.querySelectorAll('img').forEach(function(im,i){
  im.decoding='async';if(i>3&&!im.loading)im.loading='lazy';
 });
 if(!document.documentElement.lang)document.documentElement.lang='en';
}
function performanceBudget(){
 try{
  var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var ms=nav?Math.round(nav.domContentLoadedEventEnd):0;
  save('sdt30_perf_last',{page:page,domMs:ms,at:Date.now(),budgetMs:3000,ok:!ms||ms<=3000});
 }catch(e){}
}
/* ---------- 18 Update notification ---------- */
function updateCheck(){
 if(!('serviceWorker' in navigator))return;
 navigator.serviceWorker.getRegistration().then(function(reg){
  if(!reg)return;
  function show(){var d=document.getElementById('pro30Update');if(d)d.style.display='flex';}
  reg.addEventListener('updatefound',function(){
   var w=reg.installing;if(!w)return;
   w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)show();});
  });
  reg.update().catch(function(){});
 }).catch(function(){});
 var box=document.createElement('div');box.id='pro30Update';box.setAttribute('role','status');
 box.innerHTML='<span>🔄 <b>Update Available</b> — naya version tayyar hai.</span><button type="button">Refresh</button>';
 box.querySelector('button').onclick=function(){location.reload()};
 document.body.appendChild(box);
}
/* ---------- 29 AdSense-ready reserved slot (hidden until ads on) ---------- */
function adSlot(anchor){
 var d=document.createElement('div');d.className='ad-slot';d.setAttribute('aria-hidden','true');
 d.textContent='Advertisement'; /* jagah pehle se reserved: ads lagne par page hilay ga nahi */
 if(anchor)anchor.insertAdjacentElement('afterend',d);return d;
}
function motionBtn(){
 var b=document.createElement('button');b.type='button';b.className='pro30-btn';
 function label(){b.textContent=document.body.classList.contains('pro30-reduced')?'▶ Motion: Off':'⏸ Motion: On';
  b.setAttribute('aria-pressed',document.body.classList.contains('pro30-reduced')?'true':'false');}
 b.onclick=function(){var on=document.body.classList.toggle('pro30-reduced');save('sdt30_reduced_motion',on?1:0);label();};
 label();return b;
}

/* ================= LISTING (homepage + category/pack pages) ================= */
var NEW50=('flashcard-maker quiz-maker math-practice-generator spelling-practice-test study-planner revision-schedule-generator mind-map-maker periodic-table alphabet-tracing-worksheet urdu-alphabet-learning grade-calculator final-grade-calculator homework-tracker citation-generator assignment-cover-page-maker essay-outline-maker lab-report-maker cornell-notes-maker reading-log-tracker dictionary-synonym-finder lesson-plan-generator seating-plan-maker rubric-maker worksheet-generator exam-paper-maker gradebook-maker report-card-comments-generator online-whiteboard syllabus-planner classroom-points-chart sleep-calculator protein-calculator macro-calculator running-pace-calculator heart-rate-zone-calculator savings-goal-calculator cash-counter markup-calculator car-mileage-calculator budget-planner yaml-formatter json-to-xml-converter color-contrast-checker css-flexbox-generator css-grid-generator noc-letter-generator meeting-cost-calculator word-search-generator crossword-generator hangman-game').split(' ');
var POPULAR=('merge-pdf image-compressor qr-code-generator word-counter password-generator resume-builder age-calculator bmi-calculator pdf-to-text hashtag-generator caption-generator thumbnail-maker background-remover video-splitter-reels grammar-checker percentage-calculator emi-loan-calculator invoice-generator urdu-keyboard zakat-calculator electricity-bill-calculator').split(' ');
/* 1+2: synonyms + Roman Urdu phrases, card ke hidden text mein taake search match kare */
var PHRASES=[
 [/image-compressor/,'tasveer choti karo photo size kam karo image choti karo tasveer compress karo photo compress karo tasveer ka size kam'],
 [/merge-pdf/,'pdf jorna pdf jodna pdf merge karo do pdf ek karo pdf milana'],
 [/split-pdf|pdf-splitter/,'pdf alag karo pdf katna pdf split karo'],
 [/pdf-to-text|pdf-to-word/,'pdf ko word mein badlo pdf se text nikalo pdf likhai'],
 [/word-counter/,'alfaz ginna words ginna lafz count karo'],
 [/age-calculator/,'umar nikalna age hisab umar kitni hai'],
 [/bmi/,'wazan hisab motapa bmi check'],
 [/password/,'password banana mazboot password'],
 [/resume/,'cv banana resume banana nokri cv'],
 [/invoice/,'bill banana invoice banana raseed'],
 [/background-remover/,'photo ka background hatana peeche hatana tasveer background khatam'],
 [/qr-code/,'qr banana qr code banana'],
 [/urdu-keyboard/,'urdu likhna urdu typing urdu keyboard'],
 [/electricity-bill/,'bijli bill hisab bijli ka bill'],
 [/zakat/,'zakat hisab zakat nikalna'],
 [/prayer/,'namaz time namaz ke auqat'],
 [/thumbnail/,'thumbnail banana youtube tasveer'],
 [/video-splitter|reel/,'video katna reel banana video ke hisse'],
 [/salary|income-tax/,'tankhwah hisab salary tax'],
 [/emi|loan/,'qarz hisab loan qist'],
 [/percentage/,'fisad hisab percent nikalna'],
 [/hashtag/,'hashtag banana'],
 [/caption/,'caption likhna'],
 [/grammar/,'grammar theek karo angrezi theek'],
 [/cash-counter/,'note ginna paisay ginna cash hisab'],
 [/amount-in-words/,'rakam alfaz mein paisay alfaz'],
 [/passport-photo/,'passport photo cnic photo tasveer size'],
 [/dictionary/,'lafz ka matlab meaning dhundna'],
 [/grade-calculator/,'marks hisab number hisab grade nikalna'],
 [/homework/,'homework yaad dilana'],
 [/lesson-plan/,'sabak plan lesson banana']
];
var SYN=[
 [/image|photo|picture/,'tasveer photo pic'],
 [/compress|resize|smaller/,'choti kam size'],
 [/convert|converter/,'badlo tabdeel change'],
 [/calculator/,'hisab calculate'],
 [/generator|maker|creator/,'banana banao create'],
 [/counter/,'ginna count'],
 [/remover|remove/,'hatana khatam'],
 [/splitter|split/,'katna alag hisse'],
 [/merge/,'jorna milana'],
 [/text/,'likhai text'],
 [/video/,'video film clip'],
 [/audio|voice/,'awaz sound'],
 [/download/,'download utarna'],
 [/urdu/,'urdu'],
 [/english/,'angrezi english'],
 [/student|study|homework|exam/,'talib ilm parhai imtihan'],
 [/teacher|lesson|classroom/,'ustad teacher class'],
 [/money|cash|salary|budget|loan|invoice|bill/,'paisay rakam hisab'],
 [/health|bmi|calorie|protein|sleep/,'sehat health']
];
function listing(){
 if(!isHome&&!/^category-/.test(page)&&!/-pack\.html$/.test(page))return false;
 var grid=document.querySelector('.grid');if(!grid)return false;
 var cards=[].slice.call(grid.querySelectorAll('.card'));
 if(cards.length<6)return false;
 cards.forEach(function(c,i){
  c.dataset.pro30i=i;
  var a=c.querySelector('a[href]');var href=a?a.getAttribute('href'):'';
  var slug=href.replace('.html','');c.dataset.pro30slug=slug;
  var title=(c.querySelector('h3')||{}).textContent||'';
  c.dataset.pro30title=title.trim();
  var extra=[];
  PHRASES.forEach(function(p){if(p[0].test(slug))extra.push(p[1])});
  var low=(slug+' '+title).toLowerCase();
  SYN.forEach(function(p){if(p[0].test(low))extra.push(p[1])});
  if(extra.length){var s=document.createElement('span');s.className='pro30-syn';s.setAttribute('aria-hidden','true');
   s.textContent=' '+extra.join(' ');c.appendChild(s);}
 });
 /* 25 Seasonal + 26 Pakistan strips (homepage) */
 if(isHome){
  var strip=document.createElement('div');strip.className='pro30-strip';
  strip.innerHTML='<b>🌙 Seasonal:</b>'
   +'<a href="prayer-times.html">Ramadan / Namaz</a><a href="zakat-calculator.html">Zakat</a>'
   +'<a href="study-planner.html">Exam Season</a><a href="quiz-maker.html">Quiz</a>'
   +'<a href="flashcard-maker.html">School</a><a href="worksheet-generator.html">Worksheet</a>'
   +'<a href="seasonal-tools.html">Sab Seasonal →</a>';
  var strip2=document.createElement('div');strip2.className='pro30-strip';
  strip2.innerHTML='<b>🇵🇰 Pakistan Tools:</b>'
   +'<a href="electricity-bill-calculator.html">Bijli Bill</a>'
   +'<a href="income-tax-calculator-pakistan.html">Income Tax PK</a>'
   +'<a href="amount-in-words-pakistan.html">Rakam Alfaz Mein</a>'
   +'<a href="cash-counter.html">Note Ginna</a>'
   +'<a href="passport-photo-maker.html">CNIC / Passport Photo</a>'
   +'<a href="urdu-keyboard.html">Urdu Keyboard</a>'
   +'<a href="pakistan-tools.html">Sab Pakistan →</a>';
  grid.parentNode.insertBefore(strip2,grid);grid.parentNode.insertBefore(strip,strip2);
 }
 /* 3 Filter + 4 Sort + 5 Grid/List + 6 Compact + 21 Motion */
 var bar=document.createElement('div');bar.className='pro30-bar';bar.setAttribute('aria-label','Tools filter and view options');
 bar.innerHTML='<label>Filter <select id="pro30Filter" aria-label="Filter tools">'
  +'<option value="all">Sab Tools</option><option value="online">🌐 Online (internet chahiye)</option>'
  +'<option value="offline">📴 Offline chalte hain</option><option value="new">🆕 New Tools</option>'
  +'<option value="popular">⭐ Popular Tools</option><option value="file">📁 File Tools</option></select></label>'
  +'<label>Sort <select id="pro30Sort" aria-label="Sort tools">'
  +'<option value="default">Default</option><option value="az">A–Z</option>'
  +'<option value="newest">Newest pehle</option><option value="used">Most Used (is device)</option></select></label>'
  +'<button type="button" class="pro30-btn on" data-view="grid" aria-pressed="true">▦ Grid</button>'
  +'<button type="button" class="pro30-btn" data-view="list" aria-pressed="false">☰ List</button>'
  +'<button type="button" class="pro30-btn" data-view="compact" aria-pressed="false">▤ Compact</button>';
 bar.appendChild(motionBtn());
 grid.parentNode.insertBefore(bar,grid);
 adSlot(bar);
 var loadBtn=document.createElement('button');loadBtn.type='button';loadBtn.className='pro30-loadmore';
 grid.insertAdjacentElement('afterend',loadBtn);
 var CAP=72,capOn=isHome,shownCap=CAP;
 var onlineRe=/dictionary|seo-checker|translator|currency|weather|website|dns|ssl|ip-address|youtube|instagram|tiktok|facebook|prayer-times|exchange/;
 var fileRe=/pdf|image|photo|video|audio|compress|convert|merge|split|background|thumbnail|excel|zip|watermark|crop|resize|passport|signature|qr|barcode/;
 function matches(c,f){
  var slug=c.dataset.pro30slug||'';
  if(f==='all')return true;
  if(f==='new')return NEW50.indexOf(slug)>-1||/NEW/.test(c.textContent);
  if(f==='popular')return POPULAR.indexOf(slug)>-1;
  if(f==='file')return fileRe.test(slug);
  if(f==='online')return onlineRe.test(slug);
  if(f==='offline')return !onlineRe.test(slug);
  return true;
 }
 function apply(){
  var f=document.getElementById('pro30Filter').value;
  var q=((document.getElementById('toolSearch')||{}).value||'').toLowerCase();
  var catBtn=document.querySelector('.cats button.active');
  var cat=catBtn?catBtn.dataset.cat:'all';
  var searching=!!q||cat!=='all'||f!=='all';
  var ordered=[].slice.call(grid.querySelectorAll('.card'));
  var visible=0,totalMatch=0;
  ordered.forEach(function(c){
   var show=(cat==='all'||c.dataset.cat===cat)&&c.textContent.toLowerCase().indexOf(q)>-1&&matches(c,f);
   c.style.display=show?'':'none';c.classList.remove('pro30-cap-hidden');
   if(show){totalMatch++;
    if(capOn&&!searching&&visible>=shownCap)c.classList.add('pro30-cap-hidden');
    else visible++;}
  });
  var tc=document.getElementById('toolCount');
  if(tc)tc.textContent='Showing '+visible+' of '+totalMatch+' tool'+(totalMatch===1?'':'s');
  if(capOn&&!searching&&totalMatch>shownCap){
   loadBtn.style.display='block';
   loadBtn.textContent='Load More Tools ('+(totalMatch-shownCap)+' aur) ↓';
  }else loadBtn.style.display='none';
 }
 loadBtn.onclick=function(){shownCap+=CAP;apply();};
 document.getElementById('pro30Filter').addEventListener('change',apply);
 document.getElementById('pro30Sort').addEventListener('change',function(){
  var v=this.value;var arr=[].slice.call(grid.querySelectorAll('.card'));
  var used={};try{used=(JSON.parse(localStorage.getItem('sdt_analytics_v1')||'{}').tools)||{}}catch(e){}
  arr.sort(function(a,b){
   if(v==='az')return a.dataset.pro30title.localeCompare(b.dataset.pro30title);
   if(v==='newest')return (NEW50.indexOf(b.dataset.pro30slug)>-1)-(NEW50.indexOf(a.dataset.pro30slug)>-1)
     ||(+b.dataset.pro30i)-(+a.dataset.pro30i);
   if(v==='used')return (used[b.dataset.pro30title]||0)-(used[a.dataset.pro30title]||0);
   return (+a.dataset.pro30i)-(+b.dataset.pro30i);
  });
  arr.forEach(function(c){grid.appendChild(c)});apply();
 });
 bar.querySelectorAll('[data-view]').forEach(function(b){
  b.onclick=function(){
   bar.querySelectorAll('[data-view]').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});
   b.classList.add('on');b.setAttribute('aria-pressed','true');
   document.body.classList.remove('pro30-list','pro30-compact');
   if(b.dataset.view==='list')document.body.classList.add('pro30-list');
   if(b.dataset.view==='compact')document.body.classList.add('pro30-compact');
   save('sdt30_view',b.dataset.view);
  };
 });
 var savedView=load('sdt30_view','grid');
 var vb=bar.querySelector('[data-view="'+savedView+'"]');if(vb&&savedView!=='grid')vb.click();
 var search=document.getElementById('toolSearch');
 if(search)search.addEventListener('input',function(){setTimeout(apply,0)});
 document.querySelectorAll('.cats button').forEach(function(b){
  b.addEventListener('click',function(){setTimeout(apply,0)});
 });
 apply();
 return true;
}

/* ================= TOOL PAGE ================= */
function fields(){
 return [].slice.call(document.querySelectorAll('input,textarea,select')).filter(function(el){
  var t=(el.type||'').toLowerCase();
  return (el.id||el.name)&&['file','password','hidden','submit','button','search'].indexOf(t)<0;
 });
}
function snapshot(){var o={};fields().forEach(function(el){
 var id=el.id||el.name;
 o[id]=(el.type==='checkbox'||el.type==='radio')?el.checked:el.value;});return o;}
function applySnap(o){if(!o)return;fields().forEach(function(el){
 var id=el.id||el.name;if(!(id in o))return;
 if(el.type==='checkbox'||el.type==='radio')el.checked=!!o[id];else el.value=o[id];
 el.dispatchEvent(new Event('input',{bubbles:true}));
 el.dispatchEvent(new Event('change',{bubbles:true}));});}
function note(msg,anchor){var n=document.createElement('p');n.className='pro30-note';n.textContent=msg;
 if(anchor)anchor.insertAdjacentElement('afterend',n);return n;}

function toolPage(){
 var h1=document.querySelector('h1');if(!h1)return;
 var bar=document.createElement('div');bar.className='pro30-actions';
 bar.setAttribute('aria-label','Tool quick actions');
 function btn(label,title){var b=document.createElement('button');b.type='button';b.className='pro30-btn';
  b.textContent=label;if(title)b.title=title;bar.appendChild(b);return b;}
 var sampleBtn=btn('🧪 Try Sample','Sample file/text se tool test karein');
 var pasteBtn=btn('📋 Paste','Copy ki hui tasveer/text yahan lagayein');
 var undoBtn=btn('↩ Undo','Pichli setting wapas');
 var shareBtn=btn('🔗 Share Settings Link','Settings ke sath link copy karein');
 var embedBtn=btn('</> Embed Code','Apni website par tool lagayein');
 bar.appendChild(motionBtn());
 h1.insertAdjacentElement('afterend',bar);
 adSlot(bar);

 /* 14 Settings save + 15 Share link se settings lena */
 var key='sdt30_settings_'+page;
 var shared=null;
 var m=location.hash.match(/sdt30=([A-Za-z0-9\-_]+)/);
 if(m){try{shared=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){}}
 if(shared){applySnap(shared);note('🔗 Shared settings lag gayi hain.',bar);}
 else{var saved=load(key,null);if(saved)applySnap(saved);}
 var saveTimer;
 function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(function(){save(key,snapshot())},400);}
 /* 12 Undo stack */
 var stack=[JSON.stringify(snapshot())];
 fields().forEach(function(el){
  el.addEventListener('input',queueSave);el.addEventListener('change',function(){
   queueSave();var s=JSON.stringify(snapshot());
   if(stack[stack.length-1]!==s){stack.push(s);if(stack.length>25)stack.shift();}
  });
 });
 undoBtn.onclick=function(){
  if(stack.length<2){note('Undo ke liye pichli setting nahi hai.',bar);return;}
  stack.pop();applySnap(JSON.parse(stack[stack.length-1]));queueSave();
 };
 shareBtn.onclick=function(){
  var enc=btoa(unescape(encodeURIComponent(JSON.stringify(snapshot()))))
   .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  copy(location.origin+location.pathname+'#sdt30='+enc,shareBtn);
 };
 /* 27 Embed */
 embedBtn.onclick=function(){
  var src=location.origin+location.pathname+'?embed=1';
  copy('<iframe src="'+src+'" width="100%" height="720" style="border:0;border-radius:16px" loading="lazy" title="'+esc(document.title)+'"></iframe>',embedBtn);
 };

 /* file input madad: 8 Sample, 9 Drag&Drop, 10 Paste, 11 Before/After */
 var fileInput=document.querySelector('input[type=file]');
 function assignFiles(files){
  if(!files||!files.length)return false;
  if(fileInput){try{var dt=new DataTransfer();
   [].forEach.call(files,function(f){dt.items.add(f)});
   fileInput.files=dt.files;
   fileInput.dispatchEvent(new Event('change',{bubbles:true}));
   fileInput.dispatchEvent(new Event('input',{bubbles:true}));
   return !!(fileInput.files&&fileInput.files.length);}catch(e){return false}}
  var ta=document.querySelector('textarea');
  if(ta&&files[0]&&/text|json|csv/.test(files[0].type||'')){
   files[0].text().then(function(t){ta.value=t;ta.dispatchEvent(new Event('input',{bubbles:true}))});
   return true;}
  return false;
 }
 sampleBtn.onclick=function(){
  var ta=document.querySelector('textarea');
  if(fileInput){
   var accept=(fileInput.accept||'').toLowerCase();
   if(/image|\.png|\.jpg|\.jpeg|\.webp/.test(accept)||(!accept&&/image|photo|thumbnail|background/.test(page))){
    var cv=document.createElement('canvas');cv.width=800;cv.height=500;var x=cv.getContext('2d');
    var g=x.createLinearGradient(0,0,800,500);g.addColorStop(0,'#0b1f3a');g.addColorStop(1,'#ff7a00');
    x.fillStyle=g;x.fillRect(0,0,800,500);x.fillStyle='#fff';x.font='bold 54px Arial';
    x.textAlign='center';x.fillText('Sample Photo',400,240);
    x.font='28px Arial';x.fillText('Shahid Digital Tools',400,300);
    cv.toBlob(function(b){var okS=assignFiles([new File([b],'sample-photo.png',{type:'image/png'})]);
     note(okS?'🧪 Sample photo lag gayi — ab tool ka button dabayein.':'Sample lag nahi saka — apni photo chunein.',bar);},'image/png');
    return;
   }
   if(/pdf/.test(accept)||/pdf/.test(page)){
    var pdf='%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n'
     +'2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n'
     +'3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n'
     +'4 0 obj<</Length 58>>stream\nBT /F1 24 Tf 72 720 Td (Sample PDF - Shahid Digital Tools) Tj ET\nendstream endobj\n'
     +'5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
    var okP=assignFiles([new File([pdf],'sample.pdf',{type:'application/pdf'})]);
    note(okP?'🧪 Sample PDF lag gayi — ab tool ka button dabayein.':'Sample lag nahi saka — apni PDF chunein.',bar);return;
   }
   var isCsv=/csv|excel|sheet/.test(accept+page);
   var txt=isCsv?'Name,Qty,Price\nApple,10,50\nBanana,20,30\nMango,5,120\n'
     :'Sample text from Shahid Digital Tools.\nYeh sample hai, apna text yahan likh sakte hain.\n';
   var okF=assignFiles([new File([txt],isCsv?'sample.csv':'sample.txt',{type:isCsv?'text/csv':'text/plain'})]);
   note(okF?'🧪 Sample file lag gayi — ab tool ka button dabayein.':'Sample lag nahi saka — apni file chunein.',bar);return;
  }
  if(ta){ta.value='Shahid Digital Tools free online tools hain. Yeh sample text hai — apna text yahan likh kar tool test karein. Words ginna, grammar check aur bohat kuch free hai.';
   ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus();
   note('🧪 Sample text lag gaya.',bar);return;}
  var first=fields().filter(function(el){return /text|number|email|url|tel/.test(el.type||'')})[0];
  if(first){first.value=(first.type==='number')?'100':(first.type==='email'?'test@example.com':'Sample');
   first.dispatchEvent(new Event('input',{bubbles:true}));note('🧪 Sample value lag gayi.',bar);}
  else note('Is tool ke liye sample nahi hai — apni value likhein.',bar);
 };
 /* 9 Drag & Drop anywhere */
 var drop=document.createElement('div');drop.id='pro30Drop';
 drop.textContent='📁 File yahan chor dein — tool mein lag jayegi';
 document.body.appendChild(drop);var dragN=0;
 window.addEventListener('dragenter',function(e){e.preventDefault();dragN++;drop.style.display='flex'});
 window.addEventListener('dragover',function(e){e.preventDefault()});
 window.addEventListener('dragleave',function(){dragN--;if(dragN<=0)drop.style.display='none'});
 window.addEventListener('drop',function(e){e.preventDefault();dragN=0;drop.style.display='none';
  if(e.dataTransfer&&e.dataTransfer.files.length){
   if(!assignFiles(e.dataTransfer.files))note('File lag nahi saki — upload button se chunein.',bar);
   else note('📁 File lag gayi.',bar);}});
 /* 10 Paste */
 window.addEventListener('paste',function(e){
  var files=e.clipboardData&&e.clipboardData.files;
  if(files&&files.length){e.preventDefault();assignFiles(files);note('📋 Paste ki hui file lag gayi.',bar);}
 });
 pasteBtn.onclick=function(){
  if(navigator.clipboard&&navigator.clipboard.read){
   navigator.clipboard.read().then(function(items){
    var done=false;
    items.forEach(function(it){it.types.forEach(function(t){
     if(t.indexOf('image/')===0){it.getType(t).then(function(b){
      assignFiles([new File([b],'pasted-image.png',{type:t})]);done=true;
      note('📋 Tasveer paste ho gayi.',bar);});}
     if(t==='text/plain'&&!done){it.getType(t).then(function(b){b.text().then(function(txt){
      var ta=document.querySelector('textarea');
      if(ta){ta.value=txt;ta.dispatchEvent(new Event('input',{bubbles:true}));note('📋 Text paste ho gaya.',bar);}
     })});}
    })});
    setTimeout(function(){if(!done&&!document.querySelector('textarea'))
     note('Clipboard khali hai ya permission nahi mili — Ctrl+V try karein.',bar);},600);
   },function(){note('Paste permission nahi mili — keyboard se Ctrl+V dabayein.',bar);});
  }else note('Is browser mein Paste button nahi chalta — Ctrl+V dabayein.',bar);
 };
 /* 13 Presets */
 var wEl=fields().filter(function(el){return /width|imgw|resizew|(^|[^a-z])w($|[^a-z])/i.test((el.id||'')+' '+(el.name||''))})[0];
 var hEl=fields().filter(function(el){return /height|imgh|resizeh|(^|[^a-z])h($|[^a-z])/i.test((el.id||'')+' '+(el.name||''))})[0];
 var qEl=fields().filter(function(el){return /quality|imgq/i.test((el.id||'')+' '+(el.name||''))})[0];
 if(wEl||hEl){
  var presets=[['WhatsApp DP',1080,1080,85],['Instagram Post',1080,1080,88],
   ['Story / Reel',1080,1920,88],['YouTube Thumbnail',1280,720,90],
   ['Passport / CNIC',413,531,92],['A4 Print',2480,3508,92]];
  var prow=document.createElement('div');prow.className='pro30-actions';
  prow.innerHTML='<b style="align-self:center;color:#0b1f3a">Presets:</b>';
  presets.forEach(function(p){
   var b=document.createElement('button');b.type='button';b.className='pro30-btn';
   b.textContent=p[0]+' '+p[1]+'×'+p[2];
   b.onclick=function(){
    if(wEl){wEl.value=p[1];wEl.dispatchEvent(new Event('input',{bubbles:true}));wEl.dispatchEvent(new Event('change',{bubbles:true}));}
    if(hEl){hEl.value=p[2];hEl.dispatchEvent(new Event('input',{bubbles:true}));hEl.dispatchEvent(new Event('change',{bubbles:true}));}
    if(qEl){qEl.value=p[3];qEl.dispatchEvent(new Event('input',{bubbles:true}));}
    note('Preset lag gaya: '+p[0]+' ('+p[1]+'×'+p[2]+')',bar);
   };prow.appendChild(b);
  });
  bar.insertAdjacentElement('afterend',prow);
 }
 /* 11 Before/After preview (image tools) */
 var isImageTool=fileInput&&(/image/.test(fileInput.accept||'')||/image|photo|thumbnail|background|compress|crop|resize/.test(page));
 if(isImageTool){
  var ba=document.createElement('section');ba.className='pro30-ba';ba.style.display='none';
  ba.innerHTML='<h3>Before / After Preview</h3><div class="pro30-ba-stage">'
   +'<img class="pro30-ba-before" alt="Before — original image">'
   +'<img class="pro30-ba-after" alt="After — result image"></div>'
   +'<label>Slider ghumayein <input type="range" min="0" max="100" value="50" aria-label="Before after slider"></label>'
   +'<p style="margin:6px 0">Left: pehle wali &nbsp;|&nbsp; Right: result</p>';
  bar.insertAdjacentElement('afterend',ba);
  var before=ba.querySelector('.pro30-ba-before'),after=ba.querySelector('.pro30-ba-after');
  var range=ba.querySelector('input[type=range]');
  range.addEventListener('input',function(){after.style.clipPath='inset(0 0 0 '+range.value+'%)';});
  function showBA(){if(before.src&&after.src)ba.style.display='block';}
  fileInput.addEventListener('change',function(){
   var f=fileInput.files&&fileInput.files[0];
   if(f&&/image/.test(f.type)){before.src=URL.createObjectURL(f);showBA();}
  });
  var obs=new MutationObserver(function(){
   var imgs=[].slice.call(document.querySelectorAll('img')).filter(function(im){
    return im!==before&&im!==after&&/^(blob:|data:image)/.test(im.src||'')
     &&!im.classList.contains('toolicon')&&!im.classList.contains('toolh1icon');});
   if(imgs.length){after.src=imgs[imgs.length-1].src;showBA();}
  });
  obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
 }
}

function init(){
 accessibility();updateCheck();performanceBudget();
 var listed=listing();
 var INFO={'about.html':1,'contact.html':1,'privacy.html':1,'terms.html':1,'guides.html':1,
  'changelog.html':1,'help-center.html':1,'trust-center.html':1,'roadmap.html':1,
  'offline.html':1,'share-target.html':1,'embed-tools.html':1,'broken-link-check.html':1,
  'analytics.html':1,'my-tools.html':1,'daily-quiz.html':1,'404.html':1,'all-tools.html':1,
  'urdu-guides.html':1,'pro-tools.html':1,'request-tool.html':1,'history.html':1,
  'offline-tools.html':1};
 if(!listed&&!INFO[page])toolPage();
 /* footer links: Help / Trust / Roadmap / Pakistan / Seasonal */
 var foot=document.querySelector('footer');
 if(foot&&!foot.querySelector('a[href="help-center.html"]')){
  var p=document.createElement('p');p.style.cssText='text-align:center;padding:0 12px 14px';
  p.innerHTML='<a href="help-center.html">Help Center</a> · <a href="trust-center.html">Trust Center</a>'
   +' · <a href="roadmap.html">Roadmap</a> · <a href="pakistan-tools.html">Pakistan Tools</a>'
   +' · <a href="seasonal-tools.html">Seasonal Tools</a> · <a href="embed-tools.html">Embed Tools</a>';
  foot.appendChild(p);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
