/*
 * Scroll story engine. Pure DOM, no React. Call initScrollStory(root, options) from an effect;
 * it returns a cleanup function.
 *
 * root must contain (data-ss attributes): stage, layers, caps, plaque, hint, contact, prog, copy, note, tel, to-contact, to-plan
 */
export function initScrollStory(root, options) {
  var q = function (name) { return root.querySelector('[data-ss="' + name + '"]'); };
  var track = root, stage = q('stage'), layers = q('layers'), caps = q('caps');
  var plaque = q('plaque'), hint = q('hint'), contact = q('contact'), prog = q('prog');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EVENTS = options.events;
  var disposed = false, raf = 0, blobUrls = [];

  /* Timeline, as fractions of the scroll length */
  var T = {
    gateA: 0.02, gateB: 0.19,
    zoomA: 0.20, zoomB: 0.31,
    evA: 0.355, evB: 0.615,
    walkIn: 0.60, walkA: 0.62, walkB: 0.88,
    endA: 0.89, endB: 0.96,
    cardA: 0.93, cardB: 0.985
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function mkImg(src) {
    var i = document.createElement('img');
    i.className = 'ss-layer'; i.src = src; i.alt = ''; i.decoding = 'async'; i.draggable = false;
    layers.appendChild(i); return i;
  }
  function mkVid(src, poster) {
    var v = document.createElement('video');
    v.className = 'ss-layer'; v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.poster = poster; v.setAttribute('aria-hidden', 'true');
    v._want = 0;
    /* Download the whole file first so scrubbing never depends on server range support. */
    var direct = function () { if (!disposed) v.src = src; };
    try {
      fetch(src).then(function (r) { if (!r.ok) throw new Error('video'); return r.blob(); })
        .then(function (b) {
          if (disposed) return;
          var u = URL.createObjectURL(b); blobUrls.push(u); v.src = u;
        }, direct);
    } catch (e) { direct(); }
    v.addEventListener('seeked', function () { pump(v); });
    layers.appendChild(v); return v;
  }
  function pump(v) {
    if (v.seeking || v.readyState < 1) return;
    if (Math.abs(v.currentTime - v._want) > 0.03) { try { v.currentTime = v._want; } catch (e) {} }
  }
  function seek(v, f) {
    var d = v.duration && isFinite(v.duration) ? v.duration : 7.9;
    v._want = clamp(f, 0, 1) * Math.max(0, d - 0.05);
    pump(v);
  }

  var Lback = mkImg(options.backdrop);
  var Vwalk = mkVid(options.walkVideo, options.walkPoster);
  var evImgs = EVENTS.map(function (e) { return mkImg(e.src); });
  var Lb2 = mkImg(options.courtyard);
  var Vgate = mkVid(options.gateVideo, options.gatePoster);

  /* captions */
  var step = (T.evB - T.evA) / EVENTS.length;
  var capList = [{ a: 0.315, b: 0.352, hi: 'स्वागतम्', en: 'Welcome' }];
  EVENTS.forEach(function (e, i) {
    capList.push({ a: T.evA + step * i + 0.012, b: T.evA + step * (i + 1) - 0.004, hi: e.hi, en: e.en });
  });
  capList.push({ a: 0.72, b: 0.85, hi: 'मंडप', en: 'The Mandap' });
  capList.forEach(function (c) {
    var d = document.createElement('div');
    d.className = 'ss-cap';
    d.innerHTML = '<div class="hi" lang="hi"></div><div class="en"></div>';
    d.firstChild.textContent = c.hi; d.lastChild.textContent = c.en;
    caps.appendChild(d); c.el = d;
  });

  var W = 0, H = 0, S = 1;
  function pos(u, v) {
    var ox = (W - 1280 * S) / 2, oy = (H - 720 * S) / 2;
    return [ox + u * 1280 * S, oy + v * 720 * S];
  }
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight; S = Math.max(W / 1280, H / 720);
    var g = pos(0.53, 0.59), m = pos(0.53, 0.44);
    Vgate.style.transformOrigin = g[0] + 'px ' + g[1] + 'px';
    Vwalk.style.transformOrigin = m[0] + 'px ' + m[1] + 'px';
    /* the logo sits on the blank stone plaque above the arch */
    var c = pos(0.531, 0.205), size = 0.125 * 720 * S;
    plaque.style.left = c[0] + 'px'; plaque.style.top = c[1] + 'px';
    plaque.style.width = size + 'px'; plaque.style.height = size + 'px';
    last = -1; draw(cur);
  }

  function setLayer(el, op, sc) {
    el.style.opacity = op.toFixed(3);
    el.style.visibility = op > 0.003 ? 'visible' : 'hidden';
    el.style.transform = 'scale(' + sc.toFixed(4) + ')';
  }

  function draw(p) {
    prog.style.width = (p * 100).toFixed(2) + '%';

    seek(Vgate, ramp(p, T.gateA, T.gateB));
    var gz = ease(ramp(p, T.zoomA, T.zoomB));
    setLayer(Vgate, 1 - ramp(p, T.zoomB - 0.05, T.zoomB), lerp(1, 2.4, gz));
    plaque.style.opacity = (1 - ramp(p, 0.12, 0.19)).toFixed(3);

    var b2in = ramp(p, T.zoomB - 0.06, T.zoomB);
    var b2s = lerp(1.12, 1, ease(ramp(p, T.zoomB - 0.06, T.evA)));
    setLayer(Lb2, b2in * (1 - ramp(p, T.evA + 0.01, T.evA + 0.04)), b2s);

    EVENTS.forEach(function (e, i) {
      var a = T.evA + step * i, b = a + step;
      var op = ramp(p, a - 0.015, a + 0.015) * (1 - ramp(p, b - 0.015, b + 0.015));
      var sc = lerp(1, 1.06, ramp(p, a - 0.015, b + 0.015));
      setLayer(evImgs[i], op, sc);
    });

    seek(Vwalk, ramp(p, T.walkA, T.walkB));
    var wz = ease(ramp(p, T.endA, T.endB));
    var wop = ramp(p, T.walkIn, T.walkIn + 0.04) * (1 - ramp(p, T.endA + 0.01, T.endB - 0.01));
    setLayer(Vwalk, wop, lerp(1, 2.2, wz));

    setLayer(Lback, 1, lerp(1.15, 1, ease(ramp(p, T.endA, T.endB + 0.01))));

    capList.forEach(function (c) {
      var o = ramp(p, c.a, c.a + 0.015) * (1 - ramp(p, c.b - 0.015, c.b));
      c.el.style.opacity = o.toFixed(3);
      c.el.style.transform = 'translateY(' + ((1 - o) * 10).toFixed(1) + 'px)';
    });

    hint.style.opacity = (1 - ramp(p, 0.01, 0.05)).toFixed(3);

    var co = ease(ramp(p, T.cardA, T.cardB));
    contact.style.opacity = co.toFixed(3);
    contact.style.visibility = co > 0.01 ? 'visible' : 'hidden';
    contact.style.pointerEvents = co > 0.6 ? 'auto' : 'none';
    contact.firstElementChild.style.transform = 'translateY(' + ((1 - co) * 16).toFixed(1) + 'px)';
  }

  var cur = 0, target = 0, last = -1;
  function trackTop() { return track.getBoundingClientRect().top + window.pageYOffset; }
  function readTarget() {
    var max = track.offsetHeight - stage.clientHeight;
    var y = window.pageYOffset - trackTop();
    target = max > 0 ? clamp(y / max, 0, 1) : 0;
  }
  function loop() {
    if (disposed) return;
    readTarget();
    var next = reduce ? target : cur + (target - cur) * 0.12;
    if (Math.abs(next - target) < 0.0001) next = target;
    if (next !== last) { cur = next; last = next; draw(cur); }
    raf = requestAnimationFrame(loop);
  }

  /* buttons */
  var note = q('note');
  function copyNumber() {
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(q('tel'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      note.textContent = 'Number selected. Copy it with your keyboard.';
    }
    try { navigator.clipboard.writeText('8319337063').then(function () { note.textContent = 'Number copied.'; }, fallback); }
    catch (e) { fallback(); }
  }
  function toContact() {
    window.scrollTo({ top: trackTop() + track.offsetHeight - stage.clientHeight, behavior: reduce ? 'auto' : 'smooth' });
  }
  function toPlan() {
    var el = document.getElementById('plan');
    if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  var copyBtn = q('copy'), contactBtn = q('to-contact'), planBtns = root.querySelectorAll('[data-ss="to-plan"]');
  copyBtn.addEventListener('click', copyNumber);
  contactBtn.addEventListener('click', toContact);
  for (var i = 0; i < planBtns.length; i++) planBtns[i].addEventListener('click', toPlan);
  window.addEventListener('resize', layout);

  layout();
  readTarget(); cur = target; last = -1;
  raf = requestAnimationFrame(loop);

  return function cleanup() {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', layout);
    copyBtn.removeEventListener('click', copyNumber);
    contactBtn.removeEventListener('click', toContact);
    for (var j = 0; j < planBtns.length; j++) planBtns[j].removeEventListener('click', toPlan);
    blobUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    while (layers.firstChild) layers.removeChild(layers.firstChild);
    while (caps.firstChild) caps.removeChild(caps.firstChild);
  };
}
