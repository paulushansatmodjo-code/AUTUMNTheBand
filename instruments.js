/* AUTUMN* — playable keyboard, guitar and drums (Web Audio, no files needed). */
(function () {
    'use strict';
    var ctx = null, master = null, noiseBuf = null;

    function audio() {
        if (!ctx) {
            var AC = window.AudioContext || window.webkitAudioContext;
            ctx = new AC();
            master = ctx.createGain(); master.gain.value = 0.7;
            var comp = ctx.createDynamicsCompressor();
            master.connect(comp); comp.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }
    function noise() {
        var c = audio();
        if (!noiseBuf) {
            noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
            var d = noiseBuf.getChannelData(0);
            for (var n = 0; n < d.length; n++) d[n] = Math.random() * 2 - 1;
        }
        var s = c.createBufferSource(); s.buffer = noiseBuf; return s;
    }
    function env(g, t, peak, dur) {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }

    function key(freq) {
        var c = audio(), t = c.currentTime;
        [['triangle', 1, 0.35], ['sine', 2, 0.12]].forEach(function (p) {
            var o = c.createOscillator(), g = c.createGain();
            o.type = p[0]; o.frequency.value = freq * p[1];
            env(g, t, p[2], 1.2);
            o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.3);
        });
    }

    function pluck(freq) {
        var c = audio(), sr = c.sampleRate, len = Math.floor(sr * 2.2);
        var buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
        var N = Math.max(2, Math.round(sr / freq)), line = new Float32Array(N), p = 0;
        for (var k = 0; k < N; k++) line[k] = Math.random() * 2 - 1;
        for (var j = 0; j < len; j++) {
            var a = line[p], b = line[(p + 1) % N];
            line[p] = (a + b) * 0.5 * 0.997; d[j] = a; p = (p + 1) % N;
        }
        var s = c.createBufferSource(), g = c.createGain();
        s.buffer = buf; g.gain.value = 0.45;
        s.connect(g); g.connect(master); s.start();
    }

    var drums = {
        kick: function (c, t) {
            var o = c.createOscillator(), g = c.createGain();
            o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
            env(g, t, 1, 0.4); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.45);
        },
        snare: function (c, t) {
            var n = noise(), f = c.createBiquadFilter(), g = c.createGain();
            f.type = 'highpass'; f.frequency.value = 1200; env(g, t, 0.6, 0.2);
            n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + 0.25);
            var o = c.createOscillator(), g2 = c.createGain();
            o.type = 'triangle'; o.frequency.value = 190; env(g2, t, 0.4, 0.12);
            o.connect(g2); g2.connect(master); o.start(t); o.stop(t + 0.15);
        },
        hat: function (c, t, dur) {
            var n = noise(), f = c.createBiquadFilter(), g = c.createGain();
            f.type = 'highpass'; f.frequency.value = 7000; env(g, t, 0.35, dur);
            n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + dur + 0.05);
        },
        tom: function (c, t) {
            var o = c.createOscillator(), g = c.createGain();
            o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(100, t + 0.25);
            env(g, t, 0.8, 0.4); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.45);
        }
    };
    function drum(name) {
        var c = audio(), t = c.currentTime;
        if (name === 'kick') drums.kick(c, t);
        if (name === 'snare') drums.snare(c, t);
        if (name === 'hat') drums.hat(c, t, 0.06);
        if (name === 'open') drums.hat(c, t, 0.35);
        if (name === 'tom') drums.tom(c, t);
        if (name === 'crash') drums.hat(c, t, 1.3);
    }

    function flash(el) {
        el.classList.add('is-down'); setTimeout(function () { el.classList.remove('is-down'); }, 130);
        /* ring-out animation, restarted on every hit */
        el.classList.remove('is-ring'); void el.offsetWidth; el.classList.add('is-ring');
        clearTimeout(el._ringT); el._ringT = setTimeout(function () { el.classList.remove('is-ring'); }, 650);
        /* make the instrument picture bounce while it is played */
        var panel = el.closest && el.closest('.instrument-panel');
        var pic = panel && document.querySelector('[data-instrument="' + panel.id.replace('panel-', '') + '"] picture');
        if (pic) { pic.classList.remove('is-played'); void pic.offsetWidth; pic.classList.add('is-played'); }
    }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

    /* ----- Keyboard ----- */
    var kbRoot = document.getElementById('keyboard-ui');
    var kbMap = {};
    if (kbRoot) {
        var whites = [['C4', 261.63, 'a'], ['D4', 293.66, 's'], ['E4', 329.63, 'd'], ['F4', 349.23, 'f'], ['G4', 392.0, 'g'], ['A4', 440.0, 'h'], ['B4', 493.88, 'j'], ['C5', 523.25, 'k']];
        var blacks = [['C#4', 277.18, 'w', 0], ['D#4', 311.13, 'e', 1], ['F#4', 369.99, 't', 3], ['G#4', 415.3, 'y', 4], ['A#4', 466.16, 'u', 5]];
        var piano = el('div', 'piano');
        whites.forEach(function (w) {
            var b = el('button', 'piano-key', w[0] + '<small>' + w[2].toUpperCase() + '</small>');
            b.type = 'button'; b.setAttribute('aria-label', 'Play ' + w[0]);
            b.addEventListener('pointerdown', function () { key(w[1]); flash(b); });
            kbMap[w[2]] = function () { key(w[1]); flash(b); };
            piano.appendChild(b);
        });
        blacks.forEach(function (k) {
            var b = el('button', 'piano-key black', '<small>' + k[2].toUpperCase() + '</small>');
            b.type = 'button'; b.setAttribute('aria-label', 'Play ' + k[0]);
            b.style.left = 'calc(14px + (100% - 28px) * ' + (k[3] + 1) / 8 + ')';
            b.addEventListener('pointerdown', function () { key(k[1]); flash(b); });
            kbMap[k[2]] = function () { key(k[1]); flash(b); };
            piano.appendChild(b);
        });
        kbRoot.appendChild(piano);
    }

    /* ----- Guitar ----- */
    var gtRoot = document.getElementById('guitar-ui');
    var gtMap = {}, strumFn = null;
    if (gtRoot) {
        var base = [82.41, 110, 146.83, 196, 246.94, 329.63];
        var names = ['E', 'A', 'D', 'G', 'B', 'e'];
        var chords = { 'Open strings': [0, 0, 0, 0, 0, 0], 'Em': [0, 2, 2, 0, 0, 0], 'G': [3, 2, 0, 0, 0, 3], 'C': [-1, 3, 2, 0, 1, 0], 'D': [-1, -1, 0, 2, 3, 2], 'Am': [-1, 0, 2, 2, 1, 0] };
        var chord = 'Open strings';
        var picker = el('div', 'chord-picker'), btns = [];
        Object.keys(chords).forEach(function (name) {
            var b = el('button', '', name); b.type = 'button'; b.setAttribute('aria-pressed', name === chord);
            b.addEventListener('click', function () { chord = name; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); });
            btns.push(b); picker.appendChild(b);
        });
        var strum = el('button', 'strum-btn', 'Strum (space)'); strum.type = 'button';
        picker.appendChild(strum);
        var strings = el('div', 'strings'), sb = [];
        function freq(i) { var f = chords[chord][i]; return f < 0 ? null : base[i] * Math.pow(2, f / 12); }
        function play(i) { var f = freq(i); if (f) { pluck(f); flash(sb[i]); } }
        for (var s = 5; s >= 0; s--) (function (i) {
            var b = el('button', 'string-btn', '<span>' + names[i] + '</span>');
            b.type = 'button'; b.style.setProperty('--w', (1 + (5 - i) * 0.0 + (5 - i) * 0.5 + 0.5) + 'px');
            b.setAttribute('aria-label', 'Pluck string ' + (i + 1) + ' (' + names[i] + ')');
            b.addEventListener('pointerdown', function () { play(i); });
            sb[i] = b; strings.appendChild(b); gtMap[String(i + 1)] = function () { play(i); };
        })(s);
        strumFn = function () { for (var i = 0; i < 6; i++) (function (k) { setTimeout(function () { play(k); }, k * 35); })(i); };
        strum.addEventListener('click', strumFn);
        gtRoot.appendChild(picker); gtRoot.appendChild(strings);
    }

    /* ----- Drums ----- */
    var drRoot = document.getElementById('drums-ui');
    var drMap = {};
    if (drRoot) {
        var pads = [['kick', 'Kick', 'z'], ['snare', 'Snare', 'x'], ['hat', 'Hi-hat', 'c'], ['open', 'Open hat', 'v'], ['tom', 'Tom', 'b'], ['crash', 'Crash', 'n']];
        var grid = el('div', 'drum-grid');
        pads.forEach(function (p) {
            var b = el('button', 'drum-pad', '<span>' + p[1] + '<small>' + p[2].toUpperCase() + '</small></span>');
            b.type = 'button';
            b.addEventListener('pointerdown', function () { drum(p[0]); flash(b); });
            drMap[p[2]] = function () { drum(p[0]); flash(b); };
            grid.appendChild(b);
        });
        drRoot.appendChild(grid);
    }

    /* ----- Computer keyboard: only the visible instrument responds ----- */
    document.addEventListener('keydown', function (e) {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (/input|textarea|select/i.test(e.target.tagName)) return;
        var k = e.key.toLowerCase();
        function shown(id) { var p = document.getElementById(id); return p && !p.hidden; }
        if (shown('panel-keyboard') && kbMap[k]) { kbMap[k](); e.preventDefault(); }
        else if (shown('panel-guitar')) {
            if (gtMap[k]) { gtMap[k](); e.preventDefault(); }
            else if (k === ' ' && strumFn) { strumFn(); e.preventDefault(); }
        }
        else if (shown('panel-drums') && drMap[k]) { drMap[k](); e.preventDefault(); }
    });

    /* ----- Instrument carousel -> panels ----- */
    var car = document.getElementById('instrument-carousel');
    if (car) car.addEventListener('carousel-pick', function (e) {
        var id = 'panel-' + e.detail.item.dataset.instrument;
        ['panel-guitar', 'panel-keyboard', 'panel-drums'].forEach(function (p) { document.getElementById(p).hidden = (p !== id); });
        document.getElementById('instrument-hint').hidden = true;
        document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
})();
