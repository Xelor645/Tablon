
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const normKey=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const makeHandleFromTitle=title=>normKey(title);
const makeRefKey=raw=>String(raw||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,'');

const getThemeCardDefaultColor=()=>document.body.classList.contains('light')?'#ffffff':'#2b2b32';
const getThemeBorderDefaultColor=()=>document.body.classList.contains('light')?'#dedbd2':'#383842';

const DEFAULT_LINK_COLOR='#9c5a74';
const DEFAULT_LINK_SHAPE='straight';
const DEFAULT_ARROW_STYLE='round';
const DEFAULT_OVERLAP_MODE='detourOrbit';
const DEFAULT_ENDPOINT_MODE='none';
const DEFAULT_PIN_GAP=26;

const GROUP_FONTS=[
  ['system','Por defecto del sistema','Inter,"Segoe UI Variable","Segoe UI",system-ui,sans-serif'],
  ['serif','Editorial / Clásica','Georgia,"Times New Roman",serif'],
  ['mono','Técnica / Monoespaciada','ui-monospace,SFMono-Regular,Menlo,Consolas,monospace'],
  ['display','Cartel / Impacto','"Arial Black","Impact",system-ui,sans-serif'],
  ['hand','Manuscrita / Diario','"Bradley Hand","Segoe Script","Comic Sans MS",cursive'],
  ['condensed','Compacta / Titular','"Trebuchet MS","Arial Narrow",sans-serif'],
  ['slab','Serif robusta','Rockwell,"Courier New",Georgia,serif'],
  ['grotesk','Geométrica limpia','"Helvetica Neue",Arial,sans-serif'],
  ['playfair','Periódico elegante · Playfair Display','"Playfair Display",serif'],
  ['garamond','Libro antiguo · EB Garamond','"EB Garamond",serif'],
  ['cinzel','Inscripción romana · Cinzel','"Cinzel",serif'],
  ['typewriter','Máquina de escribir · Special Elite','"Special Elite",monospace'],
  ['courier','Informe policial · Courier Prime','"Courier Prime",monospace'],
  ['caveat','Apunte a mano · Caveat','"Caveat",cursive'],
  ['marker','Rotulador · Permanent Marker','"Permanent Marker",cursive'],
  ['bebas','Titular alto · Bebas Neue','"Bebas Neue",sans-serif'],
  ['oswald','Prensa condensada · Oswald','"Oswald",sans-serif'],
  ['montserrat','Moderna · Montserrat','"Montserrat",sans-serif'],
  ['fell','Manuscrito impreso · IM Fell English','"IM Fell English",serif'],
  ['gothic','Gótica · UnifrakturMaguntia','"UnifrakturMaguntia",serif']
];

const DEFAULT_GROUP_STYLE={
  fontKey:'system',
  fontSize:14.5,
  fontWeight:800,
  letterSpacing:0.01,
  transform:'none',
  textColor:'#a48bf5',
  borderColor:'#8b6cef',
  bgColor:'#2a2a31',
  prefixIcon:'🏷️',
  align:'left',
  italic:'normal',
  decoration:'none',
  effect:'none',
  lineHeight:1.2,
  labelGap:8,
  braceShape:'curly',
  braceWidth:2.6,
  braceDash:''
};

function normalizeGroupStyle(grp){
  if(!grp.style || typeof grp.style!=='object')grp.style={};
  const st=grp.style;
  st.fontKey=GROUP_FONTS.some(f=>f[0]===st.fontKey)?st.fontKey:DEFAULT_GROUP_STYLE.fontKey;
  st.fontSize=st.fontSize!=null ? Math.max(11,Math.min(48,+st.fontSize)) : DEFAULT_GROUP_STYLE.fontSize;
  st.fontWeight=st.fontWeight!=null ? +st.fontWeight : DEFAULT_GROUP_STYLE.fontWeight;
  st.letterSpacing=st.letterSpacing!=null ? +st.letterSpacing : DEFAULT_GROUP_STYLE.letterSpacing;
  st.transform=['none','uppercase','capitalize','lowercase'].includes(st.transform)?st.transform:DEFAULT_GROUP_STYLE.transform;
  st.textColor=st.textColor||DEFAULT_GROUP_STYLE.textColor;
  st.borderColor=st.borderColor||DEFAULT_GROUP_STYLE.borderColor;
  st.bgColor=st.bgColor||DEFAULT_GROUP_STYLE.bgColor;
  st.prefixIcon=st.prefixIcon!=null ? String(st.prefixIcon) : DEFAULT_GROUP_STYLE.prefixIcon;
  st.align=['left','center','right'].includes(st.align)?st.align:DEFAULT_GROUP_STYLE.align;
  GROUP_EXTRA.forEach(([k])=>{if(st[k]==null)st[k]=DEFAULT_GROUP_STYLE[k]});
}

const GROUP_EXTRA=[
  ['italic','Cursiva',[['normal','No'],['italic','Sí']]],
  ['decoration','Subrayado',[['none','No'],['underline','Sí']]],
  ['effect','Efecto del texto',[['none','Ninguno'],['shadow','Sombra'],['glow','Resplandor'],['box','Con recuadro']]],
  ['braceShape','Forma de la llave',[['curly','Llave'],['square','Corchete'],['curve','Arco'],['line','Línea simple']]],
  ['braceDash','Trazo de la llave',[['','Continuo'],['9 6','Discontinuo'],['1 6','Punteado']]],
  ['braceWidth','Grosor de la llave',1,7,0.2],
  ['labelGap','Distancia texto–llave',4,40,1],
  ['lineHeight','Interlineado',1,2,0.05]
];
const textFx=st=>st.effect==='shadow'?'text-shadow:2px 2px 3px rgba(0,0,0,.6);':st.effect==='glow'?`text-shadow:0 0 8px ${st.textColor};`:'';

function getGroupFontFamily(fontKey){
  return (GROUP_FONTS.find(f=>f[0]===fontKey)||GROUP_FONTS[0])[2];
}

function formatGroupDisplayTitle(grp){
  normalizeGroupStyle(grp);
  let txt=String(grp.title||'');
  if(grp.style.transform==='uppercase')txt=txt.toUpperCase();
  else if(grp.style.transform==='lowercase')txt=txt.toLowerCase();
  else if(grp.style.transform==='capitalize')txt=txt.replace(/\b\p{L}/gu,c=>c.toUpperCase());
  return txt;
}

function getGroupTitleCss(grp){
  normalizeGroupStyle(grp);
  const st=grp.style;
  return `font-family:${getGroupFontFamily(st.fontKey)};font-size:${st.fontSize}px;font-weight:${st.fontWeight};letter-spacing:${st.letterSpacing}em;color:${st.textColor};text-align:${st.align};font-style:${st.italic};text-decoration:${st.decoration};line-height:${st.lineHeight};${textFx(st)}`;
}

const T={
  nota:['📝','Nota',[]],
  personaje:['🪪','Personaje',['Nombre','Edad','Relación','Trabajo','Alias','Rasgos']],
  ubicacion:['📍','Ubicación',['Dirección','Acceso','Ambiente','Personas vinculadas']],
  pista:['🔎','Pista',['Encontrada en','Fiabilidad','Relación con el caso']],
  testimonio:['💬','Testimonio',['Quién','Fiabilidad','Fecha / contexto','Contradicciones']],
  evento:['⏰','Evento',['Fecha','Qué pasó','Lugar','Relación con los personajes']],
  sospechoso:['🕵️','Sospechoso',['Edad','Coartada','Móvil','Ubicación']],
  imagen:['🖼️','Imagen',['Origen']],
  zona:['▭','Zona',[]]
};
const ICONS=['🗂️','📝','🪪','🕵️','📍','🔎','💬','⏰','🖼️','📌','🔑','🩸','💼','✉️','📷','🚗','🏠','⚠️','❓','✅','❌','⭐','🔥','🧩','🕯️'];
const PHOTO_EMOJIS=['📍','🔍','⚠️','🎯','📌','❓','❗','🔥','💡','🧩','🗝️','📷','💬','👀','⭐','✅','❌','🕒'];
const FONT_SIZES=[[12,'Pequeña (12px)'],[14,'Normal (14px)'],[17,'Grande (17px)'],[22,'Título (22px)'],[28,'Título grande (28px)']];
const ST=['','Confirmado','Dudoso','Descartado','Pendiente'];
const SC={Confirmado:'#2e7d32',Dudoso:'#b7791f',Descartado:'#b3261e',Pendiente:'#6b7280'};

function toLocalDateTimeInput(isoOrMs){
  const dt = new Date(isoOrMs || Date.now());
  if(Number.isNaN(dt.getTime()))return '';
  const pad=n=>String(n).padStart(2,'0');
  return `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function formatDayLabel(isoOrMs){
  const dt = new Date(isoOrMs || Date.now());
  if(Number.isNaN(dt.getTime()))return 'Sin fecha de registro';
  return dt.toLocaleDateString('es-ES',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
}

function formatTimeLabel(isoOrMs){
  const dt = new Date(isoOrMs || Date.now());
  if(Number.isNaN(dt.getTime()))return '';
  return dt.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
}

function ensureRefsMap(){
  if(!S.refs || typeof S.refs!=='object')S.refs={};
  if(!Object.keys(S.refs).length){
    S.refs={
      lugar_desconocido:{category:'lugar',label:'Lugar desconocido'},
      fecha_desconocida:{category:'fecha',label:'Fecha desconocida'},
      personaje_desconocido:{category:'personaje',label:'Personaje desconocido'}
    };
  }
  Object.keys(S.refs).forEach(k=>{
    const entry=S.refs[k];
    if(typeof entry==='string')S.refs[k]={category:'general',label:entry};
    else if(entry && typeof entry==='object'){
      entry.category=entry.category||'general';
      entry.label=String(entry.label??'');
    }
  });
}

function ensureTimelineGroups(){
  if(!Array.isArray(S.timelineGroups)){
    S.timelineGroups=[];
  }
  if(!S.timelineGroups.length && Array.isArray(S.researchZones) && S.researchZones.length){
    S.timelineGroups=S.researchZones.map((z,idx)=>({
      id:z.id||('tg-'+(idx+1)),
      title:z.title||`Grupo ${idx+1}`,
      notes:z.notes||'',
      collapsed:!!z.collapsed,
      style:{...DEFAULT_GROUP_STYLE,...(z.style||{})}
    }));
  }
  S.timelineGroups.forEach(g=>{
    g.collapsed=!!g.collapsed;
    normalizeGroupStyle(g);
  });
}

function getTimelineGroupForItem(item){
  ensureTimelineGroups();
  const gid=item.timelineGroupId || item.researchZoneId || '';
  if(!gid)return null;
  return S.timelineGroups.find(g=>g.id===gid) || null;
}

function toggleGroupCollapsed(groupId){
  ensureTimelineGroups();
  const grp=S.timelineGroups.find(g=>g.id===groupId);
  if(!grp)return;
  grp.collapsed=!grp.collapsed;
  renderAll();
  save();
  toast(grp.collapsed ? `Grupo «${grp.title}» recogido` : `Grupo «${grp.title}» expandido`);
}

function setAllGroupsCollapsed(collapsedState){
  ensureTimelineGroups();
  if(!S.timelineGroups.length)return;
  S.timelineGroups.forEach(g=>{g.collapsed=!!collapsedState});
  renderAll();
  save();
  toast(collapsedState ? 'Todos los grupos recogidos' : 'Todos los grupos expandidos');
}

function getRefEntry(key){
  ensureRefsMap();
  const clean=makeRefKey(key);
  return clean ? S.refs[clean] : null;
}

function setRefValue(key, newValue, category=null){
  ensureRefsMap();
  const clean=makeRefKey(key);
  if(!clean)return null;
  if(!S.refs[clean]){
    S.refs[clean]={category:category||'general',label:String(newValue??'')};
  }else{
    S.refs[clean].label=String(newValue??'');
    if(category)S.refs[clean].category=category;
  }
  return clean;
}

function renameRefKey(oldKey, nextRawKey){
  ensureRefsMap();
  const oldClean=makeRefKey(oldKey);
  const newClean=makeRefKey(nextRawKey);
  if(!oldClean || !newClean || oldClean===newClean)return newClean||oldClean;
  const entry=S.refs[oldClean]||{category:'general',label:''};
  delete S.refs[oldClean];
  S.refs[newClean]=entry;

  const replaceTokenInStr=str=>{
    if(!str)return str;
    return String(str).replace(/\{\{([a-z0-9_]+)\}\}/gi,(m,k)=>makeRefKey(k)===oldClean?`{{${newClean}}}`:m);
  };
  S.items.forEach(it=>{
    it.title=replaceTokenInStr(it.title);
    it.text=replaceTokenInStr(it.text);
    it.when=replaceTokenInStr(it.when);
    it.discoveryNote=replaceTokenInStr(it.discoveryNote);
    it.tags=replaceTokenInStr(it.tags);
    if(Array.isArray(it.fields)){
      it.fields.forEach(f=>{
        f[0]=replaceTokenInStr(f[0]);
        f[1]=replaceTokenInStr(f[1]);
      });
    }
  });
  S.links.forEach(ln=>{
    if(ln.label)ln.label=replaceTokenInStr(ln.label);
  });
  return newClean;
}

function resolveRefTokens(str){
  ensureRefsMap();
  return String(str??'').replace(/\{\{([a-z0-9_]+)\}\}/gi,(m,k)=>{
    const entry=getRefEntry(k);
    return entry ? entry.label : m;
  });
}

function countRefUsages(key){
  const clean=makeRefKey(key);
  if(!clean)return 0;
  let total=0;
  const re=new RegExp(`\\{\\{${clean}\\}\\}`,'i');
  S.items.forEach(it=>{
    const chunks=[it.title,it.text,it.when,it.discoveryNote,it.tags,...(it.fields||[]).flatMap(f=>[f[0],f[1]])];
    chunks.forEach(ch=>{if(ch && re.test(String(ch)))total++;});
  });
  S.links.forEach(ln=>{if(ln.label && re.test(String(ln.label)))total++;});
  return total;
}

function normalizeFieldTuple(f){
  if(!Array.isArray(f))return ['Campo','',false];
  return [String(f[0]??''), String(f[1]??''), !!f[2]];
}
function ensureMediaState(item){
  if(!item)return;
  if(!item.mediaState || typeof item.mediaState!=='object'){
    item.mediaState={
      rotation:0,
      flipX:false,
      flipY:false,
      scale:1,
      blur:0,
      brightness:100,
      saturate:100,
      contrast:100,
      grayscale:0,
      sepia:0,
      layers:[{id:uid(),name:'Capa 1',visible:true,opacity:1,scale:1,offsetX:0,offsetY:0,rotation:0,flipX:false,flipY:false,blendMode:'source-over',strokes:[]}],
      activeLayerId:null
    };
  }
  const ms=item.mediaState;
  ms.rotation=+(ms.rotation||0);
  ms.flipX=!!ms.flipX;
  ms.flipY=!!ms.flipY;
  ms.scale=+(ms.scale||1);
  ms.blur=+(ms.blur||0);
  ms.brightness=ms.brightness==null?100:+ms.brightness;
  ms.saturate=ms.saturate==null?100:+ms.saturate;
  ms.contrast=ms.contrast==null?100:+ms.contrast;
  ms.grayscale=+(ms.grayscale||0);
  ms.sepia=+(ms.sepia||0);
  if(!Array.isArray(ms.layers) || !ms.layers.length){
    ms.layers=[{id:uid(),name:'Capa 1',visible:true,opacity:1,scale:1,offsetX:0,offsetY:0,rotation:0,flipX:false,flipY:false,blendMode:'source-over',strokes:[]}];
  }
  ms.layers.forEach((ly,idx)=>{
    ly.id=ly.id||uid();
    ly.name=ly.name||`Capa ${idx+1}`;
    ly.visible=ly.visible!==false;
    ly.opacity=ly.opacity==null?1:+ly.opacity;
    ly.scale=+(ly.scale||1);
    ly.offsetX=+(ly.offsetX||0);
    ly.offsetY=+(ly.offsetY||0);
    ly.rotation=+(ly.rotation||0);
    ly.flipX=!!ly.flipX;
    ly.flipY=!!ly.flipY;
    ly.blendMode=ly.blendMode||'source-over';
    if(!Array.isArray(ly.strokes))ly.strokes=[];
  });
  if(!ms.activeLayerId || !ms.layers.some(l=>l.id===ms.activeLayerId)){
    ms.activeLayerId=ms.layers[ms.layers.length-1].id;
  }
  if(Array.isArray(item.ann) && item.ann.length && ms.layers[0].strokes.length===0 && (!ms.migratedAnn)){
    item.ann.forEach(a=>ms.layers[0].strokes.push({kind:'ann',data:a}));
    ms.migratedAnn=true;
  }
}
function normalizeItemFields(item){
  if(!item)return;
  item.fields=(item.fields||[]).map(normalizeFieldTuple);
  item.lockImgScale=!!item.lockImgScale;
  item.lockedImgWidth=+(item.lockedImgWidth||180);
  item.createdAt=item.createdAt || new Date().toISOString();
  item.discoveryNote=String(item.discoveryNote??'');
  item.timelineGroupId=String(item.timelineGroupId ?? item.researchZoneId ?? '');
  item.researchZoneId=String(item.researchZoneId ?? '');
  if(item.storyOrder==null)item.storyOrder=0;
  ensureMediaState(item);
  if(!Array.isArray(item.gallery))item.gallery=[];
  if(item.img && !item.gallery.includes(item.img))item.gallery.push(item.img);
  if(!item.fieldsClean && T[item.type]){
    const own=new Set(T[item.type][2].map(normKey));
    const other=new Set(Object.values(T).flatMap(t=>t[2]).map(normKey));
    item.fields=item.fields.filter(x=>x[1] || own.has(normKey(x[0])) || !other.has(normKey(x[0])));
    item.fieldsClean=true;
  }
}

let S={items:[],links:[],refs:{},timelineGroups:[]}, imgs={}, sel=null, selectedIds=new Set(), selectedLinkIds=new Set(), selectedNodeKeys=new Set(), from=null, brandIcon='🗂️';
ensureRefsMap();
ensureTimelineGroups();
let activeFileHandle=null, activeFileName='caso-investigacion.json';
let typeDefaults={}, savedSnap=null;
let savedColors=['#2b2b32','#ffffff','#f9e29c','#cfe8ff','#ffd6d6','#d8f3dc','#e9d8fd','#9c5a74'];
let savedHashtags=['pista','sospechoso','urgente','confirmado','dudoso','relacion','ubicacion'];
let savedPalettes=[
  {id:'p-comp',name:'Complementarios (180°)',colors:['#e87a7a','#7ae8d4'],border:'#64748b',harmony:'complementary'},
  {id:'p-triad',name:'Tríada armónica (120°)',colors:['#e87a7a','#7ae88a','#7a9ce8'],border:'#64748b',harmony:'triad'},
  {id:'p-analog',name:'Análogos suaves (±30°)',colors:['#f3c97b','#e89b7a','#e89898'],border:'#8a7a60',harmony:'analogous'},
  {id:'p-split',name:'Split-complementario (150°/210°)',colors:['#e89b7a','#7ad6e8','#8b7ae8'],border:'#64748b',harmony:'split'}
];
let savedLinkPresets=[
  {id:'lp1',name:'Recto chinchetas',shape:'straight',color:'#9c5a74',width:3,dashPattern:'',dashGap:8,dashScale:1,cap:'round',arrow:true,arrowStyle:'round',overlapMode:'detourOrbit',endpointMode:'none',labelFmt:'normal',slack:1.22,sag:90,stretch:0.12},
  {id:'lp2',name:'Gravedad colgante',shape:'gravity',color:'#8b6cef',width:2.5,dashPattern:'',dashGap:8,dashScale:1,cap:'round',arrow:true,arrowStyle:'dart',overlapMode:'detourOrbit',endpointMode:'none',labelFmt:'pill',slack:1.28,sag:120,stretch:0.18}
];
let savedCardPresets=[
  {id:'cp1',name:'Ficha personaje estándar',type:'personaje',color:'#383152',border:'#6d4ce6',fontSize:14,pinGap:26,icon:'🪪',fields:[...T.personaje[2]]},
  {id:'cp2',name:'Nota rápida clásica',type:'nota',color:'#2b2b32',border:'#383842',fontSize:14,pinGap:26,icon:'📝',fields:[]}
];
let defaultLinkFormat={
  shape:DEFAULT_LINK_SHAPE,color:DEFAULT_LINK_COLOR,width:3,dashPattern:'',dashGap:8,
  dashScale:1,cap:'round',arrow:true,arrowStyle:DEFAULT_ARROW_STYLE,
  overlapMode:DEFAULT_OVERLAP_MODE,endpointMode:DEFAULT_ENDPOINT_MODE,labelFmt:'normal',
  slack:1.22,sag:90,stretch:0.12
};
let defaultCardFormat={
  color:null,border:null,fontSize:14,pinGap:DEFAULT_PIN_GAP,icon:null,fields:null
};
let harmonyMode='complementary', activeColorTarget='color', harmonySeedColor='#e87a7a';
let V={x:80,y:60,z:1}, mode='tablon', timelineSubMode='investigacion', activeTimelineGroupFilter='', undo=[], redo=[], db;
let F={q:'',tag:'',color:'',status:'',onlyTheory:'',hid:{},theory:false,noTheoryLinks:false,disc:false,focus:false,snap:false,tilt:true,gapX:28,gapY:24,gridStep:24};
let dragSnapshot=null, toastTimer=null, saveTimer=null, inlineEditingId=null;
let didRightDragPan=false;
let gravPhase=0;
let gravBoost=0;
let altHeld=false;
let wiresRafId=null;
let imgUploadTargetItemId=null;
let tlDraggedItemId=null;

const get=id=>(typeof id==='string'&&id.startsWith('F:'))?window.folderProxy(id.slice(2)):S.items.find(i=>i.id==id);
const lk=()=>S.links.find(l=>l.id==sel);
const isItemSelected=id=>selectedIds.has(id) || sel===id;
const isLinkSelected=id=>selectedLinkIds.has(id) || sel===id;
const getSelectedItems=()=>S.items.filter(i=>selectedIds.has(i.id));
const getSelectedLinks=()=>{
  const list=S.links.filter(l=>selectedLinkIds.has(l.id));
  if(sel && S.links.some(l=>l.id===sel) && !list.some(l=>l.id===sel)){
    const cur=S.links.find(l=>l.id===sel);
    if(cur)list.push(cur);
  }
  return list;
};
const nodeKey=(linkId,idx)=>`${linkId}:${idx}`;
const getSelectedNodes=()=>{
  const res=[];
  selectedNodeKeys.forEach(k=>{
    const [lid,idxStr]=k.split(':');
    const idx=+idxStr;
    const ln=S.links.find(x=>x.id===lid);
    if(ln && Array.isArray(ln.pts) && ln.pts[idx]){
      res.push({link:ln,idx,pt:ln.pts[idx],key:k});
    }
  });
  return res;
};

function getBatchTargets(primaryObj){
  if(!altHeld || !primaryObj)return [primaryObj].filter(Boolean);
  if(S.links.some(l=>l.id===primaryObj.id)){
    const links=getSelectedLinks();
    return links.length>=2 ? links : [primaryObj];
  }
  const items=getSelectedItems();
  return items.length>=2 ? items : [primaryObj];
}

function scheduleWires(){
  if(wiresRafId)return;
  wiresRafId=requestAnimationFrame(()=>{
    wiresRafId=null;
    wires();
  });
}

function save(){
  if(!db)return;
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{
    syncDirty();
    try{
      if(activeFileHandle)db.transaction('k','readwrite').objectStore('k').put(activeFileHandle,'h');
    }catch{}
    try{db.transaction('k','readwrite').objectStore('k').put({
      S,imgs,V,F,brandIcon,savedColors,savedHashtags,savedPalettes,savedLinkPresets,savedCardPresets,
      defaultLinkFormat,defaultCardFormat,harmonyMode,harmonySeedColor,activeFileName,typeDefaults
    },'p')}catch{}
  },120);
}

function mark(snap=null){
  const s=snap||JSON.stringify(S);
  if(undo.at(-1)!==s){undo.push(s);if(undo.length>120)undo.shift()}
  redo=[];
}

function hist(a,b){
  if(!a.length)return;
  b.push(JSON.stringify(S));
  S=JSON.parse(a.pop());
  ensureRefsMap();
  ensureTimelineGroups();
  S.items.forEach(normalizeItemFields);
  selectedIds=new Set([...selectedIds].filter(id=>!!get(id)));
  selectedLinkIds=new Set([...selectedLinkIds].filter(id=>S.links.some(l=>l.id===id)));
  selectedNodeKeys=new Set([...selectedNodeKeys].filter(k=>{
    const [lid,idx]=k.split(':');
    const ln=S.links.find(x=>x.id===lid);
    return ln && Array.isArray(ln.pts) && !!ln.pts[+idx];
  }));
  if(sel && !get(sel) && !lk())sel=[...selectedIds].at(-1)||[...selectedLinkIds].at(-1)||null;
  inlineEditingId=null;
  renderAll();panel();save();
  toast(a===undo?'Deshecho':'Rehecho');
}

function clamp01(v){return Math.max(0,Math.min(1,v))}

function parseTags(str){
  return resolveRefTokens(str||'').split(/[,#\s]+/).map(s=>s.trim().toLowerCase()).filter(Boolean);
}

function allTags(){
  const set=new Set(savedHashtags.map(t=>t.toLowerCase()));
  S.items.forEach(i=>parseTags(i.tags).forEach(t=>set.add(t)));
  return [...set].sort();
}

function ensureStoryOrders(list){
  const sorted=[...list].sort((a,b)=>{
    const oa=+(a.storyOrder??0), ob=+(b.storyOrder??0);
    if(oa!==ob)return oa-ob;
    return new Date(a.createdAt||0)-new Date(b.createdAt||0);
  });
  sorted.forEach((it,idx)=>{it.storyOrder=idx+1});
  return sorted;
}

function moveTimelineItem(itemId, direction){
  const nonZone=S.items.filter(i=>i.type!=='zona');
  const ordered=ensureStoryOrders(nonZone);
  const pos=ordered.findIndex(x=>x.id===itemId);
  if(pos<0)return;
  const targetPos=pos + direction;
  if(targetPos<0 || targetPos>=ordered.length)return;
  mark();
  const [moved]=ordered.splice(pos,1);
  ordered.splice(targetPos,0,moved);
  ordered.forEach((it,idx)=>{it.storyOrder=idx+1});
  renderAll(true);
  save();
}

function reorderTimelineItemBefore(draggedId, targetId){
  if(!draggedId || !targetId || draggedId===targetId)return;
  const nonZone=S.items.filter(i=>i.type!=='zona');
  const ordered=ensureStoryOrders(nonZone);
  const fromIdx=ordered.findIndex(x=>x.id===draggedId);
  const toIdx=ordered.findIndex(x=>x.id===targetId);
  if(fromIdx<0 || toIdx<0)return;
  mark();
  const [moved]=ordered.splice(fromIdx,1);
  ordered.splice(toIdx,0,moved);
  ordered.forEach((it,idx)=>{it.storyOrder=idx+1});
  renderAll(true);
  save();
  toast('Orden de la historia actualizado');
}

function syncDirty(){
  const el=$('#fileMenu>summary');if(!el)return;
  const dirty=savedSnap!==null && savedSnap!==JSON.stringify([S,typeDefaults]);
  el.textContent=dirty?'Archivo ●':'Archivo';
  el.title=dirty?'Hay cambios sin guardar en el archivo (Ctrl+S)':'Archivo';
}

function getSerializedPayload(){
  return{
    v:2,S,imgs,V,F,brandIcon,savedColors,savedHashtags,savedPalettes,savedLinkPresets,savedCardPresets,
    defaultLinkFormat,defaultCardFormat,harmonyMode,harmonySeedColor,typeDefaults
  };
}

function applyImportedPayload(x, fallbackName=null){
  if(!x||!x.S)return;
  mark();
  S=x.S;
  ensureRefsMap();
  ensureTimelineGroups();
  S.items.forEach(normalizeItemFields);
  imgs=x.imgs||{};
  if(x.V)V=x.V;
  if(x.F)F=x.F;
  if(x.brandIcon)brandIcon=x.brandIcon;
  if(Array.isArray(x.savedColors)&&x.savedColors.length)savedColors=x.savedColors;
  if(Array.isArray(x.savedHashtags)&&x.savedHashtags.length)savedHashtags=x.savedHashtags;
  if(Array.isArray(x.savedPalettes)&&x.savedPalettes.length)savedPalettes=x.savedPalettes;
  if(Array.isArray(x.savedLinkPresets)&&x.savedLinkPresets.length)savedLinkPresets=x.savedLinkPresets;
  if(Array.isArray(x.savedCardPresets)&&x.savedCardPresets.length)savedCardPresets=x.savedCardPresets;
  if(x.defaultLinkFormat)defaultLinkFormat={...defaultLinkFormat,...x.defaultLinkFormat};
  if(x.defaultCardFormat)defaultCardFormat={...defaultCardFormat,...x.defaultCardFormat};
  typeDefaults=x.typeDefaults||{};
  if(x.harmonyMode)harmonyMode=x.harmonyMode;
  if(x.harmonySeedColor)harmonySeedColor=x.harmonySeedColor;
  if(fallbackName)activeFileName=fallbackName;
  setSingleSelection(null);
  savedSnap=JSON.stringify([S,typeDefaults]);
  renderAll();panel();bar();save();
}

async function openFileFromDisk(){
  if(typeof window.showOpenFilePicker === 'function'){
    try{
      const [handle]=await window.showOpenFilePicker({
        types:[{description:'Archivo JSON de investigación',accept:{'application/json':['.json']}}]
      });
      if(!handle)return;
      const file=await handle.getFile();
      const text=await file.text();
      activeFileHandle=handle;
      activeFileName=file.name||activeFileName;
      applyImportedPayload(JSON.parse(text), activeFileName);
      toast(`Abierto: ${activeFileName}`);
      return;
    }catch(err){
      if(err?.name==='AbortError')return;
    }
  }
  $('#file').click();
}

async function saveFileToDisk(asNew=false){
  const jsonStr=JSON.stringify(getSerializedPayload());
  if(typeof window.showSaveFilePicker === 'function'){
    try{
      if(asNew || !activeFileHandle){
        activeFileHandle=await window.showSaveFilePicker({
          suggestedName:activeFileName||'caso-investigacion.json',
          types:[{description:'Archivo JSON de investigación',accept:{'application/json':['.json']}}]
        });
        activeFileName=activeFileHandle.name||activeFileName;
      }
      const perm={mode:'readwrite'};
      if(activeFileHandle.queryPermission && await activeFileHandle.queryPermission(perm)!=='granted' && await activeFileHandle.requestPermission(perm)!=='granted'){
        toast('Sin permiso para escribir: no se ha guardado');return;
      }
      const writable=await activeFileHandle.createWritable();
      await writable.write(jsonStr);
      await writable.close();
      savedSnap=JSON.stringify([S,typeDefaults]);
      save();bar();
      toast(`Guardado en ${activeFileName}`);
      return;
    }catch(err){
      if(err?.name!=='AbortError')toast('No se pudo guardar. Prueba «Guardar como…»');
      return;
    }
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([jsonStr],{type:'application/json'}));
  a.download=activeFileName||'caso-investigacion.json';
  a.click();
  toast('Descargada una copia. Para reemplazar, elige el mismo archivo al guardar');
}