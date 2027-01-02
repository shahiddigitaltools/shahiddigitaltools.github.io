/* Shahid Digital Tools — 20 web features: dark mode, Urdu toggle, voice search,
   tool of the day, popular this week (this device), feedback, copy link/QR,
   print result, result history, keyboard search, language/file badges, FAQ */
(function(){
if(window.__sdtSite)return;window.__sdtSite=1;
var page=(location.pathname.split('/').pop()||'index.html');
var isHome=(page===''||page==='index.html');
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=
'.sdt-toolsbar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px auto 10px;max-width:900px;padding:0 12px}'
+'.sdt-tbtn{background:#0b1f3a;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;font-size:14px}'
+'.sdt-tbtn:hover{background:#ff7a00}'
+'.sdt-extra{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;align-items:center}'
+'.sdt-ebtn{background:#fff;color:#0b1f3a;border:2px solid #0b1f3a;border-radius:999px;padding:7px 14px;font-weight:700;cursor:pointer;font-size:14px}'
+'.sdt-ebtn:hover{background:#ff7a00;border-color:#ff7a00;color:#fff}'
+'.sdt-ebtn.on{background:#16a34a;border-color:#16a34a;color:#fff}'
+'.sdt-badge{display:inline-block;background:#e8eef7;color:#0b1f3a;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:800;margin:6px 3px 0}'
+'.sdt-badge.ur{background:#dcfce7;color:#166534}.sdt-badge.file{background:#ffedd5;color:#9a3412}'
+'.sdt-day{max-width:1100px;margin:10px auto;padding:0 14px}'
+'.sdt-day h2{color:#0b1f3a;margin:18px 0 10px}'
+'.sdt-daycard{display:flex;gap:16px;align-items:center;background:linear-gradient(135deg,#0b1f3a,#14335e);color:#fff;border-radius:18px;padding:18px}'
+'.sdt-daycard img{width:76px;height:76px;border-radius:16px;background:#fff}'
+'.sdt-daycard a{background:#ff7a00;color:#fff;padding:10px 18px;border-radius:999px;font-weight:800;text-decoration:none;white-space:nowrap}'
+'.sdt-slider{position:relative;overflow:hidden;border-radius:18px;outline-offset:3px}'
+'.sdt-track{display:flex;transition:transform .55s ease;will-change:transform}'
+'.sdt-slide{min-width:100%;box-sizing:border-box}'
+'.sdt-slide .sdt-daycard{min-height:112px;box-sizing:border-box}'
+'.sdt-slide-text{flex:1;min-width:0}.sdt-slide-text strong{font-size:20px;line-height:1.2}.sdt-slide-text div{margin-top:3px;line-height:1.35}'
+'@media(max-width:560px){.sdt-slide .sdt-daycard{gap:10px;padding:14px;min-height:96px}.sdt-daycard img{width:58px;height:58px;border-radius:13px}.sdt-slide-text strong{font-size:16px}.sdt-slide-text div{font-size:13px}.sdt-daycard a{padding:9px 11px;font-size:13px}}'
+'@media(prefers-reduced-motion:reduce){.sdt-track{transition:none}}'
+'.sdt-pop{display:flex;flex-wrap:wrap;gap:10px}'
+'.sdt-pop a{background:#fff;border:1px solid #dbe3ef;border-radius:14px;padding:10px 14px;color:#0b1f3a;font-weight:700;text-decoration:none}'
+'.sdt-pop a:hover{border-color:#ff7a00}'
+'.sdt-faq{max-width:900px;margin:26px auto;padding:0 14px}.sdt-faq h2{color:#0b1f3a}'
+'.sdt-faq details{background:#fff;border:1px solid #dbe3ef;border-radius:12px;padding:12px 16px;margin:8px 0}'
+'.sdt-faq summary{font-weight:800;color:#0b1f3a;cursor:pointer}'
+'.sdt-qrbox{background:#fff;border:2px solid #0b1f3a;border-radius:14px;padding:14px;display:inline-block;margin:8px 0;text-align:center}'
+'.sdt-note{font-size:13px;color:#555}'
+'html.sdt-dark body{background:#0a1424!important;color:#e5edf7!important}'
+'html.sdt-dark .card,html.sdt-dark .sdt-pop a,html.sdt-dark .sdt-faq details{background:#12233d!important;color:#e5edf7!important;border-color:#24405f!important}'
+'html.sdt-dark h1,html.sdt-dark h2,html.sdt-dark h3,html.sdt-dark .sdt-day h2,html.sdt-dark .sdt-faq h2,html.sdt-dark .sdt-faq summary{color:#fff!important}'
+'html.sdt-dark input,html.sdt-dark textarea,html.sdt-dark select{background:#0f1e35!important;color:#fff!important;border-color:#355273!important}'
+'html.sdt-dark .sdt-ebtn{background:#12233d;color:#fff;border-color:#ff7a00}'
+'@media print{.topbar,.ticker,header,footer,.sdt-toolsbar,.sdt-extra,.sdt-bar,.sdt-faq{display:none!important}}';
document.head.appendChild(css);

/* ---------- dark mode (saved) ---------- */
if(load('sdt_dark',0))document.documentElement.classList.add('sdt-dark');
function darkBtn(){
 var b=document.createElement('button');b.type='button';b.className='sdt-tbtn';
 function label(){b.textContent=document.documentElement.classList.contains('sdt-dark')?'☀️ Light Mode':'🌙 Dark Mode'}
 label();
 b.addEventListener('click',function(){var on=document.documentElement.classList.toggle('sdt-dark');save('sdt_dark',on?1:0);label();});
 return b;
}

/* ---------- Urdu / English toggle (homepage + listing pages) ---------- */
var UR={'All Tools':'تمام ٹولز','PDF & Image':'پی ڈی ایف اور تصویر','Text Tools':'ٹیکسٹ ٹولز','Calculators':'کیلکولیٹر','Social Media':'سوشل میڈیا','Utility':'یوٹیلٹی','Developer':'ڈویلپر','Fun & Games':'تفریح اور گیمز','Learning Tools':'سیکھنے کے ٹولز','Student Tools':'طلبہ کے ٹولز','Teacher Tools':'اساتذہ کے ٹولز','Health Tools':'صحت کے ٹولز','Office Tools':'آفس ٹولز','Use Free Tool':'مفت ٹول استعمال کریں','Home':'ہوم','About':'ہمارے بارے میں','Contact':'رابطہ','Privacy':'پرائیویسی'};
var urduOn=!!load('sdt_urdu',0);
function applyUrdu(){
 document.querySelectorAll('.cats button,.card .btn,nav a,.menu a').forEach(function(el){
  if(!el.dataset.en)el.dataset.en=el.textContent.trim();
  var en=el.dataset.en.replace(/\s*\(\d+\)\s*$/,'').trim();
  var num=(el.dataset.en.match(/\(\d+\)/)||[''])[0];
  var label=(urduOn&&UR[en])?UR[en]+(num?' '+num:''):el.dataset.en;
  /* sirf text node badlo, category icon (img) na hate */
  var node=null;
  el.childNodes.forEach(function(n){if(n.nodeType===3&&n.textContent.trim())node=n;});
  if(node)node.textContent=' '+label;else el.textContent=label;
 });
 var s=document.getElementById('toolSearch');
 if(s)s.placeholder=urduOn?'ٹول تلاش کریں... مثلاً PDF, QR, BMI':'Search tools... e.g. PDF, QR, BMI';
}
function urduBtn(){
 var b=document.createElement('button');b.type='button';b.className='sdt-tbtn';
 function label(){b.textContent=urduOn?'English':'اردو'}
 label();
 b.addEventListener('click',function(){urduOn=!urduOn;save('sdt_urdu',urduOn?1:0);label();applyUrdu();});
 return b;
}

/* ---------- voice search ---------- */
function voiceBtn(){
 var b=document.createElement('button');b.type='button';b.className='sdt-tbtn';b.textContent='🎤 Voice Search';
 b.addEventListener('click',function(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Voice search is browser mein available nahi. Chrome mein try karein, ya type karke search karein.');return;}
  var r=new SR();r.lang=urduOn?'ur-PK':'en-US';b.textContent='🎤 Sun raha hoon...';
  r.onresult=function(e){var t=e.results[0][0].transcript;var s=document.getElementById('toolSearch');
   if(s){s.value=t;s.dispatchEvent(new Event('input',{bubbles:true}));s.focus();}};
  r.onend=function(){b.textContent='🎤 Voice Search'};
  r.onerror=function(){b.textContent='🎤 Voice Search';alert('Awaz samajh nahi ayi, dobara try karein.');};
  r.start();
 });
 return b;
}

/* ---------- keyboard shortcut: / focuses search ---------- */
document.addEventListener('keydown',function(e){
 if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
  var s=document.getElementById('toolSearch');if(s){e.preventDefault();s.focus();}
 }
});

/* ---------- badges on cards: language + file upload ---------- */
var FILECATS={pdf:1};
function badges(){
 document.querySelectorAll('.card').forEach(function(card){
  if(card.querySelector('.sdt-badge'))return;
  var h=card.querySelector('h3'),p=card.querySelector('p'),btn=card.querySelector('.btn');
  var text=((h?h.textContent:'')+' '+(p?p.textContent:'')).toLowerCase();
  var ur=/urdu|zakat|prayer|namaz|islamic|quran|dua/.test(text);
  var file=FILECATS[card.getAttribute('data-cat')]||/upload|video|audio|image|photo|pdf|file/.test(text);
  var host=document.createElement('div');
  host.innerHTML='<span class="sdt-badge '+(ur?'ur':'')+'">'+(ur?'اردو / UR':'EN')+'</span>'
   +(file?'<span class="sdt-badge file">📁 File upload</span>':'');
  if(btn)card.insertBefore(host,btn);else card.appendChild(host);
 });
}

/* ---------- popular this week (this device's own visits — honest label) ---------- */
function weekKey(){var d=new Date();var jan=new Date(d.getFullYear(),0,1);
 return d.getFullYear()+'-w'+Math.ceil(((d-jan)/864e5+jan.getDay()+1)/7);}
function countVisit(name){
 var all=load('sdt_popular',{});var wk=weekKey();
 if(all.week!==wk)all={week:wk,counts:{}};
 all.counts[page]={name:name,n:((all.counts[page]||{}).n||0)+1};
 save('sdt_popular',all);
}

/* ---------- result history ---------- */
function saveResult(name){
 var texts=[];
 document.querySelectorAll('[id*="result" i],[id*="output" i],[class*="result" i]').forEach(function(el){
  var t=(el.innerText||el.value||'').trim();
  if(t&&t.length>2&&t.length<2000)texts.push(t);
 });
 var hist=load('sdt_history',[]);
 hist.unshift({tool:name,page:page,when:new Date().toLocaleString(),
  text:texts.slice(0,3).join('\n---\n')||'(result text nahi mila — tool ka download/print use karein)'});
 save('sdt_history',hist.slice(0,30));
 alert('Result history mein save ho gaya. Homepage se "My History" mein dekhein.');
}

/* ---------- homepage featured tools slide ---------- */
function toolSlider(sec){
 var slider=sec.querySelector('.sdt-slider'),track=sec.querySelector('.sdt-track');
 if(!slider||!track)return;
 var slides=[].slice.call(track.children),dots=[].slice.call(sec.querySelectorAll('.sdt-slide-dot'));
 var index=0,timer=null,startX=null;
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(next){
  index=(next+slides.length)%slides.length;
  track.style.transform='translateX(-'+(index*100)+'%)';
  slides.forEach(function(slide,i){
   var active=i===index,link=slide.querySelector('a');
   slide.setAttribute('aria-hidden',active?'false':'true');
   if(link)link.tabIndex=active?0:-1;
  });
  dots.forEach(function(dot,i){
   dot.classList.toggle('active',i===index);
   if(i===index)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');
  });
 }
 function stop(){if(timer){clearInterval(timer);timer=null;}}
 function start(){
  stop();
  if(reduce||slides.length<2)return;
  timer=setInterval(function(){if(!document.hidden)show(index+1);},3500);
 }
 var prev=sec.querySelector('.sdt-slide-prev'),next=sec.querySelector('.sdt-slide-next');
 if(prev)prev.addEventListener('click',function(){show(index-1);start();});
 if(next)next.addEventListener('click',function(){show(index+1);start();});
 dots.forEach(function(dot,i){dot.addEventListener('click',function(){show(i);start();});});
 slider.addEventListener('pointerenter',stop);
 slider.addEventListener('pointerleave',start);
 slider.addEventListener('focusin',stop);
 slider.addEventListener('focusout',start);
 slider.addEventListener('keydown',function(e){
  if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);start();}
  if(e.key==='ArrowRight'){e.preventDefault();show(index+1);start();}
 });
 slider.addEventListener('touchstart',function(e){startX=e.changedTouches[0].clientX;stop();},{passive:true});
 slider.addEventListener('touchend',function(e){
  if(startX===null)return;
  var dx=e.changedTouches[0].clientX-startX;startX=null;
  if(Math.abs(dx)>40)show(index+(dx<0?1:-1));
  start();
 },{passive:true});
 show(0);start();
}

function init(){
 /* toolbar on every page */
 var bar=document.createElement('div');bar.className='sdt-toolsbar';
 bar.appendChild(darkBtn());
 if(isHome||document.getElementById('toolSearch')){bar.appendChild(urduBtn());bar.appendChild(voiceBtn());}
 var hist=document.createElement('a');hist.className='sdt-tbtn';hist.href='history.html';
 hist.textContent='🕘 My History';hist.style.textDecoration='none';bar.appendChild(hist);
 var main=document.querySelector('main')||document.body;
 main.insertBefore(bar,main.firstChild);
 badges();applyUrdu();

 if(isHome){
  /* Famous tools slide — sab mashhoor/useful tools, pehli slide Password Strength Checker */
  var cards=[].slice.call(document.querySelectorAll('.card'));
  if(cards.length){
   var wanted=['password-strength-checker.html',
    /* PDF famous */
    'merge-pdf.html','split-pdf.html','compress-pdf.html','pdf-to-text.html','pdf-to-excel.html',
    'excel-to-pdf.html','pdf-to-jpg.html','image-to-pdf.html','word-to-pdf.html','sign-pdf.html',
    'ocr-image-to-text.html','unlock-pdf.html','rotate-pdf.html','delete-pdf-pages.html','pdf-translator.html',
    /* Image famous */
    'image-compressor.html','background-remover.html','passport-photo-maker.html','image-cropper.html',
    'jpg-to-png-converter.html','webp-converter.html','image-to-kb.html','image-upscaler.html',
    'logo-maker.html','thumbnail-maker.html','photo-editor-filters.html',
    /* Video / audio famous */
    'video-splitter-reels.html','video-to-reel-clip-maker.html','video-dubbing-tool.html','video-studio-look.html',
    'mp4-compressor.html','video-to-mp3.html','video-trimmer.html','gif-maker.html','voice-recorder.html',
    'text-to-speech.html','speech-to-text.html',
    /* Text / social / office famous */
    'grammar-checker.html','word-counter.html','text-case-converter.html','hashtag-generator.html',
    'caption-generator.html','qr-code-generator.html','qr-scanner.html','password-generator.html',
    'resume-builder.html','invoice-generator.html','typing-speed-test.html',
    /* Calculator / Pakistan famous */
    'calculator.html','age-calculator.html','bmi-calculator.html','percentage-calculator.html',
    'currency-converter.html','zakat-calculator.html','salary-calculator.html','emi-loan-calculator.html',
    'unit-converter.html','date-calculator.html','prayer-times.html','qibla-direction.html',
    'urdu-keyboard.html','english-urdu-translator.html','electricity-bill-calculator.html',
    'income-tax-calculator-pakistan.html','json-formatter.html','website-seo-checker.html','color-picker.html'];
   var byHref={};
   cards.forEach(function(card){
    var btn=card.querySelector('.btn');
    if(btn)byHref[btn.getAttribute('href')]=card;
   });
   var chosen=wanted.map(function(href){return byHref[href];}).filter(Boolean);
   if(!chosen.length)chosen=[cards[Math.floor(Date.now()/864e5)%cards.length]];
   var sec=document.createElement('section');sec.className='sdt-day';
   sec.innerHTML='<h2>⭐ Famous Tools ('+chosen.length+')</h2>'
    +'<div class="sdt-slider" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Famous tools">'
    +'<div class="sdt-track">'
    +chosen.map(function(c,i){
      var name=c.querySelector('h3').textContent,desc=c.querySelector('p').textContent,
          href=c.querySelector('.btn').getAttribute('href'),img=c.querySelector('img');
      return '<div class="sdt-slide" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+chosen.length+'">'
       +'<div class="sdt-daycard">'
       +(img?'<img loading="lazy" decoding="async" src="'+esc(img.getAttribute('src'))+'" alt="">':'')
       +'<div class="sdt-slide-text"><strong>'+esc(name)+'</strong><div>'+esc(desc)+'</div></div>'
       +'<a href="'+esc(href)+'">Use Free Tool</a></div></div>';
     }).join('')
    +'</div></div>';
   /* Popular this week (is device par) */
   var pop=load('sdt_popular',{});
   if(pop.week===weekKey()&&pop.counts&&Object.keys(pop.counts).length){
    var top=Object.keys(pop.counts).sort(function(a,b){return pop.counts[b].n-pop.counts[a].n}).slice(0,8);
    sec.innerHTML+='<h2>🔥 Popular This Week (your device)</h2><div class="sdt-pop">'
     +top.map(function(k){return '<a href="'+esc(k)+'">'+esc(pop.counts[k].name)+' · '+pop.counts[k].n+'×</a>'}).join('')+'</div>';
   }
   var cats=document.querySelector('.cats');
   if(cats)cats.parentNode.insertBefore(sec,cats);else main.appendChild(sec);
   toolSlider(sec);
  }
  return;
 }

 /* ---------- tool pages ---------- */
 var h1=document.querySelector('h1');if(!h1)return;
 var toolName=h1.textContent.replace(/NEW\s*$/,'').trim();
 countVisit(toolName);
 var url='https://shahiddigitaltools.github.io/'+page;
 var extra=document.createElement('div');extra.className='sdt-extra';
 extra.innerHTML=
  '<button type="button" class="sdt-ebtn" id="sdtCopy">🔗 Copy Link</button>'
 +'<button type="button" class="sdt-ebtn" id="sdtQR">▦ QR Code</button>'
 +'<button type="button" class="sdt-ebtn" id="sdtPrint">🖨️ Print Result</button>'
 +'<button type="button" class="sdt-ebtn" id="sdtSaveRes">💾 Save Result</button>'
 +'<span style="font-weight:700">Tool sahi chala?</span>'
 +'<button type="button" class="sdt-ebtn" id="sdtUp">👍</button>'
 +'<button type="button" class="sdt-ebtn" id="sdtDown">👎</button>'
 +'<span class="sdt-note" id="sdtFbMsg"></span><div id="sdtQRHost"></div>';
 var anchor=document.getElementById('sdtBar')||h1;
 anchor.insertAdjacentElement('afterend',extra);
 document.getElementById('sdtCopy').addEventListener('click',function(){
  var done=function(){document.getElementById('sdtCopy').textContent='✅ Link Copied'};
  if(navigator.clipboard)navigator.clipboard.writeText(url).then(done).catch(function(){prompt('Link copy karein:',url)});
  else prompt('Link copy karein:',url);
 });
 document.getElementById('sdtQR').addEventListener('click',function(){
  var host=document.getElementById('sdtQRHost');
  if(host.innerHTML){host.innerHTML='';return;}
  host.innerHTML='<div class="sdt-qrbox"><div id="sdtQRCode"></div><div class="sdt-note">'+esc(toolName)+'<br>Phone camera se scan karein</div></div>';
  function draw(){new QRCode(document.getElementById('sdtQRCode'),{text:url,width:180,height:180});}
  if(window.QRCode)draw();
  else{var s=document.createElement('script');
   s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
   s.onload=draw;s.onerror=function(){host.innerHTML='<p class="sdt-note">QR ke liye internet chahiye, load nahi hua.</p>'};
   document.head.appendChild(s);}
 });
 document.getElementById('sdtPrint').addEventListener('click',function(){window.print();});
 document.getElementById('sdtSaveRes').addEventListener('click',function(){saveResult(toolName);});
 function feedback(v){
  var fb=load('sdt_feedback',{});fb[page]=v;save('sdt_feedback',fb);
  document.getElementById('sdtUp').classList.toggle('on',v==='up');
  document.getElementById('sdtDown').classList.toggle('on',v==='down');
  document.getElementById('sdtFbMsg').textContent=v==='up'?'Shukriya!':'Shukriya, hum behtar karein ge. Masla Contact page se batayein.';
 }
 document.getElementById('sdtUp').addEventListener('click',function(){feedback('up')});
 document.getElementById('sdtDown').addEventListener('click',function(){feedback('down')});
 var prev=load('sdt_feedback',{})[page];if(prev)feedback(prev);

 /* file-size / privacy note near upload inputs (koi invented max size nahi) */
 document.querySelectorAll('input[type="file"]').forEach(function(inp){
  if(inp.dataset.sdtNote)return;inp.dataset.sdtNote=1;
  var n=document.createElement('p');n.className='sdt-note';
  n.textContent='📁 File aap ke browser mein rehti hai, server par upload nahi hoti. Bohat bari file phone par slow ho sakti hai.';
  inp.insertAdjacentElement('afterend',n);
 });

 /* FAQ — har tool par 4 sawal */
 if(!document.querySelector('.sdt-faq')){
  var faq=document.createElement('section');faq.className='sdt-faq';
  faq.innerHTML='<h2>Frequently Asked Questions</h2>'
  +'<details><summary>Is '+esc(toolName)+' free?</summary><p>Yes, bilkul free hai. Koi sign-up, koi payment nahi.</p></details>'
  +'<details><summary>Do I need to create an account?</summary><p>Nahi. Tool seedha browser mein chalta hai, account ki zaroorat nahi.</p></details>'
  +'<details><summary>Are my files uploaded to a server?</summary><p>Zyada tar tools mein file aap ke browser mein hi process hoti hai. Jahan online service lazmi ho, wahan page par saaf likha hota hai.</p></details>'
  +'<details><summary>Does it work on mobile?</summary><p>Yes, phone aur computer dono par chalta hai. Bari files ke liye computer tez rahega.</p></details>';
  var footer=document.querySelector('footer');
  if(footer)footer.insertAdjacentElement('beforebegin',faq);else document.body.appendChild(faq);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* Professional 5 loader */
(function(){if(window.__sdtPro5||window.__sdtPro5Loading)return;window.__sdtPro5Loading=1;var s=document.createElement("script");s.src="pro5.js?v=20270102searchfix1";s.defer=true;document.head.appendChild(s);})();
