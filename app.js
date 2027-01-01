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
