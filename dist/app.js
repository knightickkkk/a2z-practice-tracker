const el = id => document.getElementById(id);
const key = 'a2z-practice-v1';
const state = JSON.parse(localStorage.getItem(key) || '{"rows":{},"handle":"knightik","imports":{}}');
const save = () => localStorage.setItem(key, JSON.stringify(state));
const entry = p => state.rows[p.id] ||= {};
const dateKey = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function dayOffset(offset) {
  const day = new Date();
  day.setDate(day.getDate()+offset);
  return dateKey(day);
}
const gfgHandle = 'naitikjainjvlnf';
state.gfgImports ||= {};
const gfgSlugs = new Map(sheet.filter(p=>p.url.includes('geeksforgeeks.org/problems/'))
  .map(p=>[p.id,new URL(p.url).pathname.split('/')[2]]));
function imported(p) {
  return state.imports[state.handle]?.[p.lc] || state.gfgImports[gfgSlugs.get(p.id)];
}
const done = p => entry(p).day || imported(p) || '';
const safe = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = new Map(sheet.map(p=>[p.id,p]));
const groups = new Map();
for (const p of sheet) {
  if (!groups.has(p.category)) groups.set(p.category,[]);
  groups.get(p.category).push(p);
}
let openCategories = new Set([sheet[0].category]);
let editedId;
function stats() {
  const solved = sheet.filter(done);
  el('progress').textContent = solved.length+' / '+sheet.length;
  el('bar').value = solved.length;
  el('tiers').textContent = ['basic','core','pro'].map(t=>t[0].toUpperCase()+t.slice(1)+' '+solved.filter(p=>p.tier===t).length+'/'+sheet.filter(p=>p.tier===t).length).join('  ·  ');
  const counts = new Map();
  for(const p of solved) counts.set(done(p),(counts.get(done(p)) || 0)+1);
  let offset = counts.has(dayOffset(0)) ? 0 : -1, streak = 0;
  while(counts.has(dayOffset(offset--))) streak++;
  el('stats').textContent = counts.size+' active days  ·  '+streak+' day streak';
  el('heat').replaceChildren();
  for(let i=-111;i<=0;i++) {
    const date=dayOffset(i), n=counts.get(date)||0, b=document.createElement('button');
    b.className='cell level'+Math.min(n,3);
    b.title=date+' · '+n+' completed'; b.setAttribute('aria-label',b.title);
    b.onclick=()=>el('dayInfo').textContent=b.title;
    el('heat').append(b);
  }
}
function row(p) {
  const r=entry(p);
  const platform=p.lc?'LeetCode':p.url.includes('geeksforgeeks.org')?'GeeksforGeeks':p.kind==='learning'?'Sheet lesson':'TUF practice';
  return '<div class="row" data-id="'+safe(p.id)+'"><input type="checkbox" aria-label="Completed '+safe(p.title)+'" '+(imported(p)?'checked disabled title="Verified by profile sync"':done(p)?'checked':'')+'><a class="problem" target="_blank" rel="noopener" href="'+safe(p.url)+'">'+safe(p.title)+'<small>'+platform+'</small></a><div class="actions"><button data-action="bookmark" aria-pressed="'+!!r.star+'" class="'+(r.star?'active':'')+'">'+(r.star?'★ Saved':'☆ Bookmark')+'</button><button data-action="note" class="'+(r.note?'active':'')+'">'+(r.note?'Edit note':'Note')+'</button></div></div>';
}
function list() {
  const query=el('search').value.trim().toLowerCase(), filter=el('filter').value;
  const matches=p=>[p.title,p.topic,p.category].join(' ').toLowerCase().includes(query) && ({
    'All entries':true,Unfinished:!done(p),Completed:!!done(p),Bookmarked:!!entry(p).star,'With notes':!!entry(p).note,LeetCode:!!p.lc
  })[filter];
  const html=[];
  for(const [name,items] of groups) {
    const found=items.filter(matches);
    if(!found.length) continue;
    const expanded=query || filter!=='All entries' || openCategories.has(name);
    let topic='',body='';
    for(const p of found) {
      if(topic!==p.topic) {topic=p.topic;body+='<h3 class="topic-title">'+safe(topic)+'</h3>';}
      body+=row(p);
    }
    html.push('<details data-category="'+safe(name)+'" '+(expanded?'open':'')+'><summary>'+safe(name)+'<small>'+items.filter(done).length+' / '+items.length+'</small></summary>'+body+'</details>');
  }
  el('list').innerHTML=html.join('') || '<p>No entries match these filters.</p>';
}
el('list').addEventListener('click',e=>{
  const summary=e.target.closest('summary');
  if(summary) {
    const d=summary.parentElement;
    if(d.open) openCategories.delete(d.dataset.category); else openCategories.add(d.dataset.category);
    return;
  }
  const target=e.target.closest('[data-action]'), wrapper=e.target.closest('.row');
  if(!wrapper || !target) return;
  const p=byId.get(wrapper.dataset.id), r=entry(p);
  if(target.dataset.action==='bookmark') {r.star=!r.star;save();list();}
  else {editedId=p.id;el('noteTitle').textContent=p.title;el('memo').value=r.note||'';el('editor').showModal();el('memo').focus();}
});
el('list').onchange=e=>{
  if(e.target.type!=='checkbox') return;
  const p=byId.get(e.target.closest('.row').dataset.id);
  entry(p).day=e.target.checked?dateKey(new Date()):'';
  save();stats();list();
};
el('memo').oninput=()=>{state.rows[editedId].note=el('memo').value;save();};
el('editor').onclose=list;
el('filter').onchange=list;el('search').oninput=list;
function account() {
  el('account').textContent=state.handle?'@'+state.handle:'Connect LeetCode';
  el('handle').value=state.handle;
  el('visit').hidden=!state.handle;
  el('visit').href='https://leetcode.com/u/'+encodeURIComponent(state.handle)+'/';
}
el('account').onclick=()=>el('profile').showModal();
el('close').onclick=()=>el('profile').close();
el('connect').onsubmit=async e=>{
  e.preventDefault();
  const raw=el('handle').value.trim();
  const m=raw.match(/^(?:(?:https?:\/\/)?(?:www\.)?leetcode\.com\/(?:u\/)?)?([\w-]+)\/?$/i);
  if(!m){el('status').textContent='Enter a LeetCode username or profile URL.';return;}
  state.handle=m[1].toLowerCase();save();account();stats();list();
  syncProfiles(true);
};
async function readJSON(url) {
  const response=await fetch(url,{signal:AbortSignal.timeout(45000),cache:'no-store'});
  if(!response.ok) throw Error('Profile request failed');
  return response.json();
}
async function syncLeetCode(handle) {
  const data=await readJSON('https://alfa-leetcode-api.onrender.com/'+encodeURIComponent(handle)+'/acSubmission?limit=20');
  if(!Array.isArray(data.submission)) throw Error('Unexpected LeetCode response');
  const history=state.imports[handle] ||= {};
  for(const item of data.submission) {
    const seconds=Number(item.timestamp);
    if(!item.titleSlug || !Number.isFinite(seconds) || seconds<=0) continue;
    const date=dateKey(new Date(seconds*1000));
    if(!history[item.titleSlug] || date<history[item.titleSlug]) history[item.titleSlug]=date;
  }
}
async function syncGFG() {
  const data=await readJSON('https://gfg-stats.tashif.codes/'+gfgHandle+'/solved-problems');
  if(data.status!=='success' || data.username!==gfgHandle || !Array.isArray(data.problems)) throw Error('Unexpected GFG response');
  const today=dateKey(new Date());
  for(const problem of data.problems) {
    if(problem.slug) state.gfgImports[problem.slug] ||= today;
  }
}
const syncInfo=document.createElement('small');
syncInfo.setAttribute('role','status');
el('tiers').after(syncInfo);
const syncStates={LeetCode:'waiting',GFG:'waiting'};
const pending=new Map();
let lastCheck=0;
function showSync() {
  const message=Object.entries(syncStates).map(([name,status])=>name+' '+status).join(' · ');
  syncInfo.textContent=message;
  el('status').textContent=message;
}
async function checkProfile(name,identity,check) {
  const target=name+':'+identity;
  if(pending.has(target)) return;
  pending.set(target,true);
  syncStates[name]='checking…';showSync();
  const relevant=()=>name==='GFG' || state.handle===identity;
  try {
    await check(identity);
    save();
    if(relevant()){
      syncStates[name]='checked '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      stats();list();
    }
  } catch {
    if(relevant()) syncStates[name]='unavailable · will retry';
  } finally {
    pending.delete(target);
    showSync();
  }
}
function syncProfiles(force=false) {
  if(document.hidden || (!force && Date.now()-lastCheck<30000)) return;
  lastCheck=Date.now();
  if(state.handle) checkProfile('LeetCode',state.handle,syncLeetCode);
  checkProfile('GFG',gfgHandle,syncGFG);
}
account();stats();list();syncProfiles();
document.addEventListener('visibilitychange',()=>syncProfiles());
window.addEventListener('focus',()=>syncProfiles());
window.setInterval(()=>syncProfiles(),5*60*1000);
