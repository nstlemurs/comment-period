// Shared by every page: icons and copy buttons.
const I={bubble:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',phone:'<path d="M6.5 3.5h3l1.6 4.2-2.1 1.4a11 11 0 0 0 5.9 5.9l1.4-2.1 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',draft:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',doc:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',ext:'<path d="M8 16 16 8M10 8h6v6"/>',next:'<path d="M5 12h14M13 6l6 6-6 6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'};
Object.assign(I,{
filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
idea:'<path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.9 1.2-.9 2h-5.2c0-.8-.3-1.5-.9-2z"/>',
people:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-3.5 2.7-5.5 5.5-5.500s5 2 5.5 5.500M16 5.5a3 3 0 0 1 0 5.500M17.5 14c1.8.7 2.8 2.5 3 5"/>',
vote:'<path d="M5 12v8h14v-8M3 20h18M8 12V4h8v8M10.5 8l1.3 1.300L14 7"/>',
swap:'<path d="M5 8h13l-3-3M19 16H6l3 3"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
building:'<path d="M3 20h18M5 20V10M10 20V10M14 20V10M19 20V10M3 10l9-6 9 6z"/>',
ask:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M12 8v5M9.5 10.5h5"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.500V21M8.5 21h7"/>',
gavel:'<path d="m9 8 5-5 4 4-5 5zM11.5 9.5 4 17l2.5 2.500L14 12M13 21h8"/>',
scale:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',
search:'<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'});
const INSTAGRAM=''; // paste the account's full link here to show it in every footer
const ic=(n,c)=>`<svg${c?` class="${c}"`:''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
for(const el of document.querySelectorAll('[data-pre]'))el.insertAdjacentHTML('afterbegin',ic(el.dataset.pre));
for(const el of document.querySelectorAll('[data-ic]'))el.insertAdjacentHTML('beforeend',ic(el.dataset.ic,'go'));
const copy=(btn,text)=>{const l=btn.querySelector('.lbl')||btn,done=()=>{l.textContent='Copied'},fail=()=>{l.textContent='Select the text to copy'};try{navigator.clipboard.writeText(text).then(done,fail)}catch(err){fail()}};
document.addEventListener('click',e=>{const cp=e.target.closest('[data-copy]');if(cp)copy(cp,cp.dataset.copy)});

const menu=document.querySelector('.menu');
const setMenu=on=>{menu.setAttribute('aria-expanded',on);menu.closest('nav').classList.toggle('open',on)};
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
if(INSTAGRAM){const s=document.getElementById('social');if(s)s.innerHTML=`<a href="${INSTAGRAM}">Follow us on Instagram</a>`}
// How decisions get made: each step folds, with its own icon. The first one starts open.
for(const track of document.querySelectorAll('.track'))[...track.children].forEach((li,i)=>{
const what=li.querySelector('.what'),title=what.querySelector('b'),d=document.createElement('details');
d.className='step';d.open=i===0;
d.innerHTML=`<summary><span class="ico">${ic(li.dataset.icon)}</span><span>${i+1}. ${title.innerHTML}${li.classList.contains('act')?'<span class="mv">Your move</span>':''}</span></summary>`;
title.remove();d.append(...li.children);li.append(d);
});
