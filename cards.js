// Cards, filters and the closing-dates chart, for the Open now page (body data-page="open")
// and the Closed page (data-page="closed", data-root="../"). Card data is in items.js.
{
const page=document.body.dataset.page||'open';
// Open now lists open comment periods and pending bills, with the rest folded below. Closed lists that rest, newest first.
const isOpen=it=>it.kind==='comment'?left(it)>=0:it.kind!=='law';
const mine=items.filter(it=>(page==='closed')!==isOpen(it));
const st={topics:new Set(),place:'All',kind:'All',q:'',date:''};
if(page==='closed')try{const s=JSON.parse(localStorage.getItem('pd-filters')||'null');if(s){st.topics=new Set(s.topics||[]);st.place=s.place||'All';st.kind=s.kind||'All'}}catch(e){}
const save=()=>{try{localStorage.setItem('pd-filters',JSON.stringify({topics:[...st.topics],place:st.place,kind:st.kind}))}catch(e){}};
const open=items.filter(i=>i.kind==='comment'&&left(i)>=0);
const soon=open.filter(i=>left(i)<=14).length;
const headEl=document.getElementById('headline');if(headEl)headEl.textContent=open.length?`${open.length} public comment periods are open. ${soon} ${soon===1?'closes':'close'} in the next two weeks.`:'No tracked comment periods are open right now.';
const keyOf=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const maxD=Math.min(21,Math.max(14,...open.map(left).filter(n=>n<=21)));
const cols=[];for(let i=0;i<=maxD;i++){const d=new Date(today);d.setDate(d.getDate()+i);cols.push({k:keyOf(d),d,items:open.filter(x=>x.due===keyOf(d))})}
const later=open.filter(x=>left(x)>maxD);
const daysEl=document.getElementById('days'),dlEl=document.getElementById('dl');
const colBtn=(k,list,lab)=>`<button type="button" class="day${list.length?' has':''}${st.date===k?' on':''}" data-k="${k}" ${list.length?'':'tabindex="-1" aria-hidden="true"'} aria-label="${list.length} closing ${lab}">${list.map(x=>`<span class="dot ${x.place}"></span>`).join('')}${list.length?`<span class="n">${list.length}</span>`:''}</button>`;
const drawStrip=()=>{
if(!daysEl)return;
daysEl.innerHTML=cols.map(c=>colBtn(c.k,c.items,M[c.d.getMonth()]+' '+c.d.getDate())).join('')+colBtn('later',later,'later');
const narrow=daysEl.clientWidth<520;
dlEl.innerHTML=cols.map((c,i)=>`<span class="${i===0?'today':''}">${narrow&&i%2?'':`<small>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][c.d.getDay()]}</small>${c.d.getDate()}`}</span>`).join('')+'<span><small>&nbsp;</small>Later</span>';
const gt=`repeat(${cols.length},minmax(0,1fr)) minmax(0,2.4fr)`;daysEl.style.gridTemplateColumns=gt;dlEl.style.gridTemplateColumns=gt;
const a=cols[0].d,b=cols[cols.length-1].d;document.getElementById('sh').textContent=`Closing dates from today, ${M[a.getMonth()]} ${a.getDate()}, to ${M[b.getMonth()]} ${b.getDate()}`;
};
const topicsEl=document.getElementById('topics'),placesEl=document.getElementById('places'),kindsEl=document.getElementById('kinds');
const drawBar=()=>{
if(!topicsEl)return;
topicsEl.innerHTML=Object.entries(T).map(([k,v])=>`<button type="button" class="chip" data-t="${k}" aria-pressed="${st.topics.has(k)}">${v}</button>`).join('');
placesEl.innerHTML=['All','Federal','Arizona','California'].map(p=>`<button type="button" class="chip" data-p="${p}" aria-pressed="${st.place===p}">${p}</button>`).join('');
if(kindsEl)kindsEl.innerHTML=[['All','All'],['comment','Comment periods'],['law','Bills & laws']].map(([k,v])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${st.kind===k}">${v}</button>`).join('');
};
const card=it=>`<article class="note row-note ${it.place}" id="${it.id}"><div class="when">${whenBox(it)}</div><div><div class="meta">${tagsFor(it)}</div><h2><a href="${root}item/?id=${it.id}">${esc(it.headline||it.title)}</a></h2>${it.stand?`<p class="tagline ${it.stand[0]}">${it.stand[0]==='oppose'?'We oppose':'We support'}</p>`:''}<p>${esc(it.short||it.sum)}</p></div></article>`;
const listEl=document.getElementById('list'),countEl=document.getElementById('count');
const draw=()=>{
const q=st.q.trim().toLowerCase();
const rows=mine.filter(it=>(!st.topics.size||it.topics.some(t=>st.topics.has(t)))&&(st.place==='All'||it.place===st.place)&&(!kindsEl||st.kind==='All'||it.kind===st.kind)&&(!st.date||(st.date==='later'?it.kind==='comment'&&left(it)>maxD:it.due===st.date&&it.kind==='comment'))&&(!q||[it.title,it.off,it.decides,it.sum,it.also||''].join(' ').toLowerCase().includes(q)))
.sort((a,b)=>{const ca=a.kind==='comment'&&left(a)>=0,cb=b.kind==='comment'&&left(b)>=0;if(ca!==cb)return ca?-1:1;return ca?left(a)-left(b):left(b)-left(a)});
const done=page==='open'?items.filter(it=>!isOpen(it)).sort((a,b)=>b.due.localeCompare(a.due)):[];
listEl.innerHTML=(rows.length?rows.map(card).join(''):'<p class="empty">Nothing matches these filters. Try fewer topics, or clear filters.</p>')+(done.length?`<details class="fold closed-fold"><summary>Closed (${done.length})</summary>${done.map(card).join('')}</details>`:'');
if(!countEl)return;
const dateNote=st.date?(st.date==='later'?' · closing later':` · closing ${M[day(st.date).getMonth()]} ${day(st.date).getDate()}`):'';
countEl.textContent=`Showing ${rows.length} of ${mine.length}${dateNote}`;
};
const all=()=>{drawStrip();drawBar();draw()};
document.addEventListener('click',e=>{
const t=e.target.closest('[data-t]'),p=e.target.closest('[data-p]'),k=e.target.closest('.chip[data-k]'),dy=e.target.closest('.day.has');
if(t){const v=t.dataset.t;st.topics.has(v)?st.topics.delete(v):st.topics.add(v);save();all()}
else if(p){st.place=p.dataset.p;save();all()}
else if(k){st.kind=k.dataset.k;save();all()}
else if(dy){st.date=st.date===dy.dataset.k?'':dy.dataset.k;all();listEl.scrollIntoView({behavior:'smooth',block:'start'})}
});
document.getElementById('q')?.addEventListener('input',e=>{st.q=e.target.value;draw()});
const reset=()=>{st.topics.clear();st.place='All';st.kind='All';st.q='';st.date='';document.getElementById('q').value='';save();all()};
document.getElementById('clear')?.addEventListener('click',reset);
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(drawStrip,120)});
all();
// Old links to one card (…/#copper) now open that item's page.
const goTo=()=>{const id=decodeURIComponent(location.hash.slice(1));if(items.some(x=>x.id===id))location.replace(root+'item/?id='+id)};
window.addEventListener('hashchange',goTo);
goTo();
}
