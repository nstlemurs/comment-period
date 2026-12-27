// Cards, filters and the closing-dates chart, for the Open now page (body data-page="open")
// and the Closed page (data-page="closed", data-root="../"). Card data is in items.js.
{
const page=document.body.dataset.page||'open',root=document.body.dataset.root||'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=new Date();today.setHours(0,0,0,0);
const left=it=>{const n=Math.round((day(it.due)-today)/864e5);return it.closedEarly&&n>=0?-1:n};
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Open now lists bills and laws, and comment periods that haven't closed. Closed lists the rest, newest first.
const isOpen=it=>it.kind!=='comment'||left(it)>=0;
const mine=items.filter(it=>(page==='closed')!==isOpen(it));
const st={topics:new Set(),place:'All',kind:'All',q:'',date:''};
try{const s=JSON.parse(localStorage.getItem('pd-filters')||'null');if(s){st.topics=new Set(s.topics||[]);st.place=s.place||'All';st.kind=s.kind||'All'}}catch(e){}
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
topicsEl.innerHTML=Object.entries(T).map(([k,v])=>`<button type="button" class="chip" data-t="${k}" aria-pressed="${st.topics.has(k)}">${v}</button>`).join('');
placesEl.innerHTML=['All','Federal','Arizona','California'].map(p=>`<button type="button" class="chip" data-p="${p}" aria-pressed="${st.place===p}">${p}</button>`).join('');
if(kindsEl)kindsEl.innerHTML=[['All','All'],['comment','Comment periods'],['law','Bills & laws']].map(([k,v])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${st.kind===k}">${v}</button>`).join('');
};
const dueText=it=>{const d=day(it.due);return it.dueBy||`${M[d.getMonth()]} ${d.getDate()}`};
const weigh=it=>{
const h=it.how,steps=[],closed=it.kind!=='law'&&left(it)<0;
const li=x=>`<li><div>${x}</div></li>`;
const reps=`<br><a class="btn" href="${root}representatives/">${ic('phone')}Find your members of Congress</a>`;
if(h.via==='congress'){
steps.push(li(`<b>Tell your senators and representative what you think.</b> Congress passed this law and can amend it.<br><a class="cta" href="${root}representatives/">${ic('phone')}Find your members of Congress${ic('next','go')}</a>`));
steps.push(li(`Agencies will now write rules to carry it out. Those open for comment will be listed here.`));
}else if(closed){
steps.push(li(`<b>This comment period has ended.</b><br>${esc(it.next||'The agency now reviews the comments before it makes a final decision.')}`));
steps.push(li(`You can still tell your members of Congress, who oversee federal agencies.${reps}`));
}else{
let a=`<b>Send your comment to ${esc(h.to)} by ${esc(dueText(it))}.</b>`;
if(h.via==='regs')a+=`<br><a class="cta" href="${esc(h.url)}">${ic('bubble')}Comment on Regulations.gov${ic('ext','go')}</a>`;
if(h.via==='portal')a+=`<br><a class="cta" href="${esc(h.url)}">${ic('bubble')}${esc(h.label)}${ic('ext','go')}</a>`;
if(h.via==='email')a+=`<div class="addr"><code>${esc(h.email)}</code><button type="button" class="cta" data-copy="${esc(h.email)}">${ic('mail')}<span class="lbl">Copy email address</span></button></div>`;
if(h.post)a+=`<div class="fine" style="margin-top:8px">Or mail: ${esc(h.post)}</div>`;
steps.push(li(a));
if(it.tip)steps.push(li(`<b>Tip for your comment.</b> ${esc(it.tip)}`));
if(it.say){const t=esc(it.say).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');steps.push(li(`<b>Not sure what to write?</b> Start from our draft and make it yours. As <a href="https://www.epa.gov/dockets/commenting-epa-dockets">EPA puts it</a>, “one well-supported comment is often more informative to the agency than a thousand form letters.”<details class="say"><summary>Show the draft</summary><div class="txt">${t}</div><button type="button" class="btn" data-copy="${esc(it.say)}">${ic('copy')}<span class="lbl">Copy the draft</span></button><p class="fine">${it.say.includes('[')?'Fill in the parts in brackets, and change the wording if you can.':'Add your own experience or change the wording if you can.'} Agencies often count comments copied from the same template as a single comment, according to the <a href="https://envirodatagov.org/how-to-write-effective-public-comments/">Environmental Data &amp; Governance Initiative</a>. Comments are usually published, often with your name, so leave out anything you don’t want public.</p>${it.sayref?`<p class="fine">Sources for this draft: ${it.sayref.map(([l,u])=>`<a href="${esc(u)}">${esc(l)}</a>`).join('; ')}.</p>`:''}</details>`))}
(it.pre||[]).forEach(([org,stance,url,note])=>steps.push(li(`Want a starting draft? ${esc(org)}, which ${esc(stance)}, has a pre-written comment. <span class="fine">${esc(note)}</span><br><a class="btn" href="${esc(url)}">${ic('draft')}${esc(org)}’s draft comment${ic('ext','go')}</a>`)));
steps.push(li(`Also tell your members of Congress, who oversee federal agencies.${reps}`));
}
return `<div class="weigh${closed?' closed':''}"><h3>${closed?'Comment period closed':'Take action'}</h3><p class="dec">Decided by <b>${esc(it.decides)}</b>. ${esc(it.stage)}</p><ol class="steps">${steps.join('')}</ol></div>`;
};
const card=it=>{
const n=left(it),d=day(it.due),isLaw=it.kind==='law';
const when=isLaw?`<div class="mo">Signed</div><div class="dd">${M[d.getMonth()]} ${d.getDate()}</div><div class="left">Now law</div>`:`<div class="mo">${n<0?'Closed':'Closes'} ${M[d.getMonth()]}</div><div class="dd">${d.getDate()}</div><div class="left${n<=3&&n>=0?' soon':''}">${n<0?'Comment period ended':n===0?'Closes today':n===1?'1 day left':n+' days left'}</div>${it.dueNote&&n>=0?`<small>${esc(it.dueNote)}</small>`:''}`;
const tags=`<span class="p ${it.place}">${it.place}</span>${it.also?`<span>${esc(it.also)}</span>`:''}<span class="kd">${isLaw?'Law':'Comment period'}</span>${it.topics.map(t=>`<span>${T[t]}</span>`).join('')}`;
const facts=it.facts.map(([f,s])=>`<li>${esc(f)} <span class="s">${esc(s)}</span></li>`).join('');
const pos=it.pos.map(([s,w,t,u])=>`<li><span class="st ${s.split(' ')[0]}">${s==='Concerns'?'Raised concerns':esc(s)}</span><span><b>${u?`<a href="${esc(u)}">${esc(w)}</a>`:esc(w)}</b> · ${esc(t)}</span></li>`).join('');
const docs=it.docs.map(([l,u])=>`<a href="${esc(u)}">${ic('doc')}${esc(l)}</a>`).join('');
return `<article class="note ${it.place}" id="${it.id}"><div class="when">${when}</div><div><div class="meta">${tags}</div><h2>${esc(it.title)}</h2><p class="off">${esc(it.off)}</p>${it.ref?`<p class="ref">${esc(it.ref[0])} <b>${esc(it.ref[1])}</b></p>`:''}${it.stand?`<p class="stand ${it.stand[0]}"><b>${it.stand[0]==='oppose'?'We oppose':'We support'}</b><span>${esc(it.stand[1])}</span></p>`:''}${it.explain?it.explain.map(([h,ps])=>`<h3>${esc(h)}</h3>${ps.map(x=>`<p>${esc(x)}</p>`).join('')}`).join(''):`<p>${esc(it.sum)}</p>`}${weigh(it)}${it.hearing&&left(it)>=0?`<div class="weigh"><h3>Speak at the public meeting</h3><p>${esc(it.hearing.when)}</p><p><a class="btn" href="${esc(it.hearing.signup)}">Sign up to attend${ic('ext','go')}</a></p><p class="fine">${esc(it.hearing.help)}</p></div>`:''}<div class="cols"><div><h3>Key facts</h3><ul class="facts">${facts}</ul>${it.review?`<p class="fine">${esc(it.review)}</p>`:''}</div><div><h3>Who stands where</h3><ul class="pos">${pos}</ul></div></div><div class="docs"><span>Official documents</span>${docs}</div></div></article>`;
};
const listEl=document.getElementById('list'),countEl=document.getElementById('count');
const draw=()=>{
const q=st.q.trim().toLowerCase();
const rows=mine.filter(it=>(!st.topics.size||it.topics.some(t=>st.topics.has(t)))&&(st.place==='All'||it.place===st.place)&&(!kindsEl||st.kind==='All'||it.kind===st.kind)&&(!st.date||(st.date==='later'?it.kind==='comment'&&left(it)>maxD:it.due===st.date&&it.kind==='comment'))&&(!q||[it.title,it.off,it.decides,it.sum,it.also||''].join(' ').toLowerCase().includes(q)))
.sort((a,b)=>{const ca=a.kind==='comment'&&left(a)>=0,cb=b.kind==='comment'&&left(b)>=0;if(ca!==cb)return ca?-1:1;return ca?left(a)-left(b):left(b)-left(a)});
const nc=page==='open'?items.filter(it=>!isOpen(it)).length:0;
listEl.innerHTML=(rows.length?rows.map(card).join(''):'<p class="empty">Nothing matches these filters. Try fewer topics, or clear filters.</p>')+(nc?`<p class="toclosed">${nc===1?'1 comment period has':nc+' comment periods have'} closed. <a href="${root}closed/">See closed comment periods</a></p>`:'');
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
document.getElementById('q').addEventListener('input',e=>{st.q=e.target.value;draw()});
const reset=()=>{st.topics.clear();st.place='All';st.kind='All';st.q='';st.date='';document.getElementById('q').value='';save();all()};
document.getElementById('clear').addEventListener('click',reset);
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(drawStrip,120)});
all();
// A link to one card (…/#copper): if it belongs on the other page, go there; clear any saved filters hiding it, then scroll to it.
const goTo=()=>{const id=decodeURIComponent(location.hash.slice(1)),it=items.find(x=>x.id===id);if(!it)return;
if(!mine.includes(it)){location.replace((page==='closed'?root:root+'closed/')+'#'+id);return}
if(!document.getElementById(id))reset();const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start'})};
window.addEventListener('hashchange',goTo);
goTo();
window.addEventListener('load',()=>{if(location.hash)goTo()});
}
