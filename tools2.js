// Shahid Digital Tools — 75 professional tools (batch 2). All run in browser.
'use strict';
(function(){
var app=document.getElementById('toolApp');if(!app)return;
var slug=app.dataset.tool;
function el(tag,attrs,text){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}if(text!=null)e.textContent=text;return e;}
function field(label,input){var w=el('div');w.style.margin='12px 0';var l=el('label',null,label);l.style.cssText='display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a';w.appendChild(l);w.appendChild(input);app.appendChild(w);return input;}
function inp(type,val,ph){var i=el('input',{type:type||'text'});if(val!=null)i.value=val;if(ph)i.placeholder=ph;return i;}
function area(val,ph){var t=el('textarea');if(val)t.value=val;if(ph)t.placeholder=ph;return t;}
function sel(opts,val){var s=el('select');opts.forEach(function(o){var op=el('option',{value:o[0]},o[1]);s.appendChild(op);});if(val)s.value=val;return s;}
function btn(text,fn,ghost){var b=el('button',{type:'button',class:'act'+(ghost?' ghost':'')},text);b.onclick=function(){try{var r=fn(b);if(r&&r.catch)r.catch(function(e){out('Error: '+(e&&e.message||e));});}catch(e){out('Error: '+(e&&e.message||e));}};app.appendChild(b);return b;}
var outBox=el('div',{class:'result'});outBox.style.cssText='white-space:pre-wrap;margin-top:18px;line-height:1.6;word-break:break-word';
function out(t){outBox.textContent=t==null?'':t;}
function outHTML(h){outBox.innerHTML=h;}
function finish(){app.appendChild(outBox);}
function num(i,d){var v=parseFloat(i.value);return isNaN(v)?(d||0):v;}
function fmt(n,d){return (+n).toLocaleString(undefined,{maximumFractionDigits:d==null?2:d});}
function dl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);}
function dlText(name,text,type){dl(name,new Blob([text],{type:type||'text/plain;charset=utf-8'}));}
function copyBtn(get){btn('Copy Result',function(b){var t=typeof get==='function'?get():get;if(!t){out('Nothing to copy yet.');return;}var done=function(){b.textContent='Copied!';setTimeout(function(){b.textContent='Copy Result';},1500);};if(navigator.clipboard)navigator.clipboard.writeText(t).then(done);else{try{var ta=area(t);document.body.appendChild(ta);ta.select();if(document.execCommand)document.execCommand('copy');ta.remove();}catch(e){}done();}},true);}
function fileIn(accept,multiple){var i=inp('file');i.accept=accept||'';if(multiple)i.multiple=true;return i;}
function readBuf(f){return f.arrayBuffer();}
function loadImg(file){return new Promise(function(res,rej){var url=URL.createObjectURL(file),im=new Image();im.onload=function(){res(im);};im.onerror=function(){rej(new Error('Could not open this image.'));};im.src=url;});}
function canvasDL(cv,name,type,q){cv.toBlob(function(b){if(b)dl(name,b);},type||'image/png',q);}
function preview(cv){var old=app.querySelector('canvas.preview');if(old)old.remove();cv.className='preview';cv.style.cssText='display:block;margin:18px auto;border:1px solid #d7e0ee;border-radius:12px;max-width:100%';if(outBox.parentNode===app)app.insertBefore(cv,outBox);else app.appendChild(cv);}
function esc(s){return (''+s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function pdfDoc(buf,pw){if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS;return pdfjsLib.getDocument({data:buf,password:pw||undefined}).promise;}
async function pdfLibDoc(f){return PDFLib.PDFDocument.load(await readBuf(f),{ignoreEncryption:true});}
function parsePages(str,total){var set=[];(str||'').split(',').forEach(function(p){p=p.trim();if(!p)return;var m=p.match(/^(\d+)\s*-\s*(\d+)$/);if(m){var a=Math.min(+m[1],+m[2]),b=Math.max(+m[1],+m[2]);for(var i=a;i<=b;i++)if(i>=1&&i<=total&&set.indexOf(i-1)<0)set.push(i-1);}else{var n=parseInt(p,10);if(n>=1&&n<=total&&set.indexOf(n-1)<0)set.push(n-1);}});return set;}

/* ---------- PDF tools ---------- */
var PDFTOOLS={
'delete-pdf-pages':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));var p=field('Pages to delete (example: 2, 5-7)',inp('text','','2, 5-7'));
 btn('Delete Pages & Download',async function(){if(!f.files[0])return out('Please choose a PDF file first.');var doc=await pdfLibDoc(f.files[0]);var total=doc.getPageCount();var del=parsePages(p.value,total);if(!del.length)return out('Enter valid page numbers. This PDF has '+total+' page(s).');if(del.length>=total)return out('You cannot delete every page.');var keep=[];for(var i=0;i<total;i++)if(del.indexOf(i)<0)keep.push(i);var nd=await PDFLib.PDFDocument.create();(await nd.copyPages(doc,keep)).forEach(function(pg){nd.addPage(pg);});dl('deleted-pages.pdf',new Blob([await nd.save()],{type:'application/pdf'}));out('Done. Removed '+del.length+' page(s). New PDF has '+keep.length+' page(s) and is downloading.');});},
'reorder-pdf-pages':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));var p=field('New page order (example: 3,1,2,4)',inp('text','','3,1,2,4'));
 btn('Reorder & Download',async function(){if(!f.files[0])return out('Please choose a PDF file first.');var doc=await pdfLibDoc(f.files[0]);var total=doc.getPageCount();var order=(p.value||'').split(',').map(function(x){return parseInt(x,10)-1;}).filter(function(x){return x>=0&&x<total;});if(!order.length)return out('Enter the new order. This PDF has '+total+' page(s), example: '+Array.from({length:total},function(_,i){return total-i;}).join(','));var nd=await PDFLib.PDFDocument.create();(await nd.copyPages(doc,order)).forEach(function(pg){nd.addPage(pg);});dl('reordered.pdf',new Blob([await nd.save()],{type:'application/pdf'}));out('Done. New PDF has '+order.length+' page(s) in your order and is downloading.');});},
'crop-pdf':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));var m=field('Crop margin from every side (%)',inp('number',10));m.min=0;m.max=45;
 btn('Crop & Download',async function(){if(!f.files[0])return out('Please choose a PDF file first.');var pct=Math.min(45,Math.max(0,num(m,10)));var doc=await pdfLibDoc(f.files[0]);doc.getPages().forEach(function(pg){var s=pg.getSize(),x=s.width*pct/100,y=s.height*pct/100;pg.setCropBox(x,y,s.width-2*x,s.height-2*y);});dl('cropped.pdf',new Blob([await doc.save()],{type:'application/pdf'}));out('Done. Cropped '+pct+'% from every side of '+doc.getPageCount()+' page(s). Downloading.');});},
'extract-images-from-pdf':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));
 btn('Extract Images (ZIP)',async function(){if(!f.files[0])return out('Please choose a PDF file first.');out('Reading PDF…');var doc=await pdfDoc(await readBuf(f.files[0]));var zip=new JSZip(),count=0;
  for(var pn=1;pn<=doc.numPages;pn++){var page=await doc.getPage(pn);var ops=await page.getOperatorList();var seen={};
   for(var i=0;i<ops.fnArray.length;i++){if(ops.fnArray[i]!==pdfjsLib.OPS.paintImageXObject)continue;var name=ops.argsArray[i][0];if(seen[name])continue;seen[name]=1;
    var img=await new Promise(function(res){try{page.objs.get(name,function(o){res(o);});}catch(e){res(null);}});
    if(!img||!img.width)continue;var cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;var cx=cv.getContext('2d');
    try{if(img.bitmap){cx.drawImage(img.bitmap,0,0);}else if(img.data){var id=cx.createImageData(img.width,img.height);var d=img.data,kind=img.kind;
      if(kind===pdfjsLib.ImageKind.RGBA_32BPP||d.length===img.width*img.height*4)id.data.set(d);
      else if(kind===pdfjsLib.ImageKind.RGB_24BPP||d.length===img.width*img.height*3){for(var j=0,k=0;j<d.length;j+=3,k+=4){id.data[k]=d[j];id.data[k+1]=d[j+1];id.data[k+2]=d[j+2];id.data[k+3]=255;}}
      else if(kind===pdfjsLib.ImageKind.GRAYSCALE_1BPP){for(var y=0;y<img.height;y++)for(var x=0;x<img.width;x++){var byte=d[y*Math.ceil(img.width/8)+(x>>3)];var bit=(byte>>(7-(x%8)))&1;var o=(y*img.width+x)*4;id.data[o]=id.data[o+1]=id.data[o+2]=bit?255:0;id.data[o+3]=255;}}
      else continue;cx.putImageData(id,0,0);}else continue;}catch(e){continue;}
    var blob=await new Promise(function(r){cv.toBlob(r,'image/png');});if(blob){count++;zip.file('page'+pn+'-image'+count+'.png',blob);}}}
  if(!count)return out('No embedded images found in this PDF. Scanned pages are one big image — try PDF to PNG instead.');
  dl('pdf-images.zip',await zip.generateAsync({type:'blob'}));out('Done. Extracted '+count+' image(s) into pdf-images.zip — downloading.');});},
'pdf-metadata-editor':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));var t=field('Title',inp());var a=field('Author',inp());var s=field('Subject',inp());var k=field('Keywords (comma separated)',inp());
 btn('Read Current Metadata',async function(){if(!f.files[0])return out('Please choose a PDF file first.');var d=await pdfLibDoc(f.files[0]);t.value=d.getTitle()||'';a.value=d.getAuthor()||'';s.value=d.getSubject()||'';k.value=(d.getKeywords()||'');out('Current metadata loaded above. Edit and press Save.');},true);
 btn('Save Metadata & Download',async function(){if(!f.files[0])return out('Please choose a PDF file first.');var d=await pdfLibDoc(f.files[0]);d.setTitle(t.value);d.setAuthor(a.value);d.setSubject(s.value);d.setKeywords(k.value.split(',').map(function(x){return x.trim();}).filter(Boolean));d.setProducer('Shahid Digital Tools');d.setModificationDate(new Date());dl('metadata-updated.pdf',new Blob([await d.save()],{type:'application/pdf'}));out('Done. Metadata saved. Downloading.');});},
'pdf-to-png':function(){var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));var sc=field('Quality / scale (1 = normal, 2 = sharp, 3 = print)',sel([['1','1x Normal'],['2','2x Sharp'],['3','3x Print']],'2'));
 btn('Convert to PNG (ZIP)',async function(){if(!f.files[0])return out('Please choose a PDF file first.');out('Converting…');var doc=await pdfDoc(await readBuf(f.files[0]));var zip=new JSZip();
  for(var pn=1;pn<=doc.numPages;pn++){var page=await doc.getPage(pn);var vp=page.getViewport({scale:+sc.value});var cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);await page.render({canvasContext:cx,viewport:vp}).promise;zip.file('page-'+pn+'.png',await new Promise(function(r){cv.toBlob(r,'image/png');}));out('Converting page '+pn+' of '+doc.numPages+'…');}
  dl('pdf-pages-png.zip',await zip.generateAsync({type:'blob'}));out('Done. '+doc.numPages+' PNG page(s) in pdf-pages-png.zip — downloading.');});},
'unlock-pdf':function(){var f=field('Choose your password-protected PDF',fileIn('.pdf,application/pdf'));var pw=field('PDF password (your own known password)',inp('password'));
 btn('Unlock & Download',async function(){if(!f.files[0])return out('Please choose a PDF file first.');out('Unlocking…');var doc;try{doc=await pdfDoc(await readBuf(f.files[0]),pw.value);}catch(e){return out('Could not open this PDF. Check the password is correct.');}
  var nd=await PDFLib.PDFDocument.create();
  for(var pn=1;pn<=doc.numPages;pn++){var page=await doc.getPage(pn);var vp=page.getViewport({scale:2});var cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);await page.render({canvasContext:cx,viewport:vp}).promise;var png=await nd.embedPng(await new Promise(function(r){cv.toBlob(function(b){b.arrayBuffer().then(r);},'image/png');}));var pg=nd.addPage([vp.width/2,vp.height/2]);pg.drawImage(png,{x:0,y:0,width:vp.width/2,height:vp.height/2});out('Unlocking page '+pn+' of '+doc.numPages+'…');}
  dl('unlocked.pdf',new Blob([await nd.save()],{type:'application/pdf'}));out('Done. Unlocked PDF downloading (no password). Note: pages are saved as clear images, so text is not selectable.');});}
};

/* ---------- Image tools ---------- */
function imgTool(setup){var f=field('Choose image',fileIn('image/*'));var state={img:null,file:null};
 f.onchange=async function(){if(!f.files[0])return;state.file=f.files[0];state.img=await loadImg(f.files[0]);out('Image loaded: '+state.img.naturalWidth+' × '+state.img.naturalHeight+' px.');if(setup.onLoad)setup.onLoad(state);};
 setup.build(state,function(){if(!state.img){out('Please choose an image first.');return false;}return true;});}
var IMGTOOLS={
'image-cropper':function(){var x,y,w,h;imgTool({build:function(st,ready){x=field('Left (px)',inp('number',0));y=field('Top (px)',inp('number',0));w=field('Width (px)',inp('number',400));h=field('Height (px)',inp('number',400));
 btn('Crop & Download PNG',function(){if(!ready())return;var sx=Math.max(0,num(x)),sy=Math.max(0,num(y)),sw=Math.min(num(w,400),st.img.naturalWidth-sx),sh=Math.min(num(h,400),st.img.naturalHeight-sy);if(sw<=0||sh<=0)return out('Crop area is outside the image.');var cv=document.createElement('canvas');cv.width=sw;cv.height=sh;cv.getContext('2d').drawImage(st.img,sx,sy,sw,sh,0,0,sw,sh);preview(cv);canvasDL(cv,'cropped.png');out('Cropped to '+sw+' × '+sh+' px. Downloading.');});},
 onLoad:function(st){w.value=Math.floor(st.img.naturalWidth*0.8);h.value=Math.floor(st.img.naturalHeight*0.8);}});},
'image-rotator-flipper':function(){var ang,flip;imgTool({build:function(st,ready){ang=field('Rotate',sel([['0','0°'],['90','90° right'],['180','180°'],['270','90° left']],'90'));flip=field('Flip',sel([['none','No flip'],['h','Flip horizontal (mirror)'],['v','Flip vertical']]));
 btn('Apply & Download PNG',function(){if(!ready())return;var a=+ang.value,swap=a===90||a===270;var cv=document.createElement('canvas');cv.width=swap?st.img.naturalHeight:st.img.naturalWidth;cv.height=swap?st.img.naturalWidth:st.img.naturalHeight;var cx=cv.getContext('2d');cx.translate(cv.width/2,cv.height/2);cx.rotate(a*Math.PI/180);cx.scale(flip.value==='h'?-1:1,flip.value==='v'?-1:1);cx.drawImage(st.img,-st.img.naturalWidth/2,-st.img.naturalHeight/2);preview(cv);canvasDL(cv,'rotated.png');out('Done. Downloading.');});}});},
'passport-photo-maker':function(){var size,bg;imgTool({build:function(st,ready){size=field('Photo size',sel([['413x531','35 × 45 mm (413 × 531 px)'],['600x600','2 × 2 inch / US (600 × 600 px)'],['413x472','35 × 40 mm (413 × 472 px)']]));
 bg=field('Background (used if photo does not fill)',inp('color','#ffffff'));
 btn('Make Passport Photo',function(){if(!ready())return;var p=size.value.split('x'),W=+p[0],H=+p[1];var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d');cx.fillStyle=bg.value;cx.fillRect(0,0,W,H);var scale=Math.max(W/st.img.naturalWidth,H/st.img.naturalHeight);var dw=st.img.naturalWidth*scale,dh=st.img.naturalHeight*scale;cx.drawImage(st.img,(W-dw)/2,0,dw,dh);preview(cv);canvasDL(cv,'passport-photo.png');out('Passport photo ready: '+W+' × '+H+' px. Center-cropped from the top — check your face is fully visible before printing.');});}});},
'image-watermark':function(){var txt,pos,op;imgTool({build:function(st,ready){txt=field('Watermark text',inp('text','© Shahid Digital Tools'));pos=field('Position',sel([['br','Bottom right'],['bl','Bottom left'],['center','Center (diagonal)'],['tile','Tiled across image']]));
 op=field('Opacity (10–100)',inp('number',60));
 btn('Add Watermark & Download',function(){if(!ready())return;var cv=document.createElement('canvas');cv.width=st.img.naturalWidth;cv.height=st.img.naturalHeight;var cx=cv.getContext('2d');cx.drawImage(st.img,0,0);var fs=Math.max(18,Math.round(cv.width/22));cx.font='700 '+fs+'px Arial';cx.fillStyle='rgba(255,255,255,'+(Math.min(100,Math.max(10,num(op,60)))/100)+')';cx.shadowColor='rgba(0,0,0,.55)';cx.shadowBlur=4;var tw=cx.measureText(txt.value).width;
  if(pos.value==='br')cx.fillText(txt.value,cv.width-tw-20,cv.height-24);else if(pos.value==='bl')cx.fillText(txt.value,20,cv.height-24);
  else if(pos.value==='center'){cx.save();cx.translate(cv.width/2,cv.height/2);cx.rotate(-Math.PI/6);cx.font='700 '+Math.round(fs*1.6)+'px Arial';cx.textAlign='center';cx.fillText(txt.value,0,0);cx.restore();}
  else{for(var yy=fs*2;yy<cv.height;yy+=fs*4)for(var xx=10;xx<cv.width;xx+=tw+70)cx.fillText(txt.value,xx,yy);}
  preview(cv);canvasDL(cv,'watermarked.png');out('Watermark added. Downloading.');});}});},
'blur-pixelate-image':function(){var mode,amt;imgTool({build:function(st,ready){mode=field('Effect',sel([['blur','Blur whole image'],['pixel','Pixelate whole image']]));
 amt=field('Strength (2–50)',inp('number',14));
 btn('Apply & Download PNG',function(){if(!ready())return;var s=Math.min(50,Math.max(2,num(amt,14)));var cv=document.createElement('canvas');cv.width=st.img.naturalWidth;cv.height=st.img.naturalHeight;var cx=cv.getContext('2d');
  if(mode.value==='blur'){cx.filter='blur('+s+'px)';cx.drawImage(st.img,-s,-s,cv.width+2*s,cv.height+2*s);}
  else{var w=Math.max(1,Math.round(cv.width/s)),h=Math.max(1,Math.round(cv.height/s));var t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(st.img,0,0,w,h);cx.imageSmoothingEnabled=false;cx.drawImage(t,0,0,w,h,0,0,cv.width,cv.height);}
  preview(cv);canvasDL(cv,mode.value==='blur'?'blurred.png':'pixelated.png');out('Done. Downloading.');});}});},
'svg-to-png':function(){var f=field('Choose SVG file',fileIn('.svg,image/svg+xml'));var w=field('Output width (px)',inp('number',1024));
 btn('Convert to PNG',async function(){if(!f.files[0])return out('Please choose an SVG file first.');var text=await f.files[0].text();var url=URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));var im=new Image();await new Promise(function(res,rej){im.onload=res;im.onerror=function(){rej(new Error('This SVG could not be opened.'));};im.src=url;});
  var W=Math.max(16,num(w,1024)),ratio=(im.naturalHeight||W)/(im.naturalWidth||W),H=Math.round(W*ratio);var cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(im,0,0,W,H);preview(cv);canvasDL(cv,'converted.png');out('Converted to PNG '+W+' × '+H+' px. Downloading.');});},
'png-to-ico':function(){imgTool({build:function(st,ready){btn('Convert to ICO (favicon)',function(){if(!ready())return;var sizes=[16,32,48],images=[];
  Promise.all(sizes.map(function(s){return new Promise(function(res){var cv=document.createElement('canvas');cv.width=s;cv.height=s;cv.getContext('2d').drawImage(st.img,0,0,s,s);cv.toBlob(function(b){b.arrayBuffer().then(function(ab){res({s:s,data:new Uint8Array(ab)});});},'image/png');});})).then(function(imgs){
   var header=6+16*imgs.length,offset=header,total=header+imgs.reduce(function(a,i){return a+i.data.length;},0);var buf=new ArrayBuffer(total),v=new DataView(buf),u=new Uint8Array(buf);
   v.setUint16(0,0,true);v.setUint16(2,1,true);v.setUint16(4,imgs.length,true);
   imgs.forEach(function(im,i){var o=6+i*16;u[o]=im.s===256?0:im.s;u[o+1]=im.s===256?0:im.s;v.setUint16(o+4,1,true);v.setUint16(o+6,32,true);v.setUint32(o+8,im.data.length,true);v.setUint32(o+12,offset,true);u.set(im.data,offset);offset+=im.data.length;});
   dl('favicon.ico',new Blob([buf],{type:'image/x-icon'}));out('ICO favicon ready (16, 32 and 48 px inside). Downloading.');});});}});},
'image-color-palette':function(){imgTool({build:function(st,ready){btn('Extract Colors',function(){if(!ready())return;var S=120,cv=document.createElement('canvas');cv.width=S;cv.height=Math.max(1,Math.round(S*st.img.naturalHeight/st.img.naturalWidth));var cx=cv.getContext('2d');cx.drawImage(st.img,0,0,cv.width,cv.height);var d=cx.getImageData(0,0,cv.width,cv.height).data,map={};
   for(var i=0;i<d.length;i+=16){if(d[i+3]<200)continue;var r=Math.min(255,Math.round(d[i]/32)*32),g=Math.min(255,Math.round(d[i+1]/32)*32),b=Math.min(255,Math.round(d[i+2]/32)*32);var key=r+','+g+','+b;map[key]=(map[key]||0)+1;}
   var top=Object.keys(map).sort(function(a,b){return map[b]-map[a];}).slice(0,10);
   outHTML(top.map(function(k){var p=k.split(',').map(Number);var hex='#'+p.map(function(x){return Math.min(255,x).toString(16).padStart(2,'0');}).join('').toUpperCase();return '<span style="display:inline-block;width:44px;height:44px;border-radius:8px;border:1px solid #ccc;background:'+hex+';vertical-align:middle;margin:4px"></span> <b>'+hex+'</b> rgb('+p.join(', ')+')<br>';}).join(''));});}});},
'photo-collage-maker':function(){var f=field('Choose 2–9 photos',fileIn('image/*',true));var cols=field('Columns',sel([['2','2 columns'],['3','3 columns'],['4','4 columns']],'3'));
 btn('Make Collage',async function(){var files=[].slice.call(f.files||[]).slice(0,9);if(files.length<2)return out('Please choose at least 2 photos.');var imgs=[];for(var i=0;i<files.length;i++)imgs.push(await loadImg(files[i]));
  var C=+cols.value,R=Math.ceil(imgs.length/C),cell=500,gap=10;var cv=document.createElement('canvas');cv.width=C*cell+(C+1)*gap;cv.height=R*cell+(R+1)*gap;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
  imgs.forEach(function(im,i){var x=gap+(i%C)*(cell+gap),y=gap+Math.floor(i/C)*(cell+gap);var sc=Math.max(cell/im.naturalWidth,cell/im.naturalHeight);var dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;cx.save();cx.beginPath();cx.rect(x,y,cell,cell);cx.clip();cx.drawImage(im,x+(cell-dw)/2,y+(cell-dh)/2,dw,dh);cx.restore();});
  preview(cv);canvasDL(cv,'collage.png');out('Collage ready with '+imgs.length+' photos. Downloading.');});},
'meme-generator':function(){var top,bot;imgTool({build:function(st,ready){top=field('Top text',inp('text','WHEN THE TOOL'));bot=field('Bottom text',inp('text','WORKS FIRST TIME'));
 btn('Make Meme & Download',function(){if(!ready())return;var cv=document.createElement('canvas');cv.width=st.img.naturalWidth;cv.height=st.img.naturalHeight;var cx=cv.getContext('2d');cx.drawImage(st.img,0,0);var fs=Math.max(24,Math.round(cv.width/11));cx.font='900 '+fs+'px Impact, Arial Black, sans-serif';cx.textAlign='center';cx.lineWidth=Math.max(3,fs/10);cx.strokeStyle='#000';cx.fillStyle='#fff';
  function line(t,y){t=(t||'').toUpperCase();while(cx.measureText(t).width>cv.width-30&&fs>14){fs-=4;cx.font='900 '+fs+'px Impact, Arial Black, sans-serif';}cx.strokeText(t,cv.width/2,y);cx.fillText(t,cv.width/2,y);}
  line(top.value,fs+14);line(bot.value,cv.height-20);preview(cv);canvasDL(cv,'meme.png');out('Meme ready. Downloading.');});}});}
};

/* ---------- Text tools ---------- */
function textTool(build){build();}
var TEXTTOOLS={
'text-diff-checker':function(){var a=field('Original text',area('The quick brown fox\njumps over the dog'));var b=field('Changed text',area('The quick red fox\njumps over the cat\nNew line added'));
 btn('Compare Texts',function(){var A=a.value.split('\n'),B=b.value.split('\n'),m=A.length,n=B.length;
  var dp=[];for(var i=0;i<=m;i++){dp.push(new Array(n+1).fill(0));}
  for(i=m-1;i>=0;i--)for(var j=n-1;j>=0;j--)dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  var html='',x=0,y=0,add=0,del=0,same=0;
  while(x<m&&y<n){if(A[x]===B[y]){html+='<div>'+esc(A[x])+'</div>';x++;y++;same++;}
   else if(dp[x+1][y]>=dp[x][y+1]){html+='<div style="background:#fee2e2">− '+esc(A[x])+'</div>';x++;del++;}
   else{html+='<div style="background:#dcfce7">+ '+esc(B[y])+'</div>';y++;add++;}}
  while(x<m){html+='<div style="background:#fee2e2">− '+esc(A[x++])+'</div>';del++;}
  while(y<n){html+='<div style="background:#dcfce7">+ '+esc(B[y++])+'</div>';add++;}
  outHTML('<b>'+same+' same, '+add+' added, '+del+' removed line(s)</b><br><br>'+html);});},
'find-and-replace-text':function(){var t=field('Your text',area('I love apples. Apples are sweet.'));var f=field('Find',inp('text','apples'));var r=field('Replace with',inp('text','mangoes'));var cs=field('Case sensitive?',sel([['no','No — match any case'],['yes','Yes — exact case']]));
 btn('Replace All',function(){if(!f.value)return out('Enter the text to find.');var flags='g'+(cs.value==='yes'?'':'i');var re=new RegExp(f.value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),flags);var count=(t.value.match(re)||[]).length;t.value=t.value.replace(re,r.value);out('Replaced '+count+' time(s).');});
 copyBtn(function(){return t.value;});btn('Download .txt',function(){dlText('replaced.txt',t.value);},true);},
'sort-lines':function(){var t=field('Lines (one per line)',area('Banana\napple\nCherry\n10\n2'));var mode=field('Sort order',sel([['az','A to Z'],['za','Z to A'],['num','Numbers small to big'],['len','Shortest to longest']]));
 btn('Sort Lines',function(){var lines=t.value.split('\n').filter(function(l){return l.trim()!=='';});
  if(mode.value==='az')lines.sort(function(a,b){return a.localeCompare(b);});
  else if(mode.value==='za')lines.sort(function(a,b){return b.localeCompare(a);});
  else if(mode.value==='num')lines.sort(function(a,b){return parseFloat(a)-parseFloat(b);});
  else lines.sort(function(a,b){return a.length-b.length;});
  t.value=lines.join('\n');out('Sorted '+lines.length+' line(s).');});
 copyBtn(function(){return t.value;});},
'remove-extra-spaces':function(){var t=field('Your text',area('Hello    world.   This  has   extra spaces.\n\n\n\nAnd blank lines.'));
 btn('Clean Spaces',function(){var before=t.value.length;t.value=t.value.replace(/[ \t]+/g,' ').replace(/ +\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();out('Cleaned. Removed '+(before-t.value.length)+' extra character(s).');});
 copyBtn(function(){return t.value;});},
'slug-generator':function(){var t=field('Title / text',inp('text','Best Free Online Tools 2027!'));
 btn('Generate Slug',function(){var s=t.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');out(s||'Enter some text first.');});
 copyBtn(function(){return outBox.textContent;});},
'reading-time-calculator':function(){var t=field('Paste your article / text',area());var wpm=field('Reading speed (words per minute)',inp('number',200));
 btn('Calculate Reading Time',function(){var words=(t.value.trim().match(/\S+/g)||[]).length;if(!words)return out('Paste some text first.');var mins=words/Math.max(50,num(wpm,200));var speak=words/150;
  out(words.toLocaleString()+' words\nReading time: about '+Math.ceil(mins)+' minute(s) ('+fmt(mins,1)+' min)\nSpeaking time: about '+Math.ceil(speak)+' minute(s)');});},
'email-extractor':function(){var t=field('Paste text with emails',area('Contact ali@example.com or support@shop.pk for help. Also ali@example.com again.'));
 btn('Extract Emails',function(){var found=t.value.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[];var uniq=[...new Set(found.map(function(e){return e.toLowerCase();}))];
  out(uniq.length?uniq.length+' unique email(s):\n'+uniq.join('\n'):'No email addresses found.');});
 copyBtn(function(){return outBox.textContent.replace(/^\d+ unique email\(s\):\n/,'');});},
'url-extractor':function(){var t=field('Paste text with links',area('Visit https://example.com/page and www.google.com today.'));
 btn('Extract URLs',function(){var found=t.value.match(/(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi)||[];found=found.map(function(u){return u.replace(/[.,;:!?)]+$/,'');});var uniq=[...new Set(found)];
  out(uniq.length?uniq.length+' unique URL(s):\n'+uniq.join('\n'):'No URLs found.');});
 copyBtn(function(){return outBox.textContent.replace(/^\d+ unique URL\(s\):\n/,'');});},
'morse-code-converter':function(){var t=field('Text or Morse code',area('SOS HELP'));var MAP={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.','?':'..--..','.':'.-.-.-',',':'--..--'};
 btn('Text → Morse',function(){out(t.value.toUpperCase().split('').map(function(c){return c===' '?'/':(MAP[c]||'');}).filter(Boolean).join(' '));});
 btn('Morse → Text',function(){var rev={};Object.keys(MAP).forEach(function(k){rev[MAP[k]]=k;});out(t.value.trim().split(/\s+/).map(function(c){return c==='/'?' ':(rev[c]||'');}).join(''));},true);
 copyBtn(function(){return outBox.textContent;});},
'fancy-text-generator':function(){var t=field('Your name / text',inp('text','Shahid'));
 btn('Generate Fancy Styles',function(){var s=t.value;if(!s.trim())return out('Enter some text first.');
  function map(ranges){return s.split('').map(function(c){var code=c.charCodeAt(0);
   if(code>=65&&code<=90)return String.fromCodePoint(ranges[0]+code-65);
   if(code>=97&&code<=122)return String.fromCodePoint(ranges[1]+code-97);
   if(code>=48&&code<=57&&ranges[2])return String.fromCodePoint(ranges[2]+code-48);return c;}).join('');}
  var circ=s.split('').map(function(c){var code=c.toLowerCase().charCodeAt(0);return code>=97&&code<=122?String.fromCodePoint(0x24D0+code-97):c;}).join('');
  var styles=[['Bold',map([0x1D400,0x1D41A,0x1D7CE])],['Italic',map([0x1D434,0x1D44E])],['Bold Italic',map([0x1D468,0x1D482])],['Script',map([0x1D49C,0x1D4B6])],['Double-struck',map([0x1D538,0x1D552,0x1D7D8])],['Monospace',map([0x1D670,0x1D68A,0x1D7F6])],['Circled',circ],['Small caps',s.toUpperCase().split('').map(function(c){return{ A:'ᴀ',B:'ʙ',C:'ᴄ',D:'ᴅ',E:'ᴇ',F:'ꜰ',G:'ɢ',H:'ʜ',I:'ɪ',J:'ᴊ',K:'ᴋ',L:'ʟ',M:'ᴍ',N:'ɴ',O:'ᴏ',P:'ᴘ',Q:'ǫ',R:'ʀ',S:'ꜱ',T:'ᴛ',U:'ᴜ',V:'ᴠ',W:'ᴡ',X:'x',Y:'ʏ',Z:'ᴢ'}[c]||c;}).join('')]];
  out(styles.map(function(x){return x[0]+': '+x[1];}).join('\n'));});
 copyBtn(function(){return outBox.textContent;});},
'password-strength-checker':function(){var p=field('Password to check (stays in your browser)',inp('password'));
 btn('Check Strength',function(){var s=p.value;if(!s)return out('Enter a password first.');var score=0,tips=[];
  if(s.length>=8)score++;else tips.push('Use at least 8 characters (12+ is better).');
  if(s.length>=12)score++;
  if(/[a-z]/.test(s)&&/[A-Z]/.test(s))score++;else tips.push('Mix UPPERCASE and lowercase letters.');
  if(/\d/.test(s))score++;else tips.push('Add numbers.');
  if(/[^A-Za-z0-9]/.test(s))score++;else tips.push('Add a symbol like ! @ # $.');
  if(/(.)\1\1/.test(s)||/123|abc|password|qwerty/i.test(s)){score=Math.max(0,score-2);tips.push('Avoid repeats and common words/sequences.');}
  var labels=['Very weak','Weak','Fair','Good','Strong','Excellent'];
  out('Strength: '+labels[score]+' ('+score+'/5) — '+s.length+' characters'+(tips.length?'\n\nImprove it:\n• '+tips.join('\n• '):'\n\nGreat password. Keep it unique for every account.'));});}
};

/* ---------- Office / business ---------- */
function printDoc(title,html){var w=window.open('','_blank');if(!w){out('Please allow pop-ups to print / save as PDF.');return;}
 w.document.write('<!DOCTYPE html><html><head><title>'+esc(title)+'</title><style>body{font-family:Arial,sans-serif;color:#111;margin:40px;line-height:1.6}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:8px;text-align:left}.right{text-align:right}</style></head><body>'+html+'<script>window.onload=function(){window.print()}<\/script></body></html>');w.document.close();}
function itemsField(label){return field(label||'Items — one per line: Item name | Qty | Price',area('Website design | 1 | 50000\nHosting (1 year) | 1 | 8000'));}
function parseItems(t){return t.split('\n').filter(function(l){return l.trim();}).map(function(l){var p=l.split('|').map(function(x){return x.trim();});return{name:p[0]||'',qty:parseFloat(p[1])||1,price:parseFloat((p[2]||'0').replace(/,/g,''))||0};});}
function itemsTable(items,cur){var total=0;var rows=items.map(function(it,i){var amt=it.qty*it.price;total+=amt;return '<tr><td>'+(i+1)+'</td><td>'+esc(it.name)+'</td><td>'+it.qty+'</td><td class="right">'+fmt(it.price)+'</td><td class="right">'+fmt(amt)+'</td></tr>';}).join('');
 return{html:'<table><tr><th>#</th><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>'+rows+'<tr><td colspan="4" class="right"><b>Total</b></td><td class="right"><b>'+esc(cur)+' '+fmt(total)+'</b></td></tr></table>',total:total};}
var OFFICETOOLS={
'quotation-generator':function(){var biz=field('Your business name',inp('text','Shahid Digital Designs'));var client=field('Client name',inp('text','Client Name'));var cur=field('Currency',inp('text','Rs.'));var items=itemsField();var valid=field('Valid for (days)',inp('number',15));
 btn('Create Quotation (Print / PDF)',function(){var it=parseItems(items.value);if(!it.length)return out('Add at least one item.');var tb=itemsTable(it,cur.value);
  printDoc('Quotation','<h1>QUOTATION</h1><p><b>'+esc(biz.value)+'</b><br>Date: '+new Date().toLocaleDateString()+'<br>To: '+esc(client.value)+'</p>'+tb.html+'<p>This quotation is valid for '+esc(valid.value)+' days.</p>');
  out('Quotation created. Total: '+cur.value+' '+fmt(tb.total)+'. Use the print window to save as PDF.');});},
'purchase-order-generator':function(){var biz=field('Your company name',inp('text','My Company'));var vendor=field('Vendor / supplier name',inp('text','Supplier Name'));var po=field('PO number',inp('text','PO-'+new Date().getFullYear()+'-001'));var cur=field('Currency',inp('text','Rs.'));var items=itemsField();
 btn('Create Purchase Order (Print / PDF)',function(){var it=parseItems(items.value);if(!it.length)return out('Add at least one item.');var tb=itemsTable(it,cur.value);
  printDoc('Purchase Order','<h1>PURCHASE ORDER</h1><p><b>'+esc(biz.value)+'</b><br>PO No: '+esc(po.value)+'<br>Date: '+new Date().toLocaleDateString()+'<br>Vendor: '+esc(vendor.value)+'</p>'+tb.html+'<p>Please supply the above items as agreed.</p>');
  out('Purchase order created. Total: '+cur.value+' '+fmt(tb.total));});},
'certificate-generator':function(){var name=field('Recipient name',inp('text','Muhammad Shahid'));var course=field('Certificate for (course / achievement)',inp('text','Web Design Course'));var org=field('Issued by',inp('text','Shahid Digital Designs'));
 btn('Create Certificate (Print / PDF)',function(){printDoc('Certificate','<div style="border:6px double #b45309;padding:50px;text-align:center"><h1 style="font-size:42px">Certificate of Achievement</h1><p>This is to certify that</p><h2 style="font-size:34px;color:#b45309">'+esc(name.value)+'</h2><p>has successfully completed</p><h3>'+esc(course.value)+'</h3><p>'+new Date().toLocaleDateString()+'<br><b>'+esc(org.value)+'</b></p></div>');
  out('Certificate created. Use the print window (landscape) to save as PDF.');});},
'id-card-generator':function(){var name=field('Full name',inp('text','Muhammad Shahid'));var role=field('Role / class / department',inp('text','Web Designer'));var idno=field('ID number',inp('text','ID-001'));var org=field('Company / school name',inp('text','Shahid Digital Designs'));var photo=field('Photo (optional)',fileIn('image/*'));
 btn('Create ID Card',async function(){var cv=document.createElement('canvas');cv.width=640;cv.height=1000;var cx=cv.getContext('2d');
  cx.fillStyle='#0b1f3a';cx.fillRect(0,0,640,1000);cx.fillStyle='#f97316';cx.fillRect(0,0,640,14);
  cx.fillStyle='#fff';cx.textAlign='center';cx.font='700 34px Arial';cx.fillText(org.value,320,80);
  cx.beginPath();cx.arc(320,300,130,0,7);cx.fillStyle='#e2e8f0';cx.fill();cx.save();cx.clip();
  if(photo.files[0]){var im=await loadImg(photo.files[0]);var sc=Math.max(260/im.naturalWidth,260/im.naturalHeight);cx.drawImage(im,320-im.naturalWidth*sc/2,300-im.naturalHeight*sc/2,im.naturalWidth*sc,im.naturalHeight*sc);}
  else{cx.fillStyle='#94a3b8';cx.font='700 90px Arial';cx.fillText((name.value[0]||'?').toUpperCase(),320,335);}
  cx.restore();cx.fillStyle='#fff';cx.font='800 44px Arial';cx.fillText(name.value,320,540);cx.font='28px Arial';cx.fillStyle='#fdba74';cx.fillText(role.value,320,600);
  cx.fillStyle='#fff';cx.font='26px Arial';cx.fillText('ID: '+idno.value,320,680);cx.fillRect(120,760,400,90);cx.fillStyle='#0b1f3a';
  var seed=idno.value.split('').reduce(function(a,c){return a+c.charCodeAt(0);},0);
  for(var x=130;x<510;x+=7){if((seed+x)%3)cx.fillRect(x,765,4,80);}
  preview(cv);canvasDL(cv,'id-card.png');out('ID card ready. Downloading PNG.');});},
'timetable-generator':function(){var title=field('Timetable title',inp('text','Class Timetable'));var rows=field('Rows — one per line: Day | 9 AM | 10 AM | 11 AM | 12 PM',area('Day | 9 AM | 10 AM | 11 AM | 12 PM\nMonday | Maths | English | Science | Urdu\nTuesday | English | Maths | Computer | Art\nWednesday | Science | Urdu | Maths | English'));
 btn('Create Timetable (Print / PDF)',function(){var lines=rows.value.split('\n').filter(function(l){return l.trim();});if(lines.length<2)return out('Add at least a header row and one day row.');
  var html='<h1>'+esc(title.value)+'</h1><table>'+lines.map(function(l,i){return '<tr>'+l.split('|').map(function(c){return (i===0?'<th>':'<td>')+esc(c.trim())+(i===0?'</th>':'</td>');}).join('')+'</tr>';}).join('')+'</table>';
  printDoc(title.value,html);out('Timetable created. Use the print window to save as PDF.');});},
'marksheet-generator':function(){var name=field('Student name',inp('text','Student Name'));var cls=field('Class',inp('text','Class 10'));var subs=field('Subjects — one per line: Subject | Marks obtained | Total marks',area('English | 85 | 100\nMaths | 92 | 100\nScience | 78 | 100\nUrdu | 88 | 100'));
 btn('Create Marksheet (Print / PDF)',function(){var rows=subs.value.split('\n').filter(function(l){return l.trim();}).map(function(l){var p=l.split('|').map(function(x){return x.trim();});return{s:p[0],o:parseFloat(p[1])||0,t:parseFloat(p[2])||100};});
  if(!rows.length)return out('Add at least one subject.');var obt=rows.reduce(function(a,r){return a+r.o;},0),tot=rows.reduce(function(a,r){return a+r.t;},0),pct=tot?obt/tot*100:0;
  var grade=pct>=90?'A+':pct>=80?'A':pct>=70?'B':pct>=60?'C':pct>=50?'D':pct>=40?'E':'F';
  var html='<h1>Marksheet</h1><p><b>'+esc(name.value)+'</b> — '+esc(cls.value)+'<br>Date: '+new Date().toLocaleDateString()+'</p><table><tr><th>Subject</th><th>Obtained</th><th>Total</th></tr>'+
   rows.map(function(r){return '<tr><td>'+esc(r.s)+'</td><td>'+r.o+'</td><td>'+r.t+'</td></tr>';}).join('')+
   '<tr><td><b>Total</b></td><td><b>'+obt+'</b></td><td><b>'+tot+'</b></td></tr></table><p><b>Percentage: '+fmt(pct,1)+'% &nbsp; Grade: '+grade+'</b></p>';
  printDoc('Marksheet',html);out(name.value+': '+obt+'/'+tot+' = '+fmt(pct,1)+'% — Grade '+grade);});},
'attendance-percentage-calculator':function(){var present=field('Days present / attended',inp('number',85));var total=field('Total working / class days',inp('number',100));var target=field('Target attendance (%)',inp('number',75));
 btn('Calculate',function(){var p=num(present),t=num(total),tg=num(target,75);if(t<=0)return out('Enter total days above zero.');var pct=p/t*100;
  var msg='Attendance: '+fmt(pct,1)+'% ('+p+' of '+t+' days)';
  if(pct>=tg){var canMiss=Math.floor(p/(tg/100)-t);msg+='\nYou are above '+tg+'%. You can miss about '+Math.max(0,canMiss)+' more day(s) and stay at target.';}
  else{var need=Math.ceil((tg/100*t-p)/(1-tg/100));msg+='\nYou need to attend about '+need+' more day(s) in a row to reach '+tg+'%.';}
  out(msg);});},
'cgpa-calculator':function(){var rows=field('Semesters — one per line: Semester GPA | Credit hours',area('3.5 | 18\n3.7 | 17\n3.4 | 18\n3.8 | 16'));
 btn('Calculate CGPA',function(){var pts=0,hrs=0,count=0;rows.value.split('\n').forEach(function(l){var p=l.split('|');var g=parseFloat(p[0]),h=parseFloat(p[1]);if(!isNaN(g)&&!isNaN(h)&&h>0){pts+=g*h;hrs+=h;count++;}});
  if(!hrs)return out('Enter at least one semester like: 3.5 | 18');out('CGPA: '+fmt(pts/hrs,2)+' / 4.00\nSemesters: '+count+'  |  Total credit hours: '+hrs);});},
'expense-tracker':function(){var name=field('Expense name',inp('text','','Groceries'));var amt=field('Amount',inp('number'));var cat=field('Category',sel([['Food','Food'],['Transport','Transport'],['Bills','Bills'],['Shopping','Shopping'],['Health','Health'],['Other','Other']]));
 var list=[];try{list=JSON.parse(localStorage.getItem('sdt-expenses')||'[]');}catch(e){}
 function show(){var total=list.reduce(function(a,x){return a+x.amt;},0);
  out(list.length?list.map(function(x,i){return (i+1)+'. '+x.name+' ('+x.cat+') — '+fmt(x.amt);}).join('\n')+'\n\nTOTAL: '+fmt(total):'No expenses yet. Add your first expense above.');}
 btn('Add Expense',function(){if(!name.value.trim()||!(num(amt)>0))return out('Enter expense name and amount.');list.push({name:name.value.trim(),amt:num(amt),cat:cat.value});localStorage.setItem('sdt-expenses',JSON.stringify(list));name.value='';amt.value='';show();});
 btn('Download CSV',function(){if(!list.length)return out('No expenses to download.');dlText('expenses.csv','Name,Category,Amount\n'+list.map(function(x){return '"'+x.name.replace(/"/g,'""')+'",'+x.cat+','+x.amt;}).join('\n'),'text/csv');},true);
 btn('Clear All',function(){list=[];localStorage.removeItem('sdt-expenses');show();},true);show();},
'profit-margin-calculator':function(){var cost=field('Cost price',inp('number',800));var price=field('Selling price',inp('number',1000));
 btn('Calculate Margin',function(){var c=num(cost),p=num(price);if(p<=0)return out('Enter selling price above zero.');var profit=p-c;
  out('Profit: '+fmt(profit)+'\nProfit margin: '+fmt(profit/p*100,1)+'% of selling price\nMarkup: '+(c>0?fmt(profit/c*100,1)+'% on cost':'—'));});},
'gst-vat-calculator':function(){var amt=field('Amount',inp('number',10000));var rate=field('GST / VAT rate (%)',inp('number',18));var mode=field('Calculation',sel([['add','Add tax to amount'],['remove','Remove tax (amount includes tax)']]));
 btn('Calculate Tax',function(){var a=num(amt),r=num(rate)/100;if(mode.value==='add'){var tax=a*r;out('Amount: '+fmt(a)+'\nTax ('+rate.value+'%): '+fmt(tax)+'\nTotal with tax: '+fmt(a+tax));}
  else{var base=a/(1+r);out('Total with tax: '+fmt(a)+'\nAmount without tax: '+fmt(base)+'\nTax included: '+fmt(a-base));}});},
'break-even-calculator':function(){var fixed=field('Fixed costs (rent, salaries…)',inp('number',100000));var price=field('Selling price per unit',inp('number',500));var varc=field('Variable cost per unit',inp('number',300));
 btn('Calculate Break-Even',function(){var f=num(fixed),p=num(price),v=num(varc);if(p<=v)return out('Selling price must be higher than variable cost per unit.');var units=Math.ceil(f/(p-v));
  out('Break-even: '+units.toLocaleString()+' unit(s)\nRevenue at break-even: '+fmt(units*p)+'\nProfit per unit after break-even: '+fmt(p-v));});}
};

/* ---------- Finance / health calculators ---------- */
function calcTool(fields,fn){var inputs={};fields.forEach(function(f){inputs[f[0]]=field(f[1],f[3]?sel(f[3],f[2]):inp(f[4]||'number',f[2]));});
 btn('Calculate',function(){var v={};Object.keys(inputs).forEach(function(k){v[k]=inputs[k].type==='number'||inputs[k].tagName==='INPUT'&&inputs[k].type!=='date'?num(inputs[k]):inputs[k].value;if(inputs[k].tagName==='SELECT')v[k]=inputs[k].value;});out(fn(v));});}
var FINTOOLS={
'compound-interest-calculator':function(){calcTool([['p','Principal amount',100000],['r','Annual interest rate (%)',10],['y','Years',5],['n','Compounding per year',1,[['1','Yearly'],['2','Half-yearly'],['4','Quarterly'],['12','Monthly']]]],
 function(v){var n=+v.n,a=v.p*Math.pow(1+v.r/100/n,n*v.y);return 'Final amount: '+fmt(a)+'\nInterest earned: '+fmt(a-v.p)+'\nPrincipal: '+fmt(v.p);});},
'simple-interest-calculator':function(){calcTool([['p','Principal amount',100000],['r','Annual interest rate (%)',10],['y','Years',3]],
 function(v){var i=v.p*v.r/100*v.y;return 'Simple interest: '+fmt(i)+'\nTotal amount: '+fmt(v.p+i);});},
'mortgage-calculator':function(){calcTool([['p','Home loan amount',5000000],['r','Annual interest rate (%)',12],['y','Loan term (years)',20]],
 function(v){var n=v.y*12,r=v.r/1200,m=r===0?v.p/n:v.p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);return 'Monthly payment: '+fmt(m)+'\nTotal payment: '+fmt(m*n)+'\nTotal interest: '+fmt(m*n-v.p);});},
'roi-calculator':function(){calcTool([['gain','Amount returned / gained',150000],['cost','Amount invested / cost',100000]],
 function(v){if(v.cost<=0)return 'Enter invested amount above zero.';var profit=v.gain-v.cost;return 'Profit: '+fmt(profit)+'\nROI: '+fmt(profit/v.cost*100,1)+'%';});},
'loan-amortization-schedule':function(){var p=field('Loan amount',inp('number',500000));var r=field('Annual interest rate (%)',inp('number',12));var m=field('Months',inp('number',24));
 btn('Create Schedule',function(){var P=num(p),rate=num(r)/1200,n=Math.max(1,Math.round(num(m,24)));var pay=rate===0?P/n:P*rate*Math.pow(1+rate,n)/(Math.pow(1+rate,n)-1);var bal=P,rows=[],csv='Month,Payment,Interest,Principal,Balance\n';
  for(var i=1;i<=n;i++){var interest=bal*rate,principal=Math.min(pay-interest,bal);bal=Math.max(0,bal-principal);rows.push(i+'. Pay '+fmt(pay)+' | Interest '+fmt(interest)+' | Principal '+fmt(principal)+' | Balance '+fmt(bal));csv+=i+','+pay.toFixed(2)+','+interest.toFixed(2)+','+principal.toFixed(2)+','+bal.toFixed(2)+'\n';}
  out('Monthly payment: '+fmt(pay)+'\n\n'+rows.join('\n'));app._csv=csv;});
 btn('Download CSV',function(){if(!app._csv)return out('Create the schedule first.');dlText('amortization.csv',app._csv,'text/csv');},true);},
'inflation-calculator':function(){calcTool([['a','Amount today',100000],['r','Inflation rate per year (%)',8],['y','Years',10]],
 function(v){var future=v.a*Math.pow(1+v.r/100,v.y),power=v.a/Math.pow(1+v.r/100,v.y);return 'In '+v.y+' years, prices like today\'s '+fmt(v.a)+' will cost about: '+fmt(future)+'\nBuying power of '+fmt(v.a)+' then: about '+fmt(power)+' in today\'s money';});},
'bmr-calculator':function(){calcTool([['g','Gender','male',[['male','Male'],['female','Female']]],['age','Age (years)',30],['kg','Weight (kg)',70],['cm','Height (cm)',170]],
 function(v){var bmr=10*v.kg+6.25*v.cm-5*v.age+(v.g==='male'?5:-161);return 'Your BMR: '+fmt(bmr,0)+' calories/day\nThis is what your body burns at complete rest. Daily need with light activity: about '+fmt(bmr*1.375,0)+' calories.';});},
'calorie-calculator':function(){calcTool([['g','Gender','male',[['male','Male'],['female','Female']]],['age','Age (years)',30],['kg','Weight (kg)',70],['cm','Height (cm)',170],
 ['act','Activity level','1.55',[['1.2','Little / no exercise'],['1.375','Light (1–3 days/week)'],['1.55','Moderate (3–5 days/week)'],['1.725','Active (6–7 days/week)'],['1.9','Very active / athlete']]]],
 function(v){var bmr=10*v.kg+6.25*v.cm-5*v.age+(v.g==='male'?5:-161);var tdee=bmr*parseFloat(v.act);
  return 'Maintain weight: '+fmt(tdee,0)+' calories/day\nLose weight (slow): '+fmt(tdee-500,0)+' calories/day\nGain weight (slow): '+fmt(tdee+500,0)+' calories/day\n(General estimate, not medical advice.)';});},
'water-intake-calculator':function(){calcTool([['kg','Weight (kg)',70],['act','Exercise (minutes/day)',30]],
 function(v){var ml=v.kg*35+v.act*12;return 'Recommended water: about '+fmt(ml/1000,1)+' litres/day ('+fmt(ml,0)+' ml)\nThat is about '+Math.round(ml/250)+' glasses (250 ml each).';});},
'pregnancy-due-date-calculator':function(){var d=field('First day of last period (LMP)',inp('date'));
 btn('Calculate Due Date',function(){if(!d.value)return out('Select the first day of the last period.');var lmp=new Date(d.value+'T00:00:00');var due=new Date(lmp.getTime()+280*864e5);var now=new Date();var weeks=Math.floor((now-lmp)/(7*864e5));var days=Math.floor((now-lmp)/864e5)%7;
  out('Estimated due date: '+due.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'})+(weeks>=0&&weeks<=45?'\nCurrent pregnancy: about '+weeks+' week(s) and '+days+' day(s)':'')+'\n(Estimate only — confirm with your doctor.)');});}
};

/* ---------- Developer / SEO ---------- */
function parseCSV(text){var rows=[],row=[],cur='',q=false;for(var i=0;i<text.length;i++){var c=text[i];
 if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
 else if(c==='"')q=true;else if(c===','){row.push(cur);cur='';}
 else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';if(row.length>1||row[0]!=='')rows.push(row);row=[];}
 else cur+=c;}
 if(cur!==''||row.length){row.push(cur);rows.push(row);}return rows;}
function csvCell(v){v=v==null?'':''+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
var DEVTOOLS={
'json-to-csv':function(){var t=field('Paste JSON (array of objects)',area('[{"name":"Ali","city":"Lahore","age":30},{"name":"Sara","city":"Karachi","age":25}]'));
 btn('Convert to CSV',function(){var data;try{data=JSON.parse(t.value);}catch(e){return out('Invalid JSON: '+e.message);}
  if(!Array.isArray(data))data=[data];if(!data.length)return out('JSON array is empty.');
  var keys=[];data.forEach(function(o){Object.keys(o||{}).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k);});});
  var csv=keys.map(csvCell).join(',')+'\n'+data.map(function(o){return keys.map(function(k){return csvCell(typeof o[k]==='object'?JSON.stringify(o[k]):o[k]);}).join(',');}).join('\n');
  out(csv);app._csv=csv;});
 btn('Download CSV',function(){if(!app._csv)return out('Convert first.');dlText('data.csv',app._csv,'text/csv');},true);
 copyBtn(function(){return app._csv||'';});},
'csv-to-json':function(){var t=field('Paste CSV (first row = headings)',area('name,city,age\nAli,Lahore,30\nSara,Karachi,25'));
 btn('Convert to JSON',function(){var rows=parseCSV(t.value);if(rows.length<2)return out('Add a heading row and at least one data row.');
  var head=rows[0];var data=rows.slice(1).map(function(r){var o={};head.forEach(function(h,i){var v=r[i]==null?'':r[i];o[h]=v!==''&&!isNaN(v)?+v:v;});return o;});
  var json=JSON.stringify(data,null,2);out(json);app._json=json;});
 btn('Download JSON',function(){if(!app._json)return out('Convert first.');dlText('data.json',app._json,'application/json');},true);
 copyBtn(function(){return app._json||'';});},
'xml-formatter':function(){var t=field('Paste XML',area('<shop><product><name>Planner</name><price>799</price></product></shop>'));
 btn('Format XML',function(){var doc=new DOMParser().parseFromString(t.value,'application/xml');if(doc.querySelector('parsererror'))return out('Invalid XML. Check tags are closed correctly.');
  function fmtNode(node,ind){var pad='  '.repeat(ind);
   if(node.nodeType===3){var txt=node.textContent.trim();return txt?pad+txt+'\n':'';}
   if(node.nodeType!==1)return '';
   var attrs=[].slice.call(node.attributes).map(function(a){return ' '+a.name+'="'+a.value+'"';}).join('');
   var kids=[].slice.call(node.childNodes).filter(function(c){return c.nodeType===1||c.textContent.trim();});
   if(!kids.length)return pad+'<'+node.tagName+attrs+'/>\n';
   if(kids.length===1&&kids[0].nodeType===3)return pad+'<'+node.tagName+attrs+'>'+kids[0].textContent.trim()+'</'+node.tagName+'>\n';
   return pad+'<'+node.tagName+attrs+'>\n'+kids.map(function(c){return fmtNode(c,ind+1);}).join('')+pad+'</'+node.tagName+'>\n';}
  t.value=fmtNode(doc.documentElement,0).trim();out('Valid XML — formatted above.');});
 copyBtn(function(){return t.value;});},
'code-minifier':function(){var t=field('Paste HTML, CSS or JavaScript',area('/* comment */\n.box {\n  color: red;\n  margin: 0px;\n}'));var type=field('Code type',sel([['css','CSS'],['js','JavaScript'],['html','HTML']]));
 btn('Minify',function(){var s=t.value,before=s.length;
  if(type.value==='css')s=s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{}:;,>])\s*/g,'$1').replace(/;}/g,'}').trim();
  else if(type.value==='html')s=s.replace(/<!--[\s\S]*?-->/g,'').replace(/>\s+</g,'><').replace(/\s{2,}/g,' ').trim();
  else s=s.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(function(l){return l.replace(/(^|[^:])\/\/.*$/,'$1').trim();}).filter(Boolean).join('\n');
  t.value=s;out('Minified: '+before+' → '+s.length+' characters ('+fmt(before?(1-s.length/before)*100:0,1)+'% smaller).'+(type.value==='js'?' Note: JS minify here removes comments and blank lines safely.':''));});
 copyBtn(function(){return t.value;});},
'regex-tester':function(){var pat=field('Regular expression pattern',inp('text','\\b\\w+@\\w+\\.\\w+\\b'));var flags=field('Flags (g, i, m)',inp('text','gi'));var t=field('Test text',area('Email ali@example.com or sara@test.pk today.'));
 btn('Test Regex',function(){var re;try{re=new RegExp(pat.value,flags.value.indexOf('g')>=0?flags.value:flags.value+'g');}catch(e){return out('Invalid regex: '+e.message);}
  var matches=[...t.value.matchAll(re)];if(!matches.length)return out('No matches found.');
  out(matches.length+' match(es):\n'+matches.map(function(m,i){return (i+1)+'. "'+m[0]+'" at position '+m.index;}).join('\n'));});},
'color-converter':function(){var c=field('Pick a color',inp('color','#f97316'));var hexIn=field('Or type HEX',inp('text','#F97316'));
 function show(hex){var m=/^#?([0-9a-f]{6})$/i.exec(hex.trim());if(!m)return out('Enter a valid HEX like #F97316.');
  var n=parseInt(m[1],16),r=n>>16&255,g=n>>8&255,b=n&255;var mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,l=(mx+mn)/2;var d=mx-mn;
  var s=d===0?0:(l>0.5?d/(2-mx-mn):d/(mx+mn));var h=0;
  if(d){var R=r/255,G=g/255,B=b/255;if(mx===R)h=((G-B)/d+(G<B?6:0));else if(mx===G)h=(B-R)/d+2;else h=(R-G)/d+4;h*=60;}
  outHTML('<span style="display:inline-block;width:60px;height:60px;border-radius:10px;border:1px solid #ccc;background:#'+m[1]+';vertical-align:middle"></span><br><b>HEX:</b> #'+m[1].toUpperCase()+'<br><b>RGB:</b> rgb('+r+', '+g+', '+b+')<br><b>HSL:</b> hsl('+Math.round(h)+', '+Math.round(s*100)+'%, '+Math.round(l*100)+'%)');}
 c.oninput=function(){hexIn.value=c.value.toUpperCase();show(c.value);};
 btn('Convert',function(){show(hexIn.value);});show('#F97316');},
'css-gradient-generator':function(){var c1=field('Color 1',inp('color','#0b1f3a'));var c2=field('Color 2',inp('color','#f97316'));var ang=field('Angle (degrees)',inp('number',135));
 function show(){var css='background: linear-gradient('+num(ang,135)+'deg, '+c1.value+', '+c2.value+');';
  outHTML('<div style="height:140px;border-radius:14px;background:linear-gradient('+num(ang,135)+'deg,'+c1.value+','+c2.value+')"></div><br><b>CSS:</b><br>'+esc(css));app._css=css;}
 [c1,c2,ang].forEach(function(i){i.addEventListener('input',show);});
 btn('Generate',show);copyBtn(function(){return app._css||'';});show();},
'box-shadow-generator':function(){var x=field('Horizontal offset (px)',inp('number',0));var y=field('Vertical offset (px)',inp('number',10));var blur=field('Blur (px)',inp('number',25));var spread=field('Spread (px)',inp('number',0));var col=field('Shadow color',inp('color','#0b1f3a'));var op=field('Opacity (0–100)',inp('number',25));
 function show(){var n=parseInt(col.value.slice(1),16);var rgba='rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+(Math.min(100,Math.max(0,num(op,25)))/100)+')';
  var css='box-shadow: '+num(x)+'px '+num(y)+'px '+num(blur)+'px '+num(spread)+'px '+rgba+';';
  outHTML('<div style="background:#f1f5f9;padding:50px;border-radius:14px;text-align:center"><div style="display:inline-block;background:#fff;padding:34px 54px;border-radius:14px;'+css+'"><b>Preview</b></div></div><br><b>CSS:</b><br>'+esc(css));app._css=css;}
 [x,y,blur,spread,col,op].forEach(function(i){i.addEventListener('input',show);});
 btn('Generate',show);copyBtn(function(){return app._css||'';});show();},
'jwt-decoder':function(){var t=field('Paste JWT token (decoded locally, never sent anywhere)',area());
 btn('Decode JWT',function(){var parts=t.value.trim().split('.');if(parts.length!==3)return out('A JWT has 3 parts separated by dots. Paste the full token.');
  function dec(p){p=p.replace(/-/g,'+').replace(/_/g,'/');while(p.length%4)p+='=';return JSON.parse(decodeURIComponent(atob(p).split('').map(function(c){return '%'+c.charCodeAt(0).toString(16).padStart(2,'0');}).join('')));}
  try{var head=dec(parts[0]),pay=dec(parts[1]);var extra='';
   if(pay.exp)extra+='\nExpires: '+new Date(pay.exp*1000).toLocaleString()+(pay.exp*1000<Date.now()?' (EXPIRED)':'');
   if(pay.iat)extra+='\nIssued: '+new Date(pay.iat*1000).toLocaleString();
   out('HEADER:\n'+JSON.stringify(head,null,2)+'\n\nPAYLOAD:\n'+JSON.stringify(pay,null,2)+extra+'\n\nNote: decoding does not verify the signature.');
  }catch(e){out('Could not decode this token: '+e.message);}});},
'markdown-to-html':function(){var t=field('Paste Markdown',area('# Hello World\n\nThis is **bold** and *italic* text.\n\n- First item\n- Second item\n\n[Visit site](https://shahiddigitaltools.github.io/)'));
 btn('Convert to HTML',function(){var lines=t.value.split('\n'),html='',inList=false;
  function inline(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');}
  lines.forEach(function(l){var h=l.match(/^(#{1,6})\s+(.*)/);
   if(h){if(inList){html+='</ul>\n';inList=false;}html+='<h'+h[1].length+'>'+inline(h[2])+'</h'+h[1].length+'>\n';}
   else if(/^\s*[-*]\s+/.test(l)){if(!inList){html+='<ul>\n';inList=true;}html+='<li>'+inline(l.replace(/^\s*[-*]\s+/,''))+'</li>\n';}
   else if(l.trim()){if(inList){html+='</ul>\n';inList=false;}html+='<p>'+inline(l)+'</p>\n';}});
  if(inList)html+='</ul>\n';out(html);app._html=html;});
 btn('Download HTML',function(){if(!app._html)return out('Convert first.');dlText('converted.html',app._html,'text/html');},true);
 copyBtn(function(){return app._html||'';});},
'sql-formatter':function(){var t=field('Paste SQL query',area('select id, name, email from users where age > 18 and city = \'Lahore\' order by name asc limit 10;'));
 btn('Format SQL',function(){var kw=['SELECT','FROM','WHERE','AND','OR','ORDER BY','GROUP BY','HAVING','LIMIT','OFFSET','INSERT INTO','VALUES','UPDATE','SET','DELETE FROM','JOIN','LEFT JOIN','RIGHT JOIN','INNER JOIN','ON','UNION','CREATE TABLE'];
  var s=t.value.replace(/\s+/g,' ').trim();
  kw.forEach(function(k){s=s.replace(new RegExp('\\b'+k.replace(/ /g,'\\s+')+'\\b','gi'),'\n'+k);});
  s=s.replace(/,\s*/g,',\n  ').trim();t.value=s;out('Formatted above.');});
 copyBtn(function(){return t.value;});},
'utm-link-builder':function(){var url=field('Website URL',inp('text','https://shahiddigitaltools.github.io/'));var src=field('Campaign source (utm_source)',inp('text','facebook'));var med=field('Campaign medium (utm_medium)',inp('text','social'));var camp=field('Campaign name (utm_campaign)',inp('text','tools-launch'));
 btn('Build UTM Link',function(){var u;try{u=new URL(url.value);}catch(e){return out('Enter a valid URL starting with https://');}
  if(src.value)u.searchParams.set('utm_source',src.value);if(med.value)u.searchParams.set('utm_medium',med.value);if(camp.value)u.searchParams.set('utm_campaign',camp.value);
  out(u.toString());app._url=u.toString();});
 copyBtn(function(){return app._url||'';});},
'schema-markup-generator':function(){var type=field('Schema type',sel([['LocalBusiness','Local Business'],['Product','Product'],['Article','Article'],['FAQPage','FAQ Page'],['WebSite','Website']]));var name=field('Name / title',inp('text','Shahid Digital Tools'));var url=field('URL',inp('text','https://shahiddigitaltools.github.io/'));var desc=field('Description',area('Free online tools for every day.'));
 btn('Generate Schema',function(){var obj={'@context':'https://schema.org','@type':type.value,name:name.value,url:url.value,description:desc.value};
  if(type.value==='Product')obj.offers={'@type':'Offer',price:'0',priceCurrency:'USD',availability:'https://schema.org/InStock'};
  if(type.value==='FAQPage')obj.mainEntity=[{'@type':'Question',name:'Is it free?',acceptedAnswer:{'@type':'Answer',text:desc.value}}];
  var code='<script type="application/ld+json">\n'+JSON.stringify(obj,null,2)+'\n<\/script>';out(code);app._code=code;});
 copyBtn(function(){return app._code||'';});},
'keyword-density-checker':function(){var t=field('Paste your article / text',area());
 btn('Check Keyword Density',function(){var words=(t.value.toLowerCase().match(/[a-z0-9']+/g)||[]);if(words.length<10)return out('Paste at least 10 words of text.');
  var stop={the:1,and:1,for:1,with:1,this:1,that:1,you:1,your:1,are:1,from:1,have:1,will:1,can:1,all:1,our:1,not:1,but:1,has:1,was:1,were:1};
  var map={};words.forEach(function(w){if(w.length>2&&!stop[w])map[w]=(map[w]||0)+1;});
  var top=Object.keys(map).sort(function(a,b){return map[b]-map[a];}).slice(0,15);
  out('Total words: '+words.length+'\n\n'+top.map(function(w,i){return (i+1)+'. '+w+' — '+map[w]+' times ('+fmt(map[w]/words.length*100,1)+'%)';}).join('\n'));});},
'google-serp-preview':function(){var title=field('Page title',inp('text','Free Online Tools — PDF, Image, Calculator & More'));var url=field('Page URL',inp('text','https://shahiddigitaltools.github.io/'));var desc=field('Meta description',area('Use 272 free online tools: merge PDF, compress images, QR code generator, calculators and more. No sign-up.'));
 function show(){outHTML('<div style="background:#fff;border:1px solid #ddd;border-radius:12px;padding:18px;max-width:600px"><div style="color:#202124;font-size:14px">'+esc(url.value.replace(/^https?:\/\//,''))+'</div><div style="color:#1a0dab;font-size:20px;margin:4px 0">'+esc(title.value.slice(0,60))+(title.value.length>60?'…':'')+'</div><div style="color:#4d5156;font-size:14px;line-height:1.5">'+esc(desc.value.slice(0,160))+(desc.value.length>160?'…':'')+'</div></div><br>Title: '+title.value.length+'/60 characters &nbsp;|&nbsp; Description: '+desc.value.length+'/160 characters');}
 [title,url,desc].forEach(function(i){i.addEventListener('input',show);});
 btn('Preview',show);show();}
};

/* ---------- Social ---------- */
var SOCIALTOOLS={
'whatsapp-link-generator':function(){var phone=field('WhatsApp number with country code (example: 923244785750)',inp('text','','923244785750'));var msg=field('Pre-filled message (optional)',inp('text','Hello! I want more information.'));
 btn('Create WhatsApp Link',function(){var digits=phone.value.replace(/\D/g,'');if(digits.length<10)return out('Enter the full number with country code, digits only.');
  var link='https://wa.me/'+digits+(msg.value?'?text='+encodeURIComponent(msg.value):'');out(link);app._link=link;});
 copyBtn(function(){return app._link||'';});},
'emoji-picker':function(){var search=field('Search emoji (example: heart, fire, smile)',inp('text','','heart'));
 var EMOJI=[['😀','smile happy grin'],['😂','laugh joy funny'],['😍','love heart eyes'],['😎','cool sunglasses'],['😢','sad cry'],['😡','angry mad'],['👍','thumbs up like good'],['👎','thumbs down bad'],['👏','clap applause'],['🙏','pray thanks please'],['❤️','heart love red'],['💔','broken heart'],['🔥','fire hot trending'],['⭐','star'],['✨','sparkles shine'],['🎉','party celebrate'],['🎁','gift present'],['💰','money cash'],['💵','dollar money'],['📱','phone mobile'],['💻','laptop computer'],['📷','camera photo'],['🎥','video camera'],['🎵','music note'],['⚽','football soccer'],['🏏','cricket'],['🚗','car'],['✈️','plane travel'],['🏠','home house'],['🍔','burger food'],['🍕','pizza food'],['☕','coffee tea'],['🌙','moon night'],['☀️','sun day'],['🌧️','rain'],['❄️','snow cold'],['✅','check correct yes'],['❌','cross wrong no'],['⚠️','warning alert'],['💡','idea bulb'],['📌','pin'],['📚','books study'],['✏️','pencil write'],['🛒','shopping cart'],['👑','crown king'],['💪','strong muscle'],['🤝','handshake deal'],['👀','eyes look'],['🧠','brain mind'],['🚀','rocket launch fast']];
 function show(){var q=search.value.toLowerCase().trim();var list=EMOJI.filter(function(e){return !q||e[1].indexOf(q)>-1;});
  outHTML(list.length?list.map(function(e){return '<button type="button" class="emojiBtn" data-e="'+e[0]+'" title="'+e[1]+'" style="font-size:34px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:8px 12px;margin:4px;cursor:pointer">'+e[0]+'</button>';}).join('')+'<br><small>Tap an emoji to copy it.</small>':'No emoji found for "'+esc(q)+'".');
  outBox.querySelectorAll('.emojiBtn').forEach(function(b){b.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(b.dataset.e);b.textContent='✓';setTimeout(show,900);};});}
 search.addEventListener('input',show);btn('Show Emojis',show);show();},
'instagram-bio-generator':function(){var name=field('Your name / brand',inp('text','Shahid'));var work=field('What you do',inp('text','Web Designer & Content Writer'));var city=field('City / country',inp('text','Faisalabad, Pakistan'));
 btn('Generate Bios',function(){var bios=[
  '✨ '+name.value+'\n💼 '+work.value+'\n📍 '+city.value+'\n👇 DM for work',
  name.value+' | '+work.value+'\nHelping brands grow online 🚀\n📍 '+city.value,
  '👋 I am '+name.value+'\n'+work.value+'\nWork hard, stay humble 🙏\n📍 '+city.value,
  '💡 '+work.value+'\n🎯 Quality work, honest price\n📍 '+city.value+'\n📩 DM to start',
  name.value+' ✨\n'+work.value+'\nNew post every day 🔥\n📍 '+city.value];
  out(bios.map(function(b,i){return '--- Bio '+(i+1)+' ---\n'+b;}).join('\n\n'));});
 copyBtn(function(){return outBox.textContent;});},
'social-media-image-resizer':function(){var preset;imgTool({build:function(st,ready){preset=field('Platform size',sel([['1080x1080','Instagram Post 1080×1080'],['1080x1920','Instagram / TikTok Story 1080×1920'],['1200x630','Facebook Post 1200×630'],['1280x720','YouTube Thumbnail 1280×720'],['1600x900','X / Twitter Post 1600×900'],['1200x627','LinkedIn Post 1200×627']]));
 btn('Resize & Download PNG',function(){if(!ready())return;var p=preset.value.split('x'),W=+p[0],H=+p[1];var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d');
  var sc=Math.max(W/st.img.naturalWidth,H/st.img.naturalHeight);var dw=st.img.naturalWidth*sc,dh=st.img.naturalHeight*sc;cx.drawImage(st.img,(W-dw)/2,(H-dh)/2,dw,dh);
  preview(cv);canvasDL(cv,'resized-'+W+'x'+H+'.png');out('Resized to '+W+' × '+H+' px (center crop). Downloading.');});}});},
'youtube-title-generator':function(){var topic=field('Video topic / keyword',inp('text','free online tools'));
 btn('Generate Titles',function(){var t=topic.value.trim();if(!t)return out('Enter your video topic first.');
  var T=t.replace(/\b\w/g,function(c){return c.toUpperCase();});
  var titles=[T+' — Complete Guide for Beginners', 'How to Use '+T+' (Step by Step)', 'Top 10 '+T+' You Must Try in 2027', T+' Explained in Simple Words', 'I Tried '+T+' — Honest Results', T+': Mistakes Everyone Makes', 'Best '+T+' — Free and Easy', T+' Tutorial in 5 Minutes', 'Why Everyone Is Using '+T, T+' vs Alternatives — Which Is Best?'];
  out(titles.map(function(x,i){return (i+1)+'. '+x;}).join('\n')+'\n\nTip: keep titles under 60 characters and put the main keyword first.');});
 copyBtn(function(){return outBox.textContent;});}
};

/* ---------- Utility ---------- */
var UTILTOOLS={
'world-clock':function(){var cities=[['Karachi, Pakistan','Asia/Karachi'],['Dubai, UAE','Asia/Dubai'],['Riyadh, Saudi Arabia','Asia/Riyadh'],['London, UK','Europe/London'],['New York, USA','America/New_York'],['Los Angeles, USA','America/Los_Angeles'],['Toronto, Canada','America/Toronto'],['Sydney, Australia','Australia/Sydney'],['Tokyo, Japan','Asia/Tokyo'],['Delhi, India','Asia/Kolkata'],['Dhaka, Bangladesh','Asia/Dhaka'],['Istanbul, Turkey','Europe/Istanbul']];
 function show(){var now=new Date();outHTML(cities.map(function(c){var t;try{t=now.toLocaleTimeString('en-US',{timeZone:c[1],hour:'2-digit',minute:'2-digit',second:'2-digit'});}catch(e){t='—';}
  var d;try{d=now.toLocaleDateString('en-GB',{timeZone:c[1],weekday:'short',day:'numeric',month:'short'});}catch(e){d='';}
  return '<div style="display:flex;justify-content:space-between;border-bottom:1px solid #e2e8f0;padding:8px 2px"><span><b>'+c[0]+'</b><br><small>'+d+'</small></span><span style="font-size:20px;font-weight:800;color:#0b1f3a">'+t+'</span></div>';}).join(''));}
 btn('Refresh Time',show);show();setInterval(show,1000);},
'microphone-test':function(){var stream=null,ctx=null,raf=null;
 btn('Start Microphone Test',async function(b){if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;cancelAnimationFrame(raf);b.textContent='Start Microphone Test';out('Microphone stopped.');return;}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){return out('Microphone permission denied or no microphone found. Allow microphone access in your browser and try again.');}
  b.textContent='Stop Test';ctx=new (window.AudioContext||window.webkitAudioContext)();var src=ctx.createMediaStreamSource(stream);var an=ctx.createAnalyser();an.fftSize=256;src.connect(an);var data=new Uint8Array(an.frequencyBinCount);
  outHTML('<b>Speak now…</b><div style="background:#e2e8f0;border-radius:99px;height:26px;margin-top:12px;overflow:hidden"><div id="micBar" style="height:100%;width:0%;background:#22c55e;transition:width .08s"></div></div><div id="micTxt"></div>');
  function loop(){an.getByteFrequencyData(data);var avg=data.reduce(function(a,x){return a+x;},0)/data.length;var pct=Math.min(100,Math.round(avg*2.2));
   var bar=document.getElementById('micBar'),txt=document.getElementById('micTxt');if(!bar)return;bar.style.width=pct+'%';bar.style.background=pct>75?'#ef4444':pct>35?'#f59e0b':'#22c55e';
   txt.textContent=pct<5?'No sound detected — speak closer to the microphone.':'Microphone is working. Level: '+pct+'%';raf=requestAnimationFrame(loop);}loop();});},
'webcam-test':function(){var stream=null;
 btn('Start Webcam Test',async function(b){if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;b.textContent='Start Webcam Test';out('Camera stopped.');return;}
  try{stream=await navigator.mediaDevices.getUserMedia({video:true});}catch(e){return out('Camera permission denied or no camera found. Allow camera access and try again.');}
  b.textContent='Stop Camera';var v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.muted=true;v.srcObject=stream;v.style.cssText='width:100%;max-width:640px;border-radius:14px;display:block;margin:16px auto';
  outHTML('<b>Camera is working.</b> Your video stays on this device — nothing is uploaded.');app.insertBefore(v,outBox);
  v.onloadedmetadata=function(){outHTML('<b>Camera is working.</b> Resolution: '+v.videoWidth+' × '+v.videoHeight+' px. Video stays on this device.');};});},
'speaker-sound-test':function(){var side=field('Speaker',sel([['both','Both speakers'],['left','Left speaker only'],['right','Right speaker only']]));
 btn('Play Test Sound',function(){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return out('Your browser cannot play test sound. Try latest Chrome or Edge.');var ctx=new AC();var osc=ctx.createOscillator();var gain=ctx.createGain();osc.frequency.value=440;osc.type='sine';gain.gain.value=0.15;
  var node=gain;if(ctx.createStereoPanner&&side.value!=='both'){var pan=ctx.createStereoPanner();pan.pan.value=side.value==='left'?-1:1;gain.connect(pan);node=pan;}
  osc.connect(gain);node.connect(ctx.destination);osc.start();gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+2);osc.stop(ctx.currentTime+2);
  out('Playing a 440 Hz test tone on '+(side.value==='both'?'both speakers':'the '+side.value+' speaker')+' for 2 seconds. If you hear it clearly, your speaker works.');});},
'screen-ruler':function(){var unit=field('Unit',sel([['cm','Centimetres (cm)'],['in','Inches']]));
 function draw(){var pxPerCm=96/2.54;var w=Math.min(app.clientWidth||800,900);var cv=document.createElement('canvas');cv.width=w;cv.height=110;var cx=cv.getContext('2d');
  cx.fillStyle='#fff7ed';cx.fillRect(0,0,w,110);cx.strokeStyle='#0b1f3a';cx.fillStyle='#0b1f3a';cx.font='13px Arial';cx.textAlign='center';
  var step=unit.value==='cm'?pxPerCm/10:96/16;var major=unit.value==='cm'?10:16;
  for(var i=0,x=10;x<w-5;i++,x+=step){var h=i%major===0?46:(i%(major/2)===0?32:18);cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,h);cx.stroke();
   if(i%major===0)cx.fillText(i/major,x,66);}
  cx.fillText(unit.value==='cm'?'centimetres':'inches',w/2,95);preview(cv);
  out('Ruler shown above ('+(unit.value==='cm'?'cm':'inches')+'). Note: exact size depends on your screen — on most screens 96 px ≈ 1 inch.');}
 unit.onchange=draw;btn('Show Ruler',draw);draw();}
};


/* ---------- Tracking List Maker ---------- */
var TRACKINGTOOL={
'tracking-list-maker':function(){
 var file=field('Excel / CSV sheet (.xlsx, .xls, .csv)',fileIn('.xlsx,.xls,.csv'));
 var sheetSel=field('Sheet (if your file has more than one sheet)',sel([['','— choose a file first —']]));
 var paste=field('Or paste sheet data here (copy from Excel and paste)',area('','Tracking No\tDate\tCustomer\tQty\tStatus\n0012345678\t01/01/2027\tAli Raza\t2\tDelivered'));
 paste.rows=6;
 var state={rows:[],headers:[],headerRow:-1,data:[],map:{},wb:null,source:''};
 var FIELDS=[['tracking','Tracking No'],['date','Date'],['customer','Customer'],['qty','Qty'],['status','Status'],['phone','Phone'],['city','City'],['product','Product / Item'],['amount','Amount / COD'],['notes','Notes']];
 var SYN={tracking:['tracking no','tracking number','tracking','track id','awb','consignment no','consignment','cn no','courier no','parcel no','shipment id','shipment','order id','order no','order number','invoice no','invoice number','reference','ref no','num','number','id'],
 date:['dispatch date','booking date','order date','ship date','shipped date','delivery date','date'],
 customer:['customer name','customer','client name','client','receiver name','receiver','consignee','party name','party','name'],
 qty:['qty','quantity','pieces','pcs','units','items','no of pieces'],
 status:['delivery status','order status','shipment status','status','state'],
 phone:['phone','mobile','contact','cell'],
 city:['city','destination','area','address city'],
 product:['product','item','description','goods','parcel detail'],
 amount:['cod amount','amount','total','cod','price','value'],
 notes:['remarks','remark','notes','note','address']};
 var mapBox=el('div');mapBox.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:16px 0';
 app.appendChild(mapBox);
 var mapSels={};
 FIELDS.forEach(function(f){var w=el('div');var l=el('label',null,f[1]+' column');l.style.cssText='display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a;font-size:14px';
  var s=sel([['-1','— none —']]);s.style.width='100%';s.onchange=function(){state.map[f[0]]=+s.value;render();};
  w.appendChild(l);w.appendChild(s);mapBox.appendChild(w);mapSels[f[0]]=s;});
 var search=field('Search tracking list (number, customer, city…)',inp('text','','Type to search…'));
 var statusFilter=field('Filter by status',sel([['','All statuses']]));
 var sortSel=field('Sort list by',sel([['orig','Sheet order'],['date-desc','Date — newest first'],['date-asc','Date — oldest first'],['tracking','Tracking No A–Z'],['customer','Customer A–Z']]));
 search.oninput=render;statusFilter.onchange=render;sortSel.onchange=render;
 function norm(s){return (''+(s==null?'':s)).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
 function cellStr(v){if(v==null)return '';if(v instanceof Date)return v.toISOString().slice(0,10);return (''+v).trim();}
 function cleanRows(rows){return rows.map(function(r){return (r||[]).map(cellStr);}).filter(function(r){return r.some(function(c){return c!=='';});});}
 function parseDelimited(text){
  var lines=text.replace(/\r\n?/g,'\n').split('\n').filter(function(l){return l.trim()!=='';});
  if(!lines.length)return [];
  var delim='\t';var counts={'\t':0,',':0,';':0,'|':0};
  lines.slice(0,5).forEach(function(l){Object.keys(counts).forEach(function(d){counts[d]+=l.split(d).length-1;});});
  Object.keys(counts).forEach(function(d){if(counts[d]>counts[delim])delim=d;});
  return lines.map(function(l){
   if(delim!==',')return l.split(delim).map(function(c){return c.trim();});
   var out=[],cur='',q=false;
   for(var i=0;i<l.length;i++){var c=l[i];
    if(q){if(c==='"'){if(l[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
    else if(c==='"')q=true;else if(c===','){out.push(cur.trim());cur='';}else cur+=c;}
   out.push(cur.trim());return out;});
 }
 function headerScore(row){
  var score=0,used={};
  FIELDS.forEach(function(f){var best=0;
   row.forEach(function(c,i){var n=norm(c);if(!n||used[i])return;
    SYN[f[0]].forEach(function(s){if(n===s)best=Math.max(best,3);else if(n.indexOf(s)>=0||s.indexOf(n)>=0)best=Math.max(best,2);});});
   if(best)score+=best;});
  return score;
 }
 function autoMap(headers,data){
  var pairs=[];
  FIELDS.forEach(function(f,fi){headers.forEach(function(h,i){var n=norm(h),sc=0;
   SYN[f[0]].forEach(function(s){if(n===s)sc=Math.max(sc,100-fi);else if(n&&n.indexOf(s)>=0)sc=Math.max(sc,80-fi);else if(n&&s.indexOf(n)>=0&&n.length>2)sc=Math.max(sc,60-fi);});
   if(sc)pairs.push([sc,f[0],i]);});});
  pairs.sort(function(a,b){return b[0]-a[0];});
  var map={},usedCol={},usedField={};
  pairs.forEach(function(p){if(!usedField[p[1]]&&!usedCol[p[2]]){map[p[1]]=p[2];usedField[p[1]]=1;usedCol[p[2]]=1;}});
  if(map.tracking==null&&data.length){
   var best=-1,bestScore=0;
   headers.forEach(function(h,i){if(usedCol[i])return;var sc=0;
    data.slice(0,50).forEach(function(r){var v=r[i]||'';if(/^[A-Za-z0-9][A-Za-z0-9-]{5,}$/.test(v)&&/\d/.test(v))sc++;});
    if(sc>bestScore){bestScore=sc;best=i;}});
   if(best>=0)map.tracking=best;
  }
  FIELDS.forEach(function(f){if(map[f[0]]==null)map[f[0]]=-1;});
  return map;
 }
 function setData(rows,source){
  rows=cleanRows(rows);
  if(rows.length<1){out('No data found. Choose an Excel/CSV sheet or paste your sheet data.');return;}
  var bestRow=-1,bestScore=0;
  rows.slice(0,10).forEach(function(r,i){var sc=headerScore(r);if(sc>bestScore){bestScore=sc;bestRow=i;}});
  var width=Math.max.apply(null,rows.map(function(r){return r.length;}));
  if(bestScore>=4){state.headerRow=bestRow;state.headers=rows[bestRow].slice();state.data=rows.slice(bestRow+1);}
  else{state.headerRow=-1;state.headers=[];state.data=rows;}
  while(state.headers.length<width)state.headers.push('Column '+(state.headers.length+1));
  state.headers=state.headers.map(function(h,i){return h||('Column '+(i+1));});
  state.rows=rows;state.source=source||'';
  state.map=autoMap(state.headers,state.data);
  FIELDS.forEach(function(f){var s=mapSels[f[0]];s.innerHTML='';
   var none=el('option',{value:'-1'},'— none —');s.appendChild(none);
   state.headers.forEach(function(h,i){s.appendChild(el('option',{value:i},h));});
   s.value=''+state.map[f[0]];});
  var statuses={};
  if(state.map.status>=0)state.data.forEach(function(r){var v=r[state.map.status];if(v)statuses[v]=1;});
  statusFilter.innerHTML='';statusFilter.appendChild(el('option',{value:''},'All statuses'));
  Object.keys(statuses).sort().forEach(function(v){statusFilter.appendChild(el('option',{value:v},v));});
  render();
 }
 function listRows(){
  if(!state.data.length)return [];
  var q=norm(search.value),sf=statusFilter.value;
  var rows=state.data.map(function(r,idx){
   var o={_i:idx};FIELDS.forEach(function(f){o[f[0]]=state.map[f[0]]>=0?(r[state.map[f[0]]]||''):'';});
   o._all=r.join(' ');return o;
  }).filter(function(o){
   if(!FIELDS.some(function(f){return o[f[0]]!=='';}))return false;
   if(sf&&o.status!==sf)return false;
   if(q&&norm(o._all).indexOf(q)<0)return false;
   return true;});
  if(sortSel.value==='tracking')rows.sort(function(a,b){return a.tracking.localeCompare(b.tracking,undefined,{numeric:true});});
  else if(sortSel.value==='customer')rows.sort(function(a,b){return a.customer.localeCompare(b.customer);});
  else if(sortSel.value.indexOf('date')===0){var dir=sortSel.value==='date-desc'?-1:1;
   rows.sort(function(a,b){var da=Date.parse(a.date),db=Date.parse(b.date);
    if(isNaN(da)&&isNaN(db))return a.date.localeCompare(b.date)*dir;
    if(isNaN(da))return 1;if(isNaN(db))return -1;return (da-db)*dir;});}
  return rows;
 }
 function activeFields(){return FIELDS.filter(function(f){return state.map[f[0]]>=0;});}
 function render(){
  if(!state.data.length)return;
  var rows=listRows(),fields=activeFields();
  if(!fields.length){out('Choose at least one column above — for example Tracking No.');return;}
  var totalQty=rows.reduce(function(a,r){var n=parseFloat((''+r.qty).replace(/[^0-9.\-]/g,''));return a+(isNaN(n)?0:n);},0);
  var statusCount={};rows.forEach(function(r){if(r.status)statusCount[r.status]=(statusCount[r.status]||0)+1;});
  var summary='<b>Tracking list ready: '+rows.length+' record(s)</b>'+(state.source?' from '+esc(state.source):'')+
   (state.map.qty>=0?' &nbsp;|&nbsp; Total Qty: <b>'+fmt(totalQty)+'</b>':'')+
   (Object.keys(statusCount).length?'<br>'+Object.keys(statusCount).sort().map(function(k){return esc(k)+': <b>'+statusCount[k]+'</b>';}).join(' &nbsp;•&nbsp; '):'')+
   '<br><span style="font-size:14px;color:#475569">Search, status filter and sort apply to the download and print too. Check the column choices above if anything looks wrong.</span>';
  var html=summary+'<div style="overflow-x:auto;margin-top:14px"><table style="background:#fff;font-size:15px"><thead><tr><th style="background:#0b1f3a;color:#fff;padding:10px;text-align:left">#</th>'+
   fields.map(function(f){return '<th style="background:#0b1f3a;color:#fff;padding:10px;text-align:left;white-space:nowrap">'+esc(f[1])+'</th>';}).join('')+'</tr></thead><tbody>'+
   rows.map(function(r,i){return '<tr'+(i%2?' style="background:#fff7ed"':'')+'><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+(i+1)+'</td>'+
    fields.map(function(f){return '<td style="padding:9px 10px;border-bottom:1px solid #e2e8f0;'+(f[0]==='tracking'?'font-weight:700;white-space:nowrap':'')+'">'+esc(r[f[0]])+'</td>';}).join('')+'</tr>';}).join('')+
   '</tbody></table></div>';
  if(!rows.length)html=summary+'<p>No records match your search / filter.</p>';
  outHTML(html);
 }
 function aoa(){var fields=activeFields(),rows=listRows();
  return [fields.map(function(f){return f[1];})].concat(rows.map(function(r){return fields.map(function(f){return r[f[0]];});}));}
 btn('Make Tracking List',async function(){
  if(file.files[0]){
   var f=file.files[0];
   if(/\.csv$/i.test(f.name)&&typeof XLSX==='undefined'){setData(parseDelimited(await f.text()),f.name);return;}
   if(typeof XLSX==='undefined')return out('Spreadsheet library could not load. Check internet and refresh, or paste your sheet data instead.');
   state.wb=XLSX.read(await f.arrayBuffer(),{cellDates:true});
   sheetSel.innerHTML='';
   state.wb.SheetNames.forEach(function(n){sheetSel.appendChild(el('option',{value:n},n));});
   loadSheet();
  }else if(paste.value.trim()){setData(parseDelimited(paste.value),'pasted data');}
  else out('Choose an Excel/CSV sheet first, or paste your sheet data in the box.');
 });
 function loadSheet(){
  if(!state.wb)return;
  var ws=state.wb.Sheets[sheetSel.value||state.wb.SheetNames[0]];
  var rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false});
  setData(rows,(file.files[0]?file.files[0].name:'sheet')+' — '+(sheetSel.value||state.wb.SheetNames[0]));
 }
 sheetSel.onchange=loadSheet;
 btn('Load Sample Sheet',function(){
  paste.value='Tracking No\tDate\tCustomer\tQty\tStatus\tCity\n0012345678\t01/01/2027\tAli Raza\t2\tDelivered\tLahore\n0012345679\t01/01/2027\tSara Khan\t1\tIn Transit\tKarachi\n0012345680\t02/01/2027\tUsman Tariq\t5\tPending\tFaisalabad';
  file.value='';setData(parseDelimited(paste.value),'sample sheet');
 },true);
 btn('Download Excel',function(){
  var data=aoa();if(data.length<2)return out('Make your tracking list first.');
  if(typeof XLSX==='undefined')return out('Spreadsheet library could not load. Check internet and refresh.');
  var ws=XLSX.utils.aoa_to_sheet(data);
  var fields=activeFields();
  fields.forEach(function(f,ci){if(f[0]==='tracking')for(var r=1;r<data.length;r++){var c=ws[XLSX.utils.encode_cell({r:r,c:ci})];if(c){c.t='s';c.z='@';}}});
  ws['!cols']=fields.map(function(f){return {wch:f[0]==='tracking'?20:f[0]==='customer'?24:16};});
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Tracking List');
  XLSX.writeFile(wb,'tracking-list.xlsx');out('Excel downloaded: tracking-list.xlsx ('+(data.length-1)+' records, one sheet).');
 });
 btn('Download CSV',function(){
  var data=aoa();if(data.length<2)return out('Make your tracking list first.');
  var csv=data.map(function(r){return r.map(function(c){return '"'+(''+c).replace(/"/g,'""')+'"';}).join(',');}).join('\n');
  dlText('tracking-list.csv','\ufeff'+csv,'text/csv;charset=utf-8');out('CSV downloaded: tracking-list.csv ('+(data.length-1)+' records).');
 },true);
 btn('Print Tracking List',function(){
  var data=aoa();if(data.length<2)return out('Make your tracking list first.');
  var html='<h1>Tracking List</h1><p>Date: '+new Date().toLocaleDateString()+' &nbsp;|&nbsp; Records: '+(data.length-1)+'</p><table><tr>'+
   data[0].map(function(h){return '<th>'+esc(h)+'</th>';}).join('')+'</tr>'+
   data.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>';
  printDoc('Tracking List',html);
 },true);
 copyBtn(function(){var data=aoa();return data.length<2?'':data.map(function(r){return r.join('\t');}).join('\n');});
 out('Upload your Excel/CSV sheet or paste data from Excel, then press Make Tracking List. Tracking number, date, customer, qty and status columns are found automatically.');
}
};


/* ---------- Office tools batch 2 ---------- */
function docHead(title,biz,meta){return '<div style="border-bottom:3px solid #f97316;padding-bottom:10px;margin-bottom:14px"><h1 style="margin:0">'+title+'</h1><p style="margin:4px 0"><b>'+esc(biz)+'</b></p><p style="margin:0;color:#444">'+meta+'</p></div>';}
function sigRow(a,b){return '<table style="margin-top:44px"><tr><td style="border:none;width:50%">'+a+'<br><br>___________________</td><td style="border:none">'+b+'<br><br>___________________</td></tr></table>';}
function lines(t){return t.split('\n').filter(function(l){return l.trim();}).map(function(l){return l.split('|').map(function(x){return x.trim();});});}
function today(){return new Date().toISOString().slice(0,10);}
var OFFICE2TOOLS={
'delivery-challan-generator':function(){
 var biz=field('Your business name',inp('text','Shahid Digital Designs'));
 var bizAddr=field('Business address / phone',inp('text','','Address, phone'));
 var no=field('Challan number',inp('text','DC-001'));
 var date=field('Date',inp('date',today()));
 var cust=field('Deliver to (customer name)',inp('text','Customer Name'));
 var addr=field('Delivery address',area('','House / shop address, city'));
 var vehicle=field('Vehicle / driver (optional)',inp('text','','Vehicle no, driver name'));
 var items=field('Items — one per line: Item name | Qty | Unit',area('Carton boxes | 20 | pcs\nPrinted planners | 100 | pcs'));
 var notes=field('Notes (optional)',inp('text','','Goods received in good condition'));
 function build(){var rows=lines(items.value).map(function(p){return{name:p[0]||'',qty:parseFloat(p[1])||0,unit:p[2]||'pcs'};});
  if(!rows.length)return null;
  var tq=rows.reduce(function(a,r){return a+r.qty;},0);
  var html=docHead('DELIVERY CHALLAN',biz.value,esc(bizAddr.value)+'<br>Challan No: <b>'+esc(no.value)+'</b> &nbsp;|&nbsp; Date: '+esc(date.value))+
   '<p><b>Deliver to:</b> '+esc(cust.value)+'<br>'+esc(addr.value).replace(/\n/g,'<br>')+(vehicle.value?'<br><b>Vehicle / Driver:</b> '+esc(vehicle.value):'')+'</p>'+
   '<table><tr><th>#</th><th>Item</th><th>Qty</th><th>Unit</th></tr>'+
   rows.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+fmt(r.qty)+'</td><td>'+esc(r.unit)+'</td></tr>';}).join('')+
   '<tr><td colspan="2" class="right"><b>Total Quantity</b></td><td><b>'+fmt(tq)+'</b></td><td></td></tr></table>'+
   (notes.value?'<p>'+esc(notes.value)+'</p>':'')+sigRow('Delivered by','Received by (sign & stamp)');
  return{html:html,tq:tq,n:rows.length};}
 btn('Create Delivery Challan (Print / PDF)',function(){var b=build();if(!b)return out('Add at least one item: Item name | Qty | Unit');printDoc('Delivery Challan',b.html);out('Delivery challan created: '+b.n+' item(s), total quantity '+fmt(b.tq)+'. Use the print window to save as PDF.');});
 copyBtn(function(){var b=build();return b?('DELIVERY CHALLAN '+no.value+'\nTo: '+cust.value+'\n'+items.value+'\nTotal Qty: '+fmt(b.tq)):'';});
 out('Fill the details and press Create Delivery Challan.');},
'packing-list-generator':function(){
 var biz=field('Your business name',inp('text','Shahid Digital Designs'));
 var no=field('Packing list number',inp('text','PL-001'));
 var date=field('Date',inp('date',today()));
 var cust=field('Customer / consignee',inp('text','Customer Name'));
 var order=field('Order / invoice number (optional)',inp('text','','ORD-001'));
 var boxes=field('Boxes — one per line: Box no | Item | Qty | Weight (kg)',area('1 | Ramadan Planner | 50 | 12.5\n2 | Budget Planner | 40 | 10\n3 | Wall Art Prints | 25 | 6'));
 function build(){var rows=lines(boxes.value).map(function(p){return{box:p[0]||'',item:p[1]||'',qty:parseFloat(p[2])||0,wt:parseFloat(p[3])||0};});
  if(!rows.length)return null;
  var tq=rows.reduce(function(a,r){return a+r.qty;},0),tw=rows.reduce(function(a,r){return a+r.wt;},0);
  var html=docHead('PACKING LIST',biz.value,'Packing List No: <b>'+esc(no.value)+'</b> &nbsp;|&nbsp; Date: '+esc(date.value)+(order.value?' &nbsp;|&nbsp; Order: '+esc(order.value):''))+
   '<p><b>Customer:</b> '+esc(cust.value)+'</p>'+
   '<table><tr><th>Box No</th><th>Item</th><th>Qty</th><th>Weight (kg)</th></tr>'+
   rows.map(function(r){return '<tr><td>'+esc(r.box)+'</td><td>'+esc(r.item)+'</td><td>'+fmt(r.qty)+'</td><td>'+fmt(r.wt)+'</td></tr>';}).join('')+
   '<tr><td class="right"><b>Total: '+rows.length+' box(es)</b></td><td></td><td><b>'+fmt(tq)+'</b></td><td><b>'+fmt(tw)+' kg</b></td></tr></table>'+sigRow('Packed by','Checked by');
  return{html:html,tq:tq,tw:tw,n:rows.length};}
 btn('Create Packing List (Print / PDF)',function(){var b=build();if(!b)return out('Add at least one box: Box no | Item | Qty | Weight');printDoc('Packing List',b.html);out('Packing list created: '+b.n+' box(es), total qty '+fmt(b.tq)+', total weight '+fmt(b.tw)+' kg.');});
 copyBtn(function(){var b=build();return b?('PACKING LIST '+no.value+'\nCustomer: '+cust.value+'\n'+boxes.value+'\nTotal: '+b.n+' boxes, Qty '+fmt(b.tq)+', Weight '+fmt(b.tw)+' kg'):'';});
 out('Fill the boxes and press Create Packing List.');},
'stock-inventory-sheet':function(){
 var biz=field('Business / store name',inp('text','My Store'));
 var cur=field('Currency',inp('text','Rs.'));
 var items=field('Stock — one per line: SKU | Item | Category | Qty | Unit price | Reorder level',area('SKU-001 | Ramadan Planner | Planners | 120 | 500 | 20\nSKU-002 | Budget Planner | Planners | 15 | 450 | 20\nSKU-003 | Wall Art Print | Wall Art | 60 | 350 | 10'));
 function build(){var rows=lines(items.value).map(function(p){var qty=parseFloat(p[3])||0,price=parseFloat((p[4]||'0').replace(/,/g,''))||0,re=parseFloat(p[5])||0;
   return{sku:p[0]||'',item:p[1]||'',cat:p[2]||'',qty:qty,price:price,re:re,value:qty*price,low:qty<=re};});
  if(!rows.length)return null;
  var tv=rows.reduce(function(a,r){return a+r.value;},0),tq=rows.reduce(function(a,r){return a+r.qty;},0),low=rows.filter(function(r){return r.low;});
  var html='<b>Stock sheet ready: '+rows.length+' item(s)</b> &nbsp;|&nbsp; Total Qty: <b>'+fmt(tq)+'</b> &nbsp;|&nbsp; Stock Value: <b>'+esc(cur.value)+' '+fmt(tv)+'</b>'+
   (low.length?'<br><span style="color:#b91c1c;font-weight:700">Low stock ('+low.length+'): '+low.map(function(r){return esc(r.item)+' ('+fmt(r.qty)+')';}).join(', ')+'</span>':'<br><span style="color:#15803d;font-weight:700">No low-stock items.</span>')+
   '<div style="overflow-x:auto;margin-top:12px"><table style="background:#fff;font-size:15px"><thead><tr>'+['SKU','Item','Category','Qty','Unit Price','Value','Status'].map(function(h){return '<th style="background:#0b1f3a;color:#fff;padding:10px;text-align:left">'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
   rows.map(function(r,i){return '<tr'+(r.low?' style="background:#fef2f2"':(i%2?' style="background:#fff7ed"':''))+'><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+esc(r.sku)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+esc(r.item)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+esc(r.cat)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.qty)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.price)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.value)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;color:'+(r.low?'#b91c1c':'#15803d')+'">'+(r.low?'LOW STOCK':'OK')+'</td></tr>';}).join('')+'</tbody></table></div>';
  return{rows:rows,tv:tv,tq:tq,low:low.length,html:html};}
 function aoa(b){return [['SKU','Item','Category','Qty','Unit Price','Value','Reorder Level','Status']].concat(b.rows.map(function(r){return [r.sku,r.item,r.cat,r.qty,r.price,r.value,r.re,r.low?'LOW STOCK':'OK'];}));}
 btn('Make Stock Sheet',function(){var b=build();if(!b)return out('Add at least one stock item.');outHTML(b.html);});
 btn('Download Excel',function(){var b=build();if(!b)return out('Add stock items first.');if(typeof XLSX==='undefined')return out('Spreadsheet library could not load. Check internet and refresh, or download CSV.');
  var ws=XLSX.utils.aoa_to_sheet(aoa(b));ws['!cols']=[{wch:14},{wch:28},{wch:16},{wch:10},{wch:14},{wch:16},{wch:16},{wch:14}];
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Stock Sheet');XLSX.writeFile(wb,'stock-inventory-sheet.xlsx');
  outHTML(b.html+'<p>Excel downloaded: stock-inventory-sheet.xlsx</p>');});
 btn('Download CSV',function(){var b=build();if(!b)return out('Add stock items first.');
  var csv=aoa(b).map(function(r){return r.map(function(c){return '"'+(''+c).replace(/"/g,'""')+'"';}).join(',');}).join('\n');
  dlText('stock-inventory-sheet.csv','\ufeff'+csv,'text/csv;charset=utf-8');outHTML(b.html+'<p>CSV downloaded.</p>');},true);
 btn('Print Stock Sheet',function(){var b=build();if(!b)return out('Add stock items first.');
  printDoc('Stock Sheet',docHead('STOCK / INVENTORY SHEET',biz.value,'Date: '+new Date().toLocaleDateString()+' &nbsp;|&nbsp; Items: '+b.rows.length+' &nbsp;|&nbsp; Total Qty: '+fmt(b.tq)+' &nbsp;|&nbsp; Stock Value: '+esc(cur.value)+' '+fmt(b.tv))+
  '<table><tr><th>SKU</th><th>Item</th><th>Category</th><th>Qty</th><th>Unit Price</th><th>Value</th><th>Status</th></tr>'+
  b.rows.map(function(r){return '<tr><td>'+esc(r.sku)+'</td><td>'+esc(r.item)+'</td><td>'+esc(r.cat)+'</td><td>'+fmt(r.qty)+'</td><td>'+fmt(r.price)+'</td><td>'+fmt(r.value)+'</td><td>'+(r.low?'<b>LOW STOCK</b>':'OK')+'</td></tr>';}).join('')+'</table>');},true);
 out('Add your stock items and press Make Stock Sheet. Low-stock items are marked red.');},
'attendance-report-generator':function(){
 var org=field('Company / school name',inp('text','My Company'));
 var month=field('Month',inp('month',today().slice(0,7)));
 var wd=field('Total working days in month',inp('number',26));
 var emps=field('Employees — one per line: Name | Present | Absent | Leave | Late',area('Ali Raza | 24 | 1 | 1 | 2\nSara Khan | 26 | 0 | 0 | 0\nUsman Tariq | 20 | 4 | 2 | 5'));
 function build(){var days=num(wd,0);if(days<=0)return{err:'Enter total working days (for example 26).'};
  var rows=lines(emps.value).map(function(p){var pr=parseFloat(p[1])||0;return{name:p[0]||'',present:pr,absent:parseFloat(p[2])||0,leave:parseFloat(p[3])||0,late:parseFloat(p[4])||0,pct:days?pr/days*100:0};});
  if(!rows.length)return{err:'Add at least one employee: Name | Present | Absent | Leave | Late'};
  var avg=rows.reduce(function(a,r){return a+r.pct;},0)/rows.length;
  var html='<b>Attendance report: '+rows.length+' employee(s)</b> &nbsp;|&nbsp; Working days: <b>'+fmt(days)+'</b> &nbsp;|&nbsp; Average attendance: <b>'+fmt(avg,1)+'%</b>'+
   '<div style="overflow-x:auto;margin-top:12px"><table style="background:#fff;font-size:15px"><thead><tr>'+['Employee','Present','Absent','Leave','Late','Attendance %'].map(function(h){return '<th style="background:#0b1f3a;color:#fff;padding:10px;text-align:left">'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
   rows.map(function(r,i){return '<tr'+(i%2?' style="background:#fff7ed"':'')+'><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+esc(r.name)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.present)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.absent)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.leave)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">'+fmt(r.late)+'</td><td style="padding:9px 10px;border-bottom:1px solid #e2e8f0;font-weight:700">'+fmt(r.pct,1)+'%</td></tr>';}).join('')+'</tbody></table></div>';
  return{rows:rows,days:days,avg:avg,html:html};}
 btn('Make Attendance Report',function(){var b=build();if(b.err)return out(b.err);outHTML(b.html);});
 btn('Download CSV',function(){var b=build();if(b.err)return out(b.err);
  var data=[['Employee','Present','Absent','Leave','Late','Attendance %']].concat(b.rows.map(function(r){return [r.name,r.present,r.absent,r.leave,r.late,Math.round(r.pct*10)/10];}));
  dlText('attendance-report.csv','\ufeff'+data.map(function(r){return r.map(function(c){return '"'+(''+c).replace(/"/g,'""')+'"';}).join(',');}).join('\n'),'text/csv;charset=utf-8');
  outHTML(b.html+'<p>CSV downloaded: attendance-report.csv</p>');},true);
 btn('Print Report',function(){var b=build();if(b.err)return out(b.err);
  printDoc('Attendance Report',docHead('ATTENDANCE REPORT',org.value,'Month: '+esc(month.value)+' &nbsp;|&nbsp; Working days: '+fmt(b.days)+' &nbsp;|&nbsp; Average attendance: '+fmt(b.avg,1)+'%')+
  '<table><tr><th>Employee</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th><th>Attendance %</th></tr>'+
  b.rows.map(function(r){return '<tr><td>'+esc(r.name)+'</td><td>'+fmt(r.present)+'</td><td>'+fmt(r.absent)+'</td><td>'+fmt(r.leave)+'</td><td>'+fmt(r.late)+'</td><td>'+fmt(r.pct,1)+'%</td></tr>';}).join('')+'</table>'+sigRow('Prepared by','Approved by'));},true);
 out('Add employees and press Make Attendance Report.');},
'purchase-bill-generator':function(){
 var supplier=field('Supplier name',inp('text','Supplier Name'));
 var biz=field('Purchased by (your business)',inp('text','My Company'));
 var no=field('Bill number',inp('text','PB-001'));
 var date=field('Bill date',inp('date',today()));
 var cur=field('Currency',inp('text','Rs.'));
 var items=itemsField('Items — one per line: Item name | Qty | Price');
 var tax=field('Tax % (0 if none)',inp('number',0));
 var discount=field('Discount amount (0 if none)',inp('number',0));
 var paid=field('Amount paid (0 if unpaid)',inp('number',0));
 function build(){var it=parseItems(items.value);if(!it.length)return null;
  var tb=itemsTable(it,cur.value),taxAmt=tb.total*num(tax,0)/100,grand=tb.total+taxAmt-num(discount,0),bal=grand-num(paid,0);
  var html=docHead('PURCHASE BILL',supplier.value,'Bill No: <b>'+esc(no.value)+'</b> &nbsp;|&nbsp; Date: '+esc(date.value)+'<br>Purchased by: '+esc(biz.value))+tb.html+
   '<table style="margin-top:10px"><tr><td class="right">Tax ('+fmt(num(tax,0))+'%)</td><td class="right">'+esc(cur.value)+' '+fmt(taxAmt)+'</td></tr>'+
   '<tr><td class="right">Discount</td><td class="right">- '+esc(cur.value)+' '+fmt(num(discount,0))+'</td></tr>'+
   '<tr><td class="right"><b>Grand Total</b></td><td class="right"><b>'+esc(cur.value)+' '+fmt(grand)+'</b></td></tr>'+
   '<tr><td class="right">Amount Paid</td><td class="right">'+esc(cur.value)+' '+fmt(num(paid,0))+'</td></tr>'+
   '<tr><td class="right"><b>Balance Due</b></td><td class="right"><b>'+esc(cur.value)+' '+fmt(bal)+'</b></td></tr></table>'+sigRow('Supplier signature','Received by');
  return{html:html,grand:grand,bal:bal};}
 btn('Create Purchase Bill (Print / PDF)',function(){var b=build();if(!b)return out('Add at least one item.');printDoc('Purchase Bill',b.html);
  out('Purchase bill created. Grand total: '+cur.value+' '+fmt(b.grand)+' | Balance due: '+cur.value+' '+fmt(b.bal));});
 copyBtn(function(){var b=build();return b?('PURCHASE BILL '+no.value+'\nSupplier: '+supplier.value+'\n'+items.value+'\nGrand Total: '+cur.value+' '+fmt(b.grand)+'\nBalance Due: '+cur.value+' '+fmt(b.bal)):'';});
 out('Fill the bill details and press Create Purchase Bill.');},
'gate-pass-generator':function(){
 var org=field('Organisation name',inp('text','My Company'));
 var no=field('Gate pass number',inp('text','GP-001'));
 var type=field('Pass type',sel([['Visitor In','Visitor In'],['Material Out','Material Out'],['Material In','Material In'],['Employee Out','Employee Out']]));
 var person=field('Person name',inp('text','Visitor Name'));
 var company=field('Company / from',inp('text','','Company name'));
 var purpose=field('Purpose',inp('text','','Meeting / delivery / repair'));
 var carried=field('Items carried (one per line, optional)',area('','Laptop bag\nTool box'));
 var vehicle=field('Vehicle number (optional)',inp('text','','ABC-123'));
 var date=field('Date',inp('date',today()));
 var timeIn=field('Time in',inp('time','09:00'));
 var timeOut=field('Time out (expected)',inp('time','17:00'));
 var auth=field('Authorised by',inp('text','','Manager name'));
 function build(){if(!person.value.trim())return null;
  var itemList=carried.value.split('\n').filter(function(l){return l.trim();});
  var html='<div style="border:3px solid #0b1f3a;padding:26px;max-width:720px">'+
   '<div style="text-align:center;border-bottom:3px solid #f97316;padding-bottom:10px"><h1 style="margin:0">GATE PASS</h1><p style="margin:4px 0"><b>'+esc(org.value)+'</b> &nbsp;|&nbsp; '+esc(type.value)+'</p></div>'+
   '<table style="margin-top:16px"><tr><td><b>Pass No</b></td><td>'+esc(no.value)+'</td><td><b>Date</b></td><td>'+esc(date.value)+'</td></tr>'+
   '<tr><td><b>Name</b></td><td>'+esc(person.value)+'</td><td><b>Company</b></td><td>'+esc(company.value)+'</td></tr>'+
   '<tr><td><b>Purpose</b></td><td colspan="3">'+esc(purpose.value)+'</td></tr>'+
   '<tr><td><b>Vehicle</b></td><td>'+esc(vehicle.value)+'</td><td><b>Time</b></td><td>'+esc(timeIn.value)+' to '+esc(timeOut.value)+'</td></tr></table>'+
   (itemList.length?'<p><b>Items carried:</b></p><ol>'+itemList.map(function(i){return '<li>'+esc(i)+'</li>';}).join('')+'</ol>':'')+
   sigRow('Authorised by: '+esc(auth.value),'Gate security (sign & time)')+'</div>';
  return{html:html};}
 btn('Create Gate Pass (Print / PDF)',function(){var b=build();if(!b)return out('Enter the person name.');printDoc('Gate Pass',b.html);
  out('Gate pass created for '+person.value+' ('+type.value+'). Print it for the gate.');});
 copyBtn(function(){return 'GATE PASS '+no.value+'\n'+org.value+' | '+type.value+'\nName: '+person.value+'\nPurpose: '+purpose.value+'\nDate: '+date.value+' '+timeIn.value+' to '+timeOut.value;});
 out('Fill the details and press Create Gate Pass.');},
'courier-label-generator':function(){
 var sName=field('Sender name',inp('text','Shahid Digital Designs'));
 var sPhone=field('Sender phone',inp('text','','03xx-xxxxxxx'));
 var sAddr=field('Sender address / city',area('','Address, city'));
 var rName=field('Receiver name',inp('text','Customer Name'));
 var rPhone=field('Receiver phone',inp('text','','03xx-xxxxxxx'));
 var rAddr=field('Receiver address',area('','House, street, area'));
 var rCity=field('Receiver city',inp('text','','Lahore'));
 var cod=field('COD amount (0 if prepaid)',inp('number',0));
 var weight=field('Weight (kg)',inp('number',1));
 var track=field('Tracking / order number',inp('text','ORD-001'));
 var service=field('Service',sel([['Standard','Standard'],['Overnight','Overnight'],['Same Day','Same Day'],['COD','COD']]));
 function wrap(cx,text,x,y,maxW,lh,maxLines){var words=(''+text).split(/\s+/),line='',n=0;
  for(var i=0;i<words.length;i++){var test=line?line+' '+words[i]:words[i];
   if(cx.measureText(test).width>maxW&&line){cx.fillText(line,x,y);y+=lh;line=words[i];n++;if(n>=maxLines-1)break;}
   else line=test;}
  if(line&&n<maxLines)cx.fillText(line,x,y);return y+lh;}
 function draw(){var cv=document.createElement('canvas');cv.width=1000;cv.height=700;var cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,1000,700);cx.strokeStyle='#0b1f3a';cx.lineWidth=8;cx.strokeRect(14,14,972,672);
  cx.fillStyle='#0b1f3a';cx.fillRect(14,14,972,92);cx.fillStyle='#fff';cx.font='800 44px Arial';cx.textAlign='left';
  cx.fillText('COURIER LABEL',44,74);cx.textAlign='right';cx.font='700 32px Arial';cx.fillStyle='#fdba74';cx.fillText(service.value.toUpperCase(),956,74);cx.textAlign='left';
  cx.fillStyle='#f97316';cx.fillRect(14,106,972,10);
  cx.fillStyle='#64748b';cx.font='700 26px Arial';cx.fillText('TO (RECEIVER)',44,160);
  cx.fillStyle='#0b1f3a';cx.font='800 52px Arial';cx.fillText(rName.value||'Receiver',44,222);
  cx.font='700 40px Arial';cx.fillText(rPhone.value,44,278);
  cx.font='32px Arial';var y=wrap(cx,rAddr.value,44,330,880,42,2);
  cx.font='800 44px Arial';cx.fillText((rCity.value||'').toUpperCase(),44,y+16);
  cx.strokeStyle='#cbd5e1';cx.lineWidth=3;cx.beginPath();cx.moveTo(44,500);cx.lineTo(956,500);cx.stroke();
  cx.fillStyle='#64748b';cx.font='700 24px Arial';cx.fillText('FROM (SENDER)',44,542);
  cx.fillStyle='#0b1f3a';cx.font='700 30px Arial';cx.fillText(sName.value+'  '+sPhone.value,44,584);
  cx.font='26px Arial';wrap(cx,sAddr.value.replace(/\n/g,', '),44,622,560,34,1);
  cx.fillStyle='#fff7ed';cx.fillRect(640,520,316,70);cx.strokeStyle='#f97316';cx.strokeRect(640,520,316,70);
  cx.fillStyle='#9a3412';cx.font='800 34px Arial';cx.textAlign='center';
  cx.fillText(num(cod,0)>0?('COD: Rs. '+fmt(num(cod,0))):'PREPAID',798,566);cx.textAlign='left';
  cx.fillStyle='#0b1f3a';cx.font='700 26px Arial';cx.fillText('Weight: '+fmt(num(weight,0))+' kg   |   '+track.value,44,672);
  var seed=(track.value||'').split('').reduce(function(a,c){return a+c.charCodeAt(0)*7;},0);
  cx.fillStyle='#111';var x=760;while(x<950){var w=2+((seed+x)%4)*2;if((seed+x)%3)cx.fillRect(x,606,w,52);x+=w+3;}
  return cv;}
 btn('Create Courier Label',function(){if(!rName.value.trim())return out('Enter receiver name.');preview(draw());
  out('Label ready: '+rName.value+', '+rCity.value+(num(cod,0)>0?', COD Rs. '+fmt(num(cod,0)):', prepaid')+'. Download PNG or print.');});
 btn('Download Label PNG',function(){canvasDL(draw(),'courier-label.png');out('Courier label PNG downloading.');});
 btn('Print Label',function(){var cv=draw();printDoc('Courier Label','<img src="'+cv.toDataURL('image/png')+'" style="width:100%;max-width:720px">');},true);
 out('Fill sender and receiver details, then press Create Courier Label.');}
};

var BGTOOL={
'background-remover':function(){
 var file=fileIn('image/*');
 field('Upload Photo (JPG, PNG, WebP)',file);
 var drop=el('div',null,'Or drag & drop your photo here');
 drop.style.cssText='border:2px dashed #f97316;border-radius:14px;padding:22px;text-align:center;font-weight:700;color:#0b1f3a;background:#fff7ed;cursor:pointer;margin:6px 0 14px';
 drop.onclick=function(){file.click();};
 app.appendChild(drop);
 var bgSel=sel([['transparent','Transparent (PNG)'],['white','White Background'],['color','Colour Background']],'transparent');
 field('Background',bgSel);
 var colorIn=inp('color','#2563eb');colorIn.style.cssText='width:90px;height:44px;padding:2px';
 field('Pick Colour (for Colour Background)',colorIn);
 var wrap=el('div');wrap.style.cssText='display:flex;gap:16px;flex-wrap:wrap;margin-top:16px';
 var origBox=el('div');origBox.style.cssText='flex:1 1 260px;min-width:240px';
 var resBox=el('div');resBox.style.cssText='flex:1 1 260px;min-width:240px';
 origBox.innerHTML='<b style="color:#0b1f3a">Original Photo</b>';
 resBox.innerHTML='<b style="color:#0b1f3a">Result</b>';
 var origImg=el('img');origImg.alt='Original photo';origImg.style.cssText='width:100%;border-radius:12px;border:1px solid #e2e8f0;margin-top:8px;display:none';
 var resCv=document.createElement('canvas');
 resCv.style.cssText='width:100%;border-radius:12px;border:1px solid #e2e8f0;margin-top:8px;display:none;background:repeating-conic-gradient(#e2e8f0 0% 25%,#ffffff 0% 50%) 0 0/24px 24px';
 origBox.appendChild(origImg);resBox.appendChild(resCv);
 wrap.appendChild(origBox);wrap.appendChild(resBox);app.appendChild(wrap);
 var note=el('p',null,'AI model: U²-Net (Apache-2.0). First time a small 4.4 MB model loads, then it is cached. Your photo is processed in your browser and is never uploaded.');
 note.style.cssText='color:#64748b;font-size:14px;line-height:1.6';
 app.appendChild(note);
 var cutout=null, origName='photo', currentFile=null;
 function setFile(f){
   if(!f)return;
   if(!/^image\//.test(f.type)){out('Please choose an image file (JPG, PNG or WebP).');return;}
   currentFile=f;origName=(f.name||'photo').replace(/\.[^.]+$/,'');
   var url=URL.createObjectURL(f);
   origImg.src=url;origImg.style.display='block';
   cutout=null;resCv.style.display='none';
   out('Photo ready. Press Remove Background.');
 }
 file.onchange=function(){setFile(file.files[0]);};
 ['dragover','dragenter'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.style.background='#ffedd5';});});
 ['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.style.background='#fff7ed';});});
 drop.addEventListener('drop',function(e){if(e.dataTransfer.files.length)setFile(e.dataTransfer.files[0]);});
 function loadOrt(){
   return new Promise(function(res,rej){
     if(window.ort)return res(window.ort);
     var s=document.createElement('script');
     s.src='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
     s.onload=function(){window.ort?res(window.ort):rej(new Error('AI engine could not load. Check internet and try again.'));};
     s.onerror=function(){rej(new Error('AI engine could not load. Check internet and try again.'));};
     document.head.appendChild(s);
   });
 }
 function getSession(ort){
   if(window.__bgSession)return Promise.resolve(window.__bgSession);
   ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
   ort.env.wasm.numThreads=1;
   return ort.InferenceSession.create('models/u2netp.onnx',{executionProviders:['wasm']}).then(function(s){window.__bgSession=s;return s;});
 }
 function compose(){
   if(!cutout)return;
   resCv.width=cutout.width;resCv.height=cutout.height;
   var cx=resCv.getContext('2d');
   cx.clearRect(0,0,resCv.width,resCv.height);
   if(bgSel.value==='white'){cx.fillStyle='#ffffff';cx.fillRect(0,0,resCv.width,resCv.height);}
   else if(bgSel.value==='color'){cx.fillStyle=colorIn.value;cx.fillRect(0,0,resCv.width,resCv.height);}
   cx.drawImage(cutout,0,0);
   resCv.style.display='block';
 }
 bgSel.onchange=compose;colorIn.oninput=compose;
 btn('Remove Background',function(b){
   if(!currentFile&&!file.files[0]){out('Upload a photo first.');return;}
   b.disabled=true;var old=b.textContent;b.textContent='Working…';
   out('Loading AI model (first time 4.4 MB)…');
   return loadOrt().then(getSession).then(function(session){
     out('Removing background…');
     return loadImg(currentFile||file.files[0]).then(function(img){
       var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;
       var scale=Math.min(1,3000/Math.max(W,H));
       var oW=Math.round(W*scale),oH=Math.round(H*scale);
       var small=document.createElement('canvas');small.width=320;small.height=320;
       var scx=small.getContext('2d');scx.drawImage(img,0,0,320,320);
       var px=scx.getImageData(0,0,320,320).data;
       var mean=[0.485,0.456,0.406],std=[0.229,0.224,0.225];
       var data=new Float32Array(3*320*320);
       for(var i=0;i<320*320;i++){
         for(var c=0;c<3;c++){
           data[c*320*320+i]=((px[i*4+c]/255)-mean[c])/std[c];
         }
       }
       var ort=window.ort;
       var tensor=new ort.Tensor('float32',data,[1,3,320,320]);
       var feeds={};feeds[session.inputNames[0]]=tensor;
       return session.run(feeds).then(function(results){
         var mask=results[session.outputNames[0]].data;
         var mn=Infinity,mx=-Infinity,j;
         for(j=0;j<mask.length;j++){if(mask[j]<mn)mn=mask[j];if(mask[j]>mx)mx=mask[j];}
         var range=(mx-mn)||1;
         var maskCv=document.createElement('canvas');maskCv.width=320;maskCv.height=320;
         var mcx=maskCv.getContext('2d');var mImg=mcx.createImageData(320,320);
         for(j=0;j<mask.length;j++){
           var a=(mask[j]-mn)/range;
           a=Math.min(1,Math.max(0,(a-0.3)/0.4));a=a*a*(3-2*a);
           mImg.data[j*4]=255;mImg.data[j*4+1]=255;mImg.data[j*4+2]=255;mImg.data[j*4+3]=Math.round(a*255);
         }
         mcx.putImageData(mImg,0,0);
         var big=document.createElement('canvas');big.width=oW;big.height=oH;
         var bcx=big.getContext('2d');
         bcx.imageSmoothingEnabled=true;bcx.imageSmoothingQuality='high';
         try{bcx.filter='blur(1px)';}catch(e){}
         bcx.drawImage(maskCv,0,0,oW,oH);
         try{bcx.filter='none';}catch(e){}
         bcx.globalCompositeOperation='source-in';
         bcx.drawImage(img,0,0,oW,oH);
         cutout=big;compose();
         out('Background removed. Choose Transparent, White or Colour, then download PNG.');
       });
     });
   }).catch(function(e){
     out('Background could not be removed. Check your internet for the first model load, use a clear JPG/PNG photo, then try again.');
   }).then(function(){b.disabled=false;b.textContent=old;});
 });
 btn('Download PNG',function(){
   if(!cutout){out('Remove the background first.');return;}
   compose();canvasDL(resCv,origName+'-background-removed.png','image/png');
   out('PNG downloading'+(bgSel.value==='transparent'?' with transparent background.':'.'));
 });
 btn('Download JPG',function(){
   if(!cutout){out('Remove the background first.');return;}
   var cv=document.createElement('canvas');cv.width=cutout.width;cv.height=cutout.height;
   var cx=cv.getContext('2d');
   cx.fillStyle=bgSel.value==='color'?colorIn.value:'#ffffff';
   cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(cutout,0,0);
   canvasDL(cv,origName+'-background-removed.jpg','image/jpeg',0.95);
   out('JPG downloading with '+(bgSel.value==='color'?'colour':'white')+' background.');
 },true);
 out('Upload a photo, then press Remove Background. Free, no sign-up, photo stays in your browser.');
}
};

/* ---------- Media tools: HEIC, Video MP3, MP4 Compressor, GIF, PDF Translator ---------- */
function loadScriptM(url,check){return new Promise(function(res,rej){if(check&&check())return res();var s=document.createElement('script');s.src=url;s.onload=function(){res();};s.onerror=function(){rej(new Error('A free library could not load. Check internet and try again.'));};document.head.appendChild(s);});}
/* Native video recording (canvas + MediaRecorder).
   The old ffmpeg.wasm engine needed SharedArrayBuffer, which GitHub Pages
   cannot enable, so it always failed there. This runs in every modern
   browser with no download. Recording happens in real time. */
function pickVideoMime(){
 if(typeof MediaRecorder==='undefined'||!MediaRecorder.isTypeSupported)return null;
 var cands=['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs=avc1','video/mp4',
  'video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
 for(var i=0;i<cands.length;i++){try{if(MediaRecorder.isTypeSupported(cands[i]))return cands[i];}catch(e){}}
 return '';
}
/* Auto Face: find the character's face and keep it in front/center of
   the vertical frame. Uses the browser's FaceDetector when available,
   otherwise a light skin-tone tracker on a tiny copy of the frame.
   The crop window moves smoothly (no jitter), and if no face is found
   it safely falls back to center crop — never an error. */
function trackFaceCenter(video,vw,vh){
 var now=(window.performance&&performance.now)?performance.now():Date.now();
 var st=drawVideoFrame._face||(drawVideoFrame._face={x:vw/2,y:vh*0.4,tx:vw/2,ty:vh*0.4,last:-1000,found:false});
 if(now-st.last>300){
  st.last=now;
  try{
   if(window.FaceDetector&&!st.nativeBusy){
    st.nativeBusy=true;
    if(!st.detector)st.detector=new FaceDetector({fastMode:true,maxDetectedFaces:3});
    st.detector.detect(video).then(function(faces){
     st.nativeBusy=false;
     if(faces&&faces.length){
      /* Biggest face = main character in front. */
      var best=faces[0];
      faces.forEach(function(f){if(f.boundingBox.width*f.boundingBox.height>best.boundingBox.width*best.boundingBox.height)best=f;});
      st.tx=best.boundingBox.x+best.boundingBox.width/2;
      st.ty=best.boundingBox.y+best.boundingBox.height/2;
      st.found=true;st.nativeOk=true;
     }
    }).catch(function(){st.nativeBusy=false;st.nativeOk=false;});
   }
  }catch(e){st.nativeOk=false;}
  if(!st.nativeOk){
   try{
    var sw=160,sh=Math.max(2,Math.round(160*vh/vw));
    if(!st.cv)st.cv=document.createElement('canvas');
    if(st.cv.width!==sw||st.cv.height!==sh){st.cv.width=sw;st.cv.height=sh;}
    var gx=st.cv.getContext('2d',{willReadFrequently:true});
    gx.drawImage(video,0,0,sw,sh);
    var d=gx.getImageData(0,0,sw,sh).data;
    /* Skin-tone pixels, upper 75% of frame (faces are rarely at bottom).
       Weighted centroid of the densest region via simple moments. */
    var sum=0,sx=0,sy=0;
    for(var yy=0;yy<sh*0.75;yy++){
     for(var xx=0;xx<sw;xx++){
      var i=(yy*sw+xx)*4,r=d[i],g=d[i+1],b=d[i+2];
      var mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      if(r>95&&g>40&&b>20&&mx-mn>15&&Math.abs(r-g)>15&&r>g&&r>b){
       sum++;sx+=xx;sy+=yy;
      }
     }
    }
    if(sum>sw*sh*0.004){
     st.tx=(sx/sum)/sw*vw;
     st.ty=(sy/sum)/sh*vh;
     st.found=true;
    }
   }catch(e){}
  }
 }
 /* Smooth follow: crop glides to the character instead of jumping.
    Time-based so it converges in about 0.7s at any frame rate. */
 /* First detection snaps straight to the character so they are in
    front from the first frame; after that the crop glides smoothly. */
 if(st.found&&!st.snapped){st.x=st.tx;st.y=st.ty;st.snapped=true;}
 var dt=Math.min(100,Math.max(1,now-(st.lastSmooth||now)));
 st.lastSmooth=now;
 var alpha=1-Math.exp(-dt/220);
 st.x+=(st.tx-st.x)*alpha;
 st.y+=(st.ty-st.y)*alpha;
 return st;
}
function drawVideoFrame(cx,video,W,H,fit,pos){
 var vw=video.videoWidth,vh=video.videoHeight;if(!vw||!vh)return;
 function cover(blur){
  var sc=Math.max(W/vw,H/vh),dw=vw*sc,dh=vh*sc,x=(W-dw)/2,y=(H-dh)/2;
  if(pos==='left')x=0;if(pos==='right')x=W-dw;if(pos==='top')y=0;if(pos==='bottom')y=H-dh;
  if(pos==='face'&&!blur){
   var fc=trackFaceCenter(video,vw,vh);
   /* Face horizontally centered, vertically in the upper-center so the
      character is in front of the screen with headroom. */
   x=Math.min(0,Math.max(W-dw,W/2-fc.x*sc));
   y=Math.min(0,Math.max(H-dh,H*0.38-fc.y*sc));
  }
  if(blur){
   /* Cheap blur: draw cover into a tiny canvas and scale it up. A full-res
      blur filter on 1080/4K dropped frames and made picture lag the voice. */
   var bw=180,bh=Math.max(2,Math.round(180*H/W));
   if(!drawVideoFrame._bc){drawVideoFrame._bc=document.createElement('canvas');}
   var bc=drawVideoFrame._bc;if(bc.width!==bw||bc.height!==bh){bc.width=bw;bc.height=bh;}
   var bx=bc.getContext('2d');
   var bsc=Math.max(bw/vw,bh/vh),bdw=vw*bsc,bdh=vh*bsc;
   bx.drawImage(video,(bw-bdw)/2,(bh-bdh)/2,bdw,bdh);
   cx.imageSmoothingEnabled=true;
   cx.drawImage(bc,0,0,W,H);
   cx.fillStyle='rgba(0,0,0,0.15)';cx.fillRect(0,0,W,H);
  }
  else cx.drawImage(video,x,y,dw,dh);
 }
 function contain(){
  var sc=Math.min(W/vw,H/vh),dw=vw*sc,dh=vh*sc;
  cx.drawImage(video,(W-dw)/2,(H-dh)/2,dw,dh);
 }
 if(fit==='blur'){cx.fillStyle='#000';cx.fillRect(0,0,W,H);cover(true);contain();}
 else if(fit==='black'){cx.fillStyle='#000';cx.fillRect(0,0,W,H);contain();}
 else cover(false);
}
async function recordVideoClipRecorder(o){
 var mime=pickVideoMime();
 if(mime===null)throw new Error('Your browser cannot record video. Please use the latest Chrome, Edge or Safari.');
 var video=document.createElement('video');
 video.playsInline=true;video.preload='auto';video.crossOrigin='anonymous';
 var url=URL.createObjectURL(o.file);video.src=url;
 /* Attach a small floating preview while recording: browsers only present
    video frames reliably for elements in the page, and frame presentation
    is what keeps picture timed with the voice. Removed when done. */
 video.style.cssText='position:fixed;right:10px;bottom:10px;width:96px;height:auto;z-index:99999;border-radius:10px;background:#000;box-shadow:0 4px 18px rgba(0,0,0,.35);pointer-events:none';
 try{document.body.appendChild(video);}catch(e){}
 var audioCtx=null,wakeLock=null,pausedByVisibility=false,onVisibility=null;
 try{
  await new Promise(function(res,rej){
   var t=setTimeout(function(){rej(new Error('Video took too long to open. Try a smaller MP4 video.'));},30000);
   video.onloadedmetadata=function(){clearTimeout(t);res();};
   video.onerror=function(){clearTimeout(t);rej(new Error('Could not open this video. MP4, MOV and WebM work best.'));};
  });
  if(o.cancelRef&&o.cancelRef.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  var vw=video.videoWidth,vh=video.videoHeight,dur=video.duration||0;
  if(!vw||!vh)throw new Error('Could not read this video size. Try an MP4 video.');
  var W=o.width,H=o.height;
  if(o.maxWidth){var sc=Math.min(1,o.maxWidth/vw);W=Math.max(2,Math.round(vw*sc/2)*2);H=Math.max(2,Math.round(vh*sc/2)*2);}
  var start=Math.max(0,o.start||0),end=o.end?(isFinite(dur)&&dur?Math.min(o.end,dur):o.end):dur;
  if(!isFinite(end))throw new Error('Could not read this video length. Please set a clip end time, or use an MP4 video.');
  if(!(end>start))throw new Error('End time must be after start time.');
  var canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  var cx=canvas.getContext('2d',{alpha:false});
  if(!canvas.captureStream)throw new Error('Your browser cannot record video. Please use the latest Chrome or Edge.');
  /* Fallback path (no WebCodecs): realtime MediaRecorder. Voice is delayed
     100ms to match the canvas pipeline lag; tab-hide pauses both together. */
  var stream=canvas.captureStream(30),canvasTrack=stream.getVideoTracks()[0]||null,manualFrames=false;
  var hasAudio=false,audioMode='none';
  try{
   var AC=window.AudioContext||window.webkitAudioContext;
   if(AC){
    try{audioCtx=new AC({latencyHint:'interactive'});}catch(e2){audioCtx=new AC();}
    var src=audioCtx.createMediaElementSource(video);
    var dest=audioCtx.createMediaStreamDestination();
    /* The canvas/encode pipeline lags the voice by roughly 100ms in this
       fallback path, so delay the voice by that much to line them up. */
    var dly=audioCtx.createDelay(1);dly.delayTime.value=0.1;
    src.connect(dly);dly.connect(dest);
    dest.stream.getAudioTracks().forEach(function(t){t.enabled=true;stream.addTrack(t);hasAudio=true;});
    if(hasAudio)audioMode='webaudio';
    if(audioCtx.resume)await audioCtx.resume();
   }
  }catch(e){hasAudio=false;audioMode='none';}
  if(!hasAudio){
   try{
    var capFn=video.captureStream||video.mozCaptureStream;
    if(capFn){
     var vs=capFn.call(video);
     vs.getAudioTracks().forEach(function(t){t.enabled=true;stream.addTrack(t);hasAudio=true;});
     if(hasAudio)audioMode='direct';
    }
   }catch(e){hasAudio=false;audioMode='none';}
  }
  var rec;
  try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:o.bitrate||6000000,audioBitsPerSecond:160000}:{videoBitsPerSecond:o.bitrate||6000000});}
  catch(e){throw new Error('Your browser refused this video quality. Try 1080 × 1920 or a smaller size.');}
  var chunks=[],recError=null;
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onerror=function(e){recError=(e&&e.error&&e.error.message)||'recording failed in this browser';};
  var stopped=new Promise(function(res){rec.onstop=res;});
  /* Seek to the clip start before recording so the first recorded frame
     and the first voice sample are the same moment. */
  if(Math.abs((video.currentTime||0)-start)>0.05||video.readyState<2){
   await new Promise(function(res){
    var done=false;function fin(){if(!done){done=true;res();}}
    video.onseeked=fin;
    try{video.currentTime=start;}catch(e){fin();}
    setTimeout(fin,5000);
   });
  }
  if(o.cancelRef&&o.cancelRef.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  drawVideoFrame(cx,video,W,H,o.fit,o.pos);
  try{if(navigator.wakeLock&&navigator.wakeLock.request)wakeLock=await navigator.wakeLock.request('screen');}catch(e){wakeLock=null;}
  /* If the tab is hidden mid-record, pause BOTH video and recorder so
     voice and picture stop together instead of drifting apart. */
  var hiddenAt=0;
  onVisibility=function(){
   try{
    if(document.hidden&&rec.state==='recording'){pausedByVisibility=true;hiddenAt=Date.now();video.pause();if(rec.pause)rec.pause();}
    else if(!document.hidden&&pausedByVisibility){pausedByVisibility=false;if(hiddenAt&&recordState)recordState.t0+=Date.now()-hiddenAt;hiddenAt=0;if(rec.resume)rec.resume();video.play().catch(function(){});}
   }catch(e){}
  };
  document.addEventListener('visibilitychange',onVisibility);
  var recordState={t0:Date.now(),cancelled:false,stalled:false};
  drawVideoFrame._face=null;
  rec.start(250);
  /* First frame goes in at the same moment recording (and its audio
     timeline) starts, so picture and voice begin together. */
  drawVideoFrame(cx,video,W,H,o.fit,o.pos);
  if(manualFrames&&canvasTrack){try{canvasTrack.requestFrame();}catch(e){}}
  try{await video.play();}catch(e){
   try{if(rec.state!=='inactive')rec.stop();}catch(e2){}
   try{await stopped;}catch(e3){}
   throw new Error('Browser blocked video playback. Tap the video once to play it, then press the button again.');
  }
  await new Promise(function(res){
   var finished=false,len=end-start,lastDrawn=-1,lastProg=0,lastMedia=start,lastAdvance=Date.now();
   recordState.t0=Date.now();
   function finish(){if(!finished){finished=true;clearInterval(iv);res();}}
   function onFrame(now,meta){
    if(finished)return;
    var mt=(meta&&typeof meta.mediaTime==='number')?meta.mediaTime:video.currentTime;
    /* Cap at 30fps by media time: timestamps stay exact, encode load halves on 60fps sources. */
    if(mt-lastDrawn>=0.03||mt>=end||video.ended){
     lastDrawn=mt;
     drawVideoFrame(cx,video,W,H,o.fit,o.pos);
     if(manualFrames&&canvasTrack){try{canvasTrack.requestFrame();}catch(e){}}
    }
    if(mt>lastMedia+0.05){lastMedia=mt;lastAdvance=Date.now();}
    /* Progress text at most 4x/second: updating the page every frame
       causes jank and dropped frames on phones. */
    var nowMs=Date.now();
    if(o.onProgress&&(nowMs-lastProg>=250||mt>=end)){lastProg=nowMs;o.onProgress(Math.min(1,Math.max(0,(mt-start)/len)));}
    if(video.ended||mt>=end){finish();return;}
    schedule();
   }
   function schedule(){
    if(finished)return;
    if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(onFrame);
    else requestAnimationFrame(function(){onFrame(performance.now(),null);});
   }
   var iv=setInterval(function(){
    if(finished){clearInterval(iv);return;}
    if(o.cancelRef&&o.cancelRef.cancelled){recordState.cancelled=true;finish();return;}
    if(recError){finish();return;}
    if(video.ended||video.currentTime>=end){finish();return;}
    if(video.currentTime>lastMedia+0.05){lastMedia=video.currentTime;lastAdvance=Date.now();}
    if(!pausedByVisibility&&Date.now()-lastAdvance>12000){recordState.stalled=true;finish();return;}
    if(!pausedByVisibility&&Date.now()-recordState.t0>(len+30)*1000)finish();
   },400);
   schedule();
  });
  try{video.pause();}catch(e){}
  /* Let the last voice samples reach the recorder before stopping,
     so the final word is not cut off. */
  await new Promise(function(r){setTimeout(r,150);});
  if(rec.state!=='inactive')rec.stop();
  await stopped;
  if(recordState.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  if(recError)throw new Error('Recording stopped with an error ('+recError+'). Try 1080 × 1920 or a shorter clip.');
  if(recordState.stalled)throw new Error('The video stopped playing part-way, so recording was stopped to keep voice and picture in sync. Try again, or use a smaller MP4 video.');
  var type=(mime||'video/webm').split(';')[0];
  var blob=new Blob(chunks,{type:type});
  if(!blob.size)throw new Error('Recording produced an empty file. Try a shorter clip or 1080 × 1920 quality.');
  return{blob:blob,ext:type==='video/mp4'?'mp4':'webm',width:W,height:H,hasAudio:hasAudio,audioMode:audioMode};
 }finally{
  if(onVisibility)document.removeEventListener('visibilitychange',onVisibility);
  if(wakeLock&&wakeLock.release)try{wakeLock.release();}catch(e){}
  if(audioCtx&&audioCtx.close)try{audioCtx.close();}catch(e){}
  if(video.parentNode)video.parentNode.removeChild(video);
  URL.revokeObjectURL(url);
 }
}
/* Exact-sync recording with WebCodecs (preferred path).
   Every picture frame is stamped with the video's own media time and the
   voice is encoded from the decoded audio samples with sample-exact
   timestamps, then both are muxed into MP4. Voice and picture therefore
   cannot drift apart ("voice agay pichay"), even if the phone drops a
   frame while encoding: the next frame still lands at its correct time.
   Falls back to recordVideoClipRecorder where WebCodecs is unavailable. */
async function recordVideoClipWebCodecs(o){
 if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')return null;
 if(o.file.size>120*1048576)return null;
 var video=document.createElement('video');
 video.playsInline=true;video.preload='auto';video.crossOrigin='anonymous';video.muted=true;
 var url=URL.createObjectURL(o.file);video.src=url;
 video.style.cssText='position:fixed;right:10px;bottom:10px;width:96px;height:auto;z-index:99999;border-radius:10px;background:#000;box-shadow:0 4px 18px rgba(0,0,0,.35);pointer-events:none';
 try{document.body.appendChild(video);}catch(e){}
 var wakeLock=null,pausedByVisibility=false,onVisibility=null;
 try{
  await new Promise(function(res,rej){
   var t=setTimeout(function(){rej(new Error('Video took too long to open. Try a smaller MP4 video.'));},30000);
   video.onloadedmetadata=function(){clearTimeout(t);res();};
   video.onerror=function(){clearTimeout(t);rej(new Error('Could not open this video. MP4, MOV and WebM work best.'));};
  });
  var vw=video.videoWidth,vh=video.videoHeight,dur=video.duration||0;
  if(!vw||!vh)throw new Error('Could not read this video size. Try an MP4 video.');
  var W=o.width,H=o.height;
  if(o.maxWidth){var sc=Math.min(1,o.maxWidth/vw);W=Math.max(2,Math.round(vw*sc/2)*2);H=Math.max(2,Math.round(vh*sc/2)*2);}
  if(o.cancelRef&&o.cancelRef.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  var start=Math.max(0,o.start||0),end=o.end?(isFinite(dur)&&dur?Math.min(o.end,dur):o.end):dur;
  if(!isFinite(end))return null;
  if(!(end>start))throw new Error('End time must be after start time.');
  if(end-start>600)return null;
  await loadScriptM('mp4-muxer.min.js',function(){return !!window.Mp4Muxer;});
  /* Decode the voice track up front so its timestamps are sample-exact. */
  var audioBuf=null,channels=0,sampleRate=48000,audioCodec='mp4a.40.2';
  try{
   var AC=window.AudioContext||window.webkitAudioContext;
   if(AC&&typeof AudioEncoder!=='undefined'&&typeof AudioData!=='undefined'){
    var actx;
    try{actx=new AC({sampleRate:48000});}catch(e2){actx=new AC();}
    audioBuf=await actx.decodeAudioData(await o.file.arrayBuffer());
    channels=Math.min(2,audioBuf.numberOfChannels);sampleRate=audioBuf.sampleRate;
    if(actx.close)actx.close();
    var asup=await AudioEncoder.isConfigSupported({codec:'mp4a.40.2',sampleRate:sampleRate,numberOfChannels:channels,bitrate:160000});
    if(!asup||!asup.supported){
     /* Some browsers (e.g. Linux Chrome) cannot encode AAC; Opus in MP4
        still keeps exact sync and plays in Chrome/Android players. */
     audioCodec='opus';
     asup=await AudioEncoder.isConfigSupported({codec:'opus',sampleRate:sampleRate,numberOfChannels:channels,bitrate:160000});
     if(!asup||!asup.supported)audioBuf=null;
    }
   }
  }catch(e){audioBuf=null;}
  /* If the voice track cannot be decoded/encoded exactly here, use the
     fallback recorder instead of silently producing a clip with no voice. */
  if(o.cancelRef&&o.cancelRef.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  if(!audioBuf)return null;
  var bitrate=o.bitrate||6000000,vcfg=null;
  var codecs=['avc1.640034','avc1.64002a','avc1.640028','avc1.42001f'];
  for(var ci=0;ci<codecs.length;ci++){
   var cand={codec:codecs[ci],width:W,height:H,bitrate:bitrate,framerate:30};
   try{var vsup=await VideoEncoder.isConfigSupported(cand);if(vsup&&vsup.supported){vcfg=cand;break;}}catch(e){}
  }
  if(!vcfg)return null;
  var muxer=new Mp4Muxer.Muxer({
   target:new Mp4Muxer.ArrayBufferTarget(),
   video:{codec:'avc',width:W,height:H},
   audio:audioBuf?{codec:(audioCodec==='opus'?'opus':'aac'),numberOfChannels:channels,sampleRate:sampleRate}:undefined,
   fastStart:'in-memory',firstTimestampBehavior:'offset'
  });
  var encError=null;
  var venc=new VideoEncoder({
   output:function(chunk,meta){try{muxer.addVideoChunk(chunk,meta);}catch(e){encError=encError||e;}},
   error:function(e){encError=encError||e;}
  });
  venc.configure(vcfg);
  var aenc=null;
  if(audioBuf){
   aenc=new AudioEncoder({
    output:function(chunk,meta){try{muxer.addAudioChunk(chunk,meta);}catch(e){encError=encError||e;}},
    error:function(e){encError=encError||e;}
   });
   aenc.configure({codec:audioCodec,sampleRate:sampleRate,numberOfChannels:channels,bitrate:160000});
  }
  var canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  var cx=canvas.getContext('2d',{alpha:false});
  if(Math.abs((video.currentTime||0)-start)>0.05||video.readyState<2){
   await new Promise(function(res){
    var done=false;function fin(){if(!done){done=true;res();}}
    video.onseeked=fin;
    try{video.currentTime=start;}catch(e){fin();}
    setTimeout(fin,5000);
   });
  }
  drawVideoFrame(cx,video,W,H,o.fit,o.pos);
  try{if(navigator.wakeLock&&navigator.wakeLock.request)wakeLock=await navigator.wakeLock.request('screen');}catch(e){wakeLock=null;}
  var hiddenAt=0,wcState={t0:Date.now(),cancelled:false,stalled:false};
  onVisibility=function(){
   try{
    if(document.hidden&&!video.paused){pausedByVisibility=true;hiddenAt=Date.now();video.pause();}
    else if(!document.hidden&&pausedByVisibility){pausedByVisibility=false;if(hiddenAt)wcState.t0+=Date.now()-hiddenAt;hiddenAt=0;video.play().catch(function(){});}
   }catch(e){}
  };
  document.addEventListener('visibilitychange',onVisibility);
  drawVideoFrame._face=null;
  try{await video.play();}catch(e){
   throw new Error('Browser blocked video playback. Tap the video once to play it, then press the button again.');
  }
  await new Promise(function(res){
   var finished=false,len=end-start,lastEncoded=-1,lastKey=-10,lastProg=0,lastMedia=start,lastAdvance=Date.now();
   wcState.t0=Date.now();
   function finish(){if(!finished){finished=true;clearInterval(iv);res();}}
   function frame(){
    if(finished)return;
    var mt=video.currentTime;
    if(mt>lastMedia+0.05){lastMedia=mt;lastAdvance=Date.now();}
    if(mt>=start&&mt-lastEncoded>=0.03&&venc.encodeQueueSize<=8){
     drawVideoFrame(cx,video,W,H,o.fit,o.pos);
     var ts=Math.max(0,Math.round((Math.min(mt,end)-start)*1000000));
     try{
      var vf=new VideoFrame(canvas,{timestamp:ts,duration:33333});
      venc.encode(vf,{keyFrame:(mt-lastKey>=2)});
      if(mt-lastKey>=2)lastKey=mt;
      vf.close();
      lastEncoded=mt;
     }catch(e){encError=encError||e;finish();return;}
    }
    var nowMs=Date.now();
    if(o.onProgress&&(nowMs-lastProg>=250||mt>=end)){lastProg=nowMs;o.onProgress(Math.min(1,Math.max(0,(mt-start)/len)));}
    if(video.ended||mt>=end){finish();return;}
    scheduleWc();
   }
   function scheduleWc(){
    if(finished)return;
    if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(function(){frame();});
    else requestAnimationFrame(frame);
   }
   var iv=setInterval(function(){
    if(finished){clearInterval(iv);return;}
    if(o.cancelRef&&o.cancelRef.cancelled){wcState.cancelled=true;finish();return;}
    if(encError){finish();return;}
    if(video.ended||video.currentTime>=end){finish();return;}
    if(video.currentTime>lastMedia+0.05){lastMedia=video.currentTime;lastAdvance=Date.now();}
    if(!pausedByVisibility&&Date.now()-lastAdvance>12000){wcState.stalled=true;finish();return;}
    if(!pausedByVisibility&&Date.now()-wcState.t0>(len+30)*1000)finish();
   },400);
   scheduleWc();
  });
  try{video.pause();}catch(e){}
  if(wcState.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
  if(wcState.stalled)throw new Error('The video stopped playing part-way, so recording was stopped to keep voice and picture in sync. Try again, or use a smaller MP4 video.');
  if(encError)throw encError;
  /* Encode the voice slice with exact sample timestamps (first sample = 0). */
  if(audioBuf&&aenc){
   var from=Math.floor(start*sampleRate),to=Math.min(audioBuf.length,Math.ceil(end*sampleRate));
   var chans=[];for(var c=0;c<channels;c++)chans.push(audioBuf.getChannelData(c));
   var CH=1024;
   for(var pos=from;pos<to;pos+=CH){
    if(o.cancelRef&&o.cancelRef.cancelled)throw new Error('Cancelled. No clip was saved — press Make Reel Clip again when ready.');
    var n=Math.min(CH,to-pos),data=new Float32Array(n*channels);
    for(var c2=0;c2<channels;c2++)data.set(chans[c2].subarray(pos,pos+n),c2*n);
    var ad=new AudioData({format:'f32-planar',sampleRate:sampleRate,numberOfFrames:n,numberOfChannels:channels,
     timestamp:Math.round((pos-from)/sampleRate*1000000),data:data});
    aenc.encode(ad);ad.close();
    if(aenc.encodeQueueSize>20)await new Promise(function(r){setTimeout(r,10);});
    if(encError)throw encError;
   }
  }
  await venc.flush();venc.close();
  if(aenc){await aenc.flush();aenc.close();}
  if(encError)throw encError;
  muxer.finalize();
  var blob=new Blob([muxer.target.buffer],{type:'video/mp4'});
  if(!blob.size)throw new Error('Recording produced an empty file. Try a shorter clip or 1080 × 1920 quality.');
  return{blob:blob,ext:'mp4',width:W,height:H,hasAudio:!!audioBuf,audioMode:'webcodecs'};
 }finally{
  if(onVisibility)document.removeEventListener('visibilitychange',onVisibility);
  if(wakeLock&&wakeLock.release)try{wakeLock.release();}catch(e){}
  if(video.parentNode)video.parentNode.removeChild(video);
  URL.revokeObjectURL(url);
 }
}
async function recordVideoClip(o){
 try{
  var r=await recordVideoClipWebCodecs(o);
  if(r)return r;
 }catch(e){
  if((o.cancelRef&&o.cancelRef.cancelled)||/^Cancelled/.test((e&&e.message)||''))throw e;
  /* Exact-sync path failed on this browser/file: fall back to the
     MediaRecorder path instead of failing the tool. */
  if(o.onProgress)o.onProgress(0);
 }
 return recordVideoClipRecorder(o);
}
function fmtMB(n){return n>=1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB';}
function baseName(f){return ((f&&f.name)||'file').replace(/\.[^.]+$/,'');}
function noteM(t){var p=el('p',null,t);p.style.cssText='color:#64748b;font-size:14px;line-height:1.6';app.appendChild(p);return p;}
var MEDIATOOLS={
'heic-to-jpg':function(){
 var f=field('Choose HEIC / HEIF photos (one or many)',fileIn('.heic,.heif,image/heic,image/heif',true));
 var fmt=field('Convert to',sel([['image/jpeg','JPG (smaller, best for sharing)'],['image/png','PNG (lossless, bigger)']],'image/jpeg'));
 var q=field('JPG quality',sel([['0.92','High quality'],['0.8','Balanced'],['0.65','Small file']],'0.92'));
 var list=el('div');list.style.cssText='display:flex;flex-wrap:wrap;gap:14px;margin-top:16px';app.appendChild(list);
 var results=[];
 btn('Convert Photos',async function(b){
  var files=Array.prototype.slice.call(f.files||[]);
  if(!files.length)return out('Please choose one or more HEIC photos first.');
  b.disabled=true;list.innerHTML='';results=[];
  try{
   out('Loading converter…');
   await loadScriptM('https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',function(){return !!window.heic2any;});
   var ext=fmt.value==='image/png'?'png':'jpg';
   for(var i=0;i<files.length;i++){
    out('Converting photo '+(i+1)+' of '+files.length+': '+files[i].name+' …');
    try{
     var blob=await heic2any({blob:files[i],toType:fmt.value,quality:parseFloat(q.value)});
     if(Array.isArray(blob))blob=blob[0];
     var name=baseName(files[i])+'.'+ext;
     results.push({name:name,blob:blob});
     var box=el('div');box.style.cssText='flex:1 1 180px;max-width:260px;border:1px solid #e2e8f0;border-radius:12px;padding:10px;text-align:center';
     var img=el('img');img.alt=name;img.src=URL.createObjectURL(blob);img.style.cssText='width:100%;height:170px;object-fit:cover;border-radius:8px';
     var cap=el('div',null,name+' ('+fmtMB(blob.size)+')');cap.style.cssText='font-size:13px;margin:8px 0;word-break:break-all;color:#0b1f3a';
     var a=el('a',{href:img.src,download:name,class:'btn'},'Download');a.style.cssText='display:inline-block;text-decoration:none';
     box.appendChild(img);box.appendChild(cap);box.appendChild(a);list.appendChild(box);
    }catch(e){
     var bad=el('div',null,files[i].name+' — could not convert. Make sure it is a real HEIC/HEIF photo.');
     bad.style.cssText='flex:1 1 180px;max-width:260px;border:1px solid #fecaca;background:#fef2f2;border-radius:12px;padding:12px;font-size:13px;color:#991b1b';
     list.appendChild(bad);
    }
   }
   out(results.length?('Done. '+results.length+' of '+files.length+' photo(s) converted to '+ext.toUpperCase()+'. Use the Download button under each photo'+(results.length>1?', or Download All (ZIP).':'.')):'No photo could be converted. Please check the files are HEIC/HEIF photos.');
  }catch(e){out('Error: '+(e&&e.message||e));}
  b.disabled=false;
 });
 btn('Download All (ZIP)',async function(){
  if(!results.length)return out('Convert photos first, then download all.');
  if(results.length===1){dl(results[0].name,results[0].blob);return out('Downloading '+results[0].name+'.');}
  out('Making ZIP…');
  await loadScriptM('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',function(){return !!window.JSZip;});
  var zip=new JSZip();results.forEach(function(r){zip.file(r.name,r.blob);});
  dl('converted-photos.zip',await zip.generateAsync({type:'blob'}));
  out('Done. '+results.length+' photos in converted-photos.zip — downloading.');
 },true);
 noteM('Free and private: conversion runs in your browser, photos are never uploaded. First use loads a converter library (about 1.4 MB), then it is cached.');
},
'video-to-mp3':function(){
 var f=field('Choose video file (MP4, MOV, WebM)',fileIn('video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v'));
 var br=field('MP3 quality',sel([['128','128 kbps — small file'],['192','192 kbps — balanced'],['320','320 kbps — best quality']],'192'));
 var player=el('audio');player.controls=true;player.style.cssText='display:none;width:100%;margin-top:14px';app.appendChild(player);
 var lastBlob=null,lastName='audio.mp3';
 btn('Convert to MP3',async function(b){
  var file=f.files[0];if(!file)return out('Please choose a video file first.');
  if(file.size>200*1048576)return out('This video is '+fmtMB(file.size)+'. Browser memory works best under about 200 MB — please use a shorter or smaller video.');
  b.disabled=true;
  try{
   out('Loading MP3 encoder…');
   await loadScriptM('https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js',function(){return !!window.lamejs;});
   out('Reading audio from video…');
   var AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)throw new Error('Your browser cannot read video audio. Try Chrome or Edge.');
   var ctx=new AC();
   var buf;
   try{buf=await ctx.decodeAudioData(await file.arrayBuffer());}
   catch(e){throw new Error('Could not read audio from this file. It may have no audio track, or use a codec your browser cannot open. MP4, MOV and WebM work best.');}
   var channels=Math.min(2,buf.numberOfChannels),rate=buf.sampleRate;
   var left=buf.getChannelData(0),right=channels>1?buf.getChannelData(1):null;
   var enc=new lamejs.Mp3Encoder(channels,rate,parseInt(br.value,10));
   var parts=[],block=1152,total=buf.length;
   function to16(data,start,len){var a=new Int16Array(len);for(var i=0;i<len;i++){var v=Math.max(-1,Math.min(1,data[start+i]||0));a[i]=v<0?v*32768:v*32767;}return a;}
   for(var pos=0;pos<total;pos+=block){
    var len=Math.min(block,total-pos);
    var chunk=channels>1?enc.encodeBuffer(to16(left,pos,len),to16(right,pos,len)):enc.encodeBuffer(to16(left,pos,len));
    if(chunk.length)parts.push(new Uint8Array(chunk));
    if(pos%(block*400)===0){out('Converting to MP3… '+Math.round(pos/total*100)+'%');await new Promise(function(r){setTimeout(r,0);});}
   }
   var end=enc.flush();if(end.length)parts.push(new Uint8Array(end));
   lastBlob=new Blob(parts,{type:'audio/mpeg'});lastName=baseName(file)+'.mp3';
   player.src=URL.createObjectURL(lastBlob);player.style.display='block';
   dl(lastName,lastBlob);
   out('Done. MP3 ready: '+lastName+' ('+fmtMB(lastBlob.size)+', '+br.value+' kbps, '+Math.round(buf.duration)+' seconds). It is downloading; press play above to check it.');
   if(ctx.close)ctx.close();
  }catch(e){out('Error: '+(e&&e.message||e));}
  b.disabled=false;
 });
 btn('Download MP3 Again',function(){if(!lastBlob)return out('Convert a video first.');dl(lastName,lastBlob);out('Downloading '+lastName+'.');},true);
 noteM('Free and private: audio is extracted in your browser, the video is never uploaded. Long videos take time and memory on a phone.');
},
'mp4-compressor':function(){
 var f=field('Choose video file (MP4, MOV, WebM)',fileIn('video/*,.mp4,.mov,.webm,.m4v'));
 var preset=field('Compressed size',sel([['854|900000','Small — 480p, best for WhatsApp'],['1280|2500000','Balanced — 720p, good quality'],['1920|5000000','High — 1080p, keep detail']],'1280|2500000'));
 var player=el('video');player.controls=true;player.playsInline=true;player.style.cssText='display:none;width:100%;max-height:360px;margin-top:14px;border-radius:12px;background:#000';app.appendChild(player);
 var lastBlob=null,lastName='compressed.mp4';
 btn('Compress Video',async function(b){
  var file=f.files[0];if(!file)return out('Please choose a video file first.');
  if(file.size>250*1048576)return out('This video is '+fmtMB(file.size)+'. In-browser compression works best under about 100 MB and cannot handle over about 250 MB — please trim it or use a computer.');
  var parts=preset.value.split('|');
  b.disabled=true;
  try{
   out('Compressing… 0% — the video plays while it compresses, keep this tab open.');
   var r=await recordVideoClip({file:file,maxWidth:+parts[0],bitrate:+parts[1],fit:'crop',
    onProgress:function(p){out('Compressing… '+Math.round(p*100)+'% — keep this tab open.');}});
   lastBlob=r.blob;lastName=baseName(file)+'-compressed.'+r.ext;
   player.src=URL.createObjectURL(lastBlob);player.style.display='block';
   dl(lastName,lastBlob);
   var pct=file.size?Math.round((1-lastBlob.size/file.size)*100):0;
   out('Done. Original '+fmtMB(file.size)+' → compressed '+fmtMB(lastBlob.size)+' ('+r.width+' × '+r.height+' px)'
    +(pct>0?(' ('+pct+'% smaller)'):' (this video was already well compressed, so it did not get smaller — try the Small 480p option)')
    +'. Downloading '+lastName+'; preview above.'
    +(r.ext==='webm'?' Note: your browser saved WebM instead of MP4 — latest Chrome saves MP4.':''));
  }catch(e){out('Error: '+(e&&e.message||e));}
  b.disabled=false;
 });
 btn('Download Compressed Video Again',function(){if(!lastBlob)return out('Compress a video first.');dl(lastName,lastBlob);out('Downloading '+lastName+'.');},true);
 noteM('Free and private: compression runs in your browser, the video is never uploaded. It records in real time, so a 1 minute video takes about 1 minute — keep the tab open and on screen so voice and picture stay in sync. Long videos are faster on a computer.');
},
'gif-maker':function(){
 var mode=field('Make GIF from',sel([['images','Photos (2 or more images)'],['video','Video clip']],'images'));
 var imgF=field('Choose photos in order',fileIn('image/*',true));
 var vidF=field('Or choose a video',fileIn('video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm'));
 var delay=field('Photo delay (milliseconds per photo)',sel([['200','200 ms — fast'],['350','350 ms'],['500','500 ms — normal'],['800','800 ms — slow'],['1200','1200 ms — very slow']],'500'));
 var start=field('Video start (seconds)',inp('number',0));start.min=0;start.step='0.5';
 var dur=field('Video length (seconds, max 10)',inp('number',3));dur.min=1;dur.max=10;dur.step='0.5';
 var fps=field('Video frames per second',sel([['5','5 fps — smaller GIF'],['10','10 fps — smoother']],'10'));
 var width=field('GIF width',sel([['320','320 px — small'],['480','480 px — normal'],['640','640 px — large']],'480'));
 var preview=el('img');preview.alt='Your GIF preview';preview.style.cssText='display:none;max-width:100%;margin:16px auto;border-radius:12px;border:1px solid #e2e8f0';app.appendChild(preview);
 var lastBlob=null;
 function drawCover(cx,src,sw,sh,W,H){var s=Math.max(W/sw,H/sh),w=sw*s,h=sh*s;cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.drawImage(src,(W-w)/2,(H-h)/2,w,h);}
 btn('Make GIF',async function(b){
  b.disabled=true;lastBlob=null;preview.style.display='none';
  try{
   out('Loading GIF maker…');
   await loadScriptM('https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js',function(){return !!window.GIF;});
   var workerUrl='https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js';
   try{var wt=await (await fetch(workerUrl)).text();workerUrl=URL.createObjectURL(new Blob([wt],{type:'application/javascript'}));}catch(e){}
   var W=parseInt(width.value,10),frames=[];
   if(mode.value==='images'){
    var files=Array.prototype.slice.call(imgF.files||[]);
    if(files.length<2)throw new Error('Choose at least 2 photos, in the order they should play.');
    if(files.length>60)throw new Error('Please use 60 photos or fewer so the GIF stays a sensible size.');
    var imgs=[];
    for(var i=0;i<files.length;i++){out('Loading photo '+(i+1)+' of '+files.length+'…');imgs.push(await loadImg(files[i]));}
    var H=Math.max(60,Math.min(800,Math.round(W*imgs[0].naturalHeight/imgs[0].naturalWidth)));
    imgs.forEach(function(im){var cv=document.createElement('canvas');cv.width=W;cv.height=H;drawCover(cv.getContext('2d'),im,im.naturalWidth,im.naturalHeight,W,H);frames.push(cv);});
   }else{
    var vf=vidF.files[0];if(!vf)throw new Error('Choose a video file first.');
    var video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
    video.src=URL.createObjectURL(vf);
    await new Promise(function(res,rej){video.onloadedmetadata=res;video.onerror=function(){rej(new Error('Could not open this video. MP4, MOV and WebM work best.'));};});
    var from=Math.max(0,num(start,0)),len=Math.min(10,Math.max(0.5,num(dur,3))),rate=parseInt(fps.value,10);
    if(from>=video.duration)throw new Error('Start time is after the end of the video ('+video.duration.toFixed(1)+' seconds).');
    len=Math.min(len,video.duration-from);
    var H2=Math.max(60,Math.min(800,Math.round(W*video.videoHeight/video.videoWidth)));
    var count=Math.max(2,Math.round(len*rate));
    for(var k=0;k<count;k++){
     var t=from+(len*k/count);
     out('Taking video frame '+(k+1)+' of '+count+'…');
     await new Promise(function(res){var done=false;video.onseeked=function(){if(!done){done=true;res();}};video.currentTime=t;setTimeout(function(){if(!done){done=true;res();}},2500);});
     var cv2=document.createElement('canvas');cv2.width=W;cv2.height=H2;
     drawCover(cv2.getContext('2d'),video,video.videoWidth,video.videoHeight,W,H2);
     frames.push(cv2);
    }
    URL.revokeObjectURL(video.src);
   }
   out('Building GIF from '+frames.length+' frames…');
   var gif=new GIF({workers:2,quality:10,width:frames[0].width,height:frames[0].height,workerScript:workerUrl,repeat:0});
   var frameDelay=mode.value==='images'?parseInt(delay.value,10):Math.round(1000/parseInt(fps.value,10));
   frames.forEach(function(cv){gif.addFrame(cv,{copy:true,delay:frameDelay});});
   gif.on('progress',function(p){out('Building GIF… '+Math.round(p*100)+'%');});
   gif.on('finished',function(blob){
    lastBlob=blob;preview.src=URL.createObjectURL(blob);preview.style.display='block';
    dl('animated.gif',blob);
    out('Done. GIF ready ('+fmtMB(blob.size)+', '+frames[0].width+'×'+frames[0].height+' px, '+frames.length+' frames). It is downloading; preview above.');
    b.disabled=false;
   });
   gif.render();
   return;
  }catch(e){out('Error: '+(e&&e.message||e));}
  b.disabled=false;
 });
 btn('Download GIF Again',function(){if(!lastBlob)return out('Make a GIF first.');dl('animated.gif',lastBlob);out('Downloading animated.gif.');},true);
 noteM('Free and private: the GIF is made in your browser, photos and video are never uploaded. Smaller width and fewer frames make a much smaller GIF.');
},
'pdf-translator':function(){
 var f=field('Choose PDF file',fileIn('.pdf,application/pdf'));
 var paste=field('Or paste text here instead',area('','Paste text to translate…'));paste.rows=5;
 var langs=[['auto','Auto Detect'],['en','English'],['ur','Urdu'],['ar','Arabic'],['hi','Hindi'],['pa','Punjabi'],['ps','Pashto'],['fa','Persian'],['bn','Bengali'],['es','Spanish'],['fr','French'],['de','German'],['it','Italian'],['pt','Portuguese'],['tr','Turkish'],['ru','Russian'],['zh-CN','Chinese'],['ja','Japanese'],['ko','Korean']];
 var from=field('Translate from',sel(langs,'auto'));
 var to=field('Translate to',sel(langs.slice(1),'ur'));
 var pages=field('Pages (blank = all, example: 1-3)',inp('text','','1-3'));
 var result=field('Translated text',area('','Translation will appear here…'));result.rows=10;
 function setDir(){var rtl=['ur','ar','fa','ps'].indexOf(to.value)>=0;result.dir=rtl?'rtl':'ltr';result.style.textAlign=rtl?'right':'left';result.style.fontSize=rtl?'19px':'';result.style.lineHeight='1.9';}
 to.onchange=setDir;setDir();
 async function extractPdf(file){
  if(typeof pdfjsLib==='undefined')throw new Error('PDF library could not load. Check internet and refresh.');
  var doc=await pdfDoc(await readBuf(file));
  var wanted=pages.value.trim()?parsePages(pages.value,doc.numPages):null;
  if(pages.value.trim()&&!wanted.length)throw new Error('Enter valid pages. This PDF has '+doc.numPages+' page(s).');
  var list=wanted||Array.from({length:doc.numPages},function(_,i){return i;});
  var chunks=[];
  for(var n=0;n<list.length;n++){
   out('Reading PDF page '+(list[n]+1)+' of '+doc.numPages+'…');
   var page=await doc.getPage(list[n]+1);
   var tc=await page.getTextContent();
   var items=tc.items.filter(function(it){return typeof it.str==='string'&&it.str.trim();})
    .map(function(it){return{str:it.str,x:it.transform[4],y:it.transform[5]};})
    .sort(function(a,b){return (b.y-a.y)||(a.x-b.x);});
   var lines=[],cur=null;
   items.forEach(function(it){
    if(cur&&Math.abs(it.y-cur.y)<=3)cur.parts.push(it);
    else{cur={y:it.y,parts:[it]};lines.push(cur);}
   });
   var text=lines.map(function(l){return l.parts.sort(function(a,b){return a.x-b.x;}).map(function(p){return p.str;}).join(' ');}).join('\n');
   if(text.trim())chunks.push(text.trim());
  }
  return chunks.join('\n\n');
 }
 function splitChunks(text,max){
  var pieces=text.split(/\n{2,}/),outC=[],cur='';
  function push(s){if(s.trim())outC.push(s.trim());}
  pieces.forEach(function(p){
   var sentences=p.match(/[^.!?\n]+[.!?]*\s*/g)||[p];
   sentences.forEach(function(s){
    while(s.length>max){if(cur){push(cur);cur='';}push(s.slice(0,max));s=s.slice(max);}
    if((cur+' '+s).length>max){push(cur);cur=s;}else cur=cur?cur+' '+s:s;
   });
   if(cur){push(cur);cur='';}
  });
  return outC;
 }
 async function translateChunk(text){
  try{
   var url='https://translate.googleapis.com/translate_a/single?client=gtx&sl='+encodeURIComponent(from.value)+'&tl='+encodeURIComponent(to.value)+'&dt=t&q='+encodeURIComponent(text);
   var r=await fetch(url);if(!r.ok)throw new Error('translate service '+r.status);
   var data=await r.json();
   var t=(data[0]||[]).map(function(s){return s&&s[0]?s[0]:'';}).join('');
   if(t.trim())return t;
   throw new Error('empty translation');
  }catch(e){
   var subs=splitChunks(text,420),done=[];
   for(var i=0;i<subs.length;i++){
    var pair=(from.value==='auto'?'en':from.value)+'|'+to.value;
    var r2=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(subs[i])+'&langpair='+encodeURIComponent(pair));
    var d2=await r2.json();
    var t2=d2&&d2.responseData&&d2.responseData.translatedText;
    if(!t2||/MYMEMORY WARNING|INVALID/i.test(t2))throw new Error('Free translation limit reached for now. Please try again later, or translate fewer pages at a time.');
    done.push(t2);
   }
   return done.join(' ');
  }
 }
 btn('Translate',async function(b){
  b.disabled=true;result.value='';
  try{
   var text=paste.value.trim();
   if(!text){
    if(!f.files[0])throw new Error('Choose a PDF file, or paste text in the box.');
    text=await extractPdf(f.files[0]);
   }
   if(!text.trim())throw new Error('No selectable text found in this PDF. It is probably scanned photos — first extract text with our OCR — Image to Text tool, then paste it here.');
   if(from.value===to.value)throw new Error('Choose a different language to translate to.');
   var chunks=splitChunks(text,1100),done=[];
   for(var i=0;i<chunks.length;i++){
    out('Translating part '+(i+1)+' of '+chunks.length+'…');
    done.push(await translateChunk(chunks[i]));
    result.value=done.join('\n\n');
   }
   setDir();
   out('Done. Translated '+text.length.toLocaleString()+' characters. Copy it or download the text file below. Machine translation can make mistakes — check important documents carefully.');
  }catch(e){out('Error: '+(e&&e.message||e));}
  b.disabled=false;
 });
 copyBtn(function(){return result.value;});
 btn('Download Translation (TXT)',function(){
  if(!result.value.trim())return out('Translate first, then download.');
  dlText('translated-text.txt',result.value);
  out('Downloading translated-text.txt.');
 },true);
 noteM('Privacy: the PDF file stays in your browser; only the extracted text is sent to Google Translate for translation. Do not translate secret documents. Scanned photo PDFs have no text — use our OCR tool first.');
}
};

/* ---------- Video to Reel Clip Maker ---------- */
var REELTOOL={
'video-to-reel-clip-maker':function(){
 var f=field('Choose video file (MP4, MOV, WebM, MKV)',fileIn('video/*,.mp4,.mov,.webm,.mkv,.m4v'));
 var player=el('video');player.controls=true;player.playsInline=true;player.preload='metadata';
 player.style.cssText='display:none;width:100%;max-height:420px;margin-top:14px;border-radius:12px;background:#000';app.appendChild(player);
 var info=el('div');info.style.cssText='margin-top:14px;padding:14px 16px;border-radius:12px;background:#eff6ff;color:#0b1f3a;line-height:1.6;font-size:15px';
 info.textContent='Choose a video to see its size, length and best reel quality.';app.appendChild(info);
 var start=field('Clip start (seconds)',inp('number',0));start.min=0;start.step='0.1';
 var durOpt=field('Kitne minute ki reel banani hai? (Reel duration)',sel([
  ['15','15 seconds'],
  ['30','30 seconds'],
  ['60','1 minute (60 seconds)'],
  ['120','2 minutes (120 seconds)'],
  ['180','3 minutes (180 seconds)'],
  ['custom','Custom — set end time myself']
 ],'30'));
 var end=field('Clip end (seconds)',inp('number',30));end.min=0;end.step='0.1';
 var durBadge=el('div');durBadge.style.cssText='margin-top:12px;padding:14px 16px;border-radius:12px;background:#0b1f3a;color:#fff;line-height:1.5;font-size:17px;font-weight:700;text-align:center';
 durBadge.textContent='Reel duration: 30 seconds';app.appendChild(durBadge);
 btn('Set Start = Current Time',function(){start.value=player.currentTime.toFixed(1);updateInfo();},true);
 btn('Set End = Current Time',function(){end.value=player.currentTime.toFixed(1);updateInfo();},true);
 btn('Preview Selection',function(){
  var s=num(start,0),e=num(end,0);
  if(!meta.dur)return out('Choose a video first.');
  if(e<=s)return out('End time must be after start time.');
  previewing=true;
  player.currentTime=s;player.play();
  out('Playing your selection '+fmtT(s)+' to '+fmtT(e)+' ('+fmtDur(e-s)+')…');
 },true);
 var quality=field('Reel quality (9:16 vertical)',sel([
  ['720x1280|23|5','HD — 720 × 1280, small file'],
  ['1080x1920|21|10','Full HD — 1080 × 1920, best for Instagram / TikTok / Shorts'],
  ['2160x3840|19|25','4K — 2160 × 3840, only if your video is truly 4K']
 ],'1080x1920|21|10'));
 var fit=field('How to fill the vertical frame',sel([
  ['crop','Crop — fill full screen (sides are cut)'],
  ['blur','Blur background — full video visible, nothing cut'],
  ['black','Black bars — full video visible']
 ],'crop'));
 var pos=field('Character position (only for Crop)',sel([
  ['face','Auto Face — character screen ke samne / center (recommended)'],
  ['center','Center (fixed)'],['left','Left side'],['right','Right side'],['top','Top'],['bottom','Bottom']
 ],'face'));
 var cropPrev=el('canvas');cropPrev.width=360;cropPrev.height=640;
 cropPrev.style.cssText='display:none;width:180px;height:320px;margin:14px auto;border-radius:14px;background:#000;border:3px solid #f97316';
 app.appendChild(cropPrev);
 var cropCap=el('div');cropCap.style.cssText='display:none;text-align:center;color:#475569;font-size:14px;margin-top:-6px';
 cropCap.textContent='Reel preview (9:16) — character yahan samne nazar ana chahiye';app.appendChild(cropCap);
 function drawCropPreview(){
  if(!meta.w)return;
  cropPrev.style.display='block';cropCap.style.display='block';
  drawVideoFrame(cropPrev.getContext('2d'),player,360,640,fit.value,pos.value);
 }
 var result=el('video');result.controls=true;result.playsInline=true;
 result.style.cssText='display:none;width:100%;max-width:320px;max-height:560px;margin:16px auto;border-radius:12px;background:#000';app.appendChild(result);
 var meta={dur:0,w:0,h:0},lastBlob=null,lastName='reel-clip.mp4',previewing=false,cancelRef=null;
 function fmtT(s){s=Math.max(0,isFinite(s)?s:0);var m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1);}
 function fmtDur(s){
  s=Math.max(0,isFinite(s)?s:0);
  var m=Math.floor(s/60),r=Math.round(s-m*60);
  if(r===60){m++;r=0;}
  if(m&&r)return m+' min '+r+' sec ('+Math.round(s)+' seconds)';
  if(m)return m+' minute'+(m>1?'s':'')+' ('+Math.round(s)+' seconds)';
  return r+' seconds';
 }
 function applyDuration(){
  if(durOpt.value==='custom')return;
  var s=Math.max(0,num(start,0)),want=s+parseInt(durOpt.value,10);
  end.value=(meta.dur&&isFinite(meta.dur)?Math.min(want,meta.dur):want).toFixed(1);
 }
 function cropSize(){
  if(!meta.w)return{w:0,h:0};
  var target=9/16;
  if(meta.w/meta.h>target)return{w:Math.round(meta.h*target),h:meta.h};
  return{w:meta.w,h:Math.round(meta.w/target)};
 }
 function updateInfo(){
  if(!meta.w){info.textContent='Choose a video to see its size, length and best reel quality.';return;}
  var q=quality.value.split('|')[0].split('x'),tw=+q[0],th=+q[1];
  var cs=fit.value==='crop'?cropSize():{w:meta.w,h:meta.h};
  var s=num(start,0),e=num(end,0),len=e-s;
  durBadge.textContent=len>0?('Reel duration: '+fmtDur(len)+'  •  '+fmtT(s)+' → '+fmtT(e)):'Reel duration: end time start se aage rakhein';
  durBadge.style.background=len>0?'#0b1f3a':'#991b1b';
  var msg='Your video: '+meta.w+' × '+meta.h+' px, duration '+fmtDur(meta.dur)+' ('+fmtT(meta.dur)+')'+((f.files&&f.files[0])?(', '+fmtMB(f.files[0].size)):'')+'. ';
  if(len>0)msg+='Reel clip duration: '+fmtDur(len)+(len>180?' — note: Instagram Reels over 3 minutes may be rejected, choose 3 minutes or less.':'.')+' ';
  else msg+='End time must be after start time. ';
  if(cs.w>=tw){
   info.style.background='#ecfdf5';
   msg+='Good — your video has enough quality for a true '+tw+' × '+th+' reel.';
  }else{
   info.style.background='#fff7ed';
   msg+='⚠ Clear note: your video quality for a vertical clip is only about '+cs.w+' × '+cs.h+' px. Making '+tw+' × '+th+' will UPSCALE it — the file becomes bigger but the picture does NOT become true '+(tw>=2160?'4K':'HD')+' and will not look sharper.'+(tw>=2160?' For this video, 1080 × 1920 is the better choice.':'');
  }
  if(fit.value==='crop'&&pos.value==='face')msg+=' Auto Face on hai: character screen ke samne center mein rahega, crop usay follow karega.';
  info.textContent=msg;
 }
 f.onchange=function(){
  var file=f.files[0];if(!file)return;
  meta={dur:0,w:0,h:0};lastBlob=null;result.style.display='none';
  if(player.src)URL.revokeObjectURL(player.src);
  player.src=URL.createObjectURL(file);player.style.display='block';
  out('Loading video…');
 };
 player.onloadedmetadata=function(){
  meta={dur:isFinite(player.duration)?player.duration:0,w:player.videoWidth||0,h:player.videoHeight||0};
  start.value=0;applyDuration();
  updateInfo();drawCropPreview();
  out('Video loaded. Play it, set start and end, choose quality, then press Make Reel Clip.');
 };
 player.onerror=function(){out('Could not open this video in your browser. MP4, MOV and WebM work best.');};
 player.ontimeupdate=function(){
  if(!previewing)return;
  var e=num(end,0);
  if(e>num(start,0)&&player.currentTime>=e&&!player.paused){player.pause();previewing=false;}
 };
 player.onpause=function(){/* keep previewing flag until end reached */};
 quality.onchange=updateInfo;
 fit.onchange=function(){updateInfo();drawCropPreview();};
 pos.onchange=function(){drawVideoFrame._face=null;drawCropPreview();updateInfo();};
 player.onseeked=drawCropPreview;
 (function prevLoop(){
  if(meta.w&&!player.paused&&!player.ended)drawCropPreview();
  requestAnimationFrame(prevLoop);
 })();
 durOpt.onchange=function(){applyDuration();updateInfo();};
 start.oninput=function(){applyDuration();updateInfo();};
 end.oninput=function(){durOpt.value='custom';updateInfo();};
 start.onchange=updateInfo;end.onchange=updateInfo;
 btn('Make Reel Clip (MP4)',async function(b){
  var file=f.files[0];
  if(!file)return out('Please choose a video file first.');
  if(!meta.dur)return out('Wait for the video to load, then try again.');
  if(file.size>250*1048576)return out('This video is '+fmtMB(file.size)+'. In-browser editing works best under about 100 MB and cannot handle over about 250 MB — please use a shorter or smaller video, or a computer.');
  var s=Math.max(0,num(start,0)),e=num(end,0);
  if(e<=s)return out('End time must be after start time. Example: start 5, end 35 for a 30 second clip.');
  if(s>=meta.dur)return out('Start time is after the end of the video ('+fmtT(meta.dur)+').');
  e=Math.min(e,meta.dur);
  var len=e-s;
  if(len>600)return out('This clip is '+fmtT(len)+' long. Please trim it to 10 minutes or less so your browser can finish it.');
  var q=quality.value.split('|'),dims=q[0].split('x'),W=+dims[0]||1080,H=+dims[1]||1920,mb=+q[2]||10;
  var cs=fit.value==='crop'?cropSize():{w:meta.w,h:meta.h};
  var upscaled=cs.w<W;
  b.disabled=true;previewing=false;try{player.pause();}catch(e2){}
  cancelRef={cancelled:false};
  try{
   out('Making your '+fmtDur(len)+' reel clip… 0% — the clip plays while it records, keep this tab open and on screen so voice stays in sync.'+(W>=2160?' 4K is heavy on a phone; 1080 × 1920 is faster.':''));
   var r=await recordVideoClip({file:file,start:s,end:e,width:W,height:H,fit:fit.value,pos:pos.value,
    bitrate:mb*1000000,cancelRef:cancelRef,
    onProgress:function(p){out('Making your '+fmtDur(len)+' reel clip… '+Math.round(p*100)+'% done, about '+fmtDur(len*(1-p))+' left — keep this tab open.'+(W>=2160?' 4K is heavy on a phone.':''));}});
   lastBlob=r.blob;
   lastName=baseName(file)+'-reel-'+W+'x'+H+'.'+r.ext;
   if(result.src)URL.revokeObjectURL(result.src);
   result.src=URL.createObjectURL(lastBlob);result.style.display='block';
   /* Recorded files often report duration as Infinity in the player;
      force the browser to read the real duration so minutes show. */
   result.onloadedmetadata=function(){
    if(result.duration===Infinity){result.currentTime=1e101;result.ontimeupdate=function(){result.ontimeupdate=null;result.currentTime=0;};}
   };
   dl(lastName,lastBlob);
   out('Done. Reel clip ready: '+W+' × '+H+' px (9:16), duration '+fmtDur(len)+' ('+fmtT(len)+'), '+fmtMB(lastBlob.size)+'. Downloading '+lastName+'; preview above.'
    +(!r.hasAudio?' ⚠ Note: no voice/audio track could be captured in this browser, so this clip is silent. Use latest Chrome for voice.':'')
    +(r.ext==='webm'?' Note: your browser saved WebM instead of MP4 — latest Chrome saves MP4, and Instagram/TikTok accept WebM uploads from a computer.':'')
    +(upscaled?' Note: your source was about '+cs.w+' × '+cs.h+', so this file is upscaled — it is not true '+(W>=2160?'4K':'HD')+' quality.':''));
  }catch(err){
   var m=(err&&err.message)||err;
   out(/^Cancelled/.test(m)?m:('Error: '+m+' Try 1080 × 1920 or a shorter clip if it keeps failing.'));
  }
  cancelRef=null;
  b.disabled=false;
 });
 btn('Cancel Recording',function(){
  if(cancelRef){cancelRef.cancelled=true;out('Cancelling…');}
  else out('Nothing is recording right now.');
 },true);
 btn('Download Reel Clip Again',function(){
  if(!lastBlob)return out('Make a reel clip first.');
  dl(lastName,lastBlob);out('Downloading '+lastName+'.');
 },true);
 noteM('Free and private: trimming and converting run in your browser, the video is never uploaded. Choose reel duration above — 15 seconds, 30 seconds, 1 minute, 2 minutes or 3 minutes — and the exact clip duration shows in the dark box. The clip records in real time, so a 1 minute clip takes about 1 minute — keep the tab open and on screen so voice and picture stay in sync. 1080 × 1920 is best for Instagram, TikTok and YouTube Shorts; choose 4K only when your original video is truly 4K, otherwise it is just a bigger upscaled file.');
}
};

/* ---------- Thumbnail Maker ---------- */
var THUMBTOOL={
'thumbnail-maker':function(){
 var cv=el('canvas');cv.width=1280;cv.height=720;
 cv.style.cssText='display:block;width:100%;height:auto;margin:6px 0 4px;border-radius:14px;border:1px solid #d7e0ee;box-shadow:0 10px 28px rgba(11,31,58,.18);background:#0b1f3a';
 var cap=el('p',null,'Live preview — drag & drop a photo here, or choose one below.');cap.style.cssText='color:#64748b;font-size:14px;margin:0 0 8px';
 app.appendChild(cv);app.appendChild(cap);
 var size=field('Thumbnail size',sel([
  ['1280x720','YouTube best — 1280 × 720 (recommended)'],
  ['1920x1080','Full HD — 1920 × 1080'],
  ['3840x2160','4K — 3840 × 2160 (big file)']
 ],'1280x720'));
 var title=field('Main title (big text)',area('Your Big\nTitle Here','Type your thumbnail title'));
 title.rows=2;
 var subtitle=field('Subtitle (small line, optional)',inp('text','Watch till the end'));
 var badgeT=field('Badge text (top label, optional)',inp('text','NEW VIDEO'));
 var channel=field('Channel name (bottom, optional)',inp('text','','e.g. Shahid Digital Tools'));
 var photo=field('Your photo (optional)',fileIn('image/*'));
 var pos=field('Photo position',sel([
  ['right','Right side — text on left (best)'],
  ['left','Left side — text on right'],
  ['full','Full background photo'],
  ['none','No photo — colour background only']
 ],'right'));
 var zoom=field('Photo zoom',inp('range',100));zoom.min=100;zoom.max=250;zoom.step=1;
 var moveX=field('Photo move left / right',inp('range',0));moveX.min=-50;moveX.max=50;moveX.step=1;
 var moveY=field('Photo move up / down',inp('range',0));moveY.min=-50;moveY.max=50;moveY.step=1;
 var preset=field('Background style',sel([
  ['#0b1f3a|#7c3aed','Navy to Purple'],
  ['#7f1d1d|#111827','Red to Black'],
  ['#831843|#db2777','Pink'],
  ['#064e3b|#0d9488','Green to Teal'],
  ['#0c4a6e|#2563eb','Blue'],
  ['#111827|#374151','Dark Grey'],
  ['#7c2d12|#f97316','Orange']
 ],'#0b1f3a|#7c3aed'));
 var col1=field('Background colour 1',inp('color','#0b1f3a'));
 var col2=field('Background colour 2',inp('color','#7c3aed'));
 var titleCol=field('Title colour',inp('color','#ffffff'));
 var accent=field('Accent colour (badge, line, highlight)',inp('color','#f97316'));
 var outline=field('Text outline colour',inp('color','#000000'));
 [col1,col2,titleCol,accent,outline].forEach(function(c){c.style.height='46px';c.style.padding='4px';});
 var fontStyle=field('Font style',sel([
  ['"Arial Black",Arial,sans-serif','Bold Block (Arial Black)'],
  ['Impact,"Arial Black",sans-serif','Tall Bold (Impact)'],
  ['Verdana,Arial,sans-serif','Clean Bold (Verdana)'],
  ['Georgia,serif','Classic (Georgia)'],
  ['"Trebuchet MS",Arial,sans-serif','Friendly (Trebuchet)']
 ],'"Arial Black",Arial,sans-serif'));
 var fontSize=field('Title font size',inp('range',104));fontSize.min=44;fontSize.max=175;fontSize.step=1;
 var align=field('Text alignment',sel([['left','Left'],['center','Center']],'left'));
 var upper=field('CAPITAL LETTERS title',inp('checkbox'));upper.checked=true;upper.style.width='auto';
 var shadow=field('Text shadow',inp('checkbox'));shadow.checked=true;shadow.style.width='auto';
 var darken=field('Darken full-background photo (%)',inp('range',35));darken.min=0;darken.max=80;darken.step=1;
 var img=null;
 function rr(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();}
 function cover(x,px,py,pw,ph){
  var z=num(zoom,100)/100;
  var sc=Math.max(pw/img.naturalWidth,ph/img.naturalHeight)*z;
  var dw=img.naturalWidth*sc,dh=img.naturalHeight*sc;
  var dx=px+(pw-dw)/2+num(moveX,0)/100*pw;
  var dy=py+(ph-dh)/2+num(moveY,0)/100*ph;
  x.save();x.beginPath();x.rect(px,py,pw,ph);x.clip();
  x.drawImage(img,dx,dy,dw,dh);x.restore();
 }
 function wrap(x,text,maxW){
  var lines=[];
  String(text||'').split('\n').forEach(function(part){
   var words=part.trim().split(/\s+/).filter(Boolean);
   if(!words.length)return;
   var line=words[0];
   for(var i=1;i<words.length;i++){
    if(x.measureText(line+' '+words[i]).width<=maxW)line+=' '+words[i];
    else{lines.push(line);line=words[i];}
   }
   lines.push(line);
  });
  return lines;
 }
 function draw(x,W,H){
  var s=W/1280;
  var g=x.createLinearGradient(0,0,W,H);
  g.addColorStop(0,col1.value);g.addColorStop(1,col2.value);
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalAlpha=0.14;x.fillStyle='#ffffff';
  x.beginPath();x.arc(W*0.92,H*0.08,190*s,0,7);x.fill();
  x.beginPath();x.arc(W*0.05,H*0.98,150*s,0,7);x.fill();
  x.globalAlpha=1;
  var hasPhoto=img&&pos.value!=='none';
  if(hasPhoto&&pos.value==='full'){
   cover(x,0,0,W,H);
   x.fillStyle='rgba(0,0,0,'+(num(darken,35)/100)+')';x.fillRect(0,0,W,H);
  }else if(hasPhoto&&pos.value==='right'){
   cover(x,W*0.60,0,W*0.40,H);
   x.fillStyle=accent.value;x.fillRect(W*0.60-8*s,0,8*s,H);
  }else if(hasPhoto&&pos.value==='left'){
   cover(x,0,0,W*0.40,H);
   x.fillStyle=accent.value;x.fillRect(W*0.40,0,8*s,H);
  }
  var tx=58*s,tw=W-116*s;
  if(hasPhoto&&pos.value==='right')tw=W*0.60-116*s;
  if(hasPhoto&&pos.value==='left'){tx=W*0.40+58*s;tw=W-tx-58*s;}
  var center=align.value==='center';
  var ax=center?tx+tw/2:tx;
  x.textAlign=center?'center':'left';x.textBaseline='top';
  var y=52*s;
  var bt=(badgeT.value||'').trim();
  if(bt){
   if(upper.checked)bt=bt.toUpperCase();
   x.font='800 '+Math.round(34*s)+'px Arial,sans-serif';
   var bw=x.measureText(bt).width+44*s,bh=54*s;
   var bx=center?ax-bw/2:tx;
   x.fillStyle=accent.value;rr(x,bx,y,bw,bh,bh/2);x.fill();
   x.fillStyle='#ffffff';x.textAlign='center';
   x.fillText(bt,bx+bw/2,y+9*s);
   x.textAlign=center?'center':'left';
   y+=bh+26*s;
  }
  var t=(title.value||'').trim();
  if(upper.checked)t=t.toUpperCase();
  var fs=num(fontSize,104)*s,lines=[];
  if(t){
   for(var guard=0;guard<24;guard++){
    x.font='900 '+Math.round(fs)+'px '+fontStyle.value;
    lines=wrap(x,t,tw);
    if(lines.length<=4||fs<=40*s)break;
    fs-=6*s;
   }
   x.font='900 '+Math.round(fs)+'px '+fontStyle.value;
   x.lineJoin='round';
   if(shadow.checked){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=14*s;x.shadowOffsetY=6*s;}
   lines.forEach(function(line){
    x.strokeStyle=outline.value;x.lineWidth=Math.max(2,fs*0.14);
    x.strokeText(line,ax,y);
    x.fillStyle=titleCol.value;x.fillText(line,ax,y);
    y+=fs*1.04;
   });
   x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;
   y+=14*s;
   x.fillStyle=accent.value;
   var barW=130*s;
   x.fillRect(center?ax-barW/2:tx,y,barW,12*s);
   y+=30*s;
  }
  var st=(subtitle.value||'').trim();
  if(st){
   var sfs=44*s;
   x.font='700 '+Math.round(sfs)+'px Arial,sans-serif';
   if(shadow.checked){x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=10*s;x.shadowOffsetY=4*s;}
   x.fillStyle='#ffffff';
   wrap(x,st,tw).slice(0,2).forEach(function(line){x.fillText(line,ax,y);y+=sfs*1.18;});
   x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;
  }
  var ch=(channel.value||'').trim();
  if(ch){
   x.font='800 '+Math.round(32*s)+'px Arial,sans-serif';
   x.fillStyle=accent.value;
   x.beginPath();x.arc(tx+10*s,H-52*s,10*s,0,7);x.fill();
   x.fillStyle='rgba(255,255,255,.95)';x.textAlign='left';
   x.fillText(ch,tx+32*s,H-68*s);
  }
  x.textAlign='left';
 }
 function drawPreview(){draw(cv.getContext('2d'),1280,720);}
 var controls=[size,title,subtitle,badgeT,channel,pos,zoom,moveX,moveY,col1,col2,titleCol,accent,outline,fontStyle,fontSize,align,upper,shadow,darken];
 controls.forEach(function(c){c.addEventListener('input',drawPreview);c.addEventListener('change',drawPreview);});
 preset.addEventListener('change',function(){
  var p=preset.value.split('|');col1.value=p[0];col2.value=p[1];drawPreview();
 });
 function setPhoto(file){
  if(!file)return;
  loadImg(file).then(function(im){
   img=im;if(pos.value==='none')pos.value='right';
   drawPreview();
   out('Photo added: '+im.naturalWidth+' × '+im.naturalHeight+' px. Use Photo zoom and Move sliders to fit the face. Photo stays in your browser, it is not uploaded.');
  }).catch(function(e){out('Error: '+(e&&e.message||e)+' — choose a JPG or PNG photo.');});
 }
 photo.addEventListener('change',function(){setPhoto(photo.files&&photo.files[0]);});
 cv.addEventListener('dragover',function(e){e.preventDefault();});
 cv.addEventListener('drop',function(e){e.preventDefault();var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];setPhoto(f);});
 function sample(t,st,b,pre,acc){
  title.value=t;subtitle.value=st;badgeT.value=b;preset.value=pre;
  var p=pre.split('|');col1.value=p[0];col2.value=p[1];accent.value=acc;
  drawPreview();out('Sample design applied. Change the title, add your photo, then download.');
 }
 btn('Sample: Tech Tips',function(){sample('FREE TOOLS\nEVERY DAY','No sign-up, works in your browser','100% FREE','#0b1f3a|#7c3aed','#f97316');},true);
 btn('Sample: Story',function(){sample('EMOTIONAL\nSTORY','Watch till the end','NEW STORY','#831843|#db2777','#facc15');},true);
 btn('Sample: Earn Online',function(){sample('EARN ONLINE\nFROM HOME','Beginner friendly guide','STEP BY STEP','#064e3b|#0d9488','#facc15');},true);
 btn('Remove Photo',function(){img=null;photo.value='';drawPreview();out('Photo removed. Colour background only.');},true);
 function download(type){
  if(!(title.value||'').trim())return out('Add a main title first, then download.');
  var d=size.value.split('x'),W=+d[0],H=+d[1];
  var oc=el('canvas');oc.width=W;oc.height=H;
  draw(oc.getContext('2d'),W,H);
  oc.toBlob(function(b){
   if(!b)return out('Error: could not create the image. Try 1280 × 720.');
   var name='youtube-thumbnail-'+W+'x'+H+(type==='image/png'?'.png':'.jpg');
   dl(name,b);
   var msg='Done. Thumbnail ready: '+W+' × '+H+' px, '+fmtMB(b.size)+'. Downloading '+name+'.';
   if(b.size>2*1048576)msg+=' Note: YouTube thumbnail limit is 2 MB — this file is bigger, so download JPG or use 1280 × 720 for YouTube.';
   if(W>=3840)msg+=' 4K is best for print or sharing; YouTube itself uses 1280 × 720.';
   out(msg);
  },type,type==='image/jpeg'?0.92:undefined);
 }
 btn('Download PNG Thumbnail',function(){download('image/png');});
 btn('Download JPG (YouTube Ready)',function(){download('image/jpeg');});
 drawPreview();
 noteM('Free and private: your photo stays in your browser and is never uploaded. YouTube best size is 1280 × 720 (16:9) and the file must be under 2 MB, so JPG is safest for YouTube. 4K 3840 × 2160 is available for print or sharing, but YouTube will shrink it. Keep the title short — 3 to 5 big words get more clicks.');
}
};

var ALL={};[PDFTOOLS,IMGTOOLS,TEXTTOOLS,OFFICETOOLS,FINTOOLS,DEVTOOLS,SOCIALTOOLS,UTILTOOLS,TRACKINGTOOL,OFFICE2TOOLS,BGTOOL,MEDIATOOLS,REELTOOL,THUMBTOOL].forEach(function(g){Object.keys(g).forEach(function(k){ALL[k]=g[k];});});
if(ALL[slug]){ALL[slug]();finish();}
else{out('Tool loading…');finish();}
})();

/* SDT features loader */
(function(){if(window.__sdtFeatures||window.__sdtLoading)return;window.__sdtLoading=1;var s=document.createElement('script');s.src='features.js?v=20270102feat1';s.defer=true;document.head.appendChild(s);})();
