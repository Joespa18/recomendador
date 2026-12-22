const EST={p:['visto','incompleta','pendiente','abandonado','descartado'],l:['leído','en curso','pendiente','abandonado','descartado']};
const MOT=['No me gustó','No lo entendí','Mal momento','Lo retomaré'];
const KEY='biblioteca-v1', BACKUP_VERSION=1;let S,tab='d',lk='p',flt='todos',q='',dq='',ed=null,importPreview=null;
function load(){try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))return parsed}}catch(e){console.warn('No se pudo leer la biblioteca local.',e)}return []}
function notify(message,ok=true){let el=document.querySelector('#app-toast');if(!el){el=document.createElement('div');el.id='app-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}el.textContent=message;el.className=ok?'show':'show error';clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>el.classList.remove('show'),3200)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));const stamp=document.querySelector('#storage-status');if(stamp)stamp.textContent='Guardado en este dispositivo.';return true}catch(e){const stamp=document.querySelector('#storage-status');if(stamp)stamp.textContent='No se pudo guardar. Exporta una copia de seguridad.';console.error(e);notify('No se pudo guardar. Revisa el espacio disponible.',false);return false}}
function backupPayload(items=S){return {app:'recomendador',backupVersion:BACKUP_VERSION,appVersion:'0.6.5',exportedAt:new Date().toISOString(),records:items}}
function validateImport(value){const records=Array.isArray(value)?value:(value&&value.app==='recomendador'&&Array.isArray(value.records)?value.records:null);if(!records)throw new Error('Formato no reconocido. Se acepta una copia antigua (lista JSON) o una copia Recomendador v0.5.3.');if(!records.length)throw new Error('La copia no contiene registros.');const ids=new Set(),keys=new Set();for(let i=0;i<records.length;i++){const x=records[i];if(!x||typeof x!=='object'||!['p','l'].includes(x.k)||typeof x.t!=='string'||!x.t.trim())throw new Error(`Registro ${i+1}: falta un tipo válido o un título.`);if(x.n!=null&&(!Number.isFinite(Number(x.n))||Number(x.n)<0||Number(x.n)>10))throw new Error(`Registro ${i+1}: la nota debe estar entre 0 y 10.`);if(x.id!=null){if(ids.has(String(x.id)))throw new Error(`Hay IDs duplicados (${x.id}). No se importó nada.`);ids.add(String(x.id))}const key=x.k+'|'+x.t.trim().toLocaleLowerCase();if(keys.has(key))throw new Error(`Hay títulos duplicados: ${x.t}. No se importó nada.`);keys.add(key)}return records.map((x,i)=>({...x,id:x.id!=null&&Number.isInteger(Number(x.id))?Number(x.id):i+1}))}
function exportBackup(){const blob=new Blob([JSON.stringify(backupPayload(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`recomendador-respaldo-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);$('#bk').value=JSON.stringify(backupPayload(),null,2);$('#bm').textContent=`Copia preparada: ${S.length} registros. También puedes guardar el archivo descargado.`}
S=load();
// Migración conservadora: una película antigua marcada «en curso» pasa a «incompleta».
S.forEach(x=>{if(x.k==='p'&&x.e==='en curso')x.e='incompleta'});
const TN={fi:'filosofía',ex:'existencial',ps:'psicología',cf:'ciencia ficción',di:'distopía',ru:'literatura rusa',rm:'realismo mágico',th:'thriller',fa:'fantasía',co:'contemplativo',hu:'drama humano',an:'animación',do:'documental',au:'desarrollo personal',ne:'negocios y datos',ja:'Japón',te:'terror',hi:'histórica',es:'espiritualidad',ci:'divulgación científica'};
const CAT=`l|c|La náusea|Jean-Paul Sartre|ex fi
l|c|Pedro Páramo|Juan Rulfo|rm
l|c|1984|George Orwell|di
l|c|Fahrenheit 451|Ray Bradbury|di cf
l|c|Ficciones|Jorge Luis Borges|fi fa
l|c|La muerte de Iván Ilich|León Tolstói|ru ex
l|c|Siddhartha|Hermann Hesse|fi es
l|c|Demian|Hermann Hesse|ps fi
l|c|Meditaciones|Marco Aurelio|fi au
l|c|Ensayo sobre la ceguera|José Saramago|di ex
l|c|Solaris|Stanisław Lem|cf fi
l|c|El idiota|Fiódor Dostoievski|ru ps
l|c|Kokoro|Natsume Sōseki|ja ex
l|c|Cosmos|Carl Sagan|ci fi
l|j|Stoner|John Williams|hu co
l|j|Pequeñas cosas como estas|Claire Keegan|hu co
l|j|Klara y el sol|Kazuo Ishiguro|cf co
l|j|Los restos del día|Kazuo Ishiguro|co hu
l|j|La hora de la estrella|Clarice Lispector|ex hu
l|j|Sostiene Pereira|Antonio Tabucchi|hi hu
l|j|El hombre que confundió a su mujer con un sombrero|Oliver Sacks|ci ps
p|c|Stalker|Andréi Tarkovski|cf co fi
p|c|Vivir (Ikiru)|Akira Kurosawa|ex hu ja
p|c|Cuentos de Tokio|Yasujirō Ozu|co hu ja
p|c|El séptimo sello|Ingmar Bergman|ex fi
p|c|Fresas salvajes|Ingmar Bergman|co ex hu
p|c|Blade Runner|Ridley Scott|cf fi di
p|c|2001: Odisea del espacio|Stanley Kubrick|cf co fi
p|c|Taxi Driver|Martin Scorsese|th ps
p|c|Ladrón de bicicletas|Vittorio De Sica|hu
p|c|La naranja mecánica|Stanley Kubrick|di ps
p|c|Rashomon|Akira Kurosawa|ja th fi
p|j|Paterson|Jim Jarmusch|co hu
p|j|Un asunto de familia|Hirokazu Kore-eda|hu ja
p|j|After Life|Hirokazu Kore-eda|co ex ja
p|j|El niño y la garza|Hayao Miyazaki|an ja fa
p|j|Anomalisa|Charlie Kaufman|an ex ps
p|j|Perdidos en Tokio|Sofia Coppola|co hu ja
p|j|Dersu Uzala|Akira Kurosawa|co hu ja
p|j|Man on Wire|James Marsh|do hi`.split('\n');
const DESC={lista:'Tus pendientes, ordenados por afinidad con lo que mejor puntúas.',clasicos:'Obras muy valoradas que aún no están en tu biblioteca.',joyas:'Menos conocidas, con alta afinidad con tu perfil.',explorar:'Temas que aún no has puntuado, conectados con lo que sí te gusta.'};
const MODES=[['lista','De tu lista'],['clasicos','Clásicos'],['joyas','Joyas'],['explorar','Explorar']];
let rk='p',rm='lista';
const cmp=(a,b)=>{const ra=a.e===EST[a.k][0],rb=b.e===EST[b.k][0];if(ra!==rb)return ra?-1:1;if(ra)return (b.n||0)-(a.n||0);return EST[a.k].indexOf(a.e)-EST[b.k].indexOf(b.e)};
function prof(){const w={};S.filter(x=>x.e===EST[x.k][0]&&x.n&&x.g).forEach(x=>x.g.split(' ').forEach(g=>{(w[g]=w[g]||[]).push(x.n)}));const r={};for(const g in w){const v=w[g];r[g]={s:(v.reduce((a,b)=>a+b,0)-7*v.length)/(v.length+1)}}return r}
function reco(){
 const R=prof(),seen=new Set(S.map(x=>x.k+'|'+x.t));
 const CA=CAT.map((l,i)=>{const a=l.split('|');return{k:a[0],f:a[1],t:a[2],o:a[3],g:a[4],i}}).filter(x=>x.k===rk&&!seen.has(x.k+'|'+x.t));
 const mine=S.filter(x=>x.k===rk&&x.e==='pendiente'&&x.g);
 let pool=rm==='lista'?mine:rm==='clasicos'?CA.filter(x=>x.f==='c'):rm==='joyas'?CA.filter(x=>x.f==='j'):[...CA,...mine];
 const sc=x=>{const g=x.g.split(' ');return g.reduce((a,t)=>a+(R[t]?R[t].s:0),0)/Math.sqrt(g.length)};
 const nw=x=>x.g.split(' ').filter(t=>!R[t]);
 if(rm==='explorar')pool=pool.filter(x=>nw(x).length&&sc(x)>=0);
 const rank=x=>rm==='explorar'?nw(x).length+sc(x)*.3:sc(x);
 pool=pool.map(x=>({x,s:sc(x),r:rank(x)})).sort((a,b)=>b.r-a.r).slice(0,8);
 const btn=(a,k,v)=>`<button class="chip${v===a[0]?' on':''}" data-${k}="${a[0]}">${a[1]}</button>`;
 return `<div class="chips">${[['p','Películas'],['l','Libros']].map(a=>btn(a,'rk',rk)).join('')}</div><div class="chips">${MODES.map(a=>btn(a,'rm',rm)).join('')}</div><p class="mu">${DESC[rm]} El porcentaje indica afinidad con tus notas (películas y libros se leen juntos).</p>`+(pool.map(r=>{const x=r.x,p=Math.max(1,Math.min(99,Math.round(50+r.s*12)));return `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(x.t)}</b><span class="bd n">${p}%</span></div><small class="mu">${esc(x.o)}</small>${x.i!=null?`<button class="chip" data-ad="${x.i}">+ A pendientes</button>`:''}</div>`}).join('')||'<p class="mu">Aún no hay sugerencias para este modo.</p>');
}
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fn=n=>n?String(n).replace('.',','):'–';
function render(){
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const m=$('#main');
 if(tab==='a'){m.innerHTML=ahora();return}
 if(tab==='r'){m.innerHTML=reco();return}
 if(tab==='s'){m.innerHTML=stats();return}
 const L=S.filter(x=>x.k===lk);
 const ch=['todos',...EST[lk],'confirmar'].map(f=>{const n=f==='todos'?L.length:f==='confirmar'?L.filter(x=>x.c).length:L.filter(x=>x.e===f).length;return `<button class="chip${flt===f?' on':''}" data-f="${f}">${f==='confirmar'?'por confirmar':f} ${n}</button>`}).join('');
 m.innerHTML=`<div class="chips">${[['p','Películas'],['l','Libros']].map(a=>`<button class="chip${lk===a[0]?' on':''}" data-lk="${a[0]}">${a[1]}</button>`).join('')}</div><input id="q" placeholder="Buscar…" value="${esc(q)}"><div class="chips">${ch}</div><div id="ls"></div><button class="fab" id="add">+ Agregar</button>`;
 list();
}
function list(){
 const L=S.filter(x=>x.k===tab&&(flt==='todos'||(flt==='confirmar'?x.c:x.e===flt))&&(x.t+' '+x.o).toLowerCase().includes(q.toLowerCase())).sort(cmp);
 $('#ls').innerHTML=L.map(x=>`<div class="row" data-id="${x.id}"><div><b>${esc(x.t)}</b><small>${esc(x.o)}${x.f?' · '+esc(x.f):''}${x.c?' · ⚠ '+esc(x.c):''}</small></div><span class="bd${x.n?' n':''}">${x.n?fn(x.n):esc(x.e)}</span></div>`).join('')||'<p class="mu">Sin resultados.</p>';
}
function openSheet(){const host=$('#sh'),panel=host.querySelector('.pn');if(panel&&!panel.querySelector('#sh-close')){const close=document.createElement('button');close.id='sh-close';close.type='button';close.className='sheet-close';close.setAttribute('aria-label','Cerrar formulario');close.title='Cerrar';close.textContent='×';panel.appendChild(close)}host.hidden=false}
function sheet(){
 const x=ed,k=x.k,E=EST[k];
 $('#sh').innerHTML=`<div class="pn"><h3>${x.id?'Editar':'Nuevo'} ${k==='p'?'película':'libro'}</h3>
 <label>${k==='p'?'Título en español':'Título'}<input data-i="t" value="${esc(x.t)}"></label>
 <label>${k==='p'?'Título original':'Autor'}<input data-i="o" value="${esc(x.o)}"></label>
 <label>Tipo<input data-i="f" value="${esc(x.f)}"></label>
 <label>Estado<select data-i="e">${E.map(s=>`<option${s===x.e?' selected':''}>${s}</option>`).join('')}</select></label>
 <label>Nota</label><div class="nb">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-n="${n}" class="${Math.floor(x.n)===n?'on':''}">${n}</button>`).join('')}</div>
 <label>Nota exacta (por ejemplo 8,5)<input data-i="n" type="number" step="0.5" min="1" max="10" value="${x.n||''}"></label>
 ${x.e==='abandonado'||x.e==='incompleta'?`<label>Motivo<input data-i="m" list="ml" value="${esc(x.m)}"><datalist id="ml">${MOT.map(s=>`<option value="${s}">`).join('')}</datalist></label>`:''}
 <label>Por confirmar (borra el texto cuando lo verifiques)<input data-i="c" value="${esc(x.c)}"></label>
 <div class="ac"><button id="sv">${x.id?'Guardar':'Agregar'}</button><button id="cx" class="g">Cancelar</button>${x.id?'<button id="dl" class="g">Eliminar</button>':''}</div></div>`;
 openSheet();
}
function stats(){
 const cards=['p','l'].map(k=>{
  const L=S.filter(x=>x.k===k),R=L.filter(x=>x.e===EST[k][0]&&x.n);
  const avg=R.length?fn((R.reduce((a,x)=>a+x.n,0)/R.length).toFixed(1)):'–';
  const dist=[...Array(10)].map((_,i)=>R.filter(x=>Math.min(10,Math.floor(x.n))===i+1).length),mx=Math.max(1,...dist);
  const top=[...R].sort((a,b)=>b.n-a.n).slice(0,5);
  let au='';
  if(k==='l'){const g={};R.forEach(x=>{if(x.o)(g[x.o]=g[x.o]||[]).push(x.n)});
   au=Object.entries(g).filter(e=>e[1].length>1).map(e=>[e[0],e[1].reduce((s,n)=>s+n,0)/e[1].length,e[1].length]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(e=>`<li>${esc(e[0])} <span class="mu">${fn(e[1].toFixed(1))} · ${e[2]} libros</span></li>`).join('');
   au=au?`<h4>Autores mejor puntuados</h4><ol>${au}</ol>`:''}
  return `<section class="card"><h3>${k==='p'?'Películas':'Libros'}</h3><p>${L.length} en total · ${L.filter(x=>x.e===EST[k][0]).length} ${k==='p'?'vistas':'leídos'} · ${L.filter(x=>x.e==='pendiente').length} pendientes · ${L.filter(x=>x.e==='abandonado').length} abandonados</p><p>Nota promedio: <b>${avg}</b> (${R.length} con nota)</p>${dist.map((c,i)=>`<div class="bar"><span>${i+1}</span><div><i style="width:${c/mx*100}%"></i></div><em>${c}</em></div>`).join('')}<h4>Mejor puntuados</h4><ol>${top.map(x=>`<li>${esc(x.t)} <span class="mu">${fn(x.n)}</span></li>`).join('')}</ol>${au}</section>`}).join('');
 return `<section class="card"><h3>Acerca de Recomendador</h3><p>Versión <b>0.6.5</b></p></section>`+cards+`<section class="card"><h3>Datos y copia de seguridad</h3><p class="mu">La biblioteca se guarda en este navegador. Descarga periódicamente una copia JSON y consérvala fuera del dispositivo. La importación primero valida y previsualiza; no reemplaza tus datos sin una segunda confirmación.</p><p id="storage-status" class="mu">Guardado en este dispositivo.</p><textarea id="bk" placeholder="También puedes pegar aquí una copia JSON para revisarla antes de importar."></textarea><div class="ac"><button id="ex">Exportar JSON</button><button id="im" class="g">Revisar importación</button></div><p id="bm" class="mu" aria-live="polite"></p></section>`;
}
S.forEach(x=>{x.p=x.p||0;x.ot=x.ot||'';x.like=!!x.like});
{const q=S.filter(x=>x.k==='p'&&x.e==='pendiente'&&x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p);q.slice(3).forEach(x=>x.p=0);}
// Límite de seguridad: conservar solo las tres primeras posiciones de cola por películas.
{const q=S.filter(x=>x.k==='p'&&x.e==='pendiente'&&x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p);q.slice(3).forEach(x=>x.p=0);}
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const fd=d=>new Date(d+'T00:00').toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric'});
const isoToCL=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v.slice(8,10)+'-'+v.slice(5,7)+'-'+v.slice(0,4):(v||'');
const clToISO=v=>{const m=/^(\d{2})-(\d{2})-(\d{4})$/.exec((v||'').trim());if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1]);return d.getFullYear()===+m[3]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[1]?m[3]+'-'+m[2]+'-'+m[1]:null};
const dateValid=v=>!v||/^\d{4}-\d{2}-\d{2}$/.test(v)&&!!clToISO(isoToCL(v));
const mxp=()=>Math.max(0,...S.map(x=>x.p||0));
const main=x=>x.originalTitle||x.ot||x.t;
const line2=x=>[x.k==='l'?(x.author||x.o):(x.director||''),x.year||''].filter(Boolean).join(' · ');
const gen=x=>x.genresText||((x.g||'').split(' ').filter(Boolean).map(t=>TN[t]).join(' · '));
const brief=x=>x.overview||x.description||'';
const rev=x=>'';
const ico=x=>x.k==='p'?'🎬 ':'📖 ';
const ni=i=>{const a=CAT[i].split('|'),k=a[0];return{id:Math.max(0,...S.map(x=>x.id))+1,k,t:a[2],o:k==='l'?a[3]:'',ot:'',f:k==='p'?'película':'libro',e:'pendiente',n:0,m:'',c:'',g:a[4],p:0}};
function stamp(x){const t=today();if(x.e==='en curso')x.d1=x.d1||t;else x.d2=x.d2||t}
function rateSheet(id){
 const x=S.find(v=>v.id==id);if(!x)return;finishRating=null;
 $('#sh').innerHTML='<div class="pn"><h3>'+esc(main(x))+'</h3><p class="mu">'+(x.k==='p'?'¿Cuándo la viste?':'¿Cuándo lo leíste?')+' La nota es obligatoria; el comentario es opcional.</p><label>Fecha<input id="finish-date" type="date" value="'+(x.d2||today())+'"></label><label>Nota (obligatoria)</label><div class="nb">'+[1,2,3,4,5,6,7,8,9,10].map(n=>'<button data-finish-rating="'+n+'" class="'+(Number(x.n)===n?'on':'')+'">'+n+'</button>').join('')+'</div><label>Comentario (opcional)<textarea id="finish-comment">'+esc(x.comment||'')+'</textarea></label><div class="ac"><button id="finish-save" data-finish-id="'+id+'">Guardar</button><button class="g" id="cx">Cancelar</button></div></div>';
 openSheet();
}
function abSheet(id){const x=S.find(v=>v.id==id);$('#sh').innerHTML=`<div class='pn'><h3>${esc(main(x))}</h3><p class='mu'>¿Por qué lo dejas?</p>${MOT.map(m=>`<button class='chip' style='display:block;width:100%;margin-bottom:8px;padding:12px' data-mo='${m}' data-id='${id}'>${m}</button>`).join('')}<div class='ac'><button class='g' id='cx'>Cancelar</button></div></div>`;openSheet()}
const row=x=>`<div class='row' data-id='${x.id}'><div><b>${esc(main(x))}</b><small>${esc(line2(x))}</small><small>${esc(gen(x))}${x.c?' · ⚠ '+esc(x.c):''}</small></div><span class='bd${x.n?' n':''}' data-rate='${x.id}'>${x.n?fn(x.n):x.e===EST[x.k][0]?'+ nota':esc(x.e)}</span></div>`;
function list(){
 const L=S.filter(x=>x.k===lk&&(flt==='todos'||(flt==='confirmar'?x.c:x.e===flt))&&(x.t+' '+x.o+' '+(x.ot||'')).toLowerCase().includes(q.toLowerCase())).sort(cmp);
 $('#ls').innerHTML=L.map(row).join('')||'<p class="mu">Sin resultados.</p>';
}
function normWorkTitle(v){return String(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLocaleLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function findDuplicate(work){const keys=[work.t,work.ot,work.originalTitle,work.localizedTitle].map(normWorkTitle).filter(Boolean);return S.find(x=>x.k===work.k&&x.id!==work.id&&[x.t,x.ot,x.originalTitle,x.localizedTitle].some(v=>keys.includes(normWorkTitle(v))))}
function sheet(){
 const x=ed,k=x.k;
 if(!x.id){
  $('#sh').innerHTML='<div class="pn"><h3>Nueva '+(k==='p'?'película':'lectura')+'</h3><label>Título<input data-meta-search data-i="t" value="'+esc(x.t)+'" placeholder="Escribe el título" autocomplete="off"></label><div id="meta-results" class="meta-results"><p class="mu">Puedes guardar solo el título; seleccionar una coincidencia es opcional.</p></div><details class="creator-search"><summary>Buscar por autor o director (opcional)</summary><input data-person-search placeholder="Nombre del autor o director" autocomplete="off"><div id="person-results" class="meta-results"></div></details><div class="ac"><button id="sv">Agregar</button><button id="cx" class="g">Cancelar</button></div></div>';
 } else {
  const E=EST[k];
  $('#sh').innerHTML='<div class="pn"><h3>Editar '+(k==='p'?'película':'libro')+'</h3><label>Título<input data-i="t" value="'+esc(x.t)+'"></label><label>'+(k==='p'?'Título original':'Autor')+'<input data-i="o" value="'+esc(x.o)+'"></label><label>Estado<select data-i="e">'+E.map(v=>'<option'+(v===x.e?' selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Nota (opcional)<input data-i="n" type="text" inputmode="decimal" value="'+esc(x.n||'')+'"></label><label>Comentario (opcional)<textarea data-i="comment">'+esc(x.comment||'')+'</textarea></label><div class="ac"><button id="sv">Guardar</button><button id="cx" class="g">Cancelar</button><button id="dl" class="g">Eliminar</button></div></div>';
 }
 openSheet();
}
function prof(){const w={},now=Date.now();
 S.filter(x=>x.e===EST[x.k][0]&&x.n&&x.g).forEach(x=>{const d=x.d2?(now-new Date(x.d2))/864e5:9999,wt=1+Math.exp(-d/120);x.g.split(' ').forEach(g=>{const a=w[g]=w[g]||{s:0,w:0};a.s+=wt*(x.n-7);a.w+=wt})});
 const r={};for(const g in w)r[g]={s:w[g].s/(w[g].w+1)};return r}
function affinityPercent(x){
 const tags=(x.g||'').split(' ').filter(Boolean);
 if(!tags.length)return null;
 const R=prof(),score=tags.reduce((sum,t)=>sum+(R[t]?R[t].s:0),0)/Math.sqrt(tags.length);
 return Math.max(1,Math.min(99,Math.round(50+score*12+(x.like?10:0))));
}
function recs(k,mode,n){
 const R=prof(),seen=new Set(S.map(x=>x.k+'|'+x.t));
 const CA=CAT.map((l,i)=>{const a=l.split('|');return{k:a[0],f:a[1],t:a[2],o:a[3],g:a[4],i}}).filter(x=>x.k===k&&!seen.has(x.k+'|'+x.t));
 const mine=S.filter(x=>x.k===k&&x.e==='pendiente'&&x.g&&!(x.p>0));
 let pool=mode==='lista'?mine:mode==='clasicos'?CA.filter(x=>x.f==='c'):mode==='joyas'?CA.filter(x=>x.f==='j'):[...CA,...mine];
 const sc=x=>{const g=x.g.split(' ');return g.reduce((a,t)=>a+(R[t]?R[t].s:0),0)/Math.sqrt(g.length)},nw=x=>x.g.split(' ').filter(t=>!R[t]);
 if(mode==='explorar')pool=pool.filter(x=>nw(x).length&&sc(x)>=0);
 return pool.map(x=>({x,s:sc(x),r:mode==='explorar'?nw(x).length+sc(x)*.3:sc(x)})).sort((a,b)=>b.r-a.r).slice(0,n||8);
}
const rc=r=>{const x=r.x,p=Math.max(1,Math.min(99,Math.round(50+r.s*12))),v=rev(x),c=x.i!=null;return `<div class='card'><div class='top'><div><b>${ico(x)}${esc(main(x))}</b><small>${esc(line2(x))}</small></div><div class='affinity-stack'><span class='bd n'>${p}%</span><button class='heart-btn' ${c?`data-interest-cat='${x.i}'`:`data-interest='${x.id}'`} aria-label='Me interesa' aria-pressed='false'>♡</button></div></div><small>${esc(gen(x))}</small>${brief(x)?`<p class='suggestion-overview'>${esc(brief(x))}</p>`:''}${v?`<p>${esc(v)}</p>`:''}<div class='ac'>${x.i!=null?`<button data-qc='${x.i}'>A mi cola</button><button class='g' data-seen='${x.i}'>Ya lo conozco</button>`:`<button data-qs='${x.id}'>A mi cola</button><button class='g' data-rate='${x.id}'>Ya lo conozco</button>`}</div></div>`};
function reco(){const b=(a,k,v)=>`<button class='chip${v===a[0]?' on':''}' data-${k}='${a[0]}'>${a[1]}</button>`;
 return `<div class='chips'>${[['p','Películas'],['l','Libros']].map(a=>b(a,'rk',rk)).join('')}</div><div class='chips'>${MODES.map(a=>b(a,'rm',rm)).join('')}</div><p class='mu'>Recomendaciones según tus preferencias.</p>`+(recs(rk,rm).map(rc).join('')||'<p class="mu">Aún no hay sugerencias para este modo.</p>')}
function ahora(){
 const cur=S.filter(x=>x.e==='en curso'),Q=S.filter(x=>x.e==='pendiente'&&x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p),sg=[...recs('p','todo',2),...recs('l','todo',2)];
 return `<h3>En curso</h3>`+(cur.map(x=>`<div class='card'><b>${ico(x)}${esc(main(x))}</b><small>${esc(line2(x))}</small>${x.d1?`<small>Desde el ${fd(x.d1)}</small>`:''}<div class='ac'><button data-rate='${x.id}'>Terminé</button><button class='g' data-ab='${x.id}'>Abandonar</button><button class='g' data-ed='${x.id}'>Editar</button></div></div>`).join('')||'<p class="mu">Nada en curso ahora. Empieza algo de tu cola.</p>')
 +`<h3>Mi cola</h3>`+(Q.map((x,i)=>`<div class='card'><b>${i+1}. ${ico(x)}${esc(main(x))}</b><small>${esc(line2(x))}</small><div class='ac'><button data-st='${x.id}'>Empezar</button><button class='g' data-up='${x.id}'>↑</button><button class='g' data-dn='${x.id}'>↓</button><button class='g' data-dq='${x.id}'>Quitar</button><button class='g' data-next='${x.id}'>Elegir próxima</button></div></div>`).join('')||'<p class="mu">Tu cola está vacía. Agrega títulos desde Recomendar.</p>')
 +`<h3>Sugeridas para ti</h3>`+sg.map(rc).join('');
}
function timeline(){const ev=[];S.forEach(x=>{if(x.d1)ev.push([x.d1,'Empezaste',x]);if(x.d2)ev.push([x.d2,x.e===EST[x.k][0]?'Terminaste':x.e==='abandonado'?'Abandonaste':'Dejaste incompleto',x])});
 ev.sort((a,b)=>b[0].localeCompare(a[0]));
 return `<section class='card'><h3>Línea de tiempo</h3>`+(ev.slice(0,15).map(e=>`<p><span class='mu'>${fd(e[0])}</span> · ${e[1]} <b>${esc(main(e[2]))}</b>${e[1]==='Terminaste'&&e[2].n?' ('+fn(e[2].n)+')':''}</p>`).join('')||'<p class="mu">Aún sin fechas. Se llenará cuando empieces o termines títulos.</p>')+`</section>`}
const _s0=stats;stats=()=>timeline()+_s0();
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-rate],[data-rt],[data-next],[data-next-cat],[data-next-remove],[data-ab],[data-mo],[data-st],[data-up],[data-dn],[data-dq],[data-qs],[data-qc],[data-sc],[data-live-add],[data-seen],[data-ed],[data-tg],[data-lk],[data-n],#sv,#qq');
 if(!t)return;
 const d=t.dataset,g=id=>S.find(v=>v.id==id);let h=1;
 if(d.rate)rateSheet(d.rate);
 else if(d.rt!=null){const x=g(d.id);x.n=+d.rt;if(x.n&&x.e!==EST[x.k][0]){x.e=EST[x.k][0];x.p=0;stamp(x)}if(save()){notify('✓ Nota actualizada');$('#sh').hidden=true;render()}}
 else if(d.ab)abSheet(d.ab);
 else if(d.mo){const x=g(d.id);if(d.mo==='Lo retomaré'){x.e='pendiente';x.m=d.mo;x.p=0}else{x.e='abandonado';x.m=d.mo;x.p=0;x.d2=today()}if(save()){notify('✓ Estado actualizado');$('#sh').hidden=true;render()}}
 else if(d.st){const x=g(d.st);x.e='en curso';x.p=0;x.d1=today();if(save()){render();notify('✓ '+main(x)+' en curso')}}
 else if(d.next){const chosen=g(d.next),old=S.find(x=>x.k===chosen.k&&x.nextPick);if(old&&old.id!==chosen.id){old.nextPick=false;old.p=0;}chosen.p=0;chosen.nextPick=true;if(save()){render();notify('✓ Próxima selección actualizada')}}
 else if(d.nextCat!=null){const chosen=ni(d.nextCat),old=S.find(x=>x.k==='p'&&x.nextPick);if(old){old.nextPick=false;old.p=0;}chosen.p=0;chosen.nextPick=true;S.push(chosen);if(save()){render();notify('✓ Próxima película seleccionada')}}
 else if(d.nextRemove){const x=g(d.nextRemove);x.nextPick=false;x.p=0;if(save()){render();notify('✓ Se quitó la próxima selección')}}
 else if(d.up||d.dn){const id=d.up||d.dn,Q=S.filter(x=>x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p),i=Q.findIndex(x=>x.id==id),j=i+(d.up?-1:1);if(Q[j]){const a=Q[i].p;Q[i].p=Q[j].p;Q[j].p=a}if(save()){render();notify('✓ Orden de la cola actualizada')}}
 else if(d.dq){const x=g(d.dq);x.p=0;if(save()){render();notify('✓ '+main(x)+' quitado de la cola')}}
 else if(d.qs){const x=g(d.qs);const Q=S.filter(v=>v.k==='p'&&v.e==='pendiente'&&v.p>0&&!v.nextPick).sort((a,b)=>a.p-b.p);if(x.k==='p'&&Q.length>=3)Q[Q.length-1].p=0;x.p=mxp()+1;if(save()){render();notify('✓ '+main(x)+' agregado a la cola')}}
 else if(d.qc!=null){const Q=S.filter(v=>v.k==='p'&&v.e==='pendiente'&&v.p>0&&!v.nextPick).sort((a,b)=>a.p-b.p);if(Q.length>=3)Q[Q.length-1].p=0;const x={...ni(d.qc),p:mxp()+1};S.push(x);if(save()){render();notify('✓ '+main(x)+' agregado a la cola')}}
 else if(d.sc!=null){const x=ni(d.sc);x.p=0;S.push(x);if(save()){render();notify('✓ '+main(x)+' agregado a sugerencias')}}
 else if(d.liveAdd!=null){const item=discoverItems[Number(t.dataset.liveAddIndex)];if(item){let x=S.find(v=>v.k==='p'&&(String(v.providerId||'')===String(item.id)||normTitle(v.t)===normTitle(item.original)||normTitle(v.t)===normTitle(item.title)));if(!x){x={id:Math.max(0,...S.map(v=>Number(v.id)||0))+1,k:'p',t:item.original||item.title,o:item.original||item.title,ot:'',originalTitle:item.original||item.title,localizedTitle:item.title!==item.original?item.title:'',f:'película',e:'pendiente',n:0,m:'',c:'',g:genreIdsToTags(item.genreIds||[]),genresText:item.genres||'',year:item.year||'',overview:item.overview||'',provider:'tmdb',providerId:String(item.id),p:0,like:false,suggestion:true};S.push(x)}const action=t.dataset.liveAdd;if(action==='next'){const old=S.find(v=>v.k==='p'&&v.nextPick);if(old&&old.id!==x.id){old.nextPick=false;old.p=0}x.p=0;x.nextPick=true}else if(action==='queue'){x.nextPick=false;const Q=S.filter(v=>v.k==='p'&&v.e==='pendiente'&&v.p>0&&!v.nextPick&&v.id!==x.id).sort((a,b)=>a.p-b.p);if(Q.length>=3)Q[Q.length-1].p=0;x.p=mxp()+1}else{x.nextPick=false;x.p=0;x.suggestion=true}if(save())notify(action==='next'?'✓ Próxima película seleccionada':action==='queue'?'✓ Película agregada a la cola':'✓ Película agregada a sugerencias');render();if(dq.trim())scheduleDiscoverSearch(dq,lk)}}
 else if(d.seen!=null){const n=ni(d.seen);delete n.id;ed={...n,e:EST[n.k][0]};sheet()}
 else if(d.ed){ed={...g(d.ed)};sheet()}
 else if(d.tg){const a=(ed.g||'').split(' ').filter(Boolean),i=a.indexOf(d.tg);if(i<0)a.push(d.tg);else a.splice(i,1);ed.g=a.join(' ');sheet()}
 else if(d.n){ed.n=+d.n;sheet()}
 else if(d.lk){lk=d.lk;flt='todos';q='';dq='';render()}
 else if(t.id==='qq'){ed.p=ed.p>0?0:mxp()+1;sheet()}
 else if(t.id==='sv'){const nRaw=String(ed.n??'').trim().replace(',','.');const n=nRaw===''?0:Number(nRaw);if(!ed.t.trim()){t.textContent='Falta el título';h=1}else if(!ed.id&&findDuplicate(ed)){const duplicate=findDuplicate(ed);notify('Esta obra ya existe en tu biblioteca: '+(duplicate.t||ed.t),false);h=1}else if(!Number.isFinite(n)||n<0||n>10){t.textContent='La nota debe estar entre 0 y 10';h=1}else{let bad=false;for(const key of ['d1','d2']){const draft=ed['_'+key+'Draft'];if(draft!==undefined){const parsed=clToISO(draft);if(draft.trim()&&!parsed){bad=true;break}ed[key]=parsed||'';delete ed['_'+key+'Draft']}}if(ed.sameDate)ed.d2=ed.d1||'';if(bad||!dateValid(ed.d1)||!dateValid(ed.d2)){t.textContent='Usa fechas válidas en formato dd-mm-aaaa';h=1}else{ed.n=n;const o=S.find(v=>v.id===ed.id);if(!o||o.e!==ed.e)stamp(ed);h=0}}}
 else h=0;
 if(h){e.stopImmediatePropagation();e.preventDefault()}
},true);
CAT.push(...`l|c|La peste|Albert Camus|ex fi hi
l|c|Rayuela|Julio Cortázar|ex fi
l|c|Los detectives salvajes|Roberto Bolaño|ex hu
l|c|Matadero Cinco|Kurt Vonnegut|cf hu
l|c|El gran Gatsby|F. Scott Fitzgerald|hu
l|c|El guardián entre el centeno|J. D. Salinger|ps hu
l|c|Meridiano de sangre|Cormac McCarthy|hi ex
l|c|Rebelión en la granja|George Orwell|di
l|j|Bonsái|Alejandro Zambra|hu co
l|j|Austerlitz|W. G. Sebald|hi co ex
l|j|La tregua|Mario Benedetti|hu
l|j|La vegetariana|Han Kang|ps hu
l|j|Nocturno de Chile|Roberto Bolaño|ps hu
p|c|Cinema Paradiso|Giuseppe Tornatore|hu co
p|c|La vida de los otros|Florian Henckel von Donnersmarck|hi th hu
p|c|Pather Panchali|Satyajit Ray|hu co
p|c|El padrino|Francis Ford Coppola|hu th hi
p|c|Psicosis|Alfred Hitchcock|th ps
p|j|Ida|Paweł Pawlikowski|co hu hi
p|j|Leviatán|Andréi Zviaguíntsev|ex hu
p|j|Una separación|Asghar Farhadi|hu th
p|j|El secreto de sus ojos|Juan José Campanella|th hu
p|j|Machuca|Andrés Wood|hu hi
p|j|No|Pablo Larraín|hi hu
p|j|Roma|Alfonso Cuarón|co hu hi`.split('\n'));

const lab=(k,s)=>({visto:'Vistas',leído:'Leídos',abandonado:k==='p'?'Abandonadas':'Abandonados',pendiente:k==='p'?'Por ver':'Por leer',incompleta:'Incompletas',descartado:k==='p'?'Descartadas':'Descartados'})[s]||s;
function ntSheet(id){const x=S.find(v=>v.id==id);$('#sh').innerHTML=`<div class='pn'><h3>${esc(main(x))}</h3><p class='mu'>¿Cómo vas con él? Esta nota es provisional y ya ayuda a afinar tus sugerencias.</p><div class='nb'>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-ntv='${n}' data-id='${id}'>${n}</button>`).join('')}</div><div class='ac'><button class='g' id='cx'>Cancelar</button>${x.nt?`<button class='g' data-ntv='0' data-id='${id}'>Quitar</button>`:''}</div></div>`;openSheet()}
function prof(){const w={},now=Date.now();
 S.filter(x=>x.g).forEach(x=>{let v=null,wt=1;
  if(x.e===EST[x.k][0]&&x.n){v=x.n;const d=x.d2?(now-new Date(x.d2))/864e5:9999;wt=1+Math.exp(-d/120)}
  else if(x.e==='en curso'&&x.nt){v=x.nt;wt=1.8}
  else if(x.e==='descartado'){v=5;wt=.6}
  if(v==null)return;
  x.g.split(' ').forEach(g=>{const a=w[g]=w[g]||{s:0,w:0};a.s+=wt*(v-7);a.w+=wt})});
 const r={};for(const g in w)r[g]={s:w[g].s/(w[g].w+1)};return r}
function recs(k,mode,n){
 const R=prof(),seen=new Set(S.map(x=>x.k+'|'+x.t));
 const CA=CAT.map((l,i)=>{const a=l.split('|');return{k:a[0],f:a[1],t:a[2],o:a[3],g:a[4],i}}).filter(x=>x.k===k&&!seen.has(x.k+'|'+x.t));
 const mine=S.filter(x=>x.k===k&&x.e==='pendiente'&&(x.g||x.suggestion)&&!(x.p>0));
 let pool=mode==='lista'?mine:mode==='clasicos'?CA.filter(x=>x.f==='c'):mode==='joyas'?CA.filter(x=>x.f==='j'):[...CA,...mine];
 const tw={ja:.25},sc=x=>{const g=(x.g||'').split(' ').filter(Boolean);return g.length?g.reduce((a,t)=>a+(R[t]?R[t].s*(tw[t]||1):0),0)/Math.sqrt(g.length):0},nw=x=>(x.g||'').split(' ').filter(t=>!R[t]&&t!=='ja');
 if(mode==='explorar')pool=pool.filter(x=>nw(x).length&&sc(x)>=0);
 const o=pool.map(x=>({x,s:sc(x),r:mode==='explorar'?nw(x).length+sc(x)*.3:sc(x)})).sort((a,b)=>b.r-a.r),out=[],c={};
 for(const r of o){const g=r.x.g.split(' '),jp=g.includes('ja'),m1='m'+g[0];if(jp&&(c.ja||0)>=2)continue;if((c[m1]||0)>=3)continue;out.push(r);if(jp)c.ja=(c.ja||0)+1;c[m1]=(c[m1]||0)+1;if(out.length>=(n||8))break}
 return out;
}
const rc2=(r,index=0)=>{const x=r.x,p=Math.max(1,Math.min(99,Math.round(50+r.s*12+(x.like?10:0)))),c=x.i!=null,original=x.originalTitle||x.ot||x.t,localized=x.localizedTitle||'',person=x.k==='l'?(x.author||x.o):(x.director||x.o),year=x.year||'',genres=x.genresText||gen(x),overview=x.overview||x.description||'';return `<div class='card' data-suggest-title='${esc(x.t)}' data-suggest-kind='${x.k}'><div class='suggestion-number'>${index+1}.</div><div class='top'><div><b class='suggestion-original-title'>${esc(original)}</b><small class='suggestion-local-title'${localized&&localized!==original?'':' hidden'}>${esc(localized)}</small></div><div class='affinity-stack'><span class='bd n'>${p}%</span><button class='heart-btn${x.like?' on':''}' ${c?`data-interest-cat='${x.i}'`:`data-interest='${x.id}'`} aria-label='Me interesa' aria-pressed='${!!x.like}'>${x.like?'♥':'♡'}</button></div></div><small class='suggestion-person-year'>${esc([person,year].filter(Boolean).join(' · '))}</small><small class='suggestion-genres'>${esc(genres)}</small>${overview?`<details class='suggestion-details'><summary>Ver reseña</summary><p class='suggestion-overview'>${esc(overview)}</p></details>`:''}<div class='ac'><button ${c?`data-next-cat='${x.i}'`:`data-next='${x.id}'`}>Elegir próxima</button><button ${c?`data-qc='${x.i}'`:`data-qs='${x.id}'`}>A mi cola</button><button class='g' ${c?`data-sn='${x.i}'`:`data-rate='${x.id}'`}>${x.k==='p'?'Ya la vi':'Ya lo leí'}</button><button class='g' ${c?`data-nx='${x.i}'`:`data-dx='${x.id}'`}>Quitar</button></div></div>`};
function discoverSearch(k,query){
 const term=query.toLowerCase(),match=x=>[x.t,x.ot,x.originalTitle,x.localizedTitle,x.o,x.year,x.genresText].join(' ').toLowerCase().includes(term);
 const selected=S.find(x=>x.k===k&&x.e==='pendiente'&&x.nextPick&&match(x));
 const queued=S.filter(x=>x.k===k&&x.e==='pendiente'&&x.p>0&&!x.nextPick&&match(x));
 const added=S.filter(x=>x.k===k&&x.e==='pendiente'&&!x.p&&!x.nextPick&&match(x));
 const catalog=recs(k,'todo',CAT.length).map(r=>r.x).filter(match);
 const known=new Set([...queued,...added].map(x=>String(x.id)));
 const suggestions=catalog.filter(x=>x.i!=null||!known.has(String(x.id)));
 const card=(x,status,action)=>`<div class='card'><div class='top'><div><b>${esc(main(x))}</b><small>${esc(line2(x))}</small><small>${esc(gen(x))}</small></div>${status?'<span class="bd">'+status+'</span>':''}</div><div class='ac'>${action}</div></div>`;
 let out='';
 if(selected)out+='<h3>Próxima selección</h3>'+card(selected,'Próxima',`<button class='g' data-next-remove='${selected.id}'>Quitar</button>`);
 if(queued.length)out+='<h3>En tu cola</h3>'+queued.map(x=>card(x,'En cola',`<button data-next='${x.id}'>Elegir próxima</button><button class='g' data-dq='${x.id}'>Quitar</button>`)).join('');
 if(added.length)out+='<h3>En tu biblioteca</h3>'+added.map(x=>card(x,'Pendiente',`<button data-qs='${x.id}'>Agregar a cola</button>`)).join('');
 if(suggestions.length)out+='<h3>Sugerencias</h3>'+suggestions.slice(0,10).map(x=>card(x,'Sugerencia',x.i!=null?`<button data-next-cat='${x.i}'>Elegir próxima</button><button data-qc='${x.i}'>+ Cola</button><button class='g' data-sc='${x.i}'>+ Sugerencias</button>`:`<button data-qs='${x.id}'>+ Cola</button>`)).join('');
 out+=`<div id='discover-live-results' aria-live='polite'></div><h3>Agregar nuevo</h3><div class='card'><p>¿No aparece “${esc(query)}”?</p><div class='ac'><button data-add-query>+ Agregar “${esc(query)}”</button></div></div>`;
 return out;
}
function descubrir(){
 const k=lk,cur=k==='l'?S.filter(x=>x.k==='l'&&x.e==='en curso'):[],next=S.find(x=>x.k===k&&x.e==='pendiente'&&x.nextPick),Q=S.filter(x=>x.k===k&&x.e==='pendiente'&&x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p);
 const MD=[['lista','Tu lista'],['clasicos','Clásicos'],['joyas','Joyas'],['explorar','Explorar']];
 const current=cur.map(x=>`<div class='card'><div class='top'><div><b>${esc(main(x))}</b><small>${esc(line2(x))}</small></div>${affinityBadge(x)}</div>${x.d1?`<small>Desde el ${fd(x.d1)}</small>`:''}<div class='ac'><button class='g' data-nt='${x.id}'>${x.nt?'Mi nota por ahora: '+fn(x.nt):'+ Nota por ahora'}</button></div><div class='ac'><button data-rate='${x.id}'>Terminé</button><button class='g' data-ab='${x.id}'>Abandonar</button><button class='g' data-ed='${x.id}'>Editar</button></div></div>`).join('');
 const nextSection=`<h3>${k==='p'?'Mi próxima película':'Mi próxima lectura'}</h3>`+(next?`<div class='card next-card' data-suggest-title='${esc(next.t)}' data-suggest-kind='${next.k}'><div class='top'><div><b class='suggestion-original-title'>${esc(next.originalTitle||next.ot||next.t)}</b><small class='suggestion-local-title'${(next.localizedTitle||'')&&next.localizedTitle!==(next.originalTitle||next.ot||next.t)?'':' hidden'}>${esc(next.localizedTitle||'')}</small><small class='suggestion-person-year'>${esc(line2(next))}</small></div><div class='affinity-stack'>${affinityBadge(next)}<button class='heart-btn${next.like?' on':''}' data-interest='${next.id}' aria-label='Me interesa' aria-pressed='${!!next.like}'>${next.like?'♥':'♡'}</button></div></div><small class='suggestion-genres'>${esc(gen(next))}</small><div class='ac'>${k==='l'?`<button data-st='${next.id}'>Empezar a leer</button>`:''}<button class='g' data-rate='${next.id}'>${k==='p'?'Ya la vi':'Ya lo leí'}</button><button class='g' data-ed='${next.id}'>Editar</button><button class='g' data-next-remove='${next.id}'>Quitar</button></div></div>`:`<p class='mu'>Aún no tienes una ${k==='p'?'próxima película':'próxima lectura'} seleccionada.</p>`);
 const queue=`<h3>Cola completa</h3><p class='mu'>Ordena tus próximos títulos. El porcentaje combina tus preferencias y tu interés personal.</p>`+(Q.map((x,i)=>`<div class='card' data-suggest-title='${esc(x.t)}' data-suggest-kind='${x.k}'><div class='top'><div><b>${i+1}. <span class='suggestion-original-title'>${esc(x.originalTitle||x.ot||x.t)}</span></b><small class='suggestion-local-title'${(x.localizedTitle||'')&&x.localizedTitle!==(x.originalTitle||x.ot||x.t)?'':' hidden'}>${esc(x.localizedTitle||'')}</small><small class='suggestion-person-year'>${esc(line2(x))}</small></div><div class='affinity-stack'>${affinityBadge(x)}<button class='heart-btn${x.like?' on':''}' data-interest='${x.id}' aria-label='Me interesa' aria-pressed='${!!x.like}'>${x.like?'♥':'♡'}</button></div></div><small class='suggestion-genres'>${esc(gen(x))}</small><div class='ac'>${k==='p'?`<button data-next='${x.id}'>Elegir próxima</button>`:`<button data-st='${x.id}'>Empezar</button>`}<button class='g' data-rate='${x.id}'>${k==='p'?'Ya la vi':'Ya lo leí'}</button><button class='g' data-up='${x.id}' aria-label='Subir prioridad'>↑</button><button class='g' data-dn='${x.id}' aria-label='Bajar prioridad'>↓</button><button class='g' data-dq='${x.id}'>Quitar</button></div></div>`).join('')||'<p class="mu">Tu cola está vacía. Agrega títulos desde las sugerencias.</p>');
 return `<div class='discover-tools'><input id='dq' placeholder='${discoverMode==='director'?'Buscar director…':'Buscar películas…'}' value='${esc(dq)}' autocomplete='off'><button type='button' class='discover-clear' id='discover-clear' aria-label='Limpiar búsqueda' title='Volver a sugerencias'${dq.trim()||discoverMode!=='title'?'':' hidden'}>×</button><select id='discover-mode' aria-label='Buscar por' title='Buscar por'><option value='title'${discoverMode==='title'?' selected':''}>Título</option><option value='director'${discoverMode==='director'?' selected':''}>Director</option></select></div>`+(dq.trim()?discoverSearch(k,dq):((k==='l'?'<h3>En curso</h3>'+(current||'<p class="mu">No tienes lecturas en curso.</p>'):'')+nextSection+queue+`<h3>Sugerencias para ti</h3><div class='chips'>${MD.map(a=>`<button class='chip${rm===a[0]?' on':''}' data-rm='${a[0]}'>${a[1]}</button>`).join('')}</div><p class='mu'>Recomendaciones según tus preferencias.</p>`+`<div id='discover-results'>${recs(k,rm,10).map((r,i)=>rc2(r,i)).join('')||`<p class="mu">Sin sugerencias en este modo por ahora.</p>`}</div>`));
}

function affinityPercent(x){const tags=(x.g||'').split(' ').filter(Boolean);if(!tags.length)return x.suggestion?50+(x.like?10:0):null;const R=prof(),score=tags.reduce((sum,t)=>sum+(R[t]?R[t].s:0),0)/Math.sqrt(tags.length);return Math.max(1,Math.min(99,Math.round(50+score*12+(x.like?10:0))))}
const affinityBadge=x=>{const p=affinityPercent(x);return p==null?'<span class="bd">—</span>':`<span class="bd n">${p}%</span>`};
const cmp2=(a,b)=>a.e===EST[a.k][0]&&b.e===EST[b.k][0]?(b.n||0)-(a.n||0):(a.p>0?a.p:1e9)-(b.p>0?b.p:1e9);
const row2=x=>`<div class='row' data-id='${x.id}'><div><b>${esc(main(x))}</b><small>${esc(line2(x))}</small><small>${esc(gen(x))}${x.c?' · ⚠ '+esc(x.c):''}</small>${x.m&&(x.e==='abandonado'||x.e==='incompleta')?`<small>Motivo: ${esc(x.m)}</small>`:''}</div>${x.e==='pendiente'?`<span class='bd${x.p>0?' n':''}' ${x.p>0?`data-dq='${x.id}'`:`data-qs='${x.id}'`}>${x.p>0?'En cola ✓':'+ cola'}</span>`:x.e===EST[x.k][0]?`<span class='bd${x.n?' n':''}' data-rate='${x.id}'>${x.n?fn(x.n):'+ nota'}</span>`:`<span class='bd'>${esc(x.e)}</span>`}</div>`;
function list(){
 const f=flt==='todos'?EST[lk][0]:flt;
 const L=S.filter(x=>x.k===lk&&(f==='confirmar'?x.c:x.e===f)&&(x.t+' '+x.o+' '+(x.ot||'')).toLowerCase().includes(q.toLowerCase())).sort(cmp2);
 $('#ls').innerHTML=L.map(row2).join('')||'<p class="mu">Sin resultados.</p>';
}
function render(){
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const m=$('#main');
 if(tab==='s'){m.innerHTML=stats();return}
 const kc=`<div class='seg'>${[['p','🎬 Películas'],['l','📖 Libros']].map(a=>`<button class='${lk===a[0]?'on':''}' data-lk='${a[0]}'>${a[1]}</button>`).join('')}</div>`;
 if(tab==='d'){try{m.innerHTML=kc+descubrir();hydrateSuggestions()}catch(err){console.error('Error al renderizar Descubrir:',err);m.innerHTML=kc+`<section class='card'><h3>No se pudo cargar Descubrir</h3><p class='mu'>Se produjo un error al construir esta sección. Abre la consola del navegador (F12 → Console) y comparte el primer error rojo para corregirlo.</p><p class='mu'>Tus datos siguen guardados en este dispositivo.</p></section>`}return}
 const L=S.filter(x=>x.k===lk),f=flt==='todos'?EST[lk][0]:flt;
 const st=[EST[lk][0],'pendiente','confirmar','abandonado',...(lk==='p'?['incompleta']:[]),'descartado'];
 const ch=st.map(s=>{const n=s==='confirmar'?L.filter(x=>x.c).length:L.filter(x=>x.e===s).length;return `<button class='chip${f===s?' on':''}' data-f='${s}'>${s==='confirmar'?'Por confirmar':lab(lk,s)} ${n}</button>`}).join('');
 m.innerHTML=kc+`<button class='fab add-top' id='add'>+ Agregar ${lk==='p'?'película':'libro'}</button><input id='q' placeholder='Buscar en tu biblioteca…' value='${esc(q)}'><div class='chips'>${ch}</div><div id='ls'></div>`;
 list();
}
document.addEventListener('click',e=>{
 const interestCat=e.target.closest('[data-interest-cat]');if(interestCat){const n=ni(interestCat.dataset.interestCat);n.p=0;n.like=true;S.push(n);if(save()){render();notify('♥ Añadido a sugerencias')}e.stopImmediatePropagation();e.preventDefault();return}const interest=e.target.closest('[data-interest]');if(interest){const x=S.find(v=>v.id==interest.dataset.interest);if(x){x.like=!x.like;if(save()){render();notify(x.like?'♥ Añadido a Me interesa':'Me interesa desactivado')}}e.stopImmediatePropagation();e.preventDefault();return}
 const t=e.target.closest('[data-nt],[data-ntv],[data-sn],[data-nx],[data-dx]');if(!t)return;
 const d=t.dataset,g=id=>S.find(v=>v.id==id);
 if(d.nt)ntSheet(d.nt);
 else if(d.ntv!=null){const x=g(d.id);x.nt=+d.ntv;save();$('#sh').hidden=true;render()}
 else if(d.sn!=null){const n=ni(d.sn);n.e=EST[n.k][0];n.d2=today();S.push(n);if(save()){render();notify('✓ Obra registrada');rateSheet(n.id)}}
 else if(d.nx!=null){const n=ni(d.nx);n.e='descartado';S.push(n);if(save()){render();notify('✓ Obra descartada')}}
 else if(d.dx){const x=g(d.dx);x.e='descartado';x.p=0;if(save()){render();notify('✓ Obra descartada')}}
 e.stopImmediatePropagation();e.preventDefault();
},true);
const MOVIE_SEARCH_PROXY='https://recomendador-tmdb.joespa18.workers.dev';
let metaTimer=null,metaSeq=0,metaItems=[];
let personTimer=null,personSeq=0,personItems=[];
let discoverTimer=null,discoverSeq=0,discoverItems=[];
let discoverMode='title',selectedDirector=null;
async function personSearch(kind,query){
 if(kind==='l'){const r=await fetch('https://openlibrary.org/search/authors.json?q='+encodeURIComponent(query)+'&limit=8');if(!r.ok)throw Error('Open Library no disponible');const d=await r.json();return (d.docs||[]).map(x=>({id:x.key,name:x.name,role:'Autor',works:x.work_count||0,provider:'openlibrary'}));}
 const r=await fetch(MOVIE_SEARCH_PROXY.replace(/\/$/,'')+'/search/person?query='+encodeURIComponent(query));if(!r.ok)throw Error('TMDB no disponible');const d=await r.json();return (d.results||[]).slice(0,8).map(x=>({id:String(x.id),name:x.name,role:x.known_for_department||'Persona',works:(x.known_for||[]).slice(0,3).map(y=>y.title||y.name).filter(Boolean).join(', '),provider:'tmdb'}));
}
async function personWorks(person){
 if(person.provider==='openlibrary'){
  const key=String(person.id).split('/').pop();
  const r=await fetch('https://openlibrary.org/authors/'+key+'/works.json?limit=100');
  if(!r.ok)throw Error('Open Library no disponible');
  const d=await r.json();
  return(d.entries||[]).map(x=>({title:x.title||'',year:x.first_publish_date||'',id:x.key,provider:'openlibrary',author:person.name})).sort((a,b)=>(b.year||'').localeCompare(a.year||''));
 }
 const r=await fetch(MOVIE_SEARCH_PROXY.replace(/\/$/,'')+'/person/'+encodeURIComponent(person.id)+'/movie_credits');
 if(!r.ok)throw Error('TMDB no disponible');
 const d=await r.json();
 return(d.crew||[]).filter(x=>x.job==='Director').map(x=>({title:x.title||x.original_title||'',original:x.original_title||x.title||'',year:(x.release_date||'').slice(0,4),id:String(x.id),provider:'tmdb',director:person.name,overview:x.overview||'',genres:(x.genre_ids||[]).map(id=>({28:'Acción',12:'Aventura',16:'Animación',35:'Comedia',80:'Crimen',99:'Documental',18:'Drama',10749:'Romance',878:'Ciencia ficción',53:'Suspenso',27:'Terror'})[id]).filter(Boolean),genreIds:x.genre_ids||[]})).sort((a,b)=>(b.year||'').localeCompare(a.year||'')||(b.id||'').localeCompare(a.id||''));
}
document.addEventListener('input',e=>{
 if(e.target.id==='dq'){dq=e.target.value;const pos=e.target.selectionStart;render();const el=$('#dq');if(el){el.focus();el.setSelectionRange(pos,pos)}scheduleDiscoverSearch(dq,lk);return}const input=e.target.closest('[data-person-search]');if(!input)return;clearTimeout(personTimer);const query=input.value.trim(),seq=++personSeq,box=document.querySelector('#person-results');if(query.length<2){box.innerHTML='';return;}box.innerHTML='<p class="mu">Buscando personas…</p>';personTimer=setTimeout(async()=>{try{const data=await personSearch(ed.k,query);if(seq!==personSeq||!document.querySelector('#person-results'))return;personItems=data;box.innerHTML=data.length?data.map((x,i)=>'<button type="button" class="meta-result" data-person-pick="'+i+'" data-person-seq="'+seq+'"><b>'+esc(x.name)+'</b><small>'+esc(x.role)+'</small></button>').join(''):'<p class="mu">No encontré coincidencias.</p>';}catch(err){if(seq===personSeq&&box)box.innerHTML='<p class="mu">No se pudo consultar el catálogo.</p>';console.warn(err);}},350);});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-person-pick]');if(!b||Number(b.dataset.personSeq)!==personSeq)return;const p=personItems[Number(b.dataset.personPick)],box=document.querySelector('#person-results');if(!p)return;box.innerHTML='<p class="mu">Cargando obras…</p>';try{const works=await personWorks(p);if(!box.isConnected)return;personWorkItems=works;selectedPerson=p;box.innerHTML=works.slice(0,60).map((w,i)=>'<button type="button" class="meta-result" data-person-work="'+i+'"><b>'+esc(w.original||w.title)+'</b><small>'+esc([w.year,p.name].filter(Boolean).join(' · '))+'</small></button>').join('')||'<p class="mu">No encontré obras para esta persona.</p>';}catch(err){box.innerHTML='<p class="mu">No se pudieron cargar sus obras.</p>';console.warn(err)}e.preventDefault();e.stopImmediatePropagation();},true);
 let personWorkItems=[],selectedPerson=null;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-person-work]');if(!b)return;const w=personWorkItems[Number(b.dataset.personWork)];if(!w)return;ed.t=w.original||w.title;ed.o=ed.k==='l'?(selectedPerson?.name||''):(w.director||selectedPerson?.name||'');ed.originalTitle=w.original||w.title;ed.year=w.year||'';ed.genresText=(w.genres||[]).join(', ');ed.g=genreIdsToTags(w.genreIds||[]);ed.overview=w.overview||'';ed.provider=w.provider;ed.providerId=w.id;sheet();e.preventDefault();e.stopImmediatePropagation();},true);
async function enrichExactTitle(kind,id,title){
 try{
  const results=await metadataSearch(kind,title);if(!results||!results.length)return;
  const norm=v=>(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const hit=results.find(v=>norm(v.title)===norm(title)||norm(v.original)===norm(title));if(!hit)return;
  const x=S.find(v=>v.id===id);if(!x||x.provider)return;
  x.provider=hit.provider;x.providerId=hit.id;x.year=hit.year||'';x.o=kind==='p'?(hit.original||hit.title):(x.o||hit.author||'');if(kind==='p'){x.originalTitle=hit.original||hit.title;x.localizedTitle=hit.title&&hit.title!==x.originalTitle?hit.title:'';}x.ot=kind==='l'?(hit.original||hit.title):x.ot;
  x.genresText=(kind==='p'?(hit.genres||[]):(hit.subjects||[]).slice(0,6)).join(', ');if(kind==='p')x.g=genreIdsToTags(hit.genreIds||[]);save();render();
 }catch(err){console.warn('No se pudieron completar metadatos automáticamente.',err)}
}
async function metadataSearch(kind,query){
 const url=kind==='l'?'https://openlibrary.org/search.json?q='+encodeURIComponent(query)+'&limit=8&fields=key,title,author_name,first_publish_year,subject':null;
 if(kind==='l'){const res=await fetch(url);if(!res.ok)throw Error('Open Library no disponible');const data=await res.json();return (data.docs||[]).map(d=>({id:d.key,title:d.title||'',author:(d.author_name||[]).slice(0,2).join(', '),year:d.first_publish_year||'',original:d.title||'',subjects:d.subject||[],provider:'openlibrary'}));}
 if(!MOVIE_SEARCH_PROXY)return null;
 const res=await fetch(MOVIE_SEARCH_PROXY.replace(/\/$/,'')+'/search/movie?query='+encodeURIComponent(query));if(!res.ok)throw Error('Proxy TMDB no disponible');const data=await res.json();const base=(data.results||[]).slice(0,8);return Promise.all(base.map(async d=>{let director='';try{const z=await fetch(MOVIE_SEARCH_PROXY.replace(/\/$/,'')+'/movie/'+d.id);if(z.ok){const det=await z.json();director=(det.credits?.crew||[]).find(v=>v.job==='Director')?.name||'';}}catch(e){}return{id:String(d.id),title:d.title||'',original:d.original_title||d.title||'',year:(d.release_date||'').slice(0,4),author:director,genres:(d.genre_ids||[]).map(id=>({28:'Acción',12:'Aventura',16:'Animación',35:'Comedia',80:'Crimen',99:'Documental',18:'Drama',10751:'Familia',14:'Fantasía',36:'Historia',27:'Terror',10402:'Música',9648:'Misterio',10749:'Romance',878:'Ciencia ficción',53:'Suspenso',10752:'Bélica',37:'Western'})[id]).filter(Boolean),genreIds:d.genre_ids||[],overview:d.overview||'',provider:'tmdb'};}));
}
async function scheduleDirectorSearch(query,box,seq){
 const term=query.trim();if(term.length<2){box.innerHTML=term?'<p class="mu">Escribe al menos 2 caracteres.</p>':'';return;}
 box.innerHTML='<h3>Directores</h3><p class="mu">Buscando en TMDB…</p>';
 discoverTimer=setTimeout(async()=>{try{
  const people=await personSearch('p',term);if(seq!==discoverSeq||!box.isConnected)return;
  personItems=people;
  box.innerHTML='<h3>Selecciona un director</h3>'+(people.length?people.map((p,i)=>'<button type="button" class="meta-result" data-director-pick="'+i+'"><b>'+esc(p.name)+'</b><small>'+esc(p.role||'Persona')+(p.works?' · '+esc(p.works):'')+'</small></button>').join(''):'<p class="mu">No encontré coincidencias. Prueba con otro nombre.</p>');
 }catch(err){if(seq===discoverSeq&&box.isConnected)box.innerHTML='<p class="mu">No se pudo consultar TMDB. Inténtalo nuevamente.</p>';console.warn(err)}},300);
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='discover-mode'){discoverMode=e.target.value==='director'?'director':'title';dq='';selectedDirector=null;discoverItems=[];personItems=[];discoverSeq++;clearTimeout(discoverTimer);render();e.stopImmediatePropagation();}},true);
document.addEventListener('click',e=>{const b=e.target.closest('#discover-clear');if(!b)return;dq='';discoverMode='title';selectedDirector=null;discoverItems=[];personItems=[];discoverSeq++;clearTimeout(discoverTimer);render();e.preventDefault();e.stopImmediatePropagation();},true);
function scheduleDiscoverSearch(query,kind){
 clearTimeout(discoverTimer);const seq=++discoverSeq;discoverItems=[];
 const box=document.querySelector('#discover-live-results');if(!box)return;
 const term=query.trim();if(discoverMode==='director'){scheduleDirectorSearch(term,box,seq);return;}if(kind!=='p'||term.length<2){box.innerHTML=kind==='p'&&term.length===1?'<p class="mu">Escribe al menos 2 caracteres para buscar películas.</p>':'';return;}
 box.innerHTML='<h3>Coincidencias en películas</h3><p class="mu">Buscando en TMDB…</p>';
 discoverTimer=setTimeout(async()=>{
  try{
   const base=MOVIE_SEARCH_PROXY.replace(/\/$/,'');
   const response=await fetch(base+'/search/movie?query='+encodeURIComponent(term)+'&language=es-CL');
   if(!response.ok)throw Error('TMDB no disponible');
   const data=await response.json();if(seq!==discoverSeq)return;
   const results=(data.results||[]).slice(0,10).map(x=>({id:String(x.id),title:x.title||x.original_title||'',original:x.original_title||x.title||'',year:(x.release_date||'').slice(0,4),overview:x.overview||'',genreIds:x.genre_ids||[],genres:(x.genre_ids||[]).map(id=>({28:'Acción',12:'Aventura',16:'Animación',35:'Comedia',80:'Crimen',99:'Documental',18:'Drama',10751:'Familia',14:'Fantasía',36:'Historia',27:'Terror',10402:'Música',9648:'Misterio',10749:'Romance',878:'Ciencia ficción',53:'Suspenso',10752:'Bélica',37:'Western'})[id]).filter(Boolean).join(', ')}));
   discoverItems=results;
   box.innerHTML='<h3>Coincidencias en películas</h3>'+(results.length?results.map((x,i)=>{const found=S.find(y=>y.k==='p'&&(String(y.providerId||'')===x.id||normTitle(y.t)===normTitle(x.original)||normTitle(y.t)===normTitle(x.title)));const status=found?(found.nextPick?'Próxima':found.p>0?'En cola':found.e==='visto'?'Vista':found.e==='pendiente'?'Pendiente':'En biblioteca'):'Nueva';return '<div class="card"><div class="top"><div><b>'+esc(x.original)+'</b><small>'+esc([x.title!==x.original?x.title:'',x.year].filter(Boolean).join(' · '))+'</small><small>'+esc(x.genres)+'</small></div><span class="status-tag '+(found?'known':'new')+'">'+status+'</span></div>'+(found?'':'<div class="ac"><button data-live-add="next" data-live-add-index="'+i+'">Ver siguiente</button><button data-live-add="queue" data-live-add-index="'+i+'">Agregar a cola</button><button class="g" data-live-add="suggestion" data-live-add-index="'+i+'">Agregar a sugerencias</button></div>')+'</div>'}).join(''):'<p class="mu">No hay coincidencias. Si quieres, puedes agregar el título manualmente.</p>');
  }catch(err){if(seq===discoverSeq&&box.isConnected)box.innerHTML='<h3>Coincidencias en películas</h3><p class="mu">No se pudo consultar TMDB. Puedes seguir usando las sugerencias del catálogo.</p>';console.warn('Búsqueda en Descubrir:',err)}
 },300);
}
function genreIdsToTags(ids){const map={16:'an',80:'th',99:'do',18:'hu',14:'fa',36:'hi',27:'te',9648:'th',10749:'hu',878:'cf',53:'th',10752:'hi'};return [...new Set((ids||[]).map(id=>map[id]).filter(Boolean))].join(' ')}
const suggestionMetaCache=new Map();
function normTitle(v){return(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
async function hydrateSuggestions(){
 const cards=[...document.querySelectorAll('[data-suggest-title]')];
 await Promise.all(cards.map(async card=>{
  const kind=card.dataset.suggestKind,title=card.dataset.suggestTitle,key=kind+'|'+title;
  const cached=suggestionMetaCache.get(key);
  if(cached){applySuggestionMeta(card,cached);return}
  try{let meta=null;
   if(kind==='p'){
    const base=MOVIE_SEARCH_PROXY.replace(/\/$/,'');
    const r=await fetch(base+'/search/movie?query='+encodeURIComponent(title)+'&language=es-CL');if(!r.ok)throw Error('TMDB search failed');
    const d=await r.json(),n=normTitle(title),hit=(d.results||[]).find(x=>normTitle(x.original_title)===n||normTitle(x.title)===n)||(d.results||[])[0];
    if(hit){
     const esR=await fetch(base+'/movie/'+hit.id+'?language=es-CL'),es=esR.ok?await esR.json():hit;
     let en={};if(!es.title||normTitle(es.title)===normTitle(es.original_title||hit.original_title)){const enR=await fetch(base+'/movie/'+hit.id+'?language=en-US');if(enR.ok)en=await enR.json();}
     const original=es.original_title||hit.original_title||hit.title||title;
     const translated=es.title&&normTitle(es.title)!==normTitle(original)?es.title:(en.title&&normTitle(en.title)!==normTitle(original)?en.title:'');
     meta={originalTitle:original,localizedTitle:translated,person:(es.credits?.crew||[]).find(x=>x.job==='Director')?.name||(hit.credits?.crew||[]).find(x=>x.job==='Director')?.name||'',year:(es.release_date||hit.release_date||'').slice(0,4),genres:(es.genres||[]).map(x=>x.name).join(', '),overview:es.overview||hit.overview||''};
    }
   }else{
    const r=await fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(title)+'&limit=8&fields=key,title,author_name,first_publish_year,subject');if(!r.ok)throw Error('Open Library search failed');
    const d=await r.json(),n=normTitle(title),hit=(d.docs||[]).find(x=>normTitle(x.title)===n)||(d.docs||[])[0];
    if(hit)meta={originalTitle:hit.title||title,localizedTitle:'',person:(hit.author_name||[]).slice(0,2).join(', '),year:hit.first_publish_year||'',genres:(hit.subject||[]).slice(0,5).join(', '),overview:''};
   }
   if(meta){suggestionMetaCache.set(key,meta);applySuggestionMeta(card,meta);}
  }catch(err){console.warn('No se pudieron enriquecer sugerencias:',title,err)}
 }));
}
function applySuggestionMeta(card,m){
 if(!card.isConnected)return;
 const original=card.querySelector('.suggestion-original-title');if(original&&m.originalTitle){const prefix=(original.textContent.match(/^\d+\.\s*/) || [''])[0];original.textContent=prefix+m.originalTitle;}
 const local=card.querySelector('.suggestion-local-title');if(local){local.textContent=m.localizedTitle||'';local.hidden=!m.localizedTitle||normTitle(m.localizedTitle)===normTitle(m.originalTitle);}
 const person=card.querySelector('.suggestion-person-year');if(person)person.textContent=[m.person, m.year].filter(Boolean).join(' · ');
 const genres=card.querySelector('.suggestion-genres');if(genres&&m.genres)genres.textContent=m.genres;
 let details=card.querySelector('.suggestion-details');
 if(m.overview){if(!details){details=document.createElement('details');details.className='suggestion-details';details.innerHTML='<summary>Ver reseña</summary><p class="suggestion-overview"></p>';const g=card.querySelector('.suggestion-genres');if(g)g.after(details);}const p=details.querySelector('.suggestion-overview');if(p)p.textContent=m.overview;}
}
document.addEventListener('input',function(e){
 const input=e.target.closest('[data-meta-search]');if(!input)return;clearTimeout(metaTimer);const query=input.value,seq=++metaSeq,kind=ed.k,box=document.querySelector('#meta-results');
 if(query.trim().length<2){box.innerHTML='<p class="mu">Escribe al menos 2 caracteres para buscar.</p>';return;}box.innerHTML='<p class="mu">Buscando coincidencias…</p>';
 metaTimer=setTimeout(async function(){try{const results=await metadataSearch(kind,query);if(seq!==metaSeq||!document.querySelector('#meta-results'))return;if(results===null){box.innerHTML='<p class="mu">La búsqueda de películas requiere configurar el proxy seguro de TMDB. Puedes continuar manualmente.</p>';return;}metaItems=results;box.innerHTML=results.length?results.map(function(v,i){return '<button type="button" class="meta-result" data-meta-pick="'+i+'" data-meta-seq="'+seq+'"><b>'+esc(v.original||v.title)+'</b><small>'+esc([v.year,v.author].filter(Boolean).join(' · '))+'</small></button>';}).join(''):'<p class="mu">No encontré coincidencias. Puedes continuar manualmente.</p>';}catch(err){if(seq===metaSeq&&document.querySelector('#meta-results'))box.innerHTML='<p class="mu">No se pudo consultar el catálogo. Puedes continuar manualmente.</p>';console.warn(err);}},350);
});
document.addEventListener('click',function(e){const pick=e.target.closest('[data-meta-pick]');if(!pick)return;if(Number(pick.dataset.metaSeq)!==metaSeq)return;const item=metaItems[Number(pick.dataset.metaPick)];if(!item)return;
 if(ed.k==='l'){ed.t=item.original||item.title||ed.t;ed.ot=item.original||item.title;ed.o=item.author||ed.o;ed.author=item.author||'';ed.year=item.year||ed.year;ed.genresText=(item.subjects||[]).slice(0,6).join(', ');ed.provider='openlibrary';ed.providerId=item.id;}else{ed.t=item.title||item.original||ed.t;ed.originalTitle=item.original||item.title;ed.localizedTitle=item.title&&item.title!==ed.originalTitle?item.title:'';ed.o=item.original||item.title;ed.director=item.author||'';ed.year=item.year||ed.year;ed.genresText=(item.genres||[]).join(', ');ed.g=genreIdsToTags(item.genreIds||[]);ed.overview=item.overview||'';ed.provider='tmdb';ed.providerId=item.id;}
 sheet();e.preventDefault();e.stopImmediatePropagation();
},true);

document.addEventListener('input',function(e){
 const t=e.target;
 if(t.id==='q'){q=t.value;list();return;}
 if(t.dataset.date){const key=t.dataset.date,iso=clToISO(t.value);ed['_'+key+'Draft']=t.value;if(iso){ed[key]=iso;if(ed.sameDate&&key==='d1')ed.d2=iso;}return;}
 if(t.dataset.i&&ed){const key=t.dataset.i;ed[key]=t.value;}
});
document.addEventListener('change',function(e){if(!ed)return;if(e.target.id==='same-date'){ed.sameDate=e.target.checked;if(ed.sameDate){ed.d2=ed.d1||'';ed._d2Draft=isoToCL(ed.d2);}sheet();}else if(e.target.dataset.i==='e'){ed.e=e.target.value;sheet();}});
document.addEventListener('click',function(e){
 const t=e.target.closest('button,.row');if(!t)return;
 if(t.dataset.t){tab=t.dataset.t;flt='todos';q='';dq='';render();return;}
  if(t.dataset.rm){rm=t.dataset.rm;render();return;}
 if(t.dataset.f){flt=t.dataset.f;render();return;}
 if(t.id==='add'||t.hasAttribute('data-add-query')){ed={k:lk,t:t.hasAttribute('data-add-query')?dq:'',o:'',ot:'',f:lk==='p'?'película':'libro',e:'pendiente',n:0,m:'',c:'',g:'',p:0,like:false,suggestion:t.hasAttribute('data-add-query')&&lk==='p'};sheet();return;}
 if(t.classList.contains('row')&&t.dataset.id){const x=S.find(v=>v.id==t.dataset.id);if(x){ed={...x};sheet();}return;}
 if(t.id==='sv'){const wasEditing=!!ed.id;const title=(ed.t||'').trim();if(!title){t.textContent='Escribe un título';return;}ed.t=title;const raw=String(ed.n||'').trim().replace(',','.');ed.n=raw?Number(raw):0;if(!Number.isFinite(ed.n)||ed.n<0||ed.n>10){t.textContent='Nota inválida';return;}if(!ed.id){ed.id=Math.max(0,...S.map(x=>Number(x.id)||0))+1;ed.k=lk;ed.e='pendiente';ed.p=0;ed.like=!!ed.like;S.push(ed);}else S=S.map(x=>x.id===ed.id?ed:x);const saved=save();if(!saved)return;$('#sh').hidden=true;render();notify(wasEditing?'✓ Cambios guardados':'✓ Título agregado');if(!ed.provider)enrichExactTitle(ed.k,ed.id,title);return;}
 if(t.id==='cx'){$('#sh').hidden=true;return;}
 if(t.id==='dl'){if(t.dataset.ok){const deletedTitle=ed.t;S=S.filter(x=>x.id!==ed.id);if(save()){$('#sh').hidden=true;render();notify('✓ '+(ed.k==='p'?'Película':'Libro')+' eliminado: '+deletedTitle)}}else{t.dataset.ok='1';t.textContent='Toca de nuevo para eliminar';}return;}
 if(t.id==='ex'){exportBackup();return;}
 if(t.id==='im'){if(t.dataset.confirm==='1'&&importPreview){const prev=S,raw=localStorage.getItem(KEY);try{localStorage.setItem(KEY,JSON.stringify(importPreview));S=importPreview;importPreview=null;if(!save())throw Error('No se pudo guardar la importación.');render();notify('✓ Importación completada');const msg=$('#bm');if(msg)msg.textContent='Importación completada: '+S.length+' registros.';t.textContent='Revisar importación';delete t.dataset.confirm;}catch(err){try{if(raw===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,raw);}catch(ignore){}S=prev;const msg=$('#bm');if(msg)msg.textContent='No se pudo guardar la importación.';}}else{try{const records=validateImport(JSON.parse($('#bk').value));importPreview=records;const msg=$('#bm');if(msg)msg.textContent='Validación correcta: '+records.length+' registros. Pulsa nuevamente para confirmar el reemplazo.';t.textContent='Confirmar reemplazo';t.dataset.confirm='1';}catch(err){importPreview=null;const msg=$('#bm');if(msg)msg.textContent=err.message||'No se pudo validar la copia.';}}return;}
});

let finishRating=null;
document.addEventListener('click',e=>{
 const r=e.target.closest('[data-finish-rating]');if(r){finishRating=Number(r.dataset.finishRating);r.parentElement.querySelectorAll('[data-finish-rating]').forEach(b=>b.classList.toggle('on',b===r));e.preventDefault();e.stopImmediatePropagation();return;}
 const saveBtn=e.target.closest('#finish-save');if(saveBtn){const x=S.find(v=>v.id==saveBtn.dataset.finishId);if(!x)return;const date=$('#finish-date').value||today();if(!dateValid(date))return;if(finishRating===null){notify('Selecciona una nota antes de guardar',false);return;}x.e=EST[x.k][0];x.d2=date;x.p=0;if(finishRating!==null)x.n=finishRating;x.comment=$('#finish-comment').value.trim();if(save()){notify('✓ '+(x.k==='p'?'Película':'Libro')+' registrado como '+(x.k==='p'?'vista':'leído'));finishRating=null;$('#sh').hidden=true;render();}e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('click',function(e){if(e.target.closest('#sh-close')){e.preventDefault();e.stopImmediatePropagation();$('#sh').hidden=true;return}if(e.target.id==='sh'){$('#sh').hidden=true}},true);
document.addEventListener('click',async e=>{
 const pick=e.target.closest('[data-director-pick]');
 if(pick){
  const p=personItems[Number(pick.dataset.directorPick)];if(!p)return;
  selectedDirector=p;const box=document.querySelector('#discover-live-results');if(!box)return;
  box.innerHTML='<h3>Filmografía de '+esc(p.name)+'</h3><p class="mu">Cargando películas dirigidas…</p>';
  e.preventDefault();e.stopImmediatePropagation();
  try{
   const works=await personWorks(p);if(!box.isConnected)return;discoverItems=works;
   const rows=works.map(w=>{const x=S.find(v=>v.k==='p'&&(String(v.providerId||'')===String(w.id)||normTitle(v.t)===normTitle(w.original)||normTitle(v.t)===normTitle(w.title)));return {...w,existing:x};});
   box.innerHTML='<h3>Filmografía de '+esc(p.name)+'</h3><button type="button" class="g" data-director-back>← Cambiar director</button>'+(rows.length?rows.map((w,i)=>'<div class="card"><div class="top"><div><b>'+esc(w.original||w.title)+'</b><small>'+esc([w.year,p.name].filter(Boolean).join(' · '))+'</small><small>'+esc((w.genres||[]).join(', '))+'</small></div><span class="status-tag '+(w.existing?'known':'new')+'">'+(w.existing?(w.existing.nextPick?'Próxima':w.existing.p>0?'En cola':w.existing.e==='visto'?'Vista':'En biblioteca'):'Nueva')+'</span></div>'+(w.existing?'':'<div class="ac"><button data-director-add="queue" data-director-index="'+i+'">Agregar a cola</button><button class="g" data-director-add="suggestion" data-director-index="'+i+'">Agregar a sugerencias</button></div>')+'</div>').join(''):'<p class="mu">No encontré películas dirigidas por esta persona.</p>');
  }catch(err){if(box.isConnected)box.innerHTML='<h3>Filmografía de '+esc(p.name)+'</h3><p class="mu">No se pudo cargar su filmografía. Inténtalo nuevamente.</p>';console.warn(err)}
  return;
 }
 if(e.target.closest('[data-director-back]')){
  selectedDirector=null;discoverItems=[];const box=document.querySelector('#discover-live-results');if(box)scheduleDiscoverSearch(dq,'p');e.preventDefault();e.stopImmediatePropagation();return;
 }
 const add=e.target.closest('[data-director-add]');
 if(add){
  const w=discoverItems[Number(add.dataset.directorIndex)];if(!w)return;
  const dup=S.find(x=>x.k==='p'&&(String(x.providerId||'')===String(w.id)||normTitle(x.t)===normTitle(w.original)||normTitle(x.t)===normTitle(w.title)));
  if(dup){notify('Esta película ya está en tu biblioteca',false);e.preventDefault();e.stopImmediatePropagation();return;}
  const Q=S.filter(x=>x.k==='p'&&x.e==='pendiente'&&x.p>0&&!x.nextPick).sort((a,b)=>a.p-b.p);
  if(add.dataset.directorAdd==='queue'&&Q.length>=3)Q[Q.length-1].p=0;
  const n={id:Math.max(0,...S.map(x=>Number(x.id)||0))+1,k:'p',t:w.original||w.title,o:w.original||w.title,originalTitle:w.original||w.title,director:selectedDirector?.name||'',year:w.year||'',genresText:(w.genres||[]).join(', '),g:genreIdsToTags(w.genreIds||[]),overview:w.overview||'',provider:'tmdb',providerId:String(w.id),f:'película',e:'pendiente',n:0,p:add.dataset.directorAdd==='queue'?mxp()+1:0,like:false,suggestion:add.dataset.directorAdd==='suggestion'};
  S.push(n);if(save()){notify(add.dataset.directorAdd==='queue'?'✓ Película agregada a la cola':'✓ Película agregada a sugerencias');render();}
  e.preventDefault();e.stopImmediatePropagation();return;
 }
},true);
render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
