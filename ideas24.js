/* Shahid Digital Tools — 24 web ideas: My Tools, Collections, draft auto-save,
   Daily Quiz, streak/points, private/tested/instant badges, last updated,
   step images, Urdu matlab, trending bar, result image share, challenge,
   certificate, bottom nav, swipe categories, font size, data saver, join button */
(function(){
if(window.__sdt24)return;window.__sdt24=1;
var page=(location.pathname.split('/').pop()||'index.html');
var isHome=(page===''||page==='index.html');
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}

/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=
'.sdt24-bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px auto 14px;max-width:900px;padding:0 12px}'
+'.sdt24-btn{background:#fff;color:#0b1f3a;border:2px solid #0b1f3a;border-radius:999px;padding:8px 15px;font-weight:700;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block}'
+'.sdt24-btn:hover{background:#ff7a00;border-color:#ff7a00;color:#fff}'
+'.sdt24-btn.on{background:#16a34a;border-color:#16a34a;color:#fff}'
+'.sdt24-badges{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}'
+'.sdt24-badge{border-radius:999px;padding:7px 14px;font-weight:800;font-size:13px}'
+'.sdt24-private{background:#dcfce7;color:#14532d;border:2px solid #16a34a}'
+'.sdt24-tested{background:#e0f2fe;color:#075985}.sdt24-fast{background:#fef9c3;color:#854d0e}'
+'.sdt24-updated{background:#f1f5f9;color:#334155}'
+'.sdt24-steps{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}'
+'.sdt24-step{flex:1;min-width:150px;background:#fff;border:1px solid #dbe3ef;border-radius:16px;padding:16px;text-align:center}'
+'.sdt24-step svg{width:64px;height:64px}.sdt24-step b{display:block;color:#0b1f3a;margin:8px 0 4px}'
+'.sdt24-step span{font-size:13px;color:#475569}'
+'.sdt24-trend{overflow:hidden;background:#0b1f3a;color:#fff;padding:9px 0;margin:14px 0;border-radius:12px}'
+'.sdt24-trend div{display:inline-block;white-space:nowrap;animation:sdt24move 30s linear infinite;font-weight:700}'
+'.sdt24-trend a{color:#ffb26b;text-decoration:none;margin:0 14px}'
+'@keyframes sdt24move{from{transform:translateX(0)}to{transform:translateX(-50%)}}'
+'.sdt24-urdu{font-size:12px;color:#166534;font-weight:700;margin-top:2px}'
+'.sdt24-quiz{max-width:1100px;margin:18px auto;padding:0 14px}'
+'.sdt24-quizcard{background:linear-gradient(135deg,#14532d,#166534);color:#fff;border-radius:18px;padding:20px}'
+'.sdt24-quizcard a{background:#ff7a00;color:#fff;padding:10px 18px;border-radius:999px;font-weight:800;text-decoration:none;display:inline-block;margin-top:10px}'
+'.sdt24-bottomnav{display:none}'
+'@media(max-width:760px){.sdt24-bottomnav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:999;background:#0b1f3a;padding:8px 4px calc(8px + env(safe-area-inset-bottom))}'
+'.sdt24-bottomnav a{flex:1;text-align:center;color:#fff;text-decoration:none;font-size:12px;font-weight:800}'
+'.sdt24-bottomnav a span{display:block;font-size:20px}body{padding-bottom:74px}'
+'.cats{display:flex!important;overflow-x:auto;flex-wrap:nowrap!important;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding-bottom:8px}'
+'.cats button{scroll-snap-align:start;flex:0 0 auto}}'
+'html.sdt24-big{font-size:118%}html.sdt24-small{font-size:92%}'
+'html.sdt24-saver img{visibility:hidden}html.sdt24-saver *{animation:none!important;transition:none!important}'
+'html.sdt-dark .sdt24-step{background:#12233d;border-color:#24405f}html.sdt-dark .sdt24-step b{color:#fff}'
+'html.sdt-dark .sdt24-btn{background:#12233d;color:#fff;border-color:#ff7a00}'
+'@media print{.sdt24-bottomnav,.sdt24-bar,.sdt24-trend{display:none!important}}';
document.head.appendChild(css);

/* ---------- font size + data saver (saved) ---------- */
var fs=load('sdt24_font',0);
if(fs===1)document.documentElement.classList.add('sdt24-big');
if(fs===-1)document.documentElement.classList.add('sdt24-small');
if(load('sdt24_saver',0))document.documentElement.classList.add('sdt24-saver');

/* ---------- streak / points ---------- */
function points(){return load('sdt24_points',{pts:0,streak:0,last:'',days:{}})}
function addPoints(n){
 var p=points(),t=today();
 if(!p.days[t]){p.days[t]=1;
  var y=new Date(Date.now()-864e5);var yk=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
  p.streak=p.days[yk]?(p.streak||0)+1:1;p.last=t;}
 p.pts=(p.pts||0)+n;save('sdt24_points',p);return p;
}

/* ---------- toolbar: My Tools, font, data saver, join ---------- */
function toolbar(){
 var bar=document.createElement('div');bar.className='sdt24-bar';
 bar.innerHTML='<a class="sdt24-btn" href="my-tools.html">🧰 My Tools</a>'
 +'<a class="sdt24-btn" href="daily-quiz.html">🧠 Daily Quiz</a>'
 +'<button type="button" class="sdt24-btn" id="sdt24Font">A+ Bara Font</button>'
 +'<button type="button" class="sdt24-btn" id="sdt24Saver">📶 Data Saver</button>'
 +'<a class="sdt24-btn" href="urdu-guides.html">🇵🇰 Urdu Guides</a>';
 var main=document.querySelector('main')||document.body;
 var anchor=document.querySelector('.sdt-toolsbar');
 if(anchor)anchor.insertAdjacentElement('afterend',bar);else main.insertBefore(bar,main.firstChild);
 var fb=document.getElementById('sdt24Font');
 fb.addEventListener('click',function(){
  var cur=load('sdt24_font',0);var next=cur===0?1:(cur===1?-1:0);save('sdt24_font',next);
  document.documentElement.classList.toggle('sdt24-big',next===1);
  document.documentElement.classList.toggle('sdt24-small',next===-1);
  fb.textContent=next===1?'A Chhota Font':(next===-1?'A Normal Font':'A+ Bara Font');
 });
 var sb=document.getElementById('sdt24Saver');
 function saverLabel(){sb.classList.toggle('on',!!load('sdt24_saver',0));
  sb.textContent=load('sdt24_saver',0)?'📶 Data Saver ON':'📶 Data Saver';}
 saverLabel();
 sb.addEventListener('click',function(){var on=!load('sdt24_saver',0);save('sdt24_saver',on?1:0);
  document.documentElement.classList.toggle('sdt24-saver',on);saverLabel();});
}

/* ---------- bottom navigation (mobile app feel) ---------- */
function bottomNav(){
 if(document.getElementById('sdt24Nav'))return;
 var nav=document.createElement('nav');nav.className='sdt24-bottomnav';nav.id='sdt24Nav';
 nav.innerHTML='<a href="index.html"><span>🏠</span>Home</a>'
 +'<a href="index.html#toolSearch"><span>🔍</span>Search</a>'
 +'<a href="my-tools.html"><span>⭐</span>My Tools</a>'
 +'<a href="all-tools.html"><span>🗂️</span>Categories</a>';
 document.body.appendChild(nav);
}

/* ---------- Urdu matlab on cards ---------- */
var URDU={'merge-pdf.html':'PDF files jorna','pdf-to-excel.html':'PDF table Excel mein','image-compressor.html':'Photo size kam karna',
'qr-code-generator.html':'QR code banana','resume-builder.html':'CV / resume banana','age-calculator.html':'Umar ka hisab',
'bmi-calculator.html':'Wazan aur sehat ka hisab','percentage-calculator.html':'Feesad ka hisab','emi-loan-calculator.html':'Qarz ki qist ka hisab',
'word-counter.html':'Alfaaz ginna','password-generator.html':'Mazboot password banana','grammar-checker.html':'English ghalti check karna',
'hashtag-generator.html':'Hashtag banana','caption-generator.html':'Post ke liye caption','typing-speed-test.html':'Typing speed check',
'zakat-calculator.html':'Zakat ka hisab','prayer-times.html':'Namaz ke auqat','video-splitter-reels.html':'Video ko reels mein kaatna',
'background-remover.html':'Photo ka background hatana','thumbnail-maker.html':'Video thumbnail banana',
'grade-calculator.html':'Marks ka hisab','homework-tracker.html':'Homework yaad rakhna','lesson-plan-generator.html':'Sabq ka plan banana',
'sleep-calculator.html':'Sone ka sahi waqt','cash-counter.html':'Note ginna','budget-planner.html':'Ghar ka budget'};
function urduMatlab(href,name){
 if(URDU[href])return URDU[href];
 var n=name.toLowerCase();
 if(/calculator/.test(n))return 'Hisab kitab ka tool';
 if(/generator|maker|creator|builder/.test(n))return 'Banane wala tool';
 if(/converter|convert/.test(n))return 'Badalne wala tool';
 if(/checker|check|validator/.test(n))return 'Check karne wala tool';
 if(/compressor|compress/.test(n))return 'Size kam karne wala tool';
 if(/editor|edit/.test(n))return 'Tabdeeli karne wala tool';
 if(/quiz|test|practice/.test(n))return 'Practice aur test';
 if(/tracker|planner/.test(n))return 'Plan aur yaad rakhna';
 if(/downloader/.test(n))return 'Download karne wala tool';
 return 'Muft online tool';
}
function decorateUrdu(){
 document.querySelectorAll('.card').forEach(function(card){
  if(card.querySelector('.sdt24-urdu'))return;
  var h=card.querySelector('h3'),btn=card.querySelector('.btn');
  if(!h||!btn)return;
  var href=(btn.getAttribute('href')||'').split('/').pop();
  var d=document.createElement('div');d.className='sdt24-urdu';
  d.textContent='('+urduMatlab(href,h.textContent.trim())+')';
  h.insertAdjacentElement('afterend',d);
 });
}

/* ---------- trending searches bar + daily quiz teaser (home) ---------- */
function homeExtras(){
 var cats=document.querySelector('.cats');if(!cats)return;
 var trend=[['PDF to Excel','pdf-to-excel.html'],['Image Compressor','image-compressor.html'],
  ['QR Code','qr-code-generator.html'],['Resume Builder','resume-builder.html'],
  ['Age Calculator','age-calculator.html'],['Video Reels','video-splitter-reels.html'],
  ['Grammar Checker','grammar-checker.html'],['Zakat Calculator','zakat-calculator.html']];
 var strip=document.createElement('div');strip.className='sdt24-trend';
 var inner='🔥 Log yeh dhund rahe hain: '+trend.map(function(t){
  return '<a href="'+t[1]+'">'+esc(t[0])+'</a>'}).join('•');
 strip.innerHTML='<div>'+inner+'&nbsp;&nbsp;•&nbsp;&nbsp;'+inner+'</div>';
 cats.parentNode.insertBefore(strip,cats);
 var p=points();
 var sec=document.createElement('section');sec.className='sdt24-quiz';
 sec.innerHTML='<div class="sdt24-quizcard"><strong style="font-size:20px">🧠 Aaj ka Daily Quiz</strong>'
 +'<div>Roz 5 sawal, score aur certificate. Aap ke points: <b>'+(p.pts||0)+'</b> · Streak: <b>'+(p.streak||0)+' din</b></div>'
 +'<a href="daily-quiz.html">Quiz Khelein — Free</a></div>';
 strip.insertAdjacentElement('afterend',sec);
}

/* ---------- draft auto-save: continue jahan chhora tha ---------- */
function draftSave(){
 if(isHome)return;
 var key='sdt24_draft_'+page;
 var saved=load(key,{});
 var fields=[].slice.call(document.querySelectorAll('input,textarea,select')).filter(function(el){
  var t=(el.type||'').toLowerCase();
  return (el.id||el.name)&&['file','password','hidden','submit','button','checkbox','radio','search'].indexOf(t)<0;
 });
 if(!fields.length)return;
 var restored=false;
 fields.forEach(function(el){
  var id=el.id||el.name;
  if(saved[id]&&!el.value){el.value=saved[id];restored=true;
   el.dispatchEvent(new Event('input',{bubbles:true}));}
  var timer;
  el.addEventListener('input',function(){
   clearTimeout(timer);timer=setTimeout(function(){
    var d=load(key,{});d[id]=el.value;save(key,d);},400);
  });
 });
 if(restored){
  var note=document.createElement('p');note.className='sdt-note';
  note.innerHTML='↩️ Pichla aadha bhara form wapas mil gaya (is device mein save tha). '
   +'<button type="button" class="sdt24-btn" id="sdt24ClearDraft">Saaf karein</button>';
  var h1=document.querySelector('h1');
  if(h1)h1.insertAdjacentElement('afterend',note);
  document.getElementById('sdt24ClearDraft').addEventListener('click',function(){
   localStorage.removeItem(key);location.reload();});
 }
}

/* ---------- result image share ---------- */
function resultText(){
 var out='';
 document.querySelectorAll('[id*="result" i],[id*="output" i],[class*="result" i]').forEach(function(el){
  var t=(el.innerText||el.value||'').trim();
  if(t&&t.length>out.length&&t.length<600)out=t;});
 return out;
}
function shareResultImage(toolName){
 var text=resultText();
 if(!text){alert('Pehle tool chala kar result nikalein, phir result image share karein.');return;}
 var c=document.createElement('canvas');c.width=1080;c.height=1080;
 var x=c.getContext('2d');
 x.fillStyle='#0b1f3a';x.fillRect(0,0,1080,1080);
 x.fillStyle='#ff7a00';x.fillRect(0,0,1080,18);
 x.fillStyle='#fff';x.font='900 54px Arial';x.textAlign='center';
 x.fillText(toolName.slice(0,34),540,150);
 x.font='400 42px Arial';
 var words=text.split(/\s+/),lines=[],line='';
 words.forEach(function(w){if((line+' '+w).length>34){lines.push(line);line=w}else line=line?line+' '+w:w});
 if(line)lines.push(line);
 lines.slice(0,12).forEach(function(l,i){x.fillText(l,540,280+i*62)});
 x.fillStyle='#ffb26b';x.font='800 40px Arial';
 x.fillText('Shahid Digital Tools',540,960);
 x.font='400 32px Arial';x.fillStyle='#cbd5e1';
 x.fillText('shahiddigitaltools.github.io',540,1015);
 c.toBlob(function(blob){
  var file=new File([blob],'result.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   navigator.share({files:[file],title:toolName,text:'Mera result — Shahid Digital Tools'}).catch(function(){});
  }else{
   var a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download='shahid-digital-tools-result.png';a.click();
   setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
  }
 },'image/png');
}

/* ---------- tool page extras ---------- */
function toolExtras(){
 var h1=document.querySelector('h1');if(!h1)return;
 var toolName=h1.textContent.replace(/NEW\s*$/,'').trim();
 var hasFile=!!document.querySelector('input[type="file"]');
 var anchor=document.querySelector('.sdt-extra')||document.getElementById('sdtBar')||h1;

 var badges=document.createElement('div');badges.className='sdt24-badges';
 var html='';
 if(hasFile)html+='<span class="sdt24-badge sdt24-private">🔒 100% Private — file aap ke phone se bahir nahi jati</span>';
 else html+='<span class="sdt24-badge sdt24-fast">⚡ Instant result — browser mein chalta hai</span>';
 html+='<span class="sdt24-badge sdt24-tested">✓ Tested tool</span>';
 var lm=new Date(document.lastModified);
 if(!isNaN(lm))html+='<span class="sdt24-badge sdt24-updated">Last updated: '
  +lm.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+'</span>';
 badges.innerHTML=html;
 anchor.insertAdjacentElement('afterend',badges);
 anchor=badges;

 /* step images for upload tools */
 if(hasFile){
  var steps=document.createElement('div');steps.className='sdt24-steps';
  steps.innerHTML=
   '<div class="sdt24-step"><svg viewBox="0 0 64 64"><rect x="10" y="18" width="44" height="36" rx="6" fill="#0b1f3a"/><path d="M32 44V24M22 32l10-10 10 10" stroke="#ff7a00" stroke-width="5" fill="none" stroke-linecap="round"/></svg><b>Step 1 — File chunein</b><span>Apni file upload karein, woh phone mein hi rehti hai.</span></div>'
  +'<div class="sdt24-step"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="10" fill="#ff7a00"/><path d="M32 6v10M32 48v10M6 32h10M48 32h10M14 14l7 7M43 43l7 7M50 14l-7 7M21 43l-7 7" stroke="#0b1f3a" stroke-width="5" stroke-linecap="round"/></svg><b>Step 2 — Setting chunein</b><span>Size, format ya option apni zaroorat ke mutabik rakhein.</span></div>'
  +'<div class="sdt24-step"><svg viewBox="0 0 64 64"><rect x="10" y="40" width="44" height="14" rx="6" fill="#0b1f3a"/><path d="M32 8v28M22 26l10 10 10-10" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/></svg><b>Step 3 — Download karein</b><span>Result tayyar hote hi download button dabayein.</span></div>';
  anchor.insertAdjacentElement('afterend',steps);anchor=steps;
 }

 /* result image + challenge + join buttons */
 var row=document.createElement('div');row.className='sdt24-bar';row.style.justifyContent='flex-start';
 var url='https://shahiddigitaltools.github.io/'+page;
 var isGame=/quiz|game|hangman|crossword|word-search|typing|trivia|puzzle/.test(page);
 row.innerHTML='<button type="button" class="sdt24-btn" id="sdt24Img">🖼️ Result Image Share</button>'
 +(isGame?'<a class="sdt24-btn" target="_blank" rel="noopener" href="https://wa.me/?text='
   +encodeURIComponent('Main ne '+toolName+' khela, tum bhi try karo aur mera score todo! '+url)
   +'">🏆 Challenge dost ko bhejo</a>':'')
 +'<a class="sdt24-btn" target="_blank" rel="noopener" href="https://wa.me/?text='
 +encodeURIComponent('Naye free tools ki khabar ke liye Shahid Digital Tools dekho: https://shahiddigitaltools.github.io/')
 +'">🔔 Naye Tools ki Khabar</a>';
 anchor.insertAdjacentElement('afterend',row);
 document.getElementById('sdt24Img').addEventListener('click',function(){shareResultImage(toolName)});
 addPoints(2);
}

function init(){
 toolbar();bottomNav();decorateUrdu();
 if(isHome)homeExtras();else{toolExtras();draftSave();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
