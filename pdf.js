
// PDF upload patch
(function(){
const KEY="ai-student-winter-v1";
function db(){return new Promise((res,rej)=>{let r=indexedDB.open("ai-pdfs",1);r.onupgradeneeded=()=>r.result.createObjectStore("files");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function put(id,blob){let d=await db();return new Promise((res,rej)=>{let t=d.transaction("files","readwrite");t.objectStore("files").put(blob,id);t.oncomplete=res;t.onerror=()=>rej(t.error)})}
async function get(id){let d=await db();return new Promise((res,rej)=>{let q=d.transaction("files").objectStore("files").get(id);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
document.addEventListener("click",async e=>{
  let btn=e.target.closest('button[data-act="pdfadd"]');
  if(btn){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    let card=btn.closest("[data-id]");let sid=card?+card.dataset.id:null;
    let input=document.createElement("input");input.type="file";input.accept="application/pdf,.pdf";
    input.onchange=async()=>{
      let file=input.files[0];if(!file)return;
      let title=prompt("اكتب عنوان ملف PDF:",file.name.replace(/\.pdf$/i,""));
      if(!title||!title.trim())return;
      let subjects=[];try{subjects=JSON.parse(localStorage.getItem(KEY))||[]}catch(_){}
      let s=subjects.find(x=>x.id===sid)||subjects[0];if(!s)return;
      let id=Date.now();await put(id,file);
      s.pdfs=s.pdfs||[];s.pdfs.push({id:id,title:title.trim(),fileId:id});
      localStorage.setItem(KEY,JSON.stringify(subjects));location.reload();
    };
    input.click();return;
  }
  if(e.target.closest("button"))return;
  let text=(e.target.textContent||"").trim();if(!text)return;
  let subjects=[];try{subjects=JSON.parse(localStorage.getItem(KEY))||[]}catch(_){}
  for(let s of subjects){for(let p of (s.pdfs||[])){if(p.title===text&&p.fileId){
    let blob=await get(p.fileId);if(blob){window.open(URL.createObjectURL(blob),"_blank")}return;
  }}}
},true);
})();
