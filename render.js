// Shared by the list pages and the item page: dates, the "Take action" panel and the item lists.
const root=document.body.dataset.root||'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=new Date();today.setHours(0,0,0,0);
const left=it=>{const n=Math.round((day(it.due)-today)/864e5);return it.closedEarly&&n>=0?-1:n};
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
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
if(h.via==='portal'&&it.ref)a+=`<div class="fine" style="margin-top:8px">Search there for ${esc(it.ref[1])}</div>`;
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
const hearingBox=it=>it.hearing&&left(it)>=0?`<div class="weigh"><h3>Speak at the public meeting</h3><p>${esc(it.hearing.when)}</p><p><a class="btn" href="${esc(it.hearing.signup)}">Sign up to attend${ic('ext','go')}</a></p><p class="fine">${esc(it.hearing.help)}</p></div>`:'';
const tagsFor=it=>`<span class="p ${it.place}">${it.place}</span>${it.also?`<span>${esc(it.also)}</span>`:''}<span class="kd">${it.kind==='law'?'Law':'Comment period'}</span>${it.topics.map(t=>`<span>${T[t]}</span>`).join('')}`;
const standBox=it=>it.stand?`<p class="stand ${it.stand[0]}"><b>${it.stand[0]==='oppose'?'We oppose':'We support'}</b><span>${esc(it.stand[1])}</span></p>`:'';
const whenBox=it=>{const n=left(it),d=day(it.due);return it.kind==='law'?`<div class="mo">Signed</div><div class="dd">${M[d.getMonth()]} ${d.getDate()}</div><div class="left">Now law</div>`:`<div class="mo">${n<0?'Closed':'Closes'} ${M[d.getMonth()]}</div><div class="dd">${d.getDate()}</div><div class="left${n<=3&&n>=0?' soon':''}">${n<0?'Comment period ended':n===0?'Closes today':n===1?'1 day left':n+' days left'}</div>${it.dueNote&&n>=0?`<small>${esc(it.dueNote)}</small>`:''}`};
