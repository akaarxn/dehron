'use strict';

var DEST = 'podcast.html';
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var DURATION = reduce ? 900 : 4200;

/* cursor */
(function(){
    if (window.matchMedia('(pointer: coarse)').matches) return;
    var c = document.getElementById('cursor');
    document.addEventListener('mousemove', function(e){
        c.style.left = e.clientX + 'px';
        c.style.top  = e.clientY + 'px';
        c.style.opacity = '1';
    }, {passive:true});
    document.addEventListener('mouseleave', function(){ c.style.opacity = '0'; });
})();

/* onda de señal: ruido a la derecha, señal restaurada a la izquierda */
(function(){
    var cv = document.getElementById('wave');
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, BARS = 84, seed = [];

    for (var i = 0; i < BARS; i++) seed.push(Math.random());

    function size(){
        var r = cv.getBoundingClientRect();
        W = r.width; H = r.height;
        cv.width  = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var start = performance.now();

    function envelope(i, t){
        var x = i / BARS;
        var a = Math.sin(x * 11.5) * 0.5 + Math.sin(x * 27 + 1.4) * 0.28 + Math.sin(x * 4.1 + t * 1.6) * 0.22;
        return Math.abs(a) * (0.45 + 0.55 * Math.sin(x * Math.PI));
    }

    function frame(now){
        var t = (now - start) / 1000;
        var p = Math.min((now - start) / DURATION, 1);
        ctx.clearRect(0, 0, W, H);

        var gap = W / BARS;
        var mid = H / 2;

        for (var i = 0; i < BARS; i++){
            var x = i * gap + gap / 2;
            var done = (i / BARS) < p;
            var h;
            if (done){
                h = envelope(i, t) * (H * 0.44) + 1.5;
                ctx.strokeStyle = 'rgba(201,178,74,' + (0.30 + 0.45 * (h / (H * 0.44))) + ')';
            } else {
                h = (0.5 + seed[i] * 0.5) * (Math.random() * 3.2) + 0.8;
                ctx.strokeStyle = 'rgba(242,242,247,0.10)';
            }
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(x, mid - h);
            ctx.lineTo(x, mid + h);
            ctx.stroke();
        }

        /* cabezal de lectura */
        if (p < 1){
            var hx = p * W;
            ctx.strokeStyle = 'rgba(201,178,74,.55)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(hx, 4);
            ctx.lineTo(hx, H - 4);
            ctx.stroke();
        }

        if (p < 1) requestAnimationFrame(frame);
        else {
            ctx.strokeStyle = 'rgba(201,178,74,.14)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, mid); ctx.lineTo(W, mid);
            ctx.stroke();
        }
    }
    requestAnimationFrame(frame);
})();

/* registro del archivo */
(function(){
    if (reduce) return;
    var log = document.getElementById('log');
    var meter = document.getElementById('meter-text');

    var lines = [
        { t: 300,  time: '00:01', msg: 'Señal localizada en frecuencia inestable' },
        { t: 1500, time: '00:04', msg: 'Fragmento de audio reconstruido' },
        { t: 2700, time: '00:09', msg: 'Índice de voces disponible', ok: false },
        { t: 3800, time: '00:12', msg: 'Acceso concedido', ok: true }
    ];

    lines.forEach(function(l){
        setTimeout(function(){
            var li = document.createElement('li');
            if (l.ok) li.className = 'ok';
            li.innerHTML = '<span class="t">' + l.time + '</span><span class="m">' + l.msg + '</span>';
            log.appendChild(li);
            if (l.ok) meter.textContent = 'Abriendo el registro';
        }, l.t);
    });
})();

/* salida */
var gone = false;
function open(){
    if (gone) return;
    gone = true;
    document.getElementById('gate').classList.add('out');
    document.getElementById('enter').style.opacity = '0';
    setTimeout(function(){ window.location.replace(DEST); }, 420);
}

setTimeout(open, DURATION + 350);

/* saltar la espera */
document.addEventListener('click', function(e){
    if (e.target.closest('#enter')) { e.preventDefault(); }
    open();
});
document.addEventListener('keydown', function(e){
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') open();
});
