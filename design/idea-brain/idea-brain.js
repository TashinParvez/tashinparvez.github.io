// Idea Brain: a brain-shaped cluster of framed tiles that flip like dice, one or two at a time.
// Usage: import { mountIdeaBrain } from './idea-brain/idea-brain.js'; mountIdeaBrain(document.querySelector('#idea-brain'));
import { FRAME, TILES, CONNECTORS } from './layout.js';
import { IDEAS } from './ideas.js';
import { makeFace } from './motifs.js';
import { createScheduler } from './scheduler.js';
import { TIERS, initialTier, createMonitor, nextLower } from './quality.js';

const NS = 'http://www.w3.org/2000/svg';
const h = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.append(e); return e; };
const pct = (v, total) => (v / total) * 100 + '%';
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 120));

function probe(src, ms = 4000) { // resolves true only if the image loads AND decodes
  return new Promise((res) => {
    const i = new Image(); i.decoding = 'async';
    const t = setTimeout(() => res(false), ms);
    i.onload = () => { clearTimeout(t); (i.decode ? i.decode() : Promise.resolve()).then(() => res(true), () => res(true)); };
    i.onerror = () => { clearTimeout(t); res(false); };
    i.src = src;
  });
}

export function mountIdeaBrain(root, options = {}) {
  const { ideas = IDEAS, ambient = true, rng = Math.random } = options;
  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;

  // ---------- DOM ----------
  root.classList.add('ib');
  const stage = h('div', 'ib-stage', root);
  stage.style.aspectRatio = `${FRAME.w} / ${FRAME.h}`;
  const canvas = h('canvas', 'ib-ambient', stage); canvas.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ib-lines'); svg.setAttribute('viewBox', `${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  for (const [x1, y1, x2, y2] of CONNECTORS) { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); svg.append(l); }
  stage.append(svg);

  const generated = (t, idea) => (idea._g ||= makeFace(idea.motif || 'line', t.def.w, t.def.h, idea.seed || 1));
  const resolve = (t, idea) => (idea._p ||= (async () => (idea.src && (await probe(idea.src)) ? idea.src : generated(t, idea)))());

  const tiles = new Map();
  for (const def of TILES) {
    const list = ideas[def.id]; if (!list || !list.length) continue;
    const t = { def, list, idx: 0, busy: false, peekTimer: 0 };
    const b = t.el = h('button', 'ib-tile', stage); b.type = 'button';
    Object.assign(b.style, { left: pct(def.x - FRAME.x, FRAME.w), top: pct(def.y - FRAME.y, FRAME.h), width: pct(def.w, FRAME.w), height: pct(def.h, FRAME.h) });
    for (const c of ['tl', 'tr', 'bl', 'br']) h('i', 'ib-tick ib-' + c, b);
    t.shadow = h('span', 'ib-shadow', b);
    const lift = h('span', 'ib-lift', b);
    t.cube = h('span', 'ib-cube', lift);
    t.front = h('span', 'ib-face ib-front', t.cube); t.back = h('span', 'ib-face ib-back', t.cube);
    t.fimg = h('img', '', t.front); t.bimg = h('img', '', t.back);
    for (const im of [t.fimg, t.bimg]) { im.alt = ''; im.draggable = false; im.decoding = 'async'; }
    t.fimg.fetchPriority = 'high';
    t.fimg.onerror = () => { t.fimg.onerror = null; t.fimg.src = generated(t, t.list[t.idx]); }; // broken cover never leaves a blank tile
    t.fimg.src = list[0].src || generated(t, list[0]);
    t.sheen = h('span', 'ib-sheen', b);
    t.label = h('span', 'ib-label', b); t.cat = h('b', '', t.label); t.ttl = h('span', '', t.label);
    describe(t);
    b.addEventListener('pointerenter', () => sched.block(def.id, true));
    b.addEventListener('pointerleave', () => sched.block(def.id, false));
    b.addEventListener('focus', () => sched.block(def.id, true));
    b.addEventListener('blur', () => sched.block(def.id, false));
    b.addEventListener('click', () => { peek(t); flip(t, true); });
    tiles.set(def.id, t);
  }
  function describe(t) {
    const i = t.list[t.idx];
    t.cat.textContent = i.category || ''; t.ttl.textContent = i.title || '';
    t.el.setAttribute('aria-label', `${i.alt || i.title}. Activate to show the next idea.`);
  }
  function peek(t) { t.el.classList.add('is-peek'); clearTimeout(t.peekTimer); t.peekTimer = setTimeout(() => t.el.classList.remove('is-peek'), 2400); }

  const toggle = h('button', 'ib-toggle', root); toggle.type = 'button';

  // ---------- state ----------
  const sched = createScheduler(TILES.filter((d) => tiles.has(d.id)), TIERS.full, rng);
  let tier = 'full', mode = options.quality || 'auto', inView = true, userPaused = reducedMQ.matches, timer = 0, dead = false;
  const running = () => !dead && inView && !document.hidden && !userPaused;

  const monitor = createMonitor(() => { if (mode === 'auto') setQuality('auto', nextLower(tier)); });
  function setQuality(m, forced) {
    mode = m; tier = forced || (m === 'auto' ? (tier === 'full' ? initialTier() : tier) : m);
    root.dataset.quality = tier; sched.setLimits(TIERS[tier]);
    ambientOn = ambient && tier === 'full' && running(); loopAmbient();
  }

  // ---------- flip ----------
  async function flip(t, manual = false) {
    if (t.busy || dead) return false;
    t.busy = true; sched.begin(t.def.id, performance.now()); monitor.start();
    const nextIdx = (t.idx + 1) % t.list.length, next = t.list[nextIdx];
    try {
      const src = await Promise.race([resolve(t, next), new Promise((r) => setTimeout(() => r(generated(t, next)), 1200))]);
      t.bimg.src = src;
      await (t.bimg.decode ? t.bimg.decode().catch(() => {}) : 0);
      t.el.classList.add('is-busy');
      const reduced = reducedMQ.matches;
      const axis = rng() < 0.5 ? 'x' : 'y', dir = rng() < 0.5 ? -1 : 1, tilt = (rng() * 6 + 2) * dir;
      t.cube.className = 'ib-cube ' + (reduced ? 'is-fade' : 'ax-' + axis);
      let anims;
      if (reduced) {
        anims = [t.back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'forwards', easing: 'ease-out' })];
      } else {
        const p = axis === 'x' ? 'rotateX' : 'rotateY', R = (a, z = 0, s = 1, rz = 0) => `translateZ(${z}px) ${p}(${a}deg) rotateZ(${rz}deg) scale(${s})`;
        const dur = 900 + rng() * 260;
        t.cube.style.willChange = 'transform';
        anims = [
          t.cube.animate([
            { transform: R(0), easing: 'cubic-bezier(.4,0,.2,1)' },
            { transform: R(-dir * 7, -8, 0.985), offset: 0.16, easing: 'cubic-bezier(.2,.7,.3,1)' },   // anticipation
            { transform: R(dir * 95, 64, 1.07, tilt), offset: 0.52, easing: 'cubic-bezier(.4,0,.6,1)' }, // launch + tumble
            { transform: R(dir * 186, 18, 1.02, -tilt * 0.4), offset: 0.82, easing: 'ease-in-out' },      // overshoot
            { transform: R(dir * 177, 4), offset: 0.92, easing: 'ease-out' },                               // damped settle
            { transform: R(dir * 180) },
          ], { duration: dur, fill: 'forwards' }),
        ];
        if (tier !== 'low') {
          anims.push(t.shadow.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.5 }, { opacity: 0, transform: 'scale(.98)' }], { duration: dur }));
          if (tier === 'full') anims.push(t.sheen.animate([{ opacity: 0, transform: 'translateX(-70%)' }, { opacity: 1, offset: 0.4 }, { opacity: 0, transform: 'translateX(70%)' }], { duration: dur, easing: 'ease-in-out' }));
        }
      }
      await anims[0].finished;
      t.fimg.src = src; t.fimg.onerror = () => { t.fimg.onerror = null; t.fimg.src = generated(t, next); };
      await (t.fimg.decode ? t.fimg.decode().catch(() => {}) : 0);
      anims.forEach((a) => a.cancel());            // snap back to rotation 0; front now shows the new idea
      t.idx = nextIdx; describe(t);
    } catch (e) {
      console.error('[idea-brain] flip failed for', t.def.id, e); // fail loudly, but the tile stays usable
    } finally {
      t.cube.style.willChange = ''; t.cube.className = 'ib-cube'; t.el.classList.remove('is-busy');
      t.busy = false; sched.end(t.def.id);
      if (!sched.activeCount) monitor.stop();
      if (!manual) idle(() => prefetch(t));
    }
    return true;
  }
  const prefetch = (t) => { if (!dead) resolve(t, t.list[(t.idx + 1) % t.list.length]); };

  // ---------- scheduler driver ----------
  function arm() {
    clearTimeout(timer);
    if (!running()) return;
    timer = setTimeout(() => {
      if (!running()) return;
      for (const id of sched.pick(performance.now())) setTimeout(() => running() && flip(tiles.get(id)), rng() * 280); // never perfectly simultaneous
      arm();
    }, sched.gap() * (reducedMQ.matches ? 2.5 : 1));
  }
  function sync() { toggle.textContent = userPaused ? 'Play motion' : 'Pause motion'; toggle.setAttribute('aria-pressed', String(!userPaused)); arm(); setQuality(mode, tier); }
  toggle.addEventListener('click', () => { userPaused = !userPaused; sync(); });

  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.05 }); io.observe(root);
  const onVis = () => sync(); document.addEventListener('visibilitychange', onVis);
  const onMQ = () => { userPaused = reducedMQ.matches; sync(); }; reducedMQ.addEventListener?.('change', onMQ);

  // ---------- pointer parallax (one listener, one rAF, one transform) ----------
  let rect = null, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const canTilt = () => !coarse && !reducedMQ.matches && tier !== 'low';
  const tick = () => { cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12; stage.style.transform = `rotateX(${(-cy * 3).toFixed(2)}deg) rotateY(${(cx * 4).toFixed(2)}deg)`; raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0; if (!raf && !tx && !ty) stage.style.transform = ''; };
  const onMove = (e) => { if (!canTilt()) return; rect ||= root.getBoundingClientRect(); tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2; if (!raf) raf = requestAnimationFrame(tick); };
  const onLeave = () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); rect = null; };
  const dirty = () => { rect = null; };
  root.addEventListener('pointermove', onMove, { passive: true }); root.addEventListener('pointerleave', onLeave);
  addEventListener('scroll', dirty, { passive: true }); addEventListener('resize', dirty);

  // ---------- ambient nodes (full quality only) ----------
  const ctx = canvas.getContext('2d'); let ambientOn = false, ar = 0, nodes = [], cw = 0, ch = 0, frame = 0;
  const resizeCanvas = () => { const d = Math.min(devicePixelRatio || 1, 2), r = stage.getBoundingClientRect(); cw = canvas.width = Math.round(stage.clientWidth * d); ch = canvas.height = Math.round(stage.clientHeight * d); ctx.setTransform(1, 0, 0, 1, 0, 0); void r; };
  const ro = new ResizeObserver(resizeCanvas); ro.observe(stage);
  for (let i = 0; i < 38; i++) nodes.push({ x: rng(), y: rng(), vx: (rng() - 0.5) * 0.00018, vy: (rng() - 0.5) * 0.00018 });
  function drawAmbient() {
    ar = 0; if (!ambientOn) { ctx.clearRect(0, 0, cw, ch); return; }
    if (++frame % 2 === 0) { // ~30fps is plenty for slow drift
      ctx.clearRect(0, 0, cw, ch); ctx.lineWidth = Math.max(1, cw / 900); ctx.fillStyle = 'rgba(99,179,237,.55)';
      for (const n of nodes) { n.x += n.vx * 16; n.y += n.vy * 16; if (n.x < 0 || n.x > 1) n.vx *= -1; if (n.y < 0 || n.y > 1) n.vy *= -1; }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]; ctx.beginPath(); ctx.arc(a.x * cw, a.y * ch, ctx.lineWidth * 1.8, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < nodes.length; j++) { const b = nodes[j], d = Math.hypot((a.x - b.x) * cw, (a.y - b.y) * ch) / cw; if (d < 0.11) { ctx.strokeStyle = `rgba(147,197,253,${(1 - d / 0.11) * 0.5})`; ctx.beginPath(); ctx.moveTo(a.x * cw, a.y * ch); ctx.lineTo(b.x * cw, b.y * ch); ctx.stroke(); } }
      }
    }
    ar = requestAnimationFrame(drawAmbient);
  }
  function loopAmbient() { if (ambientOn && !ar) ar = requestAnimationFrame(drawAmbient); }

  // ---------- boot ----------
  tier = mode === 'auto' ? initialTier() : mode;
  sync();
  let i = 0; for (const t of tiles.values()) setTimeout(() => idle(() => prefetch(t)), 80 * i++); // warm the next face per tile, off the critical path

  return {
    pause() { userPaused = true; sync(); }, play() { userPaused = false; sync(); },
    setQuality: (q) => setQuality(q, q === 'auto' ? initialTier() : q),
    flip: (id) => (tiles.has(id) ? flip(tiles.get(id), true) : false),
    destroy() {
      dead = true; clearTimeout(timer); monitor.stop(); io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(ar);
      document.removeEventListener('visibilitychange', onVis); reducedMQ.removeEventListener?.('change', onMQ);
      removeEventListener('scroll', dirty); removeEventListener('resize', dirty); root.replaceChildren(); root.classList.remove('ib');
    },
  };
}
