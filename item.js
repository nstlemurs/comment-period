// One item's page (item/?id=…). Items without the plain-language fields fall back to their summary and facts.
{
const id=new URLSearchParams(location.search).get('id'),it=items.find(x=>x.id===id),el=document.getElementById('item');
if(!it){el.innerHTML=`<h1>We couldn’t find that item</h1><p><a href="${root}">See what’s open now</a></p>`}
else{
const name=it.headline||it.title,closed=it.kind==='comment'&&left(it)<0;
document.title=name+' | Comment Period';
const link=([n,u])=>`<a href="${esc(u)}">${esc(n)}</a>`;
const li=([f,s])=>`<li>${esc(f)} <span class="s">${esc(s)}</span></li>`;
// Questions and answers: written for the item, or built from its explainer, or from its summary and facts.
const qa=it.qa||it.explain||[['What is this about?',[it.sum]]];
const answers=qa.map(([h,ps,src,list],i)=>`<details class="fold qa"${i?'':' open'}><summary><h2>${esc(h)}</h2></summary>${ps.map(x=>`<p>${esc(x)}</p>`).join('')}${list?`<ul>${list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${src?`<p class="fine">Source: ${src.map(link).join(', ')}</p>`:''}</details>`).join('')
+(it.qa?'':`<details class="fold qa"><summary><h2>What should I know?</h2></summary><ul class="facts">${it.facts.map(li).join('')}</ul></details>`);
const fold=(title,body)=>`<details class="fold"><summary>${title}</summary>${body}</details>`;
const reply=closed?`<div class="answer"><h2>The agency’s answer</h2>${it.answer?it.answer.text.map(x=>`<p>${esc(x)}</p>`).join('')+`<p class="fine">Source: ${sources(it.answer.src)}</p>`:'<p><b>No answer yet.</b> We will add what the agency decides, and what it says about the main concerns.</p>'}</div>`:'';
const pos=it.pos.map(([s,w,t,u])=>`<li><span class="st ${s.split(' ')[0]}">${s==='Concerns'?'Raised concerns':esc(s)}</span><span><b>${u?link([w,u]):esc(w)}</b> · ${esc(t)}</span></li>`).join('');
const n=left(it),d=day(it.due);
const full=`${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]}, ${['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
const due=it.kind==='law'?`<b>Signed into law ${full}</b>`:closed?`<b>Comments closed ${full}</b>`:`<b>Comments close ${full}</b><span>${n===0?'Closes today':n===1?'1 day left':n+' days left'}${it.dueBy?` · by ${esc(it.dueBy)}`:''}</span>`;
el.innerHTML=`<p class="back"><a href="${root}${closed||it.kind==='law'?'closed/':''}">← All ${closed||it.kind==='law'?'closed':'open'} items</a></p>
<article class="item ${it.place}">
<div class="meta">${tagsFor(it)}</div>
<h1>${esc(name)}</h1>
<p class="due${!closed&&n<=7&&it.kind!=='law'?' soon':''}">${due}</p>
${standBox(it)}
${outcomeBox(it.outcome)}
${reply}
${closed?'':`<a class="cta jump" href="#act">${ic(it.kind==='law'?'phone':'bubble')}${it.kind==='law'?'Tell Congress':'How to comment'}${ic('next','go down')}</a>`}
${answers}
<section id="act">${weigh(it)}${hearingBox(it)}</section>
${it.qa?fold('More facts',`<ul class="facts">${it.facts.map(li).join('')}</ul>`):''}
${fold('Who has weighed in?',`<ul class="pos">${pos}</ul>`)}
${fold('Official documents',`<div class="docs">${it.docs.map(([n,u])=>`<a href="${esc(u)}">${ic('doc')}${esc(n)}</a>`).join('')}</div>`)}
${topicsFor(it)}
<p class="fine">${it.ref?`${esc(it.ref[0])} <b>${esc(it.ref[1])}</b>. `:''}Official name: ${esc(it.off)}.${it.review?' '+esc(it.review):''}</p>
</article>`;
}
}
