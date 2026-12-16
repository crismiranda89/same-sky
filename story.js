'use strict';
// The same timeline is used for play, scrubbing and replay. Only one fork changes at a time.
function skyAnswers(path) {
  return { asteroid: path === 'raptor' ? 'miss' : 'hit', fire: path === 'nofire' ? 'nofire' : 'real',
    ice: path === 'neanderthal' ? 'freeze' : 'thaw', elec: path === 'noelec' ? 'noelec' : 'real' };
}
function skyReroll(path, paths, random = Math.random) {
  const others = paths.filter(candidate => candidate !== path);
  return others[Math.floor(random() * others.length)];
}
const SKY_FORKS = [
  ['asteroid','raptor','Asteroid','Asteroide','Hits','Atinge a Terra','Misses','Passa ao lado'],
  ['fire','nofire','Fire','Fogo','We master it','Dominamos','Never','Nunca'],
  ['ice','neanderthal','Ice Age','Idade do Gelo','Thaws','Degela','Never ends','Nunca acaba'],
  ['elec','noelec','Electricity','Eletricidade','Lights on','Com luz','Lights off','Sem luz']
];
function skyDecisions(path) {
  const count = SKY_FORKS.findIndex(f=>f[1]===path)+1 || SKY_FORKS.length;
  const answers=skyAnswers(path);
  return Object.fromEntries(SKY_FORKS.slice(0,count).map(([id])=>[id,answers[id]]));
}
function skyFork(i,path) {
  const stop = SKY_FORKS.findIndex(f=>f[1]===path);
  // All forks appear before their branch's first frame. No later decisions after diverging.
  const k = i>=NC-39 && i<NC ? 0 : i>=AT.fire-20 && i<=AT.fire ? 1 :
    i>AT.fire && i<=AT.ice ? 2 : i>AT.ice && i<=AT.elec+8 ? 3 : -1;
  return k<0 || (stop>=0 && k>stop) ? null : SKY_FORKS[k];
}
function skyBeat(src,path) {
  const part=src[0], n=Number(src.slice(1));
  const title=(en,pt)=>[en,pt,'',''];
  if(part==='f') {
    if(n<55) return ['13.8 billion years ago','Há 13,8 mil milhões de anos','The Big Bang','O Big Bang'];
    if(n<105) return title('Galaxies gather','As galáxias agrupam-se');
    if(n<140) return title('The Milky Way','A Via Láctea');
    if(n<195) return title('The solar system','O sistema solar');
    return title('Earth & Moon','Terra e Lua');
  }
  if(part==='h' || part==='m'){
    const era=['66 million years ago','Há 66 milhões de anos'];
    if(part==='m' && n>=147) return [...era,'Raptors become the smartest species.','Os raptores tornam-se a espécie mais inteligente.'];
    if(part==='h' && n>=186) return [...era,'Mammals inherit the Earth.','Os mamíferos herdam a Terra.'];
    return [...era,'',''];
  }
  const i=n-(part==='s'?1:0);
  if(i<52) return title('Continents drift','Os continentes afastam-se');
  if(path==='raptor') return title('The age of raptors','A era dos raptores');
  if(path==='nofire') return title('Only starlight','Só a luz das estrelas');
  if(i<74) return title('Fire','Fogo');
  if(i<85) return title('The Ice Age','A Idade do Gelo');
  if(path==='neanderthal') return ['Today','Hoje','We’re Neanderthals.','Somos neandertais.'];
  if(i<98) return title('Electricity','Eletricidade');
  return path==='noelec' ? title('A world by candlelight','Um mundo à luz das velas') : title('Today','Hoje');
}
function skyRate(src,path) {
  if(src[0]==='f') return 1.12;
  if('hm'.includes(src[0])) return src[0]==='h' && Number(src.slice(1))<39 ? .68 : 1.24;
  const n=Number(src.slice(1))-(src[0]==='s'?1:0);
  if(n<52 || path==='raptor' || (path==='nofire' && n>=73)) return 1;
  if(n<=72) return .38;
  if(n<=84) return .21;
  if(path==='neanderthal') return .65;
  return n<=97 ? .24 : .54;
}

function createStory() {
  const t = (en,pt) => S.lang === 'pt' ? pt : en;
  const asset = url => window.skyAssets?.[url] || url;
  const paths = ['neanderthal','raptor','noelec','nofire'];
  const names = () => ({
    real: [t('Our world','O nosso mundo'),t('Follow the path that led to us.','Segue o caminho que nos trouxe até aqui.'),'frames/thaw/037.jpg'],
    raptor: [t('The asteroid misses','O asteroide passa ao lado'),t('Raptors are still out there.','Os raptores ainda andam por aí.'),'ui/icon-miss.png'],
    neanderthal: [t('The ice never melts','O gelo nunca derrete'),t('Meet our Neanderthal selves.','Imagina-nos como neandertais.'),'ui/icon-freeze.png'],
    nofire: [t('A world without fire','Um mundo sem fogo'),t('Meet under the stars.','Um encontro sob as estrelas.'),'frames/common/005.jpg'],
    noelec: [t('A world by candlelight','Um mundo à luz das velas'),t('We never harness electricity.','Nunca dominámos a eletricidade.'),'frames/common/230.jpg']
  });
  const shell = document.createElement('main');
  shell.id = 'letter'; shell.tabIndex = -1;
  document.title = 'Same Sky';
  document.body.classList.add('gift');
  shell.style.setProperty('--sky','url("' + asset('frames/common/067.jpg') + '")');
  document.body.append(shell);
  $('stage').insertAdjacentHTML('afterend','<button id="exit"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6"/></svg></button>');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const logo = '<span class="brand"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="11"/><ellipse cx="18" cy="18" rx="18" ry="5" transform="rotate(-32 18 18)"/><path d="M28 1v6m-3-3h6"/></svg>Same Sky</span>';
  const orbit = '<svg class="orbit" viewBox="0 0 420 400" aria-hidden="true"><ellipse cx="210" cy="200" rx="218" ry="122" transform="rotate(-33 210 200)"/><circle cx="210" cy="200" r="165" stroke-dasharray="1 6"/><g fill="#ffda99" stroke="none"><circle cx="387" cy="69" r="4"/><circle cx="24" cy="290" r="3"/><path d="M41 78q0 17 13 17-13 0-13 17 0-17-13-17 13 0 13-17M365 274q0 20 16 20-16 0-16 20 0-20-16-20 16 0 16-20"/></g></svg>';
  const btn = (id, label, style='quiet') => `<button id="${id}" class="${style}">${label}</button>`;
  const lang = () => btn('locale',t('PT','EN'));
  const samples = [];
  const query = new URLSearchParams(location.search);
  const localGift = window.skyGift;
  if (localGift) S.lang = localGift.lang;
  const sheets={};
  let supported = [];
  fetch(asset('globe/borders.json')).then(r=>r.json()).then(data=>{
    supported=Object.keys(data.countries).map(cc=>cc.toUpperCase());
  }).catch(()=>{});

  let gift = localGift, draft, index = 0, page, previous, initialized = false;
  const missing = new Set();
  const note = group => group ? t('How would we all meet again?', 'Como é que nos voltaríamos a encontrar?')
    : t('How would I find you in another timeline?', 'Como te encontraria noutra linha temporal?');
  function example(group) {
    const sampleIds=group ? [1,3,5,2,4] : [0,2,4,3,5];
    return {group, to:group ? t('the beach crew','a malta da praia') : 'Sofia', from:'Miguel',
      path:group ? 'raptor' : 'neanderthal', sampleIds,photos:sampleIds.map(i=>samples[i]),
      countries:sampleIds.map(i=>['PT','PT','PT','ES','ES','MX'][i]), message:'', demo:true};
  }
  function show(view, content, nav=logo, right=lang()) {
    leaveMap(); page = view;
    shell.hidden = false;
    for (const id of ['stage','bar','time','cap','exit']) $(id).hidden = true;
    shell.innerHTML = `<div class="page"><header>${nav}${right}</header>${content}</div>`;
    shell.scrollTop = 0; shell.focus({preventScroll:true});
    document.documentElement.lang = S.lang;
    if ($('locale')) $('locale').onclick = () => {
      S.lang = t('pt','en'); store.set('lang',S.lang);
      if (gift.demo && gift.group) gift.to = example(true).to;
      applyLang(); view();
    };
  }
  const art = () => `<div class="art">${orbit}<div class="back"><img src="${gift.photos[(index+1)%5]}" alt=""></div>
    <div class="print"><img src="${gift.photos[index]}" alt="${t('Memory','Memória')} ${index+1}"></div></div>`;
  const strip = (photos, active) => `<div class="thumbs">${photos.map((u,i) =>
    `<button class="thumb" aria-label="${t('Photo','Foto')} ${i+1}" aria-pressed="${active===i}"><img src="${u}" alt=""></button>`).join('')}</div>`;
  function cover() {
    setPlay(false); route=gift.path; taps={}; index = 0; S.ans = {};
    show(cover,`<div class="center reveal">${art()}
      <h1>${gift.group ? t('For ','Para ') : ''}<em>${esc(gift.to)}${gift.group ? '' : ','}</em></h1>
      <p class="note">${esc(gift.message || note(gift.group))}</p>
      <div class="sign">${esc(gift.from)}</div></div>
      <div class="actions">${btn('watch',ICON.play + t('Watch our story','Ver a nossa história'),'primary')}
      <footer>${gift.demo ? btn('example', gift.group ? t('Couple example','Exemplo a dois') : t('Friends example','Exemplo de grupo')) : btn('album',t('Open photos','Ver fotos'))}
      ${btn('create',gift.mine ? t('Edit story','Editar história') : t('Make your own','Criar uma história'))}</footer></div>`);
    $('watch').onclick = () => play();
    $('watch').disabled = !initialized;
    if ($('example')) $('example').onclick = () => { gift=example(!gift.group); cover(); };
    if ($('album')) {
      $('album').disabled=!initialized;
      if(gift.mine) $('album').textContent=t('Save or share','Guardar ou partilhar');
      $('album').onclick = gift.mine ? savePage : finish;
    }
    $('create').disabled=!initialized;
    $('create').onclick = () => create(gift.mine);
  }
  function play(start=0,path=gift.path) {
    leaveMap(); taps={}; route='real'; S.ans={};   // the viewer picks at each fork with the simple cards
    shell.hidden = true;
    for (const id of ['stage','bar','time','cap','exit']) $(id).hidden = false;
    $('exit').ariaLabel = t('Back to dedication','Voltar à dedicatória');
    $('seek').ariaLabel = t('Story progress','Progresso da história');
    document.documentElement.lang=S.lang;
    lastT = 0; seekTo(start); setPlay(false); $('play').focus({preventScroll:true});
  }
  $('exit').onclick = cover;
  $('seek').onchange = () => { if (frame() === last()) finish(); };
  // Preserve the sender's route. Exploring the story only changes the current playback.
  let route, currentFork='', activeGlobe=null, generation=0, lastSaved='', taps={};
  const forkBar=document.createElement('section');
  forkBar.id='forkBar'; forkBar.hidden=true; document.body.append(forkBar);
  function record(action, option, context) {
    // Enum values only. Never log images, names, locations or the message.
    const events=store.get('decisions',[]);
    events.push({action,option,context,at:Date.now()});
    store.set('decisions',events.slice(-100));
  }
  function forkUI(i) {
    forkBar.hidden=true; return;   // the simple choice cards of the player are used instead
    const fork=skyFork(i,route);
    const key=fork ? [fork[0],route,S.lang,taps[fork[0]]].join('/') : '';
    if (key===currentFork) return;
    currentFork=key;
    forkBar.hidden=!fork;
    if(!fork) return;
    const [id,alt,en,pt,left,leftPt,right,rightPt]=fork;
    const author=taps[id] ? t('Your pick','A tua escolha') : (route===gift.path ? gift.from : t('This path','Este caminho'));
    forkBar.innerHTML=`<small>${esc(author)} · ${t(en,pt)}</small><div>${[t(left,leftPt),t(right,rightPt)].map((s,k)=>
      `<button aria-pressed="${(route===alt)===(k===1)}">${s}</button>`).join('')}</div>`;
    forkBar.querySelectorAll('button').forEach((el,k)=>el.onclick=()=>{
      const next = k ? alt : route!==alt ? route : 'real';
      const pick=skyAnswers(next)[id];
      record(id,pick,'play');
      for(const row of SKY_FORKS.slice(SKY_FORKS.indexOf(fork)+1)) delete taps[row[0]];
      taps[id]=pick;
      route=next; S.ans=skyAnswers(next); hap(20); render();
    });
  }
  // Mount out of sight during the drift. Reuse this exact canvas for the reveal.
  let pendingMap=null, stopDrawer=null;
  function prepareMap() {
    if(pendingMap) return pendingMap;
    const host=document.createElement('div');
    host.id='orb'; host.className='prewarm'; host.setAttribute('aria-hidden','true');
    document.body.append(host);
    const job={host,disposed:false,pick:null,globe:null};
    host.inert=true;
    const places=gift.photos.flatMap((_,i)=>{
      const cc=gift.countries?.[i] || gift.country;
      return cc && /^[A-Z]{2}$/.test(cc) ? [{cc:cc.toLowerCase(),id:String(i)}] : [];
    });
    job.ready=import('./globe.mjs?v=4').then(({mountGlobe})=>{
      if(!job.disposed) return mountGlobe(host,{places,lang:()=>S.lang,compact:true,onCountry:cc=>job.pick?.(cc)});
    }).then(g=>{
      if(job.disposed) {g?.destroy(); return null;}
      job.globe=g;
      return g;
    }).catch(()=>null);
    pendingMap=job;
    return job;
  }
  function finalView() {
    const rect=cv.getBoundingClientRect(), c=S.tl.cam;
    // The movie uses object-fit:contain with a non-central CSS transform origin.
    const height=Math.min(rect.height,rect.width*S.tl.h/S.tl.w);
    const width=height*S.tl.w/S.tl.h;
    return {lat:c.lat,lon:c.lon,dist:c.dist===2.08?1.95:c.dist,vfov:c.vfov,
      cx:rect.left+rect.width/2,cy:rect.top+rect.height/2,width,height};
  }
  function leaveMap() {
    generation++;
    if(pendingMap) {
      pendingMap.disposed=true; pendingMap.globe?.destroy();
      pendingMap.host.remove(); pendingMap=null;
    }
    activeGlobe=null; stopDrawer?.(); stopDrawer=null;
    $('reveal')?.remove(); forkBar.hidden=true; currentFork='';
    document.body.classList.remove('landing');
  }
  function drawer(node,bar,album) {
    let fraction=0,expanded=false, raf=0, drag=null, ignoreClick=false;
    const body=$('drawerBody');
    const measure=()=>{
      const top=$('mapTop').offsetHeight;
      const peek=bar.offsetHeight+parseFloat(getComputedStyle(node).paddingBottom||0);
      return {top,peek,travel:Math.max(1,node.offsetHeight-peek)};
    };
    let size=measure();
    function paint(value) {
      fraction=Math.max(0,Math.min(1,value));
      node.style.transform='translate3d(0,'+((1-fraction)*size.travel)+'px,0)';
      activeGlobe?.insets(size.top,size.peek+size.travel*fraction);
    }
    function sync() {size=measure(); paint(fraction);}
    function snap(open,instant=false) {
      cancelAnimationFrame(raf);
      expanded=open;
      node.classList.toggle('expanded',open);
      bar.setAttribute('aria-expanded',String(open)); body.inert=!open;
      album.classList.remove('nudge');
      const from=fraction, to=open?1:0, start=performance.now();
      if(instant || reduced.matches || from===to) return paint(to);
      const step=now=>{
        const progress=Math.max(0,Math.min(1,(now-start)/360));
        paint(from+(to-from)*(1-(1-progress)**3));
        if(progress<1) raf=requestAnimationFrame(step);
      };
      raf=requestAnimationFrame(step);
    }
    bar.onclick=e=>{if(!ignoreClick || !e.detail) {snap(!expanded); record('drawer',expanded?'open':'close','grip');}};
    node.onpointerdown=e=>{
      ignoreClick=false;
      if(e.button!==0 || !e.isPrimary || e.target.closest('#mapActions')) return;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,from:fraction,started:false};
    };
    node.onpointermove=e=>{
      if(!drag || drag.id!==e.pointerId) return;
      const dy=drag.y-e.clientY, dx=drag.x-e.clientX;
      if(!drag.started) {
        if(Math.max(Math.abs(dy),Math.abs(dx))<6) return;
        if(Math.abs(dx)>Math.abs(dy)) {drag=null;return;}
        drag.started=true; ignoreClick=true; node.setPointerCapture(e.pointerId);
        album.classList.remove('nudge'); cancelAnimationFrame(raf);
      }
      paint(drag.from+dy/size.travel);
    };
    node.onpointerup=e=>{
      if(!drag || drag.id!==e.pointerId) return;
      if(drag.started) {
        const shift=fraction-drag.from;
        snap(Math.abs(shift)>.13 ? shift>0 : fraction>.5);
        record('drawer',expanded?'open':'close','drag');
      }
      drag=null;
    };
    node.onpointercancel=()=>{if(drag?.started) snap(expanded);drag=null;};
    node.addEventListener('click',e=>{if(ignoreClick && e.detail){e.preventDefault();e.stopPropagation();}},true);
    bar.onkeydown=e=>{
      if(['ArrowUp','ArrowDown'].includes(e.key)) { e.preventDefault(); snap(e.key==='ArrowUp'); }
    };
    const observer=typeof ResizeObserver==='function' ? new ResizeObserver(sync) : null;
    observer?.observe(node); observer?.observe($('mapTop'));
    window.addEventListener('resize',sync);
    stopDrawer=()=>{cancelAnimationFrame(raf);observer?.disconnect();window.removeEventListener('resize',sync);};
    snap(false,true);
    return {snap,sync};
  }
  function reroll(path) {
    record('reroll',path,'globe');
    const start=path==='raptor' ? NC-39 : AT.fire-20;
    play(start,path);
  }
  const filters = {neanderthal:'Ice Age',raptor:'Raptors',nofire:'No fire',noelec:'Candlelight'};
  function finish() {
    if (!initialized) return failed();
    if($('reveal')) return;
    const fromFilm=!$('stage').hidden;
    if(fromFilm && !S.bmp.get(key(last()))) {
      // A scrub can outrun the decoder. Prioritise the end frame and let tick
      // complete the handoff only after it has painted the correct hemisphere.
      const k=key(last());
      if(missing.has(k)) return failed();
      if(!S.blob.has(k)) queue=[k,...queue.filter(v=>v!==k)];
      S.pos=last()-.51;
      setPlay(true);
      return;
    }
    setPlay(false);
    const token=generation, job=prepareMap();
    forkBar.hidden=true;
    if(fromFilm) document.body.classList.add('landing');
    shell.hidden=true;
    const album=document.createElement('section'); album.id='reveal'; album.inert=true; document.body.append(album);
    page=finish;
    let path=route==='real' ? gift.path : route;
    let alternate=route!=='real', selection='', focus=0, zoom=false;
    const codes=gift.photos.map((_,i)=>gift.countries?.[i] || gift.country || '');

    const groupCodes=[...new Set(codes.filter(Boolean))];
    const visible=()=>codes.map((_,i)=>i).filter(i=>!selection || codes[i]===selection);
    const label=cc=>cc ? ccName(cc) : t('Unplaced','Sem local');
    const title=p=>S.lang==='en' ? filters[p] : ({neanderthal:'Idade do Gelo',raptor:'Raptores',nofire:'Sem fogo',noelec:'À luz das velas'})[p];
    const variants=()=>gift.sampleIds ? sheets[path] && gift.sampleIds.map(i=>sheets[path][i]) : gift.alternates?.[path];
    const photos=()=>alternate && variants() || gift.photos;
    const choiceLabel=t('Show choices','Ver escolhas');
    album.innerHTML=`
      <div id="mapTop"><header>${btn('replay','<svg viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>')}
        <div class="switch">${btn('normal',t('Normal','Normal'))}${btn('alternate',t('Alternate','Alternativo'))}</div>
        ${btn('history','<svg viewBox="0 0 24 24"><path d="M6 4v12a4 4 0 1 0 4 4M6 14c0-6 12 0 12-10m-4 4 4-4 4 4"/></svg>')}
      </header>
      <div id="routeMenu"><select id="pathMenu" aria-label="${t('Timeline','História')}">${paths.map(p=>`<option value="${p}">${title(p)}</option>`).join('')}</select><span>⌄</span></div>
      </div>
      <section id="tray">
        <button id="grip" aria-controls="drawerBody" aria-expanded="false">
          <i></i><img id="peek" alt=""><span id="trayName"></span><span id="trayCount"></span>
          <svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg>
        </button>
        <div id="drawerBody"><div id="countries"></div><div id="film"></div>
        <div id="mapActions">${btn('again',t('New path','Outra história'),'outline')}
          ${btn('dedicate',gift.mine ? t('Save or share','Guardar ou partilhar') : t('Make your own','Criar uma história'),'primary')}</div>
        </div>
      </section>
      <div id="lightbox" hidden><button id="shut" aria-label="${t('Close','Fechar')}">×</button><img id="large" alt=""><footer>${btn('prev','‹')}<span id="position"></span>${btn('nextPhoto','›')}</footer>${btn('fromPhoto',gift.mine ? t('Use as cover','Usar como capa') : gift.demo ? t('Start with this photo','Começar com esta foto') : t('Make your own story','Criar uma história'),'primary')}</div>
      <div id="picks" hidden></div>`;
    album.prepend(job.host); job.host.classList.remove('prewarm');
    job.host.setAttribute('aria-label',t('Drag to rotate','Arrasta para rodar'));
    const tray=drawer($('tray'),$('grip'),album);
    $('replay').ariaLabel=t('Replay original','Rever original'); $('history').ariaLabel=choiceLabel;
    $('pathMenu').value=path;
    $('orb').style.setProperty('--earth','url("'+asset('globe/earth_day.jpg')+'")');
    const refreshMap=()=>{
      const mode=alternate || (!variants() && route!=='real') ? path : 'real';
      activeGlobe?.world(mode);
      job.host.style.setProperty('--earth','url("'+asset(mode==='neanderthal'?'globe/earth_iceage_deep.jpg':'globe/earth_day.jpg')+'")');
    };
    function updatePhotos() {
      const pairs=variants();
      if(!pairs) alternate=false;
      $('alternate').disabled=!pairs;
      $('alternate').textContent=pairs ? t('Alternate','Alternativo') : t('No alternate','Sem versão');
      $('normal').setAttribute('aria-pressed',!alternate);
      $('alternate').setAttribute('aria-pressed',alternate);
      const urls=photos();
      $('peek').src=urls[focus];
      $('trayName').textContent=selection ? label(selection) : t('Our photos','As nossas fotos');
      $('trayCount').textContent=String(visible().length);
      $('grip').ariaLabel=(selection?label(selection):t('Photos','Fotos'))+' · '+visible().length;
      const reply=localGift && !gift.mine && !gift.group;
      if(reply) {
        $('dedicate').textContent=t('Reply to ','Responder a ')+gift.from;
        $('fromPhoto').textContent=$('dedicate').textContent;
      }
      $('shut').ariaLabel=t('Back to globe','Voltar ao globo');
      $('film').querySelectorAll('img').forEach(im=>im.src=urls[+im.dataset.index]);
      if(zoom) {
        $('large').src=urls[focus];
        $('position').textContent=label(codes[focus])+' · '+(visible().indexOf(focus)+1)+' / '+visible().length;
      }
      refreshMap();
    }
    function country(cc) {
      selection=cc; focus=visible()[0];
      $('countries').innerHTML=['',...groupCodes].map(code=>`<button aria-pressed="${code===cc}" data-cc="${code}">${code ? esc(label(code)) : t('All','Todas')} <span>${code ? codes.filter(x=>x===code).length : codes.length}</span></button>`).join('');
      $('countries').querySelectorAll('button').forEach(el=>el.onclick=()=>{
        country(el.dataset.cc); tray.snap(true); if(selection) activeGlobe?.focusCountry(selection.toLowerCase()); else activeGlobe?.home();
      });
      const chips=$('countries'), current=chips.querySelector('[aria-pressed=true]');
      chips.scrollLeft=current.offsetLeft-(chips.clientWidth-current.offsetWidth)/2;
      $('film').innerHTML=visible().map(i=>`<button data-photo="${i}"><img data-index="${i}" alt="${t('Photo','Foto')} ${i+1}"><span>${esc(label(codes[i]))}</span></button>`).join('');
      $('film').scrollLeft=0;
      $('film').querySelectorAll('button').forEach(b=>b.onclick=()=>{
        focus=+b.dataset.photo; record('open','photo','globe'); zoom=true; $('lightbox').hidden=false; updatePhotos();
      });
      updatePhotos();
    }
    const step=dir=>{
      const list=visible(); focus=list[(list.indexOf(focus)+dir+list.length)%list.length]; updatePhotos();
    };
    $('prev').onclick=()=>step(-1); $('nextPhoto').onclick=()=>step(1);
    let touch;
    $('large').onpointerdown=e=>{ touch=e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
    $('large').onpointerup=e=>{if(Math.abs(e.clientX-touch)>38) step(e.clientX<touch ? 1 : -1);};
    $('shut').onclick=()=>{
      zoom=false; $('lightbox').hidden=true;
      $('film').querySelector(`[data-photo="${focus}"]`)?.scrollIntoView?.({inline:'center',block:'nearest'});
    };
    $('normal').onclick=()=>{alternate=false;record('compare','real',path);updatePhotos();};
    $('alternate').onclick=()=>{alternate=true;record('compare',path,'globe');updatePhotos();};
    $('pathMenu').onchange=e=>{
      route=path=e.target.value; alternate=true; taps={};
      record('path',path,'globe'); updatePhotos(); $('picks').hidden=true;
    };
    $('history').onclick=()=>{
      if(zoom) return $('shut').click();
      const panel=$('picks'); panel.hidden=!panel.hidden;
      if(panel.hidden) return;
      const summary=(name,p,clicked={})=>`<h3>${esc(name)}</h3>`+
        SKY_FORKS.filter(f=>f[0] in skyDecisions(p)).map(([id,alt,en,pt,a,b,c,d])=>
          `<div><span>${t(en,pt)}</span><b>${p===alt ? t(c,d) : t(a,b)}${clicked[id] ? ' ✓' : ''}</b></div>`).join('');
      panel.innerHTML=summary(gift.from,gift.path)+(route!==gift.path || Object.keys(taps).length ? summary(t('Your path','O teu caminho'),route,taps) : '')+
        btn('closePicks',t('Done','Fechar'),'outline');
      $('closePicks').onclick=()=>panel.hidden=true;
    };
    $('replay').onclick=()=>play(0,gift.path);
    $('again').onclick=()=>reroll(skyReroll(path,paths));
    $('fromPhoto').onclick=()=>{
      if(gift.demo) {
        record('create','photo','demo');
        return create(true,path,focus);
      }
      if(gift.mine) {
        for(const list of [gift.photos,gift.countries,gift.sampleIds,...Object.values(gift.alternates||{})]) if(list) list.unshift(...list.splice(focus,1));
      }
      record('create','photo','globe'); $('dedicate').click();
    };
    $('dedicate').onclick=()=>{
      record(gift.mine?'review':'create',path,'globe');
      if (gift.mine && path!==lastSaved && path!==localGift?.path) {
        gift={...gift,path}; route=path; savePage();
      } else create(gift.mine,path);
    };
    album.addEventListener('sheet',e=>{if(gift.sampleIds && e.detail===path) {alternate=route!=='real'; updatePhotos();}});
    country('');
    // Keep the real movie on screen until both the texture and the first WebGL paint exist.
    job.pick=cc=>{
      if(token!==generation) return;
      country(cc.toUpperCase()); tray.snap(true); record('drawer','country','globe');
    };
    const bringIn=(g)=>{
      if(token!==generation) return;
      activeGlobe=g; tray.sync();
      const view=fromFilm && !reduced.matches ? finalView() : null;
      if (view) {
        album.style.setProperty('--left',Math.max(0,view.cx-view.width/2)+'px');
        album.style.setProperty('--right',Math.max(0,innerWidth-view.cx-view.width/2)+'px');
      }
      if(g) {
        refreshMap();
        job.host.classList.add('ready');
        g.handoff(view,!reduced.matches);
      } else {
        job.host.classList.add('flat');
        tray.snap(true,true);
      }
      job.host.removeAttribute('aria-hidden');
      job.host.inert=false;
      album.inert=false;
      // Commit the transparent start state before switching opacity.
      void album.offsetWidth;
      album.classList.toggle('direct',!view);
      album.classList.add('arrived');
      if(g) album.classList.add('nudge');
      const cleanup=()=>{
        if(token!==generation) return;
        for(const id of ['stage','bar','time','cap','exit']) $(id).hidden=true;
        document.body.classList.remove('landing');
      };
      if(view) setTimeout(cleanup,600); else cleanup();
    };
    if(job.globe) bringIn(job.globe);
    else {
      const timeout=setTimeout(()=>{
        if(token!==generation) return;
        job.disposed=true;
        bringIn(null);
      },5000);
      job.ready.then(g=>{
        clearTimeout(timeout);
        if(!job.disposed) bringIn(g);
      });
    }
  }

  function create(reuse,preferred=gift.path,hero=null) {
    previous=page;
    const allowed=paths.filter(p=>p!==lastSaved && p!==(gift.mine ? localGift?.path : gift.path));
    const path=allowed.includes(preferred) ? preferred : skyReroll(preferred,allowed);
    draft=reuse ? {...gift, path, photos:[...gift.photos],countries:[...gift.countries],sampleIds:gift.sampleIds?.slice(),alternates:Object.fromEntries(Object.entries(gift.alternates||{}).map(([k,v])=>[k,v.slice()]))} :
      {path,photos:[],from:'',to:'',message:'',group:gift.group,countries:[],alternates:{}};
    if(hero!==null && gift.demo) {
      // Only carry forward the fictional example set. The author supplies the names.
      for(const list of [draft.photos,draft.countries,draft.sampleIds]) list.unshift(...list.splice(hero,1));
      Object.assign(draft,{from:'',to:'',message:''});
    }
    if(localGift && !reuse && !gift.group) {
      draft.from=gift.to;
      draft.to=gift.from;
      draft.message=t('My turn. Here’s where I found you.','Agora eu. Foi aqui que te encontrei.');
    }
    draft.allowed=allowed;
    choosePath();
  }
  const back = () => btn('back',t('‹ Back','‹ Voltar'));
  function choosePath() {
    const titles=names();
    show(choosePath,`<div class="center">
      <div class="kicker">${t('01 / 02 · Timeline','01 / 02 · História')}</div>
      <h2>${t('Where would you meet?', 'Onde se encontrariam?')}</h2>
      <div class="stack">${draft.allowed.map(p => {
        const [title,sub,still]=titles[p];
        const img=sheets[p]?.[draft.group?1:0] || asset(still);
        return `<button class="path" data-path="${p}" aria-pressed="${draft.path===p}"><img src="${img}" alt=""><span><b>${title}</b><small>${sub}</small></span></button>`;
      }).join('')}</div>
      <small>${t('Five photos. One personal story. Free.','Cinco fotos. Uma história só vossa. Grátis.')}</small></div>
      <div class="actions">${btn('next',draft.photos.length ? t('Keep these photos','Manter estas fotos') : t('Choose five photos','Escolher cinco fotos'),'primary')}</div>`,back());
    $('back').onclick=previous;
    shell.querySelectorAll('.path').forEach(el => el.onclick = () => {
      draft.path=el.dataset.path; record('path',draft.path,'creator');
      shell.querySelectorAll('.path').forEach(b=>b.setAttribute('aria-pressed',el===b));
    });
    $('next').onclick=()=>{record('confirm',draft.path,'creator');compose();};
  }
  function countries(i) {
    return supported.map(code=>[code,ccName(code)]).map(([code,label])=>
      `<option value="${code}" ${code===draft.countries[i]?'selected':''}>${esc(label)}</option>`).join('');
  }
  // Rasterise one at a time. Never use the original file, its name or EXIF in the keepsake.
  async function photo(file) {
    if (!/^image\/(jpeg|webp|png|heic|heif)$/.test(file.type)) throw Error();
    const bitmap = await createImageBitmap(file);
    try {
      const canvas=document.createElement('canvas'), scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.88);
    } finally { bitmap.close(); }
  }
  function compose() {
    const field = (k,title) => `<label>${title}<input required maxlength="32" autocomplete="off" id="${k}" value="${esc(draft[k])}"></label>`;
    show(compose,`<form id="form" class="center">
      <div class="kicker">02 / 02 · ${names()[draft.path][0]}</div>
      <h2>${t('Who’s it for?','Para quem é?')}</h2>
      <div class="pair">${field('from',t('From','De'))}${field('to',t('To','Para'))}</div>
      <div class="pair">
      <button type="button" class="outline" id="single" aria-pressed="${!draft.group}">${t('One person','Uma pessoa')}</button>
      <button type="button" class="outline" id="many" aria-pressed="${draft.group}">${t('A group','Um grupo')}</button></div>
      <label>${t('Your opening line','A tua dedicatória')}<textarea id="message" rows="2" maxlength="140">${esc(draft.message || note(draft.group))}</textarea></label>
      <div class="stack">
        <input hidden type="file" id="files" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple>
        <button type="button" class="outline" id="pick">${draft.photos.length===5 ? t('Replace photos','Substituir fotos') : t('Add photos','Juntar fotos')} · ${draft.photos.length}/5</button>
        ${draft.photos.length ? strip(draft.photos,0) : btn('demo',t('Use sample photos','Usar fotos de exemplo'))}
        <small>${draft.photos.length ? t('Tap a photo to make it the cover.','Toca numa foto para a pôr na capa.') : t('Pick a photo together for the cover.','Escolhe uma foto em conjunto para a capa.')}</small>
      </div>
      ${draft.photos.length ? `<details id="locations"><summary>${t('Where was each photo taken?','Onde tiraste cada foto?')}</summary>
        ${draft.photos.map((u,i)=>`<label class="geo"><img src="${u}" alt="">${i+1}<select aria-label="${t('Country','País')} ${i+1}" data-country="${i}"><option value="">${t('Unplaced','Sem local')}</option>${countries(i)}</select></label>`).join('')}</details>` : ''}
      ${draft.photos.length===5 && !draft.sampleIds ? `<details><summary>${draft.alternates[draft.path] ? t('5 alternate photos ready','5 fotos alternativas prontas') : t('Add alternate photos','Juntar fotos alternativas')}</summary>
        <small>${t('No automatic edits here. Add five matching photos in the same order.','Sem edição automática. Junta cinco versões pela mesma ordem.')}</small>
        <input id="paired" type="file" accept="image/*" multiple>
        ${draft.alternates[draft.path] ? strip(draft.alternates[draft.path],-1).replaceAll('<button ','<div ').replaceAll('</button>','</div>') : ''}</details>` : ''}
      <small>${t('Local preview. No upload. Photo metadata is removed.','Pré-visualização local. As fotos ficam aqui, sem metadados.')}</small>
      ${btn('preview',t('Preview dedication','Ver dedicatória'),'primary')}</form>`,back());
    $('back').onclick=choosePath;
    $('form').oninput=e => {
      if (['from','to','message','country'].includes(e.target.id)) draft[e.target.id]=e.target.value;
      if (e.target.hasAttribute('data-country')) draft.countries[+e.target.dataset.country]=e.target.value;
    };
    if ($('paired')) $('paired').onchange=async e=>{
      const files=Array.from(e.target.files); e.target.value='';
      if(files.length!==5) return toast(t('Pick five alternate photos.','Escolhe cinco fotos alternativas.'));
      shell.inert=true;
      try {
        const batch=[]; for(const file of files) batch.push(await photo(file));
        draft.alternates[draft.path]=batch; compose();
      } catch {toast(t('Try JPEG, PNG or WebP.','Experimenta JPEG, PNG ou WebP.'));}
      finally {shell.inert=false;}
    };
    function useSamples() {
      const {sampleIds,photos,countries}=example(draft.group);
      Object.assign(draft,{sampleIds,photos,countries,alternates:{}});
    }
    function audience(group) {
      if (!draft.message || draft.message===note(draft.group)) draft.message=note(group);
      draft.group=group;
      if (draft.sampleIds) useSamples();
      compose();
    }
    $('single').onclick=()=>audience(false); $('many').onclick=()=>audience(true);
    $('pick').onclick=()=>$('files').click();
    if ($('demo')) {
      $('demo').type='button';
      $('demo').onclick=()=>{useSamples(); compose();};
    }
    $('files').onchange=async e=>{
      const files=Array.from(e.target.files); if (!files.length) return;
      e.target.value='';
      const keep=draft.photos.length===5 ? [] : draft.photos;
      if (files.length+keep.length>5) { toast(t('Choose up to five photos in total.','Escolhe até cinco fotos no total.')); return; }
      shell.inert=true;
      try {
        const batch=[];
        for (const f of files) batch.push(await photo(f));
        draft.photos=[...keep,...batch]; draft.sampleIds=null; draft.alternates={}; draft.countries=[...draft.countries.slice(0,keep.length), ...batch.map(()=>'')];
        compose();
      } catch {toast(t('Try JPEG, PNG or WebP photos.','Experimenta fotos JPEG, PNG ou WebP.'));}
      finally {shell.inert=false;}
    };
    shell.querySelectorAll('button.thumb').forEach((el,i)=>{
      el.type='button';
      el.onclick=()=>{
        for(const list of [draft.photos,draft.countries,draft.sampleIds,...Object.values(draft.alternates)]) if(list) list.unshift(...list.splice(i,1));
        compose();
      };
    });
    $('form').onsubmit=e=>{
      e.preventDefault();
      if (draft.photos.length!==5) return toast(t('Choose five photos first.','Escolhe primeiro cinco fotos.'));
      if (!draft.from.trim() || !draft.to.trim()) return toast(t('Add both names.','Preenche os dois nomes.'));
      gift={...draft,mine:true,demo:false,message:$('message').value.trim() || note(draft.group)};
      cover();
    };
  }
  // Pre-build the attachment here, so the share sheet can open synchronously on tap.
  const bundles=new WeakMap();
  function prepareFile(snapshot) {
    if(bundles.has(snapshot)) return bundles.get(snapshot);
    const build=(async()=>{
      const base=window.skyTemplate || await fetch('Same-Sky.html').then(r=>r.ok?r.text():'');
      const marker='/*SKY_GIFT*/null';
      if(!base.includes(marker)) throw Error('template');
      const {photos,to,from,group,path,countries,sampleIds,message}=snapshot;
      if(!paths.includes(path) || path===localGift?.path) throw Error('route');
      const alternates=snapshot.alternates?.[path] ? {[path]:snapshot.alternates[path]} : {};
      const decisions=skyDecisions(path);
      const json=JSON.stringify({photos,to,from,group,path,countries,sampleIds,alternates,message,decisions,lang:S.lang}).replaceAll('<','\\u003c');
      return new File([base.replace(marker,()=>json)],'Same-Sky-'+path+'.html',{type:'text/html'});
    })();
    bundles.set(snapshot,build);
    return build;
  }
  let returnFromReview=cover;
  function savePage() {
    if(page===cover || page===finish) returnFromReview=page;
    const {path,to,photos,sampleIds}=gift;
    const alternate=sampleIds ? sheets[path]?.[sampleIds[0]] : gift.alternates?.[path]?.[0];
    const progress=t('Preparing your story…','A preparar a história…');
    show(savePage,`<div class="center">
      <div class="kicker">${names()[path][0]}</div>
      <h2>${t('For','Para')} <em>${esc(to)}</em></h2>
      <div class="proof"><img src="${photos[0]}" alt="${t('Cover','Capa')}">${alternate ? `<img src="${alternate}" alt="${t('Alternate','Alternativo')}">` : ''}</div>
      <p class="note">${esc(gift.message)}</p>
      <small>${t('Five photos and your note in one interactive file. Anyone with the file can view it.','Cinco fotos e a tua mensagem num ficheiro interativo. Quem o tiver pode vê-lo.')}</small></div>
      <div class="actions">
      <small id="fileState" role="status">${progress}</small>
      ${btn('sendStory',t('Share story','Partilhar história'),'primary')}
      ${btn('save',t('Save for free','Guardar grátis'),'primary')}
      ${btn('bonus',t('Try another timeline','Experimentar outra história'),'outline')}
      ${btn('premium',t('HD film · €4.99 · Concept','Filme HD · 4,99 € · Conceito'),'quiet')}</div>`,back());
    const status=$('fileState'), save=$('save'), send=$('sendStory'), more=$('bonus');
    $('back').onclick=returnFromReview;
    save.disabled=true; more.hidden=send.hidden=true;
    $('premium').onclick=offer;
    more.onclick=()=>reroll(skyReroll(path,paths.filter(p=>p!==localGift?.path)));
    function next(action) {
      if(!save.isConnected) return;
      lastSaved=path; record(action,path,'review');
      more.hidden=false;
      more.className='primary';
      send.hidden=true;
      save.className='outline';
      if(action==='export') save.hidden=true;
      status.textContent=action==='export' ? t('Open the saved file in a browser.','Abre o ficheiro guardado num navegador.') :
        t('Handed to your share sheet.','Enviado para o menu de partilha.');
    }
    const snapshot=gift;
    prepareFile(snapshot).then(file=>{
      if(!save.isConnected) return;
      save.disabled=false;
      status.textContent='HTML · '+(file.size/1e6).toFixed(1)+' MB';
      const data={files:[file],title:'Same Sky'};
      // Only the fictional Lab set may open a native sheet. Personal photos stay local.
      let shareable=false;
      try {shareable=sampleIds && navigator.share && navigator.canShare?.(data);} catch {}
      if(shareable && path!==lastSaved) {
        send.hidden=false;
        save.className='outline';
        send.onclick=async()=>{
          send.disabled=true;
          try {await navigator.share(data); next('share');}
          catch(e){if(e.name!=='AbortError') status.textContent=t('Save a copy to share later.','Guarda uma cópia para partilhar depois.');}
          finally {send.disabled=false;}
        };
      }
      if(path===lastSaved) {
        save.className='outline'; more.hidden=false; more.className='primary';
      }
      save.onclick=()=>{
        const a=document.createElement('a'); a.href=URL.createObjectURL(file); a.download=file.name; a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000); next('export');
      };
    }).catch(()=>{
      bundles.delete(snapshot);
      if(!save.isConnected) return;
      status.textContent=t('The story could not load.','Não foi possível carregar a história.');
      save.disabled=false; save.textContent=t('Try again','Tentar de novo'); save.onclick=savePage;
    });
  }
  function offer() {
    show(offer,`<div class="center"><div class="kicker">${t('Concept test','Teste de conceito')}</div>
      <h2>${t('Keep it as a film','Guarda o teu filme')}</h2>
      <div class="thumbs">${(gift.sampleIds ? gift.sampleIds.map(i=>sheets[gift.path]?.[i] || samples[i]) : gift.alternates?.[gift.path] || gift.photos).map(src=>`<span class="thumb"><img src="${src}" alt=""></span>`).join('')}</div>
      <p class="note">${t('Five photos reimagined in your chosen world, in one HD video for the whole group.','Cinco fotos recriadas no mundo que escolheste, num vídeo HD para todo o grupo.')}</p>
      <div class="price">${t('€4.99 once','4,99 € uma vez')}</div>
      <small>${t('Would you buy it? This is a local test. No order or payment.','Compravas? É um teste local, sem encomenda nem pagamento.')}</small>
      ${btn('yes',t('Yes, at that price','Sim, por esse preço'),'primary')}${btn('no',t('I’d keep the free story','Prefiro a história grátis'),'outline')}</div>`,back());
    $('back').onclick=savePage;
    for (const answer of ['yes','no']) $(answer).onclick=()=>{
      store.set('filmInterest',answer); record('film',answer,'checkout'); savePage(); toast(t('Thanks for your feedback.','Obrigado pela tua opinião.'));
    };
  }
  document.addEventListener('keydown', e => {
    if (e.key!=='Escape') return;
    if ($('lightbox') && !$('lightbox').hidden) $('shut').click();
    else if($('picks') && !$('picks').hidden) $('picks').hidden=true;
    else if (!$('gal').hidden) $('galClose').click();
    else if ($('gSheet').classList.contains('on')) $('gsClose').click();
    else if ($('globe').classList.contains('in')) $('gBack').click();
    else if ($('grip')?.getAttribute('aria-expanded')==='true') $('grip').click();
    else if (shell.hidden) cover();
    else $('back')?.click();
  });
  const failed = () => {
    setPlay(false);
    show(failed,`<div class="center"><h2>${t('Story unavailable','História indisponível')}</h2><p>${t('Check the local frames and try again.','Verifica as imagens locais e tenta de novo.')}</p>${btn('reload',t('Retry','Tentar de novo'),'primary')}</div>`,logo,'');
    $('reload').onclick=()=>location.reload();
  };
  async function loadSheet(name) {
    const image=new Image(); image.src=asset('fake/'+name+'.jpg');
    await image.decode();
    const c=document.createElement('canvas'); c.width=c.height=508;
    const frames=[], w=image.naturalWidth/3, h=image.naturalHeight/2;
    for(let i=0;i<6;i++) {
      c.getContext('2d').drawImage(image,w*(i%3)+2,h*Math.floor(i/3)+2,w-4,h-4,0,0,508,508);
      frames.push(c.toDataURL('image/jpeg',.92));
    }
    return frames;
  }
  async function init() {
    try {samples.push(...await loadSheet('memories'));}
    catch {for(const id of ['126','067','141','230','240','110']) samples.push(asset('frames/common/'+id+'.jpg'));}
    if (!gift) gift=example(query.get('example')==='group');
    if (!paths.includes(gift.path)) gift.path='neanderthal';
    if (page!==failed) cover();
    for(const path of [gift.path,...paths.filter(p=>p!==gift.path)]) {
      try {sheets[path]=await loadSheet(path); $('reveal')?.dispatchEvent(new CustomEvent('sheet',{detail:path}));}
      catch { /* Missing alternates leave the original accessible. */ }
    }
  }
  init();
  return {
    ready() {
      initialized=true;
      S.ans={};
      for(const id of ['watch','album','create']) if ($(id)) $(id).disabled=false;
    },
    picked(a) {   // a choice card was tapped: the path follows the answers
      route = a.asteroid==='miss' ? 'raptor' : a.fire==='nofire' ? 'nofire' : a.ice==='freeze' ? 'neanderthal' : a.elec==='noelec' ? 'noelec' : 'real';
    },
    finish, failed, missing:k=>missing.add(k), covered:()=>!shell.hidden || !!$('reveal') || $('globe').classList.contains('in'),
    mapError:()=>t('Globe unavailable. The album is still here.','Globo indisponível. O álbum continua aqui.'),
    rate:f=>skyRate(f.src,route),
    frame(f,i) {
      if (missing.has(key(i)) || (S.playing && missing.has(key(Math.min(last(),i+1))))) failed();
      const beat=skyBeat(f.src,route);
      if(shell.hidden && !$('reveal')) {
        forkUI(i);
        if(i>=NC+NA-84 && !pendingMap) prepareMap();
      }
      const drift=Number(f.src.slice(1)) - (f.src[0]==='s' ? 1 : 0);
      const focus = Math.max(0, Math.min(1,(drift-49)/25));
      const lights = Math.max(0, Math.min(1,(drift-86)/36));
      const push = 'rs'.includes(f.src[0]) && !reduced.matches ? .12*focus + .17*lights : 0;
      cv.style.transform=push ? 'scale('+(1+push)+')' : '';
      return {time:t(beat[0],beat[1]),cap:forkBar.hidden ? t(beat[2],beat[3]) : ''};
    }
  };
}
