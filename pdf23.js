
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
   mine.forEach(f=>{
   let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:stretch';
   let url=/\.pdf$/i.test(f.name)?(f.download_url.includes('/releases/')?f.download_url:'https://aliqahtan20t-sys.github.io/ai-student-winter/'+encodeURIComponent(f.name)):f.download_url;
   let a=document.createElement('a');a.href=url;a.target='_blank';
   a.textContent=(/\.pdf$/i.test(f.name)?'📄 ':'🎬 ')+decodeURIComponent(f.name);
   a.style.cssText='flex:1;background:#123d2a;color:#fff;padding:12px;border-radius:12px;text-decoration:none;font-size:15px;text-align:right;word-break:break-all';
   let dl=document.createElement('a');dl.href=url;dl.textContent='⬇️ تنزيل';
   dl.style.cssText='background:#1d4e79;color:#fff;padding:12px;border-radius:12px;text-decoration:none;font-size:15px;display:flex;align-items:center;white-space:nowrap';
   dl.onclick=async(e)=>{e.preventDefault();dl.textContent='⏳';
    try{let r=await fetch(url);if(!r.ok)throw 0;let blob=await r.blob();
     let a2=document.createElement('a');a2.href=URL.createObjectURL(blob);a2.download=f.name;
     document.body.appendChild(a2);a2.click();a2.remove();
    }catch(err){window.open(url,'_blank')}
    dl.textContent='⬇️ تنزيل';};
   let del=document.createElement('button');del.textContent='🗑️';
   del.style.cssText='background:#5b1d2a;color:#fff;border:0;padding:12px;border-radius:12px;font-size:17px';
   del.onclick=async()=>{
    if(!confirm('تحذف هذا الملف من الموقع عند الكل؟\n'+f.name))return;
    let token=(localStorage.getItem('ghToken')||'').replace(/\s+/g,'');
    if(!token){token=prompt('الصق المفتاح السري مال GitHub');if(!token)return;token=token.replace(/\s+/g,'');localStorage.setItem('ghToken',token)}
    del.textContent='⏳';
    try{
     let api='https://api.github.com/repos/aliqahtan20t-sys/ai-student-winter/contents/'+encodeURIComponent(f.name);
     let g=await fetch(api,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
     if(!g.ok)throw new Error('رمز '+g.status);
     let sha=(await g.json()).sha;
     let r=await fetch(api,{method:'DELETE',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:'حذف '+f.name,sha})});
     if(!r.ok)throw new Error('رمز '+r.status);
     alert('انحذف ✅ حدّث قائمة الملفات من حسابي');location.reload();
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

document.addEventListener('click',e=>{
 let a=e.target.closest('.sharedList a');if(!a)return;
 if(!a.textContent.toLowerCase().includes('.pdf'))return;
 e.preventDefault();
 let old=document.getElementById('pdfViewer');if(old)old.remove();
 let p=document.createElement('div');p.id='pdfViewer';
 p.style.cssText='position:fixed;inset:0;background:#0a1730;z-index:99999;display:flex;flex-direction:column;direction:rtl';
 let bar=document.createElement('div');
 bar.style.cssText='display:flex;gap:10px;align-items:center;padding:12px;color:#fff';
 let close=document.createElement('button');close.textContent='✕ إغلاق';
 close.style.cssText='background:#f5c542;border:0;border-radius:12px;padding:10px 18px;font-weight:bold;font-size:16px';
 close.onclick=()=>p.remove();
 let title=document.createElement('div');title.textContent=a.textContent;
 title.style.cssText='flex:1;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
 bar.append(close,title);
 let frame=document.createElement('iframe');
 frame.src=a.href;frame.style.cssText='flex:1;width:100%;border:0;background:#fff';
 p.append(bar,frame);document.body.appendChild(p);
},true);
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
  ub.className='sharedUploadBtn';ub.textContent='⬆️ رفع ملف للكل v14';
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
     else{alert('انرفع ✅ بعد دقيقة حدّث الصفحة');location.reload()}
    }catch(e){alert('صارت مشكلة بالرفع: '+e.message)}
    ub.textContent='⬆️ رفع ملف للكل v14';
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
function collectExtras(){
 let out=[];
 document.querySelectorAll('#subjectList h3').forEach(h=>{
  let ar=h.textContent.trim();if(DEFAULT_SUBJECTS.includes(ar))return;
  let en='';let n=h.nextElementSibling;if(n)en=n.textContent.trim();
  out.push({ar,en});
 });
 return out;
}
async function publishExtras(show){
 let extras=collectExtras();
 let ok=await ghPutJson('extras.json',extras);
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
    let existing=[...list.querySelectorAll('h3')].map(h=>h.textContent.trim());
    extras.forEach(x=>{
     if(existing.includes(x.ar))return;
     let clone=list.children[0].cloneNode(true);
     clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
     clone.querySelectorAll('.sharedList,.myPdfList,.sharedUploadBtn').forEach(e=>e.remove());
     let h=clone.querySelector('h3');if(h)h.textContent=x.ar;
     if(h&&h.nextElementSibling)h.nextElementSibling.textContent=x.en||'';
     list.appendChild(clone);
    });
    let count=document.getElementById('subjectCount');
    if(count)count.textContent=list.querySelectorAll('h3').length+' مواد';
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
})();
