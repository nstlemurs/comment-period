// One item's page (item/?id=…). Items without the plain-language fields fall back to their summary and facts.
{
const id=new URLSearchParams(location.search).get('id'),it=items.find(x=>x.id===id),el=document.getElementById('item');
if(!it){el.innerHTML=`<h1>We couldn’t find that item</h1><p><a href="${root}">See what’s open now</a></p>`}
else{
const name=it.headline||it.title,d=day(it.due),closed=it.kind==='comment'&&left(it)<0;
document.title=name+' | Comment Period';
const l=it.lines||{what:it.sum,where:it.also?`${it.place} (${it.also})`:it.place};
const when=it.kind==='law'?`Signed into law ${M[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}.`:closed?`Comments closed ${M[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}.`:(l.when||`Send your comment by ${dueText(it)}, ${d.getFullYear()}.`);
const lines=[['What',l.what],['Where',l.where],['How big',l.size],['By when',when]].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
const src=it.pointsurl||(it.docs[0]||[])[1];
const li=([t,s])=>`<li>${esc(t)} <span class="s">${esc(s)}</span></li>`;
const pts=it.points||it.facts.slice(0,5);
const fold=(title,body)=>body?`<details class="fold"><summary>${title}</summary>${body}</details>`:'';
const more=it.explain?it.explain.map(([h,ps])=>`<h3>${esc(h)}</h3>${ps.map(x=>`<p>${esc(x)}</p>`).join('')}`).join(''):'';
const facts=it.points?it.facts:it.facts.slice(5);
const pos=it.pos.map(([s,w,t,u])=>`<li><span class="st ${s.split(' ')[0]}">${s==='Concerns'?'Raised concerns':esc(s)}</span><span><b>${u?`<a href="${esc(u)}">${esc(w)}</a>`:esc(w)}</b> · ${esc(t)}</span></li>`).join('');
el.innerHTML=`<p class="back"><a href="${root}${closed?'closed/':''}">← All ${closed?'closed':'open'} items</a></p>
<article class="item note ${it.place}">
<div class="head"><div class="meta">${tagsFor(it)}</div><h1>${esc(name)}</h1>${standBox(it)}
<dl class="lines">${lines}</dl>
${it.ask&&!closed?`<div class="ask"><b>What to ask for</b><p>${esc(it.ask)}</p></div>`:''}</div>
<aside><div class="when">${whenBox(it)}</div>${weigh(it)}${hearingBox(it)}</aside>
<div class="body">
<h2>${it.points&&!closed?'Points you can make':'Key facts'}</h2>
<ul class="points">${pts.map(li).join('')}</ul>
${src?`<p class="fine">Check these against the <a href="${esc(src)}">official document</a>.</p>`:''}
${fold('More about this',more)}
${fold(it.points?'Background facts':'More facts',facts.length?`<ul class="facts">${facts.map(li).join('')}</ul>`:'')}
${fold('Who stands where',`<ul class="pos">${pos}</ul>`)}
${fold('Official documents',`<div class="docs">${it.docs.map(([n,u])=>`<a href="${esc(u)}">${ic('doc')}${esc(n)}</a>`).join('')}</div>`)}
<p class="fine">${it.ref?`${esc(it.ref[0])} <b>${esc(it.ref[1])}</b>. `:''}Official name: ${esc(it.off)}.${it.review?' '+esc(it.review):''}</p>
</div>
</article>`;
}
}
