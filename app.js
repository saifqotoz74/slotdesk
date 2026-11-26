(() => {
const $ = s => document.querySelector(s);
const KEY = 'slotdesk.v1';
const T = {
  en:{pick:'1. Pick a service',date:'2. Pick a day',you:'3. Your details',confirm:'Confirm booking',upcoming:'Upcoming bookings',settings:'Services and hours',
      name:'Full name',phone:'Phone',none:'No bookings yet.',closed:'Closed that day.',noSvc:'Pick a service first.',noSlot:'Pick a time slot.',done:'Booked! See you then.',
      taken:'That slot was just taken, pick another.',del:'Cancel',min:'min'},
  ar:{pick:'١. اختار الخدمة',date:'٢. اختار اليوم',you:'٣. بياناتك',confirm:'تأكيد الحجز',upcoming:'الحجوزات القادمة',settings:'الخدمات والمواعيد',
      name:'الاسم بالكامل',phone:'رقم الموبايل',none:'مفيش حجوزات لسه.',closed:'مغلق في اليوم ده.',noSvc:'اختار خدمة الأول.',noSlot:'اختار ميعاد.',done:'تم الحجز! في انتظارك.',
      taken:'الميعاد ده اتحجز لسه، اختار غيره.',del:'إلغاء',min:'دقيقة'}
};
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const def = {lang:'en',open:'10:00',close:'18:00',off:[5],
  services:[{id:1,name:'Haircut',min:30},{id:2,name:'Beard trim',min:20},{id:3,name:'Full care',min:60}],bookings:[]};
let S = JSON.parse(localStorage.getItem(KEY)||'null') || def;
let sel = {svc:null,time:null};
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const t = k => T[S.lang][k];
const toMin = h => { const [a,b]=h.split(':').map(Number); return a*60+b; };
const toStr = m => String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const today = () => new Date().toISOString().slice(0,10);

function slotsFor(day, svc){
  const d = new Date(day+'T00:00'); if (S.off.includes(d.getDay())) return null;
  const out=[]; const step=svc.min, end=toMin(S.close);
  const busy = S.bookings.filter(b=>b.day===day).map(b=>[toMin(b.time),toMin(b.time)+b.min]);
  const now = new Date(); const isToday = day===today(); const nowM = now.getHours()*60+now.getMinutes();
  for (let m=toMin(S.open); m+step<=end; m+=step){
    const clash = busy.some(([a,b])=>m<b && m+step>a);
    const past = isToday && m<=nowM;
    out.push({time:toStr(m),taken:clash||past});
  }
  return out;
}
function renderServices(){
  $('#services').innerHTML = S.services.map(s=>`<button type="button" class="chip ${sel.svc===s.id?'sel':''}" data-id="${s.id}">${esc(s.name)} · ${s.min} ${t('min')}</button>`).join('');
}
function renderSlots(){
  const box=$('#slots'); box.innerHTML=''; $('#msg').textContent='';
  const svc=S.services.find(s=>s.id===sel.svc); const day=$('#day').value;
  if(!svc||!day) return;
  const list=slotsFor(day,svc);
  if(!list){ box.innerHTML=`<span class="muted">${t('closed')}</span>`; return; }
  box.innerHTML=list.map(x=>`<button type="button" class="slot ${x.taken?'taken':''} ${sel.time===x.time?'sel':''}" data-t="${x.time}" ${x.taken?'disabled':''}>${x.time}</button>`).join('');
}
function renderAdmin(){
  const tb=$('#table tbody'); const up=S.bookings.filter(b=>b.day>=today()).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  tb.innerHTML=up.map(b=>`<tr><td>${b.day}</td><td>${b.time}</td><td>${esc(b.svc)}</td><td>${esc(b.name)}</td><td>${esc(b.phone)}</td><td><button data-del="${b.id}">${t('del')}</button></td></tr>`).join('');
  $('#empty').textContent = up.length?'':t('none');
  $('#open').value=S.open; $('#close').value=S.close;
  $('#off').innerHTML=DAYS.map((d,i)=>`<label><input type="checkbox" data-off="${i}" ${S.off.includes(i)?'checked':''} style="width:auto;margin:0"> ${d}</label>`).join('');
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function applyLang(){
  document.documentElement.lang=S.lang; document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=t(e.dataset.p));
  $('#lang').textContent=S.lang==='ar'?'English':'عربي';
  renderServices(); renderSlots(); renderAdmin();
}
$('#services').addEventListener('click',e=>{const b=e.target.closest('.chip'); if(!b)return; sel.svc=+b.dataset.id; sel.time=null; renderServices(); renderSlots();});
$('#slots').addEventListener('click',e=>{const b=e.target.closest('.slot'); if(!b||b.disabled)return; sel.time=b.dataset.t; renderSlots();});
$('#day').addEventListener('change',()=>{sel.time=null;renderSlots();});
$('#form').addEventListener('submit',e=>{
  e.preventDefault(); const m=$('#msg'); m.className='msg bad';
  const svc=S.services.find(s=>s.id===sel.svc); if(!svc){m.textContent=t('noSvc');return;}
  if(!sel.time){m.textContent=t('noSlot');return;}
  const day=$('#day').value; const fresh=slotsFor(day,svc);
  if(!fresh||fresh.find(x=>x.time===sel.time)?.taken){m.textContent=t('taken');sel.time=null;renderSlots();return;}
  S.bookings.push({id:Date.now(),day,time:sel.time,min:svc.min,svc:svc.name,name:$('#name').value.trim(),phone:$('#phone').value.trim()});
  save(); sel.time=null; $('#form').reset(); renderSlots(); renderAdmin(); m.className='msg ok'; m.textContent=t('done');
});
document.querySelectorAll('nav [data-view]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav [data-view]').forEach(x=>x.classList.toggle('active',x===b));
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!==b.dataset.view); renderAdmin();});
$('#lang').onclick=()=>{S.lang=S.lang==='ar'?'en':'ar';save();applyLang();};
$('#table').addEventListener('click',e=>{const id=e.target.dataset.del; if(!id)return; S.bookings=S.bookings.filter(b=>b.id!=id); save(); renderAdmin(); renderSlots();});
$('#svcform').addEventListener('submit',e=>{e.preventDefault(); S.services.push({id:Date.now(),name:$('#sname').value.trim(),min:+$('#smin').value}); save(); e.target.reset(); $('#smin').value=30; renderServices();});
$('#open').onchange=e=>{S.open=e.target.value;save();renderSlots();};
$('#close').onchange=e=>{S.close=e.target.value;save();renderSlots();};
$('#off').addEventListener('change',e=>{const i=+e.target.dataset.off; S.off=e.target.checked?[...new Set([...S.off,i])]:S.off.filter(x=>x!==i); save(); renderSlots();});
$('#day').min=today(); $('#day').value=today();
applyLang();
})();
