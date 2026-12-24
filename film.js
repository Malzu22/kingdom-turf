/* Crew: Microsoft Rocketbox (MIT). Trees and flowers: ez-tree by Daniel Greenheck (MIT). Rendered in Blender.
   Plays the rendered property film as you scroll.
   Each shot is two full pictures (before and after the work) plus small crops of the crew,
   kept together on one sheet per shot, so only the part that moves is stored frame by frame. */
window.makeFilm = (cv, opt) => {
  const F = window.FILM, g = cv.getContext('2d'), buf = document.createElement('canvas'), bg = buf.getContext('2d'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const dir = opt.small ? 'film/s/' : 'film/', K = opt.small ? F.scale : 1, pics = {}, cut = {}, rest = () => new Promise(r => setTimeout(r));
  let W = 1, H = 1, tall = false, onload = () => { };
  /* every picture is unpacked in the background, once, so scrolling never waits for one */
  const unpack = async n => { const u = dir + n + '.webp';
    if (self.createImageBitmap) try { const r = await fetch(u); if (r.ok) return await createImageBitmap(await r.blob()); } catch (e) { }
    const i = new Image(); i.src = u; await i.decode(); return i; };
  const pic = n => { let p = pics[n]; if (!p) { p = pics[n] = { ok: false, img: null }; unpack(n).then(b => { if (pics[n] !== p) return b.close && b.close(); p.img = b; p.ok = true; onload(); }, () => { }); } return p; };
  /* a sheet holds all the frames of one shot; it is cut up a few at a time, then thrown away */
  const frames = (n, count, g, size) => { let s = cut[n]; if (s) return s; s = cut[n] = { at: [] };
    (async () => { const big = await unpack(n), keep = [];
      for (let k = 0; k < count; k++) { const [w, h] = size(k), c = [k % g[0] * Math.round(g[1] * K), Math.floor(k / g[0]) * Math.round(g[2] * K), Math.round(w * K), Math.round(h * K)];
        if (cut[n] !== s) { keep.forEach(b => b.close && b.close()); return big.close && big.close(); }
        const f = big.close ? await createImageBitmap(big, ...c) : { i: big, c }; keep.push(f); s.at[k] = f; if (k % 3 === 2) await rest(); }
      if (big.close) big.close(); onload(); })().catch(() => { }); return s; };
  const stamp = (c, s, k, x, y, w, h) => { const b = s.at[k]; if (!b) return; if (b.c) c.drawImage(b.i, ...b.c, x, y, w, h); else c.drawImage(b, x, y, w, h); };
  const crew = s => { const S = F.shots[s]; return frames(s, S.n, S.g, k => [S.f[k][2], S.f[k][3]]); }, rain = n => { const w = F.water[n]; return frames(n + 'w', F.water.n, w.g, () => w.size); };
  /* timeline: [shot, start, end, zoom from, zoom to, focus x, focus y] in screens scrolled */
  const T = F.time.map(t => ({ s: t[0], a: t[1], b: t[2], z0: t[3], z1: t[4], fx: t[5], fy: t[6] }));
  const FADE = .14;
  const sun = t => tall && t === T[0] ? 'ST' : 'S0';
  const ready = t => { const S = F.shots[t.s]; if (!S) return pic(sun(t)).ok; return pic(t.s + '_a').ok && pic(t.s + '_b').ok; };
  /* place a 1600x900 (or 900x1600) picture so it covers the view, keeping the subject in frame */
  const place = (c, iw, ih, w, h, z, fx, fy, top = 0) => { const k = Math.max(w / iw, h / ih) * z, x = clamp(w / 2 - fx * iw * k, w - iw * k, 0), y = clamp(h / 2 - fy * ih * k, h - ih * k, 0); c.setTransform(k, 0, 0, k, x, y + top); };
  const shot = (c, t, q, water) => {
    const S = F.shots[t.s], u = clamp((q - t.a) / (t.b - t.a)), z = lerp(t.z0, t.z1, ease(u));
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!S) { /* the finished property at sunset: full height for the opening on phones, above the card at the end */
      const n = tall && t === T[0] ? 'ST' : 'S0', up = n === 'ST', iw = up ? 900 : 1600, ih = up ? 1600 : 900, low = tall && !up, o = up ? 0 : opt.top(), h = low ? Math.round(H * F.band) : H, p = pic(n), r = F.water[n].at;
      if (low) { c.fillStyle = opt.paper(); c.fillRect(0, h, W, H - h); } c.save(); c.beginPath(); c.rect(0, 0, W, h); c.clip();
      place(c, iw, ih, W, h - o, tall ? 1 + (z - 1) * .5 : z, up ? .56 : low ? .60 : t.fx, up ? .92 : t.fy, o); if (p.ok) c.drawImage(p.img, 0, 0, iw, ih); stamp(c, rain(n), water % F.water.n, ...r); c.restore(); return;
    }
    const n = S.n, i = Math.round(u * (n - 1)), f = S.f[i], o = opt.top(), h = tall ? Math.round(H * F.band) : H, a = pic(t.s + '_a'), b = pic(t.s + '_b');
    if (tall) { c.fillStyle = opt.paper(); c.fillRect(0, h, W, H - h); c.save(); c.beginPath(); c.rect(0, 0, W, h); c.clip(); }
    else c.save();
    const v = S.f[0], e = S.f[n - 1], mid = (p, q) => lerp(v[p] + v[q] / 2, e[p] + e[q] / 2, u), cx = mid(0, 2) / 1600, zz = tall ? 1 + (z - 1) * .5 : z, seen = (h - o) / (Math.max(W / 1600, (h - o) / 900) * zz), top = lerp(v[1], e[1], u), tallness = lerp(v[3], e[3], u);
    const cy = (tallness + 16 > seen ? top - 12 + seen / 2 : top + tallness / 2) / 900; /* the whole crew member below the menu bar; if the window is too short for that, keep the head */
    place(c, 1600, 900, W, h - o, zz, tall ? cx + S.nudge : t.fx, cy, o);
    if (b.ok) c.drawImage(b.img, 0, 0, 1600, 900);
    if (a.ok) { c.save(); c.beginPath(); const [x0, y0, x1, y1] = f.slice(4), dx = x1 - x0, dy = y1 - y0, m = 60; /* the side still waiting to be worked on */
      const A = [x0 - dx * m, y0 - dy * m], B = [x1 + dx * m, y1 + dy * m], far = S.side === 'low' ? [0, 4e4] : S.side === 'high' ? [0, -4e4] : S.side === 'left' ? [-4e4, 0] : [4e4, 0];
      c.moveTo(...A); c.lineTo(...B); c.lineTo(B[0] + far[0], B[1] + far[1]); c.lineTo(A[0] + far[0], A[1] + far[1]); c.closePath(); c.clip(); c.drawImage(a.img, 0, 0, 1600, 900); c.restore(); }
    stamp(c, crew(t.s), i, f[0], f[1], f[2], f[3]);
    c.restore();
  };
  const want = q => { /* load the shot on screen, then the next, then the one before; let go of the rest */
    const k = T.findIndex(t => q < t.b), at = k < 0 ? T.length - 1 : k, near = [at, at + 1, at - 1].map(j => T[j]).filter(Boolean), keep = near.map(t => F.shots[t.s] ? t.s : sun(t) + 'w');
    for (const t of near) { if (F.shots[t.s]) { pic(t.s + '_a'); pic(t.s + '_b'); crew(t.s); } else { pic(sun(t)); rain(sun(t)); } }
    for (const n in cut) if (!keep.includes(n)) { cut[n].at.forEach(b => b.close && b.close()); delete cut[n]; }
    const full = near.flatMap(t => F.shots[t.s] ? [t.s + '_a', t.s + '_b'] : [sun(t)]).concat(sun(T[0])); for (const n in pics) if (!full.includes(n)) { const p = pics[n]; delete pics[n]; p.ok && p.img.close && p.img.close(); } };
  const draw = (q, water) => {
    let k = T.findIndex(t => q < t.b); if (k < 0) k = T.length - 1; const t = T[k]; want(q);
    g.setTransform(1, 0, 0, 1, 0, 0); if (!ready(t)) g.clearRect(0, 0, W, H); shot(g, t, q, water); const nx = T[k + 1], pv = T[k - 1], over = (o, alpha) => { shot(bg, o, q, water); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.drawImage(buf, 0, 0); g.globalAlpha = 1; };
    if (nx && q > t.b - FADE && ready(nx)) over(nx, ease((q - t.b + FADE) / (2 * FADE))); else if (pv && q < t.a + FADE && ready(pv)) over(pv, 1 - ease((q - t.a + FADE) / (2 * FADE)));
  };
  return { draw, ready: () => pic(sun(T[0])).ok, wet: q => q < T[0].b + FADE || q > T[T.length - 1].a - FADE, set onload(f) { onload = f; }, frames: F.water.n,
    resize(w, h) { W = cv.width = buf.width = w; H = cv.height = buf.height = h; tall = w / h < .8; g.imageSmoothingQuality = bg.imageSmoothingQuality = 'high'; } };
};
