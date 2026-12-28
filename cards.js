// Cards, and filters, for the Open now page (body data-page="open")
// and the Closed page (data-page="closed", data-root="../"). Card data is in items.js.
{
const page=document.body.dataset.page||'open';
// Open now lists open comment periods and pending bills, with the rest folded below. Closed lists that rest, newest first.
const isOpen=it=>it.kind==='comment'?left(it)>=0:it.kind!=='law';
const mine=items.filter(it=>(page==='closed')!==isOpen(it));
const st={topics:new Set(),place:'All',q:''};
const KEY='cp-filters-'+page;
try{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');if(s){st.topics=new Set((s.topics||[]).filter(t=>T[t]));st.place=s.place||'All'}}catch(e){}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify({topics:[...st.topics],place:st.place}))}catch(e){}};
const open=items.filter(i=>i.kind==='comment'&&left(i)>=0);
const soon=open.filter(i=>left(i)<=14).length;
const headEl=document.getElementById('headline');if(headEl)headEl.textContent=open.length?`${open.length} public comment periods are open. ${soon} ${soon===1?'closes':'close'} in the next two weeks.`:'No tracked comment periods are open right now.';
const $=id=>document.getElementById(id);
const listEl=$('list'),countEl=$('count'),panel=$('filters'),btn=$('filterbtn');
// Only topics and places that have items on this page are offered.
const STATES=['Alaska','Arizona','California','Colorado','Idaho','Montana','Nevada','New Mexico','Oregon','Texas','Utah','Washington','Wyoming'];
const inPlace=(it,p)=>it.place===p||(it.also||'').includes(p);
const places=['All','Federal',...STATES.filter(p=>mine.some(it=>inPlace(it,p)))];
const topics=Object.keys(T).filter(k=>mine.some(it=>it.topics.includes(k)));
if(!places.includes(st.place))st.place='All';
const drawBar=()=>{
$('topics').innerHTML=topics.map(k=>`<button type="button" class="topic" data-t="${k}" aria-pressed="${st.topics.has(k)}"><b>${T[k]}</b><span>${TD[k]}</span></button>`).join('');
$('places').innerHTML=places.map(p=>`<button type="button" class="chip" data-p="${p}" aria-pressed="${st.place===p}">${p}</button>`).join('');
const n=st.topics.size+(st.place==='All'?0:1);
btn.querySelector('.lbl').textContent=n?`Filter (${n})`:'Filter';
};
const card=it=>`<article class="card" id="${it.id}"><div class="when">${whenBox(it)}</div><div class="meta">${tagsFor(it)}</div><h2><a href="${root}item/?id=${it.id}">${esc(it.headline||it.title)}</a></h2>${it.outcome?stamp(it.outcome):it.stand?`<p class="tagline ${it.stand[0]}">${it.stand[0]==='oppose'?'We oppose':'We support'}</p>`:''}<p>${esc(it.short||it.sum)}</p>${page==='closed'&&it.kind==='comment'&&!it.answer?'<p class="pending">No answer from the agency yet</p>':''}${topicsFor(it)}</article>`;
const draw=()=>{
const q=st.q.trim().toLowerCase();
const rows=mine.filter(it=>(!st.topics.size||it.topics.some(t=>st.topics.has(t)))&&(st.place==='All'||inPlace(it,st.place))&&(!q||[it.title,it.off,it.decides,it.sum,it.also||''].join(' ').toLowerCase().includes(q)))
.sort((a,b)=>page==='open'?(a.kind==='comment'?left(a):1e9)-(b.kind==='comment'?left(b):1e9):b.due.localeCompare(a.due));
const done=items.length-mine.length;
listEl.innerHTML=(rows.length?rows.map(card).join(''):'<p class="empty">Nothing matches these filters. Try fewer topics, or clear filters.</p>')+(page==='open'&&done?`<p class="toclosed"><a class="btn" href="closed/">See ${done} closed items${ic('next','go')}</a></p>`:'');
countEl.textContent=`Showing ${rows.length} of ${mine.length}`;
};
const all=()=>{drawBar();draw()};
const toggle=on=>{panel.hidden=!on;btn.setAttribute('aria-expanded',on)};
btn.addEventListener('click',()=>toggle(panel.hidden));
$('done').addEventListener('click',()=>{toggle(false);btn.focus()});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);btn.focus()}});
panel.addEventListener('click',e=>{
const t=e.target.closest('[data-t]'),p=e.target.closest('[data-p]');
if(t){const v=t.dataset.t;st.topics.has(v)?st.topics.delete(v):st.topics.add(v)}else if(p)st.place=p.dataset.p;else return;
const sel=t?`[data-t="${t.dataset.t}"]`:`[data-p="${p.dataset.p}"]`;save();all();panel.querySelector(sel)?.focus();
});
$('q')?.addEventListener('input',e=>{st.q=e.target.value;draw()});
$('clear').addEventListener('click',()=>{st.topics.clear();st.place='All';st.q='';if($('q'))$('q').value='';save();all()});
all();
// Old links to one card (…/#copper) now open that item's page.
const goTo=()=>{const id=decodeURIComponent(location.hash.slice(1));if(items.some(x=>x.id===id))location.replace(root+'item/?id='+id)};
window.addEventListener('hashchange',goTo);
goTo();
}
