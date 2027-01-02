// Obrazová kronika Havlíčkova Brodu – logika webu
const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const searchEl = document.getElementById('search');
const filtersEl = document.getElementById('filters');
const detailEl = document.getElementById('detail');
const detailContent = document.getElementById('detail-content');

let activeFilter = 'all'; // 'all' | číslo kapitoly | 'otazky'

function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function esc(s){return (s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function blocksHtml(blocks){
  return (blocks||[]).map(b=> b.t==='ul'
    ? '<ul>'+b.items.map(i=>'<li>'+i+'</li>').join('')+'</ul>'
    : '<p>'+b.html+'</p>').join('');
}

// Každá sekce se vykresluje nezávisle: chyba jedné (např. nenačtený Leaflet
// z CDN) nesmí shodit položky, archiv ani ulice.
function safe(name,fn){
  try{ fn(); }
  catch(e){ console.error('Kronika: sekci „'+name+'“ se nepodařilo vykreslit.',e); }
}
const HAS_KRONIKA = typeof KRONIKA!=='undefined' && !!KRONIKA && Array.isArray(KRONIKA.items);
const HAS_ARCHIVE = typeof ARCHIVE!=='undefined' && Array.isArray(ARCHIVE);

// --- Filtry ---
const filterDefs = [{key:'all',label:'Vše'}]
  .concat(HAS_KRONIKA ? KRONIKA.chapters.map(c=>({key:String(c.id),label:c.title})) : [])
  .concat([{key:'otazky',label:'Otevřené otázky a záhady'}]);
safe('filtry položek',()=>filterDefs.forEach(f=>{
  const b=document.createElement('button');
  b.textContent=f.label; b.dataset.key=f.key;
  if(f.key==='all') b.classList.add('active');
  b.onclick=()=>{
    activeFilter=f.key;
    filtersEl.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
    safe('položky',renderGrid);
  };
  filtersEl.appendChild(b);
}));

function filtered(){
  if(!HAS_KRONIKA) return [];
  const q=norm(searchEl ? searchEl.value.trim() : '');
  return KRONIKA.items.filter(it=>{
    if(activeFilter==='otazky' && !(it.otazky&&it.otazky.length)) return false;
    if(activeFilter!=='all' && activeFilter!=='otazky' && it.chapter!==Number(activeFilter)) return false;
    if(q && !norm(it.title).includes(q) && !String(it.cp).includes(q) && !norm(it.address).includes(q)) return false;
    return true;
  });
}

function renderGrid(){
  if(!HAS_KRONIKA || !grid) return;
  const list=filtered();
  countEl.textContent='Zobrazeno '+list.length+' z '+KRONIKA.items.length+' položek';
  emptyEl.hidden=list.length>0;
  grid.innerHTML=list.map(it=>
    '<button class="card" onclick="openDetail('+it.id+')">'+
      '<img src="'+it.photos[0].src+'" alt="'+esc(it.photos[0].alt)+'" loading="lazy">'+
      '<span class="card-body" style="display:block">'+
        '<span class="card-num">Položka '+it.id+' · Kapitola '+it.chapter+'</span>'+
        '<h3>'+esc(it.title)+'</h3>'+
        '<p>'+esc(it.address)+'</p>'+
        (it.placeholder?'<span class="badge">Fotky se doplní</span>':'')+
        (it.otazky&&it.otazky.length?'<span class="badge">Otevřené otázky</span>':'')+
      '</span></button>').join('');
}
safe('vyhledávání',()=>{ if(searchEl) searchEl.addEventListener('input',()=>safe('položky',renderGrid)); });

// --- Detail ---
function openDetail(id){
  if(!HAS_KRONIKA) return;
  const it=KRONIKA.items.find(x=>x.id===id);
  if(!it) return;
  const gal=it.photos.map((p,i)=>
    '<figure><img src="'+p.src+'" alt="'+esc(p.alt)+'" loading="lazy" onclick="openLightbox('+it.id+','+i+')">'+
    '<figcaption>'+esc(p.alt)+'</figcaption></figure>').join('');
  const zdroje=it.zdroje.map(z=>'<li>'+(z.url
    ? '<a href="'+z.url+'" target="_blank" rel="noopener">'+esc(z.label)+'</a>'
    : esc(z.label))+'</li>').join('');
  detailContent.innerHTML=
    '<p class="card-num">Položka '+it.id+' · '+esc(it.chapterTitle)+'</p>'+
    '<h2>'+esc(it.title)+'</h2>'+
    '<p class="detail-meta">'+esc(it.address)+' · GPS '+it.gps[0]+', '+it.gps[1]+
    ' · <a href="https://www.openstreetmap.org/?mlat='+it.gps[0]+'&mlon='+it.gps[1]+'#map=18/'+it.gps[0]+'/'+it.gps[1]+'" target="_blank" rel="noopener">zobrazit na mapě</a></p>'+
    '<div class="gallery">'+gal+'</div>'+historyHtml(it)+
    '<h3>Co je doložené</h3>'+blocksHtml(it.dolozene)+
    (it.rika&&it.rika.length?'<h3>Co se říká</h3>'+blocksHtml(it.rika):'')+
    '<div class="verdikt"><h3>Verdikt</h3>'+blocksHtml(it.verdikt)+'</div>'+
    (it.otazky&&it.otazky.length?'<h3>Otevřené otázky</h3>'+blocksHtml(it.otazky):'')+
    '<h3>Zdroje</h3><ul class="zdroje">'+zdroje+'</ul>'+
    '<p class="credit">Fotky: Zdeněk, prosinec 2026.</p>';
  detailEl.hidden=false;
  location.hash='polozka-'+it.id;
  detailEl.scrollIntoView({behavior:'smooth'});
}
safe('detail',()=>{
  document.getElementById('back').onclick=()=>{
    detailEl.hidden=true;
    history.replaceState(null,'','#polozky');
    document.getElementById('polozky').scrollIntoView({behavior:'smooth'});
  };
});

// --- Lightbox ---
let lbItem=null, lbIdx=0;
const lb=document.getElementById('lightbox');
function showLb(){
  const p=lbItem.photos[lbIdx];
  document.getElementById('lb-img').src=p.src;
  document.getElementById('lb-img').alt=p.alt;
  document.getElementById('lb-cap').textContent=p.alt+' ('+(lbIdx+1)+' / '+lbItem.photos.length+')';
}
function openLightbox(id,idx){
  if(!HAS_KRONIKA) return;
  lbItem=KRONIKA.items.find(x=>x.id===id); lbIdx=idx;
  lb.hidden=false; showLb();
}
function stepLb(d){ lbIdx=(lbIdx+d+lbItem.photos.length)%lbItem.photos.length; showLb(); }
safe('lightbox',()=>{
  document.getElementById('lb-close').onclick=()=>lb.hidden=true;
  document.getElementById('lb-prev').onclick=()=>stepLb(-1);
  document.getElementById('lb-next').onclick=()=>stepLb(1);
  lb.addEventListener('click',e=>{ if(e.target===lb) lb.hidden=true; });
  document.addEventListener('keydown',e=>{
    if(lb.hidden) return;
    if(e.key==='Escape') lb.hidden=true;
    if(e.key==='ArrowLeft') stepLb(-1);
    if(e.key==='ArrowRight') stepLb(1);
  });
});

// --- Start položek (nezávisle na mapě) ---
safe('položky',renderGrid);
safe('detail z odkazu',()=>{
  const m=location.hash.match(/polozka-(\d+)/);
  if(m) openDetail(Number(m[1]));
});

// --- Mapa (Leaflet + OpenStreetMap) ---
// Leaflet se načítá z CDN; když se nenačte (výpadek sítě, blokace), mapa se
// jen vynechá a zbytek stránky běží dál.
function initMap(){
  const mapEl=document.getElementById('map');
  if(!mapEl) return;
  if(typeof L==='undefined' || !L || typeof L.map!=='function'){
    mapEl.textContent='Mapa se nepodařilo načíst. Položky kroniky najdeš níže v přehledu.';
    return;
  }
  const map=L.map('map').setView([49.6068,15.5795],15);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,
    attribution:'© <a href="https://www.openstreetmap.org/copyright">přispěvatelé OpenStreetMap</a>'
  }).addTo(map);
  const bounds=[];
  (HAS_KRONIKA ? KRONIKA.items : []).forEach(it=>{
    bounds.push(it.gps);
    L.marker(it.gps).addTo(map).bindPopup(
      '<div class="map-pop"><img src="'+it.photos[0].src+'" alt="">'+
      '<b>'+it.id+'. '+esc(it.title)+'</b>'+esc(it.address)+'<br>'+
      '<a href="#detail" onclick="openDetail('+it.id+');return false;">Otevřít detail</a></div>');
  });
  if(bounds.length) map.fitBounds(bounds,{padding:[30,30]});
}
safe('mapa',initMap);


// --- Archiv starých fotek a srovnání tehdy/dnes ---
let archiveTheme='Vše', archivePeriod='Vše';
const archiveGrid=document.getElementById('archive-grid');
const archiveCount=document.getElementById('archive-count');
function yearLabel(x){ return x.year ? (x.approx ? 'kolem '+x.year : String(x.year)) : 'bez datace'; }
function periodOf(y){ if(!y) return 'bez datace'; if(y<=1900) return 'do roku 1900'; if(y<=1920) return '1901–1920'; if(y<=1945) return '1921–1945'; return 'po roce 1945'; }
function makeArchiveFilters(el,values,get,set){
  if(!el) return;
  el.innerHTML='';
  values.forEach(v=>{
    const b=document.createElement('button'); b.textContent=v; b.classList.toggle('active',get()===v);
    b.onclick=()=>{set(v); safe('filtry archivu',()=>makeArchiveFilters(el,values,get,set)); safe('archiv',renderArchive);}; el.appendChild(b);
  });
}
const archiveThemes=['Vše',...(HAS_ARCHIVE ? new Set(ARCHIVE.map(x=>x.theme)) : [])];
const archivePeriods=['Vše','do roku 1900','1901–1920','1921–1945','po roce 1945','bez datace'];
function renderArchive(){
  if(!HAS_ARCHIVE || !archiveGrid) return;
  const list=ARCHIVE.filter(x=>(archiveTheme==='Vše'||x.theme===archiveTheme)&&(archivePeriod==='Vše'||periodOf(x.year)===archivePeriod));
  archiveCount.textContent='Zobrazeno '+list.length+' z '+ARCHIVE.length+' starých fotek';
  archiveGrid.innerHTML=list.map(x=>{
    const idx=ARCHIVE.indexOf(x);
    return '<button class="archive-card" onclick="openArchiveLightbox('+idx+')"><img src="'+x.src+'" alt="'+esc(x.caption)+'" loading="lazy"><span class="archive-card-body" style="display:block"><span class="archive-year">'+yearLabel(x)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.theme)+' · kolorovaný dobový snímek</p></span></button>';
  }).join('');
}
function refreshArchiveFilters(){
  makeArchiveFilters(document.getElementById('archive-themes'),archiveThemes,()=>archiveTheme,v=>archiveTheme=v);
  makeArchiveFilters(document.getElementById('archive-periods'),archivePeriods,()=>archivePeriod,v=>archivePeriod=v);
}
safe('filtry archivu',refreshArchiveFilters);
safe('archiv',renderArchive);
safe('odkazy na témata archivu',()=>{
  document.querySelectorAll('[data-archive-theme]').forEach(a=>a.addEventListener('click',()=>{
    archiveTheme=a.dataset.archiveTheme; archivePeriod='Vše';
    safe('filtry archivu',refreshArchiveFilters); safe('archiv',renderArchive);
  }));
});
function openArchiveLightbox(idx){
  if(!HAS_ARCHIVE) return;
  lbItem={photos:ARCHIVE.map(x=>({src:x.src,alt:x.caption}))}; lbIdx=idx; lb.hidden=false; showLb();
}
function historyHtml(it){
  if(!HAS_ARCHIVE) return '';
  const list=ARCHIVE.filter(x=>x.itemId===it.id).slice().sort((a,b)=>(a.year==null)-(b.year==null)||(a.year||9999)-(b.year||9999));
  if(!list.length) return '';
  return '<h3>Jak to vypadalo dřív</h3><div class="timeline">'+list.map(x=>{
    const idx=ARCHIVE.indexOf(x);
    return '<figure><img src="'+x.src+'" alt="'+esc(x.caption)+'" loading="lazy" onclick="openArchiveLightbox('+idx+')"><figcaption><b>'+yearLabel(x)+'</b> · '+esc(x.title)+'</figcaption></figure>';
  }).join('')+'</div>';
}
safe('srovnání tehdy a dnes',()=>{
  const compareRange=document.getElementById('compare-range');
  const compareWrap=document.querySelector('.compare-new-wrap');
  if(!compareRange || !compareWrap) return;
  function setCompare(){ compareWrap.style.width=compareRange.value+'%'; }
  compareRange.addEventListener('input',setCompare); setCompare();
});

// Ochrana fotek: pravé tlačítko nad obrázky
safe('ochrana fotek',()=>{
  document.addEventListener('contextmenu',e=>{ if(e.target.closest('img')) e.preventDefault(); });
});

// --- Rozcestník podle ulic a čtvrtí ---
const STREET_ORDER=['Štáflova (Kobzinova) a děkanský kostel','Pivovarská a Havlíčkovo náměstí','Husova a Smetanovo náměstí','Smetanovo náměstí – klášter a gymnázium','U Plynárny, jatky a Sázava','Žižkova a okraj města'];
function renderStreets(){
  const el=document.getElementById('streets'); if(!el || !HAS_ARCHIVE) return;
  el.innerHTML=STREET_ORDER.map(st=>{
    const list=ARCHIVE.filter(x=>x.street===st).slice().sort((a,b)=>(a.year==null)-(b.year==null)||(a.year||9999)-(b.year||9999));
    if(!list.length) return '';
    return '<div class="street"><h3>'+esc(st)+' <span class="street-count">'+list.length+' fotek</span></h3><div class="archive-grid">'+
      list.map(x=>{const idx=ARCHIVE.indexOf(x);
        return '<button class="archive-card" onclick="openArchiveLightbox('+idx+')"><img src="'+x.src+'" alt="'+esc(x.caption)+'" loading="lazy"><span class="archive-card-body" style="display:block"><span class="archive-year">'+yearLabel(x)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.note||'')+'</p></span></button>';}).join('')+
      '</div></div>';
  }).join('');
}
safe('ulice a čtvrti',renderStreets);
