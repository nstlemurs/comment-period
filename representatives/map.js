// Wide screens: numbers sit on the map; hover opens a card over it, click keeps it open.
// Phones: the menu and card only (CSS hides the map).
const pick=document.getElementById('state'),card=document.getElementById('statecard'),map=document.getElementById('usmap'),nums=document.getElementById('mapnum');
let chosen='',shown='',num='house';
// too small to label in place: boxed off the coast, in this order so the leader lines stay apart
const SMALL=['Vermont','New Hampshire','Massachusetts','Rhode Island','Connecticut','New Jersey','Delaware','Maryland'];
const el=(tag,attrs,state,text)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in attrs)e.setAttribute(k,attrs[k]);
  if(state)e.dataset.state=state;
  if(text!==undefined)e.textContent=text;
  map.append(e);return e;
};
const place=()=>{
  const [,px,py]=LABELS[shown]||[];
  if(!shown||!map.clientWidth){card.style.left=card.style.top='';return}
  const k=map.clientWidth/map.viewBox.baseVal.width,x=px*k,y=py*k,w=card.offsetWidth,h=card.offsetHeight;
  card.style.left=Math.max(0,x+28+w>map.clientWidth?x-28-w:x+28)+'px';
  card.style.top=Math.max(0,Math.min(y-h/2,map.clientHeight-h))+'px';
};
const show=name=>{
  const s=STATES[name];
  shown=s?name:'';
  for(const e of map.querySelectorAll('[data-state]'))e.classList.toggle('on',e.dataset.state===shown);
  card.classList.toggle('empty',!s);
  card.classList.toggle('kept',!!s&&name===chosen);
  if(!s){card.innerHTML='<p>Choose a state to see how many people represent it.</p>';return}
  const row=(n,l)=>`<li><b>${n}</b> ${l}</li>`;
  card.innerHTML=`<button type="button" class="shut" aria-label="Close">×</button><h4>${name}</h4><h5>In Congress</h5><ul>${row(2,'U.S. senators')}${row(s.house,s.house===1?'U.S. representative':'U.S. representatives')}</ul><h5>In the state legislature</h5>`
    +`<ul>${row(s.upper,'state senators')}${s.lower?row(s.lower,s.lowerName):''}</ul>`+(s.note?`<p>${s.note}</p>`:'')
    +`<a class="btn sm" href="${s.find||'https://www.usa.gov/elected-officials'}">Find your state legislators${ic('ext','go')}</a>`;
  place();
};
const choose=name=>{chosen=name;pick.value=name;show(name)};

for(const name in STATES)pick.add(new Option(name,name));
for(const name in SHAPES)el('path',{d:SHAPES[name],...(STATES[name]?{}:{class:'off'})},STATES[name]&&name);
const values=[];
const label=(name,x,y,cls,text)=>el('text',{x,y,class:cls},name,text);
for(const name in LABELS){
  if(SMALL.includes(name))continue;
  const [ab,x,y]=LABELS[name];
  label(name,x,y-8,'ab',ab);
  values.push([name,label(name,x,y+8,'num')]);
}
SMALL.forEach((name,i)=>{
  const [ab,x,y]=LABELS[name],row=150+i*30;
  el('line',{x1:x,y1:y,x2:968,y2:row});
  el('rect',{x:968,y:row-13,width:70,height:26,rx:5},name);
  label(name,988,row,'ab',ab);
  values.push([name,label(name,1020,row,'num')]);
});
const fill=()=>{
  for(const [name,t] of values)t.textContent=STATES[name][num]??'–';
  for(const b of nums.children)b.setAttribute('aria-pressed',b.dataset.num===num);
};

nums.addEventListener('click',e=>{const b=e.target.closest('[data-num]');if(b){num=b.dataset.num;fill()}});
pick.addEventListener('change',()=>choose(pick.value));
// a kept card stays put, so the pointer can cross other states to reach its button
map.addEventListener('pointerover',e=>{const n=e.target.dataset.state;if(n&&!chosen)show(n)});
map.addEventListener('pointerleave',e=>{if(!chosen&&!card.contains(e.relatedTarget))show('')});
map.addEventListener('click',e=>{const n=e.target.dataset.state;if(n)choose(n===chosen?'':n)});
card.addEventListener('click',e=>{if(e.target.closest('.shut'))choose('')});
addEventListener('keydown',e=>{if(e.key==='Escape'&&chosen)choose('')});
addEventListener('resize',place);
fill();
show('');
