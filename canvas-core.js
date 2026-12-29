

function syncSelectionClasses(){
  focusRefresh();
  document.querySelectorAll('#world .c').forEach(el=>{
    el.classList.toggle('sel',isItemSelected(el.dataset.i));
  });
}

function setSingleSelection(id){
  selectedIds.clear();
  selectedLinkIds.clear();
  selectedNodeKeys.clear();
  sel=id||null;
  if(id && get(id))selectedIds.add(id);
  else if(id && S.links.some(l=>l.id===id))selectedLinkIds.add(id);
  syncSelectionClasses();
}

function toggleItemSelection(id){
  if(!id||!get(id))return;
  selectedLinkIds.clear();
  selectedNodeKeys.clear();
  if(selectedIds.has(id)){
    selectedIds.delete(id);
    if(sel===id)sel=[...selectedIds].at(-1)||null;
  }else{
    selectedIds.add(id);
    sel=id;
  }
  syncSelectionClasses();
}

function toggleLinkSelection(id){
  if(!id||!S.links.some(l=>l.id===id))return;
  selectedIds.clear();
  selectedNodeKeys.clear();
  if(selectedLinkIds.has(id)){
    selectedLinkIds.delete(id);
    if(sel===id)sel=[...selectedLinkIds].at(-1)||null;
  }else{
    selectedLinkIds.add(id);
    sel=id;
  }
  syncSelectionClasses();
}

function center(){
  const r=$('#view').getBoundingClientRect();
  return[(r.width/2-V.x)/V.z-110+Math.random()*50,(r.height/2-V.y)/V.z-70+Math.random()*50];
}

function add(type,x,y,o={}){
  ensureRefsMap();
  ensureTimelineGroups();
  mark();
  if(x==null)[x,y]=center();
  const z=type=='zona';
  const def=defaultCardFormat.type===type?defaultCardFormat:{};
  const td=typeDefaults[type]||{};
  const baseFields=o.fields
    ? o.fields.map(normalizeFieldTuple)
    : (Array.isArray(def.fields) && type!=='zona'
        ? def.fields.map(k=>[k,'',false])
        : (T[type]?.[2]||[]).map(k=>[k,'',false]));
  const initTitle=o.title ?? (T[type]?.[1]||'Nota');
  const initHandle=o.handle!=null
    ? String(o.handle).replace(/^@+/,'').replace(/\s+/g,'')
    : makeHandleFromTitle(resolveRefTokens(initTitle));
  const resolvedColor=z
    ? '#8b6cef'
    : (o.color || td.color || defaultCardFormat.color || getThemeCardDefaultColor());
  const resolvedBorder=o.border || td.border || defaultCardFormat.border || getThemeBorderDefaultColor();

  const maxStoryOrder = S.items.reduce((m,it)=>Math.max(m, +(it.storyOrder||0)), 0);

  const i={
    id:uid(),type,x,y,w:z?500:235,h:z?360:0,
    r:+(Math.random()*4-2).toFixed(2),
    title:initTitle,
    handle:initHandle,
    handleCustom:!!(o.handle && String(o.handle).trim()),
    text:'',
    fields:baseFields,
    color:resolvedColor,
    border:resolvedBorder,
    fontSize:td.fontSize||defaultCardFormat.fontSize||14,
    textFont:td.textFont||'',fieldFont:td.fieldFont||'',textSize:td.textSize||'',fieldSize:td.fieldSize||'',
    pinGap:z?14:(td.pinGap??defaultCardFormat.pinGap??DEFAULT_PIN_GAP),
    icon:td.icon || def.icon || (T[type]?.[0]||'📝'),
    status:'',tags:'',theory:false,when:'',
    createdAt:new Date().toISOString(),
    discoveryNote:'',
    storyOrder:maxStoryOrder + 1,
    timelineGroupId:activeTimelineGroupFilter || '',
    researchZoneId:'',
    ann:[],
    lockImgScale:false,
    lockedImgWidth:180,
    ...o
  };
  normalizeItemFields(i);
  if(!i.handle && i.title)i.handle=makeHandleFromTitle(resolveRefTokens(i.title));
  S.items.push(i);
  setSingleSelection(i.id);
  mode='tablon';
  renderAll();panel();save();
  return i;
}

function convertItemsToType(targets, targetType){
  const typeDef=T[targetType];
  if(!typeDef)return;
  const list=(Array.isArray(targets)&&targets.length ? targets : [get(sel)].filter(Boolean));
  if(!list.length)return;
  mark();
  const templateFields=typeDef[2]||[];
  list.forEach(it=>{
    normalizeItemFields(it);
    const prevType=it.type;
    it.type=targetType;
    if(targetType==='zona'){
      if(!it.w || it.w<320)it.w=500;
      if(!it.h || it.h<180)it.h=360;
      it.icon='▭';
      return;
    }
    if(prevType==='zona'){
      it.w=235;
      it.h=0;
    }
    if(!it.icon || it.icon===T[prevType]?.[0] || it.icon==='▭'){
      it.icon=typeDef[0];
    }
    if(targetType==='personaje' && (!it.color || it.color===getThemeCardDefaultColor())){
      it.color='#383152';
      if(!it.border || it.border===getThemeBorderDefaultColor())it.border='#6d4ce6';
    }
    const byName=new Map(it.fields.map(x=>[normKey(x[0]),x]));
    it.fieldsByType={...it.fieldsByType,[prevType]:it.fields.map(x=>[...x])};
    const base=it.fieldsByType[targetType] || templateFields.map(n=>[n,'',false]);
    it.fields=base.map(([n,val,th])=>{
      const cur=byName.get(normKey(n));
      if(cur)return [n,cur[1],!!cur[2]];
      return [n,val||(n==='Nombre'&&targetType==='personaje'?it.title||'':''),!!th];
    });
    it.fieldsClean=true;
    if(typeDefaults[targetType])Object.assign(it,typeDefaults[targetType]);
    syncCardNode(it);
  });
  panel();wires();save();
  toast(list.length>1
    ? `${list.length} notas convertidas a «${typeDef[1]}»`
    : `Convertida a «${typeDef[1]}»`);
}

function setActiveImg(item,key){
  if(!key||key===item.img){item.img=key;return}
  const store={...item.mediaByImg};
  if(item.img)store[item.img]={ms:item.mediaState,ann:item.ann};
  item.mediaByImg=store;
  item.img=key;
  item.mediaState=store[key]?.ms||null;
  item.ann=store[key]?.ann||[];
  ensureMediaState(item);
}

function galleryHTML(i,imgCls,imgStyle,alt){
  const keys=(i.gallery||[]).filter(k=>imgs[k]);
  const main=`<img class="${imgCls}" style="${imgStyle}" src="${imgs[i.img]||''}" alt="${esc(alt)}" title="Clic para abrir editor de imagen" draggable="false">`;
  if(keys.length<2)return main;
  if(i.galleryMode==='collage')return `<div class="collage">${keys.map((k,n)=>{
    const ms=k===i.img?i.mediaState:i.mediaByImg?.[k]?.ms;
    return `<img data-gal="${k}" src="${imgs[k]}" alt="${esc(alt)} ${n+1}" draggable="false" style="${ms?`filter:${getCardImageCssFilter(ms)};transform:${getCardImageTransformCss(ms)}`:''}">`;
  }).join('')}</div>`;
  return `${main}<div class="galnav"><button type="button" data-step="-1" aria-label="Imagen anterior">‹</button><span>${keys.indexOf(i.img)+1} / ${keys.length}</span><button type="button" data-step="1" aria-label="Imagen siguiente">›</button></div>`;
}

function attachImageFileToItem(item, file){
  if(!item || !file || !file.type.startsWith('image/'))return;
  const r=new FileReader();
  r.onload=()=>{
    mark();
    const key=uid();
    imgs[key]=r.result;
    normalizeItemFields(item);
    item.gallery=[...item.gallery,key];
    setActiveImg(item,key);
    if(!item.w || item.w<260)item.w=280;
    syncCardNode(item);
    if(sel===item.id)panel();
    wires();save();
    toast('Imagen añadida a la ficha');
  };
  r.readAsDataURL(file);
}

function removeImageFromItem(item){
  if(!item || !item.img)return;
  mark();
  const gone=item.img, rest=(item.gallery||[]).filter(k=>k!==gone);
  if(rest.length)setActiveImg(item,rest.at(-1));
  else{item.img=null;item.ann=[];item.mediaState=null}
  item.gallery=rest;
  if(item.mediaByImg){item.mediaByImg={...item.mediaByImg};delete item.mediaByImg[gone]}
  normalizeItemFields(item);
  syncCardNode(item);
  if(sel===item.id)panel();
  wires();save();
  toast('Imagen quitada de la ficha');
}

function vis(i){
  if(F.hid[i.type])return false;
  if(F.theory && i.theory)return false;
  if(F.disc && i.status=='Descartado')return false;
  
  return true;
}

function applyCamera(){
  window.miniDraw?.();
  const w=$('#world');
  w.style.transform=`translate3d(${V.x}px,${V.y}px,0) scale(${V.z})`;
  let gs=Math.max(12,F.gridStep||24)*V.z;while(gs<10)gs*=4;$('#world').classList.toggle('far',V.z<.18);
  $('#view').style.backgroundSize=gs+'px '+gs+'px';
  $('#view').style.backgroundPosition=V.x+'px '+V.y+'px';
  $('#zoomPct').textContent=Math.round(V.z*100)+'%';
}

function cardStyle(i){
  const isZona=i.type=='zona';
  const defBg=getThemeCardDefaultColor();
  const defBd=getThemeBorderDefaultColor();
  const colVal=i.color || defBg;
  const bdVal=i.border || defBd;
  const hPart=(isZona || i.h>0)?`height:${i.h}px;`:'';
  const fs=i.fontSize||14;
  const gap=Math.max(12, +(i.pinGap ?? DEFAULT_PIN_GAP));
  const topPad=isZona ? 12 : Math.max(18, gap);
  let ink='';
  if(!isZona && /^#[0-9a-f]{6}$/i.test(colVal) && colVal.toLowerCase()!==defBg){
    const lum=[1,3,5].reduce((t,k,n)=>t+parseInt(colVal.slice(k,k+2),16)*[.299,.587,.114][n],0);
    ink=lum>145?'--tx:#17171b;--mut:#45454e;color:#17171b;':'--tx:#f4f4f7;--mut:#c9c9d3;color:#f4f4f7;';
  }
  return isZona
    ? `left:${i.x}px;top:${i.y}px;width:${i.w}px;${hPart}font-size:${fs}px;padding:${topPad}px 14px 14px;background:${colVal}16;border-color:${colVal}99`
    : `left:${i.x}px;top:${i.y}px;width:${i.w}px;${hPart}font-size:${fs}px;padding:${topPad}px 14px 14px;${ink}background:${colVal};border-color:${bdVal};transform:rotate(${F.tilt?i.r:0}deg)`;
}

function getCardImageCssFilter(ms){
  if(!ms)return 'none';
  return `blur(${+(ms.blur||0)}px) brightness(${ms.brightness??100}%) saturate(${ms.saturate??100}%) contrast(${ms.contrast??100}%) grayscale(${ms.grayscale||0}%) sepia(${ms.sepia||0}%)`;
}

function getCardImageTransformCss(ms){
  if(!ms)return 'none';
  const sx=(ms.flipX?-1:1)*(ms.scale||1);
  const sy=(ms.flipY?-1:1)*(ms.scale||1);
  return `rotate(${+(ms.rotation||0)}deg) scale(${sx},${sy})`;
}

function cardHTML(i){
  normalizeItemFields(i);
  const isZona=i.type=='zona';
  const pills=parseTags(i.tags).map(t=>`<span class="tag-pill">#${esc(t)}</span>`).join('');
  const cleanHandle=(i.handle || makeHandleFromTitle(resolveRefTokens(i.title)) || '').replace(/^@+/,'').trim();
  const visibleFields=i.fields.filter(f=>f[1] || f[2]);
  const ms=i.mediaState;
  const imgCls=i.lockImgScale ? 'card-media scale-locked' : 'card-media scale-with-card';
  const imgStyle=`filter:${getCardImageCssFilter(ms)};transform:${getCardImageTransformCss(ms)};${i.lockImgScale?`--locked-img-w:${Math.max(80,+(i.lockedImgWidth||180))}px;`:''}`;
  const layerStrokeCount=(ms?.layers||[]).reduce((acc,ly)=>acc+(ly.strokes?.length||0),0);
  const dispTitle=resolveRefTokens(i.title);
  const dispWhen=resolveRefTokens(i.when);
  const font=(k,sz)=>esc((k?`font-family:${getGroupFontFamily(k)};`:'')+(sz?`font-size:${+sz}px;`:''));

  return `
    ${isZona
      ? `<div class="zona-lbl" data-edit="title" title="Doble clic para editar título"><span class="card-icon">${esc(i.icon||'▭')}</span> <span class="card-title-txt">${esc(dispTitle)}</span></div>`
      : `<h3 data-edit="title" title="Doble clic para editar título"><span class="card-icon">${esc(i.icon||'📝')}</span> <span class="card-title-txt">${esc(dispTitle)}</span></h3>`}
    ${cleanHandle?`<div class="s">@${esc(cleanHandle)}</div>`:''}
    ${i.img?`${galleryHTML(i,imgCls,imgStyle,dispTitle)}${layerStrokeCount?`<div class="s">✎ ${layerStrokeCount} trazos/capas</div>`:''}${i.lockImgScale?`<div class="s">🔒 Escala img bloqueada</div>`:''}`:''}
    ${dispWhen?`<div data-edit="when">🕑 ${md(i.when)}</div>`:''}
    ${visibleFields.map(f=>`<div data-f="${i.fields.indexOf(f)}" class="${f[2]?'fld-theory-line':''}" style="${font(i.fieldFont,i.fieldSize)}"><b>${esc(resolveRefTokens(f[0]))}:</b> ${f[1]?md(f[1]):'<span style="opacity:.65;font-style:italic">Por confirmar</span>'}${f[2]?'<span class="fld-theory-badge">✦ Teoría</span>':''}</div>`).join('')}
    ${i.text?`<div data-edit="text" style="min-height:18px;${font(i.textFont,i.textSize)}" title="Doble clic para editar texto">${md(i.text)}</div>`:`<div data-edit="text"></div>`}
    ${i.status?`<div class="s" style="color:${SC[i.status]}">● ${esc(i.status)}</div>`:''}
    ${i.theory?'<div class="s">✦ Teoría</div>':''}
    ${pills?`<div>${pills}</div>`:''}
    <div class="rs" title="Arrastra para cambiar tamaño"></div>`;
}

function updateCardIconImmediate(i){
  const el=$(`#world .c[data-i="${i.id}"]`);
  const icNode=el?.querySelector('.card-icon');
  if(icNode)icNode.textContent=i.icon||'';
}

function syncCardNode(i){
  focusRefresh();
  if(inlineEditingId===i.id)return;
  normalizeItemFields(i);
  const w=$('#world');
  let el=w.querySelector(`.c[data-i="${i.id}"]`);
  const shouldShow=mode=='tablon' && vis(i);
  if(!shouldShow){
    if(el)el.remove();
    return;
  }
  if(!el){
    el=document.createElement('div');
    el.dataset.i=i.id;
    w.appendChild(el);
  }
  el.className=`c ${i.type=='zona'?'zona':''} ${i.theory?'th':''} ${isItemSelected(i.id)?'sel':''} ${match(i)?'':'dim'}`;
  el.style.cssText=cardStyle(i);
  el.innerHTML=cardHTML(i);
}

function startInlineEdit(i, field){
  const el=$(`#world .c[data-i="${i.id}"]`);
  let target=el?.querySelector(`[data-edit="${field}"]`);
  if(!el)return;
  if(!target){
    target=document.createElement('div');
    target.dataset.edit=field;
    el.appendChild(target);
  }
  const titleTxtNode=field==='title'?target.querySelector('.card-title-txt'):null;
  const editNode=titleTxtNode||target;

  inlineEditingId=i.id;
  const beforeSnap=JSON.stringify(S);
  editNode.classList.add('inline-ed');
  editNode.contentEditable='true';
  editNode.textContent=field==='title'?i.title:i.text;
  editNode.focus();
  const range=document.createRange();
  range.selectNodeContents(editNode);
  range.collapse(false);
  const s=window.getSelection();
  s.removeAllRanges();s.addRange(range);

  const commit=()=>{
    editNode.contentEditable='false';
    editNode.classList.remove('inline-ed');
    const val=editNode.textContent;
    if(field==='title'){
      i.title=val.trim()||T[i.type]?.[1]||'Nota';
      if(!i.handleCustom)i.handle=makeHandleFromTitle(resolveRefTokens(i.title));
    }
    else i.text=val;
    if(beforeSnap!==JSON.stringify(S))mark(beforeSnap);
    inlineEditingId=null;
    clearNativeBrowserSelection();
    syncCardNode(i);
    if(sel===i.id)panel();
    wires();save();
  };

  editNode.onblur=commit;
  editNode.onkeydown=ev=>{
    ev.stopPropagation();
    if(ev.key==='Escape'){
      editNode.textContent=field==='title'?i.title:i.text;
      editNode.blur();
    }else if(field==='title' && ev.key==='Enter'){
      ev.preventDefault();
      editNode.blur();
    }
  };
}

function syncCardGeometryOnly(i){
  const el=$(`#world .c[data-i="${i.id}"]`);
  if(!el)return;
  el.style.left=i.x+'px';
  el.style.top=i.y+'px';
  el.style.width=i.w+'px';
  if(i.type=='zona' || i.h>0)el.style.height=i.h+'px';
  el.style.transform=i.type=='zona'?'':`rotate(${F.tilt?i.r:0}deg)`; /* las zonas siempre rectas */
}

function drawPurpleTimelineSvg(containerEl){
  if(!containerEl)return;
  const colsWrap=containerEl.querySelector('.purple-tl-columns');
  const svg=containerEl.querySelector('svg.purple-tl-overlay');
  if(!colsWrap || !svg)return;

  const baseRect=containerEl.getBoundingClientRect();
  const colEls=[...colsWrap.querySelectorAll('.purple-tl-col')];
  if(!colEls.length){svg.innerHTML='';return}

  svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.width=svg.style.height='0px';
  const totalW=Math.max(containerEl.scrollWidth, colsWrap.scrollWidth + 28);
  const totalH=Math.max(containerEl.scrollHeight, colsWrap.scrollHeight + 84);
  svg.setAttribute('width',totalW);
  svg.setAttribute('height',totalH);
  svg.style.width=totalW+'px';
  svg.style.height=totalH+'px';

  const nodeInfos=colEls.map(colEl=>{
    const dotEl=colEl.querySelector('.purple-tl-dot');
    const cardEl=colEl.querySelector('.purple-tl-card, .purple-tl-collapsed-pill');
    const dRect=dotEl ? dotEl.getBoundingClientRect() : null;
    const cRect=cardEl ? cardEl.getBoundingClientRect() : null;
    const cx=dRect ? (dRect.left - baseRect.left + dRect.width/2) : (colEl.offsetLeft + 18);
    const dotY=dRect ? (dRect.top - baseRect.top + dRect.height/2) : 24;
    const cardTopY=cRect ? (cRect.top - baseRect.top) : (dotY + 34);
    const cardBotY=cRect ? (cRect.bottom - baseRect.top) : (cardTopY + 140);
    return {
      id:colEl.dataset.i,
      groupId:colEl.dataset.groupId || '',
      cx,
      dotY,
      cardTopY,
      cardBotY,
      left:cRect ? (cRect.left - baseRect.left) : colEl.offsetLeft,
      right:cRect ? (cRect.right - baseRect.left) : (colEl.offsetLeft + colEl.offsetWidth)
    };
  });

  const lineY=nodeInfos[0].dotY;
  const firstX=nodeInfos[0].cx;
  const lastX=nodeInfos.at(-1).cx;

  let parts=[];
  parts.push(`<line x1="${firstX}" y1="${lineY}" x2="${lastX}" y2="${lineY}" stroke="url(#purpleTlGrad)" stroke-width="3.5" stroke-linecap="round"/>`);

  nodeInfos.forEach(n=>{
    const midY=(n.dotY + n.cardTopY)/2;
    parts.push(`<path d="M ${n.cx} ${n.dotY} L ${n.cx} ${midY} Q ${n.cx} ${n.cardTopY - 4}, ${n.cx} ${n.cardTopY}" fill="none" stroke="rgba(164,139,245,.85)" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round"/>`);
    parts.push(`<circle cx="${n.cx}" cy="${n.cardTopY}" r="4.2" fill="#a48bf5"/>`);
  });

  const runs=[];
  nodeInfos.forEach((n,idx)=>{
    if(!n.groupId)return;
    const prev=runs.at(-1);
    if(prev && prev.groupId===n.groupId && prev.endIdx===idx-1){
      prev.endIdx=idx;
      prev.nodes.push(n);
    }else{
      runs.push({groupId:n.groupId, startIdx:idx, endIdx:idx, nodes:[n]});
    }
  });

  const maxCardBottom=Math.max(...nodeInfos.map(n=>n.cardBotY));
  const braceTopY=maxCardBottom + 14;
  const tipY=braceTopY + 18;

  let textBottom=0;
  const meter=document.createElement('canvas').getContext('2d');
  runs.forEach(run=>{
    const grp=S.timelineGroups.find(g=>g.id===run.groupId);
    if(!grp)return;
    normalizeGroupStyle(grp);
    const st=grp.style;
    const x1=run.nodes[0].left + 6;
    const x2=run.nodes.at(-1).right - 6;
    const xm=(x1+x2)/2;
    const r=8;

    const curly=[
      `M ${x1} ${braceTopY - 6}`,`L ${x1} ${braceTopY + r}`,`Q ${x1} ${braceTopY}, ${x1 + r} ${braceTopY}`,
      `L ${xm - r} ${braceTopY}`,`Q ${xm} ${braceTopY}, ${xm} ${braceTopY + r}`,`L ${xm} ${tipY - 4}`,
      `M ${xm} ${braceTopY + r}`,`Q ${xm} ${braceTopY}, ${xm + r} ${braceTopY}`,
      `L ${x2 - r} ${braceTopY}`,`Q ${x2} ${braceTopY}, ${x2} ${braceTopY + r}`,`L ${x2} ${braceTopY - 6}`
    ].join(' ');
    const d={
      square:`M ${x1} ${braceTopY-6} V ${braceTopY+8} H ${x2} V ${braceTopY-6} M ${xm} ${braceTopY+8} V ${tipY-4}`,
      curve:`M ${x1} ${braceTopY-6} Q ${xm} ${tipY+14} ${x2} ${braceTopY-6}`,
      line:`M ${x1} ${braceTopY+4} H ${x2}`
    }[st.braceShape]||curly;

    const fs=st.fontSize, family=getGroupFontFamily(st.fontKey), lh=fs*st.lineHeight;
    meter.font=`${st.italic} ${st.fontWeight} ${fs}px ${family}`;
    const width=t=>meter.measureText(t).width+t.length*st.letterSpacing*fs;
    const maxW=Math.max(60,x2-x1-12);
    const lines=[''];
    const title=`${st.prefixIcon?st.prefixIcon+' ':''}${formatGroupDisplayTitle(grp)}`;
    title.split(/\s+/).forEach(word=>{
      const joined=lines.at(-1)?lines.at(-1)+' '+word:word;
      if(width(joined)<=maxW){lines[lines.length-1]=joined;return}
      if(lines.at(-1))lines.push('');
      for(const ch of word){
        if(lines.at(-1) && width(lines.at(-1)+ch)>maxW)lines.push('');
        lines[lines.length-1]+=ch;
      }
    });
    const y0=tipY+st.labelGap+fs;
    const bottom=y0+(lines.length-1)*lh+fs*0.4;
    textBottom=Math.max(textBottom,bottom+8);
    parts.push(`<path d="${d}" fill="none" stroke="${esc(st.borderColor)}" stroke-width="${st.braceWidth}" stroke-dasharray="${st.braceDash}" stroke-linecap="round" stroke-linejoin="round"/>`);
    if(st.effect==='box'){
      const bw=Math.max(...lines.map(width))+16;
      parts.push(`<rect x="${xm-bw/2}" y="${y0-fs-3}" width="${bw}" height="${bottom-y0+fs+6}" rx="8" fill="${esc(st.bgColor)}" stroke="${esc(st.borderColor)}"/>`);
    }
    parts.push(`<text text-anchor="middle" style="fill:${esc(st.textColor)};stroke-width:0;font-family:${esc(family)};font-size:${fs}px;font-weight:${st.fontWeight};font-style:${st.italic};text-decoration:${st.decoration};letter-spacing:${st.letterSpacing}em;${esc(textFx(st))}">${lines.map((t,k)=>`<tspan x="${xm}" y="${y0+k*lh}">${esc(t)}</tspan>`).join('')}</text>`);
  });

  const colsBottom=colsWrap.offsetTop+colsWrap.offsetHeight;
  containerEl.style.paddingBottom=Math.max(18,textBottom-colsBottom)+'px';
  svg.setAttribute('height',Math.max(colsBottom+18,textBottom));
  svg.style.height=Math.max(colsBottom+18,textBottom)+'px';

  svg.innerHTML=`<defs>
    <linearGradient id="purpleTlGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(139,108,239,.35)"/>
      <stop offset="50%" stop-color="#a48bf5"/>
      <stop offset="100%" stop-color="rgba(139,108,239,.35)"/>
    </linearGradient>
  </defs>` + parts.join('');
}

function schedulePurpleTimelineSvg(){
  requestAnimationFrame(()=>{
    const shell=$('#alt .purple-tl-canvas');
    if(shell)drawPurpleTimelineSvg(shell);
  });
}

function updateLiveTimelineCardNotes(item){
  if(mode!=='tiempo' || !item)return;
  const colEl=$(`#alt .purple-tl-col[data-i="${item.id}"]`);
  if(!colEl)return;
  const cardEl=colEl.querySelector('.purple-tl-card');
  if(!cardEl)return;

  const dispWhen=String(resolveRefTokens(item.when)||'').trim();
  const dispDisc=String(resolveRefTokens(item.discoveryNote)||'').trim();
  let notesBox=cardEl.querySelector('.purple-tl-notes-box');
  if(dispWhen || dispDisc){
    if(!notesBox){
      notesBox=document.createElement('div');
      notesBox.className='purple-tl-notes-box';
      const headEl=cardEl.querySelector('.purple-tl-card-head');
      if(headEl && headEl.nextSibling){
        cardEl.insertBefore(notesBox, headEl.nextSibling);
      }else{
        cardEl.appendChild(notesBox);
      }
    }
    notesBox.innerHTML=`
      ${dispWhen?`<div class="purple-tl-note-line"><span>🕑</span><div><b>Historia / Cuándo:</b> ${md(item.when)}</div></div>`:''}
      ${dispDisc?`<div class="purple-tl-note-line"><span>🔍</span><div><b>Descubierto en:</b> ${md(item.discoveryNote)}</div></div>`:''}
    `;
  }else if(notesBox){
    notesBox.remove();
  }
  const titleEl=cardEl.querySelector('.purple-tl-card-title');
  if(titleEl)titleEl.innerHTML=`<span>${esc(item.icon)}</span><span>${esc(resolveRefTokens(item.title))}</span>`;
  cardEl.querySelectorAll('.purple-tl-card-body').forEach(x=>x.remove());
  const fields=item.fields.filter(f=>f[1]||f[2]).map(f=>`<div><b>${esc(resolveRefTokens(f[0]))}:</b> ${f[1]?md(f[1]):'<i>Por confirmar</i>'}${f[2]?'<span class="fld-theory-badge">✦ Teoría</span>':''}</div>`).join('');
  const body=(item.text?`<div class="purple-tl-card-body">${md(item.text)}</div>`:'')+(fields?`<div class="purple-tl-card-body" style="font-size:12px;opacity:.9">${fields}</div>`:'');
  cardEl.querySelector('.purple-tl-group-sel')?.insertAdjacentHTML('beforebegin',body);
  schedulePurpleTimelineSvg();
}

function renderTimelineView(baseList, skipAnim=false){
  ensureTimelineGroups();
  const anyCollapsed=S.timelineGroups.some(g=>g.collapsed);
  const switchBar=`<div class="tl-switch-bar">
    <div class="grp">
      <button type="button" data-tl-mode="investigacion" class="${timelineSubMode==='investigacion'?'on':''}">🕵️ Cronología de investigación</button>
      <button type="button" data-tl-mode="historia" class="${timelineSubMode==='historia'?'on':''}">📜 Cronología del caso / historia</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button type="button" id="tlNewGroupBtn">+ Nuevo grupo</button>
      <button type="button" id="tlManageGroupsBtn">🔤 Grupos y tipografías (${S.timelineGroups.length})</button>
      ${S.timelineGroups.length?`<button type="button" id="tlToggleAllGroupsBtn">${anyCollapsed?'▸ Expandir todos':'▾ Recoger todos'}</button>`:''}
      ${activeTimelineGroupFilter?`<button type="button" id="tlClearGroupFilterBtn">Ver todos los grupos</button>`:''}
    </div>
  </div>`;

  const groupsStrip=S.timelineGroups.length
    ? `<div class="tl-groups-strip">
        ${S.timelineGroups.map(g=>{
          normalizeGroupStyle(g);
          const st=g.style;
          const groupItems=baseList.filter(it=>getTimelineGroupForItem(it)?.id===g.id);
          const count=groupItems.length;
          const isAct=activeTimelineGroupFilter===g.id;
          return `<div class="tl-group-card ${isAct?'active':''} ${g.collapsed?'is-collapsed':''}" data-tg-filter="${esc(g.id)}" style="border-color:${esc(st.borderColor)};background:${esc(st.bgColor)}" title="Clic para filtrar por este grupo">
            <div class="tl-group-top">
              <span style="font-size:14px">${esc(st.prefixIcon)}</span>
              <input class="tl-group-name-input" data-inline-group-title="${esc(g.id)}" value="${esc(g.title)}" style="${getGroupTitleCss(g)}" title="Escribe aquí para probar y personalizar el nombre del grupo">
              <span class="inv-day-count" style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(139,108,239,.2);color:var(--ac-2);border:1px solid rgba(139,108,239,.45)">${count}</span>
            </div>
            ${g.notes?`<div class="tl-group-meta">${esc(g.notes)}</div>`:`<div class="tl-group-meta">${g.collapsed?'Grupo recogido en la línea temporal':'Grupo activo · Nombre editable arriba'}</div>`}
            <div class="tl-group-actions">
              <button type="button" data-style-group="${esc(g.id)}" title="Cambiar tipografía, tamaño, color y estilo">🔤 Tipografía</button>
              <button type="button" data-toggle-collapse="${esc(g.id)}" title="${g.collapsed?'Expandir tarjetas del grupo':'Recoger tarjetas del grupo'}">${g.collapsed?'▸ Expandir':'▾ Recoger'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>`
    : '';

  const filteredItems=activeTimelineGroupFilter
    ? baseList.filter(it=>getTimelineGroupForItem(it)?.id===activeTimelineGroupFilter)
    : baseList;

  ensureStoryOrders(filteredItems);

  const ordered = timelineSubMode==='historia'
    ? [...filteredItems].sort((a,b)=>(+(a.storyOrder||0))-(+(b.storyOrder||0)))
    : [...filteredItems].sort((a,b)=>new Date(a.createdAt||0)-new Date(b.createdAt||0));

  const timelineEntries=[];
  const collapsedSeen=new Set();
  ordered.forEach((it,idx)=>{
    const grp=getTimelineGroupForItem(it);
    if(grp && grp.collapsed){
      if(!collapsedSeen.has(grp.id)){
        collapsedSeen.add(grp.id);
        const grpCards=ordered.filter(x=>getTimelineGroupForItem(x)?.id===grp.id);
        timelineEntries.push({
          kind:'collapsedGroup',
          group:grp,
          cards:grpCards,
          leadItem:it,
          idx
        });
      }
    }else{
      timelineEntries.push({
        kind:'card',
        item:it,
        group:grp,
        idx
      });
    }
  });

  const titleBadge = timelineSubMode==='historia'
    ? '✦ Cronología del caso / historia (ordenable con arrastre y flechas)'
    : '✦ Cronología de investigación (morada)';

  const subHint = timelineSubMode==='historia'
    ? 'Arrastra las tarjetas o usa ← / → para construir la secuencia de la historia · Rueda del ratón para mover en horizontal'
    : 'Ordenada por fecha de registro · Rueda del ratón para mover en horizontal · Recoge grupos para ahorrar espacio';

  const colsHtml=timelineEntries.length
    ? timelineEntries.map(entry=>{
        if(entry.kind==='collapsedGroup'){
          const grp=entry.group;
          normalizeGroupStyle(grp);
          const st=grp.style;
          const cnt=entry.cards.length;
          return `<div class="purple-tl-col collapsed-group ${skipAnim?'no-anim':''}" draggable="true" data-tl-drag-id="${entry.leadItem.id}" data-i="${entry.leadItem.id}" data-group-id="${esc(grp.id)}" style="--idx:${entry.idx}">
            <div class="purple-tl-node-row">
              <span class="purple-tl-dot" title="Grupo recogido: ${esc(grp.title)}"></span>
              <span class="purple-tl-time-pill">📦 Grupo · ${cnt} ${cnt===1?'nota':'notas'}</span>
            </div>
            <div class="purple-tl-collapsed-pill" data-expand-group="${esc(grp.id)}" style="border-color:${esc(st.borderColor)};background:${esc(st.bgColor)}" title="Clic para expandir el grupo «${esc(grp.title)}»">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--ac-2);font-weight:700">▸ Grupo recogido</div>
              <div style="${getGroupTitleCss(grp)}">${esc(st.prefixIcon)} ${esc(formatGroupDisplayTitle(grp))}</div>
              <div style="font-size:12px;color:var(--mut)">${cnt} ${cnt===1?'tarjeta agrupada':'tarjetas agrupadas'}. Haz clic para desplegarlas.</div>
            </div>
          </div>`;
        }

        const i=entry.item;
        normalizeItemFields(i);
        const grp=entry.group;
        const dispWhen=String(resolveRefTokens(i.when)||'').trim();
        const dispDisc=String(resolveRefTokens(i.discoveryNote)||'').trim();
        const timeBadge = timelineSubMode==='historia'
          ? (dispWhen ? `🕑 ${esc(dispWhen)}` : `#${entry.idx+1} · Sin fecha en historia`)
          : `📅 ${esc(formatDayLabel(i.createdAt))} · ${esc(formatTimeLabel(i.createdAt))}`;
        const fSummary=i.fields.filter(f=>f[1]||f[2]).map(f=>`<div><b>${esc(resolveRefTokens(f[0]))}:</b> ${f[1]?md(f[1]):'<i>Por confirmar</i>'}${f[2]?'<span class="fld-theory-badge">✦ Teoría</span>':''}</div>`).join('');
        const isSel=isItemSelected(i.id);

        let grpChipHtml='';
        if(grp){
          normalizeGroupStyle(grp);
          const gst=grp.style;
          grpChipHtml=`<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
            <span class="purple-tl-group-chip" style="background:${esc(gst.bgColor)};border-color:${esc(gst.borderColor)};color:${esc(gst.textColor)}">${esc(gst.prefixIcon)} ${esc(formatGroupDisplayTitle(grp))}</span>
            <button type="button" data-toggle-collapse="${esc(grp.id)}" style="padding:2px 7px;font-size:11px" title="Recoger este grupo">▾ Recoger</button>
          </div>`;
        }

        const ctrlBar = timelineSubMode==='historia'
          ? `<div class="purple-tl-ctrl-strip" onclick="event.stopPropagation()">
              <span class="purple-tl-drag-handle" title="Arrastra para mover la tarjeta en la historia">⠿ Mover</span>
              <span style="font-size:11px;font-weight:700;color:var(--mut)">Paso ${entry.idx+1}</span>
              <div class="purple-tl-move-btns">
                <button type="button" data-tl-move-left="${i.id}" title="Mover antes en la historia" ${entry.idx===0?'disabled':''}>←</button>
                <button type="button" data-tl-move-right="${i.id}" title="Mover después en la historia" ${entry.idx===timelineEntries.length-1?'disabled':''}>→</button>
              </div>
            </div>`
          : '';

        return `<div class="purple-tl-col ${skipAnim?'no-anim':''}" draggable="${timelineSubMode==='historia'?'true':'false'}" data-tl-drag-id="${i.id}" data-i="${i.id}" data-group-id="${esc(grp?.id||'')}" style="--idx:${entry.idx}">
          <div class="purple-tl-node-row">
            <span class="purple-tl-dot" title="Nota ${entry.idx+1}"></span>
            <span class="purple-tl-time-pill" title="${esc(timeBadge)}">${timeBadge}</span>
          </div>
          <div class="purple-tl-card ${isSel?'selected':''}" data-i="${i.id}">
            ${ctrlBar}
            <div class="purple-tl-card-head">
              <div class="purple-tl-card-title"><span>${esc(i.icon)}</span><span>${esc(resolveRefTokens(i.title))}</span></div>
              <span class="purple-tl-card-type">${esc(T[i.type]?.[1]||i.type)}</span>
            </div>
            ${grpChipHtml}
            ${(dispWhen || dispDisc)?`<div class="purple-tl-notes-box">
              ${dispWhen?`<div class="purple-tl-note-line"><span>🕑</span><div><b>Historia / Cuándo:</b> ${md(i.when)}</div></div>`:''}
              ${dispDisc?`<div class="purple-tl-note-line"><span>🔍</span><div><b>Descubierto en:</b> ${md(i.discoveryNote)}</div></div>`:''}
            </div>`:''}
            ${i.img && imgs[i.img]?`<img src="${imgs[i.img]}" alt="${esc(resolveRefTokens(i.title))}" style="width:100%;max-height:130px;object-fit:cover;border-radius:8px;border:1px solid rgba(139,108,239,.28)">`:''}
            ${i.text?`<div class="purple-tl-card-body">${md(i.text)}</div>`:''}
            ${fSummary?`<div class="purple-tl-card-body" style="font-size:12px;opacity:.9">${fSummary}</div>`:''}
            <select class="purple-tl-group-sel" data-assign-group="${i.id}" title="Asignar esta nota a un grupo en la línea temporal">
              <option value="">Grupo: Sin asignar</option>
              ${S.timelineGroups.map(g=>`<option value="${esc(g.id)}" ${grp?.id===g.id?'selected':''}>Grupo: ${esc(g.title)}</option>`).join('')}
            </select>
            <div class="purple-tl-card-meta">
              ${i.status?`<span style="color:${SC[i.status]};font-weight:600">● ${esc(i.status)}</span>`:''}
              ${parseTags(i.tags).map(t=>`<span class="tag-pill">#${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>`;
      }).join('')
    : `<div style="color:var(--mut);padding:20px">No hay notas para mostrar en esta cronología.</div>`;

  schedulePurpleTimelineSvg();

  return switchBar + groupsStrip + `<div class="purple-tl-shell">
    <div class="purple-tl-header">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="purple-tl-badge">${titleBadge}</span>
        <span style="font-size:12.5px;color:var(--mut)">${ordered.length} ${ordered.length===1?'nota':'notas'}</span>
      </div>
      <div style="font-size:11.5px;color:var(--mut)">${subHint}</div>
    </div>
    <div class="purple-tl-track-wrap">
      <div class="purple-tl-canvas">
        <svg class="purple-tl-overlay"></svg>
        <div class="purple-tl-columns">${colsHtml}</div>
      </div>
    </div>
  </div>`;
}

function renderAll(skipAnim=false){
  focusRefresh();
  syncZoneLock();
  ensureRefsMap();
  ensureTimelineGroups();
  document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v==mode));
  $('#rail').style.display=mode=='tablon'?'':'none';
  $('#view').style.display=mode=='tablon'?'':'none';
  $('#alt').style.display=mode=='tablon'?'none':mode=='tiempo'?'flex':'block';

  if(mode!='tablon'){
    const a=S.items.filter(i=>i.type!='zona'&&vis(i)&&match(i));
    const tags=allTags();
    const altBar=`<div class="alt-toolbar">
      <select id="fStatus"><option value="">Estado: Todos</option>${ST.filter(Boolean).map(s=>`<option value="${s}" ${F.status==s?'selected':''}>${s}</option>`).join('')}</select>
      <select id="fTag"><option value="">Etiqueta: Todas</option>${tags.map(t=>`<option value="${esc(t)}" ${F.tag==t?'selected':''}>#${esc(t)}</option>`).join('')}</select>
      <select id="fKind"><option value="">Hecho y teoría</option><option value="hecho" ${F.onlyTheory=='hecho'?'selected':''}>Solo hechos</option><option value="teoria" ${F.onlyTheory=='teoria'?'selected':''}>Solo teorías</option></select>
    </div>`;

    if(mode=='tiempo'){
      const prev=$('#alt .purple-tl-track-wrap'),px=prev?.scrollLeft||0,py=prev?.scrollTop||0;
      $('#alt').innerHTML=altBar+renderTimelineView(a,skipAnim);
      const tw=$('#alt .purple-tl-track-wrap');tw.scrollLeft=px;tw.scrollTop=py;
      schedulePurpleTimelineSvg();
      return;
    }

    $('#alt').innerHTML=altBar+'<table><tr><th>Creada</th><th>Historia (Cuándo)</th><th>Tipo</th><th>Título</th><th>Arroba</th><th>Estado</th><th>Datos</th><th>Etiquetas</th></tr>'+
      a.map(i=>{
        normalizeItemFields(i);
        const hVal=i.handle || makeHandleFromTitle(resolveRefTokens(i.title));
        const fLines=i.fields.filter(f=>f[1]||f[2]).map(f=>`<b>${esc(resolveRefTokens(f[0]))}:</b> ${md(f[1])}${f[2]?' <span class="fld-theory-badge">✦ Teoría</span>':''}`).join('<br>');
        return `<tr data-i="${i.id}"><td>${esc(formatDayLabel(i.createdAt))} · ${esc(formatTimeLabel(i.createdAt))}${i.discoveryNote?`<br><small style="color:var(--ac-2)">${md(i.discoveryNote)}</small>`:''}</td><td>${md(i.when)}</td><td>${esc(T[i.type]?.[1]||i.type)}</td><td>${esc(i.icon)} ${esc(resolveRefTokens(i.title))}${i.theory?' <span class="s">Teoría</span>':''}</td><td>${hVal?`@${esc(hVal)}`:''}</td><td>${i.status?`<span class="s" style="color:${SC[i.status]}">${esc(i.status)}</span>`:''}</td><td>${fLines}${fLines&&i.text?'<br>':''}${md(i.text)}</td><td>${parseTags(i.tags).map(t=>`<span class="tag-pill">#${esc(t)}</span>`).join('')}</td></tr>`;
      }).join('')+'</table>';
    return;
  }

  applyCamera();
  const w=$('#world');
  const activeIds=new Set(S.items.filter(vis).map(i=>i.id));
  w.querySelectorAll('.c').forEach(el=>{
    if(!activeIds.has(el.dataset.i))el.remove();
  });
  S.items.filter(vis).forEach(syncCardNode);
  wires();
}

function cardBox(i){
  const e=$(i.proxy?`#world .fold[data-f="${i.proxy}"]`:`#world .c[data-i="${i.id}"]`);
  if(!e)return null;
  const w=i.w||e.offsetWidth||235;
  const h=i.h||e.offsetHeight||120;
  return {left:i.x, top:i.y, right:i.x+w, bottom:i.y+h, cx:i.x+w/2, cy:i.y+h/2, w, h};
}

function pinPos(i){
  const box=cardBox(i);
  if(!box)return null;
  return [box.cx, box.top + 6];
}

function mid(i){
  return pinPos(i);
}

function segmentHitsRect(p1, p2, b){
  const minX=b.left, maxX=b.right, minY=b.top, maxY=b.bottom;
  let t0=0, t1=1;
  const dx=p2[0]-p1[0], dy=p2[1]-p1[1];
  const checks=[[-dx,p1[0]-minX],[dx,maxX-p1[0]],[-dy,p1[1]-minY],[dy,maxY-p1[1]]];
  for(const [p,q] of checks){
    if(Math.abs(p)<1e-6){if(q<0)return false;}
    else{
      const r=q/p;
      if(p<0){if(r>t1)return false;if(r>t0)t0=r;}
      else{if(r<t0)return false;if(r<t1)t1=r;}
    }
  }
  return t0<=t1;
}

function segmentHitsAnyCard(p1, p2, excludeIds){
  const obstacles=S.items.filter(it=>it.type!='zona' && vis(it) && !excludeIds.has(it.id));
  return obstacles.some(it=>{
    const b=cardBox(it);
    return b ? segmentHitsRect(p1, p2, b) : false;
  });
}

function pathHitsAnyCard(pts, excludeIds){
  for(let k=0;k<pts.length-1;k++){
    if(segmentHitsAnyCard(pts[k], pts[k+1], excludeIds))return true;
  }
  return false;
}

function orbitPointsAroundObstacles(pts, excludeIds){
  const obstacles=S.items.filter(it=>it.type!='zona' && vis(it) && !excludeIds.has(it.id));
  if(!obstacles.length)return pts;
  const out=[pts[0]];
  for(let k=0;k<pts.length-1;k++){
    const a=pts[k], b=pts[k+1];
    let hitBox=null;
    for(const it of obstacles){
      const box=cardBox(it);
      if(box && segmentHitsRect(a,b,box)){hitBox=box;break;}
    }
    if(hitBox){
      const m1x=(a[0]+b[0])/2, m1y=(a[1]+b[1])/2;
      const dx=b[0]-a[0], dy=b[1]-a[1];
      const len=Math.hypot(dx,dy)||1;
      const nx=-dy/len, ny=dx/len;
      const margin=22;
      const cand1=[m1x + nx*(hitBox.w/2 + margin), m1y + ny*(hitBox.h/2 + margin)];
      const cand2=[m1x - nx*(hitBox.w/2 + margin), m1y - ny*(hitBox.h/2 + margin)];
      const d1=Math.hypot(cand1[0]-hitBox.cx, cand1[1]-hitBox.cy);
      const d2=Math.hypot(cand2[0]-hitBox.cx, cand2[1]-hitBox.cy);
      out.push(d1>=d2?cand1:cand2);
    }
    out.push(b);
  }
  return out;
}

function getControllerPoint(l,p,q){
  if(Array.isArray(l.ctrl) && l.ctrl.length===2)return l.ctrl;
  return [(p[0]+q[0])/2, Math.min(p[1],q[1]) - 55];
}

function sampleGravityCurve(l,p,q){
  const dx=q[0]-p[0], dy=q[1]-p[1];
  const dist=Math.hypot(dx,dy);
  const slack=Math.max(1.0, +(l.slack ?? 1.22));
  const baseSag=Math.max(0, +(l.sag ?? 90));
  const stretch=Math.max(0, Math.min(0.6, +(l.stretch ?? 0.12)));

  const ropeExcess=Math.max(0, slack - 1.0) * dist * 0.72;
  const sagFromSetting=baseSag * (0.35 + Math.min(1.2, dist / 240));
  const sagPx=ropeExcess + sagFromSetting;

  const swingAmp=(2.5 + stretch * 14) * (1 + gravBoost);
  const idSeed=(l.id||'a').split('').reduce((acc,ch)=>acc+ch.charCodeAt(0),0);
  const sway=Math.sin(gravPhase * 2.1 + idSeed) * swingAmp;
  const pull=Math.cos(gravPhase * 3.4 + idSeed * 0.7) * (swingAmp * 0.45);

  const steps=20;
  const pts=[];
  for(let s=0;s<=steps;s++){
    const t=s/steps;
    const parabola=4*t*(1-t);
    const x=p[0] + dx*t + sway * parabola * Math.sin(t * Math.PI);
    const linearY=p[1] + dy*t;
    const y=linearY + (sagPx + pull) * parabola;
    pts.push([+(x.toFixed(1)), +(y.toFixed(1))]);
  }
  return pts;
}

function linkWaypoints(l,itemA,itemB){
  const extra=Array.isArray(l.pts)?l.pts:[];
  const overlap=l.overlapMode||DEFAULT_OVERLAP_MODE;
  const p=pinPos(itemA)||[0,0];
  const q=pinPos(itemB)||[0,0];

  let basePts=extra.length ? [p,...extra,q] : [p,q];
  if(overlap==='detourOrbit' && (l.shape||'straight')==='straight'){
    basePts=orbitPointsAroundObstacles(basePts, new Set([itemA.id, itemB.id]));
  }
  return basePts;
}

function buildLinkPath(l,pts,p,q){
  const shape=l.shape||DEFAULT_LINK_SHAPE;
  if(shape==='curve'){
    if(pts.length>2){
      let d=`M${pts[0][0]},${pts[0][1]}`;
      for(let k=1;k<pts.length-1;k++){
        const cur=pts[k], next=pts[k+1];
        const mx=(cur[0]+next[0])/2, my=(cur[1]+next[1])/2;
        d+=`Q${cur[0]},${cur[1]} ${mx},${my}`;
      }
      const last=pts.at(-1);
      d+=`L${last[0]},${last[1]}`;
      return d;
    }
    const c=getControllerPoint(l,p,q);
    return `M${p[0]},${p[1]}Q${c[0]},${c[1]} ${q[0]},${q[1]}`;
  }
  if(shape==='gravity'){
    const gPts=sampleGravityCurve(l,p,q);
    return gPts.map((pt,idx)=>(idx===0?'M':'L')+pt[0]+','+pt[1]).join('');
  }
  return pts.map((pt,idx)=>(idx===0?'M':'L')+pt[0]+','+pt[1]).join('');
}

function computeArrowPlacement(l,pts,pinA,pinB){
  const shape=l.shape||DEFAULT_LINK_SHAPE;
  let samplePts=pts;
  if(shape==='gravity' && pinA && pinB){
    samplePts=sampleGravityCurve(l,pinA,pinB);
  }else if(shape==='curve' && pts.length===2 && pinA && pinB){
    const c=getControllerPoint(l,pinA,pinB);
    samplePts=[
      pinA,
      [(pinA[0]+2*c[0]+pinB[0])/4, (pinA[1]+2*c[1]+pinB[1])/4],
      [(pinA[0]+c[0])/2, (pinA[1]+c[1])/2],
      pinB
    ];
  }
  if(samplePts.length<2)return{pos:[0,0],ang:0,segLen:0};
  const segIdx=samplePts.length>2 ? Math.min(samplePts.length-2, Math.floor(samplePts.length*0.6)) : 0;
  const p1=samplePts[segIdx], p2=samplePts[segIdx+1];
  const dx=p2[0]-p1[0], dy=p2[1]-p1[1];
  const segLen=Math.hypot(dx,dy)||1;
  const ang=Math.atan2(dy,dx)*180/Math.PI;
  return{pos:[(p1[0]+p2[0])/2, (p1[1]+p2[1])/2], ang, segLen};
}

function renderArrowSvg(styleName, color, strokeW, placement){
  const {pos,ang,segLen}=placement;
  if(segLen<24)return'';
  const col=color||DEFAULT_LINK_COLOR;
  const s=Math.max(0.45, Math.min(0.95, (segLen/180) * (0.65 + strokeW*0.045)));
  const tf=`translate(${pos[0].toFixed(1)},${pos[1].toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${s.toFixed(3)})`;
  if(styleName==='dart'){
    return `<path d="M-7 -4 Q-3.8 0 -7 4 L5.5 0 Z" fill="${col}" stroke="none" transform="${tf}"/>`;
  }
  if(styleName==='open'){
    return `<path d="M-6 -4.2 Q-1 -1.2 5 0 Q-1 1.2 -6 4.2" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="${tf}"/>`;
  }
  if(styleName==='diamond'){
    return `<path d="M-6.5 0 Q-0.5 -4.2 5.5 0 Q-0.5 4.2 -6.5 0 Z" fill="${col}" stroke="none" transform="${tf}"/>`;
  }
  if(styleName==='circle'){
    return `<circle cx="0" cy="0" r="3.8" fill="${col}" stroke="none" transform="${tf}"/>`;
  }
  return `<path d="M-6 -4 L5.2 0 L-6 4 Q-3.5 0 -6 -4 Z" fill="${col}" stroke="none" transform="${tf}"/>`;
}

function computeDashArray(l){
  const pat=l.dashPattern||'';
  if(!pat)return '';
  const scale=Math.max(0.25,+(l.dashScale??1));
  const gapExtra=Math.max(0,+(l.dashGap??8));
  const parts=pat.trim().split(/\s+/).map(Number).filter(n=>!Number.isNaN(n)&&n>0);
  if(!parts.length)return '';
  return parts.map((num,idx)=>{
    const base=num*scale;
    return idx%2===1 ? base + gapExtra*0.6 : base;
  }).join(' ');
}

function addNodeToLink(l,p,q){
  if(!l)return;
  mark();
  if(!Array.isArray(l.pts))l.pts=[];
  const base=(l.pts.length?l.pts.at(-1):null)||[(p[0]+q[0])/2,(p[1]+q[1])/2];
  const newIdx=l.pts.length;
  l.pts.push([base[0]+32, base[1]-26]);
  selectedNodeKeys.clear();
  selectedNodeKeys.add(nodeKey(l.id,newIdx));
  panel();wires();save();
  toast('Nodo añadido al hilo');
}

function alignSelectedNodes(modeAlign){
  const nodes=getSelectedNodes();
  if(nodes.length<2){toast('Selecciona al menos 2 nodos de curva (Shift+clic o recuadro)');return}
  mark();
  if(modeAlign==='alignX'){
    const avg=nodes.reduce((acc,n)=>acc+n.pt[0],0)/nodes.length;
    nodes.forEach(n=>{n.pt[0]=+(avg.toFixed(1))});
  }else if(modeAlign==='alignY'){
    const avg=nodes.reduce((acc,n)=>acc+n.pt[1],0)/nodes.length;
    nodes.forEach(n=>{n.pt[1]=+(avg.toFixed(1))});
  }else if(modeAlign==='distX'){
    const sorted=[...nodes].sort((a,b)=>a.pt[0]-b.pt[0]);
    const first=sorted[0].pt[0], last=sorted.at(-1).pt[0];
    const step=(last-first)/(sorted.length-1);
    sorted.forEach((n,idx)=>{n.pt[0]=+((first+step*idx).toFixed(1))});
  }else if(modeAlign==='distY'){
    const sorted=[...nodes].sort((a,b)=>a.pt[1]-b.pt[1]);
    const first=sorted[0].pt[1], last=sorted.at(-1).pt[1];
    const step=(last-first)/(sorted.length-1);
    sorted.forEach((n,idx)=>{n.pt[1]=+((first+step*idx).toFixed(1))});
  }
  wires();save();
  toast('Nodos alineados');
}

function getLabelAnchor(l,pts,p,q){
  const shape=l.shape||DEFAULT_LINK_SHAPE;
  if(shape==='gravity' && p && q){
    const gPts=sampleGravityCurve(l,p,q);
    return gPts[Math.floor(gPts.length/2)];
  }
  if(shape==='curve' && pts.length===2 && p && q){
    const c=getControllerPoint(l,p,q);
    return [(p[0]+2*c[0]+q[0])/4, (p[1]+2*c[1]+q[1])/4];
  }
  return pts[Math.floor(pts.length/2)];
}

function wires(){
  focusRefresh();
  const s=$('#world svg.l');if(!s||mode!='tablon')return;
  const obstacles=S.items.filter(it=>it.type!='zona'&&vis(it));

  const linkSvg=S.links.map(l=>{
    if((F.theory||F.noTheoryLinks) && l.theory)return'';
    
    const a=endPt(l.a),b=endPt(l.b);
    if(!a||!b||a===b||a.id===b.id||!vis(a)||!vis(b))return'';

    const pinA=pinPos(a)||[0,0];
    const pinB=pinPos(b)||[0,0];
    const overlap=l.overlapMode||DEFAULT_OVERLAP_MODE;
    const pts=linkWaypoints(l,a,b);
    const d=buildLinkPath(l,pts,pinA,pinB);
    const midPt=getLabelAnchor(l,pts,pinA,pinB);
    const arrowInfo=computeArrowPlacement(l,pts,pinA,pinB);

    const excludeSet=new Set([a.id,b.id]);
    const hitsCard=pathHitsAnyCard(pts, excludeSet);
    const isSel=isLinkSelected(l.id);

    const resolvedLbl=resolveRefTokens(l.label).replace(/@([\p{L}\d_]+)/gu,(m,n)=>{const it=findItemByMention(n);return it?resolveRefTokens(it.title):m});
    const lblFmt=l.labelFmt||'normal';
    const lblClass=lblFmt==='bold'?'lbl-bold':lblFmt==='upper'?'lbl-upper':'';
    const lblText=lblFmt==='upper'?esc(resolvedLbl).toUpperCase():esc(resolvedLbl);
    const pillBg=lblFmt==='pill'?`<rect x="${midPt[0]-Math.max(24,resolvedLbl.length*3.6)}" y="${midPt[1]-22}" width="${Math.max(48,resolvedLbl.length*7.2)}" height="18" rx="9" fill="${l.color||DEFAULT_LINK_COLOR}"/>`:'';
    const textFill=lblFmt==='pill'?'fill="#fff" stroke="none"!important':'';

    const cap=l.cap||'round';
    const dash=computeDashArray(l);
    const baseW=+(l.width??3);
    const strokeW=baseW + (isSel?2:0);
    const col=l.color||DEFAULT_LINK_COLOR;

    const hasLinkNodeSelected=[...selectedNodeKeys].some(k=>k.startsWith(l.id+':'));
    const nodeHandles=((isSel || hasLinkNodeSelected) && Array.isArray(l.pts) && l.pts.length)
      ? l.pts.map((pt,idx)=>{
          const nSel=selectedNodeKeys.has(nodeKey(l.id,idx));
          return `<circle class="node-handle ${nSel?'nh-sel':''}" data-nh="${l.id}" data-nidx="${idx}" cx="${pt[0]}" cy="${pt[1]}" r="${nSel?8:6.5}"><title>Nodo ${idx+1} (Shift+clic para multiselección, clic derecho para quitar)</title></circle>`;
        }).join('')
      : '';

    const ctrlHandle=(isSel && (l.shape||'straight')==='curve' && (!l.pts || !l.pts.length))
      ? (()=>{
          const c=getControllerPoint(l,pinA,pinB);
          return `<line class="ctrl-line" x1="${pinA[0]}" y1="${pinA[1]}" x2="${c[0]}" y2="${c[1]}"/>
                  <line class="ctrl-line" x1="${pinB[0]}" y1="${pinB[1]}" x2="${c[0]}" y2="${c[1]}"/>
                  <circle class="ctrl-handle" data-ch="${l.id}" cx="${c[0]}" cy="${c[1]}" r="6.5"><title>Arrastra para dar forma a la curva</title></circle>`;
        })()
      : '';

    let strokeDash=dash;
    let groupOpacity=1;
    let bridgeBadge='';

    if(overlap==='dimNonSelectedOnOverlap' && hitsCard && !isSel){
      groupOpacity=0.15;
    }else if(overlap==='pinsAndCapsOnly' && hitsCard && !isSel){
      strokeDash='4 14';
      groupOpacity=0.65;
    }else if(overlap==='badgeBridge' && hitsCard){
      strokeDash='6 8';
      const labelBridge=resolvedLbl ? resolvedLbl : '↳';
      bridgeBadge=`<g transform="translate(${midPt[0]},${midPt[1]})">
        <rect x="-26" y="-10" width="52" height="20" rx="10" fill="var(--panel)" stroke="${col}" stroke-width="1.5"/>
        <text x="0" y="4" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:${col};stroke:none!important">${esc(labelBridge)}</text>
      </g>`;
    }

    const showNormalLabel=!(overlap==='badgeBridge' && hitsCard) && resolvedLbl;

    return `<g data-l="${l.id}" data-a="${l.a}" data-b="${l.b}" style="cursor:pointer;opacity:${groupOpacity}">
      <path d="${d}" stroke="transparent" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="${d}" stroke="${col}" stroke-width="${strokeW}" stroke-dasharray="${strokeDash}" stroke-linecap="${cap}" stroke-linejoin="round" fill="none"/>
      ${l.arrow?renderArrowSvg(l.arrowStyle||DEFAULT_ARROW_STYLE, col, baseW, arrowInfo):''}
      ${bridgeBadge}
      ${showNormalLabel?`${pillBg}<text class="${lblClass}" ${textFill} x="${midPt[0]}" y="${midPt[1]-9}" text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke">${lblText}</text>`:''}
      ${ctrlHandle}
      ${nodeHandles}
    </g>`;
  }).join('');

  const pinSvg=obstacles.map(i=>{
    const p=pinPos(i);
    return p?`<circle class="pin-hit" data-p="${i.id}" cx="${p[0]}" cy="${p[1]}" r="14" fill="transparent" style="cursor:crosshair"/><circle class="pin" data-p="${i.id}" cx="${p[0]}" cy="${p[1]}" r="6"><title>Chincheta de conexión: arrastra hasta otra ficha</title></circle>`:'';
  }).join('');

  patchSvg(s,linkSvg+pinSvg);
}

/* Aplica el nuevo dibujo cambiando solo lo distinto (p. ej. el atributo d durante la gravedad) */
function patchSvg(svg,markup){
  const next=document.createElementNS('http://www.w3.org/2000/svg','svg');
  next.innerHTML=markup;
  const morph=(a,b)=>{
    if(a.nodeName!==b.nodeName||a.childElementCount!==b.childElementCount){a.replaceWith(b);return}
    for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
    for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
    if(!b.childElementCount){if(a.textContent!==b.textContent)a.textContent=b.textContent;return}
    const kids=[...b.children];[...a.children].forEach((k,n)=>morph(k,kids[n]));
  };
  const old=[...svg.children],fresh=[...next.children];
  fresh.forEach((n,i)=>old[i]?morph(old[i],n):svg.appendChild(n));
  old.slice(fresh.length).forEach(n=>n.remove());
}

function hasActiveGravityLinks(){
  return mode==='tablon' && S.links.some(l=>(l.shape||'straight')==='gravity' && (+(l.stretch??0.12)>0.005 || gravBoost>0.02));
}

let lastGravTick=0;
function gravityLoop(ts){
  /* rendimiento: nada con la pestaña oculta y ~30 fps cuando no hay impulso activo */
  if(document.hidden||(gravBoost<=0.02&&matchMedia('(prefers-reduced-motion: reduce)').matches)||(gravBoost<=0.02&&lastGravTick&&ts-lastGravTick<33)){requestAnimationFrame(gravityLoop);return}
  if(hasActiveGravityLinks()){
    if(!lastGravTick)lastGravTick=ts;
    const dt=Math.min(0.05,(ts-lastGravTick)/1000);
    lastGravTick=ts;
    gravPhase=(gravPhase + dt*(1.6 + gravBoost*3.5)) % (Math.PI*200);
    gravBoost=Math.max(0, gravBoost - dt*1.4);
    wires();
  }else{
    lastGravTick=ts;
    gravBoost=0;
  }
  requestAnimationFrame(gravityLoop);
}
requestAnimationFrame(gravityLoop);

function glow(id){
  if(!id||!F.focus){ /* solo se atenúa con «Modo foco» activado */
    document.querySelectorAll('#world .c').forEach(e=>{
      const it=get(e.dataset.i);
      e.classList.toggle('dim',it?!match(it):false);
    });
    document.querySelectorAll('#world g[data-l]').forEach(g=>g.style.opacity=1);
    return;
  }
  const n=new Set([id]);
  S.links.forEach(l=>{if(l.a==id)n.add(l.b);if(l.b==id)n.add(l.a)});
  document.querySelectorAll('#world .c:not(.zona)').forEach(e=>e.classList.toggle('dim',!n.has(e.dataset.i)));
  document.querySelectorAll('#world g[data-l]').forEach(g=>g.style.opacity=(g.dataset.a==id||g.dataset.b==id)?1:.12);
}

function alignItems(modeAlign){
  const selList=getSelectedItems().filter(i=>i.type!='zona');
  const list=selList.length>=2 ? selList : S.items.filter(i=>i.type!='zona' && vis(i));
  if(list.length<2){toast('Selecciona o ten al menos 2 fichas visibles');return}
  mark();
  const hOf=i=>$(`#world .c[data-i="${i.id}"]`)?.offsetHeight||120;
  const wOf=i=>i.w||235;

  if(modeAlign==='left'){
    const minX=Math.min(...list.map(i=>i.x));
    list.forEach(i=>i.x=minX);
  }else if(modeAlign==='centerX'){
    const centers=list.map(i=>i.x+wOf(i)/2);
    const avg=(Math.min(...centers)+Math.max(...centers))/2;
    list.forEach(i=>i.x=avg-wOf(i)/2);
  }else if(modeAlign==='right'){
    const maxR=Math.max(...list.map(i=>i.x+wOf(i)));
    list.forEach(i=>i.x=maxR-wOf(i));
  }else if(modeAlign==='top'){
    const minY=Math.min(...list.map(i=>i.y));
    list.forEach(i=>i.y=minY);
  }else if(modeAlign==='middleY'){
    const middles=list.map(i=>i.y+hOf(i)/2);
    const avg=(Math.min(...middles)+Math.max(...middles))/2;
    list.forEach(i=>i.y=avg-hOf(i)/2);
  }else if(modeAlign==='bottom'){
    const maxB=Math.max(...list.map(i=>i.y+hOf(i)));
    list.forEach(i=>i.y=maxB-hOf(i));
  }else if(modeAlign==='distH'){
    const sorted=[...list].sort((a,b)=>a.x-b.x);
    if(sorted.length<3)return;
    const first=sorted[0].x, last=sorted.at(-1).x;
    const step=(last-first)/(sorted.length-1);
    sorted.forEach((it,idx)=>it.x=first+step*idx);
  }else if(modeAlign==='distV'){
    const sorted=[...list].sort((a,b)=>a.y-b.y);
    if(sorted.length<3)return;
    const first=sorted[0].y, last=sorted.at(-1).y;
    const step=(last-first)/(sorted.length-1);
    sorted.forEach((it,idx)=>it.y=first+step*idx);
  }else if(modeAlign==='packGrid'){
    const cols=Math.max(2,Math.ceil(Math.sqrt(list.length)));
    const gx=Math.max(0,+(F.gapX??28));
    const gy=Math.max(0,+(F.gapY??24));
    const startX=Math.min(...list.map(i=>i.x));
    const startY=Math.min(...list.map(i=>i.y));
    const colW=Math.max(...list.map(wOf));
    const rowHeights=[];
    list.forEach((it,idx)=>{
      const r=Math.floor(idx/cols);
      rowHeights[r]=Math.max(rowHeights[r]||0,hOf(it));
    });
    const rowTops=[startY];
    for(let r=1;r<rowHeights.length;r++)rowTops[r]=rowTops[r-1]+rowHeights[r-1]+gy;
    list.forEach((it,idx)=>{
      const c=idx%cols, r=Math.floor(idx/cols);
      it.x=startX+c*(colW+gx);
      it.y=rowTops[r];
    });
  }else if(modeAlign==='spreadGap'){
    const gx=Math.max(0,+(F.gapX??28));
    const gy=Math.max(0,+(F.gapY??24));
    const sorted=[...list].sort((a,b)=>a.y-b.y || a.x-b.x);
    let curX=sorted[0].x, curY=sorted[0].y, rowBottom=curY+hOf(sorted[0]);
    const maxW=860;
    sorted.forEach((it,idx)=>{
      if(idx===0)return;
      if(curX+wOf(sorted[idx-1])+gx+wOf(it)-sorted[0].x > maxW){
        curX=sorted[0].x;
        curY=rowBottom+gy;
        rowBottom=curY+hOf(it);
      }else{
        curX+=wOf(sorted[idx-1])+gx;
        rowBottom=Math.max(rowBottom,curY+hOf(it));
      }
      it.x=curX;it.y=curY;
    });
  }

  list.forEach(syncCardGeometryOnly);
  gravBoost=0.55;
  wires();save();
  toast('Organización aplicada');
}

function del(){
  if(selectedNodeKeys.size>0){
    mark();
    const byLink=new Map();
    selectedNodeKeys.forEach(k=>{
      const [lid,idxStr]=k.split(':');
      if(!byLink.has(lid))byLink.set(lid,new Set());
      byLink.get(lid).add(+idxStr);
    });
    byLink.forEach((idxSet,lid)=>{
      const ln=S.links.find(x=>x.id===lid);
      if(ln && Array.isArray(ln.pts)){
        ln.pts=ln.pts.filter((_,idx)=>!idxSet.has(idx));
      }
    });
    const count=selectedNodeKeys.size;
    selectedNodeKeys.clear();
    wires();panel();save();
    toast(`${count} ${count===1?'nodo eliminado':'nodos eliminados'}`);
    return;
  }

  const linkTargets=selectedLinkIds.size>0 ? [...selectedLinkIds] : (lk()?[lk().id]:[]);
  if(linkTargets.length){
    mark();
    const setLinks=new Set(linkTargets);
    S.links=S.links.filter(l=>!setLinks.has(l.id));
    selectedLinkIds.clear();
    sel=null;wires();panel();save();
    toast(linkTargets.length>1?`${linkTargets.length} hilos eliminados`:'Hilo eliminado');
    return;
  }
  const targets=selectedIds.size>1 ? [...selectedIds] : (sel?[sel]:[]);
  if(!targets.length)return;
  mark();
  const setDel=new Set(targets);
  S.items=S.items.filter(i=>!setDel.has(i.id));
  S.links=S.links.filter(l=>!setDel.has(l.id)&&!setDel.has(l.a)&&!setDel.has(l.b));
  selectedIds.clear();
  sel=null;inlineEditingId=null;renderAll();panel();save();
  toast(targets.length>1?`${targets.length} elementos eliminados`:'Elemento eliminado');
}

function join(a,b){
  if(!a||!b||a==b)return;
  mark();
  const l={
    id:uid(),a,b,label:'',
    color:defaultLinkFormat.color||DEFAULT_LINK_COLOR,
    width:defaultLinkFormat.width??3,
    dashPattern:defaultLinkFormat.dashPattern||'',
    dashGap:defaultLinkFormat.dashGap??8,
    dashScale:defaultLinkFormat.dashScale??1,
    cap:defaultLinkFormat.cap||'round',
    arrow:defaultLinkFormat.arrow!==false,
    arrowStyle:defaultLinkFormat.arrowStyle||DEFAULT_ARROW_STYLE,
    overlapMode:defaultLinkFormat.overlapMode||DEFAULT_OVERLAP_MODE,
    endpointMode:'none',
    theory:false,
    shape:defaultLinkFormat.shape||DEFAULT_LINK_SHAPE,
    pts:[],
    ctrl:null,
    slack:defaultLinkFormat.slack??1.22,
    sag:defaultLinkFormat.sag??90,
    stretch:defaultLinkFormat.stretch??0.12,
    labelFmt:defaultLinkFormat.labelFmt||'normal'
  };
  S.links.push(l);from=null;
  setSingleSelection(l.id);
  renderAll();panel();save();
  toast('Conexión creada');
}

function connectSelectedChain(){
  const list=getSelectedItems().filter(i=>i.type!='zona');
  if(list.length<2){toast('Selecciona al menos 2 fichas para conectar');return}
  mark();
  for(let idx=0;idx<list.length-1;idx++){
    S.links.push({
      id:uid(),a:list[idx].id,b:list[idx+1].id,
      label:'',
      color:defaultLinkFormat.color||DEFAULT_LINK_COLOR,
      width:defaultLinkFormat.width??3,
      dashPattern:defaultLinkFormat.dashPattern||'',
      dashGap:defaultLinkFormat.dashGap??8,
      dashScale:defaultLinkFormat.dashScale??1,
      cap:defaultLinkFormat.cap||'round',
      arrow:defaultLinkFormat.arrow!==false,
      arrowStyle:defaultLinkFormat.arrowStyle||DEFAULT_ARROW_STYLE,
      overlapMode:defaultLinkFormat.overlapMode||DEFAULT_OVERLAP_MODE,
      endpointMode:'none',
      theory:false,
      shape:defaultLinkFormat.shape||DEFAULT_LINK_SHAPE,
      pts:[],
      ctrl:null,
      slack:defaultLinkFormat.slack??1.22,
      sag:defaultLinkFormat.sag??90,
      stretch:defaultLinkFormat.stretch??0.12,
      labelFmt:defaultLinkFormat.labelFmt||'normal'
    });
  }
  wires();save();
  toast(`Conectadas ${list.length} fichas`);
}

const zoomAt=(factor,cx,cy)=>{
  if(!panHeld.size)stopPan();
  const nz=Math.min(2.5,Math.max(.02,V.z*factor));
  V.x=cx-(cx-V.x)*(nz/V.z);V.y=cy-(cy-V.y)*(nz/V.z);V.z=nz;
  applyCamera();save();
};

const resetCamera=()=>{
  const r=$('#view').getBoundingClientRect();
  const visItems=S.items.filter(vis).concat(folderBoxes());
  if(!visItems.length){
    V={x:80,y:60,z:1};
  }else{
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    visItems.forEach(it=>{
      const el=$(`#world .c[data-i="${it.id}"]`);
      const w=it.w||el?.offsetWidth||235;
      const h=it.h||el?.offsetHeight||130;
      minX=Math.min(minX,it.x);
      minY=Math.min(minY,it.y);
      maxX=Math.max(maxX,it.x+w);
      maxY=Math.max(maxY,it.y+h);
    });
    const bw=Math.max(120,maxX-minX);
    const bh=Math.max(100,maxY-minY);
    const padX=64,padY=64;
    const fitZ=Math.min(1.25,Math.max(.02,Math.min((r.width-padX*2)/bw,(r.height-padY*2)/bh)));
    V.z=fitZ;
    V.x=(r.width - bw*fitZ)/2 - minX*fitZ;
    V.y=(r.height - bh*fitZ)/2 - minY*fitZ;
  }
  applyCamera();save();
  toast('Vista centrada');
};

function syncZoneLock(){
  const on=!!F.lockZones,b=$('#zoneLockBtn');
  $('#view').classList.toggle('zlock',on);
  b.textContent=on?'🔒 Zonas bloqueadas':'🔓 Zonas';
  b.classList.toggle('on',on);
  b.setAttribute('aria-pressed',on);
}

$('#hud').onclick=e=>{
  if(e.target.closest('#zoneLockBtn')){
    F.lockZones=!F.lockZones;
    if(F.lockZones){
      S.items.filter(i=>i.type==='zona').forEach(i=>{selectedIds.delete(i.id);if(sel===i.id)sel=null;if(from===i.id)from=null});
      syncSelectionClasses();panel();
    }
    syncZoneLock();save();
    toast(F.lockZones?'Zonas bloqueadas':'Zonas desbloqueadas');
    return;
  }
  const z=e.target.dataset.z;if(!z)return;
  const r=$('#view').getBoundingClientRect();
  if(z=='in')zoomAt(1.18,r.width/2,r.height/2);
  else if(z=='out')zoomAt(1/1.18,r.width/2,r.height/2);
  else if(z=='reset')resetCamera();
};

$('#view').onwheel=e=>{
  e.preventDefault();
  if(!e.deltaY){V.x-=e.deltaX;applyCamera();save();return}
  const r=$('#view').getBoundingClientRect();
  const dy=Math.max(-100,Math.min(100,e.deltaY*(e.deltaMode===1?33:1)));
  zoomAt(Math.exp(-dy*0.00113),e.clientX-r.left,e.clientY-r.top);
};

function startMarqueeSelection(startClientX, startClientY, additive){
  const viewEl=$('#view');
  const worldEl=$('#world');
  const vRect=viewEl.getBoundingClientRect();
  const x0=(startClientX - vRect.left - V.x)/V.z;
  const y0=(startClientY - vRect.top - V.y)/V.z;

  const box=document.createElement('div');
  box.className='marquee';
  box.style.left=x0+'px';
  box.style.top=y0+'px';
  box.style.width='0px';
  box.style.height='0px';
  worldEl.appendChild(box);

  const baseItems=additive ? new Set(selectedIds) : new Set();
  const baseLinks=additive ? new Set(selectedLinkIds) : new Set();
  const baseNodes=additive ? new Set(selectedNodeKeys) : new Set();

  const updateRect=ev=>{
    const x1=(ev.clientX - vRect.left - V.x)/V.z;
    const y1=(ev.clientY - vRect.top - V.y)/V.z;
    const left=Math.min(x0,x1), top=Math.min(y0,y1);
    const width=Math.abs(x1-x0), height=Math.abs(y1-y0);
    box.style.left=left+'px';
    box.style.top=top+'px';
    box.style.width=width+'px';
    box.style.height=height+'px';
    return{left,top,right:left+width,bottom:top+height};
  };

  const onMove=ev=>{
    const rect=updateRect(ev);
    const nextItems=new Set(baseItems);
    const nextLinks=new Set(baseLinks);
    const nextNodes=new Set(baseNodes);

    S.items.filter(vis).forEach(it=>{
      const b=cardBox(it);
      if(!b)return;
      const overlaps=!(b.right<rect.left || b.left>rect.right || b.bottom<rect.top || b.top>rect.bottom);
      if(overlaps && !(F.lockZones && it.type==='zona'))nextItems.add(it.id);
    });

    S.links.forEach(ln=>{
      if(Array.isArray(ln.pts)){
        ln.pts.forEach((pt,idx)=>{
          if(pt[0]>=rect.left && pt[0]<=rect.right && pt[1]>=rect.top && pt[1]<=rect.bottom){
            nextNodes.add(nodeKey(ln.id,idx));
            nextLinks.add(ln.id);
          }
        });
      }
      const a=get(ln.a), b=get(ln.b);
      const pA=a?pinPos(a):null, pB=b?pinPos(b):null;
      if(pA && pB){
        const hitSeg=segmentHitsRect(pA,pB,{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom});
        if(hitSeg)nextLinks.add(ln.id);
      }
    });

    selectedIds=nextItems;
    selectedLinkIds=nextLinks;
    selectedNodeKeys=nextNodes;
    sel=[...selectedIds].at(-1)||[...selectedLinkIds].at(-1)||null;
    syncSelectionClasses();
    wires();
  };

  const onUp=()=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    box.remove();
    panel();
  };

  window.addEventListener('pointermove',onMove);
  window.addEventListener('pointerup',onUp);
}

function startPanning(startX, startY){
  const px=V.x, py=V.y;
  $('#view').classList.add('panning');
  const mm=ev=>{V.x=px+ev.clientX-startX;V.y=py+ev.clientY-startY;applyCamera()};
  const mu=()=>{
    window.removeEventListener('pointermove',mm);
    window.removeEventListener('pointerup',mu);
    $('#view').classList.remove('panning');
    save();
  };
  window.addEventListener('pointermove',mm);
  window.addEventListener('pointerup',mu);
}

$('#view').addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()});

$('#view').onpointerdown=e=>{
  if(e.target.closest('.hud'))return;
  if(e.target.isContentEditable)return; /* editando texto: no arrastrar ni seleccionar */
  if(e.button==2||e.button==1){
    if(e.button==1)e.preventDefault();
    didRightDragPan=false;
    const sx=e.clientX, sy=e.clientY, px=V.x, py=V.y;
    const mm=ev=>{
      if(Math.hypot(ev.clientX-sx, ev.clientY-sy)>5)didRightDragPan=true;
      if(didRightDragPan){
        $('#view').classList.add('panning');
        V.x=px+ev.clientX-sx;V.y=py+ev.clientY-sy;applyCamera();
      }
    };
    const mu=()=>{
      window.removeEventListener('pointermove',mm);
      window.removeEventListener('pointerup',mu);
      $('#view').classList.remove('panning');
      if(didRightDragPan)save();
    };
    window.addEventListener('pointermove',mm);
    window.addEventListener('pointerup',mu);
    return;
  }
  if(e.button!=0)return;
  closePopups();
  clearNativeBrowserSelection();

  const ch=e.target.closest('.ctrl-handle');
  if(ch){
    const lid=ch.dataset.ch;
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj){
      mark();
      const vRect=$('#view').getBoundingClientRect();
      const mm=ev=>{
        const wx=(ev.clientX-vRect.left-V.x)/V.z;
        const wy=(ev.clientY-vRect.top-V.y)/V.z;
        lObj.ctrl=[+(wx.toFixed(1)),+(wy.toFixed(1))];
        wires();
      };
      const mu=()=>{window.removeEventListener('pointermove',mm);window.removeEventListener('pointerup',mu);save()};
      window.addEventListener('pointermove',mm);window.addEventListener('pointerup',mu);
      return;
    }
  }

  const nh=e.target.closest('.node-handle');
  if(nh){
    const lid=nh.dataset.nh, nidx=+nh.dataset.nidx;
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj && Array.isArray(lObj.pts) && lObj.pts[nidx]){
      const k=nodeKey(lid,nidx);
      if(e.shiftKey){
        if(selectedNodeKeys.has(k))selectedNodeKeys.delete(k);
        else selectedNodeKeys.add(k);
      }else if(!selectedNodeKeys.has(k)){
        selectedNodeKeys.clear();
        selectedNodeKeys.add(k);
      }
      setSingleSelection(lid);
      selectedNodeKeys.add(k);
      panel();wires();

      mark();
      const vRect=$('#view').getBoundingClientRect();
      const startPt=[...lObj.pts[nidx]];
      const startWorldX=(e.clientX-vRect.left-V.x)/V.z;
      const startWorldY=(e.clientY-vRect.top-V.y)/V.z;
      const movingNodes=getSelectedNodes().map(n=>({pt:n.pt, orig:[...n.pt]}));
      if(!movingNodes.some(n=>n.pt===lObj.pts[nidx]))movingNodes.push({pt:lObj.pts[nidx], orig:startPt});

      const mm=ev=>{
        const wx=(ev.clientX-vRect.left-V.x)/V.z;
        const wy=(ev.clientY-vRect.top-V.y)/V.z;
        const dx=wx-startWorldX, dy=wy-startWorldY;
        movingNodes.forEach(mn=>{
          mn.pt[0]=+((mn.orig[0]+dx).toFixed(1));
          mn.pt[1]=+((mn.orig[1]+dy).toFixed(1));
        });
        wires();
      };
      const mu=()=>{window.removeEventListener('pointermove',mm);window.removeEventListener('pointerup',mu);save()};
      window.addEventListener('pointermove',mm);window.addEventListener('pointerup',mu);
      return;
    }
  }

  const p=e.target.closest('.pin,.pin-hit');
  if(p){
    e.preventDefault();
    startThread(p.dataset.p,e);
    return;
  }

  const lg=e.target.closest('g[data-l]');
  if(lg){
    if(e.shiftKey){toggleLinkSelection(lg.dataset.l);}
    else{setSingleSelection(lg.dataset.l);}
    panel();wires();
    return;
  }

  const rs=e.target.closest('.rs'),c=e.target.closest('.c');
  if(rs&&c){
    const i=get(c.dataset.i);if(!i)return;
    mark();
    const sx=e.clientX,sy=e.clientY,sw=i.w,sh=c.offsetHeight;
    const snapV=v=>F.snap?Math.round(v/24)*24:v;
    const mm=ev=>{
      i.w=Math.max(180,snapV(sw+(ev.clientX-sx)/V.z));
      if(i.type=='zona'||i.h>0)i.h=Math.max(110,snapV(sh+(ev.clientY-sy)/V.z));
      syncCardGeometryOnly(i);
      scheduleWires();
    };
    const mu=()=>{window.removeEventListener('pointermove',mm);window.removeEventListener('pointerup',mu);wires();save()};
    window.addEventListener('pointermove',mm);window.addEventListener('pointerup',mu);
    return;
  }

  if(c){
    const id=c.dataset.i;
    const i=get(id);
    if(!i)return;
    if(inlineEditingId===id)return;

    if(from&&from!=id){join(from,id);return}

    if(e.shiftKey){
      toggleItemSelection(id);
      panel();
      return;
    }

    if(!isItemSelected(id)){
      setSingleSelection(id);
      panel();
    }

    let dragTargets=(selectedIds.size>1 && selectedIds.has(id))
      ? getSelectedItems()
      : [i];
    const kids=new Set(dragTargets),q=[...kids];
    while(q.length){const z=q.shift();if(z.type!=='zona')continue;const zw=z.w||400,zh=z.h||300;
      S.items.forEach(it=>{if(kids.has(it)||!vis(it))return;const e=$(`#world .c[data-i="${it.id}"]`),
        cx=it.x+(it.w||235)/2,cy=it.y+(it.h>0?it.h:(e?.offsetHeight||120))/2;
        if(cx>z.x&&cx<z.x+zw&&cy>z.y&&cy<z.y+zh){kids.add(it);q.push(it)}})}
    const own=new Set(dragTargets);dragTargets=[...kids];
    const origins=dragTargets.map(it=>({it, ox:it.x, oy:it.y, kid:!own.has(it)}));
    const lead=origins.find(o=>o.it===i)||origins[0];
    const ptMoves=S.links.filter(l=>Array.isArray(l.pts)&&kids.has(get(l.a))&&kids.has(get(l.b))).flatMap(l=>l.pts.map(p=>({p,o:[...p]})));

    mark();
    const sx=e.clientX,sy=e.clientY;
    const snapV=v=>F.snap?Math.round(v/24)*24:v;
    const mm=ev=>{
      const dx=(ev.clientX-sx)/V.z;
      const dy=(ev.clientY-sy)/V.z;
      const sdx=snapV(lead.ox+dx)-lead.ox,sdy=snapV(lead.oy+dy)-lead.oy;
      origins.forEach(({it,ox,oy,kid})=>{
        if(kid){it.x=ox+sdx;it.y=oy+sdy}else{it.x=snapV(ox+dx);it.y=snapV(oy+dy)}
        syncCardGeometryOnly(it);
      });
      ptMoves.forEach(({p,o})=>{p[0]=+(o[0]+sdx).toFixed(1);p[1]=+(o[1]+sdy).toFixed(1)});
      gravBoost=0.45;
      scheduleWires();
    };
    const mu=()=>{
      window.removeEventListener('pointermove',mm);
      window.removeEventListener('pointerup',mu);
      wires();save();
    };
    window.addEventListener('pointermove',mm);window.addEventListener('pointerup',mu);
    return;
  }

  if(e.shiftKey){
    startMarqueeSelection(e.clientX, e.clientY, true);
    return;
  }

  if(e.ctrlKey || e.metaKey){
    startPanning(e.clientX, e.clientY);
    return;
  }

  setSingleSelection(null);
  panel();
  startMarqueeSelection(e.clientX, e.clientY, false);
};

let noteDetailId=null;
let noteDetailEl=null;
let detailHistory=[];
let detailHistoryIndex=-1;
let cameraPanFrame=0;
let cameraPanVelocity={x:0,y:0};
let cameraPanTarget={x:0,y:0};
function rememberDetail(id){
  if(detailHistoryIndex<detailHistory.length-1)detailHistory=detailHistory.slice(0,detailHistoryIndex+1);
  if(detailHistory[detailHistory.length-1]!==id)detailHistory.push(id);
  if(detailHistory.length>100)detailHistory.shift();
  detailHistoryIndex=detailHistory.length-1;
}
function closeNoteDetail(){
  noteDetailEl?.remove();noteDetailEl=null;noteDetailId=null;
  window.miniDraw?.();
}
/* La tarjeta se dibuja entera desde los datos: sin alto fijo ni escalado */
function buildDetailCard(item){
  const card=document.createElement('div');
  card.className='c note-detail-card'+(item.theory?' th':'');
  card.style.cssText=cardStyle(item);
  card.innerHTML=cardHTML(item);
  return card;
}
function placeDetail(){
  if(!noteDetailEl)return;
  const r=$('#view').getBoundingClientRect(),nav=$('#fnav')?.getBoundingClientRect();
  const top=(nav&&nav.height?nav.bottom:r.top)+8;
  Object.assign(noteDetailEl.style,{left:r.left+10+'px',top:top+'px',maxHeight:r.bottom-top-10+'px',width:Math.min(380,r.width-20)+'px'});
}
function refreshNoteDetail(){
  if(!noteDetailEl)return;
  const item=get(noteDetailId);
  if(!item){closeNoteDetail();return}
  noteDetailEl.hidden=mode!=='tablon';
  if(noteDetailEl.hidden)return;
  placeDetail();
  const card=buildDetailCard(item),key=card.getAttribute('style').replace(/(left|top):[^;]*;/g,'')+card.className+card.innerHTML;
  const body=noteDetailEl.querySelector('.note-detail-body');
  if(body.dataset.key===noteDetailId+key)return;
  const same=body.dataset.id===noteDetailId,top=body.scrollTop;
  body.dataset.id=noteDetailId;body.dataset.key=noteDetailId+key;
  body.replaceChildren(card);
  body.scrollTop=same?top:0;
}
/* Si la nota queda debajo del panel, desplaza el tablón lo justo para verla */
function revealBesideDetail(item){
  if(!noteDetailEl)return;
  const v=$('#view').getBoundingClientRect(),p=noteDetailEl.getBoundingClientRect();
  const w=$(`#world .c[data-i="${item.id}"]`)?.offsetWidth||item.w||235,h=$(`#world .c[data-i="${item.id}"]`)?.offsetHeight||item.h||150;
  const left=item.x*V.z+V.x,topY=item.y*V.z+V.y,free=p.right-v.left+24;
  if(left>=free&&left+w*V.z<=v.width&&topY>=0&&topY+h*V.z<=v.height)return;
  stopPan();
  V.x=Math.max(free,(free+v.width-w*V.z)/2)-item.x*V.z;
  V.y=Math.max(60,(v.height-h*V.z)/2)-item.y*V.z;
  applyCamera();save();
}
function showNoteDetail(item, remember=true){
  if(!item||item.type==='zona')return;
  if(remember)rememberDetail(item.id);
  setSingleSelection(item.id);panel();
  if(!noteDetailEl){
    const box=document.createElement('aside');box.className='note-detail-panel';box.setAttribute('aria-label','Detalle de la nota');
    box.innerHTML='<div class="note-detail-head"><b>Detalle</b><button type="button" class="note-detail-close" title="Cerrar (Esc)" aria-label="Cerrar detalle">✕</button></div><div class="note-detail-body"></div>';
    box.querySelector('.note-detail-close').onclick=closeNoteDetail;
    box.addEventListener('click',e=>{
      const current=get(noteDetailId);if(!current)return;
      const mention=e.target.closest('.m'),ref=e.target.closest('.ref-pill'),step=e.target.closest('[data-step]'),pick=e.target.closest('[data-gal]');
      if(mention){const t=findItemByMention(mention.dataset.m);if(t)showNoteDetail(t)}
      else if(ref)openReferencesManager(ref.dataset.refKey);
      else if(step||pick){
        const keys=current.gallery.filter(k=>imgs[k]);
        setActiveImg(current,pick?pick.dataset.gal:keys[(keys.indexOf(current.img)+ +step.dataset.step+keys.length)%keys.length]);
        syncCardNode(current);save();refreshNoteDetail();
      }else if(e.target.closest('img.card-media'))viewer(current);
    });
    document.body.appendChild(box);noteDetailEl=box;
  }
  noteDetailId=item.id;
  refreshNoteDetail();
  revealBesideDetail(item);
  window.miniDraw?.();
}
function detailHistoryMove(delta){
  const nextIndex=detailHistoryIndex+delta;
  if(nextIndex<0||nextIndex>=detailHistory.length)return;
  const item=get(detailHistory[nextIndex]);if(!item||!vis(item))return;
  detailHistoryIndex=nextIndex;showNoteDetail(item,false);
}
function moveDetailNote(dx,dy){
  if(!noteDetailId)return;
  const current=get(noteDetailId);if(!current)return;
  const cx=current.x+(current.w||235)/2,cy=current.y+(current.h||150)/2;
  const connected=new Set(S.links.filter(l=>l.a===current.id||l.b===current.id).map(l=>l.a===current.id?l.b:l.a));
  const candidates=S.items.filter(i=>vis(i)&&i.type!=='zona'&&i.id!==current.id);
  /* "Muy cerca": hueco entre bordes de como mucho NEAR px del tablón */
  const NEAR=120;
  const rect=i=>{const el=$(`#world .c[data-i="${i.id}"]`);return {x:i.x,y:i.y,w:el?.offsetWidth||i.w||235,h:el?.offsetHeight||i.h||150}};
  const here=rect(current);
  const gapTo=i=>{const r=rect(i);return Math.hypot(Math.max(0,r.x-here.x-here.w,here.x-r.x-r.w),Math.max(0,r.y-here.y-here.h,here.y-r.y-r.h))};
  const ranked=candidates.map(i=>{
    const x=i.x+(i.w||235)/2-cx,y=i.y+(i.h||150)/2-cy;
    const forward=x*dx+y*dy,side=Math.abs(x*dy-y*dx),distance=Math.hypot(x,y);
    // Very close notes win; then connected notes; directional proximity breaks ties.
    const near=forward>0&&forward>=side*.6&&gapTo(i)<=NEAR;
    const score=(near?-200000:connected.has(i.id)?-100000:0)+(forward>0?distance+side*1.65+Math.max(0,-forward)*3:Infinity);
    return {i,score};
  }).filter(v=>Number.isFinite(v.score)).sort((a,b)=>a.score-b.score);
  if(!ranked.length)return;
  const next=ranked[0].i;rememberDetail(next.id);
  showNoteDetail(next,false);
}
const panHeld=new Set();
function smoothKeyboardPan(dx,dy){
  panHeld.add(dx>0?'left':dx<0?'right':dy>0?'up':'down');
  if(cameraPanFrame)return;
  let last=performance.now();
  const tick=ts=>{
    const dt=Math.max(0,Math.min(.05,(ts-last)/1000));last=ts;
    const x=(panHeld.has('left')?1:0)-(panHeld.has('right')?1:0);
    const y=(panHeld.has('up')?1:0)-(panHeld.has('down')?1:0);
    const k=1-Math.exp(-dt/(panHeld.size?.14:.07));
    const speed=600/(x&&y?Math.SQRT2:1);
    cameraPanVelocity.x+=(x*speed-cameraPanVelocity.x)*k;
    cameraPanVelocity.y+=(y*speed-cameraPanVelocity.y)*k;
    V.x+=cameraPanVelocity.x*dt;V.y+=cameraPanVelocity.y*dt;
    applyCamera();
    if(mode==='tablon'&&(panHeld.size||Math.hypot(cameraPanVelocity.x,cameraPanVelocity.y)>12))cameraPanFrame=requestAnimationFrame(tick);
    else{stopPan();save()}
  };
  cameraPanFrame=requestAnimationFrame(tick);
}
function stopPan(){
  cancelAnimationFrame(cameraPanFrame);
  cameraPanFrame=0;cameraPanVelocity={x:0,y:0};
}
const PAN_KEYS={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
window.addEventListener('keyup',e=>panHeld.delete(PAN_KEYS[e.key.toLowerCase()]));
window.addEventListener('blur',()=>{panHeld.clear();stopPan()});
window.addEventListener('pointerdown',()=>{if(!panHeld.size)stopPan()},true);
function showShortcutHelp(){
  let dlg=$('#dlg');
  dlg.innerHTML=`<form method="dialog" class="shortcut-help"><h2>Atajos de teclado</h2><p class="muted">Los atajos de navegación se desactivan al escribir en campos de texto.</p><div class="shortcut-grid">
  <b>Mayús / Alt + Flechas</b><span>Mover las fichas seleccionadas (20 px / 4 px)</span>
  <b>WASD / Flechas</b><span>Desplazar el tablón · En detalle, ir a notas vecinas</span>
  <b>Q / E</b><span>Acercar / alejar</span><b>0</b><span>Centrar y encajar el tablón</span>
  <b>Enter / Espacio</b><span>Abrir detalle de la nota seleccionada / cerrar detalle</span><b>Esc</b><span>Cerrar detalle, menús o selección</span>
  <b>Alt + ← / →</b><span>Volver / avanzar por el historial de notas (en detalle)</span>
  <b>Ctrl + Shift + D</b><span>Duplicar la nota seleccionada</span><b>Ctrl + Shift + L</b><span>Conectar la selección o iniciar un hilo</span>
  <b>N</b><span>Crear una nota rápida</span><b>Alt + 1–9</b><span>Crear el tipo de ficha correspondiente a la barra lateral</span><b>Supr</b><span>Eliminar selección (confirma si hay hilos)</span>
  <b>C</b><span>Iniciar conexión desde la nota seleccionada</span><b>G</b><span>Crear zona: rodea la selección o la dibujas arrastrando</span><b>Ctrl + Z / Ctrl + Y</b><span>Deshacer / rehacer</span>
  <b>Ctrl + S</b><span>Guardar proyecto</span><b>?</b><span>Mostrar esta ayuda</span>
  <b>Arrastrar la chincheta</b><span>Conectar notas; en un hueco crea una nueva</span><b>Ctrl+V / soltar imagen</b><span>Crear una nota con esa imagen</span>
  <b>Rueda</b><span>Acercar o alejar</span><b>Rueda pulsada / clic derecho</b><span>Mover el tablón · menú de acciones</span><b>Enter en el buscador</b><span>Ir a la siguiente coincidencia</span></div><div class="dlg-actions"><button value="cancel">Cerrar</button></div></form>`;
  dlg.showModal();
}
document.addEventListener('keydown',e=>{
  if(e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  const k=e.key.toLowerCase();
  if(noteDetailId&&mode==='tablon'&&!$('#dlg').open&&!$('#askDlg')){
    const activate=(k==='enter'||k===' ')&&!e.target.closest?.('button,a,summary');
    if(k==='escape'||(activate&&(!sel||sel===noteDetailId))){e.preventDefault();e.stopPropagation();closeNoteDetail();return} /* Tab queda libre para navegar */
    if(e.altKey&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();e.stopPropagation();detailHistoryMove(k==='arrowleft'?-1:1);return}
    const dirs={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
    if(dirs[k]&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();e.stopPropagation();
      const body=noteDetailEl?.matches(':hover')&&noteDetailEl.querySelector('.note-detail-body');
      /* con el ratón sobre el panel, arriba/abajo desplazan la nota si no cabe entera */
      if(body&&dirs[k][1]&&body.scrollHeight>body.clientHeight+1)body.scrollBy({top:dirs[k][1]*90,behavior:e.repeat?'auto':'smooth'});
      else moveDetailNote(...dirs[k]);
      return;
    }
  }
  if((e.key==='Enter'||e.key===' ')&&sel&&!e.shiftKey&&!$('#dlg').open&&!e.target.closest?.('button,a,summary,dialog')){const item=get(sel);if(item&&item.type!=='zona'){e.preventDefault();showNoteDetail(item)}return}
  if(e.key==='?'||((e.shiftKey)&&e.key==='/')){e.preventDefault();e.stopPropagation();showShortcutHelp();return}
  if((e.ctrlKey||e.metaKey)&&k==='d'&&e.shiftKey){e.preventDefault();e.stopPropagation();$('#side [data-do=dup]')?.click();return}
  if((e.ctrlKey||e.metaKey)&&k==='l'&&e.shiftKey){e.preventDefault();e.stopPropagation();if(getSelectedItems().length>1)connectSelectedChain();else if(sel){from=sel;toast('Conexión iniciada: selecciona otra ficha')}return}
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-9]$/.test(k)){const type=Object.keys(T)[Number(k)-1];if(type){e.preventDefault();e.stopPropagation();const[x,y]=center();add(type,x,y)}return}
  if(mode==='tablon'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('#dlg').open&&!(e.shiftKey&&k.startsWith('arrow'))){
    const step=210;
    if(k==='w'||k==='arrowup'){e.preventDefault();smoothKeyboardPan(0,step)}
    else if(k==='s'||k==='arrowdown'){e.preventDefault();smoothKeyboardPan(0,-step)}
    else if(k==='a'||k==='arrowleft'){e.preventDefault();smoothKeyboardPan(step,0)}
    else if(k==='d'||k==='arrowright'){e.preventDefault();smoothKeyboardPan(-step,0)}
    else if(k==='q'){e.preventDefault();const r=$('#view').getBoundingClientRect();zoomAt(1.18,r.width/2,r.height/2)}
    else if(k==='e'){e.preventDefault();const r=$('#view').getBoundingClientRect();zoomAt(1/1.18,r.width/2,r.height/2)}
    else if(k==='0'){e.preventDefault();resetCamera()}
    else if(k==='n'){e.preventDefault();const r=$('#view').getBoundingClientRect();add('nota',(r.width/2-V.x)/V.z,(r.height/2-V.y)/V.z,{title:'Nota rápida'})}
  }
},true);

$('#view').ondblclick=e=>{
  const c=e.target.closest('.c');
  if(c){
    const i=get(c.dataset.i);
    if(!i)return;
    const interactive=e.target.closest('[data-edit],img,button,a,input,textarea,select,.tag-pill,.m,.ref-pill,.pin,.pin-hit,.rs,.galnav');
    if(!interactive){showNoteDetail(i);return}
    setSingleSelection(i.id);
    panel();
    const field=e.target.closest('[data-edit]')?.dataset.edit || 'title';
    startInlineEdit(i, field);
    return;
  }
  if(e.target.closest('.hud,#world svg.l,.fold,#fnav,#fsug,.note-detail-panel,button,select,input'))return;
  const r=$('#view').getBoundingClientRect();
  add('nota',(e.clientX-r.left-V.x)/V.z,(e.clientY-r.top-V.y)/V.z,{title:'Nota rápida'});
};

$('#view').onclick=e=>{
  const refPill=e.target.closest('.ref-pill');
  if(refPill){
    e.stopPropagation();
    openReferencesManager(refPill.dataset.refKey);
    return;
  }
  const m=e.target.closest('.m');
  if(m){
    const t=findItemByMention(m.dataset.m);
    if(t)go(t);else toast('No se encontró la ficha @'+m.dataset.m);
    return;
  }
  const tagPill=e.target.closest('.tag-pill');
  if(tagPill){
    const tagTxt=tagPill.textContent.replace(/^#+/,'').trim();
    if(tagTxt){
      F.tag = F.tag===tagTxt ? '' : tagTxt;
      renderAll();bar();
      toast(F.tag ? `Filtrando por #${tagTxt}` : 'Filtro de etiqueta quitado');
    }
    return;
  }
  const img=e.target.closest('img.card-media');
  if(img){
    const c=img.closest('.c');
    const it=c && get(c.dataset.i);
    if(it){setSingleSelection(it.id);panel();viewer(it);}
  }
};


function showContextMenu(x,y,itemsHtml){
  const ctx=$('#ctx');
  ctx.innerHTML=itemsHtml;
  ctx.style.display='block';
  ctx.style.left=Math.min(innerWidth-235,Math.max(8,x))+'px';
  const fit=()=>ctx.style.top=Math.max(8,Math.min(innerHeight-ctx.offsetHeight-8,y))+'px';
  fit();ctx.querySelector('details')?.addEventListener('toggle',fit);
}

$('#view').oncontextmenu=e=>{
  e.preventDefault();
  if(didRightDragPan){didRightDragPan=false;return}
  closePopups();
  const r=$('#view').getBoundingClientRect();
  const wx=(e.clientX-r.left-V.x)/V.z,wy=(e.clientY-r.top-V.y)/V.z;

  const nh=e.target.closest('.node-handle');
  if(nh){
    const lid=nh.dataset.nh, nidx=+nh.dataset.nidx;
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj && Array.isArray(lObj.pts)){
      showContextMenu(e.clientX,e.clientY,`
        <div class="ctx-lbl">Nodo de curva #${nidx+1}</div>
        <button data-ctx="delNode" data-lid="${lid}" data-nidx="${nidx}">✕ Quitar este nodo</button>
      `);
      return;
    }
  }

  const lg=e.target.closest('g[data-l]');
  if(lg){
    const lObj=S.links.find(x=>x.id===lg.dataset.l);
    if(lObj){
      setSingleSelection(lObj.id);panel();wires();
      const pA=mid(get(lObj.a))||[wx,wy], pB=mid(get(lObj.b))||[wx,wy];
      showContextMenu(e.clientX,e.clientY,`
        <div class="ctx-lbl">Hilo de conexión</div>
        <button data-ctx="addNodeAt" data-lid="${lObj.id}" data-x="${wx}" data-y="${wy}">+ Añadir nodo aquí</button>
        <button data-ctx="editLinkLabel" data-lid="${lObj.id}">✎ Editar etiqueta</button>
        <button data-ctx="toggleLinkArrow" data-lid="${lObj.id}">${lObj.arrow!==false?'✕ Quitar flecha':'➤ Poner flecha'}</button>
        <button data-ctx="flipLink" data-lid="${lObj.id}">⇄ Invertir dirección</button>
        <div class="ctx-sep"></div>
        <button class="btn-danger" data-ctx="delLink" data-lid="${lObj.id}">Borrar hilo</button>
      `);
      return;
    }
  }

  const c=e.target.closest('.c');
  if(c){
    const id=c.dataset.i, it=get(id);
    if(!isItemSelected(id))setSingleSelection(id);
    panel();
    const count=selectedIds.size>1?selectedIds.size:1;
    showContextMenu(e.clientX,e.clientY,`
      <div class="ctx-lbl">${count>1?`${count} fichas seleccionadas`:esc(resolveRefTokens(it?.title)||'Ficha')}</div>
      <div class="ctx-grid">
        ${count===1?`<button data-ctx="editTitle" data-id="${id}">✎<span>Renombrar</span></button><button data-ctx="editText" data-id="${id}">📝<span>Texto</span></button>`:''}
        <button data-ctx="connect" data-id="${id}">🔗<span>Conectar</span></button>
        ${selectedIds.size>=2?`<button data-ctx="connectChain">⛓<span>En cadena</span></button>`:''}
        ${it?.img?`<button data-ctx="editImg" data-id="${id}">🖼️<span>Imagen</span></button>`:''}
        <button data-ctx="dupCard" data-id="${id}">❐<span>Duplicar</span></button>
        <button class="btn-danger" data-ctx="delSel">🗑<span>Borrar${count>1?` (${count})`:''}</span></button>
      </div>
      <details class="ctx-more"><summary>Convertir en…</summary><div class="ctx-grid">${Object.entries(T).map(([tk,tv])=>`<button data-ctx="convertType" data-id="${id}" data-t="${tk}">${tv[0]}<span>${tv[1]}</span></button>`).join('')}</div></details>
    `);
    return;
  }

  showContextMenu(e.clientX,e.clientY,`
    <div class="ctx-grid">${Object.entries(T).map(([k,v])=>`<button data-ctx="add" data-t="${k}" data-x="${wx}" data-y="${wy}">${v[0]}<span>${v[1]}</span></button>`).join('')}
    <button data-ctx="pasteCard" data-x="${wx}" data-y="${wy}" title="Pegar imagen del portapapeles como ficha">📋<span>Pegar</span></button></div>
  `);
};

function startThread(a,e){
  if(!get(a))return;
  const r=$('#view').getBoundingClientRect(), sx=e.clientX, sy=e.clientY;
  const NS='http://www.w3.org/2000/svg';
  const layer=document.createElementNS(NS,'svg'), line=document.createElementNS(NS,'line');
  layer.id='threadLayer';
  const pin=document.querySelector(`#world .pin[data-p="${a}"]`)?.getBoundingClientRect();
  const x1=pin?pin.x+pin.width/2:sx, y1=pin?pin.y+pin.height/2:sy;
  Object.entries({x1,y1,x2:sx,y2:sy}).forEach(([k,v])=>line.setAttribute(k,v));
  layer.appendChild(line);document.body.appendChild(layer);
  const wx1=(x1-r.left-V.x)/V.z, wy1=(y1-r.top-V.y)/V.z;
  let px=sx, py=sy, panId=0, last=performance.now();
  const mm=ev=>{px=ev.clientX;py=ev.clientY;line.setAttribute('x2',px);line.setAttribute('y2',py)};
  const EDGE=90, MAX=900; /* margen en px y velocidad máxima en px/s */
  const push=(p,from_,to)=>p<from_+EDGE?Math.min(1,(from_+EDGE-p)/EDGE):p>to-EDGE?-Math.min(1,(p-to+EDGE)/EDGE):0;
  const autoPan=t=>{
    const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;
    if(Math.hypot(px-sx,py-sy)>30){
      const vx=push(px,r.left,r.right), vy=push(py,r.top,r.bottom);
      if(vx||vy){V.x+=vx*Math.abs(vx)*MAX*dt;V.y+=vy*Math.abs(vy)*MAX*dt;applyCamera()}
    }
    line.setAttribute('x1',r.left+V.x+wx1*V.z);line.setAttribute('y1',r.top+V.y+wy1*V.z);
    panId=requestAnimationFrame(autoPan);
  };
  panId=requestAnimationFrame(autoPan);
  const end=ev=>{
    window.removeEventListener('pointermove',mm);
    window.removeEventListener('pointerup',end);
    window.removeEventListener('pointercancel',end);
    cancelAnimationFrame(panId);save();
    layer.remove();
    if(ev.type==='pointercancel' || Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;
    const hit=document.elementFromPoint(ev.clientX,ev.clientY);
    if(!hit?.closest('#view') || hit.closest('.hud'))return;
    const b=hit.closest('.c')?.dataset.i || hit.closest('[data-p]')?.dataset.p || (hit.closest('.fold')&&'F:'+hit.closest('.fold').dataset.f);
    if(b && get(b)?.type!=='zona'){if(b!==a)join(a,b);return}
    const wx=(ev.clientX-r.left-V.x)/V.z, wy=(ev.clientY-r.top-V.y)/V.z;
    const d=openDlg('Nueva nota conectada: ¿de qué tipo?',typeGridHTML());
    d.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
      d.close();
      panelTab='write';
      const n=add(btn.dataset.pick,wx-117,wy-6,{r:0});
      join(a,n.id);
      setSingleSelection(n.id);renderAll();panel();
      const t=$('#side input[data-k="title"]');t?.focus();t?.select();
    });
  };
  window.addEventListener('pointermove',mm);
  window.addEventListener('pointerup',end);
  window.addEventListener('pointercancel',end);
}

['pointerdown','dblclick','click'].forEach(type=>$('#view').addEventListener(type,e=>{
  const el=e.target.closest('[data-gal],[data-step]');
  if(!el || (type==='pointerdown'&&e.button!==0))return;
  e.stopPropagation();
  if(type!=='click')return;
  const it=get(el.closest('.c').dataset.i);if(!it)return;
  const keys=it.gallery.filter(k=>imgs[k]);
  const key=el.dataset.gal || keys[(keys.indexOf(it.img)+ +el.dataset.step+keys.length)%keys.length];
  setActiveImg(it,key);setSingleSelection(it.id);syncCardNode(it);panel();wires();save();
  if(el.dataset.gal)viewer(it);
},true));

const ORG_MODES=[
  ['cork','📌 Corcho de detective','Grupos de notas conectadas, con aire natural'],
  ['web','🕸️ Red de conexiones','La nota clave en el centro y el resto alrededor'],
  ['cols','🗂️ Columnas por categoría','Una columna por tipo, estado o etiqueta'],
  ['story','⏳ Línea de historia','Zigzag de izquierda a derecha'],
  ['grid','▦ Cuadrícula','Filas y columnas limpias']
];
const orgOpts=()=>({mode:'',gap:50,tilt:2,order:'story',by:'type',cols:0,zones:true,onlySel:false,...F.org});

function organizeMenuHTML(){
  const o=orgOpts();
  const sel_=(k,l,list)=>`<label>${l}<select data-org="${k}">${list.map(([v,t])=>`<option value="${v}" ${String(o[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  const range=(k,l,a,b)=>`<label>${l}<input type="range" min="${a}" max="${b}" value="${o[k]}" data-org="${k}"></label>`;
  const check=(k,l)=>`<label class="chk-row"><input type="checkbox" data-org="${k}" ${o[k]?'checked':''}> <span>${l}</span></label>`;
  return `<span class="drop-title">Elige un modo</span>
    ${ORG_MODES.map(([k,n,d])=>`<button type="button" data-orgmode="${k}" class="${o.mode===k?'on':''}"><b>${n}</b><small>${d}</small></button>`).join('')}
    <span class="drop-title">Personalizar</span>
    ${range('gap','Separación',20,180)}
    ${range('tilt','Inclinación de las notas',0,8)}
    ${sel_('order','Ordenar por',[['story','Orden de la historia'],['created','Fecha de creación'],['title','Título'],['type','Tipo']])}
    ${sel_('cols','Columnas (cuadrícula)',[[0,'Automático'],[2,2],[3,3],[4,4],[5,5],[6,6],[8,8]])}
    ${sel_('by','Agrupar (columnas)',[['type','Tipo'],['status','Estado'],['tag','Primera etiqueta']])}
    ${check('zones','Poner zonas con título en las columnas')}
    ${check('onlySel','Organizar solo la selección')}
    <small class="hint">Cambiar una opción repite el último modo. Ctrl+Z deshace.</small>`;
}

function bindOrganizeMenu(){
  document.querySelectorAll('[data-orgmode]').forEach(b=>b.onclick=()=>{
    F.org={...orgOpts(),mode:b.dataset.orgmode};
    document.querySelectorAll('[data-orgmode]').forEach(x=>x.classList.toggle('on',x===b));
    organizeBoard();
  });
  document.querySelectorAll('[data-org]').forEach(el=>el.onchange=()=>{
    const k=el.dataset.org;
    F.org={...orgOpts(),[k]:el.type==='checkbox'?el.checked:['gap','tilt','cols'].includes(k)?+el.value:el.value};
    if(F.org.mode)organizeBoard();else save();
  });
}

function organizeBoard(){
  const o=orgOpts();
  if(mode!=='tablon'){mode='tablon';bar();rail()}
  renderAll(true);
  const picked=new Set(getSelectedItems().map(i=>i.id));
  const items=S.items.filter(i=>i.type!=='zona'&&vis(i)&&(!o.onlySel||picked.has(i.id)));
  if(!items.length){toast(o.onlySel?'Selecciona las notas primero':'No hay notas que organizar');return}
  const size=new Map(items.map(i=>{const el=$(`#world .c[data-i="${i.id}"]`);return [i.id,{w:el?.offsetWidth||i.w||235,h:el?.offsetHeight||180}]}));
  const W=i=>size.get(i.id).w, H=i=>size.get(i.id).h;
  const maxW=Math.max(...items.map(W)), maxH=Math.max(...items.map(H)), G=o.gap;
  const key={story:i=>+i.storyOrder||0,created:i=>i.createdAt||'',title:i=>resolveRefTokens(i.title),type:i=>i.type}[o.order];
  items.sort((a,b)=>{const x=key(a),y=key(b);return typeof x==='number'?x-y:String(x).localeCompare(String(y))});
  const x0=Math.min(...items.map(i=>i.x)), y0=Math.min(...items.map(i=>i.y));
  const pos=new Map(), zones=[];
  const masonry=(list,cols,ox,oy,gap)=>{
    const heights=Array(cols).fill(0);
    list.forEach((i,n)=>{const c=o.mode==='grid'?n%cols:heights.indexOf(Math.min(...heights));pos.set(i.id,[ox+c*(maxW+gap),oy+heights[c]]);heights[c]+=H(i)+gap});
    return [cols*(maxW+gap)-gap,Math.max(...heights)-gap];
  };
  const links=S.links.filter(l=>size.has(l.a)&&size.has(l.b));
  const near=new Map(items.map(i=>[i.id,[]]));
  links.forEach(l=>{near.get(l.a).push(l.b);near.get(l.b).push(l.a)});

  if(o.mode==='grid'){
    masonry(items,o.cols||Math.ceil(Math.sqrt(items.length*1.4)),0,0,G);
  }else if(o.mode==='cols'){
    const name=i=>o.by==='type'?T[i.type]?.[1]||'Nota':o.by==='status'?i.status||'Sin estado':parseTags(i.tags)[0]||'Sin etiqueta';
    [...new Set(items.map(name))].forEach((g,n)=>{
      const x=n*(maxW+G+60);
      const [,h]=masonry(items.filter(i=>name(i)===g),1,x,0,G);
      zones.push({title:g,x:x-25,y:-70,w:maxW+50,h:h+100});
    });
  }else if(o.mode==='story'){
    items.forEach((i,n)=>pos.set(i.id,[n*(maxW+G)*0.55,n%2?G:-H(i)-G]));
  }else if(o.mode==='web'){
    const center_=items.find(i=>i.id===sel)||[...items].sort((a,b)=>near.get(b.id).length-near.get(a.id).length)[0];
    const depth=new Map([[center_.id,0]]), queue=[center_.id];
    while(queue.length){const id=queue.shift();near.get(id).forEach(n=>{if(!depth.has(n)){depth.set(n,depth.get(id)+1);queue.push(n)}})}
    const last=Math.max(...depth.values())+1;
    const D=Math.hypot(maxW,maxH)+G;
    let radius=0;
    for(let d=0;d<=last;d++){
      const ring=items.filter(i=>(depth.get(i.id)??last)===d);
      if(!ring.length)continue;
      if(d)radius=Math.max(radius+D,ring.length*D/(2*Math.PI));
      ring.forEach((i,n)=>{const a=n/ring.length*2*Math.PI-Math.PI/2+d*0.5;pos.set(i.id,[Math.cos(a)*radius-W(i)/2,Math.sin(a)*radius-H(i)/2])});
    }
  }else{
    const seen=new Set(), groups=[];
    items.forEach(i=>{
      if(seen.has(i.id))return;
      const ids=[i.id];seen.add(i.id);
      for(let n=0;n<ids.length;n++)near.get(ids[n]).forEach(x=>{if(!seen.has(x)){seen.add(x);ids.push(x)}});
      groups.push(ids.map(id=>items.find(x=>x.id===id)));
    });
    const loose=groups.filter(g=>g.length===1).flat();
    const all=groups.filter(g=>g.length>1).sort((a,b)=>b.length-a.length);
    if(loose.length)all.push(loose);
    const rowMax=Math.max(1300,Math.sqrt(items.length)*(maxW+G)*1.6);
    let x=0,y=0,rowH=0;
    all.forEach(g=>{
      const cols=Math.ceil(Math.sqrt(g.length)), width=cols*(maxW+G);
      if(x&&x+width>rowMax){x=0;y+=rowH+G*2;rowH=0}
      const [w,h]=masonry(g,cols,x,y,G);
      g.forEach(i=>{const p=pos.get(i.id);p[0]+=(Math.random()-.5)*G*.6;p[1]+=(Math.random()-.5)*G*.6});
      x+=w+G*2;rowH=Math.max(rowH,h);
    });
  }

  mark();
  const minX=Math.min(...[...pos.values()].map(p=>p[0])), minY=Math.min(...[...pos.values()].map(p=>p[1]));
  const place=(x,y)=>[Math.round(x0+x-minX),Math.round(y0+y-minY)];
  items.forEach(i=>{[i.x,i.y]=place(...pos.get(i.id));i.r=+((Math.random()*2-1)*o.tilt).toFixed(2)});
  F.tilt=o.tilt>0;
  S.items=S.items.filter(i=>!i.autoZone||o.onlySel||!vis(i)); /* conserva las zonas de otras carpetas */
  if(o.mode==='cols'&&o.zones&&!o.onlySel){
    zones.forEach(z=>{
      const [x,y]=place(z.x,z.y);
      const zone={id:uid(),type:'zona',autoZone:true,folderId:items[0].folderId??null,title:z.title,handle:'',x,y,w:z.w,h:z.h,r:0,text:'',fields:[],color:'#8b6cef',border:getThemeBorderDefaultColor(),icon:'▭',status:'',tags:'',when:'',ann:[],createdAt:new Date().toISOString()};
      normalizeItemFields(zone);S.items.unshift(zone);
    });
  }
  renderAll(true);panel();

  const boxes=items.map(i=>[i.x,i.y,i.x+W(i),i.y+H(i)]);
  const L=Math.min(...boxes.map(b=>b[0])),Tp=Math.min(...boxes.map(b=>b[1]))-80;
  const bw=Math.max(...boxes.map(b=>b[2]))-L, bh=Math.max(...boxes.map(b=>b[3]))-Tp;
  const view=$('#view').getBoundingClientRect();
  V.z=Math.max(.25,Math.min(1,(view.width-60)/bw,(view.height-60)/bh));
  V.x=(view.width-bw*V.z)/2-L*V.z;V.y=(view.height-bh*V.z)/2-Tp*V.z;
  applyCamera();wires();save();
  toast('Tablón organizado · Ctrl+Z para deshacer');
}
/* Resaltado de conexiones: solo para la nota seleccionada, no al pasar el ratón */
var focusQueued=false;
function focusRefresh(){
  if(focusQueued)return;
  focusQueued=true;
  queueMicrotask(()=>{
    focusQueued=false;
    const item=sel&&selectedIds.size<=1?get(sel):null;
    const id=item&&item.type!=='zona'?item.id:null;
    glow(id);
    document.querySelectorAll('#world .c').forEach(e=>e.classList.toggle('focused',e.dataset.i===id));
    window.miniDraw?.();
  });
}

/* ---- Zonas: crear, redimensionar y editar ---- */
(()=>{
  const view=$('#view'), world=$('#world');
  const COLORS=['#8b6cef','#3f7fd9','#2f9e6b','#d99a2b','#e5484d','#8a8f98'];
  const zone=()=>{const i=sel&&selectedIds.size<=1?get(sel):null;return i&&i.type==='zona'&&!F.lockZones&&mode==='tablon'&&vis(i)?i:null};
  const picked=()=>mode==='tablon'?getSelectedItems().filter(i=>i.type!=='zona'&&vis(i)):[];
  const sizeOf=i=>{const el=$(`#world .c[data-i="${i.id}"]`);return {w:el?.offsetWidth||i.w||235,h:el?.offsetHeight||i.h||150}};
  const snap=v=>F.snap?Math.round(v/24)*24:v;
  const toWorld=(x,y)=>{const r=view.getBoundingClientRect();return [(x-r.left-V.x)/V.z,(y-r.top-V.y)/V.z]};
  const bounds=list=>{
    const b=list.map(i=>{const s=sizeOf(i);return [i.x,i.y,i.x+s.w,i.y+s.h]});
    const x=Math.min(...b.map(v=>v[0]))-32, y=Math.min(...b.map(v=>v[1]))-52;
    return {x:Math.round(x),y:Math.round(y),w:Math.round(Math.max(...b.map(v=>v[2]))+32-x),h:Math.round(Math.max(...b.map(v=>v[3]))+32-y)};
  };
  function create(rect){
    const z=add('zona',rect.x,rect.y,{w:Math.max(180,rect.w),h:Math.max(110,rect.h),r:0});
    setSingleSelection(z.id);panel();
    requestAnimationFrame(()=>{refresh();bar_.querySelector('input')?.select()});
  }
  const wrap=list=>create(bounds(list));

  /* dibujar una zona arrastrando */
  let drawing=false;
  function setDraw(on){
    drawing=on;view.classList.toggle('zone-draw',on);
    if(on)toast('Arrastra para dibujar la zona · Esc cancela');
  }
  const start=()=>{const list=picked();if(list.length>1)wrap(list);else setDraw(!drawing)};
  window.addEventListener('pointerdown',e=>{
    if(!drawing||e.button!==0||!e.target.closest?.('#view')||e.target.closest('.hud,#fnav'))return;
    e.preventDefault();e.stopImmediatePropagation();
    const sx=e.clientX, sy=e.clientY, ghost=document.body.appendChild(document.createElement('div'));
    ghost.className='zone-ghost';
    const draw=ev=>Object.assign(ghost.style,{left:Math.min(sx,ev.clientX)+'px',top:Math.min(sy,ev.clientY)+'px',width:Math.abs(ev.clientX-sx)+'px',height:Math.abs(ev.clientY-sy)+'px'});
    const up=ev=>{
      removeEventListener('pointermove',draw);removeEventListener('pointerup',up);ghost.remove();setDraw(false);
      const [x1,y1]=toWorld(Math.min(sx,ev.clientX),Math.min(sy,ev.clientY)), [x2,y2]=toWorld(Math.max(sx,ev.clientX),Math.max(sy,ev.clientY));
      const tiny=Math.hypot(ev.clientX-sx,ev.clientY-sy)<12;
      create(tiny?{x:x1,y:y1,w:500,h:360}:{x:snap(x1),y:snap(y1),w:snap(x2-x1),h:snap(y2-y1)});
    };
    addEventListener('pointermove',draw);addEventListener('pointerup',up);
  },true);
  $('#rail').addEventListener('click',e=>{
    if(e.target.closest('[data-add="zona"]')&&mode==='tablon'){e.stopPropagation();start()}
  },true);
  window.addEventListener('keydown',e=>{
    if($('#dlg').open||$('#askDlg')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    if(e.key==='Escape'&&drawing){e.preventDefault();e.stopImmediatePropagation();setDraw(false)}
    else if(e.key.toLowerCase()==='g'&&mode==='tablon'){e.preventDefault();const list=picked();list.length?wrap(list):setDraw(!drawing)}
  },true);

  /* tiradores: en una capa propia, por encima de las notas y con tamaño constante en pantalla */
  const handles=document.createElement('div');handles.className='zh';
  handles.innerHTML=['n','s','e','w','nw','ne','sw','se'].map(d=>`<div class="zh-${d}" data-dir="${d}" title="Arrastra para cambiar el tamaño"></div>`).join('');
  ['dblclick','click'].forEach(t=>handles.addEventListener(t,e=>e.stopPropagation()));
  handles.addEventListener('pointerdown',e=>{
    const dir=e.target.dataset.dir, z=zone();
    if(!dir||!z||e.button!==0)return;
    e.preventDefault();e.stopPropagation();mark();
    const sx=e.clientX, sy=e.clientY, o={x:z.x,y:z.y,w:z.w,h:z.h};
    const move=ev=>{
      const dx=(ev.clientX-sx)/V.z, dy=(ev.clientY-sy)/V.z;
      if(dir.includes('e'))z.w=Math.max(180,snap(o.w+dx));
      if(dir.includes('s'))z.h=Math.max(110,snap(o.h+dy));
      if(dir.includes('w')){z.w=Math.max(180,snap(o.w-dx));z.x=o.x+o.w-z.w}
      if(dir.includes('n')){z.h=Math.max(110,snap(o.h-dy));z.y=o.y+o.h-z.h}
      syncCardGeometryOnly(z);scheduleWires();
    };
    const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);wires();save()};
    addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  });

  /* barra flotante: siempre visible aunque la zona sea enorme */
  const bar_=document.body.appendChild(document.createElement('div'));
  bar_.className='zone-bar';bar_.hidden=true;
  let barKey='';
  bar_.addEventListener('focusin',e=>{if(e.target.matches('input'))mark()});
  bar_.addEventListener('input',e=>{const z=zone();if(z&&e.target.matches('input')){z.title=e.target.value;syncCardNode(z);save()}});
  bar_.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape'){e.stopPropagation();e.target.blur();panel()}});
  bar_.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;b.blur();
    if(b.dataset.act==='wrap'){wrap(picked());return}
    const z=zone();if(!z)return;
    if(b.dataset.color){mark();z.color=b.dataset.color;syncCardNode(z);panel();save()}
    else if(b.dataset.act==='fit'){
      const inside=S.items.filter(i=>i.type!=='zona'&&vis(i)&&(()=>{const s=sizeOf(i),cx=i.x+s.w/2,cy=i.y+s.h/2;return cx>z.x&&cx<z.x+z.w&&cy>z.y&&cy<z.y+z.h})());
      if(!inside.length){toast('La zona no tiene notas dentro');return}
      mark();Object.assign(z,bounds(inside));syncCardGeometryOnly(z);wires();save();
    }else if(b.dataset.act==='del'){del()}
  });

  function refresh(){
    const z=zone(), list=z?[]:picked(), r=view.getBoundingClientRect();
    if(z){
      if(!handles.isConnected)world.appendChild(handles);
      const s=handles.style;
      s.left=z.x+'px';s.top=z.y+'px';s.width=z.w+'px';s.height=z.h+'px';s.setProperty('--iz',1/V.z);
    }else handles.remove();
    const key=z?'z'+z.id+(z.color||''):list.length>1?'s'+list.length:'';
    if(key!==barKey){
      barKey=key;
      bar_.innerHTML=z
        ?`<input value="${esc(z.title)}" aria-label="Nombre de la zona">${COLORS.map(k=>`<button type="button" class="swatch ${z.color===k?'on':''}" data-color="${k}" style="background:${k}" aria-label="Color ${k}"></button>`).join('')}<button type="button" data-act="fit" title="Ajustar la zona a las notas que contiene">⤢ Ajustar</button><button type="button" data-act="del" title="Borrar la zona (las notas se conservan)">🗑</button>`
        :key?`<button type="button" data-act="wrap">▭ Crear zona con ${list.length} notas</button>`:'';
    }
    bar_.hidden=!key;
    if(!key)return;
    const box=z?z:bounds(list);
    const cx=r.left+V.x+(box.x+box.w/2)*V.z, top=r.top+V.y+box.y*V.z-bar_.offsetHeight-14;
    const half=bar_.offsetWidth/2, navBottom=$('#fnav')?.getBoundingClientRect().bottom||r.top;
    bar_.style.left=Math.max(r.left+half+8,Math.min(r.right-half-8,cx))+'px';
    bar_.style.top=Math.max(navBottom+8,Math.min(r.bottom-bar_.offsetHeight-60,top))+'px';
  }
  (function loop(){refresh();requestAnimationFrame(loop)})();
})();
