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
function calcEMI(p,annualRate,months){if(!(p>0&&months>0&&annualRate>=0))return null;var r=annualRate/1200,emi=r===0?p/months:p*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1);return{emi:Math.round(emi*100)/100,total:Math.round(emi*months*100)/100,interest:Math.round((emi*months-p)*100)/100};}
function randomInt(min,max){min=Math.ceil(min);max=Math.floor(max);if(max<min)return null;return min+Math.floor(Math.random()*(max-min+1));}
function hexToRgb(hex){var m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return null;var n=parseInt(m[1],16);return{r:n>>16&255,g:n>>8&255,b:n&255};}
// PDF to Excel: EK hi sheet (Sheet1), lekin column alag alag — PDF table jaisay.
// Sari PDF ke sab pages usi ek sheet mein aate hain, Page 1/Page 2 wali alag sheets nahi banti.
// Convert mein koi text ya digit remove nahi hota: har item ka har character (numbers, commas,
// decimal, %, dates, symbols, leading zeros) apne column ke cell mein jata hai. Sirf Excel file
// mein ja hi na sakne wale invisible control characters hataye jate hain, printable text/digit kabhi nahi.
function pdfCleanItems(items){
 return (items||[]).filter(function(it){return it&&it.str!==undefined&&it.str!==null&&''+it.str!=='';})
  .map(function(it){return{str:pdfExcelCleanText(it.str),x:+it.x||0,y:+it.y||0,width:+it.width||0,height:+it.height||0,dir:it.dir||''};})
  .filter(function(it){return it.str!=='';})
  .sort(function(a,b){return (b.y-a.y)||(a.x-b.x);});
}
function pdfItemsToLines(items){
 var clean=pdfCleanItems(items),lines=[];
 clean.forEach(function(it){
  if(!it.str.trim()){ // sirf space wala item: line na banao, lekin alfaaz ke darmiyan space yaad rakho
   if(lines.length)lines[lines.length-1].items.push(it);
   return;
  }
  var line=lines.length?lines[lines.length-1]:null;
  var tol=line?Math.max(2.5,Math.min(it.height||10,line.height||10)*0.45):0;
  if(line&&Math.abs(it.y-line.y)<=tol){line.items.push(it);if(it.height>line.height)line.height=it.height;}
  else lines.push({y:it.y,height:it.height||10,items:[it]});
 });
 return lines;
}
// Column boundaries seekho: table mein har row ke column ke darmiyan gap
// taqreeban ek hi x jagah par bar bar aata hai (chahe gap chhota hi ho, jaise
// Num | Qty). Aisi dohrai jane wali jagah = pakka column boundary.
function pdfLearnBoundaries(rawLines){
 var clusters=[];
 (rawLines||[]).forEach(function(line,li){
  var items=line.items.filter(function(it){return it.str.trim();})
   .slice().sort(function(a,b){return a.x-b.x;});
  for(var i=1;i<items.length;i++){
   var prev=items[i-1],it=items[i];
   var prevEnd=prev.x+(prev.width||prev.str.trim().length*(prev.height||10)*0.5);
   var gap=it.x-prevEnd;
   if(gap<-3||gap>40)continue;
   if(/^[.,;:!?%\)\]\/]/.test(it.str.trim()))continue;
   var mid=(prevEnd+it.x)/2,found=null;
   for(var j=0;j<clusters.length;j++)if(Math.abs(clusters[j].mid-mid)<=10){found=clusters[j];break;}
   if(found){found.sum+=mid;found.lines[li]=1;found.mid=found.sum/Object.keys(found.lines).length;}
   else{var c={mid:mid,sum:mid,lines:{}};c.lines[li]=1;clusters.push(c);}
  }
 });
 return clusters.filter(function(c){return Object.keys(c.lines).length>=3;})
  .map(function(c){return c.mid;}).sort(function(a,b){return a-b;});
}
// Ek line ko table ke cells mein todo: bara horizontal gap = naya column,
// chhota word-gap = usi cell mein space. 2+ spaces/tabs bhi column separator hain.
function pdfLineToSegments(line,boundaries){
 var rtl=line.items.filter(function(it){return it.dir==='rtl';}).length>line.items.length/2;
 var parts=line.items.slice().sort(function(a,b){return rtl?(b.x-a.x):(a.x-b.x);});
 var segments=[],cur=null,prev=null;
 function startSeg(text,it,segX,segEnd){cur={text:text,x:(segX===undefined?it.x:segX),
  end:(segEnd===undefined?it.x+(it.width||text.length*(it.height||10)*0.5):segEnd)};segments.push(cur);}
 var spaceBefore=false;
 parts.forEach(function(it){
  var raw=it.str;
  if(!raw.trim()){spaceBefore=true;return;} // space item ki width poora column gap hoti hai; prev bana to gap zero ho jata hai aur Num Qty chipak jate hain
  // Ek hi item ke andar 2+ spaces/tabs = column separator; har hisse ki x jagah
  // item ki width mein us ke character position ke hisab se andaza lagao.
  var trimmed=raw.trim(),pieces=[],mm,re=/[^\s]+(?: [^\s]+)*/g;
  while((mm=re.exec(trimmed))!==null){
   var frac=trimmed.length?mm.index/trimmed.length:0;
   var wfrac=trimmed.length?mm[0].length/trimmed.length:1;
   var itemW=it.width||trimmed.length*(it.height||10)*0.5;
   pieces.push({text:mm[0],x:it.x+frac*itemW,end:it.x+(frac+wfrac)*itemW});}
  pieces.forEach(function(pc,pi){
   var piece=pc.text;
   if(!cur){startSeg(piece,it,pc.x,pc.end);prev=it;spaceBefore=false;return;}
   if(pi>0){startSeg(piece,it,pc.x,pc.end);prev=it;spaceBefore=false;return;} // ek hi item ke andar 2+ spaces = naya column
   var gap=null;
   if(prev){var prevW=prev.width||prev.str.trim().length*(prev.height||10)*0.5;
    gap=rtl?(prev.x-(it.x+(it.width||0))):(it.x-(prev.x+prevW));}
   var glued=/^[.,;:!?%\)\]\/]/.test(piece)||/[\(\[\{\$€£¥\/\-]$/.test(cur.text);
   var close=gap!==null&&gap<Math.max(1,(it.height||10)*0.12);
   var bigGap=gap!==null&&gap>Math.max(9,(it.height||10)*0.9);
   // Seekhi hui column boundary ke paar wala item = naya column, gap chhota ho tab bhi.
   var crosses=false;
   if(boundaries&&prev){var prevC=prev.x+(prev.width||0)/2,itC=it.x+(it.width||0)/2;
    crosses=boundaries.some(function(b){return (prevC<b&&itC>=b)||(prevC>=b&&itC<b);});}
   // Do number chipke hue hon (Num 16887 | Qty 540.00) to chhota gap bhi column hai.
   var numCol=gap!==null&&gap>=1.5&&/[\d]$/.test(cur.text)&&/^[\d]/.test(piece);
   if((bigGap||crosses||numCol)&&!glued){startSeg(piece,it,pc.x,pc.end);}
   else{
    var explicitSpace=spaceBefore||/^\s/.test(raw)||(prev&&/\s$/.test(prev.str));
    cur.text+=((!glued&&!close&&(explicitSpace||gap===null||gap>0))?' ':'')+piece;
    cur.x=Math.min(cur.x,pc.x);cur.end=Math.max(cur.end,pc.end);
   }
   prev=it;spaceBefore=false;
  });
 });
 return{segments:segments,rtl:rtl};
}
// Kabhi PDF do column ko ek hi chipka hua number bana deta hai, jaise
// Num 16887 + Qty 1,000.00 = "168871,000.00" (comma ghalat jagah par).
// Aisi surat mein wohi prefix bar bar aata hai — usi se split seekho.
// Koi digit remove nahi hota, sirf do column mein bant jata hai.
function pdfSplitGluedSegments(allLines){
 var cand=[];
 allLines.forEach(function(l){l.segments.forEach(function(sg){
  if(/^\d[\d,]*\.\d{2}$/.test(sg.text)){
   var intPart=sg.text.split('.')[0],groups=intPart.split(',');
   var invalid=groups.length>1&&(groups[0].length>3||groups.slice(1).some(function(g){return g.length!==3;}));
   if(invalid||intPart.replace(/,/g,'').length>=7)cand.push({line:l,seg:sg,invalid:invalid});}});});
 if(cand.length<3)return;
 var best=null;
 for(var L=3;L<=9;L++){
  var counts={},matched=0,invalidMatched=0;
  cand.forEach(function(c){var t=c.seg.text;
   if(/^\d+$/.test(t.slice(0,L))&&/^\d{1,3}(,\d{3})*\.\d{2}$/.test(t.slice(L))){
    matched++;if(c.invalid)invalidMatched++;
    var p=t.slice(0,L);counts[p]=(counts[p]||0)+1;}});
  Object.keys(counts).forEach(function(p){
   if(counts[p]>=3&&(invalidMatched>=2||counts[p]>=matched*0.8)&&counts[p]>=matched*0.6&&(!best||counts[p]>best.count))
    best={L:L,prefix:p,count:counts[p]};});
 }
 if(!best)return;
 var ranges=[];
 cand.forEach(function(c){var t=c.seg.text;
  if(t.slice(0,best.L)!==best.prefix||!/^\d{1,3}(,\d{3})*\.\d{2}$/.test(t.slice(best.L)))return;
  var idx=c.line.segments.indexOf(c.seg),w=c.seg.end-c.seg.x,cut=c.seg.x+w*best.L/t.length;
  ranges.push({x:c.seg.x,end:c.seg.end,cut:cut});
  c.line.segments.splice(idx,1,
   {text:t.slice(0,best.L),x:c.seg.x,end:cut},
   {text:t.slice(best.L),x:cut,end:c.seg.end});});
 // Header bhi chipka ho sakta hai: NumQty -> Num | Qty (usi column jagah par ho to).
 allLines.forEach(function(l){for(var i=0;i<l.segments.length;i++){var sg=l.segments[i];
  var m=sg.text.match(/^([A-Z][a-z]+)([A-Z][a-z]+)$/);
  if(m&&ranges.some(function(r){return sg.x<r.end&&sg.end>r.x;})){
   var w=sg.end-sg.x,cut=sg.x+w*m[1].length/sg.text.length;
   var cuts=ranges.map(function(r){return r.cut;}).sort(function(a,b){return a-b;});
   var med=cuts[Math.floor(cuts.length/2)];
   if(med>sg.x+4&&med<sg.end-4)cut=med; // header ka cut data column wali jagah par
   l.segments.splice(i,1,{text:m[1],x:sg.x,end:cut},{text:m[2],x:cut,end:sg.end});i++;}}});
}
// Kabhi PDF poori row ek hi item mein bhejta hai: "16887 540.00" ya header
// "Num Qty" — darmiyan sirf ek space. Aisi row ek hi Excel cell ban jati thi.
// Agar aisi space wali numeric rows bar bar ayen (table ki pehchan) to har
// number ko us ke apne asal column mein bant do: 16887 | 540.00, Num | Qty.
// Aam jumlay (Sales by Customer Detail) nahi tootte, koi digit remove nahi hota.
function pdfSplitSpacedSegments(allLines){
 var NUM=/^-?[$€£¥]?\d[\d,]*(\.\d+)?%?$/;
 var HEADER={num:1,number:1,qty:1,quantity:1,date:1,amount:1,balance:1,debit:1,credit:1,
  rate:1,price:1,total:1,item:1,code:1,name:1,customer:1,description:1,unit:1,weight:1,
  tax:1,discount:1,ref:1,reference:1,id:1,sr:1,no:1,account:1,invoice:1,type:1,
  status:1,city:1,phone:1};
 function tokensOf(text){
  var toks=[],re=/\S+/g,m;
  while((m=re.exec(text))!==null)toks.push({text:m[0],index:m.index});
  return toks;
 }
 function analyse(sg){
  var toks=tokensOf(sg.text);
  if(toks.length<2)return null;
  var run=0;
  for(var i=toks.length-1;i>=0;i--){
   if(!NUM.test(toks[i].text))break;
   run++;
  }
  if(run<2)return null;
  var numeric=toks.slice(toks.length-run);
  var hasDecimal=numeric.some(function(t){return /[.,]\d/.test(t.text);});
  // Poora segment number ho to integer Qty bhi chalega; text ke baad walay
  // number tabhi column hain jab un mein decimal/comma wala amount ho
  // (December 1 - 25, 2026 jaisi title line is se nahi toot ti).
  if(run<toks.length&&!hasDecimal)return null;
  return{toks:toks,run:run};
 }
 function isHeader(sg){
  var toks=tokensOf(sg.text);
  return toks.length>=2&&toks.length<=4&&
   toks.every(function(t){return HEADER[t.text.toLowerCase().replace(/[^a-z]/g,'')];});
 }
 var cand=[],headers=[];
 allLines.forEach(function(l){l.segments.forEach(function(sg){
  var a=analyse(sg);
  if(a)cand.push({line:l,seg:sg,info:a});
  else if(isHeader(sg))headers.push({line:l,seg:sg});
 });});
 if(!cand.length)return;
 // Table ki pehchan: ya to aisi rows bar bar ayen, ya upar Num Qty jaisa
 // header ho jo in rows ki jagah par ho. Ek akeli numeric line nahi tootti.
 var ranges=cand.map(function(c){return{x:c.seg.x,end:c.seg.end};});
 var headerNear=headers.some(function(h){
  return ranges.some(function(r){return h.seg.x<r.end+20&&h.seg.end>r.x-20;});});
 if(cand.length<3&&!headerNear)return;
 var runCounts={},modeRun=0,modeCount=0;
 cand.forEach(function(c){
  runCounts[c.info.run]=(runCounts[c.info.run]||0)+1;
  if(runCounts[c.info.run]>modeCount){modeCount=runCounts[c.info.run];modeRun=c.info.run;}
 });
 function splitSeg(sg,parts){ // parts: [{text,index}] asal text mein position ke sath
  var width=sg.end-sg.x;
  if(!(width>0))width=Math.max(60,sg.text.length*6);
  var out=[],prevX=-Infinity;
  parts.forEach(function(p,i){
   var x=sg.x+width*(p.index/sg.text.length);
   var end=sg.x+width*((p.index+p.text.length)/sg.text.length);
   // Column clustering ko alag jagah chahiye: hisse boht qareeb hon to
   // doosre hisse ko thora aage rakho taake woh pehle column mein na mile.
   if(x<prevX+16)x=prevX+16;
   if(end<x+12)end=x+12;
   out.push({text:p.text,x:x,end:end});
   prevX=x;
  });
  return out;
 }
 cand.forEach(function(c){
  var toks=c.info.toks,prefixCount=toks.length-c.info.run,parts=[];
  if(prefixCount>0){
   var prefixText=c.seg.text.slice(0,toks[prefixCount].index).trim();
   if(prefixText)parts.push({text:prefixText,index:0});
  }
  toks.slice(prefixCount).forEach(function(t){parts.push(t);});
  c.out=splitSeg(c.seg,parts);
  var idx=c.line.segments.indexOf(c.seg);
  if(idx>=0)c.line.segments.splice.apply(c.line.segments,[idx,1].concat(c.out));
 });
 // Header bhi usi tarah alag column mein: "Num Qty" -> Num | Qty.
 // Sirf tab jab header ke hisse data column jitne hon aur jagah bhi wahi ho,
 // taake Distribution 2 / Sales by Customer Detail jaisi title na toote.
 headers.forEach(function(h){
  var toks=tokensOf(h.seg.text);
  if(toks.length!==modeRun)return;
  if(!ranges.some(function(r){return h.seg.x<r.end+20&&h.seg.end>r.x-20;}))return;
  // Header ke hisse data column wali asal jagah par rakho: "Num Qty" ki
  // apni width data se chhoti hoti hai, warna Qty header ek column mein aur
  // Qty data doosre column mein chala jata hai.
  var aligned=toks.map(function(t,i){
   var xs=[],ends=[];
   cand.forEach(function(c){
    if(c.info.run!==modeRun||!c.out)return;
    var part=c.out[c.out.length-modeRun+i];
    if(part){xs.push(part.x);ends.push(part.end);}
   });
   xs.sort(function(a,b){return a-b;});ends.sort(function(a,b){return a-b;});
   var med=function(arr){return arr.length?arr[Math.floor(arr.length/2)]:h.seg.x;};
   return{text:t.text,x:med(xs),end:Math.max(med(ends),med(xs)+12)};
  });
  var idx=h.line.segments.indexOf(h.seg);
  if(idx>=0)h.line.segments.splice.apply(h.line.segments,[idx,1].concat(aligned));
 });
}
// Header ke mutabiq data: jab PDF mein Num | Qty jaisa header mile to columns
// header ki jagah se bante hain, andazay wali clustering se nahi. Is se header
// ek item ("Num Qty") ho ya data ek item ("16887 540.00") ho, phir bhi Num
// apne column mein aur Qty apne column mein jata hai — head ke neeche wohi data.
function pdfHeaderDrivenRows(allLines){
 var KNOWN={date:1,type:1,num:1,number:1,name:1,customer:1,memo:1,description:1,
  qty:1,quantity:1,price:1,rate:1,amount:1,balance:1,debit:1,credit:1,total:1,
  item:1,code:1,unit:1,weight:1,tax:1,discount:1,ref:1,reference:1,id:1,sr:1,
  no:1,account:1,invoice:1,status:1,city:1,phone:1,sales:1,paid:1,due:1,
  opening:1,closing:1,particulars:1,details:1,product:1,service:1,address:1,
  email:1,vat:1,gst:1,subtotal:1,received:1,payment:1,method:1,terms:1,
  project:1,employee:1,department:1,designation:1,salary:1,allowance:1,
  deduction:1,net:1,gross:1,basic:1,present:1,absent:1,leave:1,late:1,
  marks:1,grade:1,subject:1,class:1,roll:1,section:1,gender:1,age:1};
 var PHRASE={'sales price':1,'unit price':1,'total amount':1,'customer name':1,
  'invoice number':1,'invoice no':1,'due date':1,'payment method':1,
  'account name':1,'item name':1,'product name':1,'employee name':1,
  'roll no':1,'sr no':1,'serial no':1,'phone number':1,'net amount':1,
  'gross amount':1,'opening balance':1,'closing balance':1};
 var NUM=/^-?[$€£¥]?\d[\d,]*(\.\d+)?%?$/;
 function toks(text){var out=[],re=/\S+/g,m;
  while((m=re.exec(text))!==null)out.push({text:m[0],index:m.index});return out;}
 function norm(t){return t.toLowerCase().replace(/[^a-z]/g,'');}
 function isKnownSeg(sg){var ts=toks(sg.text);
  return ts.length>0&&ts.length<=3&&ts.every(function(t){return KNOWN[norm(t.text)];});}
 function segParts(sg){
  var ts=toks(sg.text),width=Math.max(10,sg.end-sg.x);
  return ts.map(function(t){var x=sg.x+width*(t.index/Math.max(1,sg.text.length));
   return{text:t.text,x:x,end:x+width*(t.text.length/Math.max(1,sg.text.length))};});
 }
 // Header line dhoondo: known header alfaaz, aur us ke baad numeric data rows.
 var best=null;
 allLines.forEach(function(line,li){
  var known=0,total=0;
  line.segments.forEach(function(sg){toks(sg.text).forEach(function(t){
   total++;if(KNOWN[norm(t.text)])known++;});});
  if(known<2||total===0||known/total<0.6)return;
  var dataRows=0,numericRows=0;
  for(var j=li+1;j<Math.min(allLines.length,li+40);j++){
   var segs=allLines[j].segments;
   // Ek hi segment mein do number ("16887 540.00") bhi data row hai,
   // warna pehle page ka header reject ho kar baad wala header chun liya
   // jata tha aur pehle page ki rows title samajh kar ek cell mein reh jati theen.
   var spacedNumeric=segs.some(function(sg){
    return toks(sg.text).filter(function(t){return NUM.test(t.text);}).length>=2;});
   if(segs.length>=2||spacedNumeric)dataRows++;
   if(segs.some(function(sg){return toks(sg.text).some(function(t){return NUM.test(t.text);});}))numericRows++;
  }
  if(dataRows<3||numericRows<3)return;
  // Sab se pehla qualifying header chuno: report har page par header dohrata
  // hai, baad walay header ko chunne se pehle pages ki rows title ban jati hain.
  if(!best)best={index:li,score:known*10+dataRows};
 });
 if(!best)return null;
 var headerLine=allLines[best.index];
 // Data rows mein aam tor par kitne segments hain — header split ka faisla is se.
 var segCounts={};
 for(var j=best.index+1;j<Math.min(allLines.length,best.index+40);j++){
  var n=allLines[j].segments.length;segCounts[n]=(segCounts[n]||0)+1;}
 var modeSegs=0,modeN=0;
 Object.keys(segCounts).forEach(function(k){
  if(segCounts[k]>modeN){modeN=segCounts[k];modeSegs=+k;}});
 var cols=[];
 headerLine.segments.slice().sort(function(a,b){return a.x-b.x;}).forEach(function(sg){
  var ts=toks(sg.text);
  var canSplit=ts.length>=2&&ts.length<=4&&
   ts.every(function(t){return KNOWN[norm(t.text)];})&&
   !PHRASE[sg.text.trim().toLowerCase()];
  // "Num Qty" split karo jab data mein header segments se zyada hisse hon,
  // ya header akela segment ho. "Sales Price" jaisa phrase ek hi column rahe.
  if(canSplit&&(headerLine.segments.length===1||modeSegs>headerLine.segments.length)){
   segParts(sg).forEach(function(p){cols.push(p);});
  }else cols.push({text:sg.text,x:sg.x,end:sg.end});
 });
 if(cols.length<2)return null;
 cols.sort(function(a,b){return a.x-b.x;});
 // Har column ki had: padosi header centers ke darmiyan wali jagah.
 cols.forEach(function(c){c.center=(c.x+c.end)/2;});
 cols.forEach(function(c,i){
  c.left=i===0?-Infinity:(cols[i-1].center+c.center)/2;
  c.right=i===cols.length-1?Infinity:(c.center+cols[i+1].center)/2;
 });
 function colForStart(x){
  var idx=0;cols.forEach(function(c,i){if(x>=c.left)idx=i;});return idx;
 }
 function bestCol(sg,used){
  var bestI=0,bestScore=-Infinity;
  cols.forEach(function(c,i){
   var overlap=Math.min(sg.end,c.right)-Math.max(sg.x,c.left);
   var score=overlap;
   if(Math.abs(sg.x-c.x)<=12)score+=40;          // head ke start ke neeche
   if(Math.abs(sg.end-c.end)<=12)score+=25;      // right-aligned number
   if(sg.x>=c.left&&sg.x<c.right)score+=20;
   if(used&&used[i])score-=100000;               // ek row ke do hisse, do column
   if(score>bestScore){bestScore=score;bestI=i;}
  });
  return bestI;
 }
 function expandNumeric(sg){
  // Ek segment mein do number aur woh do header column mein phaila ho:
  // "16887 540.00" -> 16887 | 540.00 (head ke mutabiq).
  var ts=toks(sg.text);
  if(ts.length<2)return[sg];
  var numeric=ts.filter(function(t){return NUM.test(t.text);});
  if(numeric.length<2)return[sg];
  // Title/date line ("December 1 - 25, 2026") na toote: text ke sath walay
  // number tabhi column hain jab aakhir mein decimal wala amount ho.
  var run=0;
  for(var ri=ts.length-1;ri>=0;ri--){if(!NUM.test(ts[ri].text))break;run++;}
  if(run<2)return[sg];
  if(run<ts.length&&!ts.slice(ts.length-run).some(function(t){return /[.,]\d/.test(t.text);}))
   return[sg];
  var parts=segParts(sg);
  var mapped=parts.map(function(p){return colForStart((p.x+p.end)/2);});
  // Do number ek segment mein hon to hamesha alag hisso mein todo, chahe
  // jagah ka andaza dono ko ek hi column mein dikhaye. Column assignment
  // (sharePenalty) unhein alag column mein rakhega — do number ek cell
  // mein kabhi nahi.
  return parts;
 }
 var headerKey=cols.map(function(c){return norm(c.text);}).join('|');
 var rows=[];
 allLines.forEach(function(line,li){
  var row=cols.map(function(){return '';});
  var lineKey=line.segments.map(function(sg){return norm(sg.text);}).join('|');
  var lineToks=[];
  line.segments.forEach(function(sg){toks(sg.text).forEach(function(t){lineToks.push(norm(t.text));});});
  if(li===best.index||lineToks.join('|')===headerKey){
   cols.forEach(function(c,i){row[i]=c.text;});
   rows.push(row);return;
  }
  if(li<best.index){
   // Title line poori ek cell mein (Sales by Customer Detail toote nahi),
   // us column mein jahan se line shuru hoti hai.
   var titleSegs=line.segments.slice().sort(function(a,b){return a.x-b.x;});
   if(titleSegs.length){
    var tidx=colForStart(titleSegs[0].x);
    row[tidx]=titleSegs.map(function(sg){return sg.text;}).join(' ');
   }
   rows.push(row);return;
  }
  var segs=[];
  line.segments.slice().sort(function(a,b){return a.x-b.x;}).forEach(function(sg){
   expandNumeric(sg).forEach(function(p){segs.push(p);});
  });
  if(segs.length===1){
   var only=segs[0],idx1=colForStart(only.x);
   row[idx1]=only.text;rows.push(row);return;
  }
  // Tartib barqarar rakh kar behtareen column assignment: ABC FSD jaisay do
  // alfaaz ek hi Customer column mein rahen, Num/Qty/Amount agay na dhakelen.
  function segCost(sg,c){
   var overlap=Math.min(sg.end,c.right)-Math.max(sg.x,c.left);
   var cost=-overlap;
   if(Math.abs(sg.x-c.x)<=12)cost-=40;
   if(Math.abs(sg.end-c.end)<=12)cost-=25;
   if(sg.x>=c.left&&sg.x<c.right)cost-=20;
   cost+=Math.abs((sg.x+sg.end)/2-c.center)*0.15;
   return cost;
  }
  // Do number ek hi cell mein kabhi nahi: Num 16887 aur Qty 540.00 qareeb
  // hon aur Qty header door ho tab bhi woh alag column hain (head ke mutabiq).
  // Sirf jagah ke andazay par dono A column mein chipak jate thay.
  function isNumericSeg(sg){
   var ts=toks(sg.text);
   return ts.length>0&&ts.every(function(t){
    return NUM.test(t.text)||/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(t.text);});
  }
  var INF=1e18,dp=[],back=[];
  segs.forEach(function(sg,i){
   dp.push([]);back.push([]);
   cols.forEach(function(c,j){
    if(i===0){dp[i][j]=segCost(sg,c);back[i][j]=-1;return;}
    var bestV=INF,bestK=-1;
    var sharePenalty=(isNumericSeg(sg)&&isNumericSeg(segs[i-1]))?100000:90;
    for(var k=0;k<=j;k++){
     var v=dp[i-1][k]+segCost(sg,c)+(k===j?sharePenalty:0);
     if(v<bestV){bestV=v;bestK=k;}
    }
    dp[i][j]=bestV;back[i][j]=bestK;
   });
  });
  var assign=[],lastJ=0;
  for(var j2=1;j2<cols.length;j2++)
   if(dp[segs.length-1][j2]<dp[segs.length-1][lastJ])lastJ=j2;
  for(var i2=segs.length-1;i2>=0;i2--){assign[i2]=lastJ;lastJ=back[i2][lastJ];}
  segs.forEach(function(sg,i3){
   var idx=assign[i3];
   row[idx]=row[idx]?(row[idx]+' '+sg.text):sg.text;
  });
  rows.push(row);
 });
 return rows;
}
// Akhri safety-net: koi bhi cell jismein do number space se jude hon
// ("16887 540.00", "16887 1,000.00") woh do alag column mein bant jaye,
// chahe upar wali kisi bhi stage se woh ek cell mein reh gaya ho.
// Sirf tab jab aisi rows bar bar ayen (table ki pehchan) ya sath wala
// cell khali ho; title/date/customer line nahi tootti, digit remove nahi hota.
function pdfSplitNumericCells(rows){
 var NUM=/^-?[$€£¥]?\d[\d,]*(\.\d+)?%?$/;
 function numericRun(text){
  var toks=(''+text).trim().split(/\s+/).filter(Boolean);
  if(toks.length<2)return null;
  var run=0;
  for(var i=toks.length-1;i>=0;i--){if(!NUM.test(toks[i]))break;run++;}
  if(run<2)return null;
  var numeric=toks.slice(toks.length-run);
  var hasDecimal=numeric.some(function(t){return /[.,]\d/.test(t);});
  if(run<toks.length&&!hasDecimal)return null;
  return{toks:toks,run:run};
 }
 var candRows=0;
 rows.forEach(function(r){if(r.some(function(c){return numericRun(c);}))candRows++;});
 if(candRows<3)return rows;
 return rows.map(function(r){
  var out=r.slice();
  for(var ci=0;ci<out.length;ci++){
   var info=numericRun(out[ci]);
   if(!info)continue;
   var prefix=info.toks.slice(0,info.toks.length-info.run).join(' ');
   var numeric=info.toks.slice(info.toks.length-info.run);
   var parts=(prefix?[prefix]:[]).concat(numeric);
   // Pehla hissa isi cell mein, baqi aglay khali cells mein; jagah na ho
   // to row ke akhir mein naye column jod do (koi digit ghayab nahi hota).
   out[ci]=parts[0];
   for(var k=1;k<parts.length;k++){
    var target=ci+k;
    while(target>=out.length)out.push('');
    if(out[target]==='')out[target]=parts[k];
    else out.splice(target,0,parts[k]);
   }
   ci+=parts.length-1;
  }
  return out;
 });
}
// Sab pages ki lines ko ek hi table (rows x columns) mein badlo.
function pdfPagesToTableRows(pages){
 var rawLines=[];
 (pages||[]).forEach(function(items){pdfItemsToLines(items).forEach(function(line){rawLines.push(line);});});
 var boundaries=pdfLearnBoundaries(rawLines);
 var allLines=rawLines.map(function(line){return pdfLineToSegments(line,boundaries);});
 pdfSplitGluedSegments(allLines);
 pdfSplitSpacedSegments(allLines);
 allLines=allLines.filter(function(l){return l.segments.length;});
 if(!allLines.length)return[];
 var headerRows=pdfHeaderDrivenRows(allLines);
 if(headerRows&&headerRows.length)return pdfSplitNumericCells(headerRows);
 var rtlLines=allLines.filter(function(l){return l.rtl;}).length>allLines.length/2;
 // Column ki jagah un lines se seekho jin mein 2+ cells hain (asal table lines).
 var candidates=[];
 allLines.forEach(function(l){if(l.segments.length>1)l.segments.forEach(function(sg){candidates.push(sg);});});
 if(!candidates.length)candidates=allLines[0].segments;
 candidates=candidates.slice().sort(function(a,b){return a.x-b.x;});
 var cols=[];
 candidates.forEach(function(sg){
  var found=null;
  for(var i=0;i<cols.length;i++){var c=cols[i];
   var overlap=Math.min(sg.end,c.maxEnd)-Math.max(sg.x,c.minX);
   if(Math.abs(sg.x-c.minX)<=10||(Math.abs(sg.end-c.maxEnd)<=10&&sg.x<c.maxEnd-2)||overlap>=Math.min(12,(sg.end-sg.x)*0.5)){found=c;break;}}
  if(found){
   // Column ki had mehdood rakho: ek lamba text (customer ka naam) column ko itna
   // na phaila de ke paas wala column (Qty) usi mein mil jaye.
   found.minX=Math.min(found.minX,Math.max(sg.x,found.anchorMin-15));
   found.maxEnd=Math.max(found.maxEnd,Math.min(sg.end,found.anchorEnd+15));}
  else cols.push({minX:sg.x,maxEnd:sg.end,anchorMin:sg.x,anchorEnd:sg.end});
 });
 cols.sort(function(a,b){return a.minX-b.minX;});
 function colIndex(sg){
  var best=0,bestScore=Infinity;
  cols.forEach(function(c,i){
   var overlap=Math.min(sg.end,c.maxEnd)-Math.max(sg.x,c.minX);
   var score=overlap>0?-overlap:Math.min(Math.abs(sg.x-c.minX),Math.abs(sg.end-c.maxEnd));
   // Jo segment kisi column ke bilkul start se shuru ho woh usi column ka hai,
   // chahe lambi title line aage walay column tak phaili ho (Sales by Customer
   // Detail Num walay column mein rahe, Qty walay mein na jaye).
   if(!rtlLines&&Math.abs(sg.x-c.minX)<=10)score-=10000;
   if(score<bestScore){bestScore=score;best=i;}});
  return rtlLines?(cols.length-1-best):best;
 }
 var rows=[];
 allLines.forEach(function(l){
  var row=[];for(var i=0;i<cols.length;i++)row.push('');
  l.segments.forEach(function(sg){
   var idx=colIndex(sg);
   row[idx]=row[idx]?(row[idx]+' '+sg.text):sg.text; // ek column ke do hisse: dono mehfooz, space se jod do
  });
  // Excel ek cell mein 32,767 characters se zyada nahi rakhta; lamba cell agli row ke
  // usi column mein continue karo taake akhir ka text/digit cut na ho.
  var extra=[];
  row=row.map(function(cell,ci){
   while(cell.length>32000){var cont=[];for(var j=0;j<cols.length;j++)cont.push('');
    cont[ci]=cell.slice(32000,64000);extra.push(cont);cell=cell.slice(0,32000);}
   return cell;});
  rows.push(row);extra.forEach(function(r){rows.push(r);});
 });
 return pdfSplitNumericCells(rows);
}
function pdfItemsToTableRows(items){return pdfPagesToTableRows([items]);}
// Excel file khud banao (valid .xlsx / OOXML), kisi bahar ki library par depend na karo.
// Pehle SheetJS writeFile se bani file kuch Excel/mobile apps mein open hi nahi hoti thi.
// Har cell TEXT (inlineStr) hai: 00123, 1,234.56, date, 50%, =SUM sab bilkul waisay hi rehte hain.
// Sirf woh invisible characters hat-te hain jo Excel file (XML) mein ja hi nahi sakte
// (control chars, lone surrogates, U+FFFE/U+FFFF) — printable text/digit kabhi remove nahi hota.
function pdfExcelCleanText(s){
 s=''+(s===undefined||s===null?'':s);
 var out='';
 for(var i=0;i<s.length;i++){
  var c=s.charCodeAt(i);
  if(c===0x0D){out+='\n';if(s.charCodeAt(i+1)===0x0A)i++;continue;}
  if(c===0x09||c===0x0A){out+=s[i];continue;}
  if(c<0x20||c===0xFFFE||c===0xFFFF)continue;
  if(c>=0xD800&&c<=0xDBFF){ // high surrogate: jodi ho to rakho, akela ho to hatao
   var d=s.charCodeAt(i+1);
   if(d>=0xDC00&&d<=0xDFFF){out+=s[i]+s[i+1];i++;}
   continue;}
  if(c>=0xDC00&&c<=0xDFFF)continue; // akela low surrogate
  out+=s[i];
 }
 return out;
}
function pdfExcelXmlEsc(s){
 return pdfExcelCleanText(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;');
}
function pdfExcelColName(n){ // 0 -> A, 25 -> Z, 26 -> AA
 var name='';n=n+1;
 while(n>0){var m=(n-1)%26;name=String.fromCharCode(65+m)+name;n=Math.floor((n-1)/26);}
 return name;
}
var pdfExcelCrcTable=null;
function pdfExcelCrc32(bytes){
 if(!pdfExcelCrcTable){pdfExcelCrcTable=[];
  for(var n=0;n<256;n++){var c=n;
   for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);
   pdfExcelCrcTable[n]=c>>>0;}}
 var crc=0xFFFFFFFF;
 for(var i=0;i<bytes.length;i++)crc=pdfExcelCrcTable[(crc^bytes[i])&0xFF]^(crc>>>8);
 return (crc^0xFFFFFFFF)>>>0;
}
// Bina compression ke ZIP (stored) — .xlsx ek ZIP hi hota hai, Excel/LibreOffice dono kholte hain.
function pdfExcelZipStore(files){ // files: [{name, data:Uint8Array}]
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 function u16(v){return [v&0xFF,(v>>>8)&0xFF];}
 function u32(v){return [v&0xFF,(v>>>8)&0xFF,(v>>>16)&0xFF,(v>>>24)&0xFF];}
 var dosDate=((2027-1980)<<9)|(1<<5)|1,dosTime=0;
 files.forEach(function(f){
  var nameBytes=enc.encode(f.name),crc=pdfExcelCrc32(f.data),size=f.data.length;
  var local=[].concat(u32(0x04034B50),u16(20),u16(0x0800),u16(0),u16(dosTime),u16(dosDate),
   u32(crc),u32(size),u32(size),u16(nameBytes.length),u16(0));
  chunks.push(new Uint8Array(local),nameBytes,f.data);
  var cen=[].concat(u32(0x02014B50),u16(20),u16(20),u16(0x0800),u16(0),u16(dosTime),u16(dosDate),
   u32(crc),u32(size),u32(size),u16(nameBytes.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset));
  central.push(new Uint8Array(cen),nameBytes);
  offset+=local.length+nameBytes.length+size;
 });
 var centralSize=central.reduce(function(m,c){return m+c.length;},0);
 var end=new Uint8Array([].concat(u32(0x06054B50),u16(0),u16(0),u16(files.length),
  u16(files.length),u32(centralSize),u32(offset),u16(0)));
 var all=chunks.concat(central,[end]);
 var total=all.reduce(function(m,c){return m+c.length;},0),out=new Uint8Array(total),pos=0;
 all.forEach(function(c){out.set(c,pos);pos+=c.length;});
 return out;
}
// Rows (array of arrays) -> valid .xlsx bytes, EK hi sheet: Sheet1.
function buildPdfExcelXlsx(rowsIn){
 var MAXROWS=1048576,MAXCOLS=16384,MAXCELL=32767;
 var rows=(rowsIn&&rowsIn.length?rowsIn:[['(no text found)']]).map(function(r){
  return (r||[]).map(function(c){return pdfExcelCleanText(c);});});
 // Excel ki had se zyada column hon to baqi text akhri column mein jod do (remove kuch nahi).
 rows=rows.map(function(r){
  if(r.length<=MAXCOLS)return r;
  var head=r.slice(0,MAXCOLS-1);head.push(r.slice(MAXCOLS-1).join(' '));return head;});
 // Lamba cell agli row ke usi column mein continue karo taake akhir ka text cut na ho.
 var split=[];
 rows.forEach(function(r){
  var extra=[];
  var row=r.map(function(cell,ci){
   while(cell.length>MAXCELL){var cont=[];for(var j=0;j<r.length;j++)cont.push('');
    cont[ci]=cell.slice(MAXCELL,MAXCELL*2);extra.push(cont);cell=cell.slice(0,MAXCELL);}
   return cell;});
  split.push(row);extra.forEach(function(x){split.push(x);});});
 rows=split;
 if(rows.length>MAXROWS){ // had se zyada rows: baqi text akhri row mein jod do
  var tail=rows.slice(MAXROWS-1),last=tail[0].slice();
  tail.slice(1).forEach(function(r){r.forEach(function(c,ci){
   if(c)last[ci]=last[ci]?(last[ci]+'\n'+c):c;});});
  rows=rows.slice(0,MAXROWS-1);rows.push(last);}
 var totalCols=rows.reduce(function(m,r){return Math.max(m,r.length);},1);
 var widths=[];
 for(var ci=0;ci<totalCols;ci++){
  // Professional width: aam data ke hisab se, ek lambi title line
  // (Accrual Basis Sales by Customer Detail) poora column A chaura na kare.
  var lens=rows.map(function(r){return (r[ci]||'').length;})
   .filter(function(n){return n>0;}).sort(function(a,b){return a-b;});
  var typical=lens.length?(lens.length<=3?lens[lens.length-1]
   :lens[Math.floor(0.9*(lens.length-1))]):10;
  widths.push(Math.max(12,Math.min(34,typical+2)));}
 var colsXml='<cols>'+widths.map(function(w,i){
  return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>';}).join('')+'</cols>';
 var rowsXml=rows.map(function(r,ri){
  var cells='';
  r.forEach(function(cell,ci){
   if(cell==='')return; // khali cell likhne ki zaroorat nahi, jagah phir bhi wahi rehti hai
   cells+='<c r="'+pdfExcelColName(ci)+(ri+1)+'" t="inlineStr" s="1"><is><t xml:space="preserve">'
    +pdfExcelXmlEsc(cell)+'</t></is></c>';});
  return '<row r="'+(ri+1)+'">'+cells+'</row>';}).join('');
 var sheetXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<dimension ref="A1:'+pdfExcelColName(totalCols-1)+rows.length+'"/>'
  +'<sheetViews><sheetView workbookViewId="0"/></sheetViews>'
  +'<sheetFormatPr defaultRowHeight="15"/>'+colsXml
  +'<sheetData>'+rowsXml+'</sheetData></worksheet>';
 var workbookXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
  +'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
  +'<workbookPr/><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="12000" windowHeight="8000"/></bookViews>'
  +'<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>';
 var contentTypes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
  +'<Default Extension="xml" ContentType="application/xml"/>'
  +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
  +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
  +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
  +'</Types>';
 var rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
  +'</Relationships>';
 var wbRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
  +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
  +'</Relationships>';
 var stylesXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>'
  +'<fills count="2"><fill><patternFill patternType="none"/></fill>'
  +'<fill><patternFill patternType="gray125"/></fill></fills>'
  +'<borders count="1"><border/></borders>'
  +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  +'<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
  +'<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>'
  +'<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 var enc=new TextEncoder();
 return pdfExcelZipStore([
  {name:'[Content_Types].xml',data:enc.encode(contentTypes)},
  {name:'_rels/.rels',data:enc.encode(rels)},
  {name:'xl/workbook.xml',data:enc.encode(workbookXml)},
  {name:'xl/_rels/workbook.xml.rels',data:enc.encode(wbRels)},
  {name:'xl/worksheets/sheet1.xml',data:enc.encode(sheetXml)},
  {name:'xl/styles.xml',data:enc.encode(stylesXml)}
 ]);
}
if(typeof module!=='undefined'&&module.exports){module.exports={countWords:countWords,textStats:textStats,genPassword:genPassword,calcAge:calcAge,calcBMI:calcBMI,pctOf:pctOf,pctChange:pctChange,convertUnit:convertUnit,convertCase:convertCase,dedupeLines:dedupeLines,formatJSON:formatJSON,calcEMI:calcEMI,randomInt:randomInt,hexToRgb:hexToRgb,pdfItemsToTableRows:pdfItemsToTableRows,pdfPagesToTableRows:pdfPagesToTableRows,buildPdfExcelXlsx:buildPdfExcelXlsx,pdfExcelCleanText:pdfExcelCleanText};}

if(typeof document!=='undefined'){
var $=function(id){return document.getElementById(id);};
function robustCopy(t){t=''+(t||'');if(!t.trim())return Promise.resolve(false);
 if(navigator.clipboard&&window.isSecureContext!==false)return navigator.clipboard.writeText(t).then(function(){return true;}).catch(function(){return fallbackCopy(t);});
 return Promise.resolve(fallbackCopy(t));}
function fallbackCopy(t){try{var ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok;}catch(e){return false;}}
window.__robustCopy=robustCopy;
function copyText(t){return robustCopy(t);}
function download(name,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();}
// Search + category filter
var search=$('toolSearch');
function filterTools(){var q=(search.value||'').toLowerCase(),cat=document.querySelector('.cats button.active').dataset.cat;
var shown=0;document.querySelectorAll('.card').forEach(function(c){var show=(cat==='all'||c.dataset.cat===cat)&&c.textContent.toLowerCase().indexOf(q)>-1;c.style.display=show?'':'none';if(show)shown++;});var tc=$('toolCount');if(tc)tc.textContent='Showing '+shown+' tool'+(shown===1?'':'s');}
if(search)search.addEventListener('input',filterTools);
document.querySelectorAll('.cats button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.cats button').forEach(function(x){x.classList.remove('active');});b.classList.add('active');filterTools();});});
// Word / character counter
function updCount(){var s=textStats($('wcText').value);$('wcWords').textContent=s.words;$('wcChars').textContent=s.chars;$('wcNoSpace').textContent=s.charsNoSpace;$('wcSent').textContent=s.sentences;$('wcLines').textContent=s.lines;
var c=$('ccText');if(c&&document.activeElement!==c){} }
if($('wcText')){$('wcText').addEventListener('input',updCount);updCount();}
function updCC(){var s=textStats($('ccText').value);$('ccChars').textContent=s.chars;$('ccNoSpace').textContent=s.charsNoSpace;$('ccWords').textContent=s.words;}
if($('ccText')){$('ccText').addEventListener('input',updCC);updCC();}
// Password
if($('pwBtn'))$('pwBtn').onclick=function(){var len=Math.min(64,Math.max(4,+$('pwLen').value||16));$('pwLen').value=len;var p=genPassword(len,{upper:$('pwUpper').checked,numbers:$('pwNum').checked,symbols:$('pwSym').checked});$('pwOut').textContent=p;};
if($('pwCopy'))$('pwCopy').onclick=function(){copyText($('pwOut').textContent);this.textContent='Copied!';var b=this;setTimeout(function(){b.textContent='Copy Password';},1500);};
// Age
if($('ageBtn'))$('ageBtn').onclick=function(){var a=calcAge($('ageDob').value);$('ageOut').textContent=a?('Age: '+a.years+' years, '+a.months+' months, '+a.days+' days\nTotal days lived: '+a.totalDays.toLocaleString()+'  |  Total weeks: '+a.totalWeeks.toLocaleString()):'Please enter a valid date of birth.';};
// BMI
if($('bmiBtn'))$('bmiBtn').onclick=function(){var r=calcBMI(+$('bmiKg').value,+$('bmiCm').value);$('bmiOut').textContent=r?('Your BMI is '+r.bmi+' — '+r.category):'Please enter valid weight and height.';};
// Percentage
if($('pctBtn'))$('pctBtn').onclick=function(){if($('pctP').value===''||$('pctN').value===''){$('pctOut').textContent='Enter both numbers first.';return;}var p=+$('pctP').value,n=+$('pctN').value;$('pctOut').textContent=p+'% of '+n+' = '+pctOf(p,n);};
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
if($('dupDl'))$('dupDl').onclick=function(){if(!$('dupText').value.trim()){$('dupOut').textContent='Paste some lines first.';return;}download('unique-lines.txt',$('dupText').value);};
// JSON
if($('jsonBtn'))$('jsonBtn').onclick=function(){var r=formatJSON($('jsonText').value);$('jsonText').value=r.ok?r.text:$('jsonText').value;$('jsonOut').textContent=r.ok?'Valid JSON — formatted above.':r.text;};
if($('jsonCopy'))$('jsonCopy').onclick=function(){copyText($('jsonText').value);};
if($('jsonDl'))$('jsonDl').onclick=function(){var r=formatJSON($('jsonText').value);if(!r.ok){$('jsonOut').textContent=r.text+' Fix it before downloading.';return;}download('formatted.json',r.text);};
// Color picker
function updColor(){var hex=$('colorIn').value,rgb=hexToRgb(hex);$('colorSwatch').style.background=hex;$('colorOut').textContent='HEX: '+hex.toUpperCase()+(rgb?'\nRGB: rgb('+rgb.r+', '+rgb.g+', '+rgb.b+')':'');}
if($('colorIn')){$('colorIn').addEventListener('input',updColor);updColor();}
if($('colorCopy'))$('colorCopy').onclick=function(){copyText($('colorIn').value.toUpperCase());};
// EMI
if($('emiBtn'))$('emiBtn').onclick=function(){var r=calcEMI(+$('emiP').value,+$('emiRate').value,+$('emiMonths').value);$('emiOut').textContent=r?('Monthly payment (EMI): '+r.emi.toLocaleString()+'\nTotal payment: '+r.total.toLocaleString()+'\nTotal interest: '+r.interest.toLocaleString()):'Please enter valid loan details.';};
// Image compressor / resizer
var imgObj=null;
if($('imgFile'))$('imgFile').onchange=function(){var f=this.files[0];if(!f)return;var img=new Image();img.onload=function(){imgObj=img;$('imgInfo').textContent='Original: '+img.width+' × '+img.height+' px, '+(f.size/1024).toFixed(1)+' KB';$('imgW').value=img.width;};img.onerror=function(){$('imgInfo').textContent='Could not read this image. Try a JPG or PNG file.';};img.src=URL.createObjectURL(f);};
if($('imgBtn'))$('imgBtn').onclick=function(){if(!imgObj){$('imgInfo').textContent='Please choose an image first.';return;}var w=+$('imgW').value||imgObj.width,h=Math.round(imgObj.height*w/imgObj.width),q=(+$('imgQ').value||80)/100;var c=document.createElement('canvas');c.width=w;c.height=h;var cx=c.getContext('2d');cx.fillStyle='#ffffff';cx.fillRect(0,0,w,h);cx.drawImage(imgObj,0,0,w,h);c.toBlob(function(blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='compressed-image.jpg';a.click();$('imgInfo').textContent='Downloaded: '+w+' × '+h+' px, '+(blob.size/1024).toFixed(1)+' KB';},'image/jpeg',q);};
// QR code (uses QRCode library loaded from CDN)
if($('qrBtn'))$('qrBtn').onclick=function(){var t=$('qrText').value.trim();$('qrOut').innerHTML='';if(!t){$('qrOut').textContent='Enter text or a link first.';return;}if(typeof QRCode==='undefined'){$('qrOut').textContent='QR library could not load. Check your internet and refresh.';return;}new QRCode($('qrOut'),{text:t,width:220,height:220,correctLevel:QRCode.CorrectLevel.M});};
if($('qrDl'))$('qrDl').onclick=function(){var img=$('qrOut').querySelector('img'),cv=$('qrOut').querySelector('canvas');if(!img&&!cv){$('qrOut').textContent='Generate a QR code first, then download.';return;}var a=document.createElement('a');a.href=img&&img.src?img.src:(cv?cv.toDataURL():'');if(a.href){a.download='qr-code.png';a.click();}};
// Stopwatch / timer
var swStart=0,swElapsed=0,swTimer=null;
function fmt(ms){var s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);}
if($('swStart')){$('swStart').onclick=function(){if(swTimer)return;swStart=Date.now()-swElapsed;swTimer=setInterval(function(){swElapsed=Date.now()-swStart;$('swDisplay').textContent=fmt(swElapsed);},100);};
$('swStop').onclick=function(){clearInterval(swTimer);swTimer=null;};
$('swReset').onclick=function(){clearInterval(swTimer);swTimer=null;swElapsed=0;$('swDisplay').textContent='00:00.0';};}
var tmTimer=null;
if($('tmStart')){$('tmStart').onclick=function(){var total=(+$('tmMin').value||0)*60+(+$('tmSec').value||0);if(total<=0){$('tmDisplay').textContent='Set minutes or seconds first';return;}clearInterval(tmTimer);var end=Date.now()+total*1000;tmTimer=setInterval(function(){var left=Math.max(0,end-Date.now());$('tmDisplay').textContent=fmt(left);if(left<=0){clearInterval(tmTimer);$('tmDisplay').textContent='00:00.0 — Time up!';try{var ctx=new (window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator();o.frequency.value=880;o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.6);}catch(e){}}},100);};
$('tmStop').onclick=function(){clearInterval(tmTimer);};}
// Random number
if($('randBtn'))$('randBtn').onclick=function(){var r=randomInt(+$('randMin').value,+$('randMax').value);$('randOut').textContent=r===null?'Enter a valid minimum and maximum (maximum must be equal or greater).':'Random number: '+r;};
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
function copy2(t){return window.__robustCopy?window.__robustCopy(t):Promise.resolve(false);}
// Hashtag generator
if($2('hashBtn'))$2('hashBtn').onclick=function(){var h=genHashtags($2('hashTopic').value);$2('hashOut').textContent=h.length?h.join(' '):'Enter a topic first, e.g. travel Pakistan';};
if($2('hashCopy'))$2('hashCopy').onclick=function(){copy2($2('hashOut').textContent);};
// Caption generator
if($2('capBtn'))$2('capBtn').onclick=function(){$2('capOut').textContent=genCaptions($2('capTopic').value,$2('capMood').value).join('\n\n');};
if($2('capCopy'))$2('capCopy').onclick=function(){copy2($2('capOut').textContent);};
// Calculator
if($2('calcBtn'))$2('calcBtn').onclick=function(){if($2('calcA').value===''||$2('calcB').value===''){$2('calcOut').textContent='Enter both numbers first.';return;}var r=calcBasic($2('calcA').value,$2('calcOp').value,$2('calcB').value);$2('calcOut').textContent=r===null?'Cannot divide by zero.':($2('calcA').value+' '+$2('calcOp').value+' '+$2('calcB').value+' = '+r);};
// Currency converter (live rates, open.er-api.com, no key)
if($2('curBtn'))$2('curBtn').onclick=function(){var from=$2('curFrom').value,to=$2('curTo').value,amt=+$2('curAmt').value;if(!(amt>0)){$2('curOut').textContent='Enter an amount above zero.';return;}$2('curOut').textContent='Loading live rate...';fetch('https://open.er-api.com/v6/latest/'+from).then(function(r){return r.json();}).then(function(d){if(d&&d.rates&&d.rates[to]){$2('curOut').textContent=amt+' '+from+' = '+(amt*d.rates[to]).toFixed(2)+' '+to+'\nRate date: '+(d.time_last_update_utc||'today')+' (live market rate, bank rate may differ)';}else{$2('curOut').textContent='Rate not available right now. Try again.';}}).catch(function(){$2('curOut').textContent='Could not load live rate. Check internet and try again.';});};
// Date calculator
if($2('dateBtn'))$2('dateBtn').onclick=function(){var r=dateDiff($2('dateA').value,$2('dateB').value);$2('dateOut').textContent=r?('Difference: '+r.days+' days = '+r.weeks+' weeks = '+r.months+' months = '+r.years+' years'):'Enter both dates.';};
if($2('dateAddBtn'))$2('dateAddBtn').onclick=function(){if($2('dateDays').value===''){$2('dateOut').textContent='Enter how many days to add (use minus to subtract).';return;}var r=addDays($2('dateA').value,+$2('dateDays').value);$2('dateOut').textContent=r?('Result date: '+r):'Enter a start date.';};
// Time zone converter
if($2('tzBtn'))$2('tzBtn').onclick=function(){try{
 var v=$2('tzTime').value;if(!v)throw new Error('empty');
 var m=v.match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);if(!m)throw new Error('bad');
 var from=$2('tzFrom').value,to=$2('tzTo').value;
 // Entered time is wall-clock time in the From zone: find the UTC instant that shows that wall time there.
 var guess=Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);
 var parts=new Intl.DateTimeFormat('en-US',{timeZone:from,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(guess));
 var o={};parts.forEach(function(x){o[x.type]=+x.value;});
 var shown=Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second);
 var d=new Date(guess-(shown-guess));
 var fmt=function(tz){return new Intl.DateTimeFormat('en-GB',{timeZone:tz,dateStyle:'medium',timeStyle:'short'}).format(d);};
 $2('tzOut').textContent=from+': '+fmt(from)+'\n'+to+': '+fmt(to);
}catch(e){$2('tzOut').textContent='Enter date/time and choose time zones.';}};
// Typing speed test
var typeStart=null;
if($2('typeText'))$2('typeText').addEventListener('input',function(){if(!typeStart&&this.value.length===1)typeStart=Date.now();var target=$2('typeTarget').textContent,typed=this.value,correct=0;for(var i=0;i<typed.length;i++)if(typed[i]===target[i])correct++;var sec=typeStart?(Date.now()-typeStart)/1000:0;$2('typeOut').textContent='Speed: '+wpm(correct,sec)+' WPM | Accuracy: '+(typed.length?Math.round(correct/typed.length*100):100)+'% | Time: '+sec.toFixed(0)+'s';if(typed.length>=target.length)$2('typeOut').textContent+=' — Finished!';});
if($2('typeReset'))$2('typeReset').onclick=function(){$2('typeText').value='';typeStart=null;$2('typeOut').textContent='Start typing the text above.';};
// Resume builder (print / save as PDF)
if($2('resBtn'))$2('resBtn').onclick=function(){var esc=function(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');};var html='<html><head><title>Resume</title><style>body{font-family:Arial;margin:40px;color:#17233b}h1{color:#0b1f3a;margin:0}h2{color:#f97316;border-bottom:2px solid #f97316;padding-bottom:4px}</style></head><body><h1>'+esc($2('resName').value)+'</h1><p>'+esc($2('resTitle').value)+'<br>'+esc($2('resContact').value)+'</p><h2>Summary</h2><p>'+esc($2('resSummary').value)+'</p><h2>Experience</h2><p>'+esc($2('resExp').value).replace(/\n/g,'<br>')+'</p><h2>Education</h2><p>'+esc($2('resEdu').value).replace(/\n/g,'<br>')+'</p><h2>Skills</h2><p>'+esc($2('resSkills').value)+'</p></body></html>';if(!$2('resName').value.trim()){alert('Enter your name first.');return;}var w=window.open('','_blank');if(!w){alert('Pop-up blocked. Please allow pop-ups for this site, then try again.');return;}w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);};
// Merge PDF (pdf-lib from CDN, files stay in browser)
if($2('pdfBtn'))$2('pdfBtn').onclick=function(){var files=$2('pdfFiles').files;if(files.length<2){$2('pdfOut').textContent='Choose 2 or more PDF files first.';return;}if(typeof PDFLib==='undefined'){$2('pdfOut').textContent='PDF library could not load. Check internet and refresh.';return;}$2('pdfOut').textContent='Merging...';(async function(){try{var merged=await PDFLib.PDFDocument.create();for(var i=0;i<files.length;i++){var bytes=await files[i].arrayBuffer();var doc=await PDFLib.PDFDocument.load(bytes);var pages=await merged.copyPages(doc,doc.getPageIndices());pages.forEach(function(p){merged.addPage(p);});}var out=await merged.save();var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'application/pdf'}));a.download='merged.pdf';a.click();$2('pdfOut').textContent='Done! '+files.length+' PDFs merged and downloaded.';}catch(e){$2('pdfOut').textContent='Could not merge. Make sure files are valid PDFs.';}})();};
// PDF to text (pdf.js from CDN, honest: text only, layout not kept)
if($2('pdfTxtBtn'))$2('pdfTxtBtn').onclick=function(){var f=$2('pdfTxtFile').files[0];if(!f){$2('pdfTxtOut').textContent='Choose a PDF file first.';return;}if(typeof pdfjsLib==='undefined'){$2('pdfTxtOut').textContent='PDF library could not load. Check internet and refresh.';return;}$2('pdfTxtOut').textContent='Reading PDF...';f.arrayBuffer().then(function(buf){return pdfjsLib.getDocument({data:buf}).promise;}).then(async function(pdf){var text='';for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i);var tc=await page.getTextContent();var items=tc.items.filter(function(it){return typeof it.str==='string';}).map(function(it){return{str:it.str,x:it.transform[4],y:it.transform[5],width:it.width||0,height:it.height||Math.abs(it.transform[3])||0,dir:it.dir||''};});var rows=pdfPagesToTableRows([items]);text+=rows.map(function(r){return r.join('\t');}).join('\n')+'\n\n';}$2('pdfTxtArea').value=text;$2('pdfTxtOut').textContent='Text extracted from '+pdf.numPages+' page(s). Copy or download below.';}).catch(function(e){$2('pdfTxtOut').textContent='Could not read this PDF ('+(e&&e.message?e.message:e)+'). If it is scanned photos, use OCR Image to Text.';});};
if($2('pdfTxtDl'))$2('pdfTxtDl').onclick=function(){if(!$2('pdfTxtArea').value.trim()){$2('pdfTxtOut').textContent='Extract text from a PDF first, then download.';return;}var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$2('pdfTxtArea').value],{type:'application/msword'}));a.download='pdf-text.doc';a.click();};
if($2('pdfTxtCopy'))$2('pdfTxtCopy').onclick=function(){copy2($2('pdfTxtArea').value);};
}

// ===== Extra daily tools (added 1 Jan 2027) — all run in the browser =====
function nRoman(n){if(!(n>0&&n<4000))return null;var t=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']],o='';t.forEach(function(p){while(n>=p[0]){o+=p[1];n-=p[0];}});return o;}
function nFromRoman(s){var m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},o=0;s=(s||'').toUpperCase().trim();if(!/^[IVXLCDM]+$/.test(s))return null;for(var i=0;i<s.length;i++){var c=m[s[i]],nx=m[s[i+1]]||0;o+=c<nx?-c:c;}return nRoman(o)===s?o:null;}
function nNumWords(n){var num=+n;if(isNaN(num))return '';var neg=num<0;n=Math.floor(Math.abs(num));var dec=(''+Math.abs(num)).split('.')[1];if(n===0&&!dec)return 'Zero';var a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
function two(x){return x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');}
function three(x){return (Math.floor(x/100)?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?two(x%100):'');}
var scales=[[1e9,'Billion'],[1e6,'Million'],[1e3,'Thousand']],o='';
scales.forEach(function(s){var q=Math.floor(n/s[0]);if(q){o+=three(q)+' '+s[1]+' ';n%=s[0];}});
if(n)o+=three(n);var out=(neg?'Minus ':'')+(o.trim()||'Zero');if(dec)out+=' point '+dec.split('').map(function(d){return a[+d]||'Zero';}).join(' ');return out;}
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
 if(m){var a=Math.min(+m[1],+m[2]),b=Math.max(+m[1],+m[2]);for(var i=a;i<=b;i++)if(i>=1&&i<=count&&out.indexOf(i-1)<0)out.push(i-1);}
 else if(/^\d+$/.test(p)){var i=+p;if(i>=1&&i<=count&&out.indexOf(i-1)<0)out.push(i-1);}});return out;}
function nUsernames(name){name=(name||'user').toLowerCase().replace(/[^a-z0-9]/g,'')||'user';
 var suf=['official','daily','world','hub','zone','786','pk','the','real','mr','its','pro','life','vibes','x','07','01','2027','creative','digital'];
 return suf.map(function(s,i){return i%3===0?name+'.'+s:i%3===1?name+'_'+s:s+name;});}
function nBizNames(key){key=(key||'').trim();if(!key)return[];var k=key.charAt(0).toUpperCase()+key.slice(1);
 return [k+' Hub',k+' Zone',k+' Studio',k+' Solutions',k+' Mart',k+' Point',k+' Express',k+' World','The '+k+' Co',k+' Labs',k+' Works',k+' Plus',k+' Digital',k+' Store',k+' Services'];}
if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{nRoman:nRoman,nFromRoman:nFromRoman,nNumWords:nNumWords,nLeap:nLeap,nLove:nLove,nZakat:nZakat,nDiscount:nDiscount,nGPA:nGPA,nSci:nSci,nParsePages:nParsePages,nUsernames:nUsernames,nBizNames:nBizNames});}

if(typeof document!=='undefined'){
var G=function(id){return document.getElementById(id);};
function nCopy(t){return window.__robustCopy?window.__robustCopy(t):Promise.resolve(false);}
function nDl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function nMoney(n){return (+n).toLocaleString(undefined,{maximumFractionDigits:2});}
function nPrint(title,body){var w=window.open('','_blank');if(!w){alert('Pop-up blocked. Please allow pop-ups for this site, then try again.');return;}w.document.write('<html><head><title>'+title+'</title><style>body{font-family:Arial;padding:40px;color:#17233b}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:10px;text-align:left}.tot{font-size:20px;font-weight:bold}</style></head><body>'+body+'<script>window.onload=function(){window.print()}<\/script></body></html>');w.document.close();}
function nEsc(s){return (''+(s||'')).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}

// JPG/PNG converter
if(G('nJpBtn'))G('nJpBtn').onclick=function(){var f=G('nJpFile').files[0];if(!f){G('nJpOut').textContent='Choose an image first.';return;}
 var img=new Image();img.onload=function(){var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;var x=c.getContext('2d');
 if(G('nJpFmt').value==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);}x.drawImage(img,0,0);
 c.toBlob(function(b){var ext=G('nJpFmt').value.split('/')[1].replace('jpeg','jpg');nDl('converted.'+ext,b);G('nJpOut').textContent='Done! Downloaded as '+ext.toUpperCase()+'.';},G('nJpFmt').value,0.92);};
 img.onerror=function(){G('nJpOut').textContent='Could not read this image. Try a JPG or PNG file.';};img.src=URL.createObjectURL(f);};
// Image to PDF
if(G('nImgPdfBtn'))G('nImgPdfBtn').onclick=async function(){var files=G('nImgPdfFiles').files;if(!files.length){G('nImgPdfOut').textContent='Choose images first.';return;}
 if(typeof PDFLib==='undefined'){G('nImgPdfOut').textContent='PDF library could not load. Check internet and refresh.';return;}
 G('nImgPdfOut').textContent='Making PDF...';try{var doc=await PDFLib.PDFDocument.create();
 for(var i=0;i<files.length;i++){var bmp;
  if(window.createImageBitmap){bmp=await createImageBitmap(files[i]);}
  else{bmp=await new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=rej;im.src=URL.createObjectURL(files[i]);});}
  var bw=bmp.width||bmp.naturalWidth,bh=bmp.height||bmp.naturalHeight;
  var c=document.createElement('canvas');c.width=bw;c.height=bh;
  var cx2=c.getContext('2d');cx2.fillStyle='#ffffff';cx2.fillRect(0,0,bw,bh);cx2.drawImage(bmp,0,0);var jpg=await new Promise(function(r){c.toBlob(function(b){b.arrayBuffer().then(r);},'image/jpeg',0.9);});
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
if(G('nWpFile'))G('nWpFile').onchange=async function(){var f=this.files[0];if(!f)return;
 if(/\.docx$/i.test(f.name)){if(typeof JSZip==='undefined'){G('nWpOut').textContent='Word reader could not load. Check internet and refresh.';return;}
  try{var zip=await JSZip.loadAsync(await f.arrayBuffer());var xmlFile=zip.file('word/document.xml');if(!xmlFile)throw new Error('no doc');
   var xml=await xmlFile.async('string');var doc=new DOMParser().parseFromString(xml,'text/xml');var paras=[];
   doc.querySelectorAll('p').forEach(function(p){var line='';p.querySelectorAll('t,tab,br').forEach(function(n){line+=n.tagName.endsWith('tab')?'\t':n.tagName.endsWith('br')?'\n':n.textContent;});paras.push(line);});
   G('nWpText').value=paras.join('\n').trim();G('nWpOut').textContent='Word file loaded. Press Make PDF. Text only — original layout is not kept.';
  }catch(e){G('nWpOut').textContent='Could not read this Word file. Try a .docx or .txt file.';}return;}
 f.text().then(function(t){G('nWpText').value=t;});};
if(G('nWpBtn'))G('nWpBtn').onclick=async function(){var text=G('nWpText').value.trim();if(!text){G('nWpOut').textContent='Paste text or choose a .docx / .txt file first.';return;}
 if(typeof PDFLib==='undefined'){G('nWpOut').textContent='PDF library could not load.';return;}
 try{var doc=await PDFLib.PDFDocument.create();var font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
 var lines=[];text.split(/\n/).forEach(function(para){var words=para.split(/\s+/),line='';
  words.forEach(function(w){
   while(font.widthOfTextAtSize(w,12)>515){var cut=w.length;while(cut>1&&font.widthOfTextAtSize(w.slice(0,cut),12)>515)cut--;if(line){lines.push(line);line='';}lines.push(w.slice(0,cut));w=w.slice(cut);}
   if(font.widthOfTextAtSize(line+' '+w,12)>515){lines.push(line);line=w;}else line=line?line+' '+w:w;});lines.push(line);});
 var page=doc.addPage([595,842]),y=790;
 lines.forEach(function(l){if(y<50){page=doc.addPage([595,842]);y=790;}
  page.drawText(l.replace(/[^\x20-\x7E]/g,'?'),{x:40,y:y,size:12,font:font});y-=18;});
 nDl('document.pdf',new Blob([await doc.save()],{type:'application/pdf'}));G('nWpOut').textContent='Done! PDF downloaded (text only, layout not kept).'+(/[^\x00-\x7F]/.test(text)?' Note: Urdu/Arabic and other non-English letters cannot be shown in this simple PDF and appear as ?.':'');
 }catch(e){G('nWpOut').textContent='Could not make the PDF.';}};
// Excel <-> CSV
if(G('nXlBtn'))G('nXlBtn').onclick=async function(){var f=G('nXlFile').files[0];if(!f){G('nXlOut').textContent='Choose a file first.';return;}
 if(typeof XLSX==='undefined'){G('nXlOut').textContent='Spreadsheet library could not load. Check internet and refresh.';return;}
 try{var wb=XLSX.read(await f.arrayBuffer());var ws=wb.Sheets[wb.SheetNames[0]];
 if(/\.csv$/i.test(f.name)){var out=XLSX.write(wb,{bookType:'xlsx',type:'array'});nDl('converted.xlsx',new Blob([out]));G('nXlOut').textContent='Done! CSV converted to Excel (.xlsx).';}
 else{var csv=XLSX.utils.sheet_to_csv(ws);nDl('converted.csv',new Blob([csv],{type:'text/csv'}));G('nXlOut').textContent='Done! Excel converted to CSV (first sheet).';}
 }catch(e){G('nXlOut').textContent='Could not convert this file ('+(e&&e.message?e.message:e)+').';}};
// Text to speech
if(G('nTtsBtn'))G('nTtsBtn').onclick=function(){var t=G('nTtsText').value.trim();if(!t){G('nTtsOut').textContent='Type some text first.';return;}
 if(!window.speechSynthesis){G('nTtsOut').textContent='Speech is not supported in this browser.';return;}
 speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.rate=+G('nTtsRate').value||1;
 u.lang=/[\u0600-\u06FF]/.test(t)?'ur-PK':/[\u0900-\u097F]/.test(t)?'hi-IN':'en-US';
 try{var vs=speechSynthesis.getVoices(),v=vs.filter(function(x){return x.lang&&x.lang.toLowerCase().indexOf(u.lang.slice(0,2))===0;})[0];if(v)u.voice=v;}catch(e){}
 speechSynthesis.speak(u);G('nTtsOut').textContent='Speaking...';};
if(G('nTtsStop'))G('nTtsStop').onclick=function(){if(window.speechSynthesis)speechSynthesis.cancel();};
// Speech to text
var nRec=null;
if(G('nSttBtn'))G('nSttBtn').onclick=function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){G('nSttOut').textContent='Speech recognition is not supported in this browser. Please use Chrome.';return;}
 if(nRec){nRec.stop();nRec=null;this.textContent='🎙️ Start Listening';return;}
 nRec=new SR();nRec.lang=(G('nSttLang')&&G('nSttLang').value)||'en-US';nRec.interimResults=true;nRec.continuous=true;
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
if(G('nInvBtn'))G('nInvBtn').onclick=function(){var rows=G('nInvItems').value.split(/\n/).filter(Boolean),total=0,trs='';if(!rows.length){G('nInvOut').textContent='Add at least one item first (Item, Qty, Price per line).';return;}
 rows.forEach(function(r){var p=r.split(',');var name=(p[0]||'').trim(),qty=+p[1]||1,price=+p[2]||0;total+=qty*price;
  trs+='<tr><td>'+nEsc(name)+'</td><td>'+qty+'</td><td>'+nMoney(price)+'</td><td>'+nMoney(qty*price)+'</td></tr>';});
 G('nInvOut').textContent='Invoice total: '+nMoney(total);
 nPrint('Invoice','<h1>INVOICE #'+nEsc(G('nInvNo').value)+'</h1><p><b>From:</b> '+nEsc(G('nInvFrom').value)+'<br><b>Bill to:</b> '+nEsc(G('nInvTo').value)+'<br><b>Date:</b> '+new Date().toLocaleDateString()+'</p><table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>'+trs+'</table><p class="tot">Total: '+nMoney(total)+'</p>');};
if(G('nRcBtn'))G('nRcBtn').onclick=function(){var amt=+G('nRcAmt').value||0;if(!(amt>0)){G('nRcOut').textContent='Enter the received amount first.';return;}
 G('nRcOut').textContent='Receipt for '+nMoney(amt)+' ready.';
 nPrint('Receipt','<h1>PAYMENT RECEIPT</h1><p><b>Date:</b> '+new Date().toLocaleDateString()+'</p><p>Received from <b>'+nEsc(G('nRcFrom').value)+'</b></p><p class="tot">Amount: '+nMoney(amt)+'</p><p>For: '+nEsc(G('nRcFor').value)+'</p><p>In words: '+nNumWords(amt)+' only</p><br><br><p>Signature: __________________</p>');};
// Signature
function nSigUpd(){var p=G('nSigPrev');if(p){p.textContent=G('nSigName').value||'Your Signature';p.style.fontFamily=G('nSigStyle').value;}}
if(G('nSigName')){G('nSigName').addEventListener('input',nSigUpd);G('nSigStyle').addEventListener('change',nSigUpd);}
if(G('nSigBtn'))G('nSigBtn').onclick=function(){if(!G('nSigName').value.trim()){alert('Type your name first.');G('nSigName').focus();return;}var c=document.createElement('canvas');c.width=900;c.height=260;var x=c.getContext('2d');
 x.font='90px '+G('nSigStyle').value;x.fillStyle='#17233b';x.textAlign='center';x.fillText(G('nSigName').value||'Signature',450,160);
 c.toBlob(function(b){nDl('signature.png',b);},'image/png');};
// Favicon
if(G('nFavBtn'))G('nFavBtn').onclick=function(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
 x.fillStyle=G('nFavBg').value;x.beginPath();if(x.roundRect)x.roundRect(0,0,64,64,14);else x.rect(0,0,64,64);x.fill();
 x.fillStyle='#fff';x.font='bold 38px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText((G('nFavText').value||'S').slice(0,2),32,34);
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

function sha256Fallback(ascii){function rr(v,a){return (v>>>a)|(v<<(32-a));}var maxWord=Math.pow(2,32),result='';var words=[],asciiBitLength=ascii.length*8;var hash=sha256Fallback.h=sha256Fallback.h||[],k=sha256Fallback.k=sha256Fallback.k||[];var primeCounter=k.length,isComposite={};for(var candidate=2;primeCounter<64;candidate++){if(!isComposite[candidate]){for(var i=0;i<313;i+=candidate){isComposite[i]=candidate;}hash[primeCounter]=(Math.pow(candidate,.5)*maxWord)|0;k[primeCounter++]=(Math.pow(candidate,1/3)*maxWord)|0;}}ascii+='\x80';while(ascii.length%64-56)ascii+='\x00';for(i=0;i<ascii.length;i++){var j=ascii.charCodeAt(i);if(j>>8)return '';words[i>>2]|=j<<((3-i)%4)*8;}words[words.length]=(asciiBitLength/maxWord)|0;words[words.length]=asciiBitLength;for(j=0;j<words.length;){var w=words.slice(j,j+=16),oldHash=hash;hash=hash.slice(0,8);for(i=0;i<64;i++){var w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4],temp1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]+(w[i]=(i<16)?w[i]:(w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0),temp2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));hash=[(temp1+temp2)|0].concat(hash);hash[4]=(hash[4]+temp1)|0;}for(i=0;i<8;i++){hash[i]=(hash[i]+oldHash[i])|0;}}for(i=0;i<8;i++){for(j=3;j+1;j--){var b=(hash[i]>>(j*8))&255;result+=((b<16)?'0':'')+b.toString(16);}}return result;}
if(G('nHashBtn'))G('nHashBtn').onclick=async function(){try{var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(G('nHashText').value));
 G('nHashOut').textContent=Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
 }catch(e){var fb=sha256Fallback(unescape(encodeURIComponent(G('nHashText').value)));G('nHashOut').textContent=fb||'Hash not supported in this browser.';}};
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
if(G('nSalBtn'))G('nSalBtn').onclick=function(){var m=+G('nSalAmt').value||0,d=+G('nSalDays').value||26,h=+G('nSalHrs').value||8;if(!(m>0)||d<=0||h<=0){G('nSalOut').textContent='Enter salary, working days and hours above zero.';return;}
 G('nSalOut').textContent='Yearly: '+nMoney(m*12)+'\nMonthly: '+nMoney(m)+'\nWeekly: '+nMoney(m*12/52)+'\nDaily: '+nMoney(m/d)+'\nHourly: '+nMoney(m/d/h);};
if(G('nDisBtn'))G('nDisBtn').onclick=function(){var pr=+G('nDisPrice').value||0,pc=+G('nDisPct').value||0;if(!(pr>0)||pc<0||pc>100){G('nDisOut').textContent='Enter a price above zero and discount between 0 and 100%.';return;}var r=nDiscount(pr,pc);
 G('nDisOut').textContent='Sale price: '+nMoney(r.sale)+'\nYou save: '+nMoney(r.save);};
if(G('nGpaBtn'))G('nGpaBtn').onclick=function(){var gradeMap={A:4,'A-':3.7,'B+':3.3,B:3,'B-':2.7,'C+':2.3,C:2,'C-':1.7,'D+':1.3,D:1,F:0};var rows=G('nGpaRows').value.split(/\n/).filter(Boolean).map(function(r){var p=r.split(',');var g=(p[0]||'').trim().toUpperCase();return[gradeMap[g]!==undefined?gradeMap[g]:(+p[0]||0),+p[1]||0];});
 var g=nGPA(rows);G('nGpaOut').textContent=g===null?'Enter grade and credit hours per line, e.g. A, 3 or 4.0, 3':'Your GPA: '+g.toFixed(2);};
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
if(G('nRepBtn'))G('nRepBtn').onclick=function(){if(!G('nRepText').value){G('nRepOut').textContent='Type the text to repeat first.';return;}var n=Math.min(1000,Math.max(1,+G('nRepN').value||1));
 G('nRepOut').textContent=Array(n).fill(G('nRepText').value).join(' ');};
if(G('nRepCopy'))G('nRepCopy').onclick=function(){nCopy(G('nRepOut').textContent);};
if(G('nRevBtn'))G('nRevBtn').onclick=function(){G('nRevOut').textContent=Array.from(G('nRevText').value).reverse().join('');};
if(G('nRevCopy'))G('nRevCopy').onclick=function(){nCopy(G('nRevOut').textContent);};
}

// ===== Office tools (added 1 Jan 2027) — all run in the browser =====
function oHours(start,end,breakMin){var p=function(t){var a=(''+t).split(':');return (+a[0])*60+(+a[1]||0);};
 var s=p(start),e=p(end);if(isNaN(s)||isNaN(e))return null;if(e<=s)e+=1440;
 var mins=e-s-(+breakMin||0);return mins>0?mins/60:null;}
function oOvertime(hours,normal,rate,multi){var ot=Math.max(0,hours-normal);
 return{normalHours:Math.min(hours,normal),otHours:ot,normalPay:Math.min(hours,normal)*rate,otPay:ot*rate*multi,total:Math.min(hours,normal)*rate+ot*rate*multi};}
function oLeave(total,used,carry){var bal=(+total||0)+(+carry||0)-(+used||0);return{balance:bal};}
function oWorkDays(from,to){var a=new Date(from),b=new Date(to);if(isNaN(a)||isNaN(b)||b<a)return null;
 var n=0,d=new Date(a);while(d<=b){var w=d.getDay();if(w!==0&&w!==6)n++;d.setDate(d.getDate()+1);}return n;}
function oSalarySlip(basic,allow,deduct){return{gross:(+basic||0)+(+allow||0),net:(+basic||0)+(+allow||0)-(+deduct||0)};}
if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{oHours:oHours,oOvertime:oOvertime,oLeave:oLeave,oWorkDays:oWorkDays,oSalarySlip:oSalarySlip});}

if(typeof document!=='undefined'){
var O=function(id){return document.getElementById(id);};
function oEsc(s){return (''+(s||'')).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function oCopy(t){return window.__robustCopy?window.__robustCopy(t):Promise.resolve(false);}
function oDl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function oMoney(n){return (+n).toLocaleString(undefined,{maximumFractionDigits:2});}
function oPrint(title,body){var w=window.open('','_blank');if(!w)return;
 w.document.write('<html><head><title>'+title+'</title><style>body{font-family:Arial;padding:36px;color:#17233b;line-height:1.6}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse}td,th{border:1px solid #cbd5e1;padding:8px;text-align:left}.tot{font-size:19px;font-weight:bold}.bar{background:#f97316;height:16px;border-radius:4px}</style></head><body>'+body+'<script>window.onload=function(){window.print()}<\/script></body></html>');w.document.close();}
function oLines(v){return (v||'').split(/\n/).map(function(s){return s.trim();}).filter(Boolean);}
function oToday(){return new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}

// Meeting agenda
if(O('oAgBtn'))O('oAgBtn').onclick=function(){var items=oLines(O('oAgItems').value);if(!O('oAgTitle').value.trim()&&!items.length){O('oAgOut').textContent='Enter a meeting title and agenda items first.';return;}
 var txt='MEETING AGENDA\n'+O('oAgTitle').value+'\nDate: '+O('oAgDate').value+'  Time: '+O('oAgTime').value+'\nAttendees: '+O('oAgPeople').value+'\n\n'+
 items.map(function(x,i){return (i+1)+'. '+x;}).join('\n')+'\n\nPlease come prepared. Thank you.';
 O('oAgOut').textContent=txt;};
if(O('oAgCopy'))O('oAgCopy').onclick=function(){oCopy(O('oAgOut').textContent);};
if(O('oAgPrint'))O('oAgPrint').onclick=function(){oPrint('Meeting Agenda','<h1>Meeting Agenda</h1><pre style="font-family:Arial;white-space:pre-wrap">'+oEsc(O('oAgOut').textContent)+'</pre>');};
// Meeting minutes
if(O('oMinBtn'))O('oMinBtn').onclick=function(){if(!O('oMinTitle').value.trim()&&!O('oMinDiscuss').value.trim()){O('oMinOut').textContent='Enter a meeting title and discussion notes first.';return;}
 var txt='MEETING MINUTES\n'+O('oMinTitle').value+'\nDate: '+O('oMinDate').value+'\nAttendees: '+O('oMinPeople').value+
 '\n\nDiscussion:\n'+O('oMinDiscuss').value+'\n\nDecisions:\n'+oLines(O('oMinDecide').value).map(function(x){return '- '+x;}).join('\n')+
 '\n\nAction items:\n'+oLines(O('oMinActions').value).map(function(x){return '- '+x;}).join('\n');
 O('oMinOut').textContent=txt;};
if(O('oMinCopy'))O('oMinCopy').onclick=function(){oCopy(O('oMinOut').textContent);};
if(O('oMinPrint'))O('oMinPrint').onclick=function(){oPrint('Meeting Minutes','<h1>Meeting Minutes</h1><pre style="font-family:Arial;white-space:pre-wrap">'+oEsc(O('oMinOut').textContent)+'</pre>');};
// Timesheet
if(O('oTsBtn'))O('oTsBtn').onclick=function(){var rows=oLines(O('oTsRows').value),total=0,lines=[];
 rows.forEach(function(r){var p=r.split(',').map(function(s){return s.trim();});
  var h=oHours(p[1],p[2],p[3]);if(h!==null){total+=h;lines.push(p[0]+': '+h.toFixed(2)+' hours');}});
 var rate=+O('oTsRate').value||0;
 O('oTsOut').textContent=lines.length?lines.join('\n')+'\n\nTotal hours: '+total.toFixed(2)+(rate?'\nPay at '+oMoney(rate)+'/hour: '+oMoney(total*rate):''):'Enter rows like: Monday, 09:00, 17:00, 30';};
if(O('oTsCopy'))O('oTsCopy').onclick=function(){oCopy(O('oTsOut').textContent);};
// Overtime
if(O('oOtBtn'))O('oOtBtn').onclick=function(){var r=oOvertime(+O('oOtHours').value||0,+O('oOtNormal').value||0,+O('oOtRate').value||0,+O('oOtMulti').value||1.5);
 O('oOtOut').textContent='Normal hours: '+r.normalHours+'  |  Overtime hours: '+r.otHours+'\nNormal pay: '+oMoney(r.normalPay)+'\nOvertime pay: '+oMoney(r.otPay)+'\nTotal pay: '+oMoney(r.total);};
// Leave calculator
if(O('oLvBtn'))O('oLvBtn').onclick=function(){var r=oLeave(O('oLvTotal').value,O('oLvUsed').value,O('oLvCarry').value);
 var wd=oWorkDays(O('oLvFrom').value,O('oLvTo').value);
 O('oLvOut').textContent='Leave balance remaining: '+r.balance+' day(s)'+(wd!==null?'\nWorking days in selected leave dates: '+wd+' (weekends excluded)':'');};
// Business letter
if(O('oBlBtn'))O('oBlBtn').onclick=function(){if(!O('oBlSubject').value.trim()&&!O('oBlBody').value.trim()){O('oBlOut').textContent='Enter a subject and letter body first.';return;}
 var txt=O('oBlFrom').value+'\n'+oToday()+'\n\nTo: '+O('oBlTo').value+'\nSubject: '+O('oBlSubject').value+'\n\nDear '+O('oBlDear').value+',\n\n'+O('oBlBody').value+'\n\nKind regards,\n'+O('oBlFrom').value;
 O('oBlOut').textContent=txt;};
if(O('oBlCopy'))O('oBlCopy').onclick=function(){oCopy(O('oBlOut').textContent);};
if(O('oBlPrint'))O('oBlPrint').onclick=function(){oPrint('Business Letter','<pre style="font-family:Arial;white-space:pre-wrap;font-size:16px">'+oEsc(O('oBlOut').textContent)+'</pre>');};
// Email signature
if(O('oEsBtn'))O('oEsBtn').onclick=function(){
 var name=O('oEsName').value,title=O('oEsTitle').value,comp=O('oEsCompany').value,phone=O('oEsPhone').value,email=O('oEsEmail').value,web=O('oEsWeb').value;
 var html='<div style="font-family:Arial;color:#17233b"><b style="color:#0b1f3a;font-size:16px">'+oEsc(name)+'</b><br>'+oEsc(title)+(comp?' | '+oEsc(comp):'')+
 '<br>'+(phone?'📞 '+oEsc(phone)+'  ':'')+(email?'✉️ '+oEsc(email):'')+(web?'<br>🌐 '+oEsc(web):'')+'</div>';
 O('oEsPreview').innerHTML=html;O('oEsOut').textContent=html;
 O('oEsPlain').textContent=name+'\n'+title+(comp?' | '+comp:'')+'\n'+phone+'  '+email+'\n'+web;};
if(O('oEsCopy'))O('oEsCopy').onclick=function(){oCopy(O('oEsOut').textContent);};
// Cover letter
if(O('oClBtn'))O('oClBtn').onclick=function(){if(!O('oClJob').value.trim()||!O('oClCompany').value.trim()){O('oClOut').textContent='Enter the job title and company name first.';return;}
 var txt='Dear Hiring Manager,\n\nI am writing to apply for the position of '+O('oClJob').value+' at '+O('oClCompany').value+
 '. With experience in '+O('oClSkills').value+', I believe I can contribute positively to your team.\n\n'+O('oClBody').value+
 '\n\nI would welcome the opportunity to discuss how my skills fit your needs. Thank you for your time and consideration.\n\nKind regards,\n'+O('oClName').value+'\n'+O('oClContact').value;
 O('oClOut').textContent=txt;};
if(O('oClCopy'))O('oClCopy').onclick=function(){oCopy(O('oClOut').textContent);};
if(O('oClPrint'))O('oClPrint').onclick=function(){oPrint('Cover Letter','<pre style="font-family:Arial;white-space:pre-wrap;font-size:16px">'+oEsc(O('oClOut').textContent)+'</pre>');};
// Resignation letter
if(O('oRlBtn'))O('oRlBtn').onclick=function(){if(!O('oRlManager').value.trim()||!O('oRlJob').value.trim()){O('oRlOut').textContent='Enter your manager name and job title first.';return;}
 var txt=oToday()+'\n\nDear '+O('oRlManager').value+',\n\nPlease accept this letter as formal notice of my resignation from my position as '+O('oRlJob').value+
 ' at '+O('oRlCompany').value+'. My last working day will be '+O('oRlDate').value+'.\n\nThank you for the opportunities for professional and personal development that you have provided me. I appreciate the support of the team and will do my best to hand over my duties smoothly.\n\nKind regards,\n'+O('oRlName').value;
 O('oRlOut').textContent=txt;};
if(O('oRlCopy'))O('oRlCopy').onclick=function(){oCopy(O('oRlOut').textContent);};
if(O('oRlPrint'))O('oRlPrint').onclick=function(){oPrint('Resignation Letter','<pre style="font-family:Arial;white-space:pre-wrap;font-size:16px">'+oEsc(O('oRlOut').textContent)+'</pre>');};
// Salary slip
if(O('oSsBtn'))O('oSsBtn').onclick=function(){var basic=+O('oSsBasic').value||0,allow=+O('oSsAllow').value||0,ded=+O('oSsDeduct').value||0;if(!(basic>0)){O('oSsOut').textContent='Enter the basic salary first.';return;}
 var r=oSalarySlip(basic,allow,ded);
 O('oSsOut').textContent='Gross salary: '+oMoney(r.gross)+'\nNet salary: '+oMoney(r.net);
 oPrint('Salary Slip','<h1>Salary Slip — '+oEsc(O('oSsMonth').value)+'</h1><p><b>Company:</b> '+oEsc(O('oSsCompany').value)+'<br><b>Employee:</b> '+oEsc(O('oSsName').value)+'</p>'+
 '<table><tr><th>Item</th><th>Amount</th></tr><tr><td>Basic salary</td><td>'+oMoney(basic)+'</td></tr><tr><td>Allowances</td><td>'+oMoney(allow)+'</td></tr>'+
 '<tr><td>Deductions</td><td>- '+oMoney(ded)+'</td></tr><tr><td><b>Net salary</b></td><td><b>'+oMoney(r.net)+'</b></td></tr></table>'+
 '<p>Amount in words: '+((typeof nNumWords==='function')?nNumWords(r.net):r.net)+' only</p><br><p>Signature: __________________</p>');};
// Attendance sheet
if(O('oAtBtn'))O('oAtBtn').onclick=function(){var names=oLines(O('oAtNames').value),month=O('oAtMonth').value;if(!names.length){O('oAtOut').textContent='Add at least one name first.';return;}if(!month){var now=new Date();month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');O('oAtMonth').value=month;}
 var parts=month.split('-'),days=parts.length===2?new Date(+parts[0],+parts[1],0).getDate():31;
 var head='<tr><th>Name</th>';for(var d=1;d<=days;d++)head+='<th>'+d+'</th>';head+='</tr>';
 var rows=names.map(function(n){var r='<tr><td>'+oEsc(n)+'</td>';for(var i=0;i<days;i++)r+='<td></td>';return r+'</tr>';}).join('');
 O('oAtOut').textContent='Attendance sheet for '+names.length+' person(s), '+days+' days — print window opened.';
 oPrint('Attendance Sheet','<h1>Attendance Sheet — '+oEsc(month)+'</h1><p>'+oEsc(O('oAtCompany').value)+'</p><table>'+head+rows+'</table><p>Mark P = Present, A = Absent, L = Leave</p>');};
// Project timeline / Gantt
if(O('oGtBtn'))O('oGtBtn').onclick=function(){var rows=oLines(O('oGtRows').value),tasks=[];
 rows.forEach(function(r){var p=r.split(',').map(function(s){return s.trim();});
  if(p.length>=3)tasks.push({name:p[0],start:new Date(p[1]),end:new Date(p[2])});});
 tasks=tasks.filter(function(t){return !isNaN(t.start)&&!isNaN(t.end);});
 if(!tasks.length){O('oGtOut').textContent='Enter rows like: Design, 2027-01-05, 2027-01-12';return;}
 var min=Math.min.apply(null,tasks.map(function(t){return t.start;})),max=Math.max.apply(null,tasks.map(function(t){return t.end;}));
 var span=Math.max(1,(max-min)/864e5);
 var html='<h1>Project Timeline</h1><table><tr><th>Task</th><th>Start</th><th>End</th><th style="width:45%">Timeline</th></tr>'+
 tasks.map(function(t){var left=((t.start-min)/864e5/span*100).toFixed(1),width=Math.max(3,((t.end-t.start)/864e5/span*100)).toFixed(1);
  return '<tr><td>'+oEsc(t.name)+'</td><td>'+t.start.toISOString().slice(0,10)+'</td><td>'+t.end.toISOString().slice(0,10)+
  '</td><td><div style="margin-left:'+left+'%;width:'+width+'%" class="bar"></div></td></tr>';}).join('')+'</table>';
 O('oGtOut').textContent=tasks.length+' task(s) — timeline print window opened.';
 oPrint('Project Timeline',html);};
// To-do list (saved in this browser only)
function oTodoLoad(){try{return JSON.parse(localStorage.getItem('sdt-todo')||'[]');}catch(e){return[];}}
function oTodoRender(){var list=O('oTdList');if(!list)return;var items=oTodoLoad();
 list.innerHTML=items.map(function(t,i){return '<div style="padding:8px 0;border-bottom:1px solid #e2e8f0"><label style="display:inline;font-weight:400;margin:0"><input type="checkbox" data-td="'+i+'" '+(t.done?'checked':'')+' style="width:auto"> <span style="'+(t.done?'text-decoration:line-through;color:#94a3b8':'')+'">'+oEsc(t.text)+'</span></label> <button type="button" data-tddel="'+i+'" style="float:right">✕</button></div>';}).join('')||'<p>No tasks yet. Add your first task above.</p>';
 list.querySelectorAll('[data-td]').forEach(function(c){c.onchange=function(){var it=oTodoLoad();it[+c.dataset.td].done=c.checked;localStorage.setItem('sdt-todo',JSON.stringify(it));oTodoRender();};});
 list.querySelectorAll('[data-tddel]').forEach(function(b){b.onclick=function(){var it=oTodoLoad();it.splice(+b.dataset.tddel,1);localStorage.setItem('sdt-todo',JSON.stringify(it));oTodoRender();};});}
if(O('oTdBtn')){O('oTdText').addEventListener('keydown',function(e){if(e.key==='Enter')O('oTdBtn').click();});O('oTdBtn').onclick=function(){var v=O('oTdText').value.trim();if(!v)return;
 var it=oTodoLoad();it.push({text:v,done:false});localStorage.setItem('sdt-todo',JSON.stringify(it));O('oTdText').value='';oTodoRender();};oTodoRender();}
// Notes (saved in this browser only)
if(O('oNtText')){try{O('oNtText').value=localStorage.getItem('sdt-notes')||'';}catch(e){}
 O('oNtText').addEventListener('input',function(){try{localStorage.setItem('sdt-notes',this.value);O('oNtOut').textContent='Saved in this browser. Words: '+countWords(this.value)+' | Characters: '+this.value.length;}catch(e){}});}
if(O('oNtDl'))O('oNtDl').onclick=function(){if(!O('oNtText').value.trim()){O('oNtOut').textContent='Write something first, then download.';return;}oDl('notes.txt',new Blob([O('oNtText').value],{type:'text/plain'}));};
if(O('oNtCopy'))O('oNtCopy').onclick=function(){oCopy(O('oNtText').value);};
// Calendar generator
if(O('oCalBtn'))O('oCalBtn').onclick=function(){var y=+O('oCalYear').value||2027,m=+O('oCalMonth').value||1;
 var first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),startDay=(first.getDay()+6)%7;
 var name=first.toLocaleString('en-GB',{month:'long'});
 var cells='';for(var i=0;i<startDay;i++)cells+='<td></td>';
 for(var d=1;d<=days;d++){cells+='<td style="height:64px;vertical-align:top;font-weight:bold">'+d+'</td>';
  if((startDay+d)%7===0&&d<days)cells+='</tr><tr>';}
 O('oCalOut').textContent=name+' '+y+' calendar — print window opened.';
 oPrint('Calendar','<h1>'+name+' '+y+'</h1><table><tr><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr><tr>'+cells+'</tr></table>');};
// Barcode generator (JsBarcode CDN)
if(O('oBcBtn'))O('oBcBtn').onclick=function(){var v=O('oBcText').value.trim();
 if(!v){O('oBcOut').textContent='Enter text or a product code first.';return;}
 if(typeof JsBarcode==='undefined'){O('oBcOut').textContent='Barcode library could not load. Check internet and refresh.';return;}
 try{JsBarcode(O('oBcSvg'),v,{format:O('oBcFmt').value,displayValue:true,height:70});O('oBcOut').textContent='Barcode ready — download PNG below.';}
 catch(e){O('oBcOut').textContent='This code is not valid for the selected barcode type. Try CODE128.';}};
if(O('oBcDl'))O('oBcDl').onclick=function(){var svg=O('oBcSvg');if(!svg||!svg.innerHTML){O('oBcOut').textContent='Generate a barcode first, then download.';return;}
 var xml=new XMLSerializer().serializeToString(svg),img=new Image();
 img.onload=function(){var c=document.createElement('canvas');c.width=img.width*3;c.height=img.height*3;
  var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  c.toBlob(function(b){oDl('barcode.png',b);},'image/png');};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);};
// Label generator
if(O('oLbBtn'))O('oLbBtn').onclick=function(){var n=Math.min(60,Math.max(1,+O('oLbCount').value||12));
 var one='<div style="border:1px dashed #94a3b8;border-radius:8px;padding:14px;text-align:center"><b style="font-size:18px">'+oEsc(O('oLbTitle').value)+'</b><br>'+oEsc(O('oLbLine1').value)+'<br>'+oEsc(O('oLbLine2').value)+'</div>';
 O('oLbOut').textContent=n+' label(s) — print window opened.';
 oPrint('Labels','<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">'+Array(n).fill(one).join('')+'</div>');};
// Stamp generator
if(O('oStBtn'))O('oStBtn').onclick=function(){var c=O('oStCanvas'),x=c.getContext('2d');
 x.clearRect(0,0,c.width,c.height);x.strokeStyle=O('oStColor').value;x.lineWidth=5;
 x.strokeRect(15,35,c.width-30,c.height-70);x.lineWidth=2;x.strokeRect(27,47,c.width-54,c.height-94);
 x.fillStyle=O('oStColor').value;x.textAlign='center';
 x.font='bold 42px Arial';x.fillText((O('oStTop').value||'APPROVED').toUpperCase(),c.width/2,115);
 x.font='24px Arial';x.fillText(O('oStMid').value||'',c.width/2,155);
 x.font='20px Arial';x.fillText(O('oStBottom').value||oToday(),c.width/2,190);
 O('oStOut').textContent='Stamp ready — download PNG below.';};
if(O('oStDl'))O('oStDl').onclick=function(){O('oStCanvas').toBlob(function(b){oDl('stamp.png',b);},'image/png');};
if(O('oStBtn'))O('oStBtn').click();

// PDF helpers for office/conversion tools
function oPdfLibReady(out){if(typeof PDFLib==='undefined'){O(out).textContent='PDF library could not load. Check internet and refresh.';return false;}return true;}
function oPdfJsReady(out){if(typeof pdfjsLib==='undefined'){O(out).textContent='PDF reader could not load. Check internet and refresh.';return false;}return true;}
async function oLoadPdf(file){return PDFLib.PDFDocument.load(await file.arrayBuffer());}
async function oPdfTextPages(file){var pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,pages=[];
 for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i),tc=await page.getTextContent();
  pages.push(tc.items.filter(function(it){return typeof it.str==='string';}).map(function(it){return {str:it.str,x:it.transform[4],y:it.transform[5],width:it.width||0,height:it.height||Math.abs(it.transform[3])||0,dir:it.dir||''};}));}
 return pages;}
// PDF to Excel (EK hi sheet Sheet1, lekin column alag alag PDF table jaisay:
// sari PDF ke sab pages usi ek sheet mein. Page 1, Page 2 wali alag sheets kabhi nahi banti.)
if(O('oPxBtn'))O('oPxBtn').onclick=async function(){var f=O('oPxFile').files[0];
 if(!f){O('oPxOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfJsReady('oPxOut'))return;
 O('oPxOut').textContent='Reading PDF...';
 try{var pages=await oPdfTextPages(f);
  // Sab pages ek hi table mein — ek sheet, alag alag columns.
  var aoa=pdfPagesToTableRows(pages);
  if(!aoa.length)aoa=[['(no text found in this PDF)']];
  var totalRows=aoa.length,totalCols=aoa.reduce(function(m,r){return Math.max(m,r.length);},0);
  // Valid .xlsx khud banao, har cell TEXT: 00123, date, 50% aur = wali line
  // Excel formula/number ban kar asal digits nahi badalti.
  var bytes=buildPdfExcelXlsx(aoa);
  var blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  if(window.__oPxUrl)URL.revokeObjectURL(window.__oPxUrl);
  var url=URL.createObjectURL(blob);window.__oPxUrl=url;
  var a=document.createElement('a');a.href=url;a.download='pdf-to-excel.xlsx';
  document.body.appendChild(a);a.click();a.remove();
  // Dobara download ka link bhi rakho: mobile par auto-download miss ho jaye to yahin se mile.
  O('oPxOut').innerHTML='Done! Excel file downloaded. The whole PDF is in one sheet only (Sheet1) with separate columns like the PDF table — '
   +totalRows+' row(s), '+totalCols+' column(s). No separate sheets were made, and no text or digit was removed: numbers, dates, % and symbols are kept exactly as text.'
   +'<br><a href="'+url+'" download="pdf-to-excel.xlsx"><b>Download Excel file again</b></a>';
 }catch(e){O('oPxOut').textContent='Could not convert this PDF ('+(e&&e.message?e.message:e)+'). Scanned image PDFs have no text to extract.';}};
// Excel to PDF (first sheet, text table)
if(O('oXpBtn'))O('oXpBtn').onclick=async function(){var f=O('oXpFile').files[0];
 if(!f){O('oXpOut').textContent='Choose an Excel or CSV file first.';return;}
 if(typeof XLSX==='undefined'){O('oXpOut').textContent='Spreadsheet library could not load.';return;}
 if(!oPdfLibReady('oXpOut'))return;
 O('oXpOut').textContent='Converting...';
 try{var wb=XLSX.read(await f.arrayBuffer()),ws=wb.Sheets[wb.SheetNames[0]];
  var rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
  var doc=await PDFLib.PDFDocument.create(),font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  var page=doc.addPage([842,595]),y=550;
  rows.forEach(function(r){if(y<40){page=doc.addPage([842,595]);y=550;}
   var line=r.map(function(c){return (''+c).replace(/[^\x20-\x7E]/g,'?');}).join('   |   ');
   while(line.length>150){page.drawText(line.slice(0,150),{x:30,y:y,size:10,font:font});y-=16;if(y<40){page=doc.addPage([842,595]);y=550;}line=line.slice(150);}
   page.drawText(line,{x:30,y:y,size:10,font:font});y-=16;});
  oDl('excel-to-pdf.pdf',new Blob([await doc.save()],{type:'application/pdf'}));
  O('oXpOut').textContent='Done! PDF downloaded (first sheet, simple text table — colours and exact layout are not kept).';
 }catch(e){O('oXpOut').textContent='Could not convert this file ('+(e&&e.message?e.message:e)+').';}};
// PDF to JPG
if(O('oPjBtn'))O('oPjBtn').onclick=async function(){var f=O('oPjFile').files[0];
 if(!f){O('oPjOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfJsReady('oPjOut'))return;
 O('oPjOut').textContent='Rendering pages...';
 try{var pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;
  var scale=(+O('oPjQuality').value||2);
  var zip=(pdf.numPages>1&&typeof JSZip!=='undefined')?new JSZip():null;
  for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i),vp=page.getViewport({scale:scale});
   var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
   var cx3=c.getContext('2d');cx3.fillStyle='#ffffff';cx3.fillRect(0,0,c.width,c.height);
   await page.render({canvasContext:cx3,viewport:vp}).promise;
   var blob=await new Promise(function(res){c.toBlob(res,'image/jpeg',0.92);});
   if(zip)zip.file('page-'+i+'.jpg',blob);
   else{await new Promise(function(res){oDl('page-'+i+'.jpg',blob);setTimeout(res,350);});}
   O('oPjOut').textContent='Converted page '+i+' of '+pdf.numPages+'...';}
  if(zip){oDl('pdf-pages-jpg.zip',await zip.generateAsync({type:'blob'}));
   O('oPjOut').textContent='Done! '+pdf.numPages+' JPG image(s) downloaded in one ZIP file.';}
  else O('oPjOut').textContent='Done! '+pdf.numPages+' JPG image(s) downloaded.';
 }catch(e){O('oPjOut').textContent='Could not convert this PDF ('+(e&&e.message?e.message:e)+').';}};
// HTML to PDF (html2pdf CDN)
if(O('oHpBtn'))O('oHpBtn').onclick=function(){var html=O('oHpText').value.trim();
 if(!html){O('oHpOut').textContent='Paste HTML or text first.';return;}
 if(typeof html2pdf==='undefined'){O('oHpOut').textContent='PDF library could not load. Check internet and refresh.';return;}
 var box=document.createElement('div');box.style.cssText='font-family:Arial;padding:24px;color:#17233b;line-height:1.6';
 box.innerHTML=html;O('oHpOut').textContent='Making PDF...';
 html2pdf().set({margin:10,filename:'html-to-pdf.pdf',image:{type:'jpeg',quality:0.95},
  html2canvas:{scale:2},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}}).from(box).save()
 .then(function(){O('oHpOut').textContent='Done! PDF downloaded.';})
 .catch(function(){O('oHpOut').textContent='Could not make PDF from this HTML.';});};
// PDF to HTML (text with basic positioning, approximate layout)
if(O('oPhBtn'))O('oPhBtn').onclick=async function(){var f=O('oPhFile').files[0];
 if(!f){O('oPhOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfJsReady('oPhOut'))return;
 O('oPhOut').textContent='Reading PDF...';
 try{var pages=await oPdfTextPages(f),body='';
  pages.forEach(function(items,pi){body+='<h2>Page '+(pi+1)+'</h2>\n<table>\n';
   pdfPagesToTableRows([items]).forEach(function(r){
    body+='<tr>'+r.map(function(c){return '<td>'+oEsc(c)+'</td>';}).join('')+'</tr>\n';});
   body+='</table>\n';});
  var html='<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Converted PDF</title><style>table{border-collapse:collapse;margin:12px 0}td{border:1px solid #ccc;padding:6px 10px;text-align:left}</style></head><body style="font-family:Arial;line-height:1.6">'+body+'</body></html>';
  oDl('pdf-to-html.html',new Blob([html],{type:'text/html'}));
  O('oPhOut').textContent='Done! HTML file downloaded. Note: text only with approximate layout — images and exact design are not kept.';
 }catch(e){O('oPhOut').textContent='Could not convert this PDF ('+(e&&e.message?e.message:e)+').';}};
// PDF to PowerPoint (each page becomes a slide image; text not editable)
if(O('oPptBtn'))O('oPptBtn').onclick=async function(){var f=O('oPptFile').files[0];
 if(!f){O('oPptOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfJsReady('oPptOut'))return;
 if(typeof PptxGenJS==='undefined'){O('oPptOut').textContent='PowerPoint library could not load. Check internet and refresh.';return;}
 O('oPptOut').textContent='Making slides...';
 try{var pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;
  var pptx=new PptxGenJS();pptx.defineLayout({name:'W',width:10,height:5.63});pptx.layout='W';
  for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i),vp=page.getViewport({scale:1.6});
   var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
   await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
   var slide=pptx.addSlide();
   slide.addImage({data:c.toDataURL('image/jpeg',0.9),x:0,y:0,w:10,h:5.63});}
  await pptx.writeFile({fileName:'pdf-to-powerpoint.pptx'});
  O('oPptOut').textContent='Done! PowerPoint downloaded. Note: each page is a slide image, so text is not editable.';
 }catch(e){O('oPptOut').textContent='Could not convert this PDF ('+(e&&e.message?e.message:e)+').';}};
// PowerPoint to PDF (slide text only, via JSZip)
if(O('oPpBtn'))O('oPpBtn').onclick=async function(){var f=O('oPpFile').files[0];
 if(!f){O('oPpOut').textContent='Choose a .pptx file first.';return;}
 if(typeof JSZip==='undefined'){O('oPpOut').textContent='File library could not load. Check internet and refresh.';return;}
 if(!oPdfLibReady('oPpOut'))return;
 O('oPpOut').textContent='Reading slides...';
 try{var zip=await JSZip.loadAsync(await f.arrayBuffer());
  var names=Object.keys(zip.files).filter(function(n){return /^ppt\/slides\/slide\d+\.xml$/.test(n);})
   .sort(function(a,b){return (+a.match(/(\d+)/)[1])-(+b.match(/(\d+)/)[1]);});
  if(!names.length)throw new Error('no slides');
  var doc=await PDFLib.PDFDocument.create(),font=await doc.embedFont(PDFLib.StandardFonts.Helvetica),
      bold=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  for(var s=0;s<names.length;s++){var xml=await zip.files[names[s]].async('string');
   var texts=[];xml.replace(/<a:t>([^<]*)<\/a:t>/g,function(m,t){texts.push(t);return m;});
   var page=doc.addPage([842,595]),y=540;
   page.drawText('Slide '+(s+1),{x:40,y:y,size:18,font:bold});y-=34;
   texts.forEach(function(t){var line=t.replace(/[^\x20-\x7E]/g,'?');
    while(line.length>110){page.drawText(line.slice(0,110),{x:40,y:y,size:12,font:font});y-=20;line=line.slice(110);}
    if(y<50){page=doc.addPage([842,595]);y=540;}
    page.drawText(line,{x:40,y:y,size:12,font:font});y-=20;});}
  oDl('powerpoint-to-pdf.pdf',new Blob([await doc.save()],{type:'application/pdf'}));
  O('oPpOut').textContent='Done! PDF downloaded. Note: slide text only — images, colours and exact layout are not kept.';
 }catch(e){O('oPpOut').textContent='Could not read this PowerPoint file ('+(e&&e.message?e.message:e)+'). Use a .pptx file.';}};
// Compress PDF (render pages smaller; text becomes image)
if(O('oCpBtn'))O('oCpBtn').onclick=async function(){var f=O('oCpFile').files[0];
 if(!f){O('oCpOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfJsReady('oCpOut')||!oPdfLibReady('oCpOut'))return;
 O('oCpOut').textContent='Compressing... this can take a moment.';
 try{var pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;
  var level=O('oCpLevel').value,scale=level==='high'?1.0:level==='low'?1.8:1.35,
      quality=level==='high'?0.55:level==='low'?0.85:0.7;
  var doc=await PDFLib.PDFDocument.create();
  for(var i=1;i<=pdf.numPages;i++){var page=await pdf.getPage(i),vp=page.getViewport({scale:scale});
   var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
   await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
   var jpg=await new Promise(function(r){c.toBlob(function(b){b.arrayBuffer().then(r);},'image/jpeg',quality);});
   var emb=await doc.embedJpg(jpg),orig=page.getViewport({scale:1});
   var p=doc.addPage([orig.width,orig.height]);
   p.drawImage(emb,{x:0,y:0,width:orig.width,height:orig.height});}
  var out=await doc.save();
  if(out.length>=f.size){oDl('compressed.pdf',f);
   O('oCpOut').textContent='This PDF is already small ('+(f.size/1024).toFixed(0)+' KB) — compressing would make it bigger, so the original file was downloaded unchanged.';return;}
  oDl('compressed.pdf',new Blob([out],{type:'application/pdf'}));
  O('oCpOut').textContent='Done! Original: '+(f.size/1024).toFixed(0)+' KB → Compressed: '+(out.length/1024).toFixed(0)+' KB ('+Math.round((1-out.length/f.size)*100)+'% smaller). Note: pages become images, so text is no longer selectable.';
 }catch(e){O('oCpOut').textContent='Could not compress this PDF ('+(e&&e.message?e.message:e)+').';}};
// PDF watermark
if(O('oWmBtn'))O('oWmBtn').onclick=async function(){var f=O('oWmFile').files[0];
 if(!f){O('oWmOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfLibReady('oWmOut'))return;
 try{var doc=await oLoadPdf(f),font=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  var text=O('oWmText').value||'CONFIDENTIAL';
  var wmSize=44;while(wmSize>14&&font.widthOfTextAtSize(text,wmSize)>520)wmSize-=2;
  doc.getPages().forEach(function(p){var s=p.getSize();
   p.drawText(text,{x:s.width/2-font.widthOfTextAtSize(text,wmSize)/2,y:s.height/2,size:wmSize,font:font,
    color:PDFLib.rgb(0.85,0.3,0.1),opacity:0.22,rotate:PDFLib.degrees(35)});});
  oDl('watermarked.pdf',new Blob([await doc.save()],{type:'application/pdf'}));
  O('oWmOut').textContent='Done! Watermark added to every page and downloaded.';
 }catch(e){O('oWmOut').textContent='Could not add watermark to this PDF.';}};
// PDF page numbers
if(O('oPnBtn'))O('oPnBtn').onclick=async function(){var f=O('oPnFile').files[0];
 if(!f){O('oPnOut').textContent='Choose a PDF file first.';return;}
 if(!oPdfLibReady('oPnOut'))return;
 try{var doc=await oLoadPdf(f),font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  var pages=doc.getPages(),start=+O('oPnStart').value||1;
  pages.forEach(function(p,i){var s=p.getSize(),label=''+(start+i);
   p.drawText(label,{x:s.width/2-font.widthOfTextAtSize(label,12)/2,y:24,size:12,font:font,color:PDFLib.rgb(0.2,0.2,0.2)});});
  oDl('numbered.pdf',new Blob([await doc.save()],{type:'application/pdf'}));
  O('oPnOut').textContent='Done! Page numbers added to '+pages.length+' page(s).';
 }catch(e){O('oPnOut').textContent='Could not add page numbers to this PDF.';}};
// Sign PDF (draw signature, place on last page)
var oSignDraw=false,oSigned=false;
if(O('oSgCanvas')){var sc=O('oSgCanvas'),sx=sc.getContext('2d');
 sx.lineWidth=2.5;sx.lineCap='round';sx.strokeStyle='#17233b';
 var pos=function(e){var r=sc.getBoundingClientRect();
  var cx=(e.touches?e.touches[0].clientX:e.clientX),cy=(e.touches?e.touches[0].clientY:e.clientY);
  return{x:(cx-r.left)*sc.width/r.width,y:(cy-r.top)*sc.height/r.height};};
 sc.addEventListener('pointerdown',function(e){oSignDraw=true;oSigned=true;var p=pos(e);sx.beginPath();sx.moveTo(p.x,p.y);e.preventDefault();});
 sc.addEventListener('pointermove',function(e){if(!oSignDraw)return;var p=pos(e);sx.lineTo(p.x,p.y);sx.stroke();e.preventDefault();});
 ['pointerup','pointerleave'].forEach(function(ev){sc.addEventListener(ev,function(){oSignDraw=false;});});}
if(O('oSgClear'))O('oSgClear').onclick=function(){var c=O('oSgCanvas');c.getContext('2d').clearRect(0,0,c.width,c.height);oSigned=false;};
if(O('oSgBtn'))O('oSgBtn').onclick=async function(){var f=O('oSgFile').files[0];
 if(!f){O('oSgOut').textContent='Choose a PDF file first, then draw your signature.';return;}
 if(!oSigned){O('oSgOut').textContent='Draw your signature in the box first.';return;}
 if(!oPdfLibReady('oSgOut'))return;
 try{var doc=await oLoadPdf(f);
  var png=await new Promise(function(r){O('oSgCanvas').toBlob(function(b){b.arrayBuffer().then(r);},'image/png');});
  var emb=await doc.embedPng(png),pages=doc.getPages(),page=pages[pages.length-1],s=page.getSize();
  page.drawImage(emb,{x:s.width-230,y:36,width:190,height:72});
  var font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  page.drawText('Signed: '+oToday(),{x:s.width-230,y:22,size:9,font:font});
  oDl('signed.pdf',new Blob([await doc.save()],{type:'application/pdf'}));
  O('oSgOut').textContent='Done! Signature placed at the bottom-right of the last page.';
 }catch(e){O('oSgOut').textContent='Could not sign this PDF.';}};
// OCR image to text — Urdu improved: urd+eng, photo clean-up, page mode, confidence, RTL, download.
function oOcrClean(img){
 var target=Math.min(3000,Math.max(1600,img.naturalWidth));
 var scale=target/img.naturalWidth;
 var c=document.createElement('canvas');
 c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);
 var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 x.drawImage(img,0,0,c.width,c.height);
 try{
  var id=x.getImageData(0,0,c.width,c.height),d=id.data,hist=new Array(256).fill(0),i,g;
  for(i=0;i<d.length;i+=4){g=Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);d[i]=d[i+1]=d[i+2]=g;hist[g]++;}
  var total=c.width*c.height,lo=0,hi=255,acc=0;
  for(i=0;i<256;i++){acc+=hist[i];if(acc>total*0.02){lo=i;break;}}
  acc=0;for(i=255;i>=0;i--){acc+=hist[i];if(acc>total*0.02){hi=i;break;}}
  if(hi-lo>30){for(i=0;i<d.length;i+=4){g=Math.max(0,Math.min(255,Math.round((d[i]-lo)*255/(hi-lo))));d[i]=d[i+1]=d[i+2]=g;}}
  x.putImageData(id,0,0);
  // light sharpen, blended so Urdu strokes stay smooth
  var src=x.getImageData(0,0,c.width,c.height),sd=src.data;
  var outId=x.createImageData(c.width,c.height),od=outId.data,W=c.width,H=c.height;
  for(var yy=0;yy<H;yy++)for(var xx=0;xx<W;xx++){
   var o=(yy*W+xx)*4;
   var up=sd[(Math.max(0,yy-1)*W+xx)*4],dn=sd[(Math.min(H-1,yy+1)*W+xx)*4];
   var lf=sd[(yy*W+Math.max(0,xx-1))*4],rt=sd[(yy*W+Math.min(W-1,xx+1))*4];
   var v=sd[o]*1.6-(up+dn+lf+rt)*0.15;
   v=Math.max(0,Math.min(255,Math.round(v)));
   od[o]=od[o+1]=od[o+2]=v;od[o+3]=255;
  }
  x.putImageData(outId,0,0);
 }catch(e){}
 return c;
}
if(O('oOcrFile'))O('oOcrFile').onchange=function(){
 var f=this.files[0];if(!f||!O('oOcrImg'))return;
 O('oOcrImg').src=URL.createObjectURL(f);O('oOcrImg').style.display='block';
 O('oOcrOut').textContent='Photo ready. Choose language and press Extract Text. Urdu + English works best for mixed pages.';
};
if(O('oOcrBtn'))O('oOcrBtn').onclick=async function(){
 var f=O('oOcrFile').files[0];
 if(!f){O('oOcrOut').textContent='Choose an image with text first.';return;}
 if(typeof Tesseract==='undefined'){O('oOcrOut').textContent='OCR library could not load. Check internet and refresh.';return;}
 var lang=O('oOcrLang').value,btnEl=O('oOcrBtn');
 btnEl.disabled=true;
 O('oOcrOut').textContent='Preparing photo… first time the language file downloads and can take a minute.';
 try{
  var input=f;
  if(O('oOcrClean')&&O('oOcrClean').checked){
   var img=await new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=rej;im.src=URL.createObjectURL(f);});
   input=oOcrClean(img);
  }
  var worker=await Tesseract.createWorker(lang,1,{logger:function(m){
   if(m.status==='recognizing text')O('oOcrOut').textContent='Reading text… '+Math.round(m.progress*100)+'%';
   else if(m.status&&m.progress!=null)O('oOcrOut').textContent='Loading language… '+Math.round(m.progress*100)+'%';
  }});
  await worker.setParameters({tessedit_pageseg_mode:(O('oOcrMode')?O('oOcrMode').value:'3'),preserve_interword_spaces:'1'});
  var res=await worker.recognize(input);
  await worker.terminate();
  var text=(res.data.text||'').trim();
  var ta=O('oOcrText');ta.value=text;
  var rtl=/urd|ara/.test(lang);
  ta.dir=rtl?'rtl':'ltr';ta.style.textAlign=rtl?'right':'left';
  ta.style.fontSize=rtl?'20px':'';ta.style.lineHeight='2';
  var conf=res.data.confidence!=null?Math.round(res.data.confidence):null;
  O('oOcrOut').textContent=text
   ?('Done! '+(conf!=null?('Confidence about '+conf+'%. '):'')+'Check the text — Urdu OCR works best on clear, straight, printed text; handwriting and blur cause mistakes.')
   :'No text was found. Try a clearer, straighter, well-lit photo, or a different language / page mode.';
 }catch(e){O('oOcrOut').textContent='Could not read text from this image. Check internet for the first language download, then try again.';}
 btnEl.disabled=false;
};
if(O('oOcrCopy'))O('oOcrCopy').onclick=function(){
 if(!O('oOcrText').value.trim()){O('oOcrOut').textContent='Extract text first, then copy.';return;}
 oCopy(O('oOcrText').value);O('oOcrOut').textContent='Copied.';
};
if(O('oOcrDl'))O('oOcrDl').onclick=function(){
 if(!O('oOcrText').value.trim()){O('oOcrOut').textContent='Extract text first, then download.';return;}
 oDl('ocr-text.txt',new Blob([O('oOcrText').value],{type:'text/plain;charset=utf-8'}));
 O('oOcrOut').textContent='Downloading ocr-text.txt.';
};
// Document scanner (enhance photo of a document)
var oScanImg=null;
if(O('oScFile'))O('oScFile').onchange=function(){var f=this.files[0];if(!f)return;
 var img=new Image();img.onload=function(){oScanImg=img;oScanRender();};img.src=URL.createObjectURL(f);};
function oScanRender(){if(!oScanImg)return;var c=O('oScCanvas'),x=c.getContext('2d');
 var scale=Math.min(1,1000/oScanImg.naturalWidth);
 c.width=oScanImg.naturalWidth*scale;c.height=oScanImg.naturalHeight*scale;
 x.drawImage(oScanImg,0,0,c.width,c.height);
 var d=x.getImageData(0,0,c.width,c.height),px=d.data,level=+O('oScLevel').value||160,contrast=+O('oScContrast').value||40;
 var factor=(259*(contrast+255))/(255*(259-contrast));
 for(var i=0;i<px.length;i+=4){var g=0.299*px[i]+0.587*px[i+1]+0.114*px[i+2];
  g=factor*(g-128)+128;if(O('oScBw').checked)g=g>level?255:0;
  g=Math.max(0,Math.min(255,g));px[i]=px[i+1]=px[i+2]=g;}
 x.putImageData(d,0,0);
 O('oScOut').textContent='Enhanced scan ready — adjust sliders, then download.';}
['oScLevel','oScContrast','oScBw'].forEach(function(id){if(O(id))O(id).addEventListener('input',oScanRender);});
if(O('oScDl'))O('oScDl').onclick=function(){if(!oScanImg){O('oScOut').textContent='Choose a document photo first.';return;}
 O('oScCanvas').toBlob(function(b){oDl('scanned-document.jpg',b);},'image/jpeg',0.92);};
if(O('oScPdf'))O('oScPdf').onclick=async function(){if(!oScanImg){O('oScOut').textContent='Choose a document photo first.';return;}
 if(!oPdfLibReady('oScOut'))return;
 var jpg=await new Promise(function(r){O('oScCanvas').toBlob(function(b){b.arrayBuffer().then(r);},'image/jpeg',0.92);});
 var doc=await PDFLib.PDFDocument.create(),emb=await doc.embedJpg(jpg);
 var page=doc.addPage([595,842]),sc=Math.min(555/emb.width,802/emb.height);
 page.drawImage(emb,{x:(595-emb.width*sc)/2,y:(842-emb.height*sc)/2,width:emb.width*sc,height:emb.height*sc});
 oDl('scanned-document.pdf',new Blob([await doc.save()],{type:'application/pdf'}));};
}

// ===== Professional polish (audit 1 Jan 2027) =====
if(typeof document!=='undefined'){
 // Result boxes announce updates and stay hidden while empty
 document.querySelectorAll('.result').forEach(function(el){
  el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  var sync=function(){el.style.display=el.textContent.trim()?'':'none';};
  sync();new MutationObserver(sync).observe(el,{childList:true,characterData:true,subtree:true});
 });
 // Copy buttons show clear feedback
 document.querySelectorAll('button').forEach(function(b){
  if(!/copy/i.test(b.textContent))return;
  b.addEventListener('click',function(){
   var old=b.textContent;
   setTimeout(function(){b.textContent='Copied \u2713';setTimeout(function(){b.textContent=old;},1400);},60);
  });
 });
 // Async buttons disable while working (no double downloads)
 document.querySelectorAll('button').forEach(function(b){
  if(typeof b.onclick!=='function')return;
  var orig=b.onclick;
  b.onclick=function(ev){
   if(b.disabled)return;
   var r;
   try{r=orig.call(b,ev);}catch(e){throw e;}
   if(r&&typeof r.then==='function'){
    b.disabled=true;b.setAttribute('aria-busy','true');
    var done=function(){b.disabled=false;b.removeAttribute('aria-busy');};
    r.then(done,done);
   }
   return r;
  };
 });
 // Print/Copy before Generate: generate first so output is never blank
 [['oAgPrint','oAgBtn','oAgOut'],['oAgCopy','oAgBtn','oAgOut'],
  ['oMinPrint','oMinBtn','oMinOut'],['oMinCopy','oMinBtn','oMinOut'],
  ['oBlPrint','oBlBtn','oBlOut'],['oBlCopy','oBlBtn','oBlOut'],
  ['oClPrint','oClBtn','oClOut'],['oClCopy','oClBtn','oClOut'],
  ['oRlPrint','oRlBtn','oRlOut'],['oRlCopy','oRlBtn','oRlOut'],
  ['oEsCopy','oEsBtn','oEsOut']].forEach(function(t){
  var btn=document.getElementById(t[0]),gen=document.getElementById(t[1]),out=document.getElementById(t[2]);
  if(btn&&gen&&out&&typeof btn.onclick==='function'){
   var orig2=btn.onclick;
   btn.onclick=function(ev){if(!out.textContent.trim())gen.click();if(/^(Enter|Add|Type|Please)/.test(out.textContent.trim()))return;return orig2.call(btn,ev);};
  }
 });
 // Enter key runs the main action from single-line inputs
 document.querySelectorAll('.tool input:not([type=file]):not([type=checkbox]):not([type=radio])').forEach(function(inp){
  inp.addEventListener('keydown',function(e){
   if(e.key!=='Enter')return;
   var tool=inp.closest('.tool');if(!tool)return;
   var main=tool.querySelector('button.act:not(.ghost)')||tool.querySelector('button.act');
   if(main){e.preventDefault();main.click();}
  });
 });
}

/* SDT features loader */
(function(){if(window.__sdtFeatures||window.__sdtLoading)return;window.__sdtLoading=1;var s=document.createElement('script');s.src='features.js?v=20270102famousslide1';s.defer=true;document.head.appendChild(s);})();
