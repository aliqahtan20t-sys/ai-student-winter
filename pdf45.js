
(function(){let st=document.createElement('style');st.textContent='#subjectList>*{transition:none!important;animation:none!important;transform:none!important;opacity:1!important}';document.head.appendChild(st);
let db;const req=indexedDB.open('aiStudentPDFs',1);
req.onupgradeneeded=e=>{e.target.result.createObjectStore('files',{keyPath:'id',autoIncrement:true})};
req.onsuccess=e=>{db=e.target.result;render()};
function tx(m){return db.transaction('files',m).objectStore('files')}
function subjectOf(btn){let c=btn,best=btn.parentElement;for(let i=0;i<8&&c;i++){c=c.parentElement;if(!c)break;let hs=c.querySelectorAll('h3,h2');if(hs.length===1)best=c;if(hs.length>1)break}return best}
function nameOf(card){let h=card.querySelector('h3,h2');return h?h.textContent.trim():'عام'}
function render(){if(!db)return;let all=[];tx('readonly').openCursor().onsuccess=e=>{let cur=e.target.result;if(cur){all.push(cur.value);cur.continue()}else{
 document.querySelectorAll('.myPdfList').forEach(x=>x.remove());
 document.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('إضافة عنوان PDF')){
   let card=subjectOf(b),name=nameOf(card),mine=all.filter(f=>f.subject===name);
   if(!mine.length)return;
   let div=document.createElement('div');div.className='myPdfList';div.style.cssText='margin:10px 0;display:grid;gap:8px';
   mine.forEach(f=>{let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;background:#12284d;padding:10px;border-radius:12px';
     let open=document.createElement('button');open.textContent='📄 '+f.name;open.style.cssText='flex:1;text-align:right;background:none;border:0;color:#fff;font-size:15px';
     open.onclick=()=>{let url=URL.createObjectURL(f.blob);window.open(url,'_blank')};
     let del=document.createElement('button');del.textContent='حذف';if(!localStorage.getItem('ghToken'))del.style.display='none';del.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:8px;padding:6px 10px';
     del.onclick=()=>{tx('readwrite').delete(f.id).onsuccess=render};
     row.append(open,del);div.append(row)});
   b.parentElement.insertBefore(div,b);
 }});
}};}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||!b.textContent.includes('إضافة عنوان PDF'))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 let card=subjectOf(b),subject=nameOf(card);
 let inp=document.createElement('input');inp.type='file';inp.accept='application/pdf,.pdf';
 inp.onchange=()=>{let f=inp.files[0];if(!f)return;
   tx('readwrite').add({name:f.name,subject:subject,blob:f}).onsuccess=()=>{render();alert('تم حفظ الملف: '+f.name)}};
 inp.click();
},true);
setInterval(()=>{if(!document.querySelector('.myPdfList'))render()},2000);

function fixCounts(){
 document.querySelectorAll('#subjectList h3').forEach(h=>{
  let card=h;for(let i=0;i<6&&card.parentElement&&card.parentElement.id!=='subjectList';i++)card=card.parentElement;
  let name=h.textContent.trim();
  let keys=(typeof KEYWORDS!=='undefined'&&KEYWORDS[name])||[];
  let code='sub'+[...name].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36);
  let shared=(typeof sharedFiles!=='undefined'?sharedFiles:[]).filter(f=>f.name.toLowerCase().startsWith(code+'-')||keys.some(k=>f.name.toLowerCase().includes(k))).length;
  let n=card.querySelectorAll('.myPdfList > div').length+shared;
  card.querySelectorAll('*').forEach(el=>{
   if(el.children.length&&el.textContent.includes('·')&&el.textContent.includes('PDF files')){el.textContent=n?n+' PDF files':'No PDF files yet';return}
   if(el.children.length)return;
   let t=el.textContent.trim();
   if(/^\d+$/.test(t))el.textContent=n;
   if(t.includes('PDF files'))el.textContent=n?n+' PDF files':'No PDF files yet';
  });
 });
}
setInterval(fixCounts,1000);

let taps=0,shown=false;
setInterval(()=>{
 document.querySelectorAll('button').forEach(b=>{
  if((b.textContent.includes('تعديل')||b.textContent.includes('إضافة عنوان PDF')||b.textContent.trim()==='حذف')&&!shown)b.style.display='none';
 });
},500);
document.addEventListener('click',e=>{
 if(e.target.textContent&&e.target.textContent.includes('AI STUDENT')){
  taps++;if(taps>=5){shown=true;taps=0;
   document.querySelectorAll('button').forEach(b=>{b.style.display=''});
   alert('ظهرت أزرار التعديل والإضافة');
  }
 }
});

const SUBS=['رياضيات','الرسم الهندسي','مبادئ الهندسة الكهربائية','أساسيات الحاسوب','مقدمة الذكاء الاصطناعي'];
setInterval(()=>{if(!db)return;let all=[];tx('readonly').openCursor().onsuccess=e=>{let cur=e.target.result;if(cur){all.push(cur.value);cur.continue()}else{
 document.querySelectorAll('h3,h2').forEach(h=>{let name=h.textContent.trim();if(!SUBS.includes(name))return;
  let n=all.filter(f=>f.subject===name&&f.kind!=='video').length+((typeof sharedFiles!=='undefined'&&typeof KEYWORDS!=='undefined')?sharedFiles.filter(f=>(KEYWORDS[name]||[]).some(k=>f.name.toLowerCase().includes(k))).length:0);let c=h;
  for(let i=0;i<6&&c;i++){c=c.parentElement;if(!c)break;if(c.querySelectorAll('h3,h2').length>1)break;
   c.querySelectorAll('*').forEach(el=>{if(el.children.length)return;let t=el.textContent.trim();
    if(/^\d+$/.test(t))el.textContent=n;
    if(t==='No PDF files yet'&&n)el.textContent=n+' PDF files';});
  }});
}};},1500);

setInterval(()=>{
 document.querySelectorAll('button').forEach(b=>{
  if(!b.textContent.includes('إضافة عنوان PDF'))return;
  let card=subjectOf(b);
  if(card.querySelector('.addVideoBtn'))return;
  let vb=document.createElement('button');
  vb.className='addVideoBtn';vb.textContent='🎬 إضافة فيديو محاضرة';
  vb.style.cssText=b.style.cssText+';margin-inline-start:8px';
  if(!shown)vb.style.display='none';
  vb.onclick=()=>{
   let subject=nameOf(card);
   let inp=document.createElement('input');inp.type='file';inp.accept='video/*';
   inp.onchange=()=>{let f=inp.files[0];if(!f)return;
    tx('readwrite').add({name:f.name,subject:subject,blob:f,kind:'video'}).onsuccess=()=>{renderVideos();alert('تم حفظ الفيديو: '+f.name)}};
   inp.click();
  };
  b.parentElement.appendChild(vb);
 });
 renderVideos();
},1200);
function renderVideos(){
 if(!db)return;let all=[];
 tx('readonly').openCursor().onsuccess=e=>{let cur=e.target.result;
  if(cur){all.push(cur.value);cur.continue()}else{
   document.querySelectorAll('button').forEach(b=>{
    if(!b.textContent.includes('إضافة عنوان PDF'))return;
    let card=subjectOf(b),name=nameOf(card);
    let mine=all.filter(f=>f.subject===name&&f.kind==='video');
    let old=card.querySelector('.myVideoList');
    if(old&&old.dataset.n==mine.length)return;
    if(old)old.remove();
    if(!mine.length)return;
    let div=document.createElement('div');div.className='myVideoList';div.dataset.n=mine.length;
    div.style.cssText='margin:10px 0;display:grid;gap:8px';
    mine.forEach(f=>{
     let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;background:#2a1a4d;padding:10px;border-radius:12px';
     let open=document.createElement('button');open.textContent='🎬 '+f.name;
     open.style.cssText='flex:1;text-align:right;background:none;border:0;color:#fff;font-size:15px';
     open.onclick=()=>{let url=URL.createObjectURL(f.blob);window.open(url,'_blank')};
     let del=document.createElement('button');del.textContent='حذف';
     if(!localStorage.getItem('ghToken'))del.style.display='none';del.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:8px;padding:6px 10px';
     if(!shown)del.style.display='none';
     del.onclick=()=>{tx('readwrite').delete(f.id).onsuccess=()=>{div.remove();renderVideos()}};
     row.append(open,del);div.append(row);
    });
    b.parentElement.insertBefore(div,b);
   });
  }};
}

function openPanel(title,kind){
 let old=document.getElementById('myPanel');if(old)old.remove();
 let p=document.createElement('div');p.id='myPanel';
 p.style.cssText='position:fixed;inset:0;background:#0a1730;z-index:9999;overflow:auto;padding:20px;color:#fff;direction:rtl';
 let h=document.createElement('h2');h.textContent=title;h.style.cssText='color:#f5c542;margin:10px 0 16px';
 let close=document.createElement('button');close.textContent='✕ إغلاق';
 close.style.cssText='background:#f5c542;border:0;border-radius:12px;padding:10px 18px;font-weight:bold';
 close.onclick=()=>p.remove();
 let list=document.createElement('div');list.style.cssText='display:grid;gap:10px;margin-top:16px';
 p.append(close,h,list);document.body.appendChild(p);
 function load(){
  list.innerHTML='';let all=[];
  tx('readonly').openCursor().onsuccess=e=>{let cur=e.target.result;
   if(cur){all.push(cur.value);cur.continue()}else{
    let mine=all.filter(f=>f.kind===kind);
    if(!mine.length)list.innerHTML='<p>ماكو شي بعد</p>';
    mine.forEach(f=>{
     let row=document.createElement('div');
     row.style.cssText='display:flex;gap:8px;align-items:center;background:#12284d;padding:12px;border-radius:14px';
     let open=document.createElement('button');
     open.textContent=(kind==='video'?'🎬 ':'📝 ')+f.name+'  ·  '+f.subject;
     open.style.cssText='flex:1;text-align:right;background:none;border:0;color:#fff;font-size:15px';
     open.onclick=()=>window.open(URL.createObjectURL(f.blob),'_blank');
     row.appendChild(open);
     if(shown){let del=document.createElement('button');del.textContent='حذف';
      if(!localStorage.getItem('ghToken'))del.style.display='none';del.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:8px;padding:6px 10px';
      del.onclick=()=>{tx('readwrite').delete(f.id).onsuccess=load};row.appendChild(del);}
     list.appendChild(row);
    });
    if(shown){
     let add=document.createElement('button');
     add.textContent=kind==='video'?'🎬 إضافة فيديو محاضرة':'+ إضافة اختبار';
     add.style.cssText='background:#f5c542;border:0;border-radius:14px;padding:14px;font-weight:bold;font-size:16px';
     add.onclick=()=>{
      let n=prompt('اختار رقم المادة:\n1 رياضيات\n2 الرسم الهندسي\n3 مبادئ الهندسة الكهربائية\n4 أساسيات الحاسوب\n5 مقدمة الذكاء الاصطناعي');
      let subs=['رياضيات','الرسم الهندسي','مبادئ الهندسة الكهربائية','أساسيات الحاسوب','مقدمة الذكاء الاصطناعي'];
      let subject=subs[parseInt(n)-1];if(!subject)return;
      let inp=document.createElement('input');inp.type='file';
      inp.accept=kind==='video'?'video/*':'application/pdf,.pdf,video/*,image/*';
      inp.onchange=()=>{let f=inp.files[0];if(!f)return;
       tx('readwrite').add({name:f.name,subject:subject,blob:f,kind:kind}).onsuccess=load};
      inp.click();
     };
     list.appendChild(add);
    }
   }};
 }
 load();
}
setInterval(()=>{
 if(document.getElementById('navLectures'))return;
 let nav=null;
 document.querySelectorAll('*').forEach(el=>{
  if(el.children.length>=3&&el.textContent.includes('الرئيسية')&&el.textContent.includes('المواد الدراسية')&&el.textContent.includes('حسابي')){
   if(!nav||el.children.length<nav.children.length)nav=el;
  }
 });
 if(!nav)return;
 function makeBtn(id,icon,label,fn){
  let b=document.createElement('button');b.id=id;
  b.innerHTML='<div style="font-size:20px">'+icon+'</div><div>'+label+'</div>';
  b.style.cssText='background:none;border:0;color:#cfd8ea;font-size:13px;flex:1;padding:6px 0';
  b.onclick=fn;return b;
 }
 nav.appendChild(makeBtn('navLectures','🎬','المحاضرات',()=>openPanel('🎬 المحاضرات','video')));
 nav.appendChild(makeBtn('navExams','📝','الاختبارات',()=>openPanel('📝 الاختبارات','exam')));
},1000);

setInterval(()=>{
 let lec=document.getElementById('navLectures'),ex=document.getElementById('navExams');
 if(lec&&ex&&lec.parentElement){
  let nav=lec.parentElement;
  let kids=[...nav.children];
  let home=kids.find(k=>k.textContent.includes('الرئيسية'));
  let subs=kids.find(k=>k.textContent.includes('المواد الدراسية'));
  let acc=kids.find(k=>k.textContent.includes('حسابي'));
  if(home&&subs&&acc&&nav.dataset.ordered!=='1'){
   [home,subs,lec,ex,acc].forEach(k=>nav.appendChild(k));
   nav.dataset.ordered='1';
  }
 }
},800);
function applyTheme(t){
 localStorage.setItem('myTheme',t);
 let f={winter:'none',purple:'hue-rotate(45deg)',green:'hue-rotate(95deg)',red:'hue-rotate(-45deg) saturate(1.2)',gold:'sepia(.45) saturate(1.3)'}[t]||'none';
 document.body.style.filter=f;
}
applyTheme(localStorage.getItem('myTheme')||'winter');
function applyBg(){
 let bg=localStorage.getItem('myBg');let old=document.getElementById('myBgDiv');if(old)old.remove();
 if(!bg)return;
 let d=document.createElement('div');d.id='myBgDiv';
 d.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.35;background-size:cover;background-position:center;background-image:url('+bg+')';
 document.body.appendChild(d);
}
applyBg();
setInterval(()=>{
 if(document.getElementById('accountExtras'))return;
 let heads=[...document.querySelectorAll('h2,h3')].filter(h=>h.textContent.trim()==='حسابي');
 if(!heads.length)return;
 let card=heads[heads.length-1].parentElement;
 let box=document.createElement('div');box.id='accountExtras';
 box.style.cssText='margin-top:18px;display:grid;gap:12px;direction:rtl;text-align:right';
 let accounts=JSON.parse(localStorage.getItem('myAccounts')||'[]');
 let list=document.createElement('div');
 list.innerHTML='<b style="color:#f5c542">حساباتي</b>'+(accounts.length?accounts.map(a=>'<div style="background:#12284d;padding:10px;border-radius:12px;margin-top:8px">👤 '+a+'</div>').join(''):'<div style="margin-top:8px">ماكو حساب مضاف بعد</div>');
 let add=document.createElement('button');add.textContent='+ إضافة حساب';
 add.style.cssText='background:#f5c542;border:0;border-radius:14px;padding:13px;font-weight:bold;font-size:16px';
 add.onclick=()=>{let n=prompt('اكتب اسم الحساب');if(!n)return;accounts.push(n);localStorage.setItem('myAccounts',JSON.stringify(accounts));box.remove();};
 let th=document.createElement('div');th.innerHTML='<b style="color:#f5c542">تغيير الثيم</b>';
 let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';
 [['winter','❄️ شتوي'],['purple','💜 بنفسجي'],['green','💚 أخضر'],['red','❤️ أحمر'],['gold','💛 ذهبي']].forEach(([k,label])=>{
  let b=document.createElement('button');b.textContent=label;
  b.style.cssText='background:#12284d;color:#fff;border:1px solid #f5c542;border-radius:12px;padding:10px 14px';
  b.onclick=()=>applyTheme(k);row.appendChild(b);
 });
 th.appendChild(row);
 let bgBtn=document.createElement('button');bgBtn.textContent='🖼️ تغيير الخلفية من جهازي';
 bgBtn.style.cssText='background:#12284d;color:#fff;border:1px solid #f5c542;border-radius:14px;padding:13px;font-size:16px';
 bgBtn.onclick=()=>{
  let inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=()=>{let f=inp.files[0];if(!f)return;let r=new FileReader();
   r.onload=()=>{try{localStorage.setItem('myBg',r.result)}catch(e){alert('الصورة كبيرة، اختار صورة أصغر')}applyBg()};
   r.readAsDataURL(f)};
  inp.click();
 };
 let bgDel=document.createElement('button');bgDel.textContent='حذف الخلفية';
 bgDel.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:14px;padding:11px';
 bgDel.onclick=()=>{localStorage.removeItem('myBg');applyBg()};
 box.append(list,add,th,bgBtn,bgDel);
 card.appendChild(box);
},1000);

let sharedFiles=[];
fetch('files.json?t='+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()})
 .then(data=>{if(Array.isArray(data))sharedFiles=data})
 .catch(()=>{fetch('https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/')
  .then(r=>r.json()).then(data=>{
   if(Array.isArray(data))sharedFiles=data.filter(f=>/\.(pdf|mp4|mov|webm)$/i.test(f.name));
  }).catch(()=>{})});
const KEYWORDS={'رياضيات':['رياضيات','math'],'الرسم الهندسي':['رسم','drawing'],'مبادئ الهندسة الكهربائية':['كهربا','electric'],'أساسيات الحاسوب':['حاسوب','computer'],'مقدمة الذكاء الاصطناعي':['ذكاء','مقدمة','ai']};
setInterval(()=>{
 if(!sharedFiles.length)return;
 document.querySelectorAll('button').forEach(b=>{
  if(!b.textContent.includes('إضافة عنوان PDF'))return;
  let card=subjectOf(b),name=nameOf(card);
  if(card.querySelector('.sharedList'))return;
  let keys=KEYWORDS[name]||[];
  let code='sub'+[...name].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36);let mine=sharedFiles.filter(f=>f.name.toLowerCase().startsWith(code+'-')||keys.some(k=>f.name.toLowerCase().includes(k)));
  if(!mine.length)return;
  let div=document.createElement('div');div.className='sharedList';
  div.style.cssText='margin:10px 0;display:grid;gap:8px';
  mine.forEach(f=>{
   let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:stretch';
   let url=/\.pdf$/i.test(f.name)?(f.download_url.includes('/releases/')?f.download_url:'https://aliqahtan20t-sys.github.io/ai-student-winter/'+encodeURIComponent(f.name)):f.download_url;
   let a=document.createElement('a');a.href=/\.pdf$/i.test(f.name)&&!/iPhone|iPad|iPod/i.test(navigator.userAgent)?'https://mozilla.github.io/pdf.js/web/viewer.html?file='+encodeURIComponent(url):url;a.target='_blank';
   a.textContent=(/\.pdf$/i.test(f.name)?'📄 ':'🎬 ')+decodeURIComponent(f.name);
   a.addEventListener('touchstart',()=>{fetch(url).catch(()=>{})},{once:true,passive:true});a.style.cssText='flex:1;background:#123d2a;color:#fff;padding:12px;border-radius:12px;text-decoration:none;font-size:15px;text-align:right;word-break:break-all';
   let dl=document.createElement('a');dl.href=url;dl.textContent='⬇️ تنزيل';
   dl.style.cssText='background:#1d4e79;color:#fff;padding:12px;border-radius:12px;text-decoration:none;font-size:15px;display:flex;align-items:center;white-space:nowrap';
   dl.download=f.name;
   let del=document.createElement('button');del.textContent='🗑️';
   if(!localStorage.getItem('ghToken'))del.style.display='none';del.style.cssText='background:#5b1d2a;color:#fff;border:0;padding:12px;border-radius:12px;font-size:17px';if(!localStorage.getItem('ghToken'))del.style.display='none';
   del.onclick=async()=>{
    if(!confirm('تحذف هذا الملف من الموقع عند الكل؟\n'+f.name))return;
    let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
    if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
    del.textContent='⏳';
    try{
     let api='https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/'+encodeURIComponent(f.name);
     let g=await fetch(api,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
     let sha=null;
     if(g.ok)sha=(await g.json()).sha;
     let r=sha?await fetch(api,{method:'DELETE',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:'حذف '+f.name,sha})}):{ok:true,status:404};
     if(!r.ok&&r.status!==404)throw new Error('رمز '+r.status);
     try{
      let r2=await fetch('https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
      let data=await r2.json();
      if(r2.ok)await ghPutJson('files.json',data.filter(x=>/\.(pdf|mp4|mov|webm)$/i.test(x.name)).map(x=>({name:x.name,download_url:x.download_url})));
     }catch(_){}
     alert('انحذف ✅ بعد دقيقة حدّث الصفحة');location.reload();
    }catch(e){del.textContent='🗑️';alert('ما انحذف: '+e.message)}
   };
   row.appendChild(a);row.appendChild(dl);row.appendChild(del);div.appendChild(row);
  });
  b.parentElement.insertBefore(div,b);
 });
},1500);

fetch('https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/releases')
 .then(r=>r.json()).then(data=>{
  if(Array.isArray(data))data.forEach(rel=>{
   (rel.assets||[]).forEach(a=>{
    if(/\.(pdf|mp4|mov|webm)$/i.test(a.name))
     sharedFiles.push({name:a.name,download_url:a.browser_download_url});
   });
  });
 }).catch(()=>{});


setInterval(()=>{
 document.querySelectorAll('*').forEach(el=>{
  if(el.children.length)return;
  if(el.textContent.trim()==='No PDF files yet'){
   let card=el;for(let i=0;i<6&&card;i++){card=card.parentElement;if(!card)break;
    let num=[...card.querySelectorAll('*')].find(x=>!x.children.length&&/^[1-9]\d*$/.test(x.textContent.trim()));
    if(num){el.textContent=num.textContent.trim()+' PDF files';break}
    if(card.querySelectorAll('h3,h2').length>1)break;
   }
  }
 });
},1000);

const PREFIX={'رياضيات':'math','الرسم الهندسي':'drawing','مبادئ الهندسة الكهربائية':'electric','أساسيات الحاسوب':'computer','مقدمة الذكاء الاصطناعي':'ai'};
setInterval(()=>{
 document.querySelectorAll('button').forEach(b=>{
  if(!b.textContent.includes('إضافة عنوان PDF'))return;
  let card=subjectOf(b);
  if(card.querySelector('.sharedUploadBtn'))return;
  let ub=document.createElement('button');
  ub.className='sharedUploadBtn';ub.textContent='⬆️ رفع ملف للكل v36';
  ub.style.cssText='background:#123d2a;color:#fff;border:1px solid #2ecc71;border-radius:14px;padding:12px 16px;font-size:15px;margin:6px';
  if(!shown)ub.style.display='none';
  ub.onclick=async()=>{
   let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
   if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
   let inp=document.createElement('input');inp.type='file';inp.accept='application/pdf,.pdf,video/*';
   inp.onchange=async()=>{
    let f=inp.files[0];if(!f)return;
    let subject=nameOf(card),prefix=PREFIX[subject]||('sub'+[...subject].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36));
    let clean=f.name.replace(/[^\w.\-]+/g,'-');
    if(!clean.toLowerCase().startsWith(prefix))clean=prefix+'-'+clean;
    ub.textContent='⏳ جاري الرفع... لا تسد الصفحة';
    try{
     if(f.size>90*1024*1024)throw new Error('الملف أكبر من 90 ميغا');
     let b64=await new Promise((res2,rej)=>{let r=new FileReader();r.onload=()=>res2(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
     let api='https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/'+encodeURIComponent(clean);
     let sha=null;let g=await fetch(api,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
     if(g.ok)sha=(await g.json()).sha;
     let payload=JSON.stringify({message:'رفع '+clean,content:b64,...(sha?{sha}:{})});b64=null;
     let res=await new Promise((resolve,reject)=>{
      let x=new XMLHttpRequest();x.open('PUT',api);
      x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('Accept','application/vnd.github+json');x.setRequestHeader('Content-Type','application/json');
      x.upload.onprogress=e=>{if(e.lengthComputable)ub.textContent='⏳ جاري الرفع '+Math.round(e.loaded/e.total*100)+'% لا تسد الصفحة'};
      x.onload=()=>resolve({ok:x.status>=200&&x.status<300,status:x.status,json:async()=>{try{return JSON.parse(x.responseText)}catch(_){return{}}}});
      x.onerror=()=>reject(new Error('انقطع الرفع، تأكد من النت'));
      x.send(payload);});
     if(!res.ok){let m='';try{m=(await res.json()).message}catch(_){} alert('ما انرفع. رمز '+res.status+': '+m);if(res.status===401||res.status===403)localStorage.removeItem('ghToken')}
     else{
      try{
       let r2=await fetch('https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
       let data=await r2.json();
       if(r2.ok)await ghPutJson('files.json',data.filter(x=>/\.(pdf|mp4|mov|webm)$/i.test(x.name)).map(x=>({name:x.name,download_url:x.download_url})));
      }catch(_){}
      alert('انرفع ✅ بعد دقيقة حدّث الصفحة');location.reload()}
    }catch(e){alert('صارت مشكلة بالرفع: '+e.message)}
    ub.textContent='⬆️ رفع ملف للكل v36';
   };
   inp.click();
  };
  b.parentElement.appendChild(ub);
 });
},1200);

// --- نشر المواد الإضافية v9 ---
const DEFAULT_SUBJECTS=['رياضيات','الرسم الهندسي','مبادئ الهندسة الكهربائية','أساسيات الحاسوب','مقدمة الذكاء الاصطناعي'];
async function ghPutJson(path,obj){
 let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');if(!token)return false;
 let api='https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/'+path;
 let sha=null;let g=await fetch(api,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
 if(g.ok)sha=(await g.json()).sha;
 let content=btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
 let r=await fetch(api,{method:'PUT',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:'تحديث المواد',content,...(sha?{sha}:{})})});
 return r.ok;
}
function normAr(t){return t.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim()}
function collectExtras(){
 let out=[];
 document.querySelectorAll('#subjectList h3').forEach(h=>{
  let ar=h.textContent.trim();if(DEFAULT_SUBJECTS.map(normAr).includes(normAr(ar)))return;
  let en='';let n=h.nextElementSibling;if(n)en=n.textContent.trim();
  out.push({ar,en});
 });
 return out;
}
function visualOrder(){return [...document.querySelectorAll('#subjectList>*')].sort((a,b)=>(+a.style.order||0)-(+b.style.order||0)).map(c=>{let h=c.querySelector('h3');return h?h.textContent.trim():''}).filter(Boolean)} function collectAll(){let out=[];document.querySelectorAll('#subjectList h3').forEach(h=>{let ar=h.textContent.trim();let en=h.nextElementSibling?h.nextElementSibling.textContent.trim():'';if(ar&&!out.some(x=>normAr(x.ar)===normAr(ar)))out.push({ar,en})});return out}
async function publishExtras(show){
 let extras=collectExtras();
 let ok=await ghPutJson('extras.json',extras);await ghPutJson('subjects.json',collectAll());await ghPutJson('order.json',visualOrder());
 if(show)alert(ok?'اننشرت المواد ✅ ('+(5+extras.length)+' مواد) خلي صديقك يحدّث بعد دقيقة':'ما اننشرت، تأكد من التوكن');
 return ok;
}
(async()=>{
 try{
  let r=await fetch('extras.json?t='+Date.now());
  if(r.ok){
   let extras=await r.json();
   let tries=0;
   let iv=setInterval(()=>{
    let list=document.getElementById('subjectList');
    if(!list||!list.querySelector('h3'))return;
    let existing=[...list.querySelectorAll('h3')].map(h=>normAr(h.textContent));
    extras.forEach(x=>{
     if(existing.includes(normAr(x.ar)))return;
     let clone=list.children[0].cloneNode(true);
     clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
     clone.querySelectorAll('.sharedList,.myPdfList,.sharedUploadBtn').forEach(e=>e.remove());
     let h=clone.querySelector('h3');if(h)h.textContent=x.ar;
     if(h&&h.nextElementSibling)h.nextElementSibling.textContent=x.en||'';
     list.appendChild(clone);
    });
    let count=document.getElementById('subjectCount');
    if(count)count.textContent=list.querySelectorAll('h3').length+' مواد';
    if(++tries>20)clearInterval(iv);
   },500);
  }
 }catch(e){}
})();
setInterval(()=>{
 let panel=document.getElementById('accountPanel');
 if(!panel||document.getElementById('publishSubjects'))return;
 let b=document.createElement('button');b.id='publishSubjects';b.textContent='🚀 نشر المواد للكل';
 b.style.cssText='background:#f5c542;border:0;border-radius:14px;padding:13px;font-weight:bold;font-size:16px;margin-top:14px;width:100%';
 b.onclick=async()=>{
  let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
  if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
  b.textContent='⏳ جاري النشر...';await publishExtras(true);b.textContent='🚀 نشر المواد للكل';
 };
 panel.appendChild(b);
},1000);

setInterval(()=>{
 let panel=document.getElementById('accountPanel');
 if(!panel||document.getElementById('publishFiles'))return;
 let b=document.createElement('button');b.id='publishFiles';b.textContent='🔄 تحديث قائمة الملفات';
 b.style.cssText='background:#1d4e79;color:#fff;border:0;border-radius:14px;padding:13px;font-weight:bold;font-size:16px;margin-top:10px;width:100%';
 b.onclick=async()=>{
  let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
  if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
  b.textContent='⏳ جاري التحديث...';
  try{
   let r=await fetch('https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
   let data=await r.json();if(!r.ok)throw new Error('رمز '+r.status);
   let files=data.filter(f=>/\.(pdf|mp4|mov|webm)$/i.test(f.name)).map(f=>({name:f.name,download_url:f.download_url}));
   let ok=await ghPutJson('files.json',files);
   alert(ok?'تحدثت القائمة ✅ ('+files.length+' ملف) حدّث الصفحة بعد دقيقة':'ما تحدثت، تأكد من التوكن');
  }catch(e){alert('ما تحدثت: '+e.message)}
  b.textContent='🔄 تحديث قائمة الملفات';
 };
 panel.appendChild(b);
},1000);

let lastExtras=null;
setTimeout(()=>{lastExtras=JSON.stringify(collectAll())},4000);
setInterval(async()=>{
 if(lastExtras===null)return;
 let cur=JSON.stringify(collectAll());
 if(cur!==lastExtras){
  lastExtras=cur;
  if(localStorage.getItem('ghToken')&&await publishExtras(false))
   alert('تحدثت المواد ✅ الحذف راح يظهر عند الكل بعد دقيقة');
 }
},3000);

document.addEventListener('click',async e=>{
 let b=e.target.closest('button');
 if(!b||b.textContent.trim()!=='حذف')return;
 let card=subjectOf(b),name=nameOf(card);
 if(DEFAULT_SUBJECTS.map(normAr).includes(normAr(name)))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(!confirm('تحذف مادة '+name+' من الموقع عند الكل؟'))return;
 card.remove();
 let count=document.getElementById('subjectCount');
 if(count)count.textContent=document.querySelectorAll('#subjectList h3').length+' مواد';
 lastExtras=JSON.stringify(collectExtras());
 let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
 if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(token){token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}}
 if(token&&await publishExtras(false))alert('انحذفت '+name+' ✅ بعد دقيقة حدّث الصفحة');
 else alert('انحذفت من جهازك، بس ما اننشر الحذف. تأكد من التوكن');
},true);

setInterval(()=>{
 let seen=new Set();
 document.querySelectorAll('#subjectList h3').forEach(h=>{
  let key=normAr(h.textContent);
  let card=h;for(let i=0;i<6&&card.parentElement&&card.parentElement.id!=='subjectList';i++)card=card.parentElement;
  if(seen.has(key)){card.remove();return}
  seen.add(key);
 });
 let count=document.getElementById('subjectCount');
 if(count)count.textContent=document.querySelectorAll('#subjectList h3').length+' مواد';
},1500);

// مزامنة كاملة للمواد عند الصديق فقط
(async()=>{
 if(localStorage.getItem('ghToken'))return;
 try{
  let r=await fetch('subjects.json?t='+Date.now());if(!r.ok)return;
  let subs=await r.json();if(!Array.isArray(subs))return;
  let iv=setInterval(()=>{
   let list=document.getElementById('subjectList');if(!list||!list.children.length)return;
   let cards=[...list.children].filter(c=>c.querySelector('h3'));
   if(!cards.length&&subs.length)return;
   let wantNames=subs.map(x=>normAr(x.ar));
   cards.forEach(c=>{if(!wantNames.includes(normAr(c.querySelector('h3').textContent)))c.remove()});
   subs.forEach(x=>{
    let exists=[...list.querySelectorAll('h3')].some(h=>normAr(h.textContent)===normAr(x.ar));
    if(exists||!list.children.length)return;
    let clone=list.children[0].cloneNode(true);
    clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
    clone.querySelectorAll('.sharedList,.myPdfList,.sharedUploadBtn').forEach(e=>e.remove());
    let h=clone.querySelector('h3');if(h)h.textContent=x.ar;
    if(h&&h.nextElementSibling)h.nextElementSibling.textContent=x.en||'';
    list.appendChild(clone);
   });
   let cur=[...list.children].filter(c=>c.querySelector('h3'));
   let ordered=subs.map(x=>cur.find(c=>normAr(c.querySelector('h3').textContent)===normAr(x.ar))).filter(Boolean);
   if(cur.length===ordered.length&&!cur.every((c,i)=>c===ordered[i]))ordered.forEach(c=>list.appendChild(c));
   let count=document.getElementById('subjectCount');
   if(count)count.textContent=subs.length+' مواد';
  },500);
  setTimeout(()=>clearInterval(iv),30000);
 }catch(e){}
})();
let lastOrder=null;
setTimeout(()=>{lastOrder=[...document.querySelectorAll('#subjectList h3')].map(h=>h.textContent.trim()).join('|')},6000);
setInterval(async()=>{
 if(lastOrder===null)return;
 let cur=[...document.querySelectorAll('#subjectList h3')].map(h=>h.textContent.trim()).join('|');
 if(cur&&cur!==lastOrder){lastOrder=cur;
  if(localStorage.getItem('ghToken')&&await ghPutJson('order.json',cur.split('|')))
   alert('اننشر ترتيب المواد ✅');
 }
},3000);

['https://mozilla.github.io','https://aliqahtan20t-sys.github.io'].forEach(h=>{
 let l=document.createElement('link');l.rel='preconnect';l.href=h;document.head.appendChild(l);
});

setInterval(()=>{
 let panel=document.getElementById('accountPanel');
 if(!panel||document.getElementById('publishOrder'))return;
 let b=document.createElement('button');b.id='publishOrder';b.textContent='↕️ نشر ترتيب المواد';
 b.style.cssText='background:#7b4ea3;color:#fff;border:0;border-radius:14px;padding:13px;font-weight:bold;font-size:16px;margin-top:10px;width:100%';
 b.onclick=async()=>{
  let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
  if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
  let order=visualOrder();
  let ok=await ghPutJson('order.json',order);
  alert(ok?'اننشر الترتيب ✅ ('+order.join(' ← ')+')':'ما اننشر، تأكد من التوكن');
 };
 panel.appendChild(b);
},1000);

setInterval(()=>{
 let owner=!!localStorage.getItem('ghToken');
 ['publishSubjects','publishFiles','publishOrder'].forEach(id=>{
  let el=document.getElementById(id);if(el)el.style.display=owner?'':'none';
 });
 document.querySelectorAll('button').forEach(b=>{
  if(b.textContent.includes('خلفية')&&!owner)b.style.display='none';
 });
},1000);
setInterval(()=>{
 let panel=document.getElementById('accountPanel');
 if(!panel||document.getElementById('gmailBox'))return;
 let box=document.createElement('div');box.id='gmailBox';
 box.style.cssText='margin-top:16px;background:#12284d;border-radius:14px;padding:14px';
 let user=localStorage.getItem('gmailUser');
 box.innerHTML='<div style="font-weight:bold;margin-bottom:8px">حساب Gmail (اختياري)</div>'+
  (user?'<div style="margin-bottom:8px">'+user+'</div>':'<div style="opacity:.8;margin-bottom:8px">مو مسجل، وتكدر تستخدم الموقع بدون حساب</div>');
 let b=document.createElement('button');
 b.textContent=user?'تسجيل الخروج':'📧 تسجيل الدخول / إنشاء حساب بـ Gmail';
 b.style.cssText='background:#fff;color:#111;border:0;border-radius:12px;padding:12px;font-weight:bold;width:100%';
 b.onclick=()=>{
  if(user){localStorage.removeItem('gmailUser');location.reload();return}
  let email=prompt('اكتب بريدك Gmail');
  if(!email)return;
  if(!/^[^\s@]+@gmail\.com$/i.test(email.trim())){alert('اكتب بريد Gmail صحيح');return}
  localStorage.setItem('gmailUser',email.trim());
  alert('تم إنشاء حسابك ✅ '+email.trim());location.reload();
 };
 box.appendChild(b);panel.appendChild(box);
},1000);
})();
