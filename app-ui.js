

function openTimelineGroupsModal(focusGroupId=null){
  closePopups();
  ensureTimelineGroups();
  const d=$('#dock');

  const renderGroupsDlg=()=>{
    const top=d.querySelector('.tg-list')?.scrollTop||0;
    requestAnimationFrame(()=>{const l=d.querySelector('.tg-list');if(l)l.scrollTop=top});
    d.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <h3 style="margin:0">🏷️ Grupos / eventos de la línea temporal y tipografía</h3>
      <button type="button" id="tgCloseBtn">✕</button>
    </div>
    <p style="margin:6px 0 12px;color:var(--mut);font-size:12.5px">
      Personaliza el nombre y el estilo tipográfico de cada grupo para probar cuál queda mejor en tu cronología.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
      <input id="tgTitleInp" placeholder="Nombre del grupo (ej: Carretera Inicial, Mansión…)" style="flex:1.5;min-width:210px">
      <input id="tgNotesInp" placeholder="Nota breve opcional…" style="flex:1;min-width:160px">
      <button type="button" class="on" id="tgAddBtn">+ Crear grupo</button>
    </div>
    <div class="tg-list" style="display:grid;gap:10px;max-height:62vh;overflow:auto">
      ${S.timelineGroups.map(g=>{
        normalizeGroupStyle(g);
        const st=g.style;
        const count=S.items.filter(it=>it.type!=='zona' && getTimelineGroupForItem(it)?.id===g.id).length;
        return `<div class="pal-card" style="${focusGroupId===g.id?'outline:2px solid var(--ac)':''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <span style="font-size:11px;color:var(--ac-2);font-weight:700">Grupo · ${count} ${count===1?'nota':'notas'}</span>
            <div style="display:flex;gap:4px">
              <button type="button" data-tg-toggle="${esc(g.id)}">${g.collapsed?'▸ Expandir':'▾ Recoger'}</button>
              <button type="button" class="btn-danger" data-tg-del="${esc(g.id)}">✕</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input data-tg-title="${esc(g.id)}" value="${esc(g.title)}" placeholder="Nombre del grupo">
            <input data-tg-notes="${esc(g.id)}" value="${esc(g.notes||'')}" placeholder="Descripción opcional…">
          </div>
          <div style="padding:8px 10px;border-radius:8px;background:${esc(st.bgColor)};border:1.5px solid ${esc(st.borderColor)}">
            <div style="${getGroupTitleCss(g)}">${esc(st.prefixIcon)} ${esc(formatGroupDisplayTitle(g) || 'Vista previa del grupo')}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;align-items:center;font-size:12px">
            <label style="display:grid;gap:3px"><span>Tipografía</span>
              <select data-gs-font="${esc(g.id)}">${GROUP_FONTS.map(([fk,fl])=>`<option value="${fk}" style="font-family:${esc(getGroupFontFamily(fk))}" ${st.fontKey===fk?'selected':''}>${fl}</option>`).join('')}</select>
            </label>
            <label style="display:grid;gap:3px"><span>Tamaño (${st.fontSize}px)</span>
              <input type="range" min="11" max="48" step="0.5" data-gs-size="${esc(g.id)}" value="${st.fontSize}">
            </label>
            <label style="display:grid;gap:3px"><span>Peso</span>
              <select data-gs-weight="${esc(g.id)}">
                <option value="400" ${st.fontWeight==400?'selected':''}>Regular (400)</option>
                <option value="600" ${st.fontWeight==600?'selected':''}>Seminegrita (600)</option>
                <option value="700" ${st.fontWeight==700?'selected':''}>Negrita (700)</option>
                <option value="800" ${st.fontWeight==800?'selected':''}>Extra (800)</option>
                <option value="900" ${st.fontWeight==900?'selected':''}>Black (900)</option>
              </select>
            </label>
            <label style="display:grid;gap:3px"><span>Espaciado (${st.letterSpacing}em)</span>
              <input type="range" min="-0.04" max="0.22" step="0.01" data-gs-spacing="${esc(g.id)}" value="${st.letterSpacing}">
            </label>
            <label style="display:grid;gap:3px"><span>Transformación</span>
              <select data-gs-transform="${esc(g.id)}">
                <option value="none" ${st.transform==='none'?'selected':''}>Normal</option>
                <option value="uppercase" ${st.transform==='uppercase'?'selected':''}>MAYÚSCULAS</option>
                <option value="capitalize" ${st.transform==='capitalize'?'selected':''}>Tipo Título</option>
                <option value="lowercase" ${st.transform==='lowercase'?'selected':''}>minúsculas</option>
              </select>
            </label>
            <label style="display:grid;gap:3px"><span>Alineación</span>
              <select data-gs-align="${esc(g.id)}">
                <option value="left" ${st.align==='left'?'selected':''}>Izquierda</option>
                <option value="center" ${st.align==='center'?'selected':''}>Centrado</option>
                <option value="right" ${st.align==='right'?'selected':''}>Derecha</option>
              </select>
            </label>
            <div style="display:flex;gap:8px;align-items:center">
              <label style="display:grid;gap:2px"><span>Texto</span><input type="color" data-gs-text="${esc(g.id)}" value="${esc(st.textColor)}"></label>
              <label style="display:grid;gap:2px"><span>Borde</span><input type="color" data-gs-border="${esc(g.id)}" value="${esc(st.borderColor)}"></label>
              <label style="display:grid;gap:2px"><span>Fondo</span><input type="color" data-gs-bg="${esc(g.id)}" value="${esc(st.bgColor)}"></label>
              <label style="display:grid;gap:2px"><span>Icono</span><input type="text" data-gs-icon="${esc(g.id)}" value="${esc(st.prefixIcon)}" style="width:48px;text-align:center"></label>
            </div>
            ${GROUP_EXTRA.map(([k,l,a,b,c])=>`<label style="display:grid;gap:3px"><span>${l}</span>${Array.isArray(a)
              ?`<select data-gx="${k}" data-g="${esc(g.id)}">${a.map(([val,txt])=>`<option value="${val}" ${st[k]===val?'selected':''}>${txt}</option>`).join('')}</select>`
              :`<input type="range" min="${a}" max="${b}" step="${c}" value="${st[k]}" data-gx="${k}" data-g="${esc(g.id)}">`}</label>`).join('')}
            <button type="button" data-gx-all="${esc(g.id)}">Copiar estilo a todos</button>
            <button type="button" data-gx-reset="${esc(g.id)}">Restablecer estilo</button>
          </div>
        </div>`;
      }).join('') || '<div style="color:var(--mut);font-size:13px">Aún no has creado grupos. Crea por ejemplo «Carretera Inicial».</div>'}
    </div>`;

    $('#tgCloseBtn').onclick=()=>d.close();
    $('#tgAddBtn').onclick=()=>{
      const title=($('#tgTitleInp').value||'').trim();
      if(!title){toast('Escribe un nombre para el grupo');return}
      mark();
      S.timelineGroups.push({
        id:'tg-'+uid(),
        title,
        notes:($('#tgNotesInp').value||'').trim(),
        collapsed:false,
        style:{...DEFAULT_GROUP_STYLE}
      });
      renderGroupsDlg();
      renderAll();panel();save();
      toast(`Grupo «${title}» creado`);
    };

    const reRenderStyleAndViews=()=>{
      renderGroupsDlg();
      renderAll();
      save();
    };

    d.querySelectorAll('[data-tg-toggle]').forEach(btn=>{
      btn.onclick=()=>{
        const grp=S.timelineGroups.find(x=>x.id===btn.dataset.tgToggle);
        if(grp){
          grp.collapsed=!grp.collapsed;
          reRenderStyleAndViews();
        }
      };
    });

    d.querySelectorAll('[data-tg-title]').forEach(el=>{
      el.oninput=()=>{
        const grp=S.timelineGroups.find(x=>x.id===el.dataset.tgTitle);
        if(grp){grp.title=el.value;renderSoon();save();}
      };
    });
    d.querySelectorAll('[data-tg-notes]').forEach(el=>{
      el.oninput=()=>{
        const grp=S.timelineGroups.find(x=>x.id===el.dataset.tgNotes);
        if(grp){grp.notes=el.value;save();}
      };
    });
    d.querySelectorAll('[data-gs-font]').forEach(el=>{
      el.onchange=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsFont);if(g){normalizeGroupStyle(g);g.style.fontKey=el.value;reRenderStyleAndViews();}};
    });
    d.querySelectorAll('[data-gs-size]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsSize);if(g){normalizeGroupStyle(g);g.style.fontSize=+el.value;renderAll();save();}};
      el.onchange=reRenderStyleAndViews;
    });
    d.querySelectorAll('[data-gs-weight]').forEach(el=>{
      el.onchange=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsWeight);if(g){normalizeGroupStyle(g);g.style.fontWeight=+el.value;reRenderStyleAndViews();}};
    });
    d.querySelectorAll('[data-gs-spacing]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsSpacing);if(g){normalizeGroupStyle(g);g.style.letterSpacing=+el.value;renderAll();save();}};
      el.onchange=reRenderStyleAndViews;
    });
    d.querySelectorAll('[data-gs-transform]').forEach(el=>{
      el.onchange=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsTransform);if(g){normalizeGroupStyle(g);g.style.transform=el.value;reRenderStyleAndViews();}};
    });
    d.querySelectorAll('[data-gs-align]').forEach(el=>{
      el.onchange=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsAlign);if(g){normalizeGroupStyle(g);g.style.align=el.value;reRenderStyleAndViews();}};
    });
    d.querySelectorAll('[data-gs-text]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsText);if(g){normalizeGroupStyle(g);g.style.textColor=el.value;renderAll();save();}};
    });
    d.querySelectorAll('[data-gs-border]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsBorder);if(g){normalizeGroupStyle(g);g.style.borderColor=el.value;renderAll();save();}};
    });
    d.querySelectorAll('[data-gs-bg]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsBg);if(g){normalizeGroupStyle(g);g.style.bgColor=el.value;renderAll();save();}};
    });
    d.querySelectorAll('[data-gs-icon]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gsIcon);if(g){normalizeGroupStyle(g);g.style.prefixIcon=el.value;renderAll();save();}};
    });

    d.querySelectorAll('[data-gx]').forEach(el=>{
      el.oninput=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.g);if(g){g.style[el.dataset.gx]=el.type==='range'?+el.value:el.value;renderAll(true);save();}};
      el.onchange=reRenderStyleAndViews;
    });
    d.querySelectorAll('[data-gx-all]').forEach(el=>{
      el.onclick=()=>{const src=S.timelineGroups.find(x=>x.id===el.dataset.gxAll);mark();S.timelineGroups.forEach(g=>{g.style={...src.style}});reRenderStyleAndViews();toast('Estilo copiado a todos los grupos')};
    });
    d.querySelectorAll('[data-gx-reset]').forEach(el=>{
      el.onclick=()=>{const g=S.timelineGroups.find(x=>x.id===el.dataset.gxReset);mark();g.style={...DEFAULT_GROUP_STYLE};reRenderStyleAndViews()};
    });

    d.querySelectorAll('[data-tg-del]').forEach(btn=>{
      btn.onclick=()=>{
        const gid=btn.dataset.tgDel;
        mark();
        S.timelineGroups=S.timelineGroups.filter(x=>x.id!==gid);
        S.items.forEach(it=>{
          if(it.timelineGroupId===gid)it.timelineGroupId='';
          if(it.researchZoneId===gid)it.researchZoneId='';
        });
        if(activeTimelineGroupFilter===gid)activeTimelineGroupFilter='';
        renderGroupsDlg();
        renderAll();panel();save();
        toast('Grupo eliminado');
      };
    });
  };

  renderGroupsDlg();
  if(!d.open)d.show();
}

function clearNativeBrowserSelection(){
  if(inlineEditingId)return;
  const s=window.getSelection?.();
  if(s && !s.isCollapsed)s.removeAllRanges();
}

function closeAutocomplete(){
  const box=$('#acBox');
  if(box){box.style.display='none';box.innerHTML='';}
  acState=null;
}

function closePopups(exceptDetails=null){
  $('#ctx').style.display='none';
  $('#fmtBar').style.display='none';
  closeAutocomplete();
  document.querySelectorAll('header details[open]').forEach(d=>{
    if(d!==exceptDetails)d.removeAttribute('open');
  });
}

document.addEventListener('toggle',e=>{
  if(e.target.matches('header details') && e.target.open){
    closePopups(e.target);
  }
},true);

function toast(msg){
  let t=$('.toast');
  if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
  t.textContent=msg;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.remove(),1800);
}

function hexToHsv(hex){
  let c=(hex||getThemeCardDefaultColor()).replace('#','').trim();
  if(c.length===3)c=c.split('').map(x=>x+x).join('');
  if(!/^[0-9a-fA-F]{6}$/.test(c))return{h:0,s:0,v:0.2};
  const n=parseInt(c,16);
  const r=((n>>16)&255)/255, g=((n>>8)&255)/255, b=(n&255)/255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b), d=max-min;
  let h=0;
  if(d>1e-6){
    if(max===r)h=((g-b)/d)%6;
    else if(max===g)h=(b-r)/d + 2;
    else h=(r-g)/d + 4;
    h*=60;
    if(h<0)h+=360;
  }
  const s=max<=1e-6 ? 0 : d/max;
  return{h,s:clamp01(s),v:clamp01(max)};
}

function hsvToHex(h,s,v){
  h=((Number(h)%360)+360)%360;
  s=clamp01(Number(s));
  v=clamp01(Number(v));
  const c=v*s;
  const x=c*(1-Math.abs(((h/60)%2)-1));
  const m=v-c;
  let r=0,g=0,b=0;
  if(h<60){r=c;g=x}
  else if(h<120){r=x;g=c}
  else if(h<180){g=c;b=x}
  else if(h<240){g=x;b=c}
  else if(h<300){r=x;b=c}
  else{r=c;b=x}
  const toHex=u=>Math.round(clamp01(u+m)*255).toString(16).padStart(2,'0');
  return '#'+toHex(r)+toHex(g)+toHex(b);
}

function drawColorWheelCanvas(canvas){
  if(!canvas)return;
  const size=canvas.width||176;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const imgData=ctx.createImageData(size,size);
  const data=imgData.data;
  const rMax=size/2;
  const cx=rMax, cy=rMax;

  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const dx=(x-cx)/rMax;
      const dy=(y-cy)/rMax;
      const dist=Math.hypot(dx,dy);
      const idx=(y*size+x)*4;
      if(dist>1){
        data[idx+3]=0;
        continue;
      }
      const sat=clamp01(dist);
      const hue=((Math.atan2(dy,dx)*180/Math.PI)+360)%360;
      const hex=hsvToHex(hue,sat,1).slice(1);
      data[idx]=parseInt(hex.slice(0,2),16);
      data[idx+1]=parseInt(hex.slice(2,4),16);
      data[idx+2]=parseInt(hex.slice(4,6),16);
      data[idx+3]=255;
    }
  }
  ctx.putImageData(imgData,0,0);
}

function getHarmonyColors(hex,modeName){
  const {h,s,v}=hexToHsv(hex);
  const sat=s<0.12 ? 0.62 : clamp01(s);
  const val=v<0.35 ? 0.92 : clamp01(v);
  const base=hsvToHex(h,sat,val);
  if(modeName==='analogous')return [hsvToHex(h-30,sat,val), base, hsvToHex(h+30,sat,val)];
  if(modeName==='triad')return [base, hsvToHex(h+120,sat,val), hsvToHex(h+240,sat,val)];
  if(modeName==='split')return [base, hsvToHex(h+150,sat,val), hsvToHex(h+210,sat,val)];
  return [base, hsvToHex(h+180,sat,val)];
}

function findItemByMention(rawToken){
  const target=normKey(rawToken);
  if(!target)return null;
  const byHandle=S.items.find(x=>normKey(x.handle)===target);
  if(byHandle)return byHandle;
  return S.items.find(x=>normKey(resolveRefTokens(x.title))===target) || null;
}

function md(t){
  ensureRefsMap();
  const resolved=resolveRefTokens(t);
  return esc(resolved)
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/\*(.+?)\*/g,'<i>$1</i>')
    .replace(/__(.+?)__/g,'<u>$1</u>')
    .replace(/==(.+?)==/g,'<mark class="hl">$1</mark>')
    .replace(/~~(.+?)~~/g,'<s>$1</s>')
    .replace(/^- (.*)$/gm,'• $1')
    .replace(/@(\[[^\]]+\]|[\p{L}\d_]+)/gu,(m,n)=>{
      const clean=n.replace(/[\[\]]/g,'');
      const refEntry=getRefEntry(clean);
      if(refEntry){
        return `<span class="ref-pill" data-ref-key="${esc(makeRefKey(clean))}" title="Referencia {{${esc(makeRefKey(clean))}}} · Clic para gestionar">🔗 ${esc(refEntry.label || clean)}</span>`;
      }
      const matched=findItemByMention(clean);
      const refVal=matched ? (matched.handle || resolveRefTokens(matched.title) || clean) : clean;
      return `<span class="m" data-m="${esc(refVal)}" title="@${esc(clean)}">${matched?esc(resolveRefTokens(matched.title)):'@'+esc(clean)}</span>`;
    })
    .replace(/#([\p{L}\d_-]+)/gu,(m,tagName)=>`<span class="tag-pill">#${esc(tagName)}</span>`)
    .replace(/\n/g,'<br>');
}

function match(i){
  if(F.tag && !parseTags(i.tags).includes(F.tag.toLowerCase()))return false;
  if(F.color && (i.color||'').toLowerCase()!=F.color.toLowerCase())return false;
  if(F.status && i.status!=F.status)return false;
  if(F.onlyTheory==='hecho' && i.theory)return false;
  if(F.onlyTheory==='teoria' && !i.theory)return false;
  if(!F.q)return true;
  const hay=[
    i.title,resolveRefTokens(i.title),
    i.handle,
    i.text,resolveRefTokens(i.text),
    i.tags,resolveRefTokens(i.tags),
    i.status,i.type,i.color,
    i.when,resolveRefTokens(i.when),
    i.discoveryNote,resolveRefTokens(i.discoveryNote),
    ...i.fields.flatMap(f=>[f[0],f[1],resolveRefTokens(f[1])])
  ].join(' ').toLowerCase();
  return hay.includes(F.q.toLowerCase());
}

function toggleHashtagOnItem(item, tagRaw){
  if(!item)return;
  const tag=String(tagRaw||'').replace(/^#+/,'').trim().toLowerCase();
  if(!tag)return;
  mark();
  const current=parseTags(item.tags);
  const idx=current.indexOf(tag);
  if(idx>=0){
    current.splice(idx,1);
    toast(`#${tag} quitado`);
  }else{
    current.push(tag);
    if(!savedHashtags.includes(tag))savedHashtags.unshift(tag);
    toast(`#${tag} añadido`);
  }
  item.tags=current.join(', ');
  syncCardNode(item);
  if(sel===item.id)panel();
  save();
}

function saveNewHashtag(raw){
  const tag=String(raw||'').replace(/^#+/,'').trim().toLowerCase();
  if(!tag)return;
  if(!savedHashtags.includes(tag)){
    savedHashtags=[tag,...savedHashtags];
    save();
    toast(`Hashtag #${tag} guardado`);
  }
  const curItem=get(sel);
  if(curItem){
    const current=parseTags(curItem.tags);
    if(!current.includes(tag)){
      current.push(tag);
      curItem.tags=current.join(', ');
      syncCardNode(curItem);
      save();
    }
  }
  panel();
  bar();
}

function refreshAllViewsAfterRefChange(){
  renderAll();
  if(get(sel) || lk() || getSelectedNodes().length)panel();
  bar();
  save();
}

function openReferencesManager(focusKey=null){
  closePopups();
  ensureRefsMap();
  const d=$('#dock');

  const renderMgr=()=>{
    const keys=Object.keys(S.refs).sort();
    d.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <h3 style="margin:0">🔗 Referencias globales (lugares, fechas, personajes y campos)</h3>
      <button type="button" id="refCloseBtn">✕</button>
    </div>
    <p style="margin:6px 0 12px;color:var(--mut);font-size:12.5px">
      Usa <code>{{clave}}</code> en cualquier nota, campo, título, fecha o hilo. Al cambiar el valor aquí (o desde cualquier nota que use esa referencia), se actualiza en todas partes.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
      <input id="newRefKeyInp" placeholder="Clave (ej: lugar_desconocido)" style="flex:1;min-width:160px">
      <select id="newRefCatSel" style="width:140px">
        <option value="lugar">📍 Lugar</option>
        <option value="fecha">⏰ Fecha</option>
        <option value="personaje">🪪 Personaje</option>
        <option value="pista">🔎 Pista</option>
        <option value="general">🔗 General</option>
      </select>
      <input id="newRefValInp" placeholder="Valor inicial (ej: Lugar desconocido)" style="flex:1.4;min-width:180px">
      <button type="button" class="on" id="addRefBtn">+ Crear referencia</button>
    </div>
    <div style="display:grid;gap:8px;max-height:56vh;overflow:auto">
      ${keys.map(k=>{
        const entry=S.refs[k];
        const uses=countRefUsages(k);
        const hi=focusKey && makeRefKey(focusKey)===k;
        return `<div class="ref-mgr-row" data-ref-row="${esc(k)}" style="${hi?'outline:2px solid var(--ac)':''}">
          <div>
            <div style="font-size:11px;color:var(--mut)">${esc(entry.category||'general')} · ${uses} ${uses===1?'uso':'usos'}</div>
            <input data-ref-rename="${esc(k)}" value="${esc(k)}" style="width:100%;font-family:monospace;font-size:12px;margin-top:2px" title="Renombrar clave">
          </div>
          <div>
            <div style="font-size:11px;color:var(--ac-2);font-weight:600">Valor actual ({{${esc(k)}}})</div>
            <input data-ref-val="${esc(k)}" value="${esc(entry.label)}" placeholder="Escribe el nombre o valor real…" style="width:100%;margin-top:2px">
          </div>
          <div style="display:flex;gap:4px">
            <button type="button" class="btn-danger" data-ref-del="${esc(k)}" title="Eliminar referencia">✕</button>
          </div>
        </div>`;
      }).join('') || '<div style="color:var(--mut);font-size:13px">No hay referencias creadas todavía.</div>'}
    </div>`;

    $('#refCloseBtn').onclick=()=>d.close();
    $('#addRefBtn').onclick=()=>{
      const rawK=($('#newRefKeyInp').value||'').trim();
      const rawV=($('#newRefValInp').value||'').trim();
      const cat=$('#newRefCatSel').value||'general';
      const cleanK=makeRefKey(rawK || rawV);
      if(!cleanK){toast('Indica una clave o nombre de referencia');return}
      mark();
      setRefValue(cleanK, rawV || cleanK, cat);
      refreshAllViewsAfterRefChange();
      renderMgr();
      toast(`Referencia {{${cleanK}}} guardada`);
    };

    d.querySelectorAll('[data-ref-val]').forEach(inpEl=>{
      let snap=null;
      inpEl.onfocus=()=>{snap=JSON.stringify(S)};
      inpEl.oninput=()=>{
        const k=inpEl.dataset.refVal;
        setRefValue(k, inpEl.value);
        refreshAllViewsAfterRefChange();
      };
      inpEl.onblur=()=>{
        if(snap && snap!==JSON.stringify(S))mark(snap);
        snap=null;
      };
    });

    d.querySelectorAll('[data-ref-rename]').forEach(inpEl=>{
      inpEl.onchange=()=>{
        const oldK=inpEl.dataset.refRename;
        const nextK=makeRefKey(inpEl.value);
        if(!nextK || nextK===oldK){inpEl.value=oldK;return}
        mark();
        const finalK=renameRefKey(oldK, nextK);
        refreshAllViewsAfterRefChange();
        renderMgr();
        toast(`Renombrada a {{${finalK}}}`);
      };
    });

    d.querySelectorAll('[data-ref-del]').forEach(btn=>{
      btn.onclick=()=>{
        const k=btn.dataset.refDel;
        mark();
        delete S.refs[k];
        refreshAllViewsAfterRefChange();
        renderMgr();
        toast(`Referencia {{${k}}} eliminada`);
      };
    });
  };

  renderMgr();
  if(!d.open)d.show();
}

let acState=null;

function buildAutocompleteCandidates(kind, query){
  if(kind==='ref'){
    ensureRefsMap();
    const q=makeRefKey(query);
    return Object.entries(S.refs)
      .filter(([k,v])=>!q || k.includes(q) || normKey(v.label).includes(normKey(query)))
      .slice(0,8)
      .map(([k,v])=>({
        insert:`{{${k}}}`,
        display:`{{${k}}}`,
        sub:v.label || v.category || 'Referencia'
      }));
  }
  const q=normKey(query);
  if(kind==='mention'){
    const seen=new Set();
    const list=[];
    S.items.forEach(it=>{
      const h=(it.handle || makeHandleFromTitle(resolveRefTokens(it.title)) || '').trim();
      const key=normKey(h || it.title);
      if(!key || seen.has(key))return;
      seen.add(key);
      const label=h ? `@${h}` : `@${makeHandleFromTitle(resolveRefTokens(it.title))}`;
      const sub=`${T[it.type]?.[0]||''} ${resolveRefTokens(it.title)}`;
      if(!q || normKey(label).startsWith(q) || resolveRefTokens(it.title).split(/\s+/).some((w,n,all)=>normKey(all.slice(n).join('')).startsWith(q))){
        list.push({insert:label.slice(1), display:label, sub});
      }
    });
    return list.slice(0,8);
  }
  const tags=allTags();
  return tags
    .filter(t=>!q || normKey(t).startsWith(q))
    .slice(0,8)
    .map(t=>({insert:t, display:`#${t}`, sub:'Hashtag'}));
}

function showAutocompleteForInput(inputEl){
  if(!inputEl || !['INPUT','TEXTAREA'].includes(inputEl.tagName))return closeAutocomplete();
  const pos=inputEl.selectionStart ?? inputEl.value.length;
  const before=inputEl.value.slice(0,pos);

  let matchToken=before.match(/\{\{([a-z0-9_]*)$/i);
  let kind='ref';
  let tokenStart=pos;
  let replaceEnd=pos;

  if(matchToken){
    kind='ref';
    tokenStart=pos - matchToken[1].length - 2;
    const after=inputEl.value.slice(pos);
    if(after.startsWith('}}'))replaceEnd=pos+2;
  }else{
    const m2=before.match(/(?:^|[\s,(])([@#])([\p{L}\d_-]*)$/u);
    if(!m2)return closeAutocomplete();
    kind=m2[1]==='@' ? 'mention' : 'hashtag';
    tokenStart=pos - m2[2].length;
    matchToken=m2;
  }

  const candidates=buildAutocompleteCandidates(kind, (kind==='ref' ? matchToken[1] : matchToken[2]) || '');
  if(!candidates.length)return closeAutocomplete();

  const box=$('#acBox');
  const rect=inputEl.getBoundingClientRect();
  acState={
    el:inputEl,
    kind,
    replaceStart:tokenStart,
    replaceEnd,
    items:candidates,
    activeIdx:0
  };

  box.innerHTML=candidates.map((c,idx)=>`<button type="button" data-ac-idx="${idx}" class="${idx===0?'ac-active':''}"><span><b>${esc(c.display)}</b></span><span style="opacity:.75;font-size:11px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.sub)}</span></button>`).join('');
  box.style.display='block';
  box.style.left=Math.min(innerWidth-280, Math.max(8, rect.left))+'px';
  const topBelow=rect.bottom+4;
  box.style.top=(topBelow+180<innerHeight ? topBelow : Math.max(8, rect.top-170))+'px';
}

function applyAutocompleteChoice(idx){
  if(!acState || !acState.items[idx])return;
  const chosen=acState.items[idx];
  const el=acState.el;
  const val=el.value;
  const needsSpace = acState.kind==='hashtag' && el.dataset.k==='tags'
    ? ', '
    : ' ';
  const suffix=val.slice(acState.replaceEnd).startsWith(needsSpace.trim()) ? '' : needsSpace;
  const nextVal=val.slice(0,acState.replaceStart) + chosen.insert + suffix + val.slice(acState.replaceEnd);
  el.value=nextVal;
  const caret=acState.replaceStart + chosen.insert.length + suffix.length;
  el.setSelectionRange(caret,caret);
  el.dispatchEvent(new Event('input',{bubbles:true}));
  closeAutocomplete();
  el.focus();
}

$('#acBox').onmousedown=e=>{
  e.preventDefault();
  const btn=e.target.closest('[data-ac-idx]');
  if(btn)applyAutocompleteChoice(+btn.dataset.acIdx);
};

function iconPickerHTML(current, targetAttr){
  return `<div class="icon-grid" data-picker="${targetAttr}">
    ${ICONS.map(ic=>`<button type="button" class="icon-pick ${ic===current?'active':''}" data-ic="${ic}" title="Elegir ${ic}">${ic}</button>`).join('')}
  </div>`;
}

function analogousPalettesHTML(){
  const curObj=get(sel)||lk();
  const baseHex=harmonySeedColor || (curObj?.color) || '#e87a7a';
  const liveHarm=getHarmonyColors(baseHex,harmonyMode);

  return `<div class="cs-box" style="margin-top:8px">
    <div class="cs-row">
      <span class="drop-title">Generador de armónicos</span>
      <button type="button" class="sw-add" data-save-analog title="Guardar esta paleta armónica">+ Guardar</button>
    </div>
    <div class="cs-row">
      <span style="font-size:12px;color:var(--mut)">Color base</span>
      <input type="color" data-harm-seed value="${esc(baseHex)}" title="Elegir color base para calcular armónicos">
      <button type="button" class="sw-add" data-eyedropper-seed title="Cuentagotas (no disponible en Firefox)">🧪</button>
      <select data-harm-mode style="width:auto;padding:3px 7px;font-size:12px">
        <option value="complementary" ${harmonyMode=='complementary'?'selected':''}>Complementario</option>
        <option value="triad" ${harmonyMode=='triad'?'selected':''}>Tríada</option>
        <option value="analogous" ${harmonyMode=='analogous'?'selected':''}>Análogos</option>
        <option value="split" ${harmonyMode=='split'?'selected':''}>Split-complementario</option>
      </select>
    </div>
    <div class="pal-swatches" style="font-size:11.5px;color:var(--mut)">
      <span>Armónicos:</span>
      <span data-live-harm-swatches style="display:inline-flex;gap:4px;align-items:center">
        ${liveHarm.map(c=>`<button type="button" class="sw" data-apply-sw="${c}" style="background:${c}" title="Aplicar ${c}"></button>`).join('')}
      </span>
      <button type="button" class="sw-add" data-apply-live-analog style="margin-left:auto">Aplicar todos</button>
    </div>
    <span class="drop-title">Paletas predeterminadas y guardadas</span>
    ${savedPalettes.map(pal=>`<div class="pal-card" data-pal-id="${pal.id}">
      <div class="pal-head">
        <span>${esc(pal.name)}</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="sw-add" data-apply-pal="${pal.id}">Aplicar</button>
          ${savedPalettes.length>1?`<button type="button" class="sw-add btn-danger" data-del-pal="${pal.id}" title="Eliminar paleta">✕</button>`:''}
        </div>
      </div>
      <div class="pal-swatches">
        ${pal.colors.map(c=>`<button type="button" class="pal-chip" data-apply-sw="${esc(c)}" style="background:${esc(c)};cursor:pointer" title="Aplicar ${esc(c)}"></button>`).join('')}
      </div>
    </div>`).join('')}
  </div>`;
}

function linkPresetsHTML(l){
  const defMatch = (defaultLinkFormat.color === (l.color||DEFAULT_LINK_COLOR)) && ((defaultLinkFormat.shape||DEFAULT_LINK_SHAPE) === (l.shape||DEFAULT_LINK_SHAPE));
  return `<div class="cs-box" style="margin-top:8px">
    <div class="cs-row">
      <span class="drop-title">Formatos de hilo</span>
      <div style="display:flex;gap:4px">
        <button type="button" class="sw-add" data-save-link-preset>+ Guardar</button>
        <button type="button" class="sw-add ${defMatch?'on':''}" data-set-default-link title="Usar este formato por defecto en todos los hilos nuevos">Por defecto</button>
      </div>
    </div>
    <div style="font-size:11px;color:var(--mut)">Por defecto actual: <b>${esc(defaultLinkFormat.shape||DEFAULT_LINK_SHAPE)}</b> · ${esc(defaultLinkFormat.color||DEFAULT_LINK_COLOR)}</div>
    ${savedLinkPresets.map(pr=>`<div class="pal-card">
      <div class="pal-head">
        <span>${esc(pr.name)}</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="sw-add" data-apply-link-preset="${pr.id}">Usar</button>
          <button type="button" class="sw-add" data-make-default-link-preset="${pr.id}" title="Hacer este formato el predeterminado">Predet.</button>
          ${savedLinkPresets.length>1?`<button type="button" class="sw-add btn-danger" data-del-link-preset="${pr.id}" title="Eliminar formato">✕</button>`:''}
        </div>
      </div>
      <div class="pal-swatches" style="font-size:11px;color:var(--mut)">
        <span class="pal-chip" style="background:${esc(pr.color||DEFAULT_LINK_COLOR)}"></span>
        <span>${esc(pr.shape||'straight')} · ${esc(pr.arrowStyle||DEFAULT_ARROW_STYLE)} · ${pr.width||3}px</span>
      </div>
    </div>`).join('')}
  </div>`;
}

function cardPresetsHTML(i){
  const curColor=i.color||getThemeCardDefaultColor();
  const isDefaultNow = defaultCardFormat.color && defaultCardFormat.color.toLowerCase()===curColor.toLowerCase();
  return `<div class="cs-box" style="margin-top:8px">
    <div class="cs-row">
      <span class="drop-title">Formatos guardados de nota/ficha</span>
      <div style="display:flex;gap:4px">
        <button type="button" class="sw-add" data-save-card-preset>+ Guardar</button>
        <button type="button" class="sw-add ${isDefaultNow?'on':''}" data-set-default-card title="Usar este color, borde, letra, espacio chincheta, icono y campos por defecto en notas nuevas">Por defecto</button>
      </div>
    </div>
    <div style="font-size:11px;color:var(--mut)">Por defecto actual: ${defaultCardFormat.color?`<span class="pal-chip" style="display:inline-block;vertical-align:middle;background:${esc(defaultCardFormat.color)}"></span> ${esc(defaultCardFormat.color)}`:'Tema actual'} · ${defaultCardFormat.fontSize||14}px</div>
    ${savedCardPresets.map(pr=>`<div class="pal-card">
      <div class="pal-head">
        <span>${esc(pr.icon||'')} ${esc(pr.name)}</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="sw-add" data-apply-card-preset="${pr.id}">Aplicar</button>
          <button type="button" class="sw-add" data-make-default-card-preset="${pr.id}" title="Hacer este formato el predeterminado para notas nuevas">Predet.</button>
          <button type="button" class="sw-add" data-create-from-preset="${pr.id}" title="Crear nueva ficha con este formato">Nueva</button>
          ${savedCardPresets.length>1?`<button type="button" class="sw-add btn-danger" data-del-card-preset="${pr.id}" title="Eliminar formato">✕</button>`:''}
        </div>
      </div>
      <div class="pal-swatches" style="font-size:11px;color:var(--mut)">
        <span class="pal-chip" style="background:${esc(pr.color||curColor)}"></span>
        <span>${pr.fontSize||14}px · Chincheta: ${pr.pinGap??DEFAULT_PIN_GAP}px · Campos: ${(pr.fields||[]).join(', ')||'ninguno'}</span>
      </div>
    </div>`).join('')}
  </div>`;
}

function hashtagManagerHTML(item){
  const activeTags=new Set(parseTags(item.tags));
  return `<div class="cs-box" style="margin-top:6px">
    <div class="cs-row">
      <span class="drop-title">Hashtags guardados</span>
      <button type="button" class="sw-add" data-do="addSavedTag">+ Nuevo hashtag</button>
    </div>
    <div class="sw-row">
      ${savedHashtags.map(t=>{
        const isOn=activeTags.has(t.toLowerCase());
        return `<button type="button" class="tag-btn-chip ${isOn?'active':''}" data-toggle-tag="${esc(t)}" title="Clic para añadir o quitar #${esc(t)} en esta nota">#${esc(t)}</button>`;
      }).join('')}
    </div>
  </div>`;
}

const isFirefoxBrowser=()=>/firefox/i.test(navigator.userAgent||'');

async function pickColorFromScreen(onPicked){
  if(isFirefoxBrowser() || typeof window.EyeDropper !== 'function'){
    toast('Firefox no soporta el cuentagotas de pantalla; usa la rueda, muestras o el selector de color');
    return;
  }
  try{
    const ed=new window.EyeDropper();
    const res=await ed.open();
    if(res?.sRGBHex){
      onPicked(res.sRGBHex.toLowerCase());
      toast('Color capturado de pantalla');
    }
  }catch(err){
    if(err?.name!=='AbortError'){
      toast('No se pudo activar el cuentagotas en este entorno');
    }
  }
}

function colorStudioHTML(obj, allowBorder){
  const prop=allowBorder?activeColorTarget:'color';
  const fallbackColor=prop==='border' ? getThemeBorderDefaultColor() : (allowBorder ? getThemeCardDefaultColor() : DEFAULT_LINK_COLOR);
  const cur=(prop==='border'?obj.border:obj.color) || fallbackColor;
  const {h,s,v}=hexToHsv(cur);
  const rad=(h*Math.PI)/180;
  const cx=50 + Math.cos(rad)*s*48;
  const cy=50 + Math.sin(rad)*s*48;
  const huePure=hsvToHex(h,1,1);

  return `<div class="cs-box" data-cs-prop="${prop}" data-allow-border="${allowBorder?'1':'0'}">
    ${allowBorder?`<div class="cs-tabs">
      <button type="button" data-cs-tab="color" class="${prop==='color'?'on':''}">Fondo</button>
      <button type="button" data-cs-tab="border" class="${prop==='border'?'on':''}">Borde</button>
    </div>`:''}
    <div class="cs-row">
      <div class="cs-preview" data-cs-prev style="background:${esc(cur)}"></div>
      <input type="text" data-k="${prop}" data-cs-hex value="${esc(cur)}" style="width:92px;font-family:monospace" maxlength="7">
      <button type="button" class="sw-add" data-eyedropper title="${isFirefoxBrowser()?'Cuentagotas no compatible con Firefox':'Cuentagotas: elegir color en pantalla'}">🧪</button>
      <button type="button" class="sw-add" data-save-color title="Guardar color en la paleta">+ Guardar</button>
    </div>
    <div class="cs-wheel-wrap">
      <canvas class="cs-wheel" width="176" height="176" data-cs-wheel></canvas>
      <div class="cs-cursor" data-cs-cur style="left:${cx}%;top:${cy}%"></div>
    </div>
    <label style="margin:0">Brillo / valor (${Math.round(v*100)}%)
      <div class="cs-val-bar" data-cs-val style="background:linear-gradient(90deg,#000,${huePure})">
        <div class="cs-cursor" data-cs-val-cur style="left:${Math.round(v*100)}%;top:50%"></div>
      </div>
    </label>
    <span class="drop-title">Colores guardados</span>
    <div class="sw-row" data-saved-swatches>
      ${savedColors.map(sc=>`<button type="button" class="sw" data-apply-sw="${sc}" style="background:${sc}" title="Usar ${sc}"></button>`).join('')}
    </div>
  </div>` + (allowBorder ? analogousPalettesHTML() : '');
}

function mountColorWheels(){
  document.querySelectorAll('#side canvas[data-cs-wheel]').forEach(drawColorWheelCanvas);
}

function updateColorStudioUI(hex){
  const box=$('#side .cs-box[data-cs-prop]');
  if(!box)return;
  const {h,s,v}=hexToHsv(hex);
  const rad=(h*Math.PI)/180;
  const cx=50 + Math.cos(rad)*s*48;
  const cy=50 + Math.sin(rad)*s*48;
  const prev=box.querySelector('[data-cs-prev]');
  const hexInp=box.querySelector('[data-cs-hex]');
  const curDot=box.querySelector('[data-cs-cur]');
  const valBar=box.querySelector('[data-cs-val]');
  const valDot=box.querySelector('[data-cs-val-cur]');
  const valLabel=[...box.querySelectorAll('label')].find(lb=>lb.querySelector('[data-cs-val]'));

  if(prev)prev.style.background=hex;
  if(hexInp && document.activeElement!==hexInp)hexInp.value=hex;
  if(curDot){curDot.style.left=cx+'%';curDot.style.top=cy+'%'}
  if(valBar)valBar.style.background=`linear-gradient(90deg,#000,${hsvToHex(h,1,1)})`;
  if(valDot)valDot.style.left=Math.round(v*100)+'%';
  if(valLabel){
    const txtNode=[...valLabel.childNodes].find(n=>n.nodeType===3);
    if(txtNode)txtNode.nodeValue=`Brillo / valor (${Math.round(v*100)}%)`;
  }
}

function refreshLiveHarmonicsUI(){
  const wrap=$('#side [data-live-harm-swatches]');
  if(wrap){
    wrap.innerHTML=getHarmonyColors(harmonySeedColor,harmonyMode)
      .map(c=>`<button type="button" class="sw" data-apply-sw="${c}" style="background:${c}" title="Aplicar ${c}"></button>`).join('');
  }
}

function applyPaletteColorsToTargets(colors, borderHex){
  if(!colors?.length)return;
  mark();
  const selList=getSelectedItems().filter(i=>i.type!='zona');
  const list=selList.length ? selList : (get(sel)?[get(sel)]:S.items.filter(i=>i.type!='zona'&&vis(i)));
  if(!list.length){toast('No hay fichas a las que aplicar la paleta');return}
  list.forEach((it,idx)=>{
    it.color=colors[idx%colors.length];
    if(borderHex)it.border=borderHex;
    syncCardNode(it);
  });
  if(get(sel))updateColorStudioUI(get(sel).color);
  wires();save();
  toast(`Paleta aplicada a ${list.length} ${list.length===1?'ficha':'fichas'}`);
}

function refBindingControlHTML(rawVal, scopeAttr, idxAttr=''){
  ensureRefsMap();
  const m=String(rawVal||'').match(/^\{\{([a-z0-9_]+)\}\}$/i);
  const boundKey=m ? makeRefKey(m[1]) : '';
  const boundEntry=boundKey ? getRefEntry(boundKey) : null;
  const refKeys=Object.keys(S.refs).sort();
  const idxPart=idxAttr!==''?` data-f-idx="${idxAttr}"`:'';

  return `<div class="ref-bind-bar">
    <select data-ref-select="${scopeAttr}"${idxPart} title="Vincular este valor a una referencia dinámica {{clave}}">
      <option value="">Texto libre (o escribe {{clave}})</option>
      ${refKeys.map(k=>`<option value="${esc(k)}" ${boundKey===k?'selected':''}>{{${esc(k)}}} → ${esc(S.refs[k].label||'sin valor')}</option>`).join('')}
    </select>
    ${boundKey
      ? `<input data-live-ref-val="${esc(boundKey)}" value="${esc(boundEntry?.label||'')}" placeholder="Valor global de {{${esc(boundKey)}}}" title="Cambia el valor de {{${esc(boundKey)}}} en todas las notas">`
      : `<button type="button" class="sw-add" data-quick-ref-bind="${scopeAttr}"${idxPart} title="Convertir este valor en referencia {{...}}">+ Ref</button>`}
  </div>`;
}

function inp(k,l,v,tag='input',ph='',withRef=false,inputType='text'){
  const bind=withRef ? refBindingControlHTML(v,k) : '';
  return `<label>${l}${tag=='input'?`<input type="${inputType}" data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}">`:`<textarea rows="4" data-k="${k}">${esc(v)}</textarea>`}${bind}</label>`;
}
const opt=(k,l,o,v)=>`<label>${l}<select data-k="${k}">${o.map(([a,b])=>`<option value="${esc(a)}" ${a==v?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
const chk=(k,l,v)=>`<label class="chk-row"><input type="checkbox" data-k="${k}" ${v?'checked':''}> <span>${l}</span></label>`;

function refMoreHTML(val,scope,idx=''){
  const control=refBindingControlHTML(val,scope,idx);
  return /^\{\{[a-z0-9_]+\}\}$/i.test(String(val||'')) ? control : `<details class="ref-more"><summary>🔗 Usar referencia</summary>${control}</details>`;
}

function timelineMetaSectionHTML(i){
  ensureTimelineGroups();
  const groupOpts=[['','Sin grupo'],...S.timelineGroups.map(g=>[g.id,g.title])];
  return `<section class="psec"><h4>En la historia</h4>${inp('when','¿Cuándo ocurre?',i.when,'input','Ej: Día 1, 22:15')}
      <div class="chips" aria-label="Atajos">${['Día 1','Día 2','Mañana','Tarde','Noche','Medianoche'].map(v=>`<button type="button" data-when="${v}">${v}</button>`).join('')}</div>${refMoreHTML(i.when,'when')}</section>
    <section class="psec"><h4>Tu investigación</h4>${inp('discoveryNote','¿Cuándo lo descubriste?',i.discoveryNote,'input','Ej: Acto 1, tras hablar con el guardia')}${refMoreHTML(i.discoveryNote,'discoveryNote')}</section>
    <section class="psec"><h4>Grupo</h4>${opt('timelineGroupId','Grupo en la cronología',groupOpts,getTimelineGroupForItem(i)?.id||'')}<button type="button" data-do="newTimelineGroup">＋ Crear grupo nuevo</button></section>
    <details class="psec"><summary>Fecha de creación</summary>${inp('createdAt','Nota creada el',toLocalDateTimeInput(i.createdAt),'input','',false,'datetime-local')}</details>`;
}

function fieldsEditorHTML(i){
  normalizeItemFields(i);
  const list=i.fields.map((f,n)=>`<div class="fld-card ${f[2]?'is-theory':''}">
    <div class="fld-top"><span class="fld-name">${esc(resolveRefTokens(f[0]))}${f[2]?' · teoría':''}</span></div>
    <input data-f="${n}" value="${esc(f[1])}" aria-label="${esc(f[0])}" placeholder="Escribe aquí…">
    ${/^\{\{[a-z0-9_]+\}\}$/i.test(f[1])?refBindingControlHTML(f[1],'field',n):''}
    <details class="ref-more"><summary>Opciones del campo</summary>
      <div class="fld-acts">
        <button type="button" data-do="tfField" data-n="${n}">✦ Teoría</button>
        <button type="button" data-do="mfUp" data-n="${n}" ${n===0?'disabled':''}>↑ Subir</button>
        <button type="button" data-do="mfDown" data-n="${n}" ${n===i.fields.length-1?'disabled':''}>↓ Bajar</button>
        <button type="button" data-do="rfName" data-n="${n}">✎ Renombrar</button>
        <button type="button" class="btn-danger" data-do="rf" data-n="${n}">✕ Quitar</button>
      </div>
      ${/^\{\{[a-z0-9_]+\}\}$/i.test(f[1])?'':refBindingControlHTML(f[1],'field',n)}
    </details>
  </div>`).join('');
  return `${list}<button type="button" data-do="af">+ Añadir campo</button>`;
}

function noteImageSectionHTML(i){
  const hasImg=!!(i.img && imgs[i.img]);
  return `<details class="side-sec" ${hasImg?'open':''}>
    <summary><span>🖼️ Imagen de la nota</span></summary>
    <div class="side-sec-body">
      ${hasImg?`<img class="note-img-thumb" src="${imgs[i.img]}" alt="${esc(resolveRefTokens(i.title))}">`:''}
      <div class="btn-row" style="margin-top:0">
        <button type="button" data-do="pickNoteImg">📁 Añadir imágenes</button>
        ${hasImg?`<button type="button" data-do="view">✎ Editar imagen</button><button type="button" class="btn-danger" data-do="rmNoteImg">Quitar</button>`:''}
      </div>
      ${(i.gallery||[]).length>1?opt('galleryMode','Mostrar varias imágenes como',[['carousel','Carrusel'],['collage','Collage']],i.galleryMode||'carousel')
        +`<div class="thumbs">${i.gallery.filter(k=>imgs[k]).map((k,n)=>`<button type="button" data-thumb="${k}" class="${k===i.img?'on':''}" aria-label="Elegir imagen ${n+1}"><img src="${imgs[k]}" alt=""></button>`).join('')}</div>`:''}
      ${hasImg?`
        <label class="chk-row" style="margin-top:4px"><input type="checkbox" data-k="lockImgScale" ${i.lockImgScale?'checked':''}> <span>Bloquear escala de imagen al redimensionar nota (fluye con texto)</span></label>
        ${i.lockImgScale?`<label>Ancho fijo de imagen (${Math.max(80,+(i.lockedImgWidth||180))} px)<input type="range" min="80" max="320" step="5" data-k="lockedImgWidth" value="${Math.max(80,+(i.lockedImgWidth||180))}"></label>`:''}
      `:''}
      <div class="paste-dropzone" data-note-paste-box tabindex="0" title="Haz clic aquí y pulsa Ctrl+V / Cmd+V o arrastra una imagen">
        Haz clic aquí y pega con <b>Ctrl+V</b> (o arrastra una imagen) para añadir ${hasImg?'otra':'una'} imagen
      </div>
    </div>
  </details>`;
}

let panelTab='write';
function panel(){
  const p=$('#side'),i=get(sel),l=lk();
  const selNodes=getSelectedNodes();
  if(!i && !l && !selNodes.length){p.classList.remove('open');p.style.display='none';return}
  p.style.display='block';
  requestAnimationFrame(()=>p.classList.add('open'));

  if(l){
    const targetLinks=getSelectedLinks();
    const multiCount=targetLinks.length;
    const nodeCount=(l.pts||[]).length;
    const wVal=+(l.width??3);
    const gapVal=+(l.dashGap??8);
    const scaleVal=+(l.dashScale??1);
    const shapeCur=l.shape||DEFAULT_LINK_SHAPE;
    const slackVal=+(l.slack??1.22);
    const sagVal=+(l.sag??90);
    const stretchVal=+(l.stretch??0.12);

    const hasGravityInScope = shapeCur==='gravity' || (altHeld && targetLinks.some(ln=>(ln.shape||'straight')==='gravity'));
    const gravControls = hasGravityInScope
      ? `<div class="cs-box" style="margin-top:6px">
          <span class="drop-title">Física de gravedad</span>
          <label style="margin:0">Longitud de cuerda (${slackVal.toFixed(2)}×)<input type="range" min="1.0" max="1.8" step="0.02" data-k="slack" value="${slackVal}"></label>
          <label style="margin:0">Caída / distancia (${sagVal} px)<input type="range" min="0" max="260" step="5" data-k="sag" value="${sagVal}"></label>
          <label style="margin:0">Balanceo / elasticidad (${Math.round(stretchVal*100)}%)<input type="range" min="0" max="0.5" step="0.02" data-k="stretch" value="${stretchVal}"></label>
        </div>`
      : '';

    const nodeAlignBox = selNodes.length>=2
      ? `<div class="cs-box" style="margin-top:6px">
          <span class="drop-title">Nodos seleccionados (${selNodes.length})</span>
          <div class="align-grid">
            <button type="button" data-do="ndAlignX">⫶ Alinear X</button>
            <button type="button" data-do="ndAlignY">― Alinear Y</button>
            <button type="button" data-do="ndDistX">↔ Rep. X</button>
            <button type="button" data-do="ndDistY">↕ Rep. Y</button>
          </div>
        </div>`
      : '';

    p.innerHTML=`<div class="side-header-bar"><b>🔗 ${multiCount>1?`Hilos (${multiCount})${altHeld?' · ALT':''}`:'Hilo / Conexión'}</b><button type="button" data-do="closePanel" title="Cerrar panel" style="padding:2px 7px">✕</button></div>
      <details class="side-sec" open>
        <summary><span>Trazo, curva y flecha</span></summary>
        <div class="side-sec-body">
          ${multiCount===1?inp('label','Etiqueta del hilo (admite {{ref}})',l.label,'input','',true):''}
          ${opt('labelFmt','Formato de etiqueta',[['normal','Normal'],['bold','Negrita'],['upper','Mayúsculas'],['pill','Píldora de color']],l.labelFmt||'normal')}
          ${opt('overlapMode','Lectura sobre fichas intermedias',[
            ['detourOrbit','1. Rodear fichas en órbita'],
            ['pinsAndCapsOnly','2. Solo cabos y chinchetas'],
            ['badgeBridge','3. Puente de etiqueta'],
            ['dimNonSelectedOnOverlap','4. Atenuar al cruzar ficha'],
            ['perimeterSnap','5. Borde exterior']
          ],l.overlapMode||DEFAULT_OVERLAP_MODE)}
          ${opt('shape','Tipo de hilo',[['straight','Recto'],['curve','Curva con controlador'],['gravity','Curva con gravedad']],shapeCur)}
          ${gravControls}
          ${opt('cap','Terminación de extremos',[['round','Redondeada'],['butt','Recta']],l.cap||'round')}
          <label>Grosor del hilo (${wVal} px)<input type="range" min="1" max="14" step="0.5" data-k="width" value="${wVal}"></label>
          ${opt('dashPattern','Tipo de línea',[['','Continua'],['10 6','Discontinua'],['2 4','Punteada'],['12 4 3 4','Punto y raya'],['18 5 4 5 4 5','Doble trazo']],l.dashPattern||'')}
          <label>Separación de trazo (${gapVal} px)<input type="range" min="0" max="28" step="1" data-k="dashGap" value="${gapVal}"></label>
          <label>Escala de patrón (${scaleVal.toFixed(2)}×)<input type="range" min="0.5" max="2.5" step="0.05" data-k="dashScale" value="${scaleVal}"></label>
          ${chk('arrow','Con flecha direccional',l.arrow)}
          ${opt('arrowStyle','Tipo de flecha',[['round','Punta redondeada'],['dart','Dardo suave'],['open','Abierta con extremos redondos'],['diamond','Diamante'],['circle','Círculo']],l.arrowStyle||DEFAULT_ARROW_STYLE)}
          ${multiCount===1?`<div class="btn-row"><button data-do="addNode">+ Añadir nodo (${nodeCount})</button>${nodeCount?`<button data-do="clearNodes">Quitar nodos</button>`:''}</div>`:''}
          ${nodeAlignBox}
        </div>
      </details>
      <details class="side-sec" open>
        <summary><span>Color y formatos guardados</span></summary>
        <div class="side-sec-body">
          ${colorStudioHTML(l,false)}
          ${linkPresetsHTML(l)}
          ${chk('theory','Es teoría / suposición',l.theory)}
        </div>
      </details>
      <div class="btn-row">${multiCount===1?`<button data-do="flip">⇄ Invertir</button>`:''}<button class="btn-danger" data-do="del">Borrar</button></div>`;
    mountColorWheels();
    return;
  }

  if(!i && selNodes.length){
    p.innerHTML=`<div class="side-header-bar"><b>◆ Nodos seleccionados (${selNodes.length})</b><button type="button" data-do="closePanel" style="padding:2px 7px">✕</button></div>
      <div class="btn-row">
        <button data-do="ndAlignX">⫶ Alinear X</button>
        <button data-do="ndAlignY">― Alinear Y</button>
        <button data-do="ndDistX">↔ Rep. X</button>
        <button data-do="ndDistY">↕ Rep. Y</button>
      </div>
      <div class="btn-row"><button class="btn-danger" data-do="delSelectedNodes">Borrar nodos</button></div>`;
    return;
  }

  normalizeItemFields(i);
  const pinGapVal=Math.max(12, +(i.pinGap ?? DEFAULT_PIN_GAP));
  const currentHandle=i.handle || makeHandleFromTitle(resolveRefTokens(i.title));

  const tab=(id,label)=>`<button type="button" role="tab" data-ptab="${id}" class="${panelTab===id?'on':''}" aria-selected="${panelTab===id}">${label}</button>`;
  const pane=(id,html)=>`<div class="ppane" data-pane="${id}" ${panelTab===id?'':'hidden'}>${html}</div>`;
  p.innerHTML=`<div class="side-header-bar">
      <select data-type-select aria-label="Tipo de nota" title="Tipo de nota">${Object.entries(T).map(([k,v])=>`<option value="${k}" ${i.type===k?'selected':''}>${v[0]} ${v[1]}</option>`).join('')}</select>
      <button type="button" data-do="closePanel" title="Cerrar panel">✕</button>
    </div>
    <div class="ptabs" role="tablist">${tab('write','✏️ Escribir')}${tab('time','⏳ Cronología')}${tab('look','🎨 Aspecto')}</div>
    ${pane('write',`
      <section class="psec"><h4>Contenido</h4>${inp('title','Título',i.title,'input','Nombre de la nota')}${refMoreHTML(i.title,'title')}
        <div class="fmt" role="toolbar" aria-label="Formato del texto">${[['**','B','Negrita'],['*','I','Cursiva'],['==','▮','Resaltar'],['@','@','Mencionar una nota'],['#','#','Etiqueta']].map(([m,t,l])=>`<button type="button" data-md="${m}" title="${l}" aria-label="${l}">${t}</button>`).join('')}</div>
        ${inp('text','Notas',i.text,'area')}</section>
      ${i.type==='hipotesis'&&window.hypPanelHTML?window.hypPanelHTML(i):''}
      <section class="psec"><h4>Datos</h4>${fieldsEditorHTML(i)}</section>
      <section class="psec"><h4>Estado y etiquetas</h4><div class="chips" role="group" aria-label="Estado">${ST.map(x=>`<button type="button" data-st="${esc(x)}" class="${(i.status||'')===x?'on':''}" aria-pressed="${(i.status||'')===x}">${x||'Sin estado'}</button>`).join('')}</div>
        ${chk('theory','Es teoría, no un hecho',i.theory)}${inp('tags','Etiquetas',i.tags,'input','Escribe # para autocompletar')}${hashtagManagerHTML(i)}</section>
      ${noteImageSectionHTML(i)}`)}
    ${pane('time',timelineMetaSectionHTML(i))}
    ${pane('look',`
      <details class="psec" open><summary>Color</summary>${colorStudioHTML(i,true)}${cardPresetsHTML(i)}</details>
      <details class="psec"><summary>Texto</summary>${opt('fontSize','Tamaño general',FONT_SIZES,i.fontSize||14)}
        ${[['text','descripción'],['field','campos']].map(([k,l])=>opt(k+'Font','Fuente de '+(k==='text'?'la ':'los ')+l,[['','Igual que la nota'],...GROUP_FONTS.map(x=>[x[0],x[1]])],i[k+'Font']||'')
          +opt(k+'Size','Tamaño de '+l,[['','Igual que la nota'],...[11,12,14,16,18,22,26].map(n=>[n,n+' px'])],i[k+'Size']||'')).join('')}</details>
      <details class="psec"><summary>Icono</summary>${iconPickerHTML(i.icon,'item')}<label>O escribe uno<input data-k="icon" value="${esc(i.icon)}"></label><button type="button" data-do="applyIcon">Actualizar icono en la nota</button></details>
      <details class="psec"><summary>Mismo estilo en otras «${T[i.type]?.[1]}»</summary><button type="button" data-ts="save">Guardar este aspecto para el tipo</button>
        <button type="button" data-ts="apply" ${typeDefaults[i.type]?'':'disabled'}>Aplicar a las notas de este tipo</button><button type="button" data-ts="all">Ver todos los tipos</button></details>
      <details class="psec"><summary>Avanzado</summary>${inp('handle','Arroba (@...)',currentHandle,'input','Generado desde el título')}
        <label>Espacio chincheta–contenido (${pinGapVal} px)<input type="range" min="14" max="72" step="2" data-k="pinGap" value="${pinGapVal}"></label></details>`)}
    <div class="btn-row pfoot">
      <button data-do="link">Conectar (C)</button>
      <button data-do="dup">Duplicar</button>
      <button class="btn-danger" data-do="del">Borrar</button>
    </div>`;
  mountColorWheels();
}

function applyPickedColor(hex){
  const o=get(sel)||lk();
  const box=$('#side .cs-box[data-cs-prop]');
  if(!o||!box)return;
  const prop=box.dataset.csProp||'color';
  const cleanHex=hex.toLowerCase();
  if(!dragSnapshot)dragSnapshot=JSON.stringify(S);
  if(lk()){
    const targets=altHeld ? getSelectedLinks() : [lk()];
    targets.forEach(ln=>{ln[prop]=cleanHex});
  }else{
    const targets=altHeld ? getSelectedItems() : [o];
    targets.forEach(it=>{
      it[prop]=cleanHex;
      if(get(it.id))syncCardNode(it);
    });
  }
  updateColorStudioUI(cleanHex);
  wires();save();
}

$('#side').addEventListener('focusin',()=>{dragSnapshot=JSON.stringify(S)});
$('#side').addEventListener('focusout',e=>{
  if(dragSnapshot && dragSnapshot!==JSON.stringify(S))mark(dragSnapshot);
  dragSnapshot=null;
  setTimeout(()=>{
    if(!document.activeElement?.closest('#acBox'))closeAutocomplete();
  },140);
});
$('#side').addEventListener('paste',e=>{
  const box=e.target.closest('[data-note-paste-box]');
  const curItem=get(sel);
  if(!box || !curItem)return;
  const imgFiles=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));
  if(imgFiles.length){
    e.preventDefault();
    imgFiles.forEach(f=>attachImageFileToItem(curItem,f));
  }
});
$('#side').addEventListener('dragover',e=>{
  const box=e.target.closest('[data-note-paste-box]');
  if(box){e.preventDefault();box.classList.add('dragover')}
});
$('#side').addEventListener('dragleave',e=>{
  const box=e.target.closest('[data-note-paste-box]');
  if(box)box.classList.remove('dragover');
});
$('#side').addEventListener('drop',e=>{
  const box=e.target.closest('[data-note-paste-box]');
  const curItem=get(sel);
  if(!box || !curItem)return;
  e.preventDefault();
  box.classList.remove('dragover');
  [...(e.dataTransfer?.files||[])].filter(f=>f.type.startsWith('image/')).forEach(f=>attachImageFileToItem(curItem,f));
});

$('#side').oninput=e=>{
  const o=get(sel)||lk(),t=e.target;
  if(!o)return;

  if(t.dataset.liveRefVal!=null){
    const k=t.dataset.liveRefVal;
    setRefValue(k, t.value);
    renderSoon();
    document.querySelectorAll(`#side [data-live-ref-val="${k}"]`).forEach(x=>{if(x!==t)x.value=t.value});
    document.querySelectorAll(`#side [data-ref-select] option[value="${k}"]`).forEach(x=>x.textContent=`{{${k}}} → ${t.value||'sin valor'}`);
    save();
    return;
  }

  if(t.dataset.harmSeed!=null){
    harmonySeedColor=t.value.toLowerCase();
    refreshLiveHarmonicsUI();
    save();
    return;
  }
  const batchTargets=getBatchTargets(o);
  if(t.dataset.f){
    const fIdx=+t.dataset.f;
    batchTargets.forEach(it=>{
      normalizeItemFields(it);
      if(it.fields?.[fIdx])it.fields[fIdx][1]=t.value;
    });
    showAutocompleteForInput(t);
  }else if(t.dataset.k){
    let val=t.type=='checkbox'?t.checked:t.value;
    if(t.dataset.k==='createdAt' && !lk()){
      const parsed=new Date(val);
      const isoVal=Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
      batchTargets.forEach(it=>{it.createdAt=isoVal});
      if(mode!=='tablon')renderAll(true);
      save();
      return;
    }
    if(t.dataset.k==='title' && !lk()){
      batchTargets.forEach(it=>{
        it.title=val;
        if(!it.handleCustom){
          const autoH=makeHandleFromTitle(resolveRefTokens(val));
          it.handle=autoH;
          if(it.id===o.id){
            const hInp=$('#side input[data-k="handle"]');
            if(hInp && document.activeElement!==hInp)hInp.value=autoH;
          }
        }
      });
    }else if(t.dataset.k==='handle'){
      val=String(val).replace(/^@+/,'').replace(/\s+/g,'');
      batchTargets.forEach(it=>{
        it.handleCustom=true;
        it.handle=val;
      });
    }else{
      if(['fontSize','pinGap','lockedImgWidth','width','dashGap','dashScale','slack','sag','stretch'].includes(t.dataset.k))val=+val;
      if(lk()){
        const targets=altHeld ? getSelectedLinks() : [lk()];
        targets.forEach(ln=>{
          if(t.dataset.k!=='label' || ln.id===lk().id){
            ln[t.dataset.k]=val;
            if(t.dataset.k==='shape' && val==='curve' && !Array.isArray(ln.ctrl)){
              const pA=mid(get(ln.a)), pB=mid(get(ln.b));
              if(pA && pB)ln.ctrl=[(pA[0]+pB[0])/2, Math.min(pA[1],pB[1])-55];
            }
          }
        });
      }else{
        batchTargets.forEach(it=>{
          if(t.dataset.k==='lockImgScale' && val && !it.lockedImgWidth){
            const domImg=$(`#world .c[data-i="${it.id}"] img.card-media`);
            it.lockedImgWidth=Math.round(domImg?.clientWidth || Math.min(200,(it.w||235)-30));
          }
          it[t.dataset.k]=val;
        });
      }
    }
    if(['pinGap','lockedImgWidth','width','dashGap','dashScale','slack','sag','stretch'].includes(t.dataset.k)){
      const lblEl=t.closest('label');
      if(lblEl){
        const baseTitle=lblEl.textContent.split('(')[0].trim();
        let suffix=`${+val} px`;
        if(t.dataset.k==='dashScale' || t.dataset.k==='slack')suffix=`${(+val).toFixed(2)}×`;
        else if(t.dataset.k==='stretch')suffix=`${Math.round(+val*100)}%`;
        const txtNode=[...lblEl.childNodes].find(n=>n.nodeType===3);
        if(txtNode)txtNode.nodeValue=`${baseTitle} (${suffix})`;
      }
      if(t.dataset.k==='slack' || t.dataset.k==='sag' || t.dataset.k==='stretch'){
        gravBoost=Math.max(gravBoost, 0.35);
      }
    }
    if(t.dataset.k==='icon'){
      document.querySelectorAll('#side .icon-pick').forEach(b=>b.classList.toggle('active',b.dataset.ic===val));
      batchTargets.forEach(it=>{if(get(it.id))updateCardIconImmediate(it)});
      save();
      return;
    }
    if(t.dataset.csHex!=null && /^#[0-9a-fA-F]{6}$/.test(val)){
      updateColorStudioUI(val.toLowerCase());
    }
    if(t.dataset.k==='text' || t.dataset.k==='tags' || t.dataset.k==='title' || t.dataset.k==='when' || t.dataset.k==='discoveryNote' || t.dataset.k==='label'){
      showAutocompleteForInput(t);
    }
  }
  batchTargets.forEach(it=>{if(get(it.id))syncCardNode(it)});
  if(mode==='tiempo' && !lk()){
    updateLiveTimelineCardNotes(o);
  }else if(mode!=='tablon'){
    renderAll(true);
  }
  wires();save();
};
$('#side').onchange=e=>{
  const t=e.target;
  if(t.dataset.typeSelect!=null){
    convertItemsToType(selectedIds.size>1?getSelectedItems():[get(sel)].filter(Boolean),t.value);
    return;
  }

  if(t.dataset.k==='timelineGroupId' && get(sel)){
    mark();
    const it=get(sel);
    it.timelineGroupId=t.value;
    it.researchZoneId=t.value;
    if(mode!=='tablon')renderAll(true);
    save();
    return;
  }

  if(t.dataset.refSelect!=null){
    const scope=t.dataset.refSelect;
    const chosenKey=t.value;
    const curObj=get(sel)||lk();
    if(!curObj)return;
    mark();
    if(scope==='field'){
      const fIdx=+t.dataset.fIdx;
      const prevVal=curObj.fields?.[fIdx]?.[1]||'';
      if(chosenKey){
        const existing=getRefEntry(chosenKey);
        if(!existing && prevVal && !/^\{\{.+\}\}$/.test(prevVal)){
          setRefValue(chosenKey, prevVal);
        }
        curObj.fields[fIdx][1]=`{{${chosenKey}}}`;
      }else{
        curObj.fields[fIdx][1]=resolveRefTokens(prevVal);
      }
      syncCardNode(curObj);
    }else if(lk()){
      const prevVal=lk()[scope]||'';
      if(chosenKey){
        const existing=getRefEntry(chosenKey);
        if(!existing && prevVal && !/^\{\{.+\}\}$/.test(prevVal)){
          setRefValue(chosenKey, prevVal);
        }
        lk()[scope]=`{{${chosenKey}}}`;
      }else{
        lk()[scope]=resolveRefTokens(prevVal);
      }
    }else if(get(sel)){
      const it=get(sel);
      const prevVal=it[scope]||'';
      if(chosenKey){
        const existing=getRefEntry(chosenKey);
        if(!existing && prevVal && !/^\{\{.+\}\}$/.test(prevVal)){
          setRefValue(chosenKey, prevVal);
        }
        it[scope]=`{{${chosenKey}}}`;
      }else{
        it[scope]=resolveRefTokens(prevVal);
      }
      syncCardNode(it);
    }
    panel();wires();save();
    return;
  }

  if(t.dataset.k==='lockImgScale' && !lk()){
    panel();
  }
  if(t.dataset.k==='shape' && lk()){
    panel();
  }
  if(t.dataset.harmMode!=null){
    harmonyMode=t.value;
    refreshLiveHarmonicsUI();
    save();
    return;
  }
  if(dragSnapshot && dragSnapshot!==JSON.stringify(S)){mark(dragSnapshot);dragSnapshot=null}
};

$('#side').onpointerdown=e=>{
  const wheel=e.target.closest('[data-cs-wheel]');
  const valBar=e.target.closest('[data-cs-val]');
  const o=get(sel)||lk();
  const prop=$('#side .cs-box[data-cs-prop]')?.dataset.csProp||'color';
  if(!o||(!wheel&&!valBar))return;
  e.preventDefault();
  if(!dragSnapshot)dragSnapshot=JSON.stringify(S);

  const fallbackHex=prop==='border' ? getThemeBorderDefaultColor() : getThemeCardDefaultColor();
  let curHsv=hexToHsv(o[prop] || fallbackHex);
  if(curHsv.s<0.02 && wheel){
    curHsv={h:0,s:0.65,v:Math.max(0.5,curHsv.v)};
  }

  const updateFromPointer=ev=>{
    let {h,s,v}=curHsv;
    if(wheel){
      const r=wheel.getBoundingClientRect();
      const dx=(ev.clientX-(r.left+r.width/2))/(r.width/2);
      const dy=(ev.clientY-(r.top+r.height/2))/(r.height/2);
      s=clamp01(Math.hypot(dx,dy));
      h=((Math.atan2(dy,dx)*180/Math.PI)+360)%360;
      curHsv={h,s,v};
    }else if(valBar){
      const r=valBar.getBoundingClientRect();
      v=clamp01((ev.clientX-r.left)/r.width);
      curHsv={h,s,v};
    }
    const nextHex=hsvToHex(h,s,v);
    if(lk()){
      const targets=altHeld ? getSelectedLinks() : [lk()];
      targets.forEach(ln=>{ln[prop]=nextHex});
    }else{
      const targets=altHeld ? getSelectedItems() : [o];
      targets.forEach(it=>{
        it[prop]=nextHex;
        if(get(it.id))syncCardNode(it);
      });
    }
    updateColorStudioUI(nextHex);
    wires();
  };

  updateFromPointer(e);
  const onMove=ev=>updateFromPointer(ev);
  const onUp=()=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    if(dragSnapshot && dragSnapshot!==JSON.stringify(S))mark(dragSnapshot);
    dragSnapshot=null;
    save();
  };
  window.addEventListener('pointermove',onMove);
  window.addEventListener('pointerup',onUp);
};

/* formato del texto, estado y atajos de fecha */
$('#side').addEventListener('click',e=>{
  const b=e.target.closest('[data-md],[data-st],[data-when]'),i=get(sel);if(!b||!i)return;
  if(b.dataset.md){
    const t=$('#side textarea[data-k=text]'),m=b.dataset.md,a=t.selectionStart,z=t.selectionEnd,pair=m!=='@'&&m!=='#';
    mark();t.setRangeText(pair?m+t.value.slice(a,z)+m:m,a,z,'end');
    if(pair&&a===z)t.selectionStart=t.selectionEnd=a+m.length;
    t.focus();t.dispatchEvent(new Event('input',{bubbles:true}));return;
  }
  mark();
  if(b.dataset.st!=null)i.status=b.dataset.st;else i.when=b.dataset.when;
  syncCardNode(i);wires();save();panel();
});

$('#side').onclick=async e=>{
  const th=e.target.closest('[data-thumb]');
  if(th&&get(sel)){const it=get(sel);mark();setActiveImg(it,th.dataset.thumb);syncCardNode(it);panel();wires();save();return}
  const ts=e.target.closest('[data-ts]')?.dataset.ts, cur=get(sel);
  if(ts&&cur){
    if(ts==='save'){
      typeDefaults[cur.type]={color:cur.color,border:cur.border,fontSize:cur.fontSize||14,pinGap:cur.pinGap??DEFAULT_PIN_GAP,icon:cur.icon,textFont:cur.textFont||'',fieldFont:cur.fieldFont||'',textSize:cur.textSize||'',fieldSize:cur.fieldSize||''};
      save();panel();toast('Estilo guardado para este tipo');
    }else if(ts==='apply')applyTypeStyle(cur.type);
    else showTypeStyles();
    return;
  }
  const pt=e.target.closest('[data-ptab]');
  if(pt){
    panelTab=pt.dataset.ptab;
    document.querySelectorAll('#side [data-ptab]').forEach(x=>{x.classList.toggle('on',x===pt);x.setAttribute('aria-selected',x===pt)});
    document.querySelectorAll('#side [data-pane]').forEach(x=>x.hidden=x.dataset.pane!==panelTab);
    $('#side').scrollTop=0;
    return;
  }
  const quickRefBtn=e.target.closest('[data-quick-ref-bind]');
  if(quickRefBtn){
    const scope=quickRefBtn.dataset.quickRefBind;
    const fIdx=quickRefBtn.dataset.fIdx!=null ? +quickRefBtn.dataset.fIdx : null;
    const curObj=get(sel)||lk();
    if(!curObj)return;
    const currentRaw=(scope==='field' && fIdx!=null)
      ? (curObj.fields?.[fIdx]?.[1]||'')
      : (curObj[scope]||'');
    const suggestedKey=makeRefKey(currentRaw) || (scope==='when'?'fecha_desconocida':'lugar_desconocido');
    const chosenKey=makeRefKey(await askText('Clave de referencia (ej: lugar_desconocido, fecha_incierta)', suggestedKey)||'');
    if(!chosenKey)return;
    mark();
    if(!getRefEntry(chosenKey)){
      setRefValue(chosenKey, currentRaw || chosenKey);
    }
    if(scope==='field' && fIdx!=null){
      curObj.fields[fIdx][1]=`{{${chosenKey}}}`;
      syncCardNode(curObj);
    }else{
      curObj[scope]=`{{${chosenKey}}}`;
      if(get(curObj.id))syncCardNode(curObj);
    }
    panel();wires();save();
    toast(`Vinculado a {{${chosenKey}}}`);
    return;
  }

  const convBtn=e.target.closest('[data-convert-type]');
  if(convBtn){
    const targets=selectedIds.size>1 ? getSelectedItems() : (get(sel)?[get(sel)]:[]);
    convertItemsToType(targets, convBtn.dataset.convertType);
    return;
  }
  const tagBtn=e.target.closest('[data-toggle-tag]');
  if(tagBtn && get(sel)){
    toggleHashtagOnItem(get(sel), tagBtn.dataset.toggleTag);
    return;
  }
  const pasteBox=e.target.closest('[data-note-paste-box]');
  if(pasteBox){
    pasteBox.focus();
    return;
  }
  if(e.target.closest('[data-eyedropper]')){
    pickColorFromScreen(hex=>{
      applyPickedColor(hex);
      if(dragSnapshot && dragSnapshot!==JSON.stringify(S)){mark(dragSnapshot);dragSnapshot=null}
    });
    return;
  }
  if(e.target.closest('[data-eyedropper-seed]')){
    pickColorFromScreen(hex=>{
      harmonySeedColor=hex;
      const seedInp=$('#side input[data-harm-seed]');
      if(seedInp)seedInp.value=hex;
      refreshLiveHarmonicsUI();
      save();
    });
    return;
  }
  const csTab=e.target.closest('[data-cs-tab]');
  if(csTab){
    activeColorTarget=csTab.dataset.csTab;
    panel();
    return;
  }
  const sw=e.target.closest('[data-apply-sw]');
  if(sw){
    applyPickedColor(sw.dataset.applySw);
    if(dragSnapshot && dragSnapshot!==JSON.stringify(S)){mark(dragSnapshot);dragSnapshot=null}
    return;
  }
  if(e.target.closest('[data-set-default-link]')){
    const lObj=lk();
    if(!lObj)return;
    defaultLinkFormat={
      shape:lObj.shape||DEFAULT_LINK_SHAPE,
      color:lObj.color||DEFAULT_LINK_COLOR,
      width:+(lObj.width??3),
      dashPattern:lObj.dashPattern||'',
      dashGap:+(lObj.dashGap??8),
      dashScale:+(lObj.dashScale??1),
      cap:lObj.cap||'round',
      arrow:!!lObj.arrow,
      arrowStyle:lObj.arrowStyle||DEFAULT_ARROW_STYLE,
      overlapMode:lObj.overlapMode||DEFAULT_OVERLAP_MODE,
      endpointMode:'none',
      labelFmt:lObj.labelFmt||'normal',
      slack:+(lObj.slack??1.22),
      sag:+(lObj.sag??90),
      stretch:+(lObj.stretch??0.12)
    };
    panel();save();toast('Formato de hilo definido por defecto');
    return;
  }
  if(e.target.closest('[data-save-link-preset]')){
    const lObj=lk();
    if(!lObj)return;
    const name=await askText('Nombre para este formato de hilo','Estilo hilo '+(savedLinkPresets.length+1));
    if(!name||!name.trim())return;
    savedLinkPresets=[...savedLinkPresets,{
      id:uid(),
      name:name.trim(),
      shape:lObj.shape||DEFAULT_LINK_SHAPE,
      color:lObj.color||DEFAULT_LINK_COLOR,
      width:+(lObj.width??3),
      dashPattern:lObj.dashPattern||'',
      dashGap:+(lObj.dashGap??8),
      dashScale:+(lObj.dashScale??1),
      cap:lObj.cap||'round',
      arrow:!!lObj.arrow,
      arrowStyle:lObj.arrowStyle||DEFAULT_ARROW_STYLE,
      overlapMode:lObj.overlapMode||DEFAULT_OVERLAP_MODE,
      endpointMode:'none',
      labelFmt:lObj.labelFmt||'normal',
      slack:+(lObj.slack??1.22),
      sag:+(lObj.sag??90),
      stretch:+(lObj.stretch??0.12)
    }];
    panel();save();toast('Formato de hilo guardado');
    return;
  }
  const makeDefLinkPreset=e.target.closest('[data-make-default-link-preset]');
  if(makeDefLinkPreset){
    const pr=savedLinkPresets.find(x=>x.id===makeDefLinkPreset.dataset.makeDefaultLinkPreset);
    if(pr){
      defaultLinkFormat={...defaultLinkFormat,...pr};
      panel();save();toast(`«${pr.name}» definido por defecto para hilos`);
    }
    return;
  }
  const apPreset=e.target.closest('[data-apply-link-preset]');
  if(apPreset){
    const pr=savedLinkPresets.find(x=>x.id===apPreset.dataset.applyLinkPreset);
    const targets=getSelectedLinks();
    if(pr && targets.length){
      mark();
      targets.forEach(ln=>{
        ln.shape=pr.shape;
        ln.color=pr.color;
        ln.width=pr.width;
        ln.dashPattern=pr.dashPattern;
        ln.dashGap=pr.dashGap;
        ln.dashScale=pr.dashScale;
        ln.cap=pr.cap;
        ln.arrow=pr.arrow;
        ln.arrowStyle=pr.arrowStyle||DEFAULT_ARROW_STYLE;
        ln.overlapMode=pr.overlapMode||DEFAULT_OVERLAP_MODE;
        ln.endpointMode='none';
        ln.labelFmt=pr.labelFmt;
        if(pr.slack!=null)ln.slack=pr.slack;
        if(pr.sag!=null)ln.sag=pr.sag;
        if(pr.stretch!=null)ln.stretch=pr.stretch;
      });
      panel();wires();save();
      toast('Formato aplicado');
    }
    return;
  }
  const delPreset=e.target.closest('[data-del-link-preset]');
  if(delPreset){
    savedLinkPresets=savedLinkPresets.filter(x=>x.id!==delPreset.dataset.delLinkPreset);
    panel();save();toast('Formato eliminado');
    return;
  }

  if(e.target.closest('[data-set-default-card]')){
    const it=get(sel);
    if(!it)return;
    defaultCardFormat={
      type:it.type,
      color:it.color||getThemeCardDefaultColor(),
      border:it.border||getThemeBorderDefaultColor(),
      fontSize:it.fontSize||14,
      pinGap:it.pinGap??DEFAULT_PIN_GAP,
      icon:it.icon||null,
      fields:it.fields.map(f=>f[0])
    };
    panel();save();toast('Formato de nota/ficha definido por defecto');
    return;
  }
  if(e.target.closest('[data-save-card-preset]')){
    const it=get(sel);
    if(!it)return;
    const defaultName=T[it.type]?.[1] ? `${T[it.type][1]} ${savedCardPresets.length+1}` : 'Formato '+(savedCardPresets.length+1);
    const name=await askText('Nombre para este formato',defaultName);
    if(!name||!name.trim())return;
    savedCardPresets=[...savedCardPresets,{
      id:uid(),
      name:name.trim(),
      type:it.type,
      color:it.color||getThemeCardDefaultColor(),
      border:it.border||getThemeBorderDefaultColor(),
      fontSize:it.fontSize||14,
      pinGap:it.pinGap??DEFAULT_PIN_GAP,
      icon:it.icon||'📝',
      fields:it.fields.map(f=>f[0])
    }];
    panel();save();toast('Formato guardado');
    return;
  }
  const makeDefCardPreset=e.target.closest('[data-make-default-card-preset]');
  if(makeDefCardPreset){
    const pr=savedCardPresets.find(x=>x.id===makeDefCardPreset.dataset.makeDefaultCardPreset);
    if(pr){
      defaultCardFormat={
        type:pr.type||'nota',
        color:pr.color || getThemeCardDefaultColor(),
        border:pr.border || getThemeBorderDefaultColor(),
        fontSize:pr.fontSize||14,
        pinGap:pr.pinGap??DEFAULT_PIN_GAP,
        icon:pr.icon || (T[pr.type]?.[0]||'📝'),
        fields:Array.isArray(pr.fields)?[...pr.fields]:null
      };
      panel();save();toast(`«${pr.name}» definido por defecto para nuevas notas`);
    }
    return;
  }
  const apCardPreset=e.target.closest('[data-apply-card-preset]');
  if(apCardPreset){
    const pr=savedCardPresets.find(x=>x.id===apCardPreset.dataset.applyCardPreset);
    const targets=selectedIds.size>1 ? getSelectedItems() : (get(sel)?[get(sel)]:[]);
    if(pr && targets.length){
      mark();
      targets.forEach(it=>{
        normalizeItemFields(it);
        if(pr.color)it.color=pr.color;
        if(pr.border)it.border=pr.border;
        it.fontSize=pr.fontSize||14;
        if(pr.pinGap!=null)it.pinGap=pr.pinGap;
        if(pr.icon)it.icon=pr.icon;
        if(Array.isArray(pr.fields)){
          const prevMap=new Map(it.fields.map(f=>[f[0], f]));
          it.fields=pr.fields.map(k=>{
            const old=prevMap.get(k);
            return old ? [k, old[1]||'', !!old[2]] : [k, '', false];
          });
        }
        syncCardNode(it);
      });
      panel();wires();save();
      toast('Formato aplicado');
    }
    return;
  }
  const createFromPreset=e.target.closest('[data-create-from-preset]');
  if(createFromPreset){
    const pr=savedCardPresets.find(x=>x.id===createFromPreset.dataset.createFromPreset);
    if(pr){
      const [cx,cy]=center();
      add(pr.type||'nota',cx,cy,{
        title:pr.name,
        color:pr.color || getThemeCardDefaultColor(),
        border:pr.border || getThemeBorderDefaultColor(),
        fontSize:pr.fontSize||14,
        pinGap:pr.pinGap??DEFAULT_PIN_GAP,
        icon:pr.icon||(T[pr.type]?.[0]||'📝'),
        fields:(pr.fields||[]).map(k=>[k,'',false])
      });
      toast('Nueva ficha creada con el formato');
    }
    return;
  }
  const delCardPreset=e.target.closest('[data-del-card-preset]');
  if(delCardPreset){
    savedCardPresets=savedCardPresets.filter(x=>x.id!==delCardPreset.dataset.delCardPreset);
    panel();save();toast('Formato eliminado');
    return;
  }

  if(e.target.closest('[data-save-analog]')){
    const o=get(sel)||lk();
    const cols=getHarmonyColors(harmonySeedColor,harmonyMode);
    const name=await askText('Nombre para esta paleta armónica',harmonyMode+' '+harmonySeedColor);
    if(!name||!name.trim())return;
    savedPalettes=[...savedPalettes,{
      id:uid(),name:name.trim(),
      colors:cols,
      border:o?.border||getThemeBorderDefaultColor(),
      harmony:harmonyMode
    }];
    panel();save();toast('Paleta guardada');
    return;
  }
  if(e.target.closest('[data-apply-live-analog]')){
    const o=get(sel)||lk();
    applyPaletteColorsToTargets(getHarmonyColors(harmonySeedColor,harmonyMode),o?.border||null);
    return;
  }
  const apPal=e.target.closest('[data-apply-pal]');
  if(apPal){
    const pal=savedPalettes.find(p=>p.id===apPal.dataset.applyPal);
    if(pal){
      if(pal.harmony)harmonyMode=pal.harmony;
      if(pal.colors?.[0])harmonySeedColor=pal.colors[0];
      applyPaletteColorsToTargets(pal.colors,pal.border);
      panel();
    }
    return;
  }
  const delPal=e.target.closest('[data-del-pal]');
  if(delPal){
    savedPalettes=savedPalettes.filter(p=>p.id!==delPal.dataset.delPal);
    panel();save();toast('Paleta eliminada');
    return;
  }
  if(e.target.closest('[data-save-color]')){
    const o=get(sel)||lk();
    const prop=$('#side .cs-box[data-cs-prop]')?.dataset.csProp||'color';
    const fallback=prop==='border' ? getThemeBorderDefaultColor() : getThemeCardDefaultColor();
    const c=(o?.[prop] || fallback).toLowerCase();
    if(!savedColors.includes(c)){
      savedColors=[c,...savedColors].slice(0,18);
      const wrap=$('#side [data-saved-swatches]');
      if(wrap){
        wrap.innerHTML=savedColors.map(sc=>`<button type="button" class="sw" data-apply-sw="${sc}" style="background:${sc}" title="Usar ${sc}"></button>`).join('');
      }
      save();
      toast('Color guardado en paleta');
    }else{
      toast('Ese color ya está guardado');
    }
    return;
  }
  const pick=e.target.closest('.icon-pick');
  if(pick && get(sel)){
    mark();
    const it=get(sel);
    const targets=altHeld ? getSelectedItems() : [it];
    targets.forEach(tIt=>{
      tIt.icon=pick.dataset.ic;
      updateCardIconImmediate(tIt);
    });
    const inpEl=$('#side input[data-k="icon"]');
    if(inpEl)inpEl.value=it.icon;
    $('#side .icon-pick').forEach(b=>b.classList.toggle('active',b===pick));
    wires();save();
    toast('Icono actualizado');
    return;
  }
  const actBtn=e.target.closest('[data-do]');
  const d=actBtn?.dataset.do,i=get(sel);
  if(!d)return;
  if(d=='closePanel'){
    setSingleSelection(null);
    panel();
  }else if(d=='newTimelineGroup' && i){
    const title=await askText('Nombre del grupo (ej: Carretera Inicial, Mansión)');
    if(title && title.trim()){
      mark();
      ensureTimelineGroups();
      const newGrp={id:'tg-'+uid(),title:title.trim(),notes:'',collapsed:false,style:{...DEFAULT_GROUP_STYLE}};
      S.timelineGroups.push(newGrp);
      i.timelineGroupId=newGrp.id;
      i.researchZoneId=newGrp.id;
      panel();
      if(mode!=='tablon')renderAll(true);
      save();
      toast(`Grupo «${newGrp.title}» asignado`);
    }
  }else if(d=='addSavedTag'){
    const raw=await askText('Nuevo hashtag para guardar y usar (ej: testigo)');
    if(raw && raw.trim())saveNewHashtag(raw);
  }else if(d=='tfField' && i){
    const n=+actBtn.dataset.n;
    mark();
    normalizeItemFields(i);
    if(i.fields[n]){
      i.fields[n][2]=!i.fields[n][2];
      syncCardNode(i);
      panel();save();
      toast(i.fields[n][2]?'Campo marcado como teoría':'Campo confirmado');
    }
  }else if(d=='pickNoteImg' && i){
    imgUploadTargetItemId=i.id;
    $('#noteImgFile').click();
  }else if(d=='rmNoteImg' && i){
    removeImageFromItem(i);
  }else if(d=='applyIcon' && i){
    const inpEl=$('#side input[data-k="icon"]');
    mark();
    const nextIc=inpEl && inpEl.value.trim() ? inpEl.value.trim() : i.icon;
    const targets=altHeld ? getSelectedItems() : [i];
    targets.forEach(tIt=>{
      tIt.icon=nextIc;
      updateCardIconImmediate(tIt);
    });
    wires();save();
    toast('Icono aplicado en la nota');
  }else if(d=='del' || d=='delSelectedNodes')del();
  else if(d=='ndAlignX')alignSelectedNodes('alignX');
  else if(d=='ndAlignY')alignSelectedNodes('alignY');
  else if(d=='ndDistX')alignSelectedNodes('distX');
  else if(d=='ndDistY')alignSelectedNodes('distY');
  else if(d=='link'){from=sel;toast('Arrastra el pin o usa clic derecho para conectar')}
  else if(d=='view'&&i)viewer(i);
  else if(d=='dup'&&i){
    const copy=structuredClone(i);
    copy.id=uid();copy.x+=30;copy.y+=30;
    add(i.type,copy.x,copy.y,copy);
  }else if(d=='addNode'){
    const lObj=lk();
    if(lObj){
      const pA=mid(get(lObj.a)), pB=mid(get(lObj.b));
      if(pA && pB)addNodeToLink(lObj,pA,pB);
    }
  }else if(d=='clearNodes'){
    const lObj=lk();
    if(lObj){mark();lObj.pts=[];selectedNodeKeys.clear();panel();wires();save();toast('Nodos eliminados')}
  }else if(d=='flip'){
    mark();const l=lk();[l.a,l.b]=[l.b,l.a];wires();save();
  }else if(d=='af'&&i){
    const n=await askText('Nombre del nuevo campo');
    if(n&&n.trim()){
      const v=await askText(`Valor inicial para «${n.trim()}» (admite {{ref}})`,'')??'';
      const isTh=await askYes('¿Marcar este campo inicialmente como teoría?');
      mark();
      const targets=altHeld ? getSelectedItems() : [i];
      targets.forEach(tIt=>{
        normalizeItemFields(tIt);
        tIt.fields.push([n.trim(),v,isTh]);
        syncCardNode(tIt);
      });
      panel();save();
    }
  }else if(d=='rf'&&i){
    const n=+actBtn.dataset.n;
    mark();
    const targets=altHeld ? getSelectedItems() : [i];
    targets.forEach(tIt=>{
      normalizeItemFields(tIt);
      if(tIt.fields[n])tIt.fields.splice(n,1);
      syncCardNode(tIt);
    });
    panel();save();
  }else if(d=='rfName'&&i){
    const n=+actBtn.dataset.n;
    const nextName=await askText('Nuevo nombre del campo',i.fields[n]?.[0]||'');
    if(nextName && nextName.trim()){
      mark();
      const targets=altHeld ? getSelectedItems() : [i];
      targets.forEach(tIt=>{
        normalizeItemFields(tIt);
        if(tIt.fields[n])tIt.fields[n][0]=nextName.trim();
        syncCardNode(tIt);
      });
      panel();save();
    }
  }else if(d=='mfUp'&&i){
    const n=+actBtn.dataset.n;
    if(n>0){
      mark();
      const targets=altHeld ? getSelectedItems() : [i];
      targets.forEach(tIt=>{
        normalizeItemFields(tIt);
        if(n<tIt.fields.length){
          [tIt.fields[n-1],tIt.fields[n]]=[tIt.fields[n],tIt.fields[n-1]];
          syncCardNode(tIt);
        }
      });
      panel();save();
    }
  }else if(d=='mfDown'&&i){
    const n=+actBtn.dataset.n;
    if(n<i.fields.length-1){
      mark();
      const targets=altHeld ? getSelectedItems() : [i];
      targets.forEach(tIt=>{
        normalizeItemFields(tIt);
        if(n+1<tIt.fields.length){
          [tIt.fields[n],tIt.fields[n+1]]=[tIt.fields[n+1],tIt.fields[n]];
          syncCardNode(tIt);
        }
      });
      panel();save();
    }
  }
};

$('#noteImgFile').onchange=e=>{
  const files=[...(e.target.files||[])];
  e.target.value='';
  const target=get(imgUploadTargetItemId)||get(sel);
  imgUploadTargetItemId=null;
  if(target)files.forEach(f=>attachImageFileToItem(target,f));
};

function go(i){
  if(!i)return;
  mode='tablon';
  setSingleSelection(i.id);
  const r=$('#view').getBoundingClientRect();
  V.x=r.width/2-(i.x+(i.w||220)/2)*V.z;
  V.y=r.height/2-(i.y+80)*V.z;
  renderAll();panel();save();
}

$('#alt').addEventListener('wheel',e=>{
  if(mode!=='tiempo')return;
  if(e.ctrlKey || e.metaKey)return;
  const track=$('#alt .purple-tl-track-wrap');
  if(!track)return;
  const canV=track.contains(e.target) && (e.deltaY>0 ? track.scrollTop+track.clientHeight<track.scrollHeight-1 : track.scrollTop>0);
  if(!canV && Math.abs(e.deltaY) > Math.abs(e.deltaX) && track.scrollWidth > track.clientWidth){
    e.preventDefault();
    track.scrollLeft += e.deltaY;
  }
},{passive:false});

$('#alt').addEventListener('input',e=>{
  const grpInp=e.target.closest('[data-inline-group-title]');
  if(grpInp){
    const grp=S.timelineGroups.find(x=>x.id===grpInp.dataset.inlineGroupTitle);
    if(grp){
      grp.title=grpInp.value;
      schedulePurpleTimelineSvg();
      save();
    }
  }
});

$('#alt').addEventListener('dragstart',e=>{
  const col=e.target.closest('.purple-tl-col[draggable="true"]');
  if(!col)return;
  tlDraggedItemId=col.dataset.tlDragId;
  col.classList.add('tl-dragging');
  if(e.dataTransfer){
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('text/plain',tlDraggedItemId);
  }
});

$('#alt').addEventListener('dragover',e=>{
  const col=e.target.closest('.purple-tl-col[data-tl-drag-id]');
  if(!col || !tlDraggedItemId || col.dataset.tlDragId===tlDraggedItemId)return;
  e.preventDefault();
  $('#alt .purple-tl-col.tl-drag-over')?.classList.remove('tl-drag-over');
  col.classList.add('tl-drag-over');
});

$('#alt').addEventListener('drop',e=>{
  const col=e.target.closest('.purple-tl-col[data-tl-drag-id]');
  if(!col)return;
  e.preventDefault();
  $('#alt .purple-tl-col.tl-drag-over')?.classList.remove('tl-drag-over');
  const targetId=col.dataset.tlDragId;
  const dragId=tlDraggedItemId || e.dataTransfer?.getData('text/plain');
  tlDraggedItemId=null;
  if(dragId && targetId && dragId!==targetId){
    reorderTimelineItemBefore(dragId,targetId);
  }
});

$('#alt').addEventListener('dragend',()=>{
  tlDraggedItemId=null;
  $('#alt .purple-tl-col.tl-dragging')?.classList.remove('tl-dragging');
  $('#alt .purple-tl-col.tl-drag-over')?.classList.remove('tl-drag-over');
});

$('#alt').onclick=async e=>{
  const leftBtn=e.target.closest('[data-tl-move-left]');
  if(leftBtn){
    e.stopPropagation();
    moveTimelineItem(leftBtn.dataset.tlMoveLeft, -1);
    return;
  }
  const rightBtn=e.target.closest('[data-tl-move-right]');
  if(rightBtn){
    e.stopPropagation();
    moveTimelineItem(rightBtn.dataset.tlMoveRight, 1);
    return;
  }

  const styleGrpBtn=e.target.closest('[data-style-group]');
  if(styleGrpBtn){
    e.stopPropagation();
    openTimelineGroupsModal(styleGrpBtn.dataset.styleGroup);
    return;
  }
  if(e.target.closest('[data-inline-group-title]')){
    e.stopPropagation();
    return;
  }

  const collapseBtn=e.target.closest('[data-toggle-collapse]');
  if(collapseBtn){
    e.stopPropagation();
    toggleGroupCollapsed(collapseBtn.dataset.toggleCollapse);
    return;
  }
  const expandPill=e.target.closest('[data-expand-group]');
  if(expandPill){
    e.stopPropagation();
    toggleGroupCollapsed(expandPill.dataset.expandGroup);
    return;
  }
  if(e.target.id==='tlToggleAllGroupsBtn'){
    const anyCollapsed=S.timelineGroups.some(g=>g.collapsed);
    setAllGroupsCollapsed(!anyCollapsed);
    return;
  }

  const tlModeBtn=e.target.closest('[data-tl-mode]');
  if(tlModeBtn){
    timelineSubMode=tlModeBtn.dataset.tlMode;
    renderAll();
    return;
  }
  if(e.target.id==='tlNewGroupBtn'){
    const title=await askText('Nombre del nuevo grupo (ej: Carretera Inicial, Mansión)');
    if(title && title.trim()){
      mark();
      ensureTimelineGroups();
      S.timelineGroups.push({id:'tg-'+uid(),title:title.trim(),notes:'',collapsed:false,style:{...DEFAULT_GROUP_STYLE}});
      renderAll();save();
      toast(`Grupo «${title.trim()}» creado`);
    }
    return;
  }
  if(e.target.id==='tlManageGroupsBtn'){
    openTimelineGroupsModal();
    return;
  }
  if(e.target.id==='tlClearGroupFilterBtn'){
    activeTimelineGroupFilter='';
    renderAll();
    return;
  }
  const tgCard=e.target.closest('[data-tg-filter]');
  if(tgCard && !e.target.closest('select,button,input')){
    const gid=tgCard.dataset.tgFilter;
    activeTimelineGroupFilter = activeTimelineGroupFilter===gid ? '' : gid;
    renderAll();
    return;
  }

  const refPill=e.target.closest('.ref-pill');
  if(refPill){
    e.stopPropagation();
    openReferencesManager(refPill.dataset.refKey);
    return;
  }
  const m=e.target.closest('.m');
  if(m){
    e.stopPropagation();
    const t=findItemByMention(m.dataset.m);
    if(t)go(t);
    else toast('No se encontró la ficha @'+m.dataset.m);
    return;
  }
  const r=e.target.closest('[data-i]');
  if(r && !e.target.closest('select,button')){
    setSingleSelection(r.dataset.i);
    panel();
    if(mode==='tiempo'){
      document.querySelectorAll('#alt .purple-tl-card').forEach(c=>c.classList.toggle('selected',c.dataset.i===r.dataset.i));
    }
  }
};
$('#alt').onchange=e=>{
  const assignSel=e.target.closest('[data-assign-group]');
  if(assignSel){
    const it=get(assignSel.dataset.assignGroup);
    if(it){
      mark();
      it.timelineGroupId=assignSel.value;
      it.researchZoneId=assignSel.value;
      renderAll();save();
      toast('Grupo actualizado en la línea temporal');
    }
    return;
  }
  if(e.target.id=='fStatus')F.status=e.target.value;
  if(e.target.id=='fTag')F.tag=e.target.value;
  if(e.target.id=='fKind')F.onlyTheory=e.target.value;
  if(['fStatus','fTag','fKind'].includes(e.target.id))renderAll();
};

$('#ctx').onclick=async e=>{
  const b=e.target.closest('[data-ctx]');if(!b)return;
  const act=b.dataset.ctx;
  const wx=+b.dataset.x, wy=+b.dataset.y;
  const id=b.dataset.id;
  const lid=b.dataset.lid;
  closePopups();

  if(act=='add'){add(b.dataset.t,wx,wy);return}
  if(act=='pasteCard'){
    try{
      const clip=await navigator.clipboard?.read?.();
      for(const item of (clip||[])){
        const imgType=item.types.find(tp=>tp.startsWith('image/'));
        if(imgType){
          const blob=await item.getType(imgType);
          const r=new FileReader();
          r.onload=()=>{
            const k=uid();
            imgs[k]=r.result;
            add('imagen',wx,wy,{title:'Captura pegada',img:k,w:280});
            toast('Imagen pegada como ficha');
          };
          r.readAsDataURL(blob);
          return;
        }
      }
      toast('No hay ninguna imagen en el portapapeles');
    }catch{
      toast('Usa Ctrl+V / Cmd+V o el botón Imagen en el panel');
    }
    return;
  }
  if(act=='editTitle'&&id){const it=get(id);if(it){setSingleSelection(id);panel();startInlineEdit(it,'title')}return}
  if(act=='editText'&&id){const it=get(id);if(it){setSingleSelection(id);panel();startInlineEdit(it,'text')}return}
  if(act=='connect'&&id){from=id;toast('Haz clic o arrastra a otra ficha para unirlas');return}
  if(act=='connectChain'){connectSelectedChain();return}
  if(act=='editImg'&&id){const it=get(id);if(it){setSingleSelection(id);panel();viewer(it)}return}
  if(act=='dupCard'&&id){
    const it=get(id);
    if(it){
      const copy=structuredClone(it);
      copy.id=uid();copy.x+=28;copy.y+=28;
      add(it.type,copy.x,copy.y,copy);
    }
    return;
  }
  if(act=='convertType'&&id){
    const targets=selectedIds.size>1 && selectedIds.has(id) ? getSelectedItems() : [get(id)].filter(Boolean);
    convertItemsToType(targets, b.dataset.t);
    return;
  }
  if(act=='delSel'){del();return}
  if(act=='delNode'&&lid){
    const nidx=+b.dataset.nidx;
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj && Array.isArray(lObj.pts)){
      mark();
      lObj.pts.splice(nidx,1);
      selectedNodeKeys.delete(nodeKey(lid,nidx));
      wires();panel();save();toast('Nodo quitado');
    }
    return;
  }
  if(act=='addNodeAt'&&lid){
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj){
      mark();
      if(!Array.isArray(lObj.pts))lObj.pts=[];
      const newIdx=lObj.pts.length;
      lObj.pts.push([+(wx.toFixed(1)),+(wy.toFixed(1))]);
      selectedNodeKeys.clear();
      selectedNodeKeys.add(nodeKey(lid,newIdx));
      wires();panel();save();toast('Nodo añadido');
    }
    return;
  }
  if(act=='editLinkLabel'&&lid){
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj){
      const nextLbl=await askText('Etiqueta del hilo',lObj.label||'');
      if(nextLbl!==null){mark();lObj.label=nextLbl;wires();panel();save()}
    }
    return;
  }
  if(act=='toggleLinkArrow'&&lid){
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj){mark();lObj.arrow=!(lObj.arrow!==false);wires();panel();save()}
    return;
  }
  if(act=='flipLink'&&lid){
    const lObj=S.links.find(x=>x.id===lid);
    if(lObj){mark();[lObj.a,lObj.b]=[lObj.b,lObj.a];wires();save()}
  }
};

document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#ctx'))$('#ctx').style.display='none';
  if(!e.target.closest('#fmtBar'))$('#fmtBar').style.display='none';
  if(!e.target.closest('#acBox'))closeAutocomplete();
  if(!e.target.closest('header details')){
    document.querySelectorAll('header details[open]').forEach(d=>d.removeAttribute('open'));
  }
});

document.addEventListener('selectionchange',()=>{
  if(inlineEditingId)return;
  const s=window.getSelection(),fb=$('#fmtBar');
  if(!s||s.isCollapsed||!s.rangeCount){fb.style.display='none';return}
  const a=s.anchorNode?.parentElement;
  if(!a||!a.closest('#side textarea')){fb.style.display='none';return}
  const r=s.getRangeAt(0).getBoundingClientRect();
  if(!r.width&&!r.height)return;
  fb.style.display='flex';
  fb.style.left=Math.min(innerWidth-220,Math.max(8,r.left))+'px';
  fb.style.top=Math.max(8,r.top-42)+'px';
});
const FMT_LBL={'**b**':['<b>N</b>','Negrita'],'*i*':['<i>K</i>','Cursiva'],'__u__':['<u>S</u>','Subrayado'],'==res==':['<mark>Res</mark>','Resaltado'],'~~t~~':['<s>Tach</s>','Tachado']};
$('#fmtBar').innerHTML=['**b**','*i*','__u__','==res==','~~t~~'].map(m=>`<button data-w="${m}" title="${FMT_LBL[m][1]}">${FMT_LBL[m][0]}</button>`).join('');
document.addEventListener('focusout',e=>{if(e.target.closest?.('#side textarea')&&!e.relatedTarget?.closest?.('#fmtBar'))$('#fmtBar').style.display='none'});
$('#fmtBar').onmousedown=e=>{
  e.preventDefault();
  const w=e.target.closest('[data-w]')?.dataset.w;
  const ta=$('#side textarea');
  if(!w||!ta)return;
  const d=w.match(/^[*_=~]+/)[0],st=ta.selectionStart,en=ta.selectionEnd;
  ta.setRangeText(d+ta.value.slice(st,en)+d,st,en,'select');
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  $('#fmtBar').style.display='none';
};

function viewer(i){
  closePopups();
  normalizeItemFields(i);
  ensureMediaState(i);
  const ms=i.mediaState;
  let tool='pen', color='#ff3b30', size=4, fontSize=24, fillShape=false, activeLayerId=ms.activeLayerId;
  let selectedStrokeIdx=null;
  let layerDragState=null;

  const getActiveLayer=()=>ms.layers.find(l=>l.id===activeLayerId)||ms.layers[0];
  const syncLegacyAnn=()=>{
    const all=[];
    ms.layers.forEach(ly=>{
      (ly.strokes||[]).forEach(st=>{
        if(st.kind==='ann')all.push(st.data);
      });
    });
    i.ann=all;
  };

  const d=$('#dlg');
  d.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
    <button data-t="pen" class="on">✎ Pincel</button>
    <button data-t="marker">🖍 Marcador</button>
    <button data-t="line">╱ Línea</button>
    <button data-t="arrow">➤ Flecha</button>
    <button data-t="rect">▭ Marco</button>
    <button data-t="ellipse">◯ Óvalo</button>
    <button data-t="txt">T Texto</button>
    <button data-t="layerMove">✥ Mover capa</button>
    <button data-t="eraser">⌫ Borrador</button>
    <span style="margin-left:auto;display:flex;gap:6px">
      <button id="edFitBtn" title="Ajustar zoom">Ajustar</button>
      <button id="edSaveClose">Guardar y cerrar</button>
      <button id="edClose">✕</button>
    </span>
  </div>
  <div class="ed-layout">
    <div id="st">
      <canvas id="edCanvas" class="ed-main-canvas"></canvas>
    </div>
    <div class="ed-side">
      <div class="ed-sec">
        <div class="ed-sec-title">Trazo, relleno y tipografía</div>
        <div class="ed-row"><span>Color</span><input type="color" id="edColor" value="${color}"></div>
        <div class="ed-row"><span>Grosor (<span id="edSizeLbl">${size}px</span>)</span><input type="range" id="edSize" min="1" max="36" step="1" value="${size}"></div>
        <div class="ed-row"><span>Tamaño texto (<span id="edFontLbl">${fontSize}px</span>)</span><input type="range" id="edFont" min="12" max="72" step="2" value="${fontSize}"></div>
        <label class="chk-row"><input type="checkbox" id="edFillShape"> <span>Rellenar figura</span></label>
        <div class="ed-row"><span>Acción de selección</span><button type="button" id="edDelStroke" class="btn-danger" style="padding:3px 8px;font-size:11.5px">Borrar trazo</button></div>
      </div>

      <div class="ed-sec">
        <div class="ed-sec-title">Transformación de la imagen</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <button type="button" data-img-act="rotL" style="padding:4px 7px;font-size:11.5px">↶ -90°</button>
          <button type="button" data-img-act="rotR" style="padding:4px 7px;font-size:11.5px">↷ +90°</button>
          <button type="button" data-img-act="flipX" style="padding:4px 7px;font-size:11.5px">⇄ Espejo H</button>
          <button type="button" data-img-act="flipY" style="padding:4px 7px;font-size:11.5px">⇅ Espejo V</button>
          <button type="button" data-img-act="resetImg" style="padding:4px 7px;font-size:11.5px">Reset</button>
        </div>
        <div class="ed-row"><span>Zoom (<span id="edScaleLbl">${Math.round((ms.scale||1)*100)}%</span>)</span><input type="range" id="edScale" min="0.4" max="2.5" step="0.05" value="${ms.scale||1}"></div>
      </div>

      <div class="ed-sec">
        <div class="ed-sec-title">Ajustes y color de imagen</div>
        <div class="ed-row"><span>Brillo (<span id="edBrightLbl">${ms.brightness??100}%</span>)</span><input type="range" id="edBright" min="20" max="180" step="2" value="${ms.brightness??100}"></div>
        <div class="ed-row"><span>Contraste (<span id="edContrastLbl">${ms.contrast??100}%</span>)</span><input type="range" id="edContrast" min="30" max="200" step="2" value="${ms.contrast??100}"></div>
        <div class="ed-row"><span>Saturación (<span id="edSatLbl">${ms.saturate??100}%</span>)</span><input type="range" id="edSat" min="0" max="220" step="5" value="${ms.saturate??100}"></div>
        <div class="ed-row"><span>Desenfoque (<span id="edBlurLbl">${ms.blur||0}px</span>)</span><input type="range" id="edBlur" min="0" max="12" step="0.5" value="${ms.blur||0}"></div>
        <div class="ed-row"><span>Blanco y negro (<span id="edGrayLbl">${ms.grayscale||0}%</span>)</span><input type="range" id="edGray" min="0" max="100" step="5" value="${ms.grayscale||0}"></div>
        <div class="ed-row"><span>Sepia (<span id="edSepiaLbl">${ms.sepia||0}%</span>)</span><input type="range" id="edSepia" min="0" max="100" step="5" value="${ms.sepia||0}"></div>
        <div class="ed-color-grid">
          <button type="button" data-img-preset="vivid">✦ Vívididad</button>
          <button type="button" data-img-preset="noir">◐ Blanco y negro</button>
          <button type="button" data-img-preset="sepia">◔ Archivo sepia</button>
          <button type="button" data-img-preset="highContrast">◈ Alto contraste</button>
        </div>
      </div>

      <div class="ed-sec">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span class="ed-sec-title">Capas (${ms.layers.length})</span>
          <button type="button" id="edAddLayer" style="padding:2px 7px;font-size:11px">+ Capa</button>
        </div>
        <div id="edLayersList" style="display:grid;gap:5px"></div>
        <div id="edActiveLayerProps" style="display:grid;gap:5px;padding-top:4px;border-top:1px solid var(--bd)"></div>
      </div>
    </div>
  </div>`;

  const c=$('#edCanvas');
  const ctx=c.getContext('2d');
  const img=new Image();
  let baseW=800, baseH=520;
  let drawing=false, curStroke=null;

  const toCanvasCoords=ev=>{
    const rect=c.getBoundingClientRect();
    const sx=c.width/(rect.width||1);
    const sy=c.height/(rect.height||1);
    return[(ev.clientX-rect.left)*sx, (ev.clientY-rect.top)*sy];
  };

  const drawSingleStroke=(targetCtx, stObj, isSelected=false)=>{
    if(!stObj)return;
    targetCtx.save();
    if(stObj.kind==='ann'){
      const a=stObj.data;
      targetCtx.strokeStyle=a.color||'#ff3b30';
      targetCtx.fillStyle=a.color||'#ff3b30';
      targetCtx.lineWidth=a.size||4;
      targetCtx.lineCap='round';
      targetCtx.lineJoin='round';
      if(a.t==='pen'||a.t==='marker'){
        if(a.t==='marker')targetCtx.globalAlpha*=0.35;
        if(a.pts?.length>1){
          targetCtx.beginPath();
          a.pts.forEach((pt,idx)=>{if(idx===0)targetCtx.moveTo(pt[0],pt[1]);else targetCtx.lineTo(pt[0],pt[1])});
          targetCtx.stroke();
        }
      }else if(a.t==='line'||a.t==='arrow'){
        targetCtx.beginPath();targetCtx.moveTo(a.x1,a.y1);targetCtx.lineTo(a.x2,a.y2);targetCtx.stroke();
        if(a.t==='arrow'){
          const ang=Math.atan2(a.y2-a.y1,a.x2-a.x1);
          const head=Math.max(10,(a.size||4)*3.2);
          targetCtx.beginPath();
          targetCtx.moveTo(a.x2,a.y2);
          targetCtx.lineTo(a.x2-head*Math.cos(ang-Math.PI/6),a.y2-head*Math.sin(ang-Math.PI/6));
          targetCtx.lineTo(a.x2-head*Math.cos(ang+Math.PI/6),a.y2-head*Math.sin(ang+Math.PI/6));
          targetCtx.closePath();
          targetCtx.fill();
        }
      }else if(a.t==='rect'){
        const x=Math.min(a.x1,a.x2), y=Math.min(a.y1,a.y2), w=Math.abs(a.x2-a.x1), h=Math.abs(a.y2-a.y1);
        if(a.fill){targetCtx.globalAlpha*=0.25;targetCtx.fillRect(x,y,w,h);targetCtx.globalAlpha=1;}
        targetCtx.strokeRect(x,y,w,h);
      }else if(a.t==='ellipse'){
        const cx=(a.x1+a.x2)/2, cy=(a.y1+a.y2)/2, rx=Math.abs(a.x2-a.x1)/2, ry=Math.abs(a.y2-a.y1)/2;
        targetCtx.beginPath();targetCtx.ellipse(cx,cy,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);
        if(a.fill){targetCtx.save();targetCtx.globalAlpha*=0.25;targetCtx.fill();targetCtx.restore();}
        targetCtx.stroke();
      }else if(a.t==='txt'){
        targetCtx.font=`bold ${a.fontSize||24}px system-ui,sans-serif`;
        targetCtx.fillText(a.text||'',a.x,a.y);
      }
      if(isSelected){
        targetCtx.strokeStyle='#8b6cef';
        targetCtx.lineWidth=2;
        targetCtx.setLineDash([5,4]);
        const bx = a.t==='txt' ? (a.x-4) : Math.min(a.x1??a.x??0, a.x2??a.x??0)-6;
        const by = a.t==='txt' ? ((a.y-(a.fontSize||24))-4) : Math.min(a.y1??a.y??0, a.y2??a.y??0)-6;
        const bw = a.t==='txt' ? Math.max(40,(a.text||'').length*(a.fontSize||24)*0.55) : Math.max(16,Math.abs((a.x2??0)-(a.x1??0))+12);
        const bh = a.t==='txt' ? ((a.fontSize||24)+10) : Math.max(16,Math.abs((a.y2??0)-(a.y1??0))+12);
        targetCtx.strokeRect(bx,by,bw,bh);
      }
    }
    targetCtx.restore();
  };

  const renderEditorCanvas=()=>{
    c.width=Math.max(300,Math.round(baseW*(ms.scale||1)));
    c.height=Math.max(200,Math.round(baseH*(ms.scale||1)));
    ctx.clearRect(0,0,c.width,c.height);

    ctx.save();
    ctx.translate(c.width/2,c.height/2);
    ctx.rotate(((ms.rotation||0)*Math.PI)/180);
    ctx.scale((ms.flipX?-1:1)*(ms.scale||1),(ms.flipY?-1:1)*(ms.scale||1));
    ctx.filter=getCardImageCssFilter(ms);
    if(img.complete && img.naturalWidth){
      ctx.drawImage(img,-baseW/2,-baseH/2,baseW,baseH);
    }
    ctx.restore();

    ms.layers.forEach(ly=>{
      if(!ly.visible)return;
      ctx.save();
      ctx.globalAlpha=ly.opacity==null?1:ly.opacity;
      ctx.globalCompositeOperation=ly.blendMode||'source-over';
      ctx.translate(c.width/2 + (ly.offsetX||0), c.height/2 + (ly.offsetY||0));
      ctx.rotate(((ly.rotation||0)*Math.PI)/180);
      ctx.scale((ly.flipX?-1:1)*(ly.scale||1),(ly.flipY?-1:1)*(ly.scale||1));
      ctx.translate(-c.width/2,-c.height/2);
      (ly.strokes||[]).forEach((st,sIdx)=>{
        const isSel = selectedStrokeIdx && selectedStrokeIdx.layerId===ly.id && selectedStrokeIdx.idx===sIdx;
        drawSingleStroke(ctx,st,isSel);
      });
      ctx.restore();
    });

    if(curStroke){
      drawSingleStroke(ctx,curStroke,false);
    }
  };

  const renderLayersUi=()=>{
    const listEl=$('#edLayersList');
    const propsEl=$('#edActiveLayerProps');
    if(!listEl||!propsEl)return;
    listEl.innerHTML=[...ms.layers].reverse().map((ly,revIdx)=>{
      const realIdx=ms.layers.length-1-revIdx;
      const isAct=ly.id===getActiveLayer().id;
      return `<div class="ed-layer-item ${isAct?'active':''}" draggable="true" data-ed-layer-id="${ly.id}">
        <span style="cursor:grab" title="Arrastra para reordenar capa">⠿</span>
        <button type="button" data-ed-sel-layer="${ly.id}" style="flex:1;border:0;text-align:left;padding:2px 4px;font-weight:${isAct?'700':'400'}">${esc(ly.name)}</button>
        <div class="ed-layer-btns">
          <button type="button" data-ed-vis-layer="${ly.id}" title="Mostrar/ocultar">${ly.visible!==false?'👁':'🚫'}</button>
          <button type="button" data-ed-up-layer="${realIdx}" title="Subir capa" ${realIdx===ms.layers.length-1?'disabled':''}>↑</button>
          <button type="button" data-ed-dn-layer="${realIdx}" title="Bajar capa" ${realIdx===0?'disabled':''}>↓</button>
          ${ms.layers.length>1?`<button type="button" class="btn-danger" data-ed-del-layer="${ly.id}" title="Eliminar capa">✕</button>`:''}
        </div>
      </div>`;
    }).join('');

    const act=getActiveLayer();
    propsEl.innerHTML=`<div class="ed-row"><span>Opacidad capa (${Math.round((act.opacity??1)*100)}%)</span><input type="range" id="edLayerOp" min="0.05" max="1" step="0.05" value="${act.opacity??1}"></div>
      <div class="ed-row"><span>Escala capa (${Math.round((act.scale||1)*100)}%)</span><input type="range" id="edLayerSc" min="0.4" max="2.5" step="0.05" value="${act.scale||1}"></div>
      <div class="ed-row"><span>Rotación capa (${act.rotation||0}°)</span><input type="range" id="edLayerRot" min="-180" max="180" step="5" value="${act.rotation||0}"></div>
      <div class="ed-row"><span>Fusión</span>
        <select id="edLayerBlend" style="width:128px;padding:3px 6px;font-size:11.5px">
          <option value="source-over" ${(act.blendMode||'source-over')==='source-over'?'selected':''}>Normal</option>
          <option value="multiply" ${act.blendMode==='multiply'?'selected':''}>Multiplicar</option>
          <option value="screen" ${act.blendMode==='screen'?'selected':''}>Trama</option>
          <option value="overlay" ${act.blendMode==='overlay'?'selected':''}>Superponer</option>
        </select>
      </div>`;

    $('#edLayerOp')?.addEventListener('input',e=>{act.opacity=+e.target.value;renderEditorCanvas();renderLayersUi()});
    $('#edLayerSc')?.addEventListener('input',e=>{act.scale=+e.target.value;renderEditorCanvas();renderLayersUi()});
    $('#edLayerRot')?.addEventListener('input',e=>{act.rotation=+e.target.value;renderEditorCanvas();renderLayersUi()});
    $('#edLayerBlend')?.addEventListener('change',e=>{act.blendMode=e.target.value;renderEditorCanvas()});

    listEl.querySelectorAll('[data-ed-sel-layer]').forEach(b=>{
      b.onclick=()=>{activeLayerId=b.dataset.edSelLayer;ms.activeLayerId=activeLayerId;renderLayersUi()};
    });
    listEl.querySelectorAll('[data-ed-vis-layer]').forEach(b=>{
      b.onclick=()=>{
        const ly=ms.layers.find(x=>x.id===b.dataset.edVisLayer);
        if(ly){ly.visible=ly.visible===false?true:false;renderEditorCanvas();renderLayersUi()}
      };
    });
    listEl.querySelectorAll('[data-ed-up-layer]').forEach(b=>{
      b.onclick=()=>{
        const idx=+b.dataset.edUpLayer;
        if(idx<ms.layers.length-1){[ms.layers[idx],ms.layers[idx+1]]=[ms.layers[idx+1],ms.layers[idx]];renderEditorCanvas();renderLayersUi()}
      };
    });
    listEl.querySelectorAll('[data-ed-dn-layer]').forEach(b=>{
      b.onclick=()=>{
        const idx=+b.dataset.edDnLayer;
        if(idx>0){[ms.layers[idx],ms.layers[idx-1]]=[ms.layers[idx-1],ms.layers[idx]];renderEditorCanvas();renderLayersUi()}
      };
    });
    listEl.querySelectorAll('[data-ed-del-layer]').forEach(b=>{
      b.onclick=()=>{
        if(ms.layers.length<=1)return;
        ms.layers=ms.layers.filter(x=>x.id!==b.dataset.edDelLayer);
        activeLayerId=ms.layers[ms.layers.length-1].id;
        ms.activeLayerId=activeLayerId;
        renderEditorCanvas();renderLayersUi();
      };
    });

    listEl.querySelectorAll('[data-ed-layer-id]').forEach(row=>{
      row.ondragstart=ev=>{layerDragState=row.dataset.edLayerId;ev.dataTransfer.effectAllowed='move'};
      row.ondragover=ev=>{ev.preventDefault()};
      row.ondrop=ev=>{
        ev.preventDefault();
        const targetId=row.dataset.edLayerId;
        if(!layerDragState||layerDragState===targetId)return;
        const fromIdx=ms.layers.findIndex(x=>x.id===layerDragState);
        const toIdx=ms.layers.findIndex(x=>x.id===targetId);
        if(fromIdx>=0&&toIdx>=0){
          const [moved]=ms.layers.splice(fromIdx,1);
          ms.layers.splice(toIdx,0,moved);
          renderEditorCanvas();renderLayersUi();
        }
        layerDragState=null;
      };
    });
  };

  img.onload=()=>{
    baseW=img.naturalWidth||800;
    baseH=img.naturalHeight||520;
    renderEditorCanvas();
    renderLayersUi();
  };
  img.src=imgs[i.img]||'';

  d.querySelectorAll('[data-t]').forEach(b=>{
    b.onclick=()=>{
      tool=b.dataset.t;
      d.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));
    };
  });
  $('#edColor').oninput=e=>{color=e.target.value};
  $('#edSize').oninput=e=>{size=+e.target.value;$('#edSizeLbl').textContent=size+'px'};
  $('#edFont').oninput=e=>{fontSize=+e.target.value;$('#edFontLbl').textContent=fontSize+'px'};
  $('#edFillShape').onchange=e=>{fillShape=e.target.checked};
  $('#edAddLayer').onclick=()=>{
    snapshot();
    const nl={id:uid(),name:`Capa ${ms.layers.length+1}`,visible:true,opacity:1,scale:1,offsetX:0,offsetY:0,rotation:0,flipX:false,flipY:false,blendMode:'source-over',strokes:[]};
    ms.layers.push(nl);activeLayerId=nl.id;ms.activeLayerId=nl.id;
    renderEditorCanvas();renderLayersUi();
  };
  $('#edDelStroke').onclick=()=>{
    if(!selectedStrokeIdx)return;
    const ly=ms.layers.find(x=>x.id===selectedStrokeIdx.layerId);
    if(ly && ly.strokes[selectedStrokeIdx.idx]){
      snapshot();
      ly.strokes.splice(selectedStrokeIdx.idx,1);
      selectedStrokeIdx=null;
      renderEditorCanvas();
    }
  };

  d.querySelectorAll('[data-img-act]').forEach(btn=>{
    btn.onclick=()=>{
      const act=btn.dataset.imgAct;
      if(act==='rotL')ms.rotation=((ms.rotation||0)-90)%360;
      else if(act==='rotR')ms.rotation=((ms.rotation||0)+90)%360;
      else if(act==='flipX')ms.flipX=!ms.flipX;
      else if(act==='flipY')ms.flipY=!ms.flipY;
      else if(act==='resetImg'){
        ms.rotation=0;ms.flipX=false;ms.flipY=false;ms.scale=1;
        ms.blur=0;ms.brightness=100;ms.saturate=100;ms.contrast=100;ms.grayscale=0;ms.sepia=0;
        $('#edScale').value=1;$('#edScaleLbl').textContent='100%';
        $('#edBright').value=100;$('#edBrightLbl').textContent='100%';
        $('#edContrast').value=100;$('#edContrastLbl').textContent='100%';
        $('#edSat').value=100;$('#edSatLbl').textContent='100%';
        $('#edBlur').value=0;$('#edBlurLbl').textContent='0px';
        $('#edGray').value=0;$('#edGrayLbl').textContent='0%';
        $('#edSepia').value=0;$('#edSepiaLbl').textContent='0%';
      }
      renderEditorCanvas();
    };
  });

  const bindFilterSlider=(id,prop,suffix,lblId)=>{
    $(id)?.addEventListener('input',e=>{
      ms[prop]=+e.target.value;
      if(lblId)$(lblId).textContent=ms[prop]+suffix;
      renderEditorCanvas();
    });
  };
  /* edScale: un único listener (abajo); bindFilterSlider daba '1.25%' y renderizaba dos veces */
  $('#edScale')?.addEventListener('input',e=>{
    const v=parseFloat(e.target.value);ms.scale=Number.isFinite(v)?v:1;
    $('#edScaleLbl').textContent=Math.round(ms.scale*100)+'%';
    renderEditorCanvas();
  });
  bindFilterSlider('#edBright','brightness','%','#edBrightLbl');
  bindFilterSlider('#edContrast','contrast','%','#edContrastLbl');
  bindFilterSlider('#edSat','saturate','%','#edSatLbl');
  bindFilterSlider('#edBlur','blur','px','#edBlurLbl');
  bindFilterSlider('#edGray','grayscale','%','#edGrayLbl');
  bindFilterSlider('#edSepia','sepia','%','#edSepiaLbl');

  d.querySelectorAll('[data-img-preset]').forEach(btn=>{
    btn.onclick=()=>{
      const p=btn.dataset.imgPreset;
      if(p==='vivid'){ms.saturate=150;ms.contrast=112;ms.brightness=104;ms.grayscale=0;ms.sepia=0}
      else if(p==='noir'){ms.grayscale=100;ms.contrast=125;ms.saturate=0;ms.sepia=0}
      else if(p==='sepia'){ms.sepia=85;ms.contrast=106;ms.brightness=98;ms.grayscale=0}
      else if(p==='highContrast'){ms.contrast=155;ms.saturate=120;ms.brightness=96}
      $('#edBright').value=ms.brightness;$('#edBrightLbl').textContent=ms.brightness+'%';
      $('#edContrast').value=ms.contrast;$('#edContrastLbl').textContent=ms.contrast+'%';
      $('#edSat').value=ms.saturate;$('#edSatLbl').textContent=ms.saturate+'%';
      $('#edGray').value=ms.grayscale;$('#edGrayLbl').textContent=ms.grayscale+'%';
      $('#edSepia').value=ms.sepia;$('#edSepiaLbl').textContent=ms.sepia+'%';
      renderEditorCanvas();
    };
  });

  $('#edFitBtn').onclick=()=>{
    ms.scale=1;
    $('#edScale').value=1;$('#edScaleLbl').textContent='100%';
    renderEditorCanvas();
  };

  let lastMovePt=null;
  /* coordenadas del lienzo -> coordenadas de la capa (deshace desplazamiento, rotación, escala y volteo) */
  const toLayer=([px,py],ly)=>{
    const cx=c.width/2,cy=c.height/2,r=-((ly.rotation||0)*Math.PI)/180,s=ly.scale||1;
    const dx=px-cx-(ly.offsetX||0),dy=py-cy-(ly.offsetY||0);
    return [cx+(dx*Math.cos(r)-dy*Math.sin(r))/((ly.flipX?-1:1)*s),cy+(dx*Math.sin(r)+dy*Math.cos(r))/((ly.flipY?-1:1)*s)];
  };
  const edUndo=[];
  const snapshot=()=>{const s=JSON.stringify(ms.layers);if(edUndo.at(-1)!==s){edUndo.push(s);if(edUndo.length>40)edUndo.shift()}};
  const undoEdit=()=>{
    const now=JSON.stringify(ms.layers);
    let s=edUndo.pop();if(s===now)s=edUndo.pop();
    if(!s){toast('Nada que deshacer en el editor');return}
    ms.layers=JSON.parse(s);
    if(!ms.layers.some(l=>l.id===activeLayerId))activeLayerId=ms.layers[0].id;
    ms.activeLayerId=activeLayerId;selectedStrokeIdx=null;curStroke=null;drawing=false;
    renderEditorCanvas();renderLayersUi();
  };
  const edKeys=e=>{
    if(e.target.closest?.('input:not([type=range]):not([type=checkbox]),textarea,#askDlg'))return;
    const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z';
    if(!z&&e.key!=='Delete')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(z)undoEdit();else $('#edDelStroke').click();
  };
  window.addEventListener('keydown',edKeys,true);
  d.addEventListener('close',()=>window.removeEventListener('keydown',edKeys,true),{once:true});
  c.onpointerdown=async e=>{
    if(e.button!==0)return;
    let [x,y]=toCanvasCoords(e);
    const ly=getActiveLayer();
    if(!ly)return;
    snapshot();
    if(tool!=='layerMove')[x,y]=toLayer([x,y],ly);

    if(tool==='layerMove'){
      drawing=true;
      lastMovePt=[x,y];
      return;
    }
    if(tool==='eraser'){
      drawing=true;
      ly.strokes=(ly.strokes||[]).filter(st=>{
        if(st.kind!=='ann')return true;
        const a=st.data;
        if(a.pts?.length)return !a.pts.some(pt=>Math.hypot(pt[0]-x,pt[1]-y)<Math.max(14,size*2.2)/(ly.scale||1));
        const px=a.x??a.x1??0, py=a.y??a.y1??0;
        return Math.hypot(px-x,py-y)>Math.max(18,size*2.5)/(ly.scale||1);
      });
      renderEditorCanvas();
      return;
    }
    if(tool==='txt'){
      const t=await askText('Texto de anotación');
      if(t && t.trim()){
        ly.strokes.push({kind:'ann',data:{t:'txt',x,y,text:t.trim(),color,fontSize}});
        selectedStrokeIdx={layerId:ly.id,idx:ly.strokes.length-1};
        renderEditorCanvas();
      }
      return;
    }

    drawing=true;
    if(tool==='pen'||tool==='marker'){
      curStroke={kind:'ann',data:{t:tool,pts:[[x,y]],color,size}};
    }else if(tool==='line'||tool==='arrow'||tool==='rect'||tool==='ellipse'){
      curStroke={kind:'ann',data:{t:tool,x1:x,y1:y,x2:x,y2:y,color,size,fill:fillShape}};
    }
    renderEditorCanvas();
  };

  c.onpointermove=e=>{
    if(!drawing)return;
    let [x,y]=toCanvasCoords(e);
    const ly=getActiveLayer();
    if(tool!=='layerMove' && ly)[x,y]=toLayer([x,y],ly);
    if(tool==='layerMove' && lastMovePt && ly){
      ly.offsetX=(ly.offsetX||0)+(x-lastMovePt[0]);
      ly.offsetY=(ly.offsetY||0)+(y-lastMovePt[1]);
      lastMovePt=[x,y];
      renderEditorCanvas();
      return;
    }
    if(tool==='eraser' && ly){
      ly.strokes=(ly.strokes||[]).filter(st=>{
        if(st.kind!=='ann')return true;
        const a=st.data;
        if(a.pts?.length)return !a.pts.some(pt=>Math.hypot(pt[0]-x,pt[1]-y)<Math.max(14,size*2.2)/(ly.scale||1));
        const px=a.x??a.x1??0, py=a.y??a.y1??0;
        return Math.hypot(px-x,py-y)>Math.max(18,size*2.5)/(ly.scale||1);
      });
      renderEditorCanvas();
      return;
    }
    if(!curStroke)return;
    if(curStroke.data.pts){
      curStroke.data.pts.push([x,y]);
    }else{
      curStroke.data.x2=x;
      curStroke.data.y2=y;
    }
    renderEditorCanvas();
  };

  const finishStroke=()=>{
    if(!drawing)return;
    drawing=false;
    lastMovePt=null;
    const ly=getActiveLayer();
    if(curStroke && ly){
      ly.strokes.push(curStroke);
      selectedStrokeIdx={layerId:ly.id,idx:ly.strokes.length-1};
      curStroke=null;
      renderEditorCanvas();
    }
  };
  c.onpointerup=finishStroke;
  c.onpointerleave=finishStroke;

  const commitAndClose=()=>{
    mark();
    syncLegacyAnn();
    syncCardNode(i);
    panel();wires();save();
    d.close();
  };
  $('#edSaveClose').onclick=commitAndClose;
  $('#edClose').onclick=()=>d.close();
  d.showModal();
}

function showPhotoEmojiModal(onSelect){
  closePopups();
  const d=$('#dlg');
  let chosen=PHOTO_EMOJIS[0];
  d.innerHTML=`<h3 style="margin:0 0 8px">Elige un icono o emoji para la foto</h3>
    <div class="emoji-tray" id="photoEmojiTray">
      ${PHOTO_EMOJIS.map(em=>`<button type="button" class="${em===chosen?'on':''}" data-pem="${em}">${em}</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
      <button type="button" id="pemCancel">Cancelar</button>
      <button type="button" class="on" id="pemOk">Aceptar</button>
    </div>`;
  d.querySelectorAll('[data-pem]').forEach(b=>{
    b.onclick=()=>{
      chosen=b.dataset.pem;
      d.querySelectorAll('[data-pem]').forEach(x=>x.classList.toggle('on',x===b));
    };
  });
  $('#pemCancel').onclick=()=>d.close();
  $('#pemOk').onclick=()=>{d.close();onSelect(chosen)};
  d.showModal();
}

function showImageTypeModal(file){
  closePopups();
  const d=$('#dlg');
  const url=URL.createObjectURL(file);
  d.innerHTML=`<h3 style="margin:0 0 8px">¿Qué tipo de nota quieres crear?</h3>
    <img src="${url}" alt="Imagen pegada" style="display:block;max-width:100%;max-height:180px;margin:0 auto 10px;border-radius:8px">
    <div class="img-type-grid">
      ${Object.entries(T).filter(([k])=>k!='zona').map(([k,v])=>`<button type="button" class="img-type-btn" data-it="${k}"><span>${v[0]}</span><span>${v[1]}</span></button>`).join('')}
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button type="button" id="itCancel">Cancelar</button></div>`;
  d.onclose=()=>{URL.revokeObjectURL(url);d.onclose=null};
  $('#itCancel').onclick=()=>d.close();
  d.querySelectorAll('[data-it]').forEach(btn=>{
    btn.onclick=()=>{
      const type=btn.dataset.it;
      d.close();
      const r=new FileReader();
      r.onload=()=>{
        const k=uid();imgs[k]=r.result;
        const [cx,cy]=center();
        panelTab='write';
        const created=add(type,cx,cy,{img:k,w:280});
        const focusTitle=()=>{const t=$('#side input[data-k="title"]');t?.focus();t?.select()};
        if(type==='imagen'){
          showPhotoEmojiModal(em=>{
            mark();
            created.icon=em;
            updateCardIconImmediate(created);
            panel();save();focusTitle();
          });
        }else focusTitle();
      };
      r.readAsDataURL(file);
    };
  });
  d.showModal();
}

document.addEventListener('paste',e=>{
  const t=e.target;
  if(e.defaultPrevented || $('#dlg').open || t.closest?.('input,textarea,select,[contenteditable="true"],[data-note-paste-box]'))return;
  const file=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));
  if(!file)return;
  e.preventDefault();
  showImageTypeModal(file);
});

const typeGridHTML=()=>`<div class="img-type-grid">${Object.entries(T).filter(([k])=>k!='zona').map(([k,v])=>`<button type="button" class="img-type-btn" data-pick="${k}" style="${typeDefaults[k]?`border:3px solid ${typeDefaults[k].border};`:''}"><span>${v[0]}</span><span>${v[1]}</span></button>`).join('')}</div>`;

function openDlg(title,body){
  closePopups();
  const d=$('#dlg');
  d.innerHTML=`<h3 style="margin:0 0 8px">${title}</h3>${body}<div style="display:flex;justify-content:flex-end;margin-top:10px"><button type="button" data-close>Cerrar</button></div>`;
  d.querySelector('[data-close]').onclick=()=>d.close();
  if(!d.open)d.showModal();
  return d;
}

function applyTypeStyle(type){
  if(!typeDefaults[type])return;
  mark();
  const list=S.items.filter(i=>i.type===type);
  list.forEach(i=>Object.assign(i,typeDefaults[type]));
  renderAll();panel();save();
  toast(`Estilo aplicado a ${list.length} notas`);
}

function showTypeStyles(){
  const d=openDlg('Colores por tipo de nota',`<div style="font-size:12px;color:var(--mut);margin-bottom:8px">Las notas nuevas usan estos colores. «Aplicar» actualiza las que ya existen.</div>
    ${Object.entries(T).filter(([k])=>k!='zona').map(([k,v])=>{const t=typeDefaults[k]||{};return `<div class="ts-row"><span>${v[0]} ${v[1]}${t.color?'':' <small>(sin definir)</small>'}</span>
      <label>Fondo <input type="color" data-t="${k}" data-c="color" value="${t.color||getThemeCardDefaultColor()}"></label>
      <label>Borde <input type="color" data-t="${k}" data-c="border" value="${t.border||getThemeBorderDefaultColor()}"></label>
      <button type="button" data-apply="${k}" ${t.color||t.border?'':'disabled'}>Aplicar</button>
      <button type="button" data-clear="${k}" title="Quitar estilo" aria-label="Quitar estilo de ${v[1]}">↺</button></div>`}).join('')}`);
  d.querySelectorAll('[data-c]').forEach(x=>x.onchange=()=>{
    const k=x.dataset.t;
    typeDefaults[k]={color:getThemeCardDefaultColor(),border:getThemeBorderDefaultColor(),...typeDefaults[k],[x.dataset.c]:x.value};
    save();showTypeStyles();
  });
  d.querySelectorAll('[data-apply]').forEach(x=>x.onclick=()=>applyTypeStyle(x.dataset.apply));
  d.querySelectorAll('[data-clear]').forEach(x=>x.onclick=()=>{delete typeDefaults[x.dataset.clear];save();showTypeStyles()});
}

function showHelp(){
  if(typeof showShortcutHelp==='function'){showShortcutHelp();return} /* ayuda unificada (canvas-core) */
  openDlg('Ayuda y atajos',`<div class="help">${[
    ['Arrastrar la chincheta','Conectar notas; en un hueco crea una nueva'],['Ctrl+V o soltar una imagen','Crear una nota con esa imagen'],
    ['Rueda','Acercar o alejar'],['Arrastrar con rueda o clic derecho','Mover el tablón'],['Clic derecho','Menú de acciones'],
    ['N','Nueva nota'],['Ctrl+D','Duplicar la selección'],['Mayús + flechas','Mover la selección'],['C','Conectar desde la nota'],
    ['0','Centrar la vista'],['Enter en el buscador','Ir a la siguiente coincidencia'],['Ctrl+S','Guardar en el archivo'],['Ctrl+Z / Ctrl+Y','Deshacer / rehacer'],['Supr','Borrar'],['Esc','Cerrar y deseleccionar'],['?','Esta ayuda']
  ].map(([k,v])=>`<kbd>${k}</kbd><span>${v}</span>`).join('')}</div>`);
}

let searchIdx=-1;
document.addEventListener('keydown',e=>{
  if($('#dlg').open)return;
  if(e.target.id==='q' && e.key==='Enter'){
    const found=S.items.filter(i=>vis(i)&&match(i));
    if(!F.q || !found.length){toast('Sin coincidencias');return}
    searchIdx=(searchIdx+1)%found.length;
    go(found[searchIdx]);$('#q').focus();
    toast(`${searchIdx+1} de ${found.length}`);
    return;
  }
  if(e.target.closest?.('input,textarea,select,summary,[contenteditable="true"]'))return;
  const items=getSelectedItems().length?getSelectedItems():[get(sel)].filter(Boolean);
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='d'&&mode==='tablon'){
    e.preventDefault();
    items.forEach(it=>add(it.type,it.x+28,it.y+28,{...structuredClone(it),id:uid(),x:it.x+28,y:it.y+28}));
  }else if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.startsWith('Arrow')&&items.length&&mode==='tablon'&&!noteDetailId&&!e.defaultPrevented){
    e.preventDefault(); /* Alt + flechas: ajuste fino de fichas (4 px) */
    const [dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!e.repeat)mark();
    items.filter(it=>!(F.lockZones&&it.type==='zona')).forEach(it=>{it.x+=dx*4;it.y+=dy*4});
    renderAll(true);save();
  }
  else if(e.ctrlKey||e.metaKey||e.altKey){return}
  /* '?' lo gestiona canvas-core con showShortcutHelp(): una sola fuente de ayuda */
  else if(k==='n'&&mode==='tablon'&&!e.defaultPrevented){e.preventDefault();add('nota')}
  else if(e.shiftKey&&e.key.startsWith('Arrow')&&items.length&&mode==='tablon'&&!e.defaultPrevented){ /* sin Mayús, las flechas mueven la cámara (canvas-core) */
    e.preventDefault();
    const step=e.shiftKey?20:4;
    const [dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!e.repeat)mark();
    items.filter(it=>!(F.lockZones&&it.type==='zona')).forEach(it=>{it.x+=dx*step;it.y+=dy*step});
    renderAll(true);save();
  }
});

document.addEventListener('dragover',e=>{if(e.target.closest?.('#view'))e.preventDefault()});
document.addEventListener('drop',e=>{
  if(!e.target.closest?.('#view'))return;
  e.preventDefault();
  const file=[...(e.dataTransfer?.files||[])].find(x=>x.type.startsWith('image/'));
  if(file)showImageTypeModal(file);
});

function arrangeMenuHTML(){
  return `<div class="drop-title" style="margin-bottom:6px">Alineación</div>
    <div class="align-grid">
      <button type="button" data-al="left">⇤ Izquierda</button>
      <button type="button" data-al="centerX">⇹ Centro H</button>
      <button type="button" data-al="right">⇥ Derecha</button>
      <button type="button" data-al="top">⇡ Arriba</button>
      <button type="button" data-al="middleY">⇳ Centro V</button>
      <button type="button" data-al="bottom">⇣ Abajo</button>
    </div>
    <div class="drop-title" style="margin:12px 0 6px">Reparto y distribución</div>
    <div class="align-grid">
      <button type="button" data-al="distH">↔ Repartir H</button>
      <button type="button" data-al="distV">↕ Repartir V</button>
      <button type="button" data-al="packGrid">⊞ Cuadrícula</button>
      <button type="button" data-al="spreadGap">⬌ Separar por margen</button>
    </div>
    <div class="drop-title" style="margin:12px 0 6px">Márgenes de separación</div>
    <div class="sp-row"><span>Separación horizontal (px)</span><input type="number" id="dlgGapX" min="0" max="240" step="4" value="${F.gapX??28}"></div>
    <div class="sp-row" style="margin-top:6px"><span>Separación vertical (px)</span><input type="number" id="dlgGapY" min="0" max="240" step="4" value="${F.gapY??24}"></div>
    `;
}
function viewMenuHTML(){
  const gsVal=Math.max(12,F.gridStep||24);
  const used=[...new Set(S.items.filter(i=>i.type!=='zona'&&i.color).map(i=>i.color.toLowerCase()))];
  return `<span class="drop-title">Filtrar por color</span><div class="color-filter"><button type="button" data-fcolor="" class="${F.color?'':'on'}">Todos</button>${used.map(k=>`<button type="button" data-fcolor="${esc(k)}" class="${(F.color||'').toLowerCase()===k?'on':''}" style="background:${esc(k)}" title="${esc(k)}" aria-label="Color ${esc(k)}"></button>`).join('')}</div><button type="button" id="typeStylesBtn">🎨 Colores por tipo de nota</button><div class="sp-row"><span>Tamaño de cuadrícula (px)</span><input type="number" id="dlgGridStep" min="12" max="120" step="4" value="${gsVal}"></div>
    <label class="chk-row" style="margin-top:8px"><input type="checkbox" id="dlgSnap" ${F.snap?'checked':''}> <span>Ajustar a cuadrícula</span></label>
    <label class="chk-row"><input type="checkbox" id="dlgTilt" ${F.tilt?'checked':''}> <span>Inclinación de notas</span></label>
    <label class="chk-row"><input type="checkbox" id="dlgTheory" ${F.theory?'checked':''}> <span>Ocultar teorías</span></label>
    <label class="chk-row"><input type="checkbox" id="dlgDisc" ${F.disc?'checked':''}> <span>Ocultar descartados</span></label>
    <label class="chk-row"><input type="checkbox" id="dlgFocus" ${F.focus?'checked':''}> <span>Modo foco (selección y vecinos)</span></label>
    <div class="drop-title" style="margin:12px 0 6px">Capas por tipo</div>
    ${Object.entries(T).map(([k,v])=>`<div class="layer-item"><span>${v[0]} ${v[1]}</span><input type="checkbox" data-layer-k="${k}" ${!F.hid[k]?'checked':''}></div>`).join('')}
    `;
}
function bindHeaderMenus(){
  document.querySelectorAll('[data-fcolor]').forEach(b=>b.onclick=()=>{
    F.color=b.dataset.fcolor;
    document.querySelectorAll('[data-fcolor]').forEach(x=>x.classList.toggle('on',x===b));
    renderAll();save();
  });
  bindOrganizeMenu();
  $('#typeStylesBtn').onclick=()=>{closePopups();showTypeStyles()};
  $('#dlgGapX').oninput=e=>{F.gapX=Math.max(0,+e.target.value||0);save()};
  $('#dlgGapY').oninput=e=>{F.gapY=Math.max(0,+e.target.value||0);save()};
  document.querySelectorAll('[data-al]').forEach(b=>{
    b.onclick=()=>{alignItems(b.dataset.al)};
  });
  $('#dlgGridStep').oninput=e=>{F.gridStep=Math.max(12,+e.target.value||24);applyCamera();save()};
  $('#dlgSnap').onchange=e=>{F.snap=e.target.checked;save()};
  $('#dlgTilt').onchange=e=>{F.tilt=e.target.checked;renderAll();save()};
  $('#dlgTheory').onchange=e=>{F.theory=e.target.checked;renderAll();save()};
  $('#dlgDisc').onchange=e=>{F.disc=e.target.checked;renderAll();save()};
  $('#dlgFocus').onchange=e=>{F.focus=e.target.checked;renderAll();save()};
  document.querySelectorAll('[data-layer-k]').forEach(ch=>{
    ch.onchange=()=>{F.hid[ch.dataset.layerK]=!ch.checked;renderAll();save()};
  });
  document.querySelectorAll('[data-bic]').forEach(b=>{
    b.onclick=()=>{
      brandIcon=b.dataset.bic;
      $('#brandIcon').textContent=brandIcon;
      document.querySelectorAll('[data-bic]').forEach(x=>x.classList.toggle('active',x===b));
      save();toast('Icono del tablón actualizado');
    };
  });
}

function bar(){
  ensureRefsMap();
  const refCount=Object.keys(S.refs).length;
  $('#bar').innerHTML=`<div class="brand"><details class="brand-menu"><summary title="Cambiar icono del tablón"><span id="brandIcon">${esc(brandIcon)}</span></summary><div class="drop"><span class="drop-title">Icono del tablón</span><div class="icon-grid">${ICONS.map(ic=>`<button type="button" class="icon-pick ${ic===brandIcon?'active':''}" data-bic="${ic}">${ic}</button>`).join('')}</div></div></details><span>Tablón</span></div>
    <div class="grp">
      <button data-v="tablon" class="${mode=='tablon'?'on':''}">Tablón</button>
      <button data-v="tiempo" class="${mode=='tiempo'?'on':''}">Cronología</button>
      <button data-v="lista" class="${mode=='lista'?'on':''}">Lista</button>
    </div>
    <input id="q" placeholder="Buscar por palabra, @arroba, #etiqueta, {{ref}} o campo…" value="${esc(F.q)}">
    <button id="refsBtn" title="Gestionar referencias globales {{clave}}">🔗 Refs (${refCount})</button>
    <!-- Menú «Organizar» retirado de la barra. Sus funciones siguen en canvas-core.js; «Sugerir carpetas» está ahora en el Índice (panel izquierdo) -->
    <details><summary title="Alinear, repartir y separar fichas">📐 Alinear</summary><div class="drop">${arrangeMenuHTML()}</div></details>
    <details><summary title="Ajustes de vista, cuadrícula y capas">⚙️ Vista</summary><div class="drop">${viewMenuHTML()}</div></details>
    <details id="fileMenu">
      <summary>Archivo</summary>
      <div class="drop">
        <span class="drop-title">Proyecto (${esc(activeFileName)})</span>
        <button id="openFileBtn">Abrir archivo…</button>
        <button id="saveFileBtn">Guardar</button>
        <small class="hint">${window.showSaveFilePicker?'Este navegador puede sobrescribir el archivo.':'Este navegador no deja sobrescribir ni borrar archivos: se descarga una copia. Activa «preguntar dónde guardar» y elige el mismo archivo para reemplazarlo.'}</small>
        <button id="saveAsFileBtn">Guardar como…</button>
        <hr>
        <button id="resetDemoBtn" class="btn-danger">Restaurar caso de ejemplo</button>
      </div>
    </details>
    <button id="helpBtn" title="Ayuda y atajos (?)" aria-label="Ayuda y atajos">❓</button>
    <button id="theme" title="Tema claro / oscuro">${document.body.classList.contains('light')?'🌙':'☀️'}</button>`;

  bindHeaderMenus();
  $('#helpBtn').onclick=showHelp;
  syncDirty();
  $('#q').oninput=e=>{
    F.q=e.target.value;
    if(mode=='tablon')document.querySelectorAll('#world .c').forEach(el=>{const it=get(el.dataset.i);el.classList.toggle('dim',it?!match(it):false)});
    else renderAll();
  };
  $('#refsBtn').onclick=()=>openReferencesManager();
  $('#openFileBtn').onclick=()=>{closePopups();openFileFromDisk()};
  $('#saveFileBtn').onclick=()=>{closePopups();saveFileToDisk(false)};
  $('#saveAsFileBtn').onclick=()=>{closePopups();saveFileToDisk(true)};
  $('#resetDemoBtn').onclick=async ()=>{
    closePopups();
    if(await askYes('¿Restaurar el caso de ejemplo y borrar cambios actuales?')){
      db.transaction('k','readwrite').objectStore('k').delete('p');
      db.transaction('k','readwrite').objectStore('k').delete('h');
      location.reload();
    }
  };
  $('#theme').onclick=()=>{
    const prevLight=document.body.classList.contains('light');
    const prevDefBg=prevLight?'#ffffff':'#2b2b32';
    const prevDefBd=prevLight?'#dedbd2':'#383842';
    const nextLight=!prevLight;
    const nextDefBg=nextLight?'#ffffff':'#2b2b32';
    const nextDefBd=nextLight?'#dedbd2':'#383842';

    S.items.forEach(it=>{
      if(it.type!=='zona'){
        if(!it.color || it.color.toLowerCase()===prevDefBg)it.color=nextDefBg;
        if(!it.border || it.border.toLowerCase()===prevDefBd)it.border=nextDefBd;
      }
    });

    document.body.classList.toggle('light');
    $('#theme').textContent=document.body.classList.contains('light')?'🌙':'☀️';
    if(get(sel)||lk())panel();
    renderAll();save();
  };
}

$('#bar').onclick=e=>{
  const v=e.target.closest('[data-v]')?.dataset.v;
  if(v){mode=v;renderAll();save()}
};
$('#file').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    try{
      activeFileHandle=null;
      db.transaction('k','readwrite').objectStore('k').delete('h');
      activeFileName=f.name||activeFileName;
      applyImportedPayload(JSON.parse(r.result), activeFileName);
      toast('Importado');
    }catch{toast('JSON no válido')}
  };
  r.readAsText(f);
  e.target.value='';
};

function rail(){
  $('#rail').innerHTML='<small>Edición</small>'+
    '<button id="uBtn"><i>↶</i><span>Deshacer</span></button>'+
    '<button id="rBtn"><i>↷</i><span>Rehacer</span></button>';
  $('#rail').onclick=e=>{
    const t=e.target.closest('[data-add]')?.dataset.add;
    if(t){const[x,y]=center();add(t,x,y)}
    if(e.target.closest('#uBtn'))hist(undo,redo);
    if(e.target.closest('#rBtn'))hist(redo,undo);
  };
}

function handleAutocompleteKeydown(e){
  if(!acState || $('#acBox').style.display!=='block')return false;
  if(e.key==='ArrowDown'){
    e.preventDefault();
    acState.activeIdx=(acState.activeIdx+1)%acState.items.length;
    $('#acBox').querySelectorAll('button').forEach((b,idx)=>b.classList.toggle('ac-active',idx===acState.activeIdx));
    return true;
  }
  if(e.key==='ArrowUp'){
    e.preventDefault();
    acState.activeIdx=(acState.activeIdx-1+acState.items.length)%acState.items.length;
    $('#acBox').querySelectorAll('button').forEach((b,idx)=>b.classList.toggle('ac-active',idx===acState.activeIdx));
    return true;
  }
  if(e.key==='Enter' || e.key==='Tab'){
    e.preventDefault();
    applyAutocompleteChoice(acState.activeIdx);
    return true;
  }
  if(e.key==='Escape'){
    e.preventDefault();
    closeAutocomplete();
    return true;
  }
  return false;
}

onkeydown=async e=>{
  if(handleAutocompleteKeydown(e))return;

  if(e.key==='Alt'){
    altHeld=true;
    document.body.classList.add('alt-held');
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='s'){e.preventDefault();document.activeElement?.blur();saveFileToDisk(false);return}
  const tag=document.activeElement?.tagName, inTxt=['INPUT','TEXTAREA','SELECT'].includes(tag) || document.activeElement?.isContentEditable;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z'&&!inTxt&&!$('#dlg').open){e.preventDefault();e.shiftKey?hist(redo,undo):hist(undo,redo)}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='y'&&!inTxt&&!$('#dlg').open){e.preventDefault();hist(redo,undo)}
  if(inTxt)return;
  if($('#dlg').open)return;
  if(e.key=='Delete'){ /* Backspace ya no borra: evita pérdidas accidentales */
    const sl=getSelectedItems().length?getSelectedItems():[get(sel)].filter(Boolean),ids=new Set(sl.map(i=>i.id)),
      nl=S.links.filter(l=>ids.has(l.a)||ids.has(l.b)).length;
    if(nl&&!await askYes(`Se borrarán también ${nl} hilo(s) conectado(s). ¿Continuar?`))return;
    del();
  }
  if(e.key.toLowerCase()=='c'&&sel&&get(sel)){from=sel;toast('Conexión iniciada: selecciona otra ficha')}
  if(e.key=='0'&&!e.defaultPrevented)resetCamera();
  if(e.key=='Escape'){
    $('#dock').close();
    closePopups();
    from=null;
    setSingleSelection(null);
    panel();
  }
};

onkeyup=e=>{
  if(e.key==='Alt'){
    altHeld=false;
    document.body.classList.remove('alt-held');
  }
};
window.addEventListener('blur',()=>{
  altHeld=false;
  document.body.classList.remove('alt-held');
});

new ResizeObserver(()=>schedulePurpleTimelineSvg()).observe($('#alt'));
document.fonts?.addEventListener('loadingdone',()=>schedulePurpleTimelineSvg());

const req=indexedDB.open('tablón-investigacion-v1',1);
req.onupgradeneeded=e=>e.target.result.createObjectStore('k');
req.onsuccess=e=>{
  db=e.target.result;
  db.transaction('k').objectStore('k').get('h').onsuccess=ev=>{if(!activeFileHandle)activeFileHandle=ev.target.result||null};
  db.transaction('k').objectStore('k').get('p').onsuccess=ev=>{
    const d=ev.target.result;
    if(d){
      S=d.S;
      ensureRefsMap();
      ensureTimelineGroups();
      S.items.forEach(normalizeItemFields);
      imgs=d.imgs||{};
      if(d.V)V=d.V;
      if(d.F)F=d.F;
      if(d.brandIcon)brandIcon=d.brandIcon;
      if(Array.isArray(d.savedColors)&&d.savedColors.length)savedColors=d.savedColors;
      if(Array.isArray(d.savedHashtags)&&d.savedHashtags.length)savedHashtags=d.savedHashtags;
      if(Array.isArray(d.savedPalettes)&&d.savedPalettes.length)savedPalettes=d.savedPalettes;
      if(Array.isArray(d.savedLinkPresets)&&d.savedLinkPresets.length)savedLinkPresets=d.savedLinkPresets;
      if(Array.isArray(d.savedCardPresets)&&d.savedCardPresets.length)savedCardPresets=d.savedCardPresets;
      if(d.defaultLinkFormat)defaultLinkFormat={...defaultLinkFormat,...d.defaultLinkFormat};
      if(d.defaultCardFormat)defaultCardFormat={...defaultCardFormat,...d.defaultCardFormat};
      if(d.activeFileName)activeFileName=d.activeFileName;
      typeDefaults=d.typeDefaults||{};
      if(d.harmonyMode)harmonyMode=d.harmonyMode;
      if(d.harmonySeedColor)harmonySeedColor=d.harmonySeedColor;
      if(d.activeFileName)activeFileName=d.activeFileName;
    }else{
      const g1Id='tg-carretera', g2Id='tg-mansion';
      S.timelineGroups=[
        {id:g1Id,title:'Carretera Inicial',notes:'Primer tramo del caso',collapsed:false,style:{...DEFAULT_GROUP_STYLE,fontKey:'condensed',fontSize:15,textColor:'#a48bf5',borderColor:'#8b6cef'}},
        {id:g2Id,title:'Mansión Principal',notes:'Escena clave del expediente',collapsed:false,style:{...DEFAULT_GROUP_STYLE,fontKey:'serif',fontSize:15.5,textColor:'#f3c97b',borderColor:'#d99b26'}}
      ];
      const a=add('personaje',60,80,{title:'Clara Mendoza',handle:'clara',fields:[['Nombre','Clara Mendoza',false],['Edad','34',false],['Relación','Testigo clave',false],['Trabajo','Archivera',false]],color:'#383152',border:'#6d4ce6',when:'Hace 20 años · 22:15',discoveryNote:'Acto 1 · Archivo municipal',timelineGroupId:g1Id,storyOrder:1});
      const b=add('pista',380,70,{title:'Llave de latón',handle:'llave',fields:[['Encontrada en','{{lugar_desconocido}}',false],['Fiabilidad','Alta',false],['Relación con el caso','Abre el cofre del sótano',false]],color:'#4a3b2c',border:'#b7791f',when:'Hace 19 años · Medianoche',discoveryNote:'Acto 1 · Registro del coche',timelineGroupId:g1Id,storyOrder:2});
      const c=add('ubicacion',220,310,{title:'{{lugar_desconocido}}',handle:'ubicacion',fields:[['Dirección','Muelle 9',false],['Acceso','Puerta lateral',false],['Ambiente','Niebla y silencio',false],['Personas vinculadas','@clara',false]],color:'#2c3e4c',border:'#3b82f6',when:'Ayer · 01:40',discoveryNote:'Acto 2 · Nota encontrada',timelineGroupId:g2Id,storyOrder:3});
      const dItem=add('testimonio',560,300,{title:'Declaración de Mateo',handle:'mateo',fields:[['Quién','Mateo Ríos',false],['Fiabilidad','Dudas',false],['Fecha / contexto','{{fecha_desconocida}}',false],['Contradicciones','Dijo no haber salido del muelle',true]],text:'Mencionó a @clara cerca de **Muelle 9** y una ==linterna rota==.',status:'Dudoso',theory:true,when:'Hoy · 09:30',discoveryNote:'Acto 2 · Interrogatorio',timelineGroupId:g2Id,storyOrder:4});
      S.links.push(
        {id:uid(),a:a.id,b:b.id,label:'Entregó',color:DEFAULT_LINK_COLOR,width:3,dashPattern:'',dashGap:8,dashScale:1,cap:'round',arrow:true,arrowStyle:DEFAULT_ARROW_STYLE,overlapMode:DEFAULT_OVERLAP_MODE,endpointMode:'none',theory:false,shape:'straight',pts:[],ctrl:null,slack:1.22,sag:90,stretch:0.12,labelFmt:'normal'},
        {id:uid(),a:b.id,b:c.id,label:'Abre',color:DEFAULT_LINK_COLOR,width:3,dashPattern:'',dashGap:8,dashScale:1,cap:'round',arrow:true,arrowStyle:DEFAULT_ARROW_STYLE,overlapMode:DEFAULT_OVERLAP_MODE,endpointMode:'none',theory:false,shape:'straight',pts:[],ctrl:null,slack:1.22,sag:90,stretch:0.12,labelFmt:'normal'},
        {id:uid(),a:dItem.id,b:c.id,label:'Contradice',color:'#b7791f',width:3,dashPattern:'10 6',dashGap:8,dashScale:1,cap:'round',arrow:true,arrowStyle:DEFAULT_ARROW_STYLE,overlapMode:DEFAULT_OVERLAP_MODE,endpointMode:'none',theory:true,shape:'straight',pts:[],ctrl:null,slack:1.22,sag:90,stretch:0.12,labelFmt:'normal'}
      );
      setSingleSelection(null);
      save();
    }
    bar();rail();renderAll();panel();
  };
};

/* Ampliación: carpetas, vista general y sugerencias */
(()=>{
let cur=null; const cams={};
const box=f=>({id:'F:'+f.id,proxy:f.id,folderId:f.parent,type:'folder',x:f.x,y:f.y,w:f.w||300,h:f.h||210,title:f.name,text:'',fields:[],tags:'',ann:[],color:'',status:''});
window.folderProxy=id=>{const f=(S.folders||[]).find(x=>x.id===id);return f&&box(f)};
window.folderBoxes=()=>(S.folders||[]).filter(f=>f.parent===cur).map(box);
window.endPt=id=>{const i=get(id);if(!i||mode!=='tablon'||(i.folderId||null)===cur)return i;
  let f=(S.folders||[]).find(x=>x.id===i.folderId),n=0;
  while(f&&f.parent!==cur&&n++<50)f=S.folders.find(x=>x.id===f.parent);
  return f?box(f):i};
function collage(f){
  const its=S.items.filter(i=>i.folderId===f.id&&i.type!=='zona'),subs=folders().filter(c=>c.parent===f.id);
  const all=[...its.filter(i=>i.img&&imgs[i.img]),...subs,...its.filter(i=>!(i.img&&imgs[i.img]))];
  if(!all.length)return '<div class="fc empty">Carpeta vacía · arrastra notas aquí</div>';
  const N=Math.min(all.length,6),extra=all.length-N,rot=[-2,1.5,-1,2,-1.5,1];
  return `<div class="fc n${N}">`+all.slice(0,N).map((i,k)=>{
    const st=`transform:rotate(${rot[k]}deg)`,more=k===N-1&&extra>0?`<span class="more">+${extra}</span>`:'';
    if(i.name!==undefined)return `<div class="ft sub" style="${st}">📁<b>${esc(i.name)}</b>${more}</div>`;
    if(i.img&&imgs[i.img])return `<div class="ft img" style="background-image:url(${imgs[i.img]});${st}">${more}</div>`;
    const bg=i.color||getThemeCardDefaultColor();
    return `<div class="ft note" style="background:${esc(bg)};${i.color?'color:#222;':''}${st}"><b>${esc(resolveRefTokens(i.title||'')||'Sin título')}</b><small>${esc((i.text||'').replace(/[*~#]/g,'').slice(0,80))}</small>${more}</div>`}).join('')+'</div>';
}
const folders=()=>S.folders||(S.folders=[]);
const fid=i=>i.folderId||null;
const fold=id=>folders().find(f=>f.id===id);
const count=id=>S.items.filter(i=>i.type!=='zona'&&fid(i)===id).length+folders().filter(f=>f.parent===id).reduce((n,f)=>n+count(f.id),0);
const path=id=>{const a=[];for(let f=fold(id);f&&!a.includes(f);f=fold(f.parent))a.unshift(f);return a};

const oVis=vis; vis=i=>(mode!=='tablon'||fid(i)===cur)&&oVis(i);
const oAdd=add; add=(t,x,y,o={})=>oAdd(t,x,y,{folderId:cur,...o});

const nav=document.createElement('div'); nav.id='fnav'; $('#view').appendChild(nav);
['pointerdown','click','dblclick','wheel','contextmenu'].forEach(e=>nav.addEventListener(e,v=>v.stopPropagation()));
const btn=(text,fn,parent=nav)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.appendChild(b);return b};

function go(id){
  const back=path(cur).some(f=>f.id===id)||id===null;
  cams[cur]={...V}; cur=id; setSingleSelection(null); $('#fsug')?.remove();
  if(cams[cur])V={...cams[cur]};
  renderAll(true); panel();
  if(!cams[cur])resetCamera();
  autoRun();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#view').animate([{opacity:0,scale:back?1.06:.92},{opacity:1,scale:1}],{duration:280,easing:'ease-out'});
}
function moveNotes(ids,to){
  ids=ids.filter(id=>get(id)&&fid(get(id))!==to);
  if(!ids.length)return;
  try{const F=ctx(),mv=ids.map(get).filter(i=>i.type!=='zona'),dest=S.items.filter(i=>i.type!=='zona'&&fid(i)===to&&!ids.includes(i.id));
    mv.forEach(a=>{dest.slice(0,6).forEach(b=>learn([F(a,b)],1,1));S.items.filter(i=>i.type!=='zona'&&fid(i)===fid(a)&&!ids.includes(i.id)).slice(0,4).forEach(b=>learn([F(a,b)],0,1))})}catch(e){}
  mark(); ids.forEach(id=>get(id).folderId=to);
  setSingleSelection(null); renderAll(); panel(); save();
  toast(ids.length+' movida(s) · Ctrl+Z deshace');
}
function newFolder(name){
  const r=$('#view').getBoundingClientRect(), n=folders().filter(f=>f.parent===cur).length;
  const f={id:uid(),name,parent:cur,x:(r.width/2-V.x)/V.z-105+n%5*28,y:(r.height/2-V.y)/V.z-70+n%5*28};
  folders().push(f); return f;
}
function draw(){
  if(cur&&!fold(cur))cur=null;
  const w=$('#world'); w.querySelectorAll('.fold').forEach(e=>e.remove());
  folders().filter(f=>f.parent===cur).forEach(f=>{
    const el=document.createElement('div'); el.className='fold'; el.dataset.f=f.id;
    el.style.left=f.x+'px'; el.style.top=f.y+'px';
    el.innerHTML=`<b>📁 ${esc(f.name)} · ${count(f.id)}</b>${collage(f)}<button style="right:30px" title="Renombrar">✎</button><button style="right:6px" title="Quitar carpeta (conserva el contenido)">✕</button>`;
    ['click','dblclick','contextmenu'].forEach(e=>el.addEventListener(e,v=>{v.stopPropagation();v.preventDefault()}));
    const [ren,rm]=el.querySelectorAll('button');
    ren.onclick=async e=>{e.stopPropagation();const n=await askText('Nombre de la carpeta',f.name);if(n?.trim()){mark();f.name=n.trim();draw();save()}};
    rm.onclick=async e=>{e.stopPropagation();const nl=S.links.filter(l=>l.a==='F:'+f.id||l.b==='F:'+f.id).length;
      if(nl&&!await askYes(`Esta carpeta tiene ${nl} hilo(s) conectado(s). Si la quitas, esos hilos se borrarán (las notas se conservan). ¿Continuar?`))return;
      mark();if(f.ai)learn(f.ai,0);
      S.items.forEach(i=>{if(i.folderId===f.id)i.folderId=f.parent});
      folders().forEach(c=>{if(c.parent===f.id)c.parent=f.parent});
      S.links=S.links.filter(l=>l.a!=='F:'+f.id&&l.b!=='F:'+f.id);S.folders=folders().filter(c=>c!==f);renderAll();save();toast('Carpeta quitada · contenido conservado'+(nl?` · ${nl} hilo(s) eliminados`:''))};
    el.onpointerdown=e=>{
      e.stopPropagation(); if(e.button||e.target.tagName==='BUTTON')return;
      const sx=e.clientX,sy=e.clientY,x=f.x,y=f.y,before=JSON.stringify(S);let moved=false;
      const mm=v=>{scheduleWires();if(!moved&&Math.hypot(v.clientX-sx,v.clientY-sy)<5)return;moved=true;
        f.x=x+(v.clientX-sx)/V.z;f.y=y+(v.clientY-sy)/V.z;el.style.left=f.x+'px';el.style.top=f.y+'px'};
      const mu=()=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',mu);
        if(moved){mark(before);save()}else go(f.id)};
      addEventListener('pointermove',mm);addEventListener('pointerup',mu);
    };
    w.appendChild(el);
  });
  wires();
  nav.innerHTML='';
  [{id:null,name:'Tablero'},...path(cur)].forEach(f=>{const b=btn((f.id?'› ':'🏠 ')+f.name,()=>go(f.id));b.dataset.f=f.id||'';b.disabled=f.id===cur});
  if(cur)btn('← Volver',()=>go(fold(cur).parent));
  btn('📁 Nueva carpeta',async ()=>{const n=await askText('Nombre de la carpeta','Carpeta');if(n?.trim()){mark();newFolder(n.trim());draw();save()}});
  btn('Vista general',resetCamera);
  const s=document.createElement('select');
  s.add(new Option('Mover selección a…','x'));s.add(new Option('🏠 Tablero',''));
  folders().forEach(f=>s.add(new Option(path(f.id).map(p=>p.name).join(' / '),f.id)));
  s.onchange=()=>{const ids=getSelectedItems().map(i=>i.id);if(!ids.length)toast('Selecciona notas primero');else moveNotes(ids,s.value||null);s.value='x'};
  nav.appendChild(s);
}
const oWires=wires;wires=function(){oWires();const s=$('#world svg.l');if(!s||mode!=='tablon')return;
  s.insertAdjacentHTML('beforeend',window.folderBoxes().map(b=>{const x=b.x+b.w/2,y=b.y+6;
    return `<circle class="pin-hit" data-p="${b.id}" cx="${x}" cy="${y}" r="14" fill="transparent" style="cursor:crosshair"/><circle class="pin" data-p="${b.id}" cx="${x}" cy="${y}" r="6"><title>Chincheta de la carpeta: arrastra para conectar</title></circle>`}).join(''))};
const oRender=renderAll; renderAll=(a)=>{if(cur&&!fold(cur))cur=null;oRender(a);if(mode==='tablon')draw()};

/* Mover una zona lleva consigo sus carpetas */
$('#view').addEventListener('pointerdown',e=>{
  const c=e.target.closest('.c.zona'); if(!c||e.button)return;
  const z=get(c.dataset.i); if(!z)return;
  const zs=selectedIds.has(z.id)?getSelectedItems().filter(i=>i.type==='zona'):[z];
  const zx=z.x,zy=z.y,inside=folders().filter(f=>f.parent===cur&&zs.some(a=>{const cx=f.x+(f.w||300)/2,cy=f.y+(f.h||210)/2;return cx>a.x&&cx<a.x+(a.w||400)&&cy>a.y&&cy<a.y+(a.h||300)})).map(f=>[f,f.x,f.y]);
  if(!inside.length)return;
  const mm=()=>{inside.forEach(([f,x,y])=>{f.x=x+z.x-zx;f.y=y+z.y-zy;const el=$(`#world .fold[data-f="${f.id}"]`);if(el){el.style.left=f.x+'px';el.style.top=f.y+'px'}});scheduleWires()};
  const up=()=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',up);mm();save()};
  addEventListener('pointermove',mm);addEventListener('pointerup',up);
},true);

/* Arrastrar notas sobre una carpeta o la ruta */
const target=e=>document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('[data-f]')).find(Boolean);
$('#view').addEventListener('pointerdown',e=>{
  const c=e.target.closest('.c'); if(!c||e.button)return;
  const sx=e.clientX,sy=e.clientY,id=c.dataset.i;
  let over=null,armed=null,timer=0;
  const paint=()=>document.querySelectorAll('#view [data-f]').forEach(f=>f.classList.toggle('over',f===armed));
  const mm=v=>{const t=target(v)||null;if(t===over)return;over=t;armed=null;clearTimeout(timer);paint();
    if(t)timer=setTimeout(()=>{armed=t;paint()},300)};
  const mu=v=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',mu,true);clearTimeout(timer);
    const t=armed; armed=null; paint(); if(!t||target(v)!==t||Math.hypot(v.clientX-sx,v.clientY-sy)<6)return;
    const ids=selectedIds.has(id)?[...selectedIds]:[id];
    setTimeout(()=>moveNotes(ids,t.dataset.f||null))};
  addEventListener('pointermove',mm);addEventListener('pointerup',mu,true);
},true);

/* Sugerencias: aprende de la cercanía y las carpetas que ya usas */
const STOP=new Set('para como esta este esto pero porque desde hasta sobre entre tiene nota with from that this'.split(' '));
const words=i=>new Set([i.title,i.text,...(i.fields||[]).map(f=>f[1])].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z]{4,}/g)?.filter(x=>!STOP.has(x))||[]);
const tags=i=>parseTags(i.tags);
const brain=()=>S.nn||(S.nn={log:[],hist:[],auto:false});
/* quiet=1: aprende de un gesto (mover una nota) sin contarlo como decisión aceptar/rechazar */
const learn=(samples,y,quiet)=>{const n=brain();samples.forEach(x=>n.log.push([x,y,quiet?1:2]));n.log=n.log.slice(-1500);if(!quiet){n.hist.push(y);n.hist=n.hist.slice(-30)}};
/* 16 señales por pareja: 0-5 como antes (enlace, etiqueta, palabras, tipo, línea temporal, solape) +
   6 TF-IDF · 7 cercanía en el tablero · 8 mismo color · 9 mismo estado · 10 vecinos comunes · 11 ambas con imagen
   12 parecido de títulos · 13 misma zona · 14 conectadas a 2 saltos · 15 mismo día/capítulo */
function ctx(){
  const all=S.items.filter(i=>i.type!=='zona'),W=new Map(all.map(i=>[i.id,words(i)])),N=all.length||1,df={};
  W.forEach(s=>s.forEach(w=>df[w]=(df[w]||0)+1));
  const idf=w=>Math.log(1+N/df[w]),wt=s=>[...s].reduce((t,w)=>t+idf(w),0),nb=new Map(),lk=new Set();
  const adj=(a,b)=>{if(!nb.has(a))nb.set(a,new Set());nb.get(a).add(b)};
  S.links.forEach(l=>{lk.add(l.a+'|'+l.b);lk.add(l.b+'|'+l.a);adj(l.a,l.b);adj(l.b,l.a)});
  const zs=S.items.filter(i=>i.type==='zona'),cen=i=>[i.x+(i.w||235)/2,i.y+(i.h>0?i.h:150)/2];
  const zone=i=>{const[c,d]=cen(i);return zs.findIndex(z=>c>z.x&&c<z.x+(z.w||400)&&d>z.y&&d<z.y+(z.h||300))};
  const Z=new Map(all.map(i=>[i.id,zone(i)])),tri=s=>{s=(s||'').toLowerCase();const r=new Set();for(let k=0;k<s.length-2;k++)r.add(s.slice(k,k+3));return r};
  const T3=new Map(all.map(i=>[i.id,tri(i.title)])),E=new Set(),day=i=>String(i.when||'').split(/\s+/)[0];
  const jac=(A,B)=>{let n=0;A.forEach(x=>B.has(x)&&n++);return n/(A.size+B.size-n||1)};
  return(a,b)=>{const A=W.get(a.id)||E,B=W.get(b.id)||E,sh=[...A].filter(x=>B.has(x)),n=sh.length,ta=tags(a),tb=tags(b),
    Na=nb.get(a.id)||E,Nb=nb.get(b.id)||E,ca=cen(a),cb=cen(b),za=Z.get(a.id),direct=lk.has(a.id+'|'+b.id);
    return[+direct,+ta.some(t=>tb.includes(t)),Math.min(1,n/3),+(a.type===b.type),+(!!a.timelineGroupId&&a.timelineGroupId===b.timelineGroupId),n/(Math.min(A.size,B.size)||1),
      sh.reduce((t,w)=>t+idf(w),0)/Math.sqrt(wt(A)*wt(B)||1),Math.exp(-Math.hypot(ca[0]-cb[0],ca[1]-cb[1])/350),+(!!a.color&&a.color===b.color),+(!!a.status&&a.status===b.status),
      jac(Na,Nb),+(!!a.img&&!!b.img),jac(T3.get(a.id)||E,T3.get(b.id)||E),+(za>=0&&za===Z.get(b.id)),+(!direct&&[...Na].some(x=>Nb.has(x))),+(!!a.when&&day(a)===day(b))]}
}
/*PURE*/
const D=16;
/* Red 16-16-8-1 (tanh, sigmoide), Adam por lotes, L2 y pesos por muestra */
function fit(data,seed){
  let s=seed;const rnd=()=>(s=s*48271%2147483647)/2147483647-.5,sz=[D,16,8,1],EP=40,BS=48;
  const L=sz.slice(1).map((n,l)=>Array.from({length:n},()=>Array.from({length:sz[l]+1},(_,k)=>k<sz[l]?rnd()*2*Math.sqrt(3/sz[l]):0)));
  const Z=()=>L.map(m=>m.map(r=>r.map(()=>0))),M=Z(),V=Z();
  const fwd=x=>{const A=[x];L.forEach((m,l)=>{const a=A[l];A.push(m.map(r=>{let z=r[a.length];for(let k=0;k<a.length;k++)z+=r[k]*a[k];return l==2?1/(1+Math.exp(-z)):Math.tanh(z)}))});return A};
  let t=0;
  for(let ep=0;ep<EP;ep++){
    const idx=data.map((_,k)=>k).sort(()=>rnd());
    for(let o=0;o<idx.length;o+=BS){
      const G=Z(),batch=idx.slice(o,o+BS),bw=batch.reduce((q,k)=>q+data[k][2],0)||1;t++;
      batch.forEach(k=>{const[x,y,w]=data[k],A=fwd(x);let d=[(A[3][0]-y)*w/bw];
        for(let l=2;l>=0;l--){
          L[l].forEach((r,u)=>{for(let j=0;j<=A[l].length;j++)G[l][u][j]+=d[u]*(j<A[l].length?A[l][j]:1)});
          if(l)d=A[l].map((h,j)=>(1-h*h)*L[l].reduce((q,r,u)=>q+r[j]*d[u],0))}});
      const lr=.02*(1-ep/(EP+8));
      L.forEach((m,l)=>m.forEach((r,u)=>r.forEach((v,j)=>{const g=G[l][u][j]+(j<r.length-1?1e-3*v:0);
        M[l][u][j]=.9*M[l][u][j]+.1*g;V[l][u][j]=.999*V[l][u][j]+.001*g*g;
        r[j]=v-lr*(M[l][u][j]/(1-.9**t))/(Math.sqrt(V[l][u][j]/(1-.999**t))+1e-8)})))}}
  return x=>fwd(x)[3][0];
}
function train(data){
  const pad=x=>Array.from({length:D},(_,k)=>x[k]||0);data=data.map(([x,y,w])=>[pad(x),y,w]);
  let p=0,n=0;data.forEach(d=>d[1]?p+=d[2]:n+=d[2]);const tot=p+n||1;
  if(p&&n)data.forEach(d=>d[2]*=tot/2/(d[1]?p:n));
  const nets=[3,17,31].map(sd=>fit(data,sd));
  return x=>{const v=pad(x);return nets.reduce((s,f)=>s+f(v),0)/nets.length};
}
/* agrupación jerárquica de enlace medio: une grupos mientras la afinidad media supere el umbral */
function cluster(n,P,min,cap=10){
  const S2=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i==j?0:P(i,j))),C=Array.from({length:n},(_,i)=>[i]),on=Array(n).fill(true);
  for(;;){let bi=-1,bj=-1,b=min;
    for(let i=0;i<n;i++)if(on[i])for(let j=i+1;j<n;j++)if(on[j]&&S2[i][j]>=b&&C[i].length+C[j].length<=cap){b=S2[i][j];bi=i;bj=j}
    if(bi<0)break;const a=C[bi].length,c=C[bj].length;
    for(let k=0;k<n;k++)if(on[k]&&k!=bi&&k!=bj)S2[bi][k]=S2[k][bi]=(S2[bi][k]*a+S2[bj][k]*c)/(a+c);
    C[bi].push(...C[bj]);on[bj]=false}
  return C.filter((c,i)=>on[i]&&c.length>1)}
/*ENDPURE*/
const PRIOR=[[[0,0,0,0,0,0],0],[[0,0,0,1,0,0],0],[[1,0,0,0,0,0],1],[[0,1,0,0,0,0],1],[[0,0,1,0,0,.5],1],[[0,0,0,0,1,0],1]];
function suggest(min=.6){
  const all=S.items.filter(i=>i.type!=='zona'),F=ctx(),layout=[];
  all.forEach((a,x)=>all.slice(x+1).forEach(b=>{const same=fid(a)===fid(b),f=F(a,b),pos=same&&(!!fid(a)||Math.hypot(a.x-b.x,a.y-b.y)<450||f[13]);
    layout.push([f,+!!pos,pos?.4:same?.25:.45])}));
  const take=(arr,m)=>{const st=Math.ceil(arr.length/m)||1;return arr.filter((_,k)=>k%st==0)};
  const lg=brain().log,N=lg.length||1;
  const data=[...PRIOR.map(d=>[...d,2]),...lg.map((d,k)=>[d[0],d[1],(d[2]||1.5)*(.6+.4*(k+1)/N)]),...take(layout.filter(d=>d[1]),300),...take(layout.filter(d=>!d[1]),300)];
  const net=train(data),hit=lg.filter(d=>(net(d[0])>.5)===!!d[1]).length;
  suggest.info=lg.length?`Modelo: ${data.length} ejemplos · reproduce ${Math.round(100*hit/lg.length)}% de tus decisiones y gestos.`:'Modelo: aún sin decisiones tuyas; usa lo que ve en tu tablero.';
  const here=all.filter(i=>fid(i)===cur).slice(0,300),memo=new Map();
  const P=(i,j)=>{const k=i*here.length+j;let v=memo.get(k);if(v==null){v=net(F(here[i],here[j]));memo.set(k,v);memo.set(j*here.length+i,v)}return v};
  S.orgNo||=[];
  suggest.sample=g=>{const r=[];g.forEach((a,x)=>g.slice(x+1).forEach(b=>r.push(F(a,b))));return r};
  return cluster(here.length,P,min).map(c=>c.map(i=>here[i])).filter(g=>!S.orgNo.includes(g.map(i=>i.id).sort().join()));
}
function accept(g,name){
  const ids=g.map(i=>i.id).filter(id=>get(id)&&fid(get(id))===cur);if(!ids.length)return;
  const f=newFolder(name);f.ai=suggest.sample(g);ids.forEach(id=>get(id).folderId=f.id);return f;
}
const nameOf=g=>{const freq={};g.forEach(i=>tags(i).forEach(t=>freq[t]=(freq[t]||0)+1));
  return Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0]||resolveRefTokens(g[0].title)||'Carpeta'};
const ready=()=>{const t=brain().hist.slice(-10);return t.length>=10&&t.filter(Boolean).length>=7};
function autoRun(){
  if(!brain().auto||mode!=='tablon')return;
  const list=suggest(.85);if(!list.length)return;
  mark();list.forEach(g=>accept(g,nameOf(g)));setSingleSelection(null);renderAll();save();
  toast('Organizado automáticamente · Ctrl+Z deshace');
}
function showSuggestions(){
  if(mode!=='tablon'){mode='tablon';bar();rail()}
  renderAll(true); $('#fsug')?.remove();
  const box=document.createElement('div');box.id='fsug';
  ['pointerdown','click','dblclick','wheel','contextmenu'].forEach(e=>box.addEventListener(e,v=>v.stopPropagation()));
  const list=suggest();
  box.innerHTML=`<b>${list.length?'Carpetas propuestas':'Aún no veo grupos claros. Conecta, etiqueta o acerca notas relacionadas.'}</b>`;
  list.forEach(g=>{
    const name=nameOf(g),sm=suggest.sample(g);
    const s=document.createElement('section');
    s.innerHTML=`<input value="${esc(name)}"><p>${g.map(i=>esc(resolveRefTokens(i.title)||'Sin título')).join(', ')}</p>`;
    btn('Aceptar',()=>{mark();learn(sm,1);if(!accept(g,s.querySelector('input').value.trim()||name))return;
      s.remove();setSingleSelection(null);renderAll();save();toast('Carpeta creada · Ctrl+Z deshace')},s);
    btn('Rechazar',()=>{learn(sm,0);S.orgNo.push(g.map(i=>i.id).sort().join());s.remove();save()},s);
    box.appendChild(s);
  });
  const p=document.createElement('p'),n=brain();
  p.textContent=`Decisiones recientes: ${n.hist.filter(Boolean).length} aceptadas, ${n.hist.filter(y=>!y).length} rechazadas. ${suggest.info||''}`;box.appendChild(p);
  if(n.auto||ready())btn(n.auto?'Desactivar automático':'Activar automático',()=>{n.auto=!n.auto;box.remove();save();autoRun()},box);
  else p.textContent+=' El modo automático se habilita al aceptar 7 de las últimas 10.';
  btn('Cerrar',()=>box.remove(),box);
  $('#view').appendChild(box);
}
const baseOrganizeHTML=organizeMenuHTML, baseOrganizeBind=bindOrganizeMenu;
organizeMenuHTML=()=>baseOrganizeHTML()+'<span class="drop-title">Carpetas</span><button type="button" id="smartOrg">Sugerir carpetas</button><small class="hint">Propone grupos según conexiones, contenido y cómo ordenas. Nada se mueve sin tu permiso.</small>';
bindOrganizeMenu=()=>{baseOrganizeBind();const b=$('#smartOrg');if(b)b.onclick=showSuggestions};
})();

/* ---- Minimapa (vista normal y detallada) ---- */
(()=>{
  const box=document.body.appendChild(document.createElement('div'));
  box.className='minimap';
  box.innerHTML='<button type="button" title="Ocultar o mostrar el minimapa">🗺️</button><canvas width="440" height="300" aria-label="Minimapa del tablón"></canvas>';
  const cv=box.querySelector('canvas'),g=cv.getContext('2d');
  let queued=false,map=null,drag=false;
  box.querySelector('button').onclick=()=>{box.classList.toggle('mini-off');draw()};
  function draw(){
    queued=false;
    box.hidden=mode!=='tablon';
    if(box.hidden)return;
    const r=$('#view').getBoundingClientRect();
    refreshNoteDetail();
    box.style.left=r.left+12+(noteDetailEl&&r.width>640?noteDetailEl.offsetWidth+10:0)+'px';box.style.bottom=innerHeight-r.bottom+12+'px';
    const els=new Map([...document.querySelectorAll('#world .c')].map(e=>[e.dataset.i,e]));
    const notes=S.items.filter(vis).map(i=>({id:i.id,zone:i.type==='zona',x:i.x,y:i.y,w:els.get(i.id)?.offsetWidth||i.w||235,h:els.get(i.id)?.offsetHeight||i.h||150,color:i.border||getThemeBorderDefaultColor()}));
    const folders=(window.folderBoxes?.()||[]).map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,color:'#d99a2b'}));
    const view={x:-V.x/V.z,y:-V.y/V.z,w:r.width/V.z,h:r.height/V.z};
    const all=[...notes,...folders,view];
    const x0=Math.min(...all.map(o=>o.x)),y0=Math.min(...all.map(o=>o.y));
    const bw=Math.max(...all.map(o=>o.x+o.w))-x0,bh=Math.max(...all.map(o=>o.y+o.h))-y0;
    const k=Math.min(420/bw,280/bh),ox=(440-bw*k)/2-x0*k,oy=(300-bh*k)/2-y0*k;
    map={k,ox,oy,notes};
    g.clearRect(0,0,440,300);
    const at=o=>[o.x*k+ox,o.y*k+oy,Math.max(3,o.w*k),Math.max(3,o.h*k)];
    const byId=new Map(notes.map(n=>[n.id,n]));
    g.strokeStyle='rgba(150,150,170,.6)';g.lineWidth=1.5;
    S.links.forEach(l=>{const a=byId.get(l.a),b=byId.get(l.b);if(!a||!b)return;g.beginPath();g.moveTo((a.x+a.w/2)*k+ox,a.y*k+oy);g.lineTo((b.x+b.w/2)*k+ox,b.y*k+oy);g.stroke()});
    const current=noteDetailId||sel;
    [...notes,...folders].forEach(n=>{
      g.globalAlpha=n.zone?.2:.9;g.fillStyle=n.color;g.fillRect(...at(n));g.globalAlpha=1;
      if(n.id&&n.id===current){g.strokeStyle='#ffd43b';g.lineWidth=5;g.strokeRect(...at(n))}
    });
    g.strokeStyle=getComputedStyle(document.body).getPropertyValue('--ac')||'#8b6cef';g.lineWidth=3;g.strokeRect(...at(view));
  }
  window.miniDraw=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
  function jump(e,first){
    const r=cv.getBoundingClientRect();
    const x=((e.clientX-r.left)*440/r.width-map.ox)/map.k,y=((e.clientY-r.top)*300/r.height-map.oy)/map.k;
    const v=$('#view').getBoundingClientRect();
    stopPan();V.x=v.width/2-x*V.z;V.y=v.height/2-y*V.z;applyCamera();
  }
  cv.onpointerdown=e=>{e.preventDefault();if(!map)return;drag=true;cv.setPointerCapture(e.pointerId);jump(e,true)};
  cv.onpointermove=e=>{if(drag)jump(e)};
  cv.onpointerup=cv.onpointercancel=()=>{drag=false;save()};
  setInterval(()=>window.miniDraw(),300);
})();

/* Panel lateral: conserva scrollTop y <details> abiertos al re-renderizar la misma ficha/hilo */
(()=>{const orig=panel;panel=function(...args){
  const s=$('#side'),key=String(sel||'')+'|'+[...(selectedLinkIds||[])].join(','),
    old=s.dataset.blKey===key?{top:s.scrollTop,open:[...s.querySelectorAll('details')].map(d=>d.open)}:null;
  const res=orig.apply(this,args);
  s.dataset.blKey=key;
  if(old){s.querySelectorAll('details').forEach((d,i)=>{if(old.open[i]!==undefined)d.open=old.open[i]});s.scrollTop=old.top}
  return res};})();

/* ---- Sustitutos de prompt()/confirm() y redibujado diferido ---- */
let renderTimer=0;
function renderSoon(){clearTimeout(renderTimer);renderTimer=setTimeout(()=>renderAll(true),150)}
function askBox(message,value,isConfirm){
  return new Promise(done=>{
    const d=document.body.appendChild(document.createElement('dialog'));
    d.id='askDlg';
    d.innerHTML='<form method="dialog"><p></p>'+(isConfirm?'':'<input type="text" autocomplete="off">')+'<div class="ask-actions"><button value="no" type="submit" formnovalidate>Cancelar</button><button value="ok" type="submit" class="on">Aceptar</button></div></form>';
    d.querySelector('p').textContent=message;
    const input=d.querySelector('input'), ok=d.querySelector('[value=ok]');
    if(input){input.value=value??'';input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ok.click()}})}
    d.addEventListener('close',()=>{const yes=d.returnValue==='ok';d.remove();done(isConfirm?yes:yes?input.value:null)});
    d.showModal();
    if(input)input.select();else ok.focus();
  });
}
function askText(message,value){return askBox(message,value,false)}
function askYes(message){return askBox(message,'',true)}
/* con el cuadro abierto, ningún atajo del tablón actúa (Enter y Esc siguen funcionando) */
window.addEventListener('keydown',e=>{if($('#askDlg')&&!(e.target.matches?.('#askDlg input')&&e.key==='Enter'))e.stopImmediatePropagation()},true);

/* ---- Hilo rojo: sigue la cadena de conexiones entre dos notas ---- */
(()=>{
  const open_=document.createElement('button');
  open_.type='button';open_.textContent='🧵 Hilo rojo';open_.title='¿Cómo se relacionan dos notas? (H)';
  $('#hud').appendChild(open_);
  const box=document.body.appendChild(document.createElement('div'));
  box.className='redbox';box.hidden=true;
  const css=document.head.appendChild(document.createElement('style'));
  let path=[],step=0,timer=0,anim=0,watch=0,svg=null;

  const notes=()=>S.items.filter(i=>i.type!=='zona'&&vis(i));
  const name=i=>resolveRefTokens(i.title)||'Sin título';

  function find(a,b){
    const ok=new Set(notes().map(i=>i.id)),prev=new Map([[a,null]]),queue=[a];
    while(queue.length){
      const x=queue.shift();if(x===b)break;
      S.links.forEach(l=>{
        const y=l.a===x?l.b:l.b===x?l.a:null;
        if(y&&ok.has(y)&&!prev.has(y)){prev.set(y,{x,l});queue.push(y)}
      });
    }
    if(!prev.has(b))return null;
    const out=[];
    for(let x=b;x;x=prev.get(x)?.x)out.unshift({id:x,link:prev.get(x)?.l||null});
    return out;
  }

  const label=n=>{
    const l=path[n].link,text=resolveRefTokens(l.label)||'conectado con';
    return `${l.a===path[n-1].id?'→':'←'} ${text}`;
  };
  const story=()=>path.map((p,n)=>(n?label(n)+' ':'')+(get(p.id)?name(get(p.id)):'?')).join('\n');

  function clearTrail(){
    clearTimeout(timer);cancelAnimationFrame(anim);clearInterval(watch);
    timer=0;path=[];css.textContent='';svg?.remove();svg=null;
  }
  function close(){clearTrail();box.hidden=true}

  function place(){
    const r=$('#view').getBoundingClientRect();
    box.style.left=r.left+r.width/2+'px';box.style.bottom=innerHeight-r.bottom+56+'px';
    box.style.width=Math.min(430,r.width-24)+'px';
  }

  function choose(){
    clearTrail();
    const list=notes();
    if(list.length<2){toast('Necesitas al menos dos notas');return}
    const picked=getSelectedItems().filter(i=>list.includes(i));
    const a=picked[0]?.id||(list.find(i=>i.id===sel)||list[0]).id;
    const b=picked[1]?.id||list.find(i=>i.id!==a).id;
    const options=v=>list.map(i=>`<option value="${esc(i.id)}" ${i.id===v?'selected':''}>${esc(i.icon)} ${esc(name(i))}</option>`).join('');
    box.innerHTML=`<div class="red-head"><b>🧵 ¿Cómo se relacionan?</b><button type="button" data-red="close" aria-label="Cerrar">✕</button></div>
      <label>De <select data-end="a">${options(a)}</select></label>
      <label>Hasta <select data-end="b">${options(b)}</select></label>
      <button type="button" class="on" data-red="go">Seguir el hilo</button>`;
    box.hidden=false;place();
  }

  function run(a,b){
    if(a===b){toast('Elige dos notas distintas');return}
    const found=find(a,b);
    if(!found){
      const A=get(a),B=get(b),common=parseTags(A.tags).filter(t=>parseTags(B.tags).includes(t));
      box.innerHTML=`<div class="red-head"><b>❓ Cabo suelto</b><button type="button" data-red="close" aria-label="Cerrar">✕</button></div>
        <p>Ningún hilo une <b>${esc(name(A))}</b> con <b>${esc(name(B))}</b>.${common.length?' Comparten: '+common.map(t=>'#'+esc(t)).join(' ')+'.':''}</p>
        <div class="red-row"><button type="button" data-red="back">Probar otras</button><button type="button" data-red="join" data-a="${esc(a)}" data-b="${esc(b)}">Unirlas con un hilo</button></div>`;
      return;
    }
    path=found;step=0;
    watch=setInterval(()=>{if(mode!=='tablon'||path.some(p=>!get(p.id)))close();else{place();draw(false)}},300);
    show();
  }

  function draw(fresh){
    const pts=path.slice(0,step+1).map(p=>pinPos(get(p.id))).filter(Boolean);
    if(!svg||!svg.isConnected){
      svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('red-thread');
      $('#world').appendChild(svg);fresh=false;
    }
    const d=pts.map((p,n)=>(n?'L':'M')+p[0]+' '+p[1]).join(' ');
    if(!fresh&&svg.dataset.d===d)return;
    svg.dataset.d=d;
    const last=pts.slice(-2);
    svg.innerHTML=`<path class="done" d="${pts.slice(0,fresh?-1:undefined).map((p,n)=>(n?'L':'M')+p[0]+' '+p[1]).join(' ')}"/>`
      +(fresh&&last.length===2?`<path class="new" pathLength="1" d="M${last[0].join(' ')} L${last[1].join(' ')}"/>`:'');
  }

  function glide(item){
    stopPan();cancelAnimationFrame(anim);
    const v=$('#view').getBoundingClientRect(),el=$(`#world .c[data-i="${item.id}"]`);
    const z0=V.z,z1=Math.min(1.1,Math.max(.75,V.z));
    const cx=item.x+(el?.offsetWidth||235)/2,cy=item.y+(el?.offsetHeight||150)/2;
    const x0=(v.width/2-V.x)/z0,y0=(v.height/2-V.y)/z0,t0=performance.now();
    const tick=t=>{
      const k=Math.max(0,Math.min(1,(t-t0)/700)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
      V.z=z0+(z1-z0)*e;
      V.x=v.width/2-(x0+(cx-x0)*e)*V.z;V.y=v.height*.4-(y0+(cy-y0)*e)*V.z-(1-e)*v.height*.1;
      applyCamera();
      if(k<1)anim=requestAnimationFrame(tick);else save();
    };
    anim=requestAnimationFrame(tick);
  }

  function show(){
    const current=path[step].id,end=step===path.length-1;
    css.textContent=`#world .c:not(.zona){opacity:.16!important}#world svg.l g[data-l]{opacity:.08!important}`
      +path.slice(0,step+1).map(p=>`#world .c[data-i="${p.id}"]{opacity:1!important;outline:3px solid #e5383b;outline-offset:4px}`).join('')
      +`#world .c[data-i="${current}"]{outline-width:6px;scale:1.07}`;
    draw(step>0);
    glide(get(current));
    box.innerHTML=`<div class="red-head"><b>🧵 Paso ${step+1} de ${path.length}</b><button type="button" data-red="close" aria-label="Cerrar">✕</button></div>
      <div class="red-story">${path.slice(0,step+1).map((p,n)=>`<div class="${n===step?'now':''}">${n?`<small>${esc(label(n))}</small> `:''}${esc(name(get(p.id)))}</div>`).join('')}</div>
      ${end?`<p>🔎 <b>Caso enlazado</b> en ${path.length-1} hilo(s).</p>`:''}
      <div class="red-row">
        <button type="button" data-red="prev" ${step?'':'disabled'}>◀</button>
        <button type="button" data-red="play">${timer?'⏸ Pausa':'▶ Reproducir'}</button>
        <button type="button" data-red="next" ${end?'disabled':''}>▶|</button>
        <button type="button" data-red="copy">📋 Copiar</button>
        <button type="button" data-red="back">Otras notas</button>
      </div>`;
    const s=box.querySelector('.red-story');s.scrollTop=s.scrollHeight;
  }

  function move(n){step=Math.max(0,Math.min(path.length-1,n));show()}
  function stop(){clearTimeout(timer);timer=0}
  function play(){
    if(timer){stop();show();return}
    const next=()=>{
      timer=step+1<path.length-1?setTimeout(next,2200):0;
      move(step+1);
    };
    if(step>=path.length-1){step=0}
    timer=setTimeout(next,2200);show();
  }

  open_.onclick=e=>{e.stopPropagation();box.hidden?choose():close()};
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-red]');if(!b)return;
    const act=b.dataset.red;b.blur();
    if(act==='close')close();
    else if(act==='go')run(box.querySelector('[data-end=a]').value,box.querySelector('[data-end=b]').value);
    else if(act==='back')choose();
    else if(act==='join'){const{a,b:to}=b.dataset;join(a,to);run(a,to)}
    else if(act==='prev'){stop();move(step-1)}
    else if(act==='next'){stop();move(step+1)}
    else if(act==='play')play();
    else if(act==='copy'){const p=navigator.clipboard?.writeText(story());p?p.then(()=>toast('Deducción copiada'),()=>toast('No se pudo copiar')):toast('No se pudo copiar')}
  });
  window.addEventListener('keydown',e=>{
    if($('#dlg').open||$('#askDlg')||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&!box.hidden){e.preventDefault();e.stopImmediatePropagation();close();return}
    if(e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    if(e.key.toLowerCase()==='h'&&mode==='tablon'){e.preventDefault();box.hidden?choose():close()}
  },true);
})();

;
/* ================= INVESTIGACIÓN (cuaderno, capturas, polaroids, dictáfono, índice) ================= */
/* Investigación: relaciones, cuaderno, capturas, polaroids, transcripción, dictáfono e imán de hilos */
(()=>{
const el=(html,parent=document.body)=>{const t=document.createElement('template');t.innerHTML=html.trim();return parent.appendChild(t.content.firstChild)};
const list=k=>S[k]||(S[k]=[]);
const name=i=>resolveRefTokens(i.title)||'Sin título';
const current=()=>{const s=getSelectedItems();return s.length?s:[get(sel)].filter(Boolean)};
const typing=e=>e.target.closest?.('input,textarea,select,[contenteditable="true"]')||$('#dlg').open||$('#askDlg');
const nodeOf=id=>$(`#world .c[data-i="${id}"]`);
const style=el('<style></style>',document.head), glowCss=el('<style></style>',document.head);
const commit=()=>{save();paint();drawBook()};

/* ---- ir a notas y resaltarlas ---- */
function show(ids){
  const items=ids.map(get).filter(Boolean);if(!items.length){toast('Esas notas ya no existen');return}
  go(items[0]);
  const near=items.filter(vis),ys=near.map(i=>i.y),xs=near.map(i=>i.x),v=$('#view').getBoundingClientRect();
  if(near.length){
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)+260-x,h=Math.max(...ys)+220-y;
    V.z=Math.max(.2,Math.min(1,(v.width-420)/w,(v.height-120)/h));V.x=(v.width-360-w*V.z)/2-x*V.z;V.y=(v.height-h*V.z)/2-y*V.z;applyCamera();save();
  }
  glowCss.textContent='#world .c:not(.zona){opacity:.2!important}'+items.map(i=>`#world .c[data-i="${i.id}"]{opacity:1!important;outline:4px solid #ffb020;outline-offset:4px}`).join('');
  clearBtn.hidden=false;
}
const clearBtn=el('<button type="button" class="x-clear" hidden>✕ Quitar resaltado</button>');
clearBtn.onclick=()=>{glowCss.textContent='';clearBtn.hidden=true};

/* ---- cuaderno: hipótesis, tareas e incógnitas ---- */
const book=el('<aside class="n-book" hidden aria-label="Cuaderno"></aside>');let tab='hyp';
const questions=()=>S.items.flatMap(i=>[...new Set([i.title,i.text,...(i.fields||[]).map(f=>f[1])].join('\n').match(/¿[^¿?]{2,}\?/g)||[])].map(q=>({q,i})));
const linked=id=>[id,...S.links.flatMap(l=>l.a===id?[l.b]:l.b===id?[l.a]:[])];
function create(kind,notes,q){mark();list(kind).unshift({id:uid(),text:'',notes,q,done:false});commit();panel()}
const SECTIONS={hyp:['💡','Hipótesis'],todos:['☑','Tareas'],ask:['❓','Preguntas']},STATES=['Abierta','Probable','Confirmada','Descartada'];
const picked={hyp:null,ask:null};
const heading=e=>e.title||e.q||(e.text||'').split('\n')[0].slice(0,60)||'Sin título';
const chips=e=>`<div class="n-chips">${e.notes.map(get).filter(Boolean).map(i=>`<span class="n-chip"><button data-x="goto" data-n="${i.id}">${esc(i.icon||'')} ${esc(name(i))}</button><button data-x="unlink" data-n="${i.id}" aria-label="Desvincular">✕</button></span>`).join('')}<select data-x="addnote" aria-label="Vincular nota"><option value="">＋ Vincular nota</option>${S.items.filter(i=>i.type!=='zona'&&!e.notes.includes(i.id)).map(i=>`<option value="${i.id}">${esc(name(i))}</option>`).join('')}</select></div>`;
const owner=(k,e,inner)=>`<div data-k="${k}" data-id="${e.id}">${inner}</div>`;
const KIND={hyp:['hipotesis','hipótesis'],todos:['tarea','tarea'],ask:['pregunta','pregunta']};
let bookQ='',bookOpenOnly=false;
const closed=i=>i.type==='hipotesis'?['Confirmada','Descartada'].includes(i.hs):i.type==='tarea'?!!i.checks?.length&&i.checks.every(c=>c.d):!!i.solved;
function spot(near){const [cx,cy]=center(),n=S.items.filter(i=>TYPED.includes(i.type)).length%5;return near?[near.x+300,near.y+n*30]:[cx+n*30,cy+n*30]}
function makeNote(type,data,links){
  mode='tablon';const [x,y]=spot(get(links[0])),n=add(type,x,y,data);
  links.forEach(id=>{if(get(id)&&id!==n.id)join(id,n.id)});bar();return n;
}
const detected=()=>{const have=new Set(S.items.filter(i=>i.type==='pregunta').map(i=>i.title));return questions().filter(o=>o.i.type!=='pregunta'&&!have.has(o.q))};
function row(i){
  const head=`<div class="d-head"><button class="d-title" data-x="goto" data-n="${i.id}" title="Ver en el tablón">${esc(name(i))}</button><button type="button" class="d-del" data-x="del" title="Eliminar (Ctrl+Z para recuperar)" aria-label="Eliminar">🗑</button>`;
  if(i.type==='hipotesis'){const e=evidence(i);return `<div class="d-row" data-n="${i.id}">${head}<select data-x="hs" aria-label="Estado">${HS.map(h=>`<option ${(i.hs||'Abierta')===h?'selected':''}>${h}</option>`).join('')}</select></div>${gauge(e)}</div>`}
  if(i.type==='tarea'){const l=i.checks||[];return `<div class="d-row" data-n="${i.id}">${head}<span>${PRIO[i.prio??1]} · ${l.filter(c=>c.d).length}/${l.length}</span></div>${l.map((c,n)=>`<label class="d-check"><input type="checkbox" data-x="chk" data-v="${n}" ${c.d?'checked':''}> <span>${esc(c.t)}</span></label>`).join('')}<input data-x="step" placeholder="＋ Paso y Enter"></div>`}
  return `<div class="d-row" data-n="${i.id}">${head}<button data-x="solved">${i.solved?'✔ Resuelta':'Marcar resuelta'}</button></div><textarea data-x="answer" rows="2" placeholder="Respuesta…">${esc(i.answer||'')}</textarea></div>`;
}
function bookList(){
  const type=KIND[tab][0],q=normKey(bookQ);
  const notes=S.items.filter(i=>i.type===type&&(!bookOpenOnly||!closed(i))&&normKey(name(i)+(i.text||'')).includes(q)).sort((a,b)=>closed(a)-closed(b)||(tab==='todos'?(b.prio??1)-(a.prio??1):0));
  const found=tab==='ask'?detected():[];
  return (notes.map(row).join('')||`<p class="n-empty">No hay ${tab==='hyp'?'hipótesis':tab==='todos'?'tareas':'preguntas'} que mostrar. Escribe arriba y pulsa Enter.</p>`)
    +(found.length?`<h3>Detectadas en tus notas</h3>${found.map(o=>`<div class="d-found"><span>${esc(o.q)}<small>${esc(name(o.i))}</small></span><button data-x="adopt" data-q="${esc(o.q)}">＋ Crear nota</button></div>`).join('')}`:'');
}
function drawBook(){
  if(book.hidden)return;
  const a=document.activeElement;
  if(book.contains(a)&&a.matches('textarea,[data-x=step],[data-x=search],[data-x=quick]'))return;
  const old=list('hyp').length+list('todos').length,top=book.querySelector('.n-page')?.scrollTop||0;
  book.innerHTML=`<header class="nb-head"><b>📓 Cuaderno</b><small>resumen del tablón</small><button type="button" data-x="close" title="Cerrar (Esc)" aria-label="Cerrar cuaderno">✕</button></header>
    <nav class="d-tabs">${Object.entries(SECTIONS).map(([k,[ic,t]])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${ic} ${t} <em>${S.items.filter(i=>i.type===KIND[k][0]&&!closed(i)).length}</em></button>`).join('')}</nav>
    <div class="d-tools"><input data-x="quick" placeholder="＋ Nueva ${KIND[tab][1]} y Enter${current().length?` (unida a ${current().length} nota/s)`:''}">
      <input data-x="search" type="search" placeholder="Buscar" value="${esc(bookQ)}"><label><input type="checkbox" data-x="open" ${bookOpenOnly?'checked':''}> Solo abiertas</label></div>
    ${old?`<div class="d-old">Tienes ${old} apunte(s) del cuaderno anterior.<button data-x="migrate">Pasarlos al tablón</button></div>`:''}
    <article class="n-page">${bookList()}</article>`;
  book.querySelector('.n-page').scrollTop=top;
}
function migrate(){
  const hyps=list('hyp'),todos=list('todos');S.hyp=[];S.todos=[];
  hyps.forEach(h=>makeNote('hipotesis',{title:heading(h),text:h.text,hs:h.status||'Abierta'},h.notes));
  todos.forEach(t=>makeNote('tarea',{title:(t.text||'Tarea').slice(0,50),checks:[{t:t.text||'Tarea',d:!!t.done}]},t.notes));
  toast('Apuntes convertidos en notas');
}
function placeBook(){
  let p={};try{p=JSON.parse(localStorage.getItem('tablon-cuaderno'))||{}}catch{}
  const w=Math.min(p.w||420,innerWidth-16),h=Math.min(p.h||540,innerHeight-80);
  Object.assign(book.style,{width:w+'px',height:h+'px',left:Math.max(8,Math.min(innerWidth-w-8,p.x??innerWidth-w-400))+'px',top:Math.max(8,Math.min(innerHeight-h-8,p.y??90))+'px'});
}
const storeBook=()=>{if(book.hidden||!book.offsetWidth)return;try{localStorage.setItem('tablon-cuaderno',JSON.stringify({x:book.offsetLeft,y:book.offsetTop,w:book.offsetWidth,h:book.offsetHeight}))}catch{}};
new ResizeObserver(storeBook).observe(book);
book.addEventListener('pointerdown',e=>{
  e.stopPropagation();
  if(e.button||!e.target.closest('.nb-head')||e.target.closest('button'))return;
  e.preventDefault();
  const dx=e.clientX-book.offsetLeft,dy=e.clientY-book.offsetTop;
  const move=v=>{book.style.left=Math.max(0,Math.min(innerWidth-80,v.clientX-dx))+'px';book.style.top=Math.max(0,Math.min(innerHeight-40,v.clientY-dy))+'px'};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);storeBook()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);
});
function openBook(t){if(t)tab=t;closePopups();book.hidden=false;placeBook();book.innerHTML='';drawBook()}
function act(e){
  const t=e.target.closest('[data-x],[data-tab]');if(!t)return;
  if(t.dataset.tab){if(e.type!=='click')return;tab=t.dataset.tab;bookQ='';t.blur();drawBook();return}
  const x=t.dataset.x,i=get(t.closest('.d-row')?.dataset.n),redraw=()=>{save();t.blur();paintTyped();drawBook()};
  if(e.type==='keydown'){
    if(e.key!=='Enter'||!t.value.trim())return;
    if(x==='quick'){const value=t.value.trim();t.blur();makeNote(KIND[tab][0],{title:value},current().map(n=>n.id));drawBook();book.querySelector('[data-x=quick]')?.focus()}
    else if(x==='step'){mark();i.checks=[...(i.checks||[]),{t:t.value.trim(),d:false}];redraw()}
    return;
  }
  if(e.type==='input'){
    if(x==='answer'){i.answer=t.value;save()}
    else if(x==='search'){bookQ=t.value;book.querySelector('.n-page').innerHTML=bookList()}
    return;
  }
  if(e.type==='change'){
    if(x==='hs'){mark();i.hs=t.value;redraw()}
    else if(x==='chk'){mark();i.checks[+t.dataset.v].d=t.checked;redraw()}
    else if(x==='open'){bookOpenOnly=t.checked;t.blur();drawBook()}
    else if(x==='answer')paintTyped();
    return;
  }
  if(t.matches('input,textarea,select'))return;
  t.blur();
  if(x==='close')book.hidden=true;
  else if(x==='goto'){show([t.dataset.n]);setSingleSelection(t.dataset.n);panel()}
  else if(x==='del'){if(!confirm(`¿Eliminar «${name(i)}» del tablón?`))return;mark();S.items=S.items.filter(n=>n.id!==i.id);S.links=S.links.filter(l=>l.a!==i.id&&l.b!==i.id);selectedIds.delete(i.id);save();renderAll();paintTyped();panel();drawBook();toast('Eliminado. Ctrl+Z para recuperarlo')}
  else if(x==='solved'){mark();i.solved=!i.solved;redraw()}
  else if(x==='adopt'){const o=questions().find(o=>o.q===t.dataset.q);if(o){makeNote('pregunta',{title:o.q,answer:S.answers?.[o.q]||'',solved:!!S.solved?.[o.q]},[o.i.id]);drawBook()}}
  else if(x==='migrate'){migrate();drawBook()}
}
book.addEventListener('keydown',act);
['click','input','change'].forEach(t=>book.addEventListener(t,act));
window.addEventListener('keydown',e=>{ /* con el cuaderno abierto, los atajos del tablón no actúan */
  if(book.hidden||!book.contains(document.activeElement)||$('#dlg').open||$('#askDlg'))return;
  if(e.key==='Enter'&&e.target.dataset?.x)return;
  if(e.key==='Escape'){e.preventDefault();book.hidden=true}
  e.stopImmediatePropagation();
},true);
function globalMenus(){
  const bar_=$('#bar');if(!bar_||bar_.querySelector('[data-nb]'))return;
  const before=$('#refsBtn');
  Object.entries(SECTIONS).forEach(([k,[i,t]])=>{const b=el(`<button type="button" data-nb="${k}" title="${t}">${i} ${t}</button>`,bar_);if(before)before.before(b);b.onclick=()=>openBook(k)});
}
new MutationObserver(globalMenus).observe($('#bar'),{childList:true,subtree:true});globalMenus();

/* ---- ficha de la nota: tabla de relaciones, hipótesis, tareas y cinta ---- */
const isTable=v=>{const l=String(v||'').split('\n').filter(r=>r.trim());return String(v||'').includes('\n')&&l.length>0&&l.every(r=>r.includes('|'))};
const rowsOf=v=>String(v).split('\n').map(r=>r.split('|').map(c=>c.trim()));
const joinRows=rows=>rows.map(r=>r.join(' | ')).join('\n');
const toTable=v=>{const rows=String(v||'').split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^(.*?)\s*\((.*)\)$/);return m?[m[1],m[2]]:[s,'']});return joinRows([['Persona','Relación'],...(rows.length?rows:[['','']])])};
/* las tarjetas, la cronología y el detalle pintan la tabla como «Mia | Padre» */
const baseMd=md;
md=function(v){
  if(!isTable(v))return baseMd(v);
  const [head,...rows]=rowsOf(v);
  return `<table class="t-view"><tr>${head.map(c=>`<th>${baseMd(c)}</th>`).join('')}</tr>${rows.filter(r=>r.some(Boolean)).map(r=>`<tr>${r.map(c=>`<td>${baseMd(c)}</td>`).join('')}</tr>`).join('')}</table>`;
};
function section(){
  const i=get(sel),host=$('#side [data-pane="write"]');
  if(!host||!i||i.type==='zona')return;
  if(i.audio&&imgs[i.audio]&&!host.querySelector('.x-sec'))el(`<div class="x-sec"><b>📼 Cinta</b><audio controls src="${imgs[i.audio]}"></audio></div>`,host);
  host.querySelectorAll('input[data-f]').forEach(input=>{
    const card=input.closest('.fld-card'),n=+input.dataset.f;
    if(!card||card.dataset.t||!i.fields[n])return;
    card.dataset.t='1';
    const write=v=>{i.fields[n][1]=v;syncCardNode(i);save()};
    const redo=v=>{mark();write(v);panel()};
    if(!isTable(i.fields[n][1])){
      el('<button type="button" class="t-make">▦ Convertir en tabla</button>',card).onclick=e=>{e.stopPropagation();redo(toTable(i.fields[n][1]))};
      return;
    }
    input.hidden=true;
    const rows=rowsOf(i.fields[n][1]);
    const box=el(`<div class="t-edit"><table>${rows.map((r,y)=>`<tr>${r.map((c,k)=>`<td><input data-y="${y}" data-c="${k}" value="${esc(c)}" list="x-who" placeholder="${y?'…':'Columna'}" class="${y?'':'head'}"></td>`).join('')}<td>${y?`<button data-t="delrow" data-y="${y}" aria-label="Quitar fila">✕</button>`:''}</td></tr>`).join('')}</table>
      <span><button data-t="row">＋ Fila</button><button data-t="col">＋ Columna</button>${rows[0].length>2?'<button data-t="delcol">− Columna</button>':''}<button data-t="text">Volver a texto</button></span>
      <datalist id="x-who">${S.items.filter(o=>o.type==='personaje'||o.type==='sospechoso').map(o=>`<option value="@${esc(o.handle||makeHandleFromTitle(o.title))}">`).join('')}</datalist></div>`,card);
    box.addEventListener('focusin',e=>{if(e.target.matches('input'))mark()});
    box.addEventListener('input',e=>{e.stopPropagation();const d=e.target.dataset;rows[+d.y][+d.c]=e.target.value.replace(/\|/g,'/');write(joinRows(rows))});
    ['change','keydown'].forEach(t=>box.addEventListener(t,e=>e.stopPropagation()));
    box.addEventListener('click',e=>{
      e.stopPropagation();const a=e.target.dataset.t;if(!a)return;
      if(a==='row')redo(joinRows([...rows,rows[0].map(()=>'')]));
      else if(a==='delrow'){const next=rows.filter((r,y)=>y!==+e.target.dataset.y);redo(joinRows(next.length>1?next:[...next,next[0].map(()=>'')]))}
      else if(a==='col')redo(joinRows(rows.map(r=>[...r,''])));
      else if(a==='delcol')redo(joinRows(rows.map(r=>r.slice(0,-1))));
      else redo(rows.slice(1).filter(r=>r.some(Boolean)).map(r=>r[0]+(r.slice(1).some(Boolean)?` (${r.slice(1).filter(Boolean).join(', ')})`:'')).join(', '));
    });
  });
}
new MutationObserver(section).observe($('#side'),{childList:true,subtree:true});
renderAll(true);

/* ---- distintivos, cintas y polaroids sobre las tarjetas ---- */
/* repasar las tarjetas solo cuando cambian ellas, no cada vez que se mueven los hilos */
function onCards(fn){
  let queued=false;
  new MutationObserver(list_=>{
    if(queued||list_.every(m=>m.target.closest?.('svg')))return;
    queued=true;requestAnimationFrame(()=>{queued=false;fn()});
  }).observe($('#world'),{childList:true,subtree:true});
}
const developing=new Map();
function paint(){
  document.querySelectorAll('#world .c[data-i]').forEach(c=>{
    const i=get(c.dataset.i);if(!i)return;
    const h=list('hyp').filter(e=>e.notes.includes(i.id)),t=list('todos').filter(e=>e.notes.includes(i.id)&&!e.done);
    const sig=h.length+'/'+t.length+'/'+(i.audio||'')+(imgs[i.audio]?'+':''); /* el audio puede cargar después */
    c.classList.toggle('polaroid',!!i.polaroid);
    if(c.dataset.x===sig&&c.querySelector('.x-mark'))return;
    c.dataset.x=sig;c.querySelectorAll('.x-mark,.x-tape').forEach(n=>n.remove());
    const mark_=el(`<div class="x-mark">${h.length?`<button data-open="hyp" title="${esc(h.map(e=>e.text).join('\n'))}">💡${h.length}</button>`:''}${t.length?`<button data-open="todos" title="${esc(t.map(e=>e.text).join('\n'))}">☐${t.length}</button>`:''}</div>`,c);
    if(i.audio&&imgs[i.audio])el(`<div class="x-tape"><span>◉━━◉</span><button data-play="${i.audio}">${tapeLabel(i.audio)}</button></div>`,c);
  });
}
onCards(paint);
let player=null,playing='';
function tapeLabel(k){return playing===k&&player&&!player.paused?'⏹ Parar':'▶ Escuchar cinta'}
const tapes=()=>document.querySelectorAll('.x-tape button').forEach(b=>b.textContent=tapeLabel(b.dataset.play));
setInterval(paint,1000);
['pointerdown','mousedown','dblclick','click'].forEach(type=>window.addEventListener(type,e=>{
  const b=e.target.closest?.('.x-mark button,.x-tape button');if(!b)return;
  e.stopImmediatePropagation();if(type!=='click')return;
  if(b.dataset.open)return openBook(b.dataset.open);
  const k=b.dataset.play,same=playing===k&&player&&!player.paused;
  player?.pause();if(same)return;
  playing=k;player=new Audio(imgs[k]);player.onplay=player.onpause=player.onended=tapes;player.play();
},true));

/* n = ruido: [inicio, duración, frecuencia, volumen] · t = tono: [inicio, duración, de, a, forma, volumen] */
const SOUNDS=[
  ['reflex','Réflex clásica',{n:[[0,.04,2500,1],[.09,.06,900,.8]]}],
  ['instant','Instantánea con motor',{n:[[0,.04,3000,.9]],t:[[.1,.6,110,150,'sawtooth',.12]]}],
  ['compact','Compacta digital',{t:[[0,.07,1800,1800,'square',.12],[.1,.07,2400,2400,'square',.12]],n:[[.2,.04,4000,.5]]}],
  ['soft','Telemétrica suave',{n:[[0,.025,1400,.45],[.05,.025,1000,.3]]}],
  ['flash','Flash cargando',{t:[[0,.55,500,4200,'sine',.14]],n:[[.56,.08,3500,.9]]}],
  ['wind','Carrete girando',{n:[0,1,2,3,4,5,6,7].map(k=>[k*.055,.025,1800,.6])}],
  ['click','Clic seco',{n:[[0,.018,3200,1]]}],
  ['bell','Campanilla',{t:[[0,.9,1320,1320,'sine',.25],[0,.7,1980,1980,'sine',.12]]}],
  ['type','Máquina de escribir',{n:[[0,.02,2800,1],[.12,.02,2400,.9],[.22,.02,3000,.9]],t:[[.34,.4,2100,2100,'sine',.15]]}],
  ['bubble','Burbuja',{t:[[0,.16,300,1100,'sine',.35]]}],
  ['mute','Sin sonido',{}]
];
let sound='soft';try{sound=localStorage.getItem('tablon-sonido')||sound}catch{}
function shutter(id=sound){
  const def=(SOUNDS.find(x=>x[0]===id)||SOUNDS[0])[2];
  if(!def.n&&!def.t)return;
  const a=new (window.AudioContext||window.webkitAudioContext)(),now=a.currentTime+.02;
  const gain=v=>{const g=a.createGain();g.gain.value=v;g.connect(a.destination);return g};
  (def.n||[]).forEach(([at,len,freq,vol])=>{
    const buf=a.createBuffer(1,a.sampleRate*len,a.sampleRate),d=buf.getChannelData(0);
    for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/d.length,3);
    const src=a.createBufferSource(),f=a.createBiquadFilter();src.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;
    src.connect(f);f.connect(gain(vol));src.start(now+at);
  });
  (def.t||[]).forEach(([at,len,from_,to,type,vol])=>{
    const o=a.createOscillator(),g=gain(vol);o.type=type;o.frequency.setValueAtTime(from_,now+at);o.frequency.linearRampToValueAtTime(to,now+at+len);
    g.gain.setValueAtTime(vol,now+at);g.gain.exponentialRampToValueAtTime(.001,now+at+len);o.connect(g);o.start(now+at);o.stop(now+at+len);
  });
  setTimeout(()=>a.close(),1500);
}
let soundMenu_=null;
function soundMenu(){
  if(soundMenu_){soundMenu_.remove();soundMenu_=null;return}
  const m=soundMenu_=el('<div class="snd-menu" role="menu" aria-label="Sonido de la polaroid"></div>');
  const draw=()=>{m.innerHTML=`<header><b>Sonido de la polaroid</b><button type="button" data-close aria-label="Cerrar">✕</button></header>${SOUNDS.map(([id,t])=>`<button type="button" role="menuitemradio" aria-checked="${id===sound}" data-snd="${id}">${id===sound?'●':'○'} ${t}</button>`).join('')}<small>Al elegir uno lo oyes.</small>`};
  draw();
  m.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;
    if('close' in b.dataset){soundMenu();return}
    sound=b.dataset.snd;try{localStorage.setItem('tablon-sonido',sound)}catch{}shutter();draw()};
}

const devRules=new Map();
function develop(i){
  i.polaroid=true;developing.set(i.id,performance.now());shutter();
  const flash=el('<div class="x-flash"></div>');setTimeout(()=>flash.remove(),1100);
  const DUR=14000,pick=`#world .c[data-i="${i.id}"]`;
  const step=()=>{
    const k=Math.min(1,(performance.now()-developing.get(i.id))/DUR),e=k*k*(3-2*k); /* smoothstep: arranca lento y remata suave */
    if(k<1)devRules.set(i.id,`${pick} img{filter:brightness(${.03+.97*e}) sepia(${1-e}) saturate(${.25+.75*e}) contrast(${.5+.5*e}) blur(${((1-e)*12).toFixed(2)}px)!important;transition:none!important}${pick}{box-shadow:0 0 ${(50*(1-e)).toFixed(1)}px rgba(255,226,150,${(.6*(1-e)).toFixed(2)}),0 8px 22px #0006!important}`);
    else devRules.delete(i.id);
    style.textContent=[...devRules.values()].join('');
    if(k<1)requestAnimationFrame(step);else{developing.delete(i.id);save()}
  };
  requestAnimationFrame(step);
}
const addNote=add;
add=(type,x,y,o={})=>{const i=addNote(type,x,y,o);if(i&&o.img&&!o.id)develop(i);return i};

/* ---- recorte de la pantalla del juego con lupa ---- */
let video=null;
async function capture(){
  try{
    if(!video?.srcObject?.active){
      video=document.createElement('video');video.muted=true;
      video.srcObject=await navigator.mediaDevices.getDisplayMedia({video:true});await video.play();
      await new Promise(r=>setTimeout(r,400));
    }
  }catch{toast('No se pudo capturar. También puedes usar Win+Shift+S y Ctrl+V');return}
  const full=el('<canvas></canvas>',document.createElement('div'));full.width=video.videoWidth;full.height=video.videoHeight;full.getContext('2d').drawImage(video,0,0);
  const d=el('<dialog class="x-crop"><p>Arrastra para recortar · Esc cancela</p><canvas></canvas><canvas class="x-lens" width="180" height="180"></canvas></dialog>');
  const [view,lens]=d.querySelectorAll('canvas'),g=view.getContext('2d'),lg=lens.getContext('2d');
  view.width=full.width;view.height=full.height;g.drawImage(full,0,0);d.showModal();d.onclose=()=>d.remove();
  const at=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.left)*full.width/r.width,(e.clientY-r.top)*full.height/r.height]};
  let start=null;
  view.onpointerdown=e=>{start=at(e);view.setPointerCapture(e.pointerId)};
  view.onpointermove=e=>{
    const [x,y]=at(e);lg.imageSmoothingEnabled=false;lg.clearRect(0,0,180,180);lg.drawImage(full,x-30,y-30,60,60,0,0,180,180);
    lg.strokeStyle='#e5383b';lg.strokeRect(89,0,1,180);lg.strokeRect(0,89,180,1);
    lens.style.left=(e.clientX+200>innerWidth?e.clientX-200:e.clientX+20)+'px';lens.style.top=Math.max(8,e.clientY-200)+'px';
    if(start){g.drawImage(full,0,0);g.strokeStyle='#ffb020';g.lineWidth=Math.max(2,full.width/600);g.strokeRect(start[0],start[1],x-start[0],y-start[1])}
  };
  view.onpointerup=e=>{
    if(!start)return;const [x,y]=at(e),w=Math.abs(x-start[0]),h=Math.abs(y-start[1]),out=document.createElement('canvas');
    if(w<8||h<8){start=null;g.drawImage(full,0,0);return}
    out.width=w;out.height=h;out.getContext('2d').drawImage(full,Math.min(x,start[0]),Math.min(y,start[1]),w,h,0,0,w,h);
    d.close();out.toBlob(b=>showImageTypeModal(new File([b],'captura.png',{type:'image/png'})));
  };
}

/* ---- transcripción rápida ---- */
function transcribe(){
  const d=el('<dialog class="x-scan"><b>⌨️ Transcripción rápida</b><textarea rows="7" placeholder="Escribe o pega lo que ves en el juego…"></textarea><div></div><span><button data-a="no">Cancelar</button><button data-a="ok" class="on">Crear nota</button></span></dialog>');
  const ta=d.querySelector('textarea'),chips=d.querySelector('div'),off=new Set();
  const rules=[['🕒',/\b\d{1,2}(?::|h)\d{2}\b/g],['📞',/\+?\b\d[\d -]{5,}\d\b/g],['📍',/\b(?:Calle|C\/|Avenida|Avda\.|Plaza|Paseo|Muelle|Camino|Carretera)\s+[^,.;\n]+/gi],['📅',/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b|\b\d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de \d{4})?/gi],['✉️',/[\w.+-]+@[\w-]+\.[\w.-]+/g],['🚗',/\b\d{4}\s?[BCDFGHJKLMNPRSTVWXYZ]{3}\b/g],['👤',/(?<![\/\p{L}])\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)*/gu]];
  const skip=/^(El|La|Los|Las|Un|Una|En|De|Del|Al|Y|A|No|Si|Que|Con|Por|Para|Ayer|Hoy|Mañana|Calle|Avenida|Plaza|Paseo|Muelle|Camino|Carretera|Llamar|Dijo|Su|Se|Me|Lo|Tel|Tlf|Teléfono|Móvil)$/;
  const found=()=>rules.flatMap(([icon,re])=>(ta.value.match(re)||[]).map(v=>v.trim()).filter(v=>icon!=='👤'||!skip.test(v.split(' ')[0])||v.split(' ').length>1).map(v=>icon==='👤'?v.split(' ').filter((w,n)=>n||!skip.test(w)).join(' '):v).map(v=>icon+' '+v)).filter((v,n,a)=>a.indexOf(v)===n&&!(v.startsWith("👤")&&a.some(o=>o.startsWith("📍")&&o.includes(v.slice(v.indexOf(" ")+1)))));
  const draw=()=>{chips.innerHTML=found().map(v=>`<button data-c="${esc(v)}" class="${off.has(v)?'':'on'}">${esc(v)}</button>`).join('')+'<p class="x-hint">Cada tipo de dato se guardará en su propio campo de la nota. Toca un dato para excluirlo.</p>'};
  ta.oninput=draw;d.onclose=()=>d.remove();
  d.onclick=e=>{const {c,a}=e.target.dataset;
    if(c){off.has(c)?off.delete(c):off.add(c);draw()}
    else if(a){if(a==='ok'&&ta.value.trim()){
      /* en lugar de hashtags: un campo por tipo de dato detectado (Horas, Teléfonos, Lugares, Personas…) */
      const FIELD={'🕒':'Horas','📞':'Teléfonos','📍':'Lugares','👤':'Personas','📅':'Fechas','✉️':'Correos','🚗':'Matrículas'},groups={};
      found().filter(v=>!off.has(v)).forEach(v=>{const ic=v.slice(0,v.indexOf(' ')),val=v.slice(v.indexOf(' ')+1);
        if(ic==='📞'&&/^\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}$/.test(val))return;
        (groups[ic]=groups[ic]||[]).push(ic==='👤'?(/\s/.test(val)?`@[${val}]`:`@${val}`):val)});
      const fields=Object.entries(groups).map(([ic,vals])=>[FIELD[ic]||'Datos',vals.join(', '),false]);
      const speech=/\b(dijo|dice|declar[oó]|afirm[oó]|asegur[oó]|cont[oó]|seg[uú]n)\b/i.test(ta.value),who=(groups['👤']||[])[0];
      if(speech&&who)fields.unshift(['Quién',who,false]);
      fields.push(['Fuente','Transcripción rápida · '+new Date().toLocaleString('es-ES'),false]);
      const tags='';
      const [x,y]=center();add(speech&&who?'testimonio':'nota',x,y,{title:ta.value.trim().split('\n')[0].slice(0,40),text:ta.value.trim(),tags,fields})}
      d.close()}};
  d.showModal();ta.focus();
}

/* ---- dictáfono ---- */
let recorder=null;
async function record(){
  if(recorder){recorder.stop();return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[];
    recorder=new MediaRecorder(stream);
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());recorder=null;stopBtn.hidden=true;
      const r=new FileReader();
      r.onload=()=>{const key=uid();imgs[key]=r.result;const [x,y]=center();add('nota',x,y,{title:'Cinta '+new Date().toLocaleTimeString().slice(0,5),audio:key});paint();toast('Cinta fijada al corcho')};
      r.readAsDataURL(new Blob(chunks,{type:chunks[0]?.type||'audio/webm'}));
    };
    recorder.start();stopBtn.hidden=false;
  }catch{recorder=null;toast('No hay acceso al micrófono')}
}
const stopBtn=el('<button type="button" class="x-rec" hidden>⏺ Grabando… pulsa para parar</button>');stopBtn.onclick=record;

/* ---- Índice de notas: inspector del tablón (panel izquierdo) ---- */
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const STOPN=new Set(['calle','avenida','plaza','paseo','muelle','camino','carretera','senor','senora','casa','sala','del','los','las','con','por','una','que','sus','dos']); /* palabras que no cuentan como nombre suelto */
const blob=n=>norm([n.title,n.text,n.when,...(n.fields||[]).map(f=>f[1])].join(' \n '));
const wordRe=w=>new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}])`,'u');
/* ¿la nota n menciona a la nota t? nombre completo, @handle o (en personas) un nombre/apellido suelto */
function mentionsNote(n,t){
  const nm=norm(name(t)).trim();if(nm.length<3||n.id===t.id||t.type==='zona')return false;
  const b=blob(n),hd=norm(t.handle||'');
  if(wordRe(nm).test(b)||(hd&&wordRe('@'+hd).test(b)))return true;
  return ['sospechoso','testimonio','personaje'].includes(t.type)&&nm.split(/\s+/).some(w=>w.length>=3&&!STOPN.has(w)&&wordRe(w).test(b));
}
let idxView='type';let railTab='idx',idxQ='',idxOrph=false,idxSig='';const idxOpen=new Set(),idxClosed=new Set();
const idx=document.createElement('div');idx.className='x-idx';
idx.innerHTML='<input class="x-idxq" type="search" placeholder="Buscar en el índice…" aria-label="Buscar en el índice"><div class="x-idxbody"></div>';
const zoneOf=i=>S.items.filter(z=>z.type==='zona'&&i.x+(i.w||235)/2>z.x&&i.x+(i.w||235)/2<z.x+(z.w||400)&&i.y+60>z.y&&i.y+60<z.y+(z.h||300));
function rel(i,notes){
  const btn=(o,extra='')=>`<button class="x-rl" data-ix="go" data-id="${o.id}">${esc(o.icon||'')} ${esc(name(o))}${extra}</button>`;
  const sec=(t,h)=>h?`<div class="x-rs"><b>${t}</b><div>${h}</div></div>`:'';
  const direct=S.links.filter(l=>l.a===i.id||l.b===i.id).map(l=>{const o=get(l.a===i.id?l.b:l.a);return o?btn(o,`${l.label?` <small>${esc(l.label)}</small>`:''}${l.prov?' 🧶':''}`):''}).join('');
  const says=notes.filter(o=>mentionsNote(i,o)),saidBy=notes.filter(o=>mentionsNote(o,i)),tg=parseTags(i.tags);
  const kin=notes.filter(o=>o.id!==i.id&&parseTags(o.tags).some(t=>tg.includes(t))).slice(0,8);
  const hy=list('hyp').filter(e=>e.notes.includes(i.id)),td=list('todos').filter(e=>e.notes.includes(i.id));
  const fo=(S.folders||[]).find(f=>f.id===i.folderId);
  return `<div class="x-rel">${sec('🔗 Conectada con',direct)}${sec('💬 Menciona a',says.map(o=>btn(o)).join(''))}${sec('📣 Mencionada por',saidBy.map(o=>btn(o)).join(''))}`
    +`${sec('🏷 Etiquetas',tg.map(t=>`<button class="x-rl" data-ix="tagf" data-t="${esc(t)}">#${esc(t)}</button>`).join(''))}${sec('🤝 Comparte etiquetas con',kin.map(o=>btn(o)).join(''))}`
    +`${sec('📍 Dónde está',[...zoneOf(i).map(z=>`<span class="x-rl">▭ ${esc(name(z))}</span>`),fo?`<span class="x-rl">📁 ${esc(fo.name)}</span>`:''].join(''))}`
    +`${sec('📓 Cuaderno',hy.map(e=>`<button class="x-rl" data-ix="book" data-k="hyp">💡 ${esc((e.text||'sin escribir').slice(0,40))}</button>`).join('')+td.map(e=>`<button class="x-rl" data-ix="book" data-k="todos">${e.done?'✔':'☐'} ${esc((e.text||'sin escribir').slice(0,40))}</button>`).join(''))}`
    +(direct||says.length||saidBy.length||tg.length?'':'<small class="x-none">Esta nota está aislada: no tiene hilos, menciones ni etiquetas.</small>')+'</div>';
}
function drawIdx(){
  const body=idx.querySelector('.x-idxbody');if(!body.isConnected||typeof S==='undefined'||!S.items)return;
  const q=norm(idxQ),deg=new Map();S.links.forEach(l=>[l.a,l.b].forEach(id=>deg.set(id,(deg.get(id)||0)+1)));
  const notes=S.items.filter(i=>i.type!=='zona'),zones=S.items.filter(i=>i.type==='zona');
  const ok=i=>(!q||blob(i).includes(q)||parseTags(i.tags).some(t=>norm(t).includes(q)))&&(!idxOrph||!deg.get(i.id));
  const row=i=>{const d=deg.get(i.id)||0,h=list('hyp').filter(e=>e.notes.includes(i.id)).length,t=list('todos').filter(e=>e.notes.includes(i.id)&&!e.done).length,open=idxOpen.has(i.id);
    return `<div class="x-row ${isItemSelected(i.id)?'on':''}" data-id="${i.id}"><button class="x-tw" data-ix="tog" aria-label="Ver relaciones">${open?'▾':'▸'}</button><button class="x-nm" data-ix="go" title="${esc(name(i))}"><i>${esc(i.icon||T[i.type]?.[0]||'')}</i>${esc(name(i))}</button><span class="x-bd">${d?`<em title="Hilos">🔗${d}</em>`:'<em class="warn" title="Sin conexiones">∅</em>'}${h?`<em title="Hipótesis">💡${h}</em>`:''}${t?`<em title="Tareas pendientes">☐${t}</em>`:''}</span></div>${open?rel(i,notes):''}`};
  const groups=Object.keys(T).filter(k=>k!=='zona').map(k=>[k,notes.filter(i=>i.type===k&&ok(i))]).filter(([,a])=>a.length);
  const prov=S.links.filter(l=>l.prov).length,iso=notes.filter(i=>!deg.get(i.id)).length;
  const tagMap=new Map();notes.forEach(i=>parseTags(i.tags).forEach(t=>(tagMap.get(t)||tagMap.set(t,[]).get(t)).push(i.id)));
  const keep=body.scrollTop;
  const switcher=`<div class="x-view"><button data-ix="view" data-v="type" class="${idxView==='type'?'on':''}">Por tipo</button><button data-ix="view" data-v="tree" class="${idxView==='tree'?'on':''}">Por hilos</button></div>`;
  if(idxView==='tree'){body.innerHTML=switcher+treeHTML(notes,ok,row);body.scrollTop=keep;return}
  body.innerHTML=switcher+`<div class="x-stats"><span><b>${notes.length}</b> notas</span><span><b>${S.links.length}</b> hilos</span><button class="${idxOrph?'on':''}" data-ix="orph" title="Mostrar solo notas sin hilos"><b>${iso}</b> aisladas</button>${prov?`<span>🧶 <b>${prov}</b></span>`:''}</div>`
    +(groups.map(([k,a])=>`<div class="x-grp"><button class="x-gh" data-ix="grp" data-g="${k}">${idxClosed.has(k)?'▸':'▾'} ${T[k][0]} ${T[k][1]}<em>${a.length}</em></button>${idxClosed.has(k)?'':a.map(row).join('')}</div>`).join('')||'<div class="x-empty"><b>Nada que mostrar</b><p>Crea notas desde la pestaña «Añadir» o cambia el filtro.</p></div>')
    +(zones.length?`<div class="x-grp"><button class="x-gh" data-ix="grp" data-g="zona">${idxClosed.has('zona')?'▸':'▾'} ▭ Zonas<em>${zones.length}</em></button>${idxClosed.has('zona')?'':zones.map(z=>`<div class="x-row"><button class="x-nm" data-ix="go" data-id="${z.id}"><i>▭</i>${esc(name(z))}</button><span class="x-bd"><em>${notes.filter(n=>zoneOf(n).includes(z)).length} notas</em></span></div>`).join('')}</div>`:'')
    +((S.folders||[]).length?`<div class="x-grp"><button class="x-gh" data-ix="grp" data-g="fold">${idxClosed.has('fold')?'▸':'▾'} 📁 Carpetas<em>${S.folders.length}</em></button>${idxClosed.has('fold')?'':S.folders.map(f=>`<div class="x-row"><span class="x-nm"><i>📁</i>${esc(f.name)}</span><span class="x-bd"><em>${notes.filter(n=>n.folderId===f.id).length} notas</em></span></div>`).join('')}</div>`:'')
    +(tagMap.size?`<div class="x-grp"><button class="x-gh" data-ix="grp" data-g="tags">${idxClosed.has('tags')?'▸':'▾'} 🏷 Etiquetas<em>${tagMap.size}</em></button>${idxClosed.has('tags')?'':[...tagMap].sort((a,b)=>b[1].length-a[1].length).map(([t,ids])=>`<div class="x-tag ${F.tag===t?'on':''}"><button data-ix="tagf" data-t="${esc(t)}" title="Filtrar el tablón por esta etiqueta">#${esc(t)}<em>${ids.length}</em></button><button data-ix="tagshow" data-t="${esc(t)}" title="Ir a estas notas">🎯</button><button data-ix="tagweave" data-t="${esc(t)}" title="Unirlas con hilos provisionales">🧶</button></div>`).join('')}</div>`:'')
    +'<div class="x-foot"><button data-ix="sugg" title="Propone carpetas según conexiones, contenido y cómo ordenas">✨ Sugerir carpetas</button></div>';
  body.scrollTop=keep;
}
/* Árbol según los hilos: cada grupo cuelga de su nota principal (o de la que se marque como raíz) */
function treeHTML(notes,ok,row){
  const byId=new Map(notes.map(n=>[n.id,n])),near=new Map(notes.map(n=>[n.id,[]]));
  S.links.forEach(l=>{if(byId.has(l.a)&&byId.has(l.b)){near.get(l.a).push(l.b);near.get(l.b).push(l.a)}});
  const roots=S.idxRoots||[],score=n=>(roots.includes(n.id)?1e6-roots.indexOf(n.id):0)+(n.type==='ubicacion'?1000:0)+near.get(n.id).length;
  const seen=new Set(),kids=new Map(),top=[];
  [...notes].sort((a,b)=>score(b)-score(a)).forEach(n=>{
    if(seen.has(n.id)||!near.get(n.id).length)return;
    seen.add(n.id);top.push(n.id);
    const queue=[n.id];
    while(queue.length){const id=queue.shift(),mine=near.get(id).filter(k=>!seen.has(k));mine.forEach(k=>seen.add(k));kids.set(id,mine);queue.push(...mine)}
  });
  const matches=id=>ok(byId.get(id))||(kids.get(id)||[]).some(matches);
  const branch=(id,depth)=>{
    if(!matches(id))return '';
    const n=byId.get(id),c=kids.get(id)||[],closed=idxClosed.has('t:'+id)&&!idxQ;
    return `<div class="x-node"><div class="x-leaf ${isItemSelected(id)?'on':''}" data-id="${id}">${c.length?`<button data-ix="grp" data-g="t:${id}" aria-label="Desplegar">${closed?'▸':'▾'}</button>`:'<i></i>'}<button class="x-name" data-ix="go">${esc(n.icon||'')} ${esc(name(n))}</button>${c.length?`<em>${c.length}</em>`:''}${depth?'<button class="x-root" data-ix="root" title="Poner como carpeta principal">⤴</button>':''}</div>${c.length&&!closed?`<div class="x-kids">${c.map(k=>branch(k,depth+1)).join('')}</div>`:''}</div>`;
  };
  const loose=notes.filter(n=>!near.get(n.id).length&&ok(n));
  return top.map(id=>branch(id,0)).join('')+(loose.length?`<div class="x-grp"><button class="x-gh" data-ix="grp" data-g="loose">${idxClosed.has('loose')?'▸':'▾'} Sin hilos<em>${loose.length}</em></button>${idxClosed.has('loose')?'':loose.map(row).join('')}</div>`:'')
    ||'<small class="x-none">No hay notas todavía.</small>';
}
const idsOfTag=t=>S.items.filter(i=>i.type!=='zona'&&parseTags(i.tags).includes(t)).map(i=>i.id);
idx.addEventListener('input',e=>{if(e.target.classList.contains('x-idxq')){idxQ=e.target.value;drawIdx()}});
idx.addEventListener('click',e=>{
  const b=e.target.closest('[data-ix]');if(!b)return;e.stopPropagation();
  const k=b.dataset.ix,id=b.dataset.id||b.closest('[data-id]')?.dataset.id,t=b.dataset.t;
  if(k==='view'){idxView=b.dataset.v;drawIdx();return}
  if(k==='root'){mark();S.idxRoots=[id,...(S.idxRoots||[]).filter(r=>r!==id)];save();drawIdx();return}
  if(k==='go'){const o=get(id);if(o)go(o)}
  else if(k==='tog'){idxOpen.has(id)?idxOpen.delete(id):idxOpen.add(id);drawIdx()}
  else if(k==='grp'){idxClosed.has(b.dataset.g)?idxClosed.delete(b.dataset.g):idxClosed.add(b.dataset.g);drawIdx()}
  else if(k==='orph'){idxOrph=!idxOrph;drawIdx()}
  else if(k==='tagf'){F.tag=F.tag===t?'':t;renderAll();bar();toast(F.tag?`Filtrando por #${t}`:'Filtro de etiqueta quitado');drawIdx()}
  else if(k==='tagshow')show(idsOfTag(t));
  else if(k==='tagweave')weave(idsOfTag(t),'#'+t);
  else if(k==='book')openBook(b.dataset.k);
  else if(k==='sugg'&&typeof showSuggestions==='function')showSuggestions();
});
idx.addEventListener('dblclick',e=>{const r=e.target.closest('.x-row');if(r&&!e.target.closest('.x-tw'))show([r.dataset.id])});
idx.addEventListener('mouseover',e=>{const r=e.target.closest('[data-id]');document.querySelectorAll('#world .x-hover').forEach(n=>n.classList.remove('x-hover'));if(r)nodeOf(r.dataset.id)?.classList.add('x-hover')});
idx.addEventListener('mouseleave',()=>document.querySelectorAll('#world .x-hover').forEach(n=>n.classList.remove('x-hover')));
function ensureIdx(){
  const r=$('#rail');
  if(!idx.isConnected){r.appendChild(idx);idxSig=''}
  r.dataset.tab=railTab;drawIdx();
}
function toggleIdx(){idxView=idxView==='type'?'tree':'type';drawIdx()}
setInterval(()=>{ /* redibuja el índice solo si algo ha cambiado */
  if(railTab!=='idx'||typeof S==='undefined'||!S.items)return;
  const sig=S.items.map(i=>i.id+'|'+i.title+'|'+i.type+'|'+i.tags+'|'+(i.text||'').length+'|'+(i.folderId||'')+'|'+Math.round(i.x/40)+','+Math.round(i.y/40)).join(';')+S.links.map(l=>l.id+l.a+l.b+(l.label||'')+(l.prov?'p':'')).join(';')+[...selectedIds].join()+F.tag+list('hyp').length+list('todos').length+list('todos').filter(e=>e.done).length;
  if(sig!==idxSig){idxSig=sig;drawIdx()}tangleBar();
},500);

/* ---- enredo rápido: hilos provisionales hacia todas las notas que mencionan a la seleccionada ---- */
const provLink=(a,b,label)=>({id:uid(),a,b,label,color:'#f5a524',width:2.5,dashPattern:'9 7',dashGap:8,dashScale:1,cap:'round',arrow:false,
  arrowStyle:defaultLinkFormat.arrowStyle||DEFAULT_ARROW_STYLE,overlapMode:defaultLinkFormat.overlapMode||DEFAULT_OVERLAP_MODE,endpointMode:'none',theory:false,
  shape:defaultLinkFormat.shape||DEFAULT_LINK_SHAPE,pts:[],ctrl:null,slack:defaultLinkFormat.slack??1.22,sag:defaultLinkFormat.sag??90,stretch:defaultLinkFormat.stretch??0.12,
  labelFmt:defaultLinkFormat.labelFmt||'normal',prov:true});
const linked_=(a,b)=>S.links.some(l=>(l.a===a&&l.b===b)||(l.a===b&&l.b===a));
function weave(ids,label){
  const ns=ids.map(get).filter(Boolean).sort((p,q)=>p.x-q.x),pairs=[];
  for(let k=1;k<ns.length;k++)if(!linked_(ns[k-1].id,ns[k].id))pairs.push([ns[k-1].id,ns[k].id]);
  if(!pairs.length){toast('Esas notas ya están conectadas entre sí');return}
  mark();pairs.forEach(([p,q])=>S.links.push(provLink(p,q,label)));renderAll();save();tangleBar();
  toast(`${pairs.length} hilo(s) provisional(es) creados · confírmalos o descártalos abajo`);
}
function tangle(){
  const s=current().find(i=>i.type!=='zona');
  if(!s){toast('Selecciona primero un sospechoso (o cualquier nota)');return}
  const mine=S.links.filter(l=>l.prov&&(l.a===s.id||l.b===s.id));
  if(mine.length){mark();S.links=S.links.filter(l=>!mine.includes(l));renderAll();save();tangleBar();toast(`Hilos provisionales de «${name(s)}» quitados`);return}
  const hits=S.items.filter(n=>n.type!=='zona'&&mentionsNote(n,s)&&!linked_(s.id,n.id));
  if(!hits.length){toast(`Ninguna otra nota menciona a «${name(s)}»`);return}
  mark();hits.forEach(n=>S.links.push(provLink(s.id,n.id,'menciona')));renderAll();save();tangleBar();
  toast(`🧶 ${hits.length} nota(s) mencionan a «${name(s)}» · H otra vez los quita`);
}
const tbar=el('<div class="x-tangle" hidden><span></span><button type="button" data-t="ok">✔ Confirmar</button><button type="button" data-t="no">✕ Descartar</button></div>');
function tangleBar(){const p=S.links.filter(l=>l.prov).length;tbar.hidden=!p;if(p)tbar.firstChild.textContent=`🧶 ${p} hilo(s) provisional(es)`}
tbar.onclick=e=>{const a=e.target.dataset.t;if(!a)return;mark();
  if(a==='ok')S.links.filter(l=>l.prov).forEach(l=>{delete l.prov;l.color=defaultLinkFormat.color||DEFAULT_LINK_COLOR;l.dashPattern=defaultLinkFormat.dashPattern||'';l.width=defaultLinkFormat.width??3;l.arrow=defaultLinkFormat.arrow!==false});
  else S.links=S.links.filter(l=>!l.prov);
  renderAll();panel();save();tangleBar();toast(a==='ok'?'Hilos confirmados':'Hilos provisionales descartados')};

/* ---- pines fáciles de pillar: el radio crece al alejar el zoom (el arrastre pin→pin no cambia) ---- */
const _applyCamera=applyCamera;
applyCamera=function(...args){const r=_applyCamera.apply(this,args);$('#world').style.setProperty('--iz',(1/(V.z||1)).toFixed(3));return r};
applyCamera();

/* ---- botones y atajos ---- */
/* ---- Notas de hipótesis, tarea y pregunta ---- */
Object.assign(T,{hipotesis:['💡','Hipótesis',[]],tarea:['☑️','Tarea',[]],pregunta:['❓','Pregunta',[]]});
const HS=['Abierta','Probable','Confirmada','Descartada'],PRIO=['Baja','Media','Alta'];
/* pruebas = notas unidas por un hilo; cada una cuenta a favor (1), neutral (0) o en contra (-1) */
function evidence(i){
  const out=new Map();
  S.links.forEach(l=>{
    const other=l.a===i.id?get(l.b):l.b===i.id?get(l.a):null;
    if(!other||['tarea','hipotesis'].includes(other.type))return;
    out.set(other.id,{note:other,v:i.ev?.[other.id]??(/contrad|descart|desmient|\bno\b/i.test(l.label||'')?-1:/apoy|confirm|prueba|demuestr/i.test(l.label||'')?1:0)});
  });
  return [...out.values()];
}
function gauge(ev){
  const pro=ev.filter(e=>e.v>0).length,con=ev.filter(e=>e.v<0).length,rated=pro+con,pct=rated?Math.round(pro/rated*100):50;
  const verdict=!rated?'Sin valorar':pct>=75&&pro>=2?'Sólida':pct>50?'Se sostiene':pct===50?'Discutida':'Débil';
  return `<div class="gauge ${rated?'':'empty'}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Balance de pruebas"><i style="width:${pct}%"></i><b style="left:${pct}%"></b></div>
    <div class="nt-row"><span><strong>${verdict}</strong></span><span>${pro} a favor · ${con} en contra${ev.length-rated?` · ${ev.length-rated} sin valorar`:''}</span></div>`;
}
function hypPanelHTML(i){
  const ev=evidence(i),used=new Set([i.id,...ev.map(e=>e.note.id)]);
  return `<section class="psec hyp-sec"><h4>Pruebas</h4>${gauge(ev)}
    ${ev.map(e=>`<div class="ev"><button type="button" data-hy="go" data-n="${e.note.id}">${esc(e.note.icon||'')} ${esc(name(e.note))}</button><span role="group" aria-label="Cómo cuenta">${[[1,'A favor'],[0,'Neutral'],[-1,'En contra']].map(([v,t])=>`<button type="button" data-hy="ev" data-n="${e.note.id}" data-v="${v}" class="${e.v===v?'on v'+(v+1):''}" aria-pressed="${e.v===v}">${t}</button>`).join('')}</span></div>`).join('')||'<p class="hint">Aún no hay pruebas. Añade una nota aquí o únela con un hilo.</p>'}
    <select data-hy="add" aria-label="Añadir prueba"><option value="">＋ Añadir prueba…</option>${S.items.filter(o=>o.type!=='zona'&&!used.has(o.id)&&!['tarea','hipotesis'].includes(o.type)).map(o=>`<option value="${o.id}">${esc(o.icon||'')} ${esc(name(o))}</option>`).join('')}</select>
    <label>¿Qué la demostraría?<textarea data-hy="proof" rows="2">${esc(i.proof||'')}</textarea></label>
    <label>¿Qué la descartaría?<textarea data-hy="refute" rows="2">${esc(i.refute||'')}</textarea></label>
    <button type="button" data-hy="task">Crear tarea para comprobarla</button></section>`;
}
window.hypPanelHTML=hypPanelHTML;
function hypEvent(e){
  const t=e.target.closest('[data-hy]');if(!t)return;
  e.stopPropagation();
  const i=get(sel),k=t.dataset.hy;if(!i)return;
  if(e.type==='input'){if(k==='proof'||k==='refute'){i[k]=t.value;save()}return}
  if(e.type==='change'){
    if(k==='add'&&t.value){const id=t.value;join(i.id,id);setSingleSelection(i.id);renderAll();panel();save()}
    return;
  }
  if(k==='ev'){mark();i.ev={...i.ev,[t.dataset.n]:+t.dataset.v};save();paintTyped();panel()}
  else if(k==='go')show([t.dataset.n]);
  else if(k==='task'){const n=makeNote('tarea',{title:'Comprobar: '+name(i),checks:[{t:i.proof||i.refute||'Buscar una prueba',d:false}]},[i.id]);setSingleSelection(n.id);renderAll();panel()}
}
['click','input','change'].forEach(t=>$('#side').addEventListener(t,hypEvent,true));
function typedBody(i){
  if(i.type==='hipotesis'){
    return `<div class="nt-row"><button class="nt-pill s${HS.indexOf(i.hs||'Abierta')}" data-nt="hs" title="Cambiar estado">${i.hs||'Abierta'}</button></div>${gauge(evidence(i))}`;
  }
  if(i.type==='tarea'){
    const list_=i.checks||[],done=list_.filter(c=>c.d).length,p=i.prio??1;
    return `<div class="nt-row"><button class="nt-pill p${p}" data-nt="prio" title="Cambiar prioridad">Prioridad ${PRIO[p].toLowerCase()}</button><span>${done}/${list_.length}</span></div>
      <progress max="${list_.length||1}" value="${done}"></progress>
      ${list_.map((c,n)=>`<div class="nt-check ${c.d?'done':''}"><input type="checkbox" data-nt="chk" data-n="${n}" ${c.d?'checked':''} aria-label="${esc(c.t)}"><span>${esc(c.t)}</span><button data-nt="rm" data-n="${n}" aria-label="Quitar paso">✕</button></div>`).join('')}
      <input type="text" data-nt="new" placeholder="＋ Añadir paso y Enter">`;
  }
  return `<div class="nt-row"><button class="nt-pill s${i.solved?2:0}" data-nt="solved">${i.solved?'✔ Resuelta':'Sin resolver'}</button></div>
    <textarea data-nt="answer" rows="2" placeholder="Respuesta…">${esc(i.answer||'')}</textarea>
    <button data-nt="addhyp">💡 Proponer hipótesis</button>`;
}
const TYPED=['hipotesis','tarea','pregunta'];
function paintTyped(){
  document.querySelectorAll('#world .c[data-i]').forEach(c=>{
    const i=get(c.dataset.i);if(!i||!TYPED.includes(i.type))return;
    const links=i.type==='hipotesis'?evidence(i).map(e=>[e.note.id,e.v]):[];
    const sig=JSON.stringify([i.type,i.hs,i.checks,i.prio,i.solved,links]);
    const old=c.querySelector('.nt');
    if(old&&(old.dataset.sig===sig||old.contains(document.activeElement)&&document.activeElement.matches('textarea,input[type=text],input[type=range]')))return;
    old?.remove();
    const box=el(`<div class="nt nt-${i.type}">${typedBody(i)}</div>`,c);box.dataset.sig=sig;scheduleWires();
  });
}
onCards(paintTyped);
function typed(e){
  const t=e.target.closest?.('[data-nt]');if(!t)return;
  const c=t.closest('.c'),i=get(c.dataset.i),k=t.dataset.nt,n=+t.dataset.n;
  const done=()=>{save();t.blur();paintTyped();drawBook()};
  if(e.type==='input'){if(k==='conf'){i.conf=+t.value;t.closest('.nt').querySelector('b').textContent=t.value+'%';save()}else if(k==='answer'){i.answer=t.value;save()}return}
  if(e.type==='change'){if(k==='chk'){mark();i.checks[n].d=t.checked;done()}else if(k==='conf')done();else if(k==='answer')drawBook();return}
  if(e.type==='keydown'){
    e.stopPropagation();
    if(k==='new'&&e.key==='Enter'&&t.value.trim()){mark();i.checks=[...(i.checks||[]),{t:t.value.trim(),d:false}];done();setTimeout(()=>document.querySelector(`.c[data-i="${i.id}"] [data-nt=new]`)?.focus(),60)}
    return;
  }
  if(e.type!=='click'||t.matches('input,textarea'))return;
  if(k==='hs'){mark();i.hs=HS[(HS.indexOf(i.hs||'Abierta')+1)%HS.length]}
  else if(k==='prio'){mark();i.prio=((i.prio??1)+1)%3}
  else if(k==='solved'){mark();i.solved=!i.solved}
  else if(k==='rm'){mark();i.checks=i.checks.filter((_,x)=>x!==n)}
  else if(k==='addhyp'){const h=add('hipotesis',i.x+300,i.y,{title:'Hipótesis: '+name(i)});join(i.id,h.id);return}
  done();
}
['click','input','change','keydown'].forEach(t=>$('#world').addEventListener(t,typed));
['pointerdown','dblclick','click'].forEach(type=>window.addEventListener(type,e=>{
  if(!e.target.closest?.('#world .nt'))return;
  e.stopImmediatePropagation();if(type==='click')typed(e);
},true));

const actions=[['snd','🔊','Sonido polaroid',soundMenu,''],['book','📓','Cuaderno (J)',()=>book.hidden?openBook():book.hidden=true,'j'],['cap','✂️','Recortar juego (R)',capture,'r'],['scan','⌨️','Transcribir (T)',transcribe,'t'],['rec','🎙️','Dictáfono (V)',record,'v'],['tangle','🧶','Enredo rápido (H)',tangle,'h'],['idx','🗂','Cambiar índice (I)',toggleIdx,'i']];
function rail_(){
  const r=$('#rail');ensureIdx();if(r.querySelector('[data-inv]'))return;
  el('<small>Investigación</small>',r);
  actions.forEach(([k,icon,label,fn])=>{el(`<button type="button" data-inv="${k}"><i>${icon}</i>${label}</button>`,r).onclick=e=>{e.stopPropagation();e.currentTarget.blur();fn()}});
}
new MutationObserver(rail_).observe($('#rail'),{childList:true});rail_();
window.addEventListener('keydown',e=>{
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const a=actions.find(a=>a[4]===e.key.toLowerCase());
  if(a){e.preventDefault();e.stopImmediatePropagation();a[3]()}
},true);
})();

;
/* ================= PANELES MÓVILES Y PERCHA ================= */
/* Cuaderno acoplado, percha de notas sueltas y paneles móviles. Se carga después de extras.js */
(()=>{
const KEY='tablon-paneles',main=$('main'),view=$('#view'),book=$('.n-book');
let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const mk=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};

/* ---- paneles ---- */
const ico=d=>`<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON={swap:ico('M3 5h9M9.5 2.5 12 5 9.5 7.500M13 11H4M6.5 8.5 4 11l2.500 2.500'),float:ico('M5 5V3h8v8h-2M3 5h8v8H3z'),max:ico('M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3'),left:ico('M10 3 5 8l5 5'),right:ico('M6 3l5 5-5 5')};
const panels=[['rail','Índice',$('#rail'),'l',310],['side','Propiedades',$('#side'),'r',368]].map(([id,title,el,dock,w])=>{
  const p={id,el,title,def:{dock,w,x:80,y:90,h:460,min:false,max:false}};
  p.s=st[id]={...p.def,...st[id]};
  p.head=mk('div','pz-head',`<b title="Arrastra para mover · doble clic para maximizar">${title}</b><span class="pz-tools">${['swap','float','max','min'].map(a=>`<button type="button" data-pz="${a}"></button>`).join('')}</span>`);
  p.split=mk('div','pz-split');p.split.tabIndex=0;p.split.title='Arrastra para cambiar el ancho · doble clic restablece';p.split.setAttribute('role','separator');p.split.setAttribute('aria-label','Ancho de '+title+' (flechas)');
  p.split.addEventListener('dblclick',()=>set(p,{...p.def}));
  main.appendChild(p.split);
  return p;
});
function labels(p){
  const s=p.s,right=s.dock==='r';
  const info={swap:[ICON.swap,'Cambiar de lado'],float:[ICON.float,s.dock==='f'?'Acoplar al borde':'Soltar como ventana'],max:[ICON.max,s.max?'Restaurar tamaño':'Maximizar'],min:[ICON[right!==s.min?'right':'left'],s.min?'Mostrar '+p.title:'Ocultar '+p.title]};
  p.head.querySelectorAll('[data-pz]').forEach(b=>{const [svg,t]=info[b.dataset.pz];if(b.title!==t||!b.firstChild){b.innerHTML=svg;b.title=t;b.setAttribute('aria-label',t)}b.classList.toggle('on',b.dataset.pz==='float'&&s.dock==='f'||b.dataset.pz==='max'&&s.max)});
}
function apply(){
  panels.forEach((p,n)=>{
    const {el,s}=p,f=s.dock==='f',o=s.dock==='l'?-20+n*2:20-n*2;
    if(el.firstChild!==p.head)el.prepend(p.head);
    labels(p);
    el.classList.add('pz');el.classList.toggle('pz-float',f);el.classList.toggle('pz-min',s.min);el.classList.toggle('pz-max',s.max);
    Object.assign(el.style,{order:o,width:s.min?'36px':s.w+'px',left:f?s.x+'px':'',top:f?s.y+'px':'',height:f&&!s.min?s.h+'px':''});
    p.split.style.order=s.dock==='l'?o+1:o-1;
    p.split.hidden=f||s.min||s.max||getComputedStyle(el).display==='none';
  });
}
const set=(p,o)=>{Object.assign(p.s,o);keep();apply()};
const clampW=w=>Math.max(200,Math.min(innerWidth*.7,w));
const drag=(e,move,end)=>{e.preventDefault();const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);end?.(ev)};addEventListener('pointermove',move);addEventListener('pointerup',up)};
panels.forEach(p=>{
  p.head.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('[data-pz]'),a=b?.dataset.pz,s=p.s;
    if(!a){if(s.min)set(p,{min:false});return}
    b.blur();
    if(a==='swap')set(p,{dock:s.dock==='l'?'r':'l',max:false,min:false});
    else if(a==='float')set(p,{dock:s.dock==='f'?p.def.dock:'f',max:false,min:false});
    else if(a==='min')set(p,{min:!s.min,max:false});
    else if(a==='max')set(p,{max:!s.max,min:false});
  });
  p.head.addEventListener('dblclick',e=>{e.stopPropagation();if(!e.target.dataset.pz)set(p,{max:!p.s.max})});
  p.head.addEventListener('pointerdown',e=>{
    e.stopPropagation();if(e.target.closest('[data-pz]')||p.s.max||e.button)return;
    const r=p.el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;let moved=false;
    drag(e,ev=>{
      if(!moved&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<6)return;
      moved=true;set(p,{dock:'f',x:Math.max(0,Math.min(innerWidth-80,ev.clientX-dx)),y:Math.max(0,Math.min(innerHeight-40,ev.clientY-dy))});
    },ev=>{if(moved&&(ev.clientX<50||ev.clientX>innerWidth-50))set(p,{dock:ev.clientX<50?'l':'r'})});
  });
  p.split.addEventListener('pointerdown',e=>{const w=p.el.offsetWidth,k=p.s.dock==='l'?1:-1;drag(e,ev=>set(p,{w:clampW(w+(ev.clientX-e.clientX)*k)}))});
  p.split.addEventListener('keydown',e=>{const d={ArrowLeft:-20,ArrowRight:20}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();set(p,{w:clampW(p.s.w+d*(p.s.dock==='l'?1:-1))})});
  new ResizeObserver(()=>{if(p.s.dock!=='f'||p.s.min||p.s.max||!p.el.offsetWidth)return;Object.assign(p.s,{w:p.el.offsetWidth,h:p.el.offsetHeight});keep()}).observe(p.el);
  /* el contenido se redibuja: reponer la cabecera y sincronizar el divisor */
  new MutationObserver(()=>{if(p.head.parentNode!==p.el||p.split.hidden!==(p.s.dock==='f'||p.s.min||p.s.max||getComputedStyle(p.el).display==='none'))apply()}).observe(p.el,{childList:true,attributes:true,attributeFilter:['style','class','hidden']});
});
apply();

/* ---- percha: arriba a la derecha, con las notas sueltas enteras ---- */
const rack=mk('section','pz-rack','<div class="pz-bar"><label><input type="checkbox"> Ocultarlas en el tablón</label><button type="button" data-r="close" title="Cerrar percha" aria-label="Cerrar percha">✕</button></div><div class="pz-line"></div>');
rack.setAttribute('aria-label','Percha de notas sueltas');
const tog=mk('button','pz-toggle');tog.type='button';tog.title='Percha de notas sueltas';view.append(rack,tog);
const hide=document.head.appendChild(document.createElement('style')),line=rack.querySelector('.pz-line'),chk=rack.querySelector('input');
chk.checked=!!st.hide;
[rack,tog].forEach(n=>['pointerdown','mousedown','dblclick','contextmenu','wheel','click'].forEach(t=>n.addEventListener(t,e=>e.stopPropagation())));
tog.onclick=e=>{e.stopPropagation();st.open=!st.open;keep();tog.blur();hang()};
let last='';
function hang(){
  const tied=new Set(S.links.flatMap(l=>[l.a,l.b]));
  const loose=S.items.filter(i=>i.type!=='zona'&&!tied.has(i.id));
  tog.textContent=`🧺 Percha · ${loose.length}`;tog.setAttribute('aria-expanded',!!st.open);
  rack.hidden=!st.open;
  hide.textContent=st.open&&st.hide?loose.map(i=>`#world .c[data-i="${i.id}"]{display:none}`).join(''):'';
  if(!st.open)return;
  const cards=loose.map(i=>{const c=buildDetailCard(i);c.style.left=c.style.top=c.style.width='';return [i,c]});
  const sig=cards.map(([i,c])=>i.id+c.innerHTML+c.style.cssText).join('');
  if(sig===last)return;last=sig;
  line.replaceChildren(...cards.map(([i,c])=>{const w=mk('div','pz-hung');w.tabIndex=0;w.setAttribute('role','button');w.dataset.id=i.id;w.append(c);return w}));
  if(!cards.length)line.innerHTML='<span>No hay notas sueltas.</span>';
}
rack.addEventListener('click',e=>{
  if(e.target.closest('[data-r="close"]')){st.open=false;keep();hang();return}
  const i=get(e.target.closest('[data-id]')?.dataset.id);if(!i)return;
  e.preventDefault();if(st.hide){st.hide=chk.checked=false;keep()}
  go(i);
});
rack.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.id)e.target.click()});
chk.addEventListener('change',()=>{st.hide=chk.checked;keep();hang()});
hang();setInterval(hang,700);
})();

;
/* ================= RENDIMIENTO (debe ir siempre al final) ================= */
/* Hilos e imágenes más ligeros. No cambia los datos guardados. Se carga al final */
(()=>{
/* 1. medir cada tarjeta y calcular cada cuerda una sola vez por redibujado */
let boxes=null,curves,obstacles;
const box0=cardBox,curve0=sampleGravityCurve,hit0=segmentHitsAnyCard,wires0=wires;
cardBox=i=>{if(!boxes)return box0(i);let b=boxes.get(i);if(b===undefined)boxes.set(i,b=box0(i));return b};
sampleGravityCurve=(l,p,q)=>{if(!boxes)return curve0(l,p,q);let c=curves.get(l);if(!c)curves.set(l,c=curve0(l,p,q));return c};
segmentHitsAnyCard=(p1,p2,ex)=>{
  if(!boxes)return hit0(p1,p2,ex);
  obstacles||=S.items.filter(i=>i.type!=='zona'&&vis(i));
  return obstacles.some(i=>{if(ex.has(i.id))return false;const b=cardBox(i);return b&&segmentHitsRect(p1,p2,b)});
};
wires=function(){boxes=new Map();curves=new Map();obstacles=null;try{return wires0.apply(this,arguments)}finally{boxes=null}};

/* 2. las cuerdas solo se mueven al tocar algo; el balanceo continuo es opcional */
let sway=false;try{sway=localStorage.getItem('tablon-balanceo')==='1'}catch{}
const active0=hasActiveGravityLinks;
hasActiveGravityLinks=()=>(sway||gravBoost>0.02)&&active0();
const btn=document.createElement('button');btn.type='button';btn.title='Balanceo continuo de las cuerdas (consume más)';btn.setAttribute('aria-label',btn.title);
const show=()=>{btn.setAttribute('aria-pressed',sway);btn.textContent='〰 Balanceo: '+(sway?'sí':'no')};
btn.onclick=e=>{e.stopPropagation();sway=!sway;try{localStorage.setItem('tablon-balanceo',sway?'1':'0')}catch{}btn.blur();show()};
show();$('#hud').appendChild(btn);

/* 3. sombra ligera bajo cada hilo (sin filtros, que son lentos) */
const patch0=patchSvg;
patchSvg=(svg,markup)=>patch0(svg,markup.replace(/<path d="([^"]*)" stroke="(?!transparent)[^"]*" stroke-width="([^"]*)" stroke-dasharray="([^"]*)" stroke-linecap="([^"]*)"[^>]*\/>/g,
  (m,d,w,dash,cap)=>`<path class="sh" d="${d}" stroke="#000" stroke-opacity=".28" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="${cap}" fill="none" transform="translate(1.5,3)" pointer-events="none"/>${m}`));

/* 4. en las tarjetas se muestra una copia reducida; el original queda intacto para editar y guardar */
const thumbs=new Map(),MAX=720;
async function shrink(src){
  try{
    const bmp=await createImageBitmap(await (await fetch(src)).blob()),k=MAX/Math.max(bmp.width,bmp.height);
    if(k>=1){bmp.close();return src}
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();
    const blob=await new Promise(r=>c.toBlob(r,'image/webp',.9));
    return blob?URL.createObjectURL(blob):src;
  }catch{return src}
}
function light(img){
  img.decoding='async';
  const src=img.getAttribute('src');
  if(!src?.startsWith('data:image/')||src.startsWith('data:image/gif')||src.startsWith('data:image/svg'))return;
  let t=thumbs.get(src);
  if(t===undefined){
    thumbs.set(src,t=shrink(src).then(url=>{thumbs.set(src,url);return url}));
  }
  const put=url=>{if(url!==src&&img.getAttribute('src')===src)img.src=url};
  typeof t==='string'?put(t):t.then(put);
}
const world=$('#world');
new MutationObserver(list=>list.forEach(m=>m.addedNodes.forEach(n=>{
  if(n.nodeName==='IMG')light(n);else if(n.nodeType===1&&n.namespaceURI!=='http://www.w3.org/2000/svg')n.querySelectorAll('img').forEach(light);
}))).observe(world,{childList:true,subtree:true});
world.querySelectorAll('img').forEach(light);
/* como mucho un redibujado de hilos por fotograma */
const draw=wires;let drawn=false,pending=false;
wires=function(){
  if(drawn){pending=true;return}
  drawn=true;requestAnimationFrame(()=>{drawn=false;if(pending){pending=false;wires()}});
  draw();
};
addEventListener('pointerdown',e=>{if(e.target.closest?.('#world'))$('#view').classList.add('busy')},true);
addEventListener('pointerup',()=>$('#view').classList.remove('busy'),true);
wires();
})();

;
/* ================= BARRA DE HILOS ================= */
(()=>{
  const box=document.createElement('div');box.className='hud thread-bar';box.setAttribute('role','toolbar');box.setAttribute('aria-label','Herramientas de hilos');
  box.innerHTML='<b>Hilos</b>';
  const red=[...$('#hud').children].find(b=>b.textContent.includes('Hilo rojo'));
  red.textContent='🧵 Seguir un hilo';
  [red,$('#hud .pz-toggle'),$('#hud [title^="Balanceo"]')].forEach(b=>b&&box.appendChild(b));
  box.addEventListener('dblclick',e=>e.stopPropagation());
  $('#view').appendChild(box);
})();

;
/* ================= MENÚS Y HERRAMIENTAS ================= */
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
    const grp=bar.querySelector('.grp');if(grp)see.appendChild(grp);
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
  bar.querySelectorAll(':scope>button:not([data-nb])').forEach(b=>menus.research.lastChild.appendChild(b));
  let cu=bar.querySelector('[data-nb="all"]');
  if(!cu){cu=make('button','','📓 Cuaderno');cu.type='button';cu.dataset.nb='all';cu.title='Cuaderno completo (J)';cu.onclick=()=>inv('book')();bar.appendChild(cu)}
  let prev=menus.help;[cu,...bar.querySelectorAll(':scope>[data-nb]:not([data-nb="all"])')].forEach(b=>{if(prev.nextElementSibling!==b)prev.after(b);prev=b});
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

;
/* ================= IMÁGENES ================= */
/* Fotos más ligeras: las nuevas se reducen al añadirlas; las ya guardadas, solo si lo pides */
(()=>{
const MAX=2560,Q=.85,KEY='tablon-optimizar';
let auto=true;try{auto=localStorage.getItem(KEY)!=='0'}catch{}
const fits=s=>typeof s==='string'&&/^data:image\/(jpe?g|png|webp|bmp)/.test(s)&&s.length>300000;
async function shrink(src){
  try{
    const bmp=await createImageBitmap(await (await fetch(src)).blob()),k=Math.min(1,MAX/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();
    const out=c.toDataURL('image/webp',Q);
    return out.startsWith('data:image/webp')&&out.length<src.length*.85?out:src; /* solo si ahorra de verdad */
  }catch{return src}
}
async function optimize(keys){
  let saved=0,n=0;
  for(const k of keys){
    const src=imgs[k];if(!fits(src))continue;
    const out=await shrink(src);
    if(out!==src&&imgs[k]===src){imgs[k]=out;saved+=src.length-out.length;n++}
  }
  if(n){renderAll();if(get(sel))panel();save0()}
  return {n,mb:(saved/1048576).toFixed(1)};
}
window.optimizarImagenes=optimize;
let known=null;
const save0=save;
save=function(){
  save0.apply(this,arguments);
  if(!known)return;
  const fresh=Object.keys(imgs).filter(k=>!known.has(k));
  fresh.forEach(k=>known.add(k));
  if(auto&&fresh.length)optimize(fresh);
};
const mark_=()=>{known=new Set(Object.keys(imgs))};
setTimeout(mark_,2000);
const import0=applyImportedPayload;
applyImportedPayload=function(){known=null;try{return import0.apply(this,arguments)}finally{mark_()}};

const bar=$('#bar');
function items(){
  const drop=bar.querySelector('#fileMenu .drop');if(!drop||drop.querySelector('[data-img]'))return;
  const mk=(id,fn)=>{const b=document.createElement('button');b.type='button';b.dataset.img=id;b.onclick=e=>{e.stopPropagation();fn(b)};drop.appendChild(b);return b};
  drop.appendChild(document.createElement('hr'));
  const label=b=>b.textContent=(auto?'✓ ':'')+'Reducir fotos al añadirlas';
  label(mk('auto',b=>{auto=!auto;try{localStorage.setItem(KEY,auto?'1':'0')}catch{}label(b)}));
  mk('all',async()=>{
    closePopups();
    if(!await askYes('Se reducirán las fotos grandes del tablón (máx. 2560 px). No se puede deshacer: guarda antes una copia. ¿Continuar?'))return;
    const r=await optimize(Object.keys(imgs));toast(r.n?`${r.n} fotos reducidas, ${r.mb} MB menos`:'Las fotos ya están optimizadas');
  }).textContent='Reducir fotos guardadas…';
}
new MutationObserver(items).observe(bar,{childList:true,subtree:true});items();
/* panel, lista y cronología: decodificar sin bloquear y solo lo visible */
['#side','#alt'].forEach(s=>new MutationObserver(()=>$(s).querySelectorAll('img:not([loading])').forEach(i=>{i.decoding='async';i.loading='lazy'})).observe($(s),{childList:true,subtree:true}));
})();

;
/* ================= AJUSTES DE USO ================= */
(()=>{
const view=$('#view'),bar=$('#bar');
/* selector de vista en la esquina */
const VIEWS={tablon:'Tablón',tiempo:'Cronología',lista:'Lista'};
function viewPick(){
  const brand=bar.querySelector('.brand');if(!brand)return;
  let d=brand.querySelector('.vpick');
  if(!d){
    brand.querySelector(':scope>span')?.remove();
    d=document.createElement('details');d.className='vpick';
    d.innerHTML='<summary title="Elegir vista"></summary><div class="drop">'+Object.entries(VIEWS).map(([k,v])=>`<button type="button" data-vp="${k}">${v}</button>`).join('')+'</div>';
    d.onclick=e=>{const b=e.target.closest('[data-vp]');if(!b)return;e.stopPropagation();d.open=false;mode=b.dataset.vp;renderAll();save();viewPick()};
    brand.appendChild(d);
  }
  const s=d.firstChild;if(s.textContent!==VIEWS[mode])s.textContent=VIEWS[mode];
  d.querySelectorAll('[data-vp]').forEach(b=>b.classList.toggle('on',b.dataset.vp===mode));
}
/* modo foco: botón y tecla F */
const foco=document.createElement('button');foco.type='button';foco.textContent='◎ Foco';foco.title='Modo foco (F)';
const toggleFocus=()=>{F.focus=!F.focus;renderAll();glow(F.focus?sel:null);save();sync()};
foco.onclick=e=>{e.stopPropagation();foco.blur();toggleFocus()};$('#hud').appendChild(foco);
/* la estantería baja cuando se abre la percha */
function sync(){
  foco.setAttribute('aria-pressed',!!F.focus);viewPick();
  const shelf=$('.mb-shelf'),rack=$('.pz-rack');if(!shelf||!view.offsetHeight)return;
  const top=56;if(F.focus)glow(sel);
  shelf.style.top=top+'px';shelf.style.maxHeight=Math.max(80,view.offsetHeight-top-160)+'px';
}
setInterval(sync,300);sync();
/* cerrar al pulsar fuera o con Escape */
const unmark=()=>{const b=$('.x-clear');if(b&&!b.hidden)b.click()};
function outside(t){
  if(!t.closest('.x-clear'))unmark();
  if(!t.closest('#ctx'))$('#ctx').style.display='none';
  document.querySelectorAll('header details[open]').forEach(d=>{if(!d.contains(t))d.open=false});
  const book=$('.n-book');
  if(book&&!book.hidden&&(!book.classList.contains('pz')||book.classList.contains('pz-float'))&&!book.contains(t)&&!t.closest('#bar,.mb-shelf,#dlg'))book.hidden=true;
  if(t.closest('#view')&&!t.closest('.c,.note-detail-panel,.hud,.mb-shelf,.pz-rack,#fnav'))closeNoteDetail();
}
addEventListener('pointerdown',e=>{
  const d=e.target;
  if(d.tagName==='DIALOG'&&!d.querySelector('canvas')){
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close()}
    return;
  }
  if(d.closest&&!d.closest('dialog'))outside(d);
},true);
addEventListener('keydown',e=>{
  if(e.key==='Escape'){unmark();$('#ctx').style.display='none';return}
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.key.toLowerCase()!=='f'||document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  e.preventDefault();toggleFocus();
},true);
/* editar directamente en la vista de detalle */
let editing=false;
const refresh0=refreshNoteDetail;
let addOpen=false;
refreshNoteDetail=function(){if(editing)return;refresh0();extras()};
function extras(){
  const body=$('.note-detail-body'),item=get(noteDetailId);if(!body||!item||body.querySelector('.aj-add'))return;
  const tags=parseTags(item.tags),d=document.createElement('details');d.className='aj-add';d.open=addOpen;
  d.ontoggle=()=>addOpen=d.open;
  d.innerHTML=`<summary>＋ Añadir o quitar datos</summary>
    <form data-add="field"><input name="n" list="aj-names" placeholder="Nombre del campo" required><input name="v" placeholder="Valor" required><button>Añadir campo</button></form>
    <datalist id="aj-names">${[...new Set(Object.values(T).flatMap(t=>(t[2]||[]).map(f=>Array.isArray(f)?f[0]:f)))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
    <div class="aj-chips">${(item.fields||[]).map((f,k)=>f[1]||f[2]?`<button type="button" data-delf="${k}" title="Quitar campo">${esc(f[0])} ✕</button>`:'').join('')}</div>
    <form data-add="tag"><input name="v" placeholder="#hashtag" required><button>Añadir</button></form>
    <div class="aj-chips">${tags.map(t=>`<button type="button" data-delt="${esc(t)}" title="Quitar hashtag">#${esc(t)} ✕</button>`).join('')}</div>
    <form data-add="when"><input name="v" placeholder="Fecha o momento" value="${esc(item.when||'')}"><button>Guardar fecha</button></form>
    <form data-add="text"><textarea name="v" rows="2" placeholder="Añadir a la descripción" required></textarea><button>Añadir texto</button></form>
    <label><input type="checkbox" ${item.theory?'checked':''}> Es una teoría</label>
    <button type="button" data-props>Más opciones en Propiedades</button>`;
  const apply=fn=>{mark();fn();save();renderAll();panel();body.dataset.key='';refreshNoteDetail()};
  d.onsubmit=e=>{e.preventDefault();const f=e.target,v=f.v.value.trim(),k=f.dataset.add;
    apply(()=>{if(k==='field')(item.fields||=[]).push([f.n.value.trim(),v,false]);
      else if(k==='tag')item.tags=[...new Set([...tags,...parseTags(v)])].map(t=>'#'+t).join(' ');
      else if(k==='when')item.when=v;else item.text=[item.text,v].filter(Boolean).join('\n')})};
  d.onclick=e=>{const t=e.target;
    if(t.dataset.delf!==undefined)apply(()=>item.fields.splice(+t.dataset.delf,1));
    else if(t.dataset.delt!==undefined)apply(()=>item.tags=tags.filter(x=>x!==t.dataset.delt).map(x=>'#'+x).join(' '));
    else if('props' in t.dataset){closeNoteDetail();setSingleSelection(item.id);panel()}};
  d.querySelector('[type=checkbox]').onchange=e=>apply(()=>item.theory=e.target.checked);
  body.appendChild(d);
}
const glow0=glow;glow=id=>glow0(F.focus&&get(sel)?sel:id);
const classes0=syncSelectionClasses;syncSelectionClasses=function(){classes0.apply(this,arguments);if(F.focus)glow(sel)};
document.addEventListener('click',e=>{
  const body=e.target.closest?.('.note-detail-body');
  if(!body||editing||e.target.closest('a,button,.m,.ref-pill,.tag-pill,img,input,textarea'))return;
  const el=e.target.closest('h3[data-edit],[data-edit="text"],[data-edit="when"],[data-f]'),item=get(noteDetailId);
  if(!el||!item)return;
  const f=el.dataset.f!==undefined?item.fields[+el.dataset.f]:null,key=el.dataset.edit;
  const old=f?f[1]:item[key];if(old!=null&&typeof old!=='string')return;
  e.stopPropagation();editing=true;
  const inp=document.createElement(key==='title'?'input':'textarea');
  inp.className='aj-edit';inp.value=old||'';inp.setAttribute('aria-label',f?f[0]:key==='title'?'Título':'Descripción');
  if(f){const b=document.createElement('b');b.textContent=resolveRefTokens(f[0])+':';el.replaceChildren(b,inp)}else el.replaceChildren(inp);
  inp.rows=Math.max(f?1:3,inp.value.split('\n').length);inp.focus();
  let cancel=false;
  inp.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Escape'){cancel=true;inp.blur()}else if(ev.key==='Enter'&&(key==='title'||ev.ctrlKey))inp.blur()};
  inp.onblur=()=>{
    editing=false;
    if(!cancel&&inp.value!==(old||'')){mark();if(f)f[1]=inp.value;else item[key]=inp.value;save();renderAll();panel()}
    const b=$('.note-detail-body');if(b)b.dataset.key='';refreshNoteDetail();
  };
},true);
})();

/* ================= ICONOS (debe ir al final) ================= */
/* Iconos de línea del tablón. Sustituye los emojis solo al mostrarlos: los datos guardados no cambian */
(()=>{
const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const doc='M6 3h9l4 4v14H6zM14 3v5h5', eye=`M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12${c(12,12,3)}`;
/* emojis | dibujo */
const SET=[
['📝',doc+'M9 13h7M9 17h5'],['📄 📋',doc],['🪪',`M3 5h18v14H3z${c(8.5,11,2)}M6 16c1-3 4-3 5 0M14 10h4M14 14h4`],
['👤',c(12,8,4)+'M4 21c1-8 15-8 16 0'],['🕵',c(12,9,3)+'M5 8h14M8 8l1-5h6l1 5M5 21c1-9 13-9 14 0'],
['📍','M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12'+c(12,10,2.5)],['🔎 🔍',c(10,10,6)+'M15 15l6 6'],
['💬','M4 4h16v12H10l-5 5v-5H4z'],['⏰ 🕑 🕒',c(12,12,9)+'M12 7v5l4 2'],['⏳','M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18'],
['📅','M4 5h16v16H4zM4 10h16M8 3v4M16 3v4'],['🖼','M3 4h18v16H3zM3 17l5-5 4 4 3-3 6 6'+c(15.5,9,1.5)],['📷','M3 7h4l2-3h6l2 3h4v13H3z'+c(12,13,4)],
['📌','M9 3h6l-1 6 4 4H6l4-4zM12 13v8'],['🔑 🗝',c(8,8,5)+'M11.5 11.5L21 21M17 17l2-2'],['🩸','M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12'],
['💼','M3 8h18v12H3zM9 8V4h6v4M3 13h18'],['✉','M3 5h18v14H3zM3 6l9 7 9-7'],['🚗','M4 17v-5l2-6h12l2 6v5zM4 12h16M7 17v3M17 17v3'],
['🏠','M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6'],['⚠','M12 3l10 18H2zM12 10v5M12 18v.5'],['❗ 🚫',c(12,12,9)+'M12 7v6M12 17v.5'],
['❓',c(12,12,9)+'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-1 .5-1 1-1 2.2M12 17v.5'],['✅',c(12,12,9)+'M8 12l3 3 5-6'],['❌',c(12,12,9)+'M9 9l6 6M15 9l-6 6'],
['✔ ✓','M5 13l4 4L19 7'],['✕','M6 6l12 12M18 6L6 18'],['☐','M5 5h14v14H5z'],['☑','M5 5h14v14H5zM8 12l3 3 5-6'],
['⭐','M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.8z'],['🔥','M12 22c-9-2-6-11-2-13 0 4 3 4 3 2 0-3-1-6-1-8 9 6 11 17 0 19'],
['🧩','M4 9h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6H4z'],['🕯','M9 11h6v10H9zM12 3c4 4 0 7-1 4zM12 8v3'],['💡','M9 18h6M10 21h4M12 3a6 6 0 0 1 3 11v1H9v-1a6 6 0 0 1 3-11'],
['📁','M3 6h6l2 2h10v11H3z'],['🗂','M3 9h18v11H3zM5 6h14M7 3h10'],['🧺','M12 9V7.5a2 2 0 1 0-2-2M12 9l10 8H2z'],['📦','M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10'],['🏷','M3 3h8l10 10-8 8L3 11zM7.5 7.5v.5'],
['🔗','M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1-1'],['⛓ 🕸',c(5,6,2)+c(19,8,2)+c(10,19,2)+'M7 6l10 2M6 8l3 9M18 10l-7 8'],
['🧵 🧶',c(12,12,8)+'M6 7c5 1 10 6 11 11M4.5 11c4 1 8 5 9 9M12 20c2 2 6 2 9 0'],['👁 👀',eye],['✎ ✏ 🖍','M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'],
['🗑','M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6'],['🔒','M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4'],['🔓','M5 11h14v10H5zM8 11V7a4 4 0 0 1 8-1'],
['📞','M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2'],['🤝','M3 7h4l5 3 5-3h4v8h-3l-4 4-7-6H3zM12 10l-3 3 2 1 3-2 4 3'],
['📣','M3 10v4h4l10 5V5L7 10zM7 14l2 6h3M20 9v6'],['🎯',c(12,12,9)+c(12,12,5)+c(12,12,1)],['🧪','M9 3h6M10 3v6l-6 10c-1 1 0 2 1 2h14c1 0 2-1 1-2L14 9V3M7 15h10'],
['🔤','M3 18L8 6l5 12M5 14h6M15 18v-6c6-2 6 1 6 1v5M21 15c-6-1-8 3-3 3'],['✨ ✦','M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'],
['📓 📜','M6 3h13v18H6zM6 3v18M3 7h6M3 12h6M3 17h6'],['⌨','M2 6h20v12H2zM6 10v.5M10 10v.5M14 10v.5M18 10v.5M7 14h10'],['✂',c(6,6,3)+c(6,18,3)+'M8.5 8L20 18M8.5 16L20 6'],
['🎙',`M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3`],['📼','M2 5h20v14H2z'+c(8,11,2)+c(16,11,2)+'M7 19l2-4h6l2 4'],
['▶ ➤','M7 4l13 8-13 8z'],['⏸','M7 5v14M17 5v14'],['⏹','M6 6h12v12H6z'],['⏺ ◉',c(12,12,9)+c(12,12,3)],
['▾','M6 9l6 6 6-6'],['▸','M9 6l6 6-6 6'],['◀','M17 4L4 12l13 8z'],['↶ ↺','M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3'],['↷','M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3'],
['▭','M3 6h18v12H3z'],['▦','M4 4h16v16H4zM4 12h16M12 4v16'],['❐','M8 8h12v12H8zM16 8V4H4v12h4'],['🗺','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'],
['🎨',c(12,12,9)+c(8,10,1)+c(12,7,1)+c(16,10,1)+'M12 21c-2-4 3-5 6-3'],['☀',c(12,12,4)+'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'],
['🌙','M20 14A9 9 0 0 1 10 4a8 8 0 1 0 10 10'],['⚙',c(12,12,3)+c(12,12,7)+'M12 2v3M12 19v3M2 12h3M19 12h3'],['📐','M4 20V4l16 16zM8 16v-4l4 4z'],
['⇤','M4 4v16M20 12H8M12 8l-4 4 4 4'],['⇥','M20 4v16M4 12h12M12 8l4 4-4 4'],['⇹','M12 3v18M3 12h6M21 12h-6M7 10l2 2-2 2M17 10l-2 2 2 2'],
['⇡','M4 4h16M12 20V8M8 12l4-4 4 4'],['⇣','M4 20h16M12 4v12M8 12l4 4 4-4'],['⇳','M3 12h18M12 3v6M12 21v-6M10 7l2 2 2-2M10 17l2-2 2 2'],
['↔ ⬌ ⇄','M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4'],['↕ ⇅','M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4'],['⤢','M14 4h6v6M10 20H4v-6M20 4L4 20'],['⤴','M6 19h5a5 5 0 0 0 5-5V5M11 10l5-5 5 5'],
['◯',c(12,12,9)],['◆ ◈','M12 3l9 9-9 9-9-9z'],['◐ ◔',c(12,12,9)+'M12 3v18M15 5v14'],['✥','M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3'],['⌫','M9 5h12v14H9l-7-7zM12 9l6 6M18 9l-6 6'],
['→','M4 12h16M14 6l6 6-6 6'],['←','M20 12H4M10 6l-6 6 6 6'],['↑','M12 20V4M6 10l6-6 6 6'],['↓','M12 4v16M6 14l6 6 6-6'],['↳','M5 4v10h14M15 10l4 4-4 4'],
['●',c(12,12,8)+c(12,12,3.5)+c(12,12,1)],['○',c(12,12,8)],['🔊','M4 9h4l6-5v16l-6-5H4zM17 9a4 4 0 0 1 0 6M19.5 6a8 8 0 0 1 0 12'],['〰','M2 13c2.500-6 4.500-6 7 0s4.500 6 7 0c1.500-3.500 3-4.500 6-2'],['▮','M4 20h16M7 15l8-11 4 3-8 11H7z']];
const map=new Map(SET.flatMap(([k,d])=>k.split(' ').map(e=>[e,d])));
const rx=new RegExp('('+[...map.keys()].join('|')+')\\uFE0F?','gu'),has=new RegExp(rx.source,'u');
const NS='http://www.w3.org/2000/svg';
function icon(txt){
  const i=document.createElement('i'),s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path'),t=document.createElement('span');
  i.className='ic';s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',map.get(txt.replace('\uFE0F','')));
  s.appendChild(p);t.textContent=txt;i.append(s,t);return i; /* el carácter se conserva oculto para el código que lee el texto */
}
function text(n){
  const e=n.parentElement;
  if(e&&e.namespaceURI===NS&&has.test(n.data))return svgText(n);
  if(!e||!has.test(n.data)||e.closest('.ic,textarea,script,style,[contenteditable="true"]'))return;
  if(e.tagName==='OPTION'){if(e.hasAttribute('value'))n.data=n.data.replace(rx,'').trimStart();return}
  const f=document.createDocumentFragment();
  n.data.split(rx).forEach((part,k)=>{if(part)f.append(k%2?icon(part):part)});
  n.replaceWith(f);
}
/* texto SVG (nombres de grupo en la cronología): no admite <i>, así que el icono se dibuja al lado */
function svgText(n){
  const t=n.parentElement,label=t.closest('text');
  if(!label||t.closest('#world'))return;
  const d=map.get(n.data.match(rx)[0].replace('\uFE0F',''));
  n.data=n.data.replace(rx,'').trimStart();
  requestAnimationFrame(()=>{
    if(!label.isConnected)return;
    const box=t.getBBox(),size=parseFloat(getComputedStyle(label).fontSize)||14,p=document.createElementNS(NS,'path');
    p.setAttribute('d',d);
    p.setAttribute('transform',`translate(${box.x-size*1.25} ${box.y+(box.height-size)/2}) scale(${size/24})`);
    p.style.cssText=`fill:none;stroke:${label.style.fill||'currentColor'};stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round`;
    label.parentNode.appendChild(p);
  });
}
function attrs(e){for(const a of ['title','placeholder','aria-label','label']){const v=e.getAttribute(a);if(v&&has.test(v))e.setAttribute(a,v.replace(rx,'').trim())}}
function scan(n){
  if(n.nodeType===3)return text(n);
  if(n.nodeType!==1||n.classList?.contains('ic'))return;
  if(n.namespaceURI===NS){if(n.textContent&&has.test(n.textContent))[...n.childNodes].forEach(scan);return}
  attrs(n);[...n.childNodes].forEach(scan);
}
new MutationObserver(l=>l.forEach(m=>m.type==='childList'?m.addedNodes.forEach(scan):m.type==='attributes'?attrs(m.target):text(m.target)))
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
scan(document.body);
})();
