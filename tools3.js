// Shahid Digital Tools — batch 3 tools engine. All run in browser.
'use strict';
(function(){
var app=document.getElementById('toolApp');if(!app)return;
var slug=app.dataset.tool;
function el(tag,attrs,text){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}if(text!=null)e.textContent=text;return e;}
function field(label,input){var w=el('div');w.style.margin='12px 0';var l=el('label',null,label);l.style.cssText='display:block;font-weight:700;margin-bottom:6px;color:#0b1f3a';w.appendChild(l);w.appendChild(input);app.appendChild(w);return input;}
function inp(type,val,ph){var i=el('input',{type:type||'text'});if(val!=null)i.value=val;if(ph)i.placeholder=ph;return i;}
function area(val,ph){var t=el('textarea');if(val)t.value=val;if(ph)t.placeholder=ph;t.rows=5;return t;}
function sel(opts,val){var s=el('select');opts.forEach(function(o){s.appendChild(el('option',{value:o[0]},o[1]));});if(val!=null)s.value=val;return s;}
var outBox=el('div',{class:'result'});outBox.style.cssText='white-space:pre-wrap;margin-top:18px;line-height:1.6;word-break:break-word';
function out(t){outBox.textContent=t==null?'':t;}
function outHTML(h){outBox.innerHTML=h;}
function btn(text,fn,ghost){var b=el('button',{type:'button',class:'act'+(ghost?' ghost':'')},text);b.onclick=function(){try{var r=fn(b);if(r&&r.catch)r.catch(function(e){out('Error: '+((e&&e.message)||e));});}catch(e){out('Error: '+((e&&e.message)||e));}};app.appendChild(b);return b;}
function num(i,d){var v=parseFloat(i&&i.value);return isNaN(v)?(d||0):v;}
function fmt(n,d){return (+n).toLocaleString(undefined,{maximumFractionDigits:d==null?2:d});}
function dl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);}
function dlText(name,text,type){dl(name,new Blob([text],{type:type||'text/plain;charset=utf-8'}));}
function copyBtn(get){return btn('Copy Result',function(b){var t=typeof get==='function'?get():get;if(!t){out('Nothing to copy yet.');return;}
 var done=function(){var o=b.textContent;b.textContent='Copied!';setTimeout(function(){b.textContent=o;},1500);};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done).catch(function(){fallback();});
 else fallback();
 function fallback(){try{var ta=area(t);document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}catch(e){}done();}
},true);}
function fileIn(accept,multiple){var i=inp('file');i.accept=accept||'';if(multiple)i.multiple=true;return i;}
function readBuf(f){return f.arrayBuffer();}
function loadImg(file){return new Promise(function(res,rej){var url=URL.createObjectURL(file),im=new Image();im.onload=function(){res(im);};im.onerror=function(){rej(new Error('Could not open this image.'));};im.src=url;});}
function canvasDL(cv,name,type,q){cv.toBlob(function(b){if(b)dl(name,b);else out('Could not create the download file.');},type||'image/png',q);}
function preview(cv){var old=app.querySelector('canvas.preview');if(old)old.remove();cv.className='preview';cv.style.cssText='display:block;margin:18px auto;border:1px solid #d7e0ee;border-radius:12px;max-width:100%';if(outBox.parentNode===app)app.insertBefore(cv,outBox);else app.appendChild(cv);}
function esc(s){return (''+s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var H={app:app,el:el,field:field,inp:inp,area:area,sel:sel,btn:btn,out:out,outHTML:outHTML,num:num,fmt:fmt,dl:dl,dlText:dlText,copyBtn:copyBtn,fileIn:fileIn,readBuf:readBuf,loadImg:loadImg,canvasDL:canvasDL,preview:preview,esc:esc};
var fn=(window.TOOLS3||{})[slug];
if(!fn){outBox.textContent='This tool could not load. Please refresh the page.';app.appendChild(outBox);return;}
try{fn(H);}catch(e){outBox.textContent='This tool could not load. Please refresh the page.';}
app.appendChild(outBox);
})();

/* SDT features loader */
(function(){if(window.__sdtFeatures||window.__sdtLoading)return;window.__sdtLoading=1;var s=document.createElement('script');s.src='features.js?v=20270102feat1';s.defer=true;document.head.appendChild(s);})();
