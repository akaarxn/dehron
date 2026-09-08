'use strict';

/* STARFIELD */
(function() {
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');
    let W, H, stars = [];
    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    function init() {
        stars = [];
        for (let i = 0; i < 140; i++) {
            stars.push({ x: Math.random()*W, y: Math.random()*H, r: Math.random()*1.1+0.2, a: Math.random(), speed: Math.random()*0.004+0.001, phase: Math.random()*Math.PI*2 });
        }
    }
    let t = 0;
    function draw() {
        ctx.clearRect(0,0,W,H); t += 0.012;
        stars.forEach(s => {
            const alpha = s.a*(0.5+0.5*Math.sin(t*s.speed*60+s.phase));
            ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
            ctx.fillStyle = `rgba(255,255,255,${alpha*0.55})`; ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    window.addEventListener('resize', () => { resize(); init(); });
    resize(); init(); draw();
})();

/* CURSOR */
(function() {
    if (window.matchMedia('(pointer: coarse)').matches) {
        document.body.style.cursor = 'auto'; return;
    }
    const cursor = document.getElementById('cursor');
    const ring   = document.getElementById('cursor-ring');
    let mx = -300, my = -300, rx = -300, ry = -300, visible = false;

    document.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        cursor.style.left = mx + 'px';
        cursor.style.top  = my + 'px';
        if (!visible) {
            visible = true;
            cursor.style.opacity = '1';
            ring.style.opacity   = '1';
            rx = mx; ry = my; // evita salto inicial del ring
        }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        ring.style.opacity   = '0';
        visible = false;
    });
    document.addEventListener('mouseenter', () => {
        if (mx > -200) {
            cursor.style.opacity = '1';
            ring.style.opacity   = '1';
            visible = true;
        }
    });

    // Ring con lag suave
    (function animRing() {
        rx += (mx - rx) * 0.11;
        ry += (my - ry) * 0.11;
        ring.style.left = rx + 'px';
        ring.style.top  = ry + 'px';
        requestAnimationFrame(animRing);
    })();

    // Hover delegado
    const SEL = 'a, button, [data-hover]';
    document.addEventListener('mouseover', e => {
        if (e.target.closest(SEL)) { cursor.classList.add('hover'); ring.classList.add('hover'); }
    });
    document.addEventListener('mouseout', e => {
        if (e.target.closest(SEL)) { cursor.classList.remove('hover'); ring.classList.remove('hover'); }
    });
})();

/* NAV + PROGRESS */
const nav = document.getElementById('nav');
const progressBar = document.getElementById('progress');
window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
    const doc = document.documentElement;
    const pct = doc.scrollTop / (doc.scrollHeight - doc.clientHeight) * 100;
    progressBar.style.width = pct+'%';
}, { passive: true });

/* PARALLAX */
const heroCover  = document.getElementById('heroCover');
const heroBgImg  = document.getElementById('heroBgImg');
window.addEventListener('scroll', () => {
    const s = window.pageYOffset;
    if (heroBgImg)  heroBgImg.style.transform  = `scale(1.06) translateY(${s * 0.04}px)`;
    if (heroCover)  heroCover.style.transform   = `translateY(${s * 0.07}px)`;
}, { passive: true });

/* 3D TILT — tarjetas no bloqueadas */
document.querySelectorAll('.ep-card:not(.locked)').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width/2) / (rect.width/2);
        const dy = (e.clientY - rect.top - rect.height/2) / (rect.height/2);
        card.style.transform = `perspective(900px) rotateY(${dx*4}deg) rotateX(${-dy*4}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform .6s cubic-bezier(.23,1,.32,1), background .35s ease, border-color .35s ease, box-shadow .45s ease';
    });
    card.addEventListener('mouseenter', () => {
        card.style.transition = 'transform .15s ease, background .35s ease, border-color .35s ease, box-shadow .45s ease';
    });
});

/* SMOOTH SCROLL */
document.getElementById('scrollBtn').addEventListener('click', e => {
    e.preventDefault();
    const target = document.getElementById('episodios');
    const y = target.getBoundingClientRect().top + window.pageYOffset - 80;
    const start = window.pageYOffset;
    const dist = y - start;
    const dur = 1100;
    let t0 = null;
    const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
    (function step(ts) {
        if (!t0) t0 = ts;
        const prog = Math.min((ts-t0)/dur, 1);
        window.scrollTo(0, start + dist*ease(prog));
        if (prog < 1) requestAnimationFrame(step);
    })(performance.now());
});

/* INTERSECTION OBSERVER */
const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        io.unobserve(entry.target);
    });
}, { threshold: 0.1 });
document.querySelectorAll('[data-card], [data-platform], .cover-thumb').forEach(el => io.observe(el));

const ioManifesto = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('revealed'); ioManifesto.unobserve(entry.target); }
    });
}, { threshold: 0.2 });
document.querySelectorAll('[data-manifesto]').forEach(el => ioManifesto.observe(el));

/* SIGNAL VISUALIZER */
(function() {
    const viz = document.getElementById('signalViz');
    const freqEl = document.getElementById('sigFreq');
    if (!viz) return;
    const BAR_COUNT = 60;
    for (let i = 0; i < BAR_COUNT; i++) {
        const bar = document.createElement('div');
        bar.className = 'viz-bar';
        const min = (Math.random()*0.08+0.04).toFixed(2);
        const max = (Math.random()*0.75+0.25).toFixed(2);
        const dur = (Math.random()*0.6+0.35).toFixed(2);
        const delay = (Math.random()*0.8).toFixed(2);
        bar.style.cssText = `--min:${min};--max:${max};--dur:${dur}s;--delay:-${delay}s;height:48px;`;
        viz.appendChild(bar);
    }
    function randomFreq() { return (Math.random()*200+88).toFixed(2); }
    setInterval(() => { if (freqEl) freqEl.textContent = randomFreq(); }, 1800);
    if (freqEl) freqEl.textContent = randomFreq();
})();

/* REPRODUCTOR TRANSMISIÓN INICIAL */
(function() {
    const BARS = 80, DUR = 20;
    const wave = document.getElementById('initWave');
    if (!wave) return;

    const hs = [];
    for (let i = 0; i < BARS; i++) {
        const v = Math.max(.08, Math.min(1, Math.sin(i * .35) * .3 + .5 + Math.random() * .4));
        hs.push(v);
    }
    const bars = [];
    for (let i = 0; i < BARS; i++) {
        const b = document.createElement('div');
        b.style.cssText = 'flex-shrink:0;width:3px;border-radius:2px;transition:background .1s;background:rgba(201,178,74,.22);';
        b.style.height = Math.round(hs[i] * 34) + 'px';
        wave.appendChild(b);
        bars.push(b);
    }

    let prog = 0, playing = false, raf;

    function fmt(s) {
        s = Math.round(s);
        return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    function upd() {
        const head = Math.floor(prog * BARS);
        bars.forEach((b, i) => {
            b.style.background = i < head ? 'rgba(201,178,74,.72)' : i === head ? '#c9b24a' : 'rgba(201,178,74,.22)';
        });
        const t = fmt(prog * DUR);
        document.getElementById('pTimeCur').textContent = t;
        document.getElementById('pTimeR').textContent = t;
    }

    function tick() {
        if (!playing) return;
        prog = Math.min(prog + 1 / DUR / 60, 1);
        upd();
        if (prog >= 1) { playing = false; setIcon(false); return; }
        raf = requestAnimationFrame(tick);
    }

    function setIcon(p) {
        document.getElementById('pIcon').innerHTML = p
            ? '<rect x="4" y="3" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="10.5" y="3" width="3.5" height="12" rx="1" fill="currentColor"/>'
            : '<polygon points="5,3 15,9 5,15" fill="currentColor"/>';
    }

    document.getElementById('pBtn').addEventListener('click', () => {
        playing = !playing;
        setIcon(playing);
        if (playing) raf = requestAnimationFrame(tick);
        else cancelAnimationFrame(raf);
    });

    wave.addEventListener('click', e => {
        const r = wave.getBoundingClientRect();
        prog = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        upd();
    });

    upd();
})();

/* MODAL DE PORTADAS */
(function() {
    const DATA = {
        ep01: {
            img: 'assets/img/portadas/01-encuentro-unico.jpg',
            label: 'Capítulo 01',
            title: 'Encuentro Único',
            desc: 'Una noche tormentosa. Una figura en la oscuridad. Un cuaderno que no debería existir. El primer expediente del archivo está disponible.',
            actions: `
                <a href="https://open.spotify.com/episode/2gp1emzX6nP5VekSfVL6bd?si=53bedc3c0cd541b6" target="_blank" rel="noopener" class="ep-btn">
                    Escuchar
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5h11M6.5 1l5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>
                <div class="ep-sep"></div>
                <a href="assets/relatos/01-encuentro-unico.pdf" download class="ep-btn-read">
                    Leer
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5h11M6.5 1l5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>`
        },
        ep02: {
            img: 'assets/img/portadas/02-nunca-amanecio.jpg',
            label: 'Capítulo 02',
            title: 'Nunca Amaneció',
            desc: 'Un escritor solo, una novela sin final y una habitación que nunca debió abrirse. A veces la última página se escribe con sangre. El segundo expediente del archivo está disponible.',
            actions: `
                <a href="https://open.spotify.com/show/033o6jOwSmAS9ZO585Mr4I?si=e973b77debf34edd" target="_blank" rel="noopener" class="ep-btn">
                    Escuchar
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5h11M6.5 1l5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>
                <div class="ep-sep"></div>
                <a href="assets/relatos/02-nunca-amanecio.pdf" download class="ep-btn-read">
                    Leer
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5h11M6.5 1l5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>`
        }
    };

    const backdrop = document.getElementById('coverModalBackdrop');
    if (!backdrop) return;
    const imgEl    = document.getElementById('coverModalImg');
    const labelEl  = document.getElementById('coverModalLabel');
    const titleEl  = document.getElementById('coverModalTitle');
    const descEl   = document.getElementById('coverModalDesc');
    const actionsEl= document.getElementById('coverModalActions');
    const closeBtn = document.getElementById('coverModalClose');

    function open(key) {
        const d = DATA[key];
        if (!d) return;
        imgEl.src = d.img;
        imgEl.alt = 'Portada ' + d.title;
        labelEl.textContent = d.label;
        titleEl.textContent = d.title;
        descEl.textContent = d.desc;
        actionsEl.innerHTML = d.actions;
        backdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function close() {
        backdrop.classList.remove('open');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.cover-thumb').forEach(el => {
        el.addEventListener('click', () => open(el.dataset.cover));
    });
    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

window.history.scrollRestoration = 'manual';
window.addEventListener('load', () => window.scrollTo({ top: 0, behavior: 'instant' }));
