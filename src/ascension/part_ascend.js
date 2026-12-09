/* The ascension: a figure rising through the clouds while Jorge's teaching passes by.
   Scroll drives the climb: night, dawn, open sky, through the cloud, above it, into light. */
(function () {
  var NL = window.NL || {};
  var doc = document.documentElement;

  /* The ribbon of words loops seamlessly once its track is doubled. */
  var rib = document.getElementById('nlRib');
  if (rib) rib.innerHTML += rib.innerHTML;

  /* Page progress under the nav: the light climbs from root to crown. */
  var nav = document.getElementById('nav');
  if (nav) {
    var pr = document.createElement('i');
    pr.className = 'nl-prog';
    nav.appendChild(pr);
    var ticking = false;
    var upd = function () {
      ticking = false;
      var m = doc.scrollHeight - window.innerHeight;
      pr.style.setProperty('--nlp', m > 0 ? Math.min(1, Math.max(0, window.pageYOffset / m)).toFixed(4) : '0');
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  var sec = document.getElementById('teaching');
  var stage = document.getElementById('ascStage');
  var cv = document.getElementById('ascCv');
  var safe = document.getElementById('ascSafe');
  /* Reduce Motion phones still get the scene, scroll-driven only: nothing drifts, pulses or streaks on its own. */
  var calm = !!NL.reduce;
  var live = !!(sec && stage && cv && cv.getContext);

  if (live) {
    doc.style.setProperty('--asc-w', doc.clientWidth + 'px');
    sec.classList.add('asc-live');
    stage.classList.add('asc-night');
  }

  if (!live) return;

  var ctx = cv.getContext('2d');
  if (!ctx) { sec.classList.remove('asc-live'); stage.classList.remove('asc-night'); return; }
  var beats = [].slice.call(sec.querySelectorAll('.asc-b'));
  /* how long each beat holds the screen, as a share of the climb */
  var WT = [1.05, 0.8, 1, 0.9, 1.1, 1.7, 0.9, 1], P0 = 0.045, P1 = 0.93, BS = [], BL = [], wsum = 0;
  for (var b = 0; b < beats.length; b++) wsum += WT[b] || 1;
  for (b = 0; b < beats.length; b++) {
    beats[b]._k = [].slice.call(beats[b].children);
    beats[b]._st = Math.min(0.13, 0.5 / beats[b]._k.length);
    BL[b] = (P1 - P0) * (WT[b] || 1) / wsum;
    BS[b] = b ? BS[b - 1] + BL[b - 1] : P0;
  }
  var DS = BS[5], DL = BL[5], FS = BS[beats.length - 1];

  var W = 0, H = 0, S = 1, SH = 0, T = 0, last = 0, raf = 0, running = false;
  var ps = 0, pPrev = 0, sv = 0;
  var sprites = [], night = [], clouds = [], figD = null, figL = null, raysSp = null;
  var fh = 0, fx = 0, fy = 0, kf = 1;
  var CHK = ['root', 'sacral', 'solar', 'heart', 'throat', 'third', 'crown'];
  var CHY = [-14, -40, -68, -104, -143, -170, -193];
  var CHC = CHK.map(function (k) { return (NL.CH && NL.CH[k]) ? NL.CH[k].rgb : [197, 140, 255]; });

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ss(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

  /* ---- clouds: painted once, then drifted as sprites ---- */
  function puff(g, x, y, r) {
    var q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(255,255,255,1)');
    q.addColorStop(0.78, 'rgba(255,255,255,.97)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
  function mkCloud(seed) {
    var w = 900, h = 546, c = mk(w, h), g = c.getContext('2d'), r = rng(seed), i;
    var base = h * 0.72, n = 30 + Math.floor(r() * 14);
    for (i = 0; i < n; i++) {
      var gx = (r() + r() + r()) / 3;
      var x = w * (0.13 + 0.74 * gx);
      var d = Math.max(0.05, Math.min(1, 1 - Math.abs(x - w / 2) / (w * 0.4)));
      var rad = w * (0.05 + 0.1 * d * (0.5 + 0.5 * r()) + 0.03 * r());
      var y = base - rad * 0.5 - d * r() * h * 0.3;
      puff(g, x, y, rad);
    }
    g.globalCompositeOperation = 'source-atop';
    var sh = g.createLinearGradient(0, h * 0.2, 0, h * 0.86);
    sh.addColorStop(0, 'rgba(140,156,236,0)');
    sh.addColorStop(0.55, 'rgba(140,156,236,.2)');
    sh.addColorStop(1, 'rgba(118,140,232,.7)');
    g.fillStyle = sh; g.fillRect(0, 0, w, h);
    for (i = 0; i < 7; i++) {
      var sx = w * (0.2 + 0.6 * r()), sy = base - h * (0.02 + 0.2 * r()), sr = w * (0.06 + 0.07 * r());
      var sg = g.createRadialGradient(sx, sy + sr * 0.5, 0, sx, sy + sr * 0.5, sr);
      sg.addColorStop(0, 'rgba(150,164,238,.32)'); sg.addColorStop(1, 'rgba(150,164,238,0)');
      g.fillStyle = sg; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2.5);
    }
    g.globalCompositeOperation = 'destination-out';
    var fl = g.createLinearGradient(0, base - 8, 0, base + h * 0.17);
    fl.addColorStop(0, 'rgba(0,0,0,0)'); fl.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = fl; g.fillRect(0, base - 8, w, h);
    g.globalCompositeOperation = 'source-over';
    return c;
  }
  function mkNight(src) {
    var c = mk(src.width, src.height), g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(40,22,100,.82)'; g.fillRect(0, 0, c.width, c.height);
    var rim = g.createLinearGradient(0, c.height * 0.12, 0, c.height * 0.55);
    rim.addColorStop(0, 'rgba(226,204,255,.62)'); rim.addColorStop(1, 'rgba(226,204,255,0)');
    g.fillStyle = rim; g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /* ---- the figure ---- */
  function limb(g, x1, y1, r1, x2, y2, r2) {
    var a = Math.atan2(y2 - y1, x2 - x1), nx = Math.sin(a), ny = -Math.cos(a);
    g.beginPath();
    g.moveTo(x1 + nx * r1, y1 + ny * r1);
    g.lineTo(x2 + nx * r2, y2 + ny * r2);
    g.arc(x2, y2, r2, a - 1.5708, a + 1.5708);
    g.lineTo(x1 - nx * r1, y1 - ny * r1);
    g.arc(x1, y1, r1, a + 1.5708, a + 4.7124);
    g.closePath(); g.fill();
  }
  function body(g) {
    g.beginPath(); g.ellipse(0, -168, 14.5, 18.5, 0, 0, 6.2832); g.fill();
    g.fillRect(-6, -154, 12, 16);
    for (var s = -1; s <= 1; s += 2) {
      g.save(); g.scale(s, 1);
      g.beginPath();
      g.moveTo(1, -146); g.lineTo(-6, -147);
      g.bezierCurveTo(-11, -141, -22, -139, -32, -134);
      g.bezierCurveTo(-31, -118, -27, -104, -24.5, -92);
      g.bezierCurveTo(-21, -76, -19.5, -64, -20, -50);
      g.bezierCurveTo(-22, -38, -24.5, -28, -24.5, -16);
      g.bezierCurveTo(-24.5, 20, -19, 56, -16, 84);
      g.bezierCurveTo(-16.5, 110, -13, 138, -10, 160);
      g.lineTo(-8.5, 186); g.quadraticCurveTo(-5, 190, -2.5, 184);
      g.lineTo(-3, 160);
      g.bezierCurveTo(-2.5, 120, -1.5, 60, -1, 4);
      g.lineTo(1, 0); g.closePath(); g.fill();
      limb(g, -29, -131, 6.5, -51, -92, 5);
      limb(g, -51, -92, 5, -69, -53, 3.6);
      limb(g, -69, -53, 3.6, -77, -36, 2.6);
      g.restore();
    }
  }
  function mkFigure(col, glow) {
    var pad = glow ? Math.ceil(fh * 0.24) : 4;
    var w = 190 * kf + pad * 2, h = 384 * kf + pad * 2;
    var c = mk(w * S, h * S), g = c.getContext('2d');
    g.setTransform(S * kf, 0, 0, S * kf, (w / 2) * S, (pad + 190 * kf) * S);
    g.fillStyle = col;
    if (glow) { g.shadowColor = 'rgba(255,240,200,.95)'; g.shadowBlur = fh * 0.085 * S; }
    body(g);
    if (glow) { g.shadowBlur = fh * 0.03 * S; g.shadowColor = 'rgba(255,255,255,1)'; body(g); }
    c._pad = pad; c._w = w; c._h = h;
    return c;
  }

  function mkRays() {
    var n = 640, c = mk(n, n), g = c.getContext('2d'), r = rng(9);
    g.translate(n / 2, n / 2); g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 46; i++) {
      var an = r() * 6.2832, len = n * 0.5 * (0.4 + 0.6 * r()), hw = 0.01 + 0.028 * r(), a = 0.08 + 0.22 * r();
      var gr = g.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len);
      gr.addColorStop(0, 'rgba(255,246,222,' + a.toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(226,190,255,' + (a * 0.45).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(226,190,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
      g.lineTo(Math.cos(an - hw) * len, Math.sin(an - hw) * len);
      g.lineTo(Math.cos(an + hw) * len, Math.sin(an + hw) * len);
      g.closePath(); g.fill();
    }
    return c;
  }
  function hash(i, s) { var v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }

  function seedClouds() {
    clouds = [];
    var r = rng(77), bw = Math.max(W * 0.62, 380);
    /* count, min scale, max scale, speed, alpha, in front of the figure */
    var L = [[6, 0.42, 0.7, 0.22, 0.8, 0], [6, 0.85, 1.35, 0.55, 0.97, 0], [3, 1.7, 2.4, 1.15, 0.94, 0], [2, 2.2, 2.9, 1.7, 0.24, 1]];
    for (var li = 0; li < L.length; li++) {
      for (var i = 0; i < L[li][0]; i++) {
        var sc = L[li][1] + (L[li][2] - L[li][1]) * r(), w = bw * sc, h = w * 340 / 560;
        clouds.push({ sp: Math.floor(r() * sprites.length), w: w, h: h, x: -0.5 * w + r() * W, y: -h + r() * (H + 1.3 * h), f: L[li][3], a: L[li][4], front: L[li][5], flip: r() < 0.5, r: r });
      }
    }
  }

  function resize() {
    var w = Math.round(stage.clientWidth), h = Math.round(stage.clientHeight);
    if (!w || !h) return;
    if (w === W && h === H) return;
    W = w; H = h; SH = safe.clientHeight || H;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    S = Math.max(0.75, Math.min(dpr, Math.sqrt(2400000 / (W * H))));
    cv.width = Math.round(W * S); cv.height = Math.round(H * S);
    fh = Math.min(SH * 0.34, W * 0.6, 340); kf = fh / 380;
    fx = W / 2; fy = Math.max(SH * 0.345, 78 + fh / 2);
    if (!sprites.length) {
      for (var i = 0; i < 6; i++) { sprites.push(mkCloud(1301 + i * 97)); night.push(mkNight(sprites[i])); }
      raysSp = mkRays();
    }
    figD = mkFigure('#0b0619', false);
    figL = mkFigure('#ffffff', true);
    seedClouds();
  }

  function drawCloud(c, alpha) {
    if (alpha <= 0.004) return;
    ctx.globalAlpha = alpha;
    if (c.flip) { ctx.save(); ctx.translate(c.x + c.w, c.y); ctx.scale(-1, 1); ctx.drawImage(sprites[c.sp], 0, 0, c.w, c.h); ctx.restore(); }
    else ctx.drawImage(sprites[c.sp], c.x, c.y, c.w, c.h);
  }

  function glow(x, y, r, rgb, a) {
    if (a <= 0.004 || r <= 0) return;
    var q = ctx.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')');
    q.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
    ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function texts() {
    var N = beats.length;
    for (var k = 0; k < N; k++) {
      var bt = beats[k], t = (ps - BS[k]) / BL[k], fin = k === N - 1;
      var on = t > -0.02 && (fin || t < 1.02);
      if (!on) {
        if (bt._on) { bt._on = false; bt.classList.remove('asc-on'); for (var j = 0; j < bt._k.length; j++) bt._k[j].style.opacity = '0'; }
        continue;
      }
      if (!bt._on) { bt._on = true; bt.classList.add('asc-on'); }
      var out = fin ? 0 : ease(clamp((t - 0.8) / 0.2));
      for (var i = 0; i < bt._k.length; i++) {
        var u = ease(clamp((t - i * bt._st) / 0.2));
        var el = bt._k[i];
        el.style.opacity = (u * (1 - out)).toFixed(3);
        el.style.transform = 'translate3d(0,' + ((1 - u) * -16 + out * 56).toFixed(1) + 'px,0) scale(' + (0.96 + 0.04 * u + out * 0.03).toFixed(3) + ')';
      }
    }
  }

  var dead = false;
  function fail(err) {
    /* If anything goes wrong on a device, fall back to the still version of the section, never a broken one. */
    dead = true; stop();
    sec.classList.remove('asc-live'); stage.classList.remove('asc-night');
    for (var b = 0; b < beats.length; b++) for (var j = 0; j < beats[b]._k.length; j++) { beats[b]._k[j].style.opacity = ''; beats[b]._k[j].style.transform = ''; }
    if (window.console) console.warn('ascension scene stopped', err);
  }
  function frame(now) {
    if (dead) return;
    if (running) raf = requestAnimationFrame(frame);
    try { draw(now); } catch (err) { fail(err); }
  }
  function draw(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; T += dt;
    var Tm = calm ? 0 : T;

    var rc = sec.getBoundingClientRect(), span = rc.height - H;
    var p = span > 0 ? clamp(-rc.top / span) : 0;
    ps += (p - ps) * Math.min(1, dt * 8);
    if (Math.abs(p - ps) < 0.0002) ps = p;
    var dp = ps - pPrev; pPrev = ps;
    sv += (Math.abs(dp) / dt - sv) * Math.min(1, dt * 6);

    var dawn = ss(0.004, 0.075, ps);
    var skyA = dawn * (1 - ss(DS + 0.006, DS + 0.028, ps));
    var veil = ss(DS - 0.034, DS + 0.008, ps) * (1 - ss(DS + 0.036, DS + 0.078, ps));
    var spaceA = ss(DS + 0.01, DS + 0.036, ps);
    var cloudA = (0.14 + 0.86 * dawn) * (1 - ss(DS + 0.002, DS + 0.02, ps));
    var figA = ss(0, 0.05, ps);
    var Lm = ss(DS + 0.37 * DL, DS + 0.66 * DL, ps);
    var k = kf, i, c;

    stage.classList.toggle('asc-night', Math.max(skyA, veil) < 0.5);

    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);

    /* sky */
    if (skyA > 0.004) {
      var warm = 1 - ss(0.03, 0.2, ps);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgb(169,166,244)');
      g.addColorStop(0.52, 'rgb(' + Math.round(mix(143, 196, warm)) + ',' + Math.round(mix(176, 168, warm)) + ',' + Math.round(mix(243, 240, warm)) + ')');
      g.addColorStop(1, 'rgb(' + Math.round(mix(111, 248, warm)) + ',' + Math.round(mix(180, 170, warm)) + ',' + Math.round(mix(240, 214, warm)) + ')');
      ctx.globalAlpha = skyA; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      glow(fx, fy - fh * 0.42, fh * 1.7, [255, 255, 255], 0.42 * skyA);
    }

    /* above the clouds the stage paints its own night, so nothing behind it competes with the figure */
    if (spaceA > 0.004) {
      ctx.globalAlpha = spaceA;
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#070316'); bg.addColorStop(0.5, '#140a36'); bg.addColorStop(1, '#27145c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      glow(W * 0.18, H * 0.3, Math.max(W, H) * 0.5, [122, 76, 255], 0.2);
      glow(W * 0.86, H * 0.52, Math.max(W, H) * 0.45, [255, 106, 213], 0.12);
      ctx.fillStyle = '#fff';
      for (i = 0; i < 130; i++) {
        var sx2 = hash(i, 1) * W, sy2 = ((hash(i, 2) + Tm * 0.004 * (1 + i % 3) + ps * (0.6 + (i % 4) * 0.5)) % 1) * H;
        var sz = 0.6 + hash(i, 3) * 1.3;
        ctx.globalAlpha = spaceA * (0.3 + 0.7 * Math.abs(Math.sin(Tm * (0.5 + hash(i, 4)) + i)));
        ctx.fillRect(sx2, sy2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    /* clouds fall past as the figure climbs; scrolling back lifts them again */
    var dy = (calm ? 0 : 60 * (H / 900) * dt) + dp * H * 7.5;
    for (i = 0; i < clouds.length; i++) {
      c = clouds[i];
      c.y += dy * c.f;
      if (c.y > H + c.h * 0.1) { c.y -= H + c.h * 1.3; c.x = -0.5 * c.w + c.r() * W; c.sp = Math.floor(c.r() * sprites.length); }
      else if (c.y < -c.h * 1.2) { c.y += H + c.h * 1.3; c.x = -0.5 * c.w + c.r() * W; }
      if (!c.front) drawCloud(c, c.a * cloudA);
    }
    ctx.globalAlpha = 1;

    /* above the clouds: a sea of them, lit from above, sinking away */
    if (spaceA > 0.004) {
      var seaY = H * (0.63 + 0.25 * ss(DS + 0.03, 0.98, ps));
      var cw = Math.max(W * 0.62, 420), ch = cw * 340 / 560, step = cw * 0.4;
      var nrow = Math.ceil(W / step) + 4, total = nrow * step;
      for (var row = 0; row < 2; row++) {
        var sc = row ? 1.3 : 0.85, off = (Tm * (row ? 9 : 5) + row * 137) % total;
        ctx.globalAlpha = spaceA * (row ? 1 : 0.8);
        for (i = 0; i < nrow; i++) {
          var x = ((i * step + off) % total) - cw * sc * 0.6;
          var yy = seaY + (row ? H * 0.09 : 0) + Math.sin(i * 12.9898 + row * 4.1) * H * 0.018 - ch * sc * 0.6;
          ctx.drawImage(night[(i * 7 + row * 3) % night.length], x, yy, cw * sc, ch * sc);
        }
        if (row) {
          var fill = ctx.createLinearGradient(0, seaY + H * 0.12, 0, seaY + H * 0.34);
          fill.addColorStop(0, 'rgba(58,36,128,0)'); fill.addColorStop(1, 'rgba(48,28,112,.92)');
          ctx.fillStyle = fill; ctx.fillRect(0, seaY + H * 0.12, W, H);
        }
      }
      ctx.globalAlpha = 1;
    }

    /* the figure */
    var yy0 = fy - Math.max(0, Math.min(SH * 0.035, fy - fh / 2 - 84)) * ss(FS, FS + 0.08, ps) + Math.sin(Tm * 1.1) * fh * 0.018;
    var lit = [], sum = 0, ar = 0, ag = 0, ab = 0;
    for (i = 0; i < 7; i++) {
      var th = 0.07 + i * (DS - 0.13) / 6; lit[i] = ss(th, th + 0.035, ps);
      sum += lit[i]; ar += CHC[i][0] * lit[i]; ag += CHC[i][1] * lit[i]; ab += CHC[i][2] * lit[i];
    }
    var A = sum / 7, hx = fx, hy = yy0 - 104 * k;
    if (sum > 0.01) glow(hx, hy, fh * (0.42 + 0.55 * A), [Math.round(ar / sum), Math.round(ag / sum), Math.round(ab / sum)], 0.36 * A * (1 - 0.5 * Lm) * figA);

    if (Lm > 0.004) {
      ctx.globalCompositeOperation = 'lighter';
      var R = Math.max(W, H) * 0.78 * (0.55 + 0.45 * Lm);
      for (i = 0; i < 2; i++) {
        ctx.save(); ctx.translate(hx, hy); ctx.rotate((i ? -1 : 1) * Tm * (i ? 0.03 : 0.045) + i * 1.3);
        ctx.globalAlpha = Lm * (i ? 0.6 : 0.95) * (0.85 + 0.15 * Math.sin(Tm * 0.9 + i * 2));
        ctx.drawImage(raysSp, -R, -R, R * 2, R * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      glow(hx, hy, fh * 1.15, [255, 246, 220], 0.5 * Lm);
      ctx.globalCompositeOperation = 'source-over';
    }

    glow(fx, yy0 - 176 * k, 36 * k, [255, 255, 255], 0.98 * figA);
    glow(fx, yy0 - 176 * k, 20 * k, [255, 255, 255], 0.98 * figA);
    if (figD && Lm < 0.996) {
      ctx.globalAlpha = figA * (1 - Lm);
      ctx.drawImage(figD, fx - figD._w / 2, yy0 - 190 * k - figD._pad, figD._w, figD._h);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(fx - 8.5 * k, yy0 - 177 * k); ctx.lineTo(fx + 8.5 * k, yy0 - 177 * k); ctx.lineTo(fx, yy0 - 158 * k); ctx.closePath(); ctx.fill();
    }
    if (figL && Lm > 0.004) {
      ctx.globalAlpha = Lm;
      ctx.drawImage(figL, fx - figL._w / 2, yy0 - 190 * k - figL._pad, figL._w, figL._h);
    }
    ctx.globalAlpha = 1;

    var hp = ss(BS[0] + 0.3 * BL[0], BS[0] + 0.6 * BL[0], ps) * (1 - ss(BS[0] + 0.7 * BL[0], BS[0] + 1.05 * BL[0], ps));
    if (hp > 0.004) glow(fx, hy, 40 * k * (1 + 0.15 * Math.sin(Tm * 5)), [255, 79, 184], 0.9 * hp);
    for (i = 0; i < 7; i++) {
      if (lit[i] < 0.01) continue;
      var cy = yy0 + CHY[i] * k, pu = 1 + 0.14 * Math.sin(Tm * 2.2 + i);
      glow(fx, cy, 17 * k * pu, CHC[i], 0.95 * lit[i]);
      ctx.globalAlpha = lit[i]; ctx.fillStyle = 'rgb(' + Math.round(mix(CHC[i][0], 255, 0.55)) + ',' + Math.round(mix(CHC[i][1], 255, 0.55)) + ',' + Math.round(mix(CHC[i][2], 255, 0.55)) + ')';
      ctx.beginPath(); ctx.arc(fx, cy, 3.3 * k, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* wisps in front, then the white of the cloud we pass through */
    for (i = 0; i < clouds.length; i++) if (clouds[i].front) drawCloud(clouds[i], clouds[i].a * cloudA);
    ctx.globalAlpha = 1;
    if (veil > 0.004) { ctx.globalAlpha = veil; ctx.fillStyle = '#fbfaff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

    /* speed: light streaks when the scroll moves fast */
    var sp = Math.min(1, sv * 2.4);
    if (!calm && sp > 0.03) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      for (i = 0; i < 28; i++) {
        var hxs = (Math.sin(i * 127.1) * 43758.5453) % 1; hxs = hxs < 0 ? hxs + 1 : hxs;
        var hys = (Math.sin(i * 311.7) * 24634.6345) % 1; hys = hys < 0 ? hys + 1 : hys;
        var y1 = (((hys + ps * (22 + i % 5 * 6)) % 1) + 1) % 1 * (H + 160) - 80, ln = 30 + 120 * sp * (0.4 + hys);
        ctx.globalAlpha = sp * (0.18 + 0.4 * hxs);
        ctx.beginPath(); ctx.moveTo(hxs * W, y1); ctx.lineTo(hxs * W, y1 + ln); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* in the dark, the stage melts into the page above and below it */
    var e = 1 - Math.max(skyA, veil);
    if (e > 0.01) {
      ctx.globalCompositeOperation = 'destination-out';
      var eT = Math.min(110, H * 0.12), eB = Math.min(190, H * 0.2);
      var ft = ctx.createLinearGradient(0, 0, 0, eT);
      ft.addColorStop(0, 'rgba(0,0,0,' + e.toFixed(3) + ')'); ft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ft; ctx.fillRect(0, 0, W, eT);
      var fb = ctx.createLinearGradient(0, H - eB, 0, H);
      fb.addColorStop(0, 'rgba(0,0,0,0)'); fb.addColorStop(1, 'rgba(0,0,0,' + e.toFixed(3) + ')');
      ctx.fillStyle = fb; ctx.fillRect(0, H - eB, W, eB);
      ctx.globalCompositeOperation = 'source-over';
    }

    texts();
  }

  function start() { if (running || dead) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  try { resize(); } catch (err) { fail(err); return; }
  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      doc.style.setProperty('--asc-w', doc.clientWidth + 'px');
      try { resize(); } catch (err) { fail(err); return; }
      if (!running) frame(performance.now());
    }, 160);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else stop(); }, { rootMargin: '10% 0px 10% 0px' }).observe(sec);
  } else start();
  frame(performance.now());
})();
