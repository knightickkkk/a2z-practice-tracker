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
const done = p => entry(p).day ?? state.imports[state.handle]?.[p.lc] ?? '';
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
  return '<div class="row" data-id="'+safe(p.id)+'"><input type="checkbox" aria-label="Completed '+safe(p.title)+'" '+(done(p)?'checked':'')+'><a class="problem" target="_blank" rel="noopener" href="'+safe(p.url)+'">'+safe(p.title)+'<small>'+platform+'</small></a><div class="actions"><button data-action="bookmark" aria-pressed="'+!!r.star+'" class="'+(r.star?'active':'')+'">'+(r.star?'★ Saved':'☆ Bookmark')+'</button><button data-action="note" class="'+(r.note?'active':'')+'">'+(r.note?'Edit note':'Note')+'</button></div></div>';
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
  const handle=state.handle;
  el('sync').disabled=true;el('status').textContent='Checking recent accepted submissions…';
  try{
    const res=await fetch('https://alfa-leetcode-api.onrender.com/'+encodeURIComponent(handle)+'/acSubmission?limit=20',{signal:AbortSignal.timeout(25000)});
    if(!res.ok) throw Error();
    const data=await res.json();
    if(!Array.isArray(data.submission)) throw Error();
    const history=state.imports[handle] ||= {};
    for(const s of data.submission){
      const timestamp=Number(s.timestamp);
      if(!s.titleSlug || !Number.isFinite(timestamp) || timestamp<=0) continue;
      const date=dateKey(new Date(timestamp*1000));
      if(!history[s.titleSlug] || date<history[s.titleSlug]) history[s.titleSlug]=date;
    }
    save();stats();list();
    const slugs=new Set(sheet.map(p=>p.lc).filter(Boolean));
    el('status').textContent='Checked '+data.submission.length+' recent submissions. '+Object.keys(history).filter(s=>slugs.has(s)).length+' matching LeetCode problems recorded.';
  }catch{el('status').textContent='Profile link saved. Submission sync is unavailable. Try Save and sync again later.';}
  finally{el('sync').disabled=false;}
};
account();stats();list();
