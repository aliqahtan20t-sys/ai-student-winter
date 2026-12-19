
(function(){
function db(){return new Promise((res,rej)=>{let r=indexedDB.open('aiPdfs',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function put(o){let d=await db();d.transaction('f','readwrite').objectStore('f').put(o)}
async function all(){let d=await db();return new Promise(res=>{let q=d.transaction('f').objectStore('f').getAll();q.onsuccess=()=>res(q.result||[])})}
function cardOf(el){let e=el;while(e&&e!==document.body){if(e.querySelector&&e.textContent.includes('PDF files'))return e;e=e.parentElement}return el.parentElement}
function subjOf(el){let c=cardOf(el);let t=c?c.textContent:'';let names=['رياضيات','الرسم الهندسي','مبادئ الهندسة الكهربائية','أساسيات الحاسوب','مقدمة الذكاء الاصطناعي'];return names.find(n=>t.includes(n))||'عام'}
async function render(){
 let files=await all();
 document.querySelectorAll('.realPdf').forEach(e=>e.remove());
 files.forEach(f=>{
   let cards=[...document.querySelectorAll('*')].filter(e=>e.children.length&&e.textContent.includes(f.subject)&&e.textContent.includes('PDF files'));
   let card=cards[cards.length-1]; if(!card)return;
   let b=document.createElement('button');b.className='realPdf';b.textContent='📄 '+f.name;
   b.style.cssText='display:block;width:92%;margin:8px auto;padding:12px;border-radius:14px;background:#123;color:#fff;border:1px solid gold;font-size:16px';
   b.onclick=()=>{let u=URL.createObjectURL(f.blob);window.open(u,'_blank')};
   card.appendChild(b);
 });
}
document.addEventListener('click',function(e){
 let btn=e.target.closest('button'); if(!btn)return;
 if(!btn.textContent.includes('إضافة عنوان'))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 let subject=subjOf(btn);
 let inp=document.createElement('input');inp.type='file';inp.accept='application/pdf,.pdf';
 inp.onchange=async()=>{let file=inp.files[0];if(!file)return;
   await put({id:Date.now(),name:file.name.replace(/\.pdf$/i,''),subject:subject,blob:file});
   alert('تم حفظ الملف: '+file.name);render();};
 inp.click();
},true);
setInterval(render,2000);render();
})();
