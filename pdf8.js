
(function(){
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
     let del=document.createElement('button');del.textContent='حذف';del.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:8px;padding:6px 10px';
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
 document.querySelectorAll('button').forEach(b=>{
  if(!b.textContent.includes('إضافة عنوان PDF'))return;
  let card=subjectOf(b);
  let n=card.querySelectorAll('.myPdfList > div').length;
  card.querySelectorAll('*').forEach(el=>{
   if(el.children.length)return;
   let t=el.textContent.trim();
   if(/^\d+$/.test(t)) el.textContent=n;
   if(t==='No PDF files yet') el.textContent=n? n+' PDF files':'No PDF files yet';
   if(t.includes('No PDF files yet ·')) el.textContent=n? n+' PDF files':t;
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
  let n=all.filter(f=>f.subject===name).length;let c=h;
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
     del.style.cssText='background:#5b1d2a;color:#fff;border:0;border-radius:8px;padding:6px 10px';
     if(!shown)del.style.display='none';
     del.onclick=()=>{tx('readwrite').delete(f.id).onsuccess=()=>{div.remove();renderVideos()}};
     row.append(open,del);div.append(row);
    });
    b.parentElement.insertBefore(div,b);
   });
  }};
}
})();
