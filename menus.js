/* Barra de menús, estantería de herramientas (Q) e índice ocultable (B). Se carga después de app-ui.js */
(()=>{
const bar=$('#bar'),rail=$('#rail'),view=$('#view');
let st={tools:true,index:true,names:false};try{Object.assign(st,JSON.parse(localStorage.getItem('tablon-menus')))}catch{}
const keep=()=>{try{localStorage.setItem('tablon-menus',JSON.stringify(st))}catch{}};
const make=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const button=(html,fn,parent)=>{const b=make('button','',html);b.type='button';b.onclick=e=>{e.stopPropagation();b.blur();closeAll();fn()};parent?.appendChild(b);return b};
const closeAll=()=>bar.querySelectorAll('details[open]').forEach(d=>d.open=false);
const inv=k=>()=>rail.querySelector(`[data-inv="${k}"]`)?.click();
const RESEARCH=[['book','📓 Cuaderno (J)'],['cap','✂️ Recortar juego (R)'],['scan','⌨️ Transcribir (T)'],['rec','🎙️ Dictáfono (V)'],['tangle','🧶 Enredo rápido (H)'],['snd','🔊 Sonido polaroid']];
const TYPES=[['nota','📝 Nota'],['personaje','🪪 Personaje'],['ubicacion','📍 Ubicación'],['pista','🔎 Pista'],['testimonio','💬 Testimonio'],['evento','⏰ Evento'],['sospechoso','🕵️ Sospechoso'],['imagen','🖼️ Imagen'],['zona','▭ Zona']];

/* ---- barra superior: se reagrupan los botones originales, que conservan su función ---- */
function menu(name){
  const d=make('details','mb',`<summary>${name}</summary><div class="drop"></div>`);
  d.addEventListener('toggle',()=>{if(d.open)bar.querySelectorAll('details[open]').forEach(o=>{if(o!==d)o.open=false})});
  d.firstChild.addEventListener('pointerenter',()=>{if(bar.querySelector('details[open]')&&!d.open){closeAll();d.open=true}});
  return d;
}
let menus=null;
function arrange(){
  const file=bar.querySelector('#fileMenu');if(!file)return;
  if(!bar.querySelector('details.mb')){
    const old=[...bar.querySelectorAll(':scope>details:not(#fileMenu):not(.brand-menu)')];
    const align=old.find(d=>d.querySelector('[data-al]')),look=old.find(d=>d.querySelector('#dlgTilt'));
    menus={edit:menu('Editar'),add:menu('Insertar'),view:menu('Ver'),research:menu('Investigar'),help:menu('Ayuda')};
    const [edit,add,see,res,help]=Object.values(menus).map(d=>d.lastChild);
    file.classList.add('mb');
    const q=bar.querySelector('#q');
    bar.querySelector('.brand').after(file,menus.edit,menus.add,menus.view,menus.research,menus.help,q);
    button('↶ Deshacer (Ctrl+Z)',()=>$('#uBtn').click(),edit);button('↷ Rehacer (Ctrl+Y)',()=>$('#rBtn').click(),edit);
    if(align){edit.append(...align.querySelector('.drop').childNodes);align.remove()}
    TYPES.forEach(([t,label])=>button(label,()=>{if(mode!=='tablon'){mode='tablon';renderAll()}const[x,y]=center();add_(t,x,y)},add));
    const grp=bar.querySelector('.grp');
    if(grp){
      const picker=make('details','mb view-picker');
      const active=grp.querySelector('button.on')||grp.querySelector('button');
      const summary=make('summary','',active?.textContent||'Vista');
      const drop=make('div','drop');
      [...grp.querySelectorAll('button')].forEach(b=>{
        b.addEventListener('click',()=>{summary.textContent=b.textContent;closeAll()});
        drop.appendChild(b);
      });
      picker.append(summary,drop);file.after(picker);grp.remove();
    }
    button('🗂 Mostrar u ocultar índice (B)',()=>flip('index'),see);
    button('🧩 Mostrar u ocultar herramientas (Q)',()=>flip('tools'),see);
    button('⇄ Cambiar índice (I)',inv('idx'),see);
    const theme=bar.querySelector('#theme');if(theme)see.appendChild(theme);
    see.appendChild(make('hr',''));
    if(look){see.append(...look.querySelector('.drop').childNodes);look.remove()}
    RESEARCH.forEach(([k,label])=>button(label,inv(k),res));res.appendChild(make('hr',''));
    const h=bar.querySelector('#helpBtn');if(h)help.appendChild(h);
  }
  /* cualquier otro botón que se añada a la barra (hipótesis, tareas, referencias…) va a Investigar */
  bar.querySelectorAll(':scope>button').forEach(b=>menus.research.lastChild.appendChild(b));
}
const add_=add;
new MutationObserver(arrange).observe(bar,{childList:true});
bar.addEventListener('click',e=>{if(e.target.closest('.drop button:not([data-al]):not([data-fcolor])'))setTimeout(closeAll)});
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#bar'))closeAll()},true);

/* ---- estantería de herramientas ---- */
const shelf=make('div','mb-shelf');shelf.setAttribute('role','toolbar');shelf.setAttribute('aria-label','Herramientas de investigación');
['pointerdown','mousedown','dblclick','contextmenu','wheel','click'].forEach(t=>shelf.addEventListener(t,e=>e.stopPropagation()));
const tool=(label,fn)=>{const b=button(label,fn,shelf);b.title=label.replace(/^\S+ /,'');return b};
const names=tool('↔ Mostrar nombres',()=>{st.names=!st.names;keep();paint()});
RESEARCH.forEach(([k,label])=>tool(label,inv(k)));
const threads=$('.thread-bar');
if(threads){
  [...threads.querySelectorAll('button')].forEach(b=>{b.title||=b.textContent.replace(/^\S+ /,'');shelf.appendChild(b)});
  threads.hidden=true;
  const red=[...shelf.children].find(b=>b.textContent.includes('Seguir'));if(red)red.textContent='➤ Seguir un hilo';
}
tool('✕ Ocultar (Q)',()=>flip('tools'));
view.appendChild(shelf);
const tabs=make('div','mb-tabs');view.appendChild(tabs);
tabs.addEventListener('dblclick',e=>e.stopPropagation());
const tabI=button('🗂 Índice (B)',()=>flip('index'),tabs),tabT=button('🧩 Herramientas (Q)',()=>flip('tools'),tabs);

function paint(){
  shelf.hidden=!st.tools;shelf.classList.toggle('names',st.names);names.setAttribute('aria-pressed',st.names);
  rail.classList.toggle('mb-off',!st.index);tabI.hidden=st.index;tabT.hidden=st.tools;
}
function flip(k){st[k]=!st[k];keep();paint();wires()}
addEventListener('keydown',e=>{
  if(e.key==='Escape')closeAll();
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  const k={q:'tools',b:'index'}[e.key.toLowerCase()];
  if(k){e.preventDefault();flip(k)}
});
arrange();paint();
})();
