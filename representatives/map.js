// Desktop: hover previews a state, click keeps it. Phones: the menu only (CSS hides the map).
const pick=document.getElementById('state'),card=document.getElementById('statecard'),map=document.getElementById('usmap');
let chosen='';
const show=name=>{
  const s=STATES[name];
  if(!s){card.innerHTML='<p>Choose a state to see how many people represent it.</p>';return}
  const row=(n,l)=>`<li><b>${n}</b> ${l}</li>`;
  card.innerHTML=`<h4>${name}</h4><h5>In Congress</h5><ul>${row(2,'U.S. senators')}${row(s.house,s.house===1?'U.S. representative':'U.S. representatives')}</ul><h5>In the state legislature</h5>`
    +(s.upper?`<ul>${row(s.upper,'state senators')}${row(s.lower,s.lowerName)}</ul><p>${s.note||''}</p>`:'<p>Seat counts for this state are being added.</p>')
    +`<a class="btn sm" href="${s.find||'https://www.usa.gov/elected-officials'}">Find your state legislators${ic('ext','go')}</a>`;
};
const mark=name=>{for(const p of map.children)p.classList.toggle('on',p.dataset.state===name)};
const choose=name=>{chosen=name;pick.value=name;mark(name);show(name)};
for(const name in STATES)pick.add(new Option(name,name));
for(const name in SHAPES){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',SHAPES[name]);
  if(STATES[name])p.dataset.state=name;else p.classList.add('off');
  map.append(p);
}
pick.addEventListener('change',()=>choose(pick.value));
map.addEventListener('pointerover',e=>{if(e.target.dataset.state)show(e.target.dataset.state)});
map.addEventListener('pointerleave',()=>show(chosen));
map.addEventListener('click',e=>{if(e.target.dataset.state)choose(e.target.dataset.state)});
show('');
