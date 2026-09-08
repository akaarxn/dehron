'use strict';

/* CURSOR */
(function() {
    // No custom cursor en touch
    if (window.matchMedia('(pointer: coarse)').matches) {
        document.body.style.cursor = 'auto';
        return;
    }
    const cursor = document.getElementById('cursor');
    let mx = -300, my = -300, visible = false;

    document.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        cursor.style.left = mx + 'px';
        cursor.style.top  = my + 'px';
        if (!visible) { visible = true; cursor.style.opacity = '1'; }
    }, { passive: true });

    // Ocultar cuando el ratón sale de la ventana
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0'; visible = false;
    });
    document.addEventListener('mouseenter', () => {
        if (mx > -200) { cursor.style.opacity = '1'; visible = true; }
    });

    // Hover — delegado en document para cubrir elementos dinámicos
    const HOVER_SEL = 'a, button, .icon, .sidebar-item, .ctx-item, .win-dot';
    document.addEventListener('mouseover', e => {
        if (e.target.closest(HOVER_SEL)) cursor.classList.add('hover');
    });
    document.addEventListener('mouseout', e => {
        if (e.target.closest(HOVER_SEL)) cursor.classList.remove('hover');
    });
})();

/* CLOCK */
function updateClock(){
    const n=new Date();
    const t=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
    document.getElementById('status-clock').textContent=t;
}
updateClock(); setInterval(updateClock,10000);

/* ICON DATA */
const ICONS = [
    { id:'voces',   label:'voces-del-dehron', type:'folder-accent', state:'open',      rot:-1.5, action:'navigate' },
    { id:'enc01',   label:'cap01-encuentro-unico.mp3', type:'audio', state:'normal',   rot:1.2,  action:'audio' },
    { id:'readme',  label:'LEEME.txt',         type:'txt',          state:'normal',    rot:-0.8, action:'txt' },
    { id:'corr02',  label:'cap02-[CORRUPTED].mp3', type:'audio',    state:'corrupted', rot:2.1 },
    { id:'wave01',  label:'señal_nUDL.wav',    type:'audio',        state:'corrupted', rot:-1.8 },
    { id:'rar01',   label:'aullido-en-notas.rar', type:'zip',       state:'locked',    rot:1.5 },
    { id:'corr03',  label:'system.log',        type:'txt',          state:'corrupted', rot:-2.4 },
    { id:'img01',   label:'portada_v2.jpg',    type:'img',          state:'locked',    rot:0.9 },
    { id:'wave02',  label:'pI.tD_eo.wav',      type:'audio',        state:'corrupted', rot:1.7 },
    { id:'lock02',  label:'cap03-[LOCKED].mp3',type:'audio',        state:'locked',    rot:-1.1 },
    { id:'sys01',   label:'registro_00.mp3',   type:'audio',        state:'normal',    rot:0.6,  action:'audio-reg' },
];

/* SVG ICONS */
function folderSVG(type){
    const s={
        'folder-accent':['rgba(201,178,74,.14)','rgba(201,178,74,.4)','rgba(201,178,74,.08)','rgba(201,178,74,.28)'],
        'folder':       ['rgba(255,255,255,.07)','rgba(255,255,255,.14)','rgba(255,255,255,.04)','rgba(255,255,255,.1)'],
        'folder-red':   ['rgba(255,69,58,.08)','rgba(255,69,58,.28)','rgba(255,69,58,.04)','rgba(255,69,58,.18)'],
    }[type]||['rgba(255,255,255,.07)','rgba(255,255,255,.14)','rgba(255,255,255,.04)','rgba(255,255,255,.1)'];
    return `<svg width="46" height="40" viewBox="0 0 46 40" fill="none">
        <path d="M2 9 Q2 6.5 4.5 6.5 L17 6.5 L20 3.5 Q21 2 23 2 L42 2 Q44 2 44 4.5 L44 8.5 L4.5 8.5 Q2 8.5 2 11 Z" fill="${s[2]}" stroke="${s[3]}" stroke-width=".7"/>
        <rect x="2" y="8.5" width="42" height="29.5" rx="3" fill="${s[0]}" stroke="${s[1]}" stroke-width=".7"/>
    </svg>`;
}
function fileSVG(type){
    const c={
        'txt':  ['rgba(255,255,255,.08)','rgba(255,255,255,.2)','rgba(255,255,255,.05)'],
        'audio':['rgba(201,178,74,.1)','rgba(201,178,74,.35)','rgba(201,178,74,.06)'],
        'img':  ['rgba(100,160,255,.08)','rgba(100,160,255,.3)','rgba(100,160,255,.05)'],
        'zip':  ['rgba(255,100,100,.07)','rgba(255,100,100,.28)','rgba(255,100,100,.04)'],
    }[type]||['rgba(255,255,255,.08)','rgba(255,255,255,.2)','rgba(255,255,255,.05)'];
    return `<svg width="36" height="44" viewBox="0 0 36 44" fill="none">
        <path d="M3 1.5 L23 1.5 L34.5 13 L34.5 42 Q34.5 42.5 33 42.5 L3 42.5 Q1.5 42.5 1.5 41 L1.5 3 Q1.5 1.5 3 1.5Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".7"/>
        <path d="M23 1.5 L23 13 L34.5 13Z" fill="${c[2]}" stroke="${c[1]}" stroke-width=".7"/>
        <line x1="7" y1="20" x2="29" y2="20" stroke="${c[1]}" stroke-width=".7" stroke-linecap="round"/>
        <line x1="7" y1="25" x2="29" y2="25" stroke="${c[1]}" stroke-width=".7" stroke-linecap="round"/>
        <line x1="7" y1="30" x2="20" y2="30" stroke="${c[1]}" stroke-width=".7" stroke-linecap="round"/>
    </svg>`;
}

/* BUILD ICONS */
const grid = document.getElementById('icon-grid');
let selectedEl = null;
let lastClick = { id:null, time:0 };

ICONS.forEach(ic=>{
    const el = document.createElement('div');
    const stateClass = ic.state==='corrupted'?'corrupted': ic.state==='locked'?'locked': ic.id==='voces'?'featured':'';
    el.className = 'icon ' + stateClass;
    el.dataset.id = ic.id;

    const isFolder = ic.type.startsWith('folder');
    const svg = isFolder ? folderSVG(ic.type) : fileSVG(ic.type);

    el.innerHTML = `
        <div class="icon-img" style="transform:rotate(${ic.rot}deg)">${svg}</div>
        <div class="icon-label">${ic.label}</div>
    `;
    grid.appendChild(el);

    el.addEventListener('mouseenter',()=>cursor.classList.add('hover'));
    el.addEventListener('mouseleave',()=>cursor.classList.remove('hover'));

    el.addEventListener('click', e=>{
        e.stopPropagation();
        const now=Date.now();
        if(lastClick.id===ic.id && now-lastClick.time<500){ handleOpen(ic); return; }
        lastClick={id:ic.id, time:now};
        if(selectedEl) selectedEl.classList.remove('selected');
        el.classList.add('selected');
        selectedEl=el;
        hideCtx();
    });

    el.addEventListener('contextmenu', e=>{
        e.preventDefault(); e.stopPropagation();
        showCtx(e.clientX, e.clientY, ic);
        if(selectedEl) selectedEl.classList.remove('selected');
        el.classList.add('selected'); selectedEl=el;
    });
});

document.getElementById('win-content').addEventListener('click',()=>{
    if(selectedEl){selectedEl.classList.remove('selected');selectedEl=null;}
    hideCtx();
});

/* SIDEBAR INTERACTION */
document.getElementById('sb-documents').addEventListener('click',()=>{
    showNotif('Acceso denegado [credenciales insuficientes]');
});

/* OPEN LOGIC */
function handleOpen(ic){
    if(ic.state==='corrupted'){ showNotif('Error: archivo corrompido — no se puede leer'); return; }
    if(ic.state==='locked'){    showNotif('Acceso denegado [clasificación restringida]'); return; }
    if(ic.action==='navigate'){ openTransition(); return; }
    if(ic.action==='txt'){      showNotif('"No busques lo que no debería encontrarte."'); return; }
    if(ic.action==='audio'){    showNotif('Abriendo en Voces del Dehron...'); setTimeout(()=>window.location.href='podcast.html',1200); return; }
    if(ic.action==='audio-reg'){showNotif('Reproduciendo en Voces del Dehron...'); setTimeout(()=>window.location.href='podcast.html',1200); return; }
    showNotif('Elemento no accesible');
}

/* TRANSITION */
const transEl=document.getElementById('transition');
function openTransition(){
    transEl.style.display='flex';
    requestAnimationFrame(()=>{
        requestAnimationFrame(()=>{ transEl.classList.add('active'); });
    });
    // 0.65s delay + 1.6s fill + 0.2s buffer = 2.45s
    setTimeout(()=>window.location.href='podcast.html', 2450);
}

/* CONTEXT MENU */
const ctxMenu=document.getElementById('ctx-menu');
let ctxIc=null;
function showCtx(x,y,ic){
    ctxIc=ic;
    ctxMenu.style.display='block';
    const cx=Math.min(x, window.innerWidth-165);
    const cy=Math.min(y, window.innerHeight-90);
    ctxMenu.style.left=cx+'px'; ctxMenu.style.top=cy+'px';
}
function hideCtx(){ ctxMenu.style.display='none'; ctxIc=null; }
document.getElementById('ctx-open').addEventListener('click',()=>{ if(ctxIc) handleOpen(ctxIc); hideCtx(); });
document.getElementById('ctx-info').addEventListener('click',()=>{ if(ctxIc) showNotif(`${ctxIc.label} · Estado: ${ctxIc.state}`); hideCtx(); });
document.addEventListener('click',()=>hideCtx());
document.addEventListener('contextmenu', e=>{ if(!e.target.closest('.icon')){ e.preventDefault(); hideCtx(); } });

/* NOTIF */
const notifEl=document.getElementById('notif');
let notifT;
function showNotif(msg){
    notifEl.textContent=msg; notifEl.classList.add('show');
    clearTimeout(notifT); notifT=setTimeout(()=>notifEl.classList.remove('show'),3200);
}

/* LOADING — espera a que el ring termine (1.8s) luego fade out */
setTimeout(()=>{
    const load=document.getElementById('loading');
    load.style.transition='opacity .5s ease';
    load.style.opacity='0';
    setTimeout(()=>{ load.style.display='none'; document.getElementById('window').style.display='flex'; },500);
},1800);
