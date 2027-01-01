// Free Online Tools - all tools run in the browser. No data is sent to a server.
'use strict';
function countWords(t){t=(t||'').trim();return t?t.split(/\s+/).length:0;}
function textStats(t){t=t||'';return{words:countWords(t),chars:t.length,charsNoSpace:t.replace(/\s/g,'').length,sentences:(t.match(/[.!?]+/g)||[]).length,lines:t?t.split(/\n/).length:0};}
function genPassword(len,opts){opts=opts||{};var sets=[];if(opts.lower!==false)sets.push('abcdefghijkmnpqrstuvwxyz');if(opts.upper)sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');if(opts.numbers)sets.push('23456789');if(opts.symbols)sets.push('!@#$%^&*()-_=+');if(!sets.length)sets.push('abcdefghijkmnpqrstuvwxyz');var all=sets.join(''),out='',rnd=(typeof crypto!=='undefined'&&crypto.getRandomValues)?function(n){var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}:function(n){return Math.floor(Math.random()*n);};for(var i=0;i<sets.length&&out.length<len;i++)out+=sets[i][rnd(sets[i].length)];while(out.length<len)out+=all[rnd(all.length)];return out.split('').sort(function(){return rnd(3)-1;}).join('');}
function calcAge(dob,now){now=now||new Date();var d=new Date(dob);if(isNaN(d)||d>now)return null;var y=now.getFullYear()-d.getFullYear(),m=now.getMonth()-d.getMonth(),day=now.getDate()-d.getDate();if(day<0){m--;day+=new Date(now.getFullYear(),now.getMonth(),0).getDate();}if(m<0){y--;m+=12;}var days=Math.floor((now-d)/864e5);return{years:y,months:m,days:day,totalDays:days,totalWeeks:Math.floor(days/7)};}
function calcBMI(kg,cm){if(!(kg>0&&cm>0))return null;var m=cm/100,b=kg/(m*m),cat=b<18.5?'Underweight':b<25?'Normal weight':b<30?'Overweight':'Obese';return{bmi:Math.round(b*10)/10,category:cat};}
function pctOf(p,n){return p/100*n;}
function pctChange(a,b){if(!a)return null;return (b-a)/a*100;}
var UNITS={length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},weight:{kg:1,g:.001,lb:.45359237,oz:.028349523125,t:1000},temp:{C:1,F:1,K:1}};
function convertUnit(type,val,from,to){if(type==='temp'){var c=from==='C'?val:from==='F'?(val-32)*5/9:val-273.15;return to==='C'?c:to==='F'?c*9/5+32:c+273.15;}return val*UNITS[type][from]/UNITS[type][to];}
function convertCase(t,mode){t=t||'';if(mode==='upper')return t.toUpperCase();if(mode==='lower')return t.toLowerCase();if(mode==='title')return t.toLowerCase().replace(/\b\w/g,function(c){return c.toUpperCase();});if(mode==='sentence')return t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,function(c){return c.toUpperCase();});if(mode==='capitalize')return t.charAt(0).toUpperCase()+t.slice(1).toLowerCase();return t;}
function dedupeLines(t){var seen={},out=[];(t||'').split(/\n/).forEach(function(l){var k=l.trim();if(k&&!seen[k]){seen[k]=1;out.push(l);}});return out.join('\n');}
function formatJSON(t){try{return{ok:true,text:JSON.stringify(JSON.parse(t),null,2)};}catch(e){return{ok:false,text:'Invalid JSON: '+e.message};}}
function calcEMI(p,annualRate,months){if(!(p>0&&months>0))return null;var r=annualRate/1200,emi=r===0?p/months:p*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1);return{emi:Math.round(emi*100)/100,total:Math.round(emi*months*100)/100,interest:Math.round((emi*months-p)*100)/100};}
function randomInt(min,max){min=Math.ceil(min);max=Math.floor(max);if(max<min)return null;return min+Math.floor(Math.random()*(max-min+1));}
function hexToRgb(hex){var m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return null;var n=parseInt(m[1],16);return{r:n>>16&255,g:n>>8&255,b:n&255};}
if(typeof module!=='undefined'&&module.exports){module.exports={countWords:countWords,textStats:textStats,genPassword:genPassword,calcAge:calcAge,calcBMI:calcBMI,pctOf:pctOf,pctChange:pctChange,convertUnit:convertUnit,convertCase:convertCase,dedupeLines:dedupeLines,formatJSON:formatJSON,calcEMI:calcEMI,randomInt:randomInt,hexToRgb:hexToRgb};}

if(typeof document!=='undefined'){
var $=function(id){return document.getElementById(id);};
function copyText(t){if(navigator.clipboard)navigator.clipboard.writeText(t);}
function download(name,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();}
// Search + category filter
var search=$('toolSearch');
function filterTools(){var q=(search.value||'').toLowerCase(),cat=document.querySelector('.cats button.active').dataset.cat;
document.querySelectorAll('.card').forEach(function(c){var show=(cat==='all'||c.dataset.cat===cat)&&c.textContent.toLowerCase().indexOf(q)>-1;c.style.display=show?'':'none';});}
if(search)search.addEventListener('input',filterTools);
document.querySelectorAll('.cats button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.cats button').forEach(function(x){x.classList.remove('active');});b.classList.add('active');filterTools();});});
// Word / character counter
function updCount(){var s=textStats($('wcText').value);$('wcWords').textContent=s.words;$('wcChars').textContent=s.chars;$('wcNoSpace').textContent=s.charsNoSpace;$('wcSent').textContent=s.sentences;$('wcLines').textContent=s.lines;
var c=$('ccText');if(c&&document.activeElement!==c){} }
if($('wcText')){$('wcText').addEventListener('input',updCount);updCount();}
function updCC(){var s=textStats($('ccText').value);$('ccChars').textContent=s.chars;$('ccNoSpace').textContent=s.charsNoSpace;$('ccWords').textContent=s.words;}
if($('ccText')){$('ccText').addEventListener('input',updCC);updCC();}
// Password
if($('pwBtn'))$('pwBtn').onclick=function(){var p=genPassword(+$('pwLen').value,{upper:$('pwUpper').checked,numbers:$('pwNum').checked,symbols:$('pwSym').checked});$('pwOut').textContent=p;};
if($('pwCopy'))$('pwCopy').onclick=function(){copyText($('pwOut').textContent);this.textContent='Copied!';var b=this;setTimeout(function(){b.textContent='Copy Password';},1500);};
// Age
if($('ageBtn'))$('ageBtn').onclick=function(){var a=calcAge($('ageDob').value);$('ageOut').textContent=a?('Age: '+a.years+' years, '+a.months+' months, '+a.days+' days\nTotal days lived: '+a.totalDays.toLocaleString()+'  |  Total weeks: '+a.totalWeeks.toLocaleString()):'Please enter a valid date of birth.';};
// BMI
if($('bmiBtn'))$('bmiBtn').onclick=function(){var r=calcBMI(+$('bmiKg').value,+$('bmiCm').value);$('bmiOut').textContent=r?('Your BMI is '+r.bmi+' — '+r.category):'Please enter valid weight and height.';};
// Percentage
if($('pctBtn'))$('pctBtn').onclick=function(){var p=+$('pctP').value,n=+$('pctN').value;$('pctOut').textContent=p+'% of '+n+' = '+pctOf(p,n);};
if($('pctBtn2'))$('pctBtn2').onclick=function(){var a=+$('pctA').value,b=+$('pctB').value,c=pctChange(a,b);$('pctOut2').textContent=c===null?'Enter a starting value above zero.':('Change from '+a+' to '+b+' = '+(c>=0?'+':'')+c.toFixed(2)+'%');};
// Unit converter
var unitNames={length:['m','km','cm','mm','mi','yd','ft','in'],weight:['kg','g','lb','oz','t'],temp:['C','F','K']};
function fillUnits(){var t=$('ucType').value;['ucFrom','ucTo'].forEach(function(id){var s=$(id);s.innerHTML='';unitNames[t].forEach(function(u){var o=document.createElement('option');o.value=u;o.textContent=u;s.appendChild(o);});});$('ucTo').selectedIndex=1;}
if($('ucType')){$('ucType').onchange=fillUnits;fillUnits();
$('ucBtn').onclick=function(){var v=+$('ucVal').value,r=convertUnit($('ucType').value,v,$('ucFrom').value,$('ucTo').value);$('ucOut').textContent=v+' '+$('ucFrom').value+' = '+(Math.round(r*1e6)/1e6)+' '+$('ucTo').value;};}
// Case converter
document.querySelectorAll('[data-case]').forEach(function(b){b.onclick=function(){$('caseText').value=convertCase($('caseText').value,b.dataset.case);};});
if($('caseCopy'))$('caseCopy').onclick=function(){copyText($('caseText').value);};
// Dedupe
if($('dupBtn'))$('dupBtn').onclick=function(){var before=$('dupText').value.split(/\n/).filter(function(l){return l.trim();}).length;$('dupText').value=dedupeLines($('dupText').value);var after=$('dupText').value?$('dupText').value.split(/\n/).length:0;$('dupOut').textContent='Removed '+(before-after)+' duplicate line(s). '+after+' unique line(s) remain.';};
if($('dupCopy'))$('dupCopy').onclick=function(){copyText($('dupText').value);};
if($('dupDl'))$('dupDl').onclick=function(){download('unique-lines.txt',$('dupText').value);};
// JSON
if($('jsonBtn'))$('jsonBtn').onclick=function(){var r=formatJSON($('jsonText').value);$('jsonText').value=r.ok?r.text:$('jsonText').value;$('jsonOut').textContent=r.ok?'Valid JSON — formatted above.':r.text;};
if($('jsonCopy'))$('jsonCopy').onclick=function(){copyText($('jsonText').value);};
if($('jsonDl'))$('jsonDl').onclick=function(){download('formatted.json',$('jsonText').value);};
// Color picker
function updColor(){var hex=$('colorIn').value,rgb=hexToRgb(hex);$('colorSwatch').style.background=hex;$('colorOut').textContent='HEX: '+hex.toUpperCase()+(rgb?'\nRGB: rgb('+rgb.r+', '+rgb.g+', '+rgb.b+')':'');}
if($('colorIn')){$('colorIn').addEventListener('input',updColor);updColor();}
if($('colorCopy'))$('colorCopy').onclick=function(){copyText($('colorIn').value.toUpperCase());};
// EMI
if($('emiBtn'))$('emiBtn').onclick=function(){var r=calcEMI(+$('emiP').value,+$('emiRate').value,+$('emiMonths').value);$('emiOut').textContent=r?('Monthly payment (EMI): '+r.emi.toLocaleString()+'\nTotal payment: '+r.total.toLocaleString()+'\nTotal interest: '+r.interest.toLocaleString()):'Please enter valid loan details.';};
// Image compressor / resizer
var imgObj=null;
if($('imgFile'))$('imgFile').onchange=function(){var f=this.files[0];if(!f)return;var img=new Image();img.onload=function(){imgObj=img;$('imgInfo').textContent='Original: '+img.width+' × '+img.height+' px, '+(f.size/1024).toFixed(1)+' KB';$('imgW').value=img.width;};img.src=URL.createObjectURL(f);};
if($('imgBtn'))$('imgBtn').onclick=function(){if(!imgObj){$('imgInfo').textContent='Please choose an image first.';return;}var w=+$('imgW').value||imgObj.width,h=Math.round(imgObj.height*w/imgObj.width),q=(+$('imgQ').value||80)/100;var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(imgObj,0,0,w,h);c.toBlob(function(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='compressed-image.jpg';a.click();$('imgInfo').textContent='Downloaded: '+w+' × '+h+' px, '+(blob.size/1024).toFixed(1)+' KB';},'image/jpeg',q);};
// QR code (uses QRCode library loaded from CDN)
if($('qrBtn'))$('qrBtn').onclick=function(){var t=$('qrText').value.trim();$('qrOut').innerHTML='';if(!t){$('qrOut').textContent='Enter text or a link first.';return;}if(typeof QRCode==='undefined'){$('qrOut').textContent='QR library could not load. Check your internet and refresh.';return;}new QRCode($('qrOut'),{text:t,width:220,height:220,correctLevel:QRCode.CorrectLevel.M});};
if($('qrDl'))$('qrDl').onclick=function(){var img=$('qrOut').querySelector('img'),cv=$('qrOut').querySelector('canvas');var a=document.createElement('a');a.href=img&&img.src?img.src:(cv?cv.toDataURL():'');if(a.href){a.download='qr-code.png';a.click();}};
// Stopwatch / timer
var swStart=0,swElapsed=0,swTimer=null;
function fmt(ms){var s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);}
if($('swStart')){$('swStart').onclick=function(){if(swTimer)return;swStart=Date.now()-swElapsed;swTimer=setInterval(function(){swElapsed=Date.now()-swStart;$('swDisplay').textContent=fmt(swElapsed);},100);};
$('swStop').onclick=function(){clearInterval(swTimer);swTimer=null;};
$('swReset').onclick=function(){clearInterval(swTimer);swTimer=null;swElapsed=0;$('swDisplay').textContent='00:00.0';};}
var tmTimer=null;
if($('tmStart')){$('tmStart').onclick=function(){var total=(+$('tmMin').value||0)*60+(+$('tmSec').value||0);if(total<=0)return;clearInterval(tmTimer);var end=Date.now()+total*1000;tmTimer=setInterval(function(){var left=Math.max(0,end-Date.now());$('tmDisplay').textContent=fmt(left);if(left<=0){clearInterval(tmTimer);$('tmDisplay').textContent='00:00.0 — Time up!';try{var ctx=new (window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator();o.frequency.value=880;o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.6);}catch(e){}}},100);};
$('tmStop').onclick=function(){clearInterval(tmTimer);};}
// Random number
if($('randBtn'))$('randBtn').onclick=function(){var r=randomInt(+$('randMin').value,+$('randMax').value);$('randOut').textContent=r===null?'Maximum must be greater than minimum.':'Random number: '+r;};
}

// ---- Daily-use tools added 1 Jan 2027 ----
function genHashtags(topic){topic=(topic||'').trim().toLowerCase().replace(/[^a-z0-9 ]/g,'');if(!topic)return[];var words=topic.split(/\s+/),base='#'+words.join('');var tags=[base];words.forEach(function(w){tags.push('#'+w);});['#viral','#trending','#explore','#foryou','#reels','#instagood','#love','#follow','#like','#share','#daily','#best','#new','#online','#free'].forEach(function(t){tags.push(t);});return Array.from(new Set(tags)).slice(0,30);}
function genCaptions(topic,mood){topic=(topic||'this moment').trim();var m={happy:['Smiles look good on us. '+topic+' — pure happiness!','Good vibes only. '+topic,'Happiness is homemade. '+topic],motivational:['Dream big, work hard, stay humble. '+topic,'Your only limit is you. '+topic,'Small steps every day. '+topic],business:['Quality you can trust. '+topic+' — order today!','Grow your business with '+topic,'Professional, reliable, affordable. '+topic]};return m[mood]||m.happy;}
function dateDiff(a,b){var d1=new Date(a),d2=new Date(b);if(isNaN(d1)||isNaN(d2))return null;var days=Math.round((d2-d1)/864e5);return{days:days,weeks:Math.round(days/7*10)/10,months:Math.round(days/30.44*10)/10,years:Math.round(days/365.25*100)/100};}
function addDays(date,n){var d=new Date(date);if(isNaN(d))return null;d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
function wpm(chars,seconds){if(!(seconds>0))return 0;return Math.round((chars/5)/(seconds/60));}
function calcBasic(a,op,b){a=+a;b=+b;if(op==='+')return a+b;if(op==='-')return a-b;if(op==='*')return a*b;if(op==='/')return b===0?null:a/b;if(op==='%')return b===0?null:a%b;return null;}
if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{genHashtags:genHashtags,genCaptions:genCaptions,dateDiff:dateDiff,addDays:addDays,wpm:wpm,calcBasic:calcBasic});}
if(typeof document!=='undefined'){
var $2=function(id){return document.getElementById(id);};
function copy2(t){if(navigator.clipboard)navigator.clipboard.writeText(t);}
// Hashtag generator
if($2('hashBtn'))$2('hashBtn').onclick=function(){var h=genHashtags($2('hashTopic').value);$2('hashOut').textContent=h.length?h.join(' '):'Enter a topic first, e.g. travel Pakistan';};
if($2('hashCopy'))$2('hashCopy').onclick=function(){copy2($2('hashOut').textContent);};
// Caption generator
if($2('capBtn'))$2('capBtn').onclick=function(){$2('capOut').textContent=genCaptions($2('capTopic').value,$2('capMood').value).join('\n\n');};
if($2('capCopy'))$2('capCopy').onclick=function(){copy2($2('capOut').textContent);};
// Calculator
if($2('calcBtn'))$2('calcBtn').onclick=function(){var r=calcBasic($2('calcA').value,$2('calcOp').value,$2('calcB').value);$2('calcOut').textContent=r===null?'Cannot divide by zero.':($2('calcA').value+' '+$2('calcOp').value+' '+$2('calcB').value+' = '+r);};
// Currency converter (live rates, open.er-api.com, no key)
if($2('curBtn'))$2('curBtn').onclick=function(){var from=$2('curFrom').value,to=$2('curTo').value,amt=+$2('curAmt').value;$2('curOut').textContent='Loading live rate...';fetch('https://open.er-api.com/v6/latest/'+from).then(function(r){return r.json();}).then(function(d){if(d&&d.rates&&d.rates[to]){$2('curOut').textContent=amt+' '+from+' = '+(amt*d.rates[to]).toFixed(2)+' '+to+'\nRate date: '+(d.time_last_update_utc||'today')+' (live market rate, bank rate may differ)';}else{$2('curOut').textContent='Rate not available right now. Try again.';}}).catch(function(){$2('curOut').textContent='Could not load live rate. Check internet and try again.';});};
// Date calculator
if($2('dateBtn'))$2('dateBtn').onclick=function(){var r=dateDiff($2('dateA').value,$2('dateB').value);$2('dateOut').textContent=r?('Difference: '+r.days+' days = '+r.weeks+' weeks = '+r.months+' months = '+r.years+' years'):'Enter both dates.';};
if($2('dateAddBtn'))$2('dateAddBtn').onclick=function(){var r=addDays($2('dateA').value,+$2('dateDays').value);$2('dateOut').textContent=r?('Result date: '+r):'Enter a start date.';};
// Time zone converter
if($2('tzBtn'))$2('tzBtn').onclick=function(){try{var d=new Date($2('tzTime').value);var fmt=function(tz){return new Intl.DateTimeFormat('en-GB',{timeZone:tz,dateStyle:'medium',timeStyle:'short'}).format(d);};$2('tzOut').textContent=$2('tzFrom').value+': '+fmt($2('tzFrom').value)+'\n'+$2('tzTo').value+': '+fmt($2('tzTo').value);}catch(e){$2('tzOut').textContent='Enter date/time and choose time zones.';}};
// Typing speed test
var typeStart=null;
if($2('typeText'))$2('typeText').addEventListener('input',function(){if(!typeStart&&this.value.length===1)typeStart=Date.now();var target=$2('typeTarget').textContent,typed=this.value,correct=0;for(var i=0;i<typed.length;i++)if(typed[i]===target[i])correct++;var sec=typeStart?(Date.now()-typeStart)/1000:0;$2('typeOut').textContent='Speed: '+wpm(correct,sec)+' WPM | Accuracy: '+(typed.length?Math.round(correct/typed.length*100):100)+'% | Time: '+sec.toFixed(0)+'s';if(typed.length>=target.length)$2('typeOut').textContent+=' — Finished!';});
if($2('typeReset'))$2('typeReset').onclick=function(){$2('typeText').value='';typeStart=null;$2('typeOut').textContent='Start typing the text above.';};
// Resume builder (print / save as PDF)
if($2('resBtn'))$2('resBtn').onclick=function(){var esc=function(s){return (s||'').replace(/</g,'&lt;');};var html='<html><head><title>Resume</title><style>body{font-family:Arial;margin:40px;color:#17233b}h1{color:#0b1f3a;margin:0}h2{color:#f97316;border-bottom:2px solid #f97316;padding-bottom:4px}</style></head><body><h1>'+esc($2('resName').value)+'</h1><p>'+esc($2('resTitle').value)+'<br>'+esc($2('resContact').value)+'</p><h2>Summary</h2><p>'+esc($2('resSummary').value)+'</p><h2>Experience</h2><p>'+esc($2('resExp').value).replace(/\n/g,'<br>')+'</p><h2>Education</h2><p>'+esc($2('resEdu').value).replace(/\n/g,'<br>')+'</p><h2>Skills</h2><p>'+esc($2('resSkills').value)+'</p></body></html>';var w=window.open('','_blank');w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);};
// Merge PDF (pdf-lib from CDN, files stay in browser)
if($2('pdfBtn'))$2('pdfBtn').onclick=function(){var files=$2('pdfFiles').files;if(!files.length){$2('pdfOut').textContent='Choose 2 or more PDF files first.';return;}if(typeof PDFLib==='undefined'){$2('pdfOut').textContent='PDF library could not load. Check internet and refresh.';return;}$2('pdfOut').textContent='Merging...';(async function(){try{var merged=await PDFLib.PDFDocument.create();for(var i=0;i<files.length;i++){var bytes=await files[i].arrayBuffer();var doc=await PDFLib.PDFDocument.load(bytes);var pages=await merged.copyPages(doc,doc.getPageIndices());pages.forEach(function(p){merged.addPage(p);});}var out=await merged.save();var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'application/pdf'}));a.download='merged.pdf';a.click();$2('pdfOut').textContent='Done! '+files.length+' PDFs merged and downloaded.';}catch(e){$2('pdfOut').textContent='Could not merge. Make sure files are valid PDFs.';}})();};
// PDF to text (pdf.js from CDN, honest: text only, layout not kept)
if($2('pdfTxtBtn'))$2('pdfTxtBtn').onclick=function(){var f=$2('pdfTxtFile').files[0];if(!f){$2('pdfTxtOut').textContent='Choose a PDF file first.';return;}if(typeof pdfjsLib==='undefined'){$2('pdfTxtOut').textContent='PDF library could not load. Check internet and refresh.';return;}$2('pdfTxtOut').textContent='Reading PDF...';f.arrayBuffer().then(function(buf){return pdfjsLib.getDocument({data:buf}).promise;}).then(async function(pdf){var text='';for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i);var tc=await page.getTextContent();text+=tc.items.map(function(it){return it.str;}).join(' ')+'\n\n';}$2('pdfTxtArea').value=text;$2('pdfTxtOut').textContent='Text extracted from '+pdf.numPages+' page(s). Copy or download below.';}).catch(function(){$2('pdfTxtOut').textContent='Could not read this PDF.';});};
if($2('pdfTxtDl'))$2('pdfTxtDl').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$2('pdfTxtArea').value],{type:'application/msword'}));a.download='pdf-text.doc';a.click();};
if($2('pdfTxtCopy'))$2('pdfTxtCopy').onclick=function(){copy2($2('pdfTxtArea').value);};
}

// ===== Extra daily tools (added 1 Jan 2027) — all run in the browser =====
function nRoman(n){if(!(n>0&&n<4000))return null;var t=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']],o='';t.forEach(function(p){while(n>=p[0]){o+=p[1];n-=p[0];}});return o;}
function nFromRoman(s){var m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},o=0;s=(s||'').toUpperCase().trim();if(!/^[IVXLCDM]+$/.test(s))return null;for(var i=0;i<s.length;i++){var c=m[s[i]],nx=m[s[i+1]]||0;o+=c<nx?-c:c;}return nRoman(o)===s?o:null;}
function nNumWords(n){n=Math.floor(Math.abs(+n));if(isNaN(n))return '';if(n===0)return 'Zero';var a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
function two(x){return x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');}
function three(x){return (Math.floor(x/100)?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?two(x%100):'');}
var scales=[[1e9,'Billion'],[1e6,'Million'],[1e3,'Thousand']],o='';
scales.forEach(function(s){var q=Math.floor(n/s[0]);if(q){o+=three(q)+' '+s[1]+' ';n%=s[0];}});
if(n)o+=three(n);return o.trim();}
function nLeap(y){return (y%4===0&&y%100!==0)||y%400===0;}
function nLove(a,b){a=(a||'').trim().toLowerCase();b=(b||'').trim().toLowerCase();if(!a||!b)return null;var s=a+b,h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%100000;return 40+(h%61);}
function nZakat(cash,gold,biz,debt){var total=Math.max(0,(+cash||0)+(+gold||0)+(+biz||0)-(+debt||0));return{total:total,zakat:total*0.025};}
function nDiscount(price,pct){return{sale:price*(1-pct/100),save:price*pct/100};}
function nGPA(rows){var pts=0,cr=0;rows.forEach(function(r){if(r[1]>0){pts+=r[0]*r[1];cr+=r[1];}});return cr?pts/cr:null;}
function nSci(expr){var e=(''+expr).toLowerCase().replace(/\^/g,'**').replace(/\bpi\b/g,'Math.PI').replace(/\be\b/g,'Math.E')
 .replace(/\b(sqrt|sin|cos|tan|log|ln|abs|round|floor|ceil)\s*\(/g,function(m,f){return 'Math.'+(f==='ln'?'log':f==='log'?'log10':f)+'(' ;});
 if(/[^0-9+\-*/().%\sMathPIsqrtincostanlogabeEflr]/.test(e))throw new Error('bad');
 var v=Function('"use strict";return('+e+')')();if(typeof v!=='number'||!isFinite(v))throw new Error('bad');return v;}
function nParsePages(str,count){var out=[];(str||'').split(',').forEach(function(p){p=p.trim();var m=p.match(/^(\d+)\s*-\s*(\d+)$/);
 if(m){for(var i=+m[1];i<=+m[2];i++)if(i>=1&&i<=count)out.push(i-1);}
 else if(/^\d+$/.test(p)){var i=+p;if(i>=1&&i<=count)out.push(i-1);}});return out;}
function nUsernames(name){name=(name||'user').toLowerCase().replace(/[^a-z0-9]/g,'')||'user';
 var suf=['official','daily','world','hub','zone','786','pk','the','real','mr','its','pro','life','vibes','x','07','01','2027','creative','digital'];
 return suf.map(function(s,i){return i%3===0?name+'.'+s:i%3===1?name+'_'+s:s+name;});}
function nBizNames(key){key=(key||'').trim();if(!key)return[];var k=key.charAt(0).toUpperCase()+key.slice(1);
 return [k+' Hub',k+' Zone',k+' Studio',k+' Solutions',k+' Mart',k+' Point',k+' Express',k+' World','The '+k+' Co',k+' Labs',k+' Works',k+' Plus',k+' Digital',k+' Store',k+' Services'];}
if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{nRoman:nRoman,nFromRoman:nFromRoman,nNumWords:nNumWords,nLeap:nLeap,nLove:nLove,nZakat:nZakat,nDiscount:nDiscount,nGPA:nGPA,nSci:nSci,nParsePages:nParsePages,nUsernames:nUsernames,nBizNames:nBizNames});}

if(typeof document!=='undefined'){
var G=function(id){return document.getElementById(id);};
function nCopy(t){if(navigator.clipboard)navigator.clipboard.writeText(t);}
function nDl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function nMoney(n){return (+n).toLocaleString(undefined,{maximumFractionDigits:2});}
function nPrint(title,body){var w=window.open('','_blank');w.document.write('<html><head><title>'+title+'</title><style>body{font-family:Arial;padding:40px;color:#17233b}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:10px;text-align:left}.tot{font-size:20px;font-weight:bold}</style></head><body>'+body+'<script>window.onload=function(){window.print()}<\/script></body></html>');w.document.close();}
function nEsc(s){return (''+(s||'')).replace(/&/g,'&amp;').replace(/</g,'&lt;');}

// JPG/PNG converter
if(G('nJpBtn'))G('nJpBtn').onclick=function(){var f=G('nJpFile').files[0];if(!f){G('nJpOut').textContent='Choose an image first.';return;}
 var img=new Image();img.onload=function(){var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;var x=c.getContext('2d');
 if(G('nJpFmt').value==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);}x.drawImage(img,0,0);
 c.toBlob(function(b){var ext=G('nJpFmt').value.split('/')[1].replace('jpeg','jpg');nDl('converted.'+ext,b);G('nJpOut').textContent='Done! Downloaded as '+ext.toUpperCase()+'.';},G('nJpFmt').value,0.92);};
 img.src=URL.createObjectURL(f);};
// Image to PDF
if(G('nImgPdfBtn'))G('nImgPdfBtn').onclick=async function(){var files=G('nImgPdfFiles').files;if(!files.length){G('nImgPdfOut').textContent='Choose images first.';return;}
 if(typeof PDFLib==='undefined'){G('nImgPdfOut').textContent='PDF library could not load. Check internet and refresh.';return;}
 G('nImgPdfOut').textContent='Making PDF...';try{var doc=await PDFLib.PDFDocument.create();
 for(var i=0;i<files.length;i++){var bmp=await createImageBitmap(files[i]);var c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;
  c.getContext('2d').drawImage(bmp,0,0);var jpg=await new Promise(function(r){c.toBlob(function(b){b.arrayBuffer().then(r);},'image/jpeg',0.9);});
  var emb=await doc.embedJpg(jpg);var page=doc.addPage([595,842]);var sc=Math.min(555/emb.width,802/emb.height);
  page.drawImage(emb,{x:(595-emb.width*sc)/2,y:(842-emb.height*sc)/2,width:emb.width*sc,height:emb.height*sc});}
 nDl('images.pdf',new Blob([await doc.save()],{type:'application/pdf'}));G('nImgPdfOut').textContent='Done! '+files.length+' image(s) saved as PDF.';
 }catch(e){G('nImgPdfOut').textContent='Could not make PDF from these images.';}};
// Split PDF
if(G('nSpBtn'))G('nSpBtn').onclick=async function(){var f=G('nSpFile').files[0];if(!f){G('nSpOut').textContent='Choose a PDF first.';return;}
 if(typeof PDFLib==='undefined'){G('nSpOut').textContent='PDF library could not load.';return;}
 try{var src=await PDFLib.PDFDocument.load(await f.arrayBuffer());var idx=nParsePages(G('nSpPages').value,src.getPageCount());
 if(!idx.length){G('nSpOut').textContent='Enter valid pages. This PDF has '+src.getPageCount()+' page(s).';return;}
 var out=await PDFLib.PDFDocument.create();var pages=await out.copyPages(src,idx);pages.forEach(function(p){out.addPage(p);});
 nDl('split.pdf',new Blob([await out.save()],{type:'application/pdf'}));G('nSpOut').textContent='Done! '+idx.length+' page(s) extracted and downloaded.';
 }catch(e){G('nSpOut').textContent='Could not split this PDF.';}};
// Rotate PDF
if(G('nRpBtn'))G('nRpBtn').onclick=async function(){var f=G('nRpFile').files[0];if(!f){G('nRpOut').textContent='Choose a PDF first.';return;}
 if(typeof PDFLib==='undefined'){G('nRpOut').textContent='PDF library could not load.';return;}
 try{var doc=await PDFLib.PDFDocument.load(await f.arrayBuffer());var deg=+G('nRpDeg').value;
 doc.getPages().forEach(function(p){p.setRotation(PDFLib.degrees((p.getRotation().angle+deg)%360));});
 nDl('rotated.pdf',new Blob([await doc.save()],{type:'application/pdf'}));G('nRpOut').textContent='Done! Rotated '+deg+'° and downloaded.';
 }catch(e){G('nRpOut').textContent='Could not rotate this PDF.';}};
// Word/text to PDF
if(G('nWpFile'))G('nWpFile').onchange=function(){var f=this.files[0];if(f)f.text().then(function(t){G('nWpText').value=t;});};
if(G('nWpBtn'))G('nWpBtn').onclick=async function(){var text=G('nWpText').value.trim();if(!text){G('nWpOut').textContent='Paste text or choose a .txt file first.';return;}
 if(typeof PDFLib==='undefined'){G('nWpOut').textContent='PDF library could not load.';return;}
 try{var doc=await PDFLib.PDFDocument.create();var font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
 var lines=[];text.split(/\n/).forEach(function(para){var words=para.split(/\s+/),line='';
  words.forEach(function(w){if(font.widthOfTextAtSize(line+' '+w,12)>515){lines.push(line);line=w;}else line=line?line+' '+w:w;});lines.push(line);});
 var page=doc.addPage([595,842]),y=790;
 lines.forEach(function(l){if(y<50){page=doc.addPage([595,842]);y=790;}
  page.drawText(l.replace(/[^\x20-\x7E]/g,'?'),{x:40,y:y,size:12,font:font});y-=18;});
 nDl('document.pdf',new Blob([await doc.save()],{type:'application/pdf'}));G('nWpOut').textContent='Done! PDF downloaded (text only, layout not kept).';
 }catch(e){G('nWpOut').textContent='Could not make the PDF.';}};
// Excel <-> CSV
if(G('nXlBtn'))G('nXlBtn').onclick=async function(){var f=G('nXlFile').files[0];if(!f){G('nXlOut').textContent='Choose a file first.';return;}
 if(typeof XLSX==='undefined'){G('nXlOut').textContent='Spreadsheet library could not load. Check internet and refresh.';return;}
 try{var wb=XLSX.read(await f.arrayBuffer());var ws=wb.Sheets[wb.SheetNames[0]];
 if(/\.csv$/i.test(f.name)){var out=XLSX.write(wb,{bookType:'xlsx',type:'array'});nDl('converted.xlsx',new Blob([out]));G('nXlOut').textContent='Done! CSV converted to Excel (.xlsx).';}
 else{var csv=XLSX.utils.sheet_to_csv(ws);nDl('converted.csv',new Blob([csv],{type:'text/csv'}));G('nXlOut').textContent='Done! Excel converted to CSV (first sheet).';}
 }catch(e){G('nXlOut').textContent='Could not convert this file.';}};
// Text to speech
if(G('nTtsBtn'))G('nTtsBtn').onclick=function(){var t=G('nTtsText').value.trim();if(!t){G('nTtsOut').textContent='Type some text first.';return;}
 if(!window.speechSynthesis){G('nTtsOut').textContent='Speech is not supported in this browser.';return;}
 speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.rate=+G('nTtsRate').value||1;speechSynthesis.speak(u);G('nTtsOut').textContent='Speaking...';};
if(G('nTtsStop'))G('nTtsStop').onclick=function(){if(window.speechSynthesis)speechSynthesis.cancel();};
// Speech to text
var nRec=null;
if(G('nSttBtn'))G('nSttBtn').onclick=function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){G('nSttOut').textContent='Speech recognition is not supported in this browser. Please use Chrome.';return;}
 if(nRec){nRec.stop();nRec=null;this.textContent='🎙️ Start Listening';return;}
 nRec=new SR();nRec.lang='en-US';nRec.interimResults=true;nRec.continuous=true;
 nRec.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';G('nSttText').value=t.trim();};
 nRec.onerror=function(){G('nSttOut').textContent='Microphone error. Please allow microphone permission.';};
 nRec.onend=function(){nRec=null;G('nSttBtn').textContent='🎙️ Start Listening';};
 nRec.start();this.textContent='⏹ Stop Listening';G('nSttOut').textContent='Listening... speak now.';};
if(G('nSttCopy'))G('nSttCopy').onclick=function(){nCopy(G('nSttText').value);};
// Generators
if(G('nUnBtn'))G('nUnBtn').onclick=function(){G('nUnOut').textContent=nUsernames(G('nUnName').value).join('\n');};
if(G('nUnCopy'))G('nUnCopy').onclick=function(){nCopy(G('nUnOut').textContent);};
if(G('nBnBtn'))G('nBnBtn').onclick=function(){var n=nBizNames(G('nBnKey').value);G('nBnOut').textContent=n.length?n.join('\n'):'Type a keyword first.';};
if(G('nBnCopy'))G('nBnCopy').onclick=function(){nCopy(G('nBnOut').textContent);};
// Invoice / receipt
if(G('nInvBtn'))G('nInvBtn').onclick=function(){var rows=G('nInvItems').value.split(/\n/).filter(Boolean),total=0,trs='';
 rows.forEach(function(r){var p=r.split(',');var name=(p[0]||'').trim(),qty=+p[1]||1,price=+p[2]||0;total+=qty*price;
  trs+='<tr><td>'+nEsc(name)+'</td><td>'+qty+'</td><td>'+nMoney(price)+'</td><td>'+nMoney(qty*price)+'</td></tr>';});
 G('nInvOut').textContent='Invoice total: '+nMoney(total);
 nPrint('Invoice','<h1>INVOICE #'+nEsc(G('nInvNo').value)+'</h1><p><b>From:</b> '+nEsc(G('nInvFrom').value)+'<br><b>Bill to:</b> '+nEsc(G('nInvTo').value)+'<br><b>Date:</b> '+new Date().toLocaleDateString()+'</p><table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>'+trs+'</table><p class="tot">Total: '+nMoney(total)+'</p>');};
if(G('nRcBtn'))G('nRcBtn').onclick=function(){var amt=+G('nRcAmt').value||0;
 G('nRcOut').textContent='Receipt for '+nMoney(amt)+' ready.';
 nPrint('Receipt','<h1>PAYMENT RECEIPT</h1><p><b>Date:</b> '+new Date().toLocaleDateString()+'</p><p>Received from <b>'+nEsc(G('nRcFrom').value)+'</b></p><p class="tot">Amount: '+nMoney(amt)+'</p><p>For: '+nEsc(G('nRcFor').value)+'</p><p>In words: '+nNumWords(amt)+' only</p><br><br><p>Signature: __________________</p>');};
// Signature
function nSigUpd(){var p=G('nSigPrev');if(p){p.textContent=G('nSigName').value||'Your Signature';p.style.fontFamily=G('nSigStyle').value;}}
if(G('nSigName')){G('nSigName').addEventListener('input',nSigUpd);G('nSigStyle').addEventListener('change',nSigUpd);}
if(G('nSigBtn'))G('nSigBtn').onclick=function(){var c=document.createElement('canvas');c.width=900;c.height=260;var x=c.getContext('2d');
 x.font='90px '+G('nSigStyle').value;x.fillStyle='#17233b';x.textAlign='center';x.fillText(G('nSigName').value||'Signature',450,160);
 c.toBlob(function(b){nDl('signature.png',b);},'image/png');};
// Favicon
if(G('nFavBtn'))G('nFavBtn').onclick=function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
 x.fillStyle=G('nFavBg').value;x.beginPath();x.roundRect(0,0,64,64,14);x.fill();
 x.fillStyle='#fff';x.font='bold 38px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(G('nFavText').value||'S',32,34);
 c.toBlob(function(b){nDl('favicon.png',b);G('nFavOut').textContent='Done! favicon.png downloaded.';},'image/png');};
// Developer generators
if(G('nMtBtn'))G('nMtBtn').onclick=function(){var t=nEsc(G('nMtTitle').value),d=nEsc(G('nMtDesc').value),u=nEsc(G('nMtUrl').value);
 G('nMtOut').textContent='<title>'+t+'</title>\n<meta name="description" content="'+d+'">\n<link rel="canonical" href="'+u+'">\n<meta property="og:title" content="'+t+'">\n<meta property="og:description" content="'+d+'">\n<meta property="og:url" content="'+u+'">\n<meta name="robots" content="index, follow">';};
if(G('nMtCopy'))G('nMtCopy').onclick=function(){nCopy(G('nMtOut').textContent);};
if(G('nRbBtn'))G('nRbBtn').onclick=function(){var u=(G('nRbUrl').value||'').replace(/\/$/,'');
 var txt='User-agent: *\n'+(G('nRbAllow').checked?'Allow: /':'Disallow: /')+(u?'\nSitemap: '+u+'/sitemap.xml':'')+'\n';
 G('nRbOut').textContent=txt;nDl('robots.txt',new Blob([txt],{type:'text/plain'}));};
if(G('nSmBtn'))G('nSmBtn').onclick=function(){var urls=G('nSmUrls').value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
 if(!urls.length){G('nSmOut').textContent='Paste at least one URL.';return;}
 var xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(function(u){return '  <url><loc>'+nEsc(u)+'</loc></url>';}).join('\n')+'\n</urlset>\n';
 G('nSmOut').textContent=xml;nDl('sitemap.xml',new Blob([xml],{type:'application/xml'}));};
if(G('nUrlEnc'))G('nUrlEnc').onclick=function(){G('nUrlOut').textContent=encodeURIComponent(G('nUrlText').value);};
if(G('nUrlDec'))G('nUrlDec').onclick=function(){try{G('nUrlOut').textContent=decodeURIComponent(G('nUrlText').value);}catch(e){G('nUrlOut').textContent='Invalid encoded text.';}};
if(G('nUrlCopy'))G('nUrlCopy').onclick=function(){nCopy(G('nUrlOut').textContent);};
if(G('nB64Enc'))G('nB64Enc').onclick=function(){G('nB64Out').textContent=btoa(unescape(encodeURIComponent(G('nB64Text').value)));};
if(G('nB64Dec'))G('nB64Dec').onclick=function(){try{G('nB64Out').textContent=decodeURIComponent(escape(atob(G('nB64Text').value.trim())));}catch(e){G('nB64Out').textContent='Invalid Base64 text.';}};
if(G('nB64Copy'))G('nB64Copy').onclick=function(){nCopy(G('nB64Out').textContent);};
if(G('nHashBtn'))G('nHashBtn').onclick=async function(){try{var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(G('nHashText').value));
 G('nHashOut').textContent=Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
 }catch(e){G('nHashOut').textContent='Hash not supported in this browser.';}};
if(G('nHashCopy'))G('nHashCopy').onclick=function(){nCopy(G('nHashOut').textContent);};
if(G('nUuidBtn'))G('nUuidBtn').onclick=function(){G('nUuidOut').textContent=crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:(r&0x3|0x8)).toString(16);});};
if(G('nUuidCopy'))G('nUuidCopy').onclick=function(){nCopy(G('nUuidOut').textContent);};
// Lorem
if(G('nLoremBtn'))G('nLoremBtn').onclick=function(){var base='Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
 var n=Math.min(20,Math.max(1,+G('nLoremN').value||3)),out=[];for(var i=0;i<n;i++)out.push(base);G('nLoremOut').textContent=out.join('\n\n');};
if(G('nLoremCopy'))G('nLoremCopy').onclick=function(){nCopy(G('nLoremOut').textContent);};
// Pomodoro + countdown
var nPomT=null,nPomLeft=1500;
function nPomShow(){var m=Math.floor(nPomLeft/60),s=nPomLeft%60;G('nPomDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
function nPomRun(sec,label){clearInterval(nPomT);nPomLeft=sec;nPomShow();G('nPomOut').textContent=label+' started.';
 nPomT=setInterval(function(){nPomLeft--;nPomShow();if(nPomLeft<=0){clearInterval(nPomT);G('nPomOut').textContent='Time up! '+(label==='Focus'?'Take a 5 minute break.':'Back to focus.');
  try{var ctx=new(window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator();o.frequency.value=880;o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.6);}catch(e){}}},1000);}
if(G('nPomStart'))G('nPomStart').onclick=function(){nPomRun(1500,'Focus');};
if(G('nPomBreak'))G('nPomBreak').onclick=function(){nPomRun(300,'Break');};
if(G('nPomReset'))G('nPomReset').onclick=function(){clearInterval(nPomT);nPomLeft=1500;nPomShow();};
var nCdT=null;
if(G('nCdBtn'))G('nCdBtn').onclick=function(){var target=new Date(G('nCdDate').value);if(isNaN(target)){G('nCdOut').textContent='Pick a date first.';return;}
 clearInterval(nCdT);var name=G('nCdName').value||'Event';
 function tick(){var diff=target-new Date();if(diff<=0){G('nCdOut').textContent=name+' is here! 🎉';clearInterval(nCdT);return;}
  var d=Math.floor(diff/864e5),h=Math.floor(diff/36e5)%24,m=Math.floor(diff/6e4)%60,s=Math.floor(diff/1e3)%60;
  G('nCdOut').textContent=name+' in: '+d+' days, '+h+' hours, '+m+' minutes, '+s+' seconds';}
 tick();nCdT=setInterval(tick,1000);};
// Fun
if(G('nDiceBtn'))G('nDiceBtn').onclick=function(){var n=Math.min(10,Math.max(1,+G('nDiceN').value||1)),faces=['⚀','⚁','⚂','⚃','⚄','⚅'],out=[],sum=0;
 for(var i=0;i<n;i++){var r=1+Math.floor(Math.random()*6);out.push(faces[r-1]);sum+=r;}
 G('nDiceOut').textContent=out.join(' ')+'  (Total: '+sum+')';};
if(G('nCoinBtn'))G('nCoinBtn').onclick=function(){G('nCoinOut').textContent=Math.random()<0.5?'🪙 Heads!':'🪙 Tails!';};
if(G('nWheelBtn'))G('nWheelBtn').onclick=function(){var items=G('nWheelItems').value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
 if(items.length<2){G('nWheelOut').textContent='Add at least 2 choices.';return;}
 var i=0,spins=18+Math.floor(Math.random()*10);
 var t=setInterval(function(){G('nWheelOut').textContent='🎡 '+items[i%items.length];i++;
  if(i>spins){clearInterval(t);G('nWheelOut').textContent='🏆 Winner: '+items[Math.floor(Math.random()*items.length)];}},90);};
if(G('nLoveBtn'))G('nLoveBtn').onclick=function(){var v=nLove(G('nLoveA').value,G('nLoveB').value);
 G('nLoveOut').textContent=v===null?'Enter both names.':('❤️ '+v+'% — '+(v>85?'Perfect match!':v>70?'Great match!':v>55?'Good match!':'Keep smiling!')+' (just for fun)');};
// Calculators
if(G('nZakBtn'))G('nZakBtn').onclick=function(){var r=nZakat(G('nZakCash').value,G('nZakGold').value,G('nZakBiz').value,G('nZakDebt').value);
 G('nZakOut').textContent='Total zakatable wealth: '+nMoney(r.total)+'\nZakat (2.5%): '+nMoney(r.zakat);};
if(G('nSalBtn'))G('nSalBtn').onclick=function(){var m=+G('nSalAmt').value||0,d=+G('nSalDays').value||26,h=+G('nSalHrs').value||8;
 G('nSalOut').textContent='Yearly: '+nMoney(m*12)+'\nMonthly: '+nMoney(m)+'\nWeekly: '+nMoney(m*12/52)+'\nDaily: '+nMoney(m/d)+'\nHourly: '+nMoney(m/d/h);};
if(G('nDisBtn'))G('nDisBtn').onclick=function(){var r=nDiscount(+G('nDisPrice').value||0,+G('nDisPct').value||0);
 G('nDisOut').textContent='Sale price: '+nMoney(r.sale)+'\nYou save: '+nMoney(r.save);};
if(G('nGpaBtn'))G('nGpaBtn').onclick=function(){var rows=G('nGpaRows').value.split(/\n/).filter(Boolean).map(function(r){var p=r.split(',');return[+p[0]||0,+p[1]||0];});
 var g=nGPA(rows);G('nGpaOut').textContent=g===null?'Enter grade points and credit hours, e.g. 4.0, 3':'Your GPA: '+g.toFixed(2);};
if(G('nSciBtn'))G('nSciBtn').onclick=function(){try{G('nSciOut').textContent='= '+nSci(G('nSciExpr').value);}catch(e){G('nSciOut').textContent='Invalid expression. Try: sqrt(144) + 2^3';}};
if(G('nBinDec'))G('nBinDec').onclick=function(){var v=parseInt(G('nBinVal').value,10);G('nBinOut').textContent=isNaN(v)?'Enter a decimal number.':v+' in binary = '+v.toString(2);};
if(G('nBinBin'))G('nBinBin').onclick=function(){var v=G('nBinVal').value.trim();G('nBinOut').textContent=/^[01]+$/.test(v)?v+' in decimal = '+parseInt(v,2):'Enter a binary number (only 0 and 1).';};
if(G('nRomBtn'))G('nRomBtn').onclick=function(){var v=G('nRomVal').value.trim();
 if(/^\d+$/.test(v)){var r=nRoman(+v);G('nRomOut').textContent=r?v+' = '+r:'Enter a number from 1 to 3999.';}
 else{var n=nFromRoman(v);G('nRomOut').textContent=n?v.toUpperCase()+' = '+n:'Enter a valid number or Roman numeral.';}};
if(G('nNwBtn'))G('nNwBtn').onclick=function(){var v=G('nNwVal').value;G('nNwOut').textContent=v===''? 'Enter a number.':nNumWords(v)+' only';};
if(G('nNwCopy'))G('nNwCopy').onclick=function(){nCopy(G('nNwOut').textContent);};
if(G('nLeapBtn'))G('nLeapBtn').onclick=function(){var y=+G('nLeapYear').value;G('nLeapOut').textContent=y?(y+' is '+(nLeap(y)?'a leap year (366 days).':'not a leap year (365 days).')):'Enter a year.';};
// Info / tests
if(G('nIpBtn'))G('nIpBtn').onclick=function(){G('nIpOut').textContent='Checking...';
 fetch('https://api.ipify.org?format=json').then(function(r){return r.json();}).then(function(d){G('nIpOut').textContent='Your public IP address: '+d.ip;})
 .catch(function(){G('nIpOut').textContent='Could not check IP. Check your internet.';});};
if(G('nScrBtn'))G('nScrBtn').onclick=function(){G('nScrOut').textContent=
 'Screen resolution: '+screen.width+' × '+screen.height+'\nBrowser window: '+window.innerWidth+' × '+window.innerHeight+
 '\nDevice pixel ratio: '+window.devicePixelRatio+'\nLanguage: '+navigator.language+'\nPlatform: '+(navigator.userAgentData?navigator.userAgentData.platform:navigator.platform)+
 '\nOnline: '+(navigator.onLine?'Yes':'No');};
if(G('nKbOut'))G('nKbOut').addEventListener('keydown',function(e){e.preventDefault();this.textContent='Key: '+e.key+'  |  Code: '+e.code;});
var nCpsCount=0,nCpsEnd=0;
if(G('nCpsBtn'))G('nCpsBtn').onclick=function(){var now=Date.now();
 if(now>nCpsEnd){nCpsCount=1;nCpsEnd=now+5000;G('nCpsOut').textContent='Go! Clicks: 1';
  setTimeout(function(){G('nCpsOut').textContent='Time up! '+nCpsCount+' clicks in 5 seconds = '+(nCpsCount/5).toFixed(1)+' CPS';},5000);}
 else{nCpsCount++;G('nCpsOut').textContent='Clicks: '+nCpsCount;}};
var nReactState='idle',nReactT0=0,nReactTimer=null;
if(G('nReactBtn'))G('nReactBtn').onclick=function(){var b=this;
 if(nReactState==='idle'||nReactState==='done'){nReactState='wait';b.style.background='#dc2626';b.textContent='Wait for green...';
  nReactTimer=setTimeout(function(){nReactState='go';nReactT0=Date.now();b.style.background='#16a34a';b.textContent='CLICK!';},1200+Math.random()*3000);}
 else if(nReactState==='wait'){clearTimeout(nReactTimer);nReactState='idle';b.style.background='#0b1f3a';b.textContent='Too soon! Click to try again';}
 else if(nReactState==='go'){var ms=Date.now()-nReactT0;nReactState='done';b.style.background='#0b1f3a';b.textContent='Click to try again';
  G('nReactOut').textContent='Your reaction time: '+ms+' ms'+(ms<200?' — very fast! ⚡':ms<300?' — good!':' — keep practicing!');}};
// Text extras
if(G('nRepBtn'))G('nRepBtn').onclick=function(){var n=Math.min(1000,Math.max(1,+G('nRepN').value||1));
 G('nRepOut').textContent=Array(n).fill(G('nRepText').value).join(' ');};
if(G('nRepCopy'))G('nRepCopy').onclick=function(){nCopy(G('nRepOut').textContent);};
if(G('nRevBtn'))G('nRevBtn').onclick=function(){G('nRevOut').textContent=G('nRevText').value.split('').reverse().join('');};
if(G('nRevCopy'))G('nRevCopy').onclick=function(){nCopy(G('nRevOut').textContent);};
}
