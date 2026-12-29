(()=>{
const view=document.querySelector('#view'),pts=new Map();
let pan=null,pinch=null;
const bg=t=>t===view||t.id==='world'||t.matches?.('svg.l');
const two=()=>{const[a,b]=[...pts.values()],r=view.getBoundingClientRect();
  return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2-r.left,y:(a.y+b.y)/2-r.top}};
addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!view.contains(e.target)||e.target.closest('.hud,.pz-rack,.pz-toggle'))return;
  if(e.isPrimary)pts.clear();
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){
    dispatchEvent(new PointerEvent('pointerup'));
    pan=null;pinch=two();e.stopPropagation();
  }else if(bg(e.target)&&!view.classList.contains('zone-draw')){
    e.stopPropagation();
    pan={id:e.pointerId,t:e.target,x:e.clientX,y:e.clientY,vx:V.x,vy:V.y,moved:false};
  }
},true);
addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size>1){
    const n=two();
    V.x+=n.x-pinch.x;V.y+=n.y-pinch.y;
    zoomAt(n.d/pinch.d,n.x,n.y);applyCamera();pinch=n;e.stopPropagation();
  }else if(pan&&pan.id===e.pointerId){
    const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
    if(Math.hypot(dx,dy)>8)pan.moved=true;
    if(pan.moved){V.x=pan.vx+dx;V.y=pan.vy+dy;applyCamera()}
  }
},true);
const end=e=>{
  if(!e.isTrusted||!pts.delete(e.pointerId))return;
  if(pinch){if(pts.size<2){pinch=null;save()}return}
  if(pan&&pan.id===e.pointerId){
    const p=pan;pan=null;
    if(p.moved)save();
    else if(e.type==='pointerup'){
      /* un toque en el fondo hace lo mismo que un clic: cerrar y deseleccionar */
      view.onpointerdown({button:0,target:p.t,clientX:p.x,clientY:p.y,preventDefault(){},stopPropagation(){}});
      dispatchEvent(new PointerEvent('pointerup',{clientX:p.x,clientY:p.y}));
    }
  }
};
addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);

const b=document.createElement('button');
b.type='button';b.className='m-only';b.textContent='☰';b.title='Mostrar u ocultar el índice';
b.onclick=()=>{const on=document.body.classList.toggle('m-idx');
  if(on)document.querySelector('#rail').classList.remove('mb-off')};
document.querySelector('#hud').prepend(b);

/* En el APK, las descargas se guardan en la carpeta Descargas */
if(window.Android){
  const blobs=new Map(),make=URL.createObjectURL.bind(URL);
  URL.createObjectURL=o=>{const u=make(o);blobs.set(u,o);return u};
  const click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    const blob=this.download&&blobs.get(this.href);
    if(!blob)return click.call(this);
    const name=this.download,r=new FileReader();
    r.onload=()=>Android.save(name,r.result.split(',')[1]||'');
    r.readAsDataURL(blob);
  };
}
})();
