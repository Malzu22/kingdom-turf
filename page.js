{
  const B = window.BIZ, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd();
  const press = (list, i) => list.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  const NAMES = ['Foundation', 'Cornerstone', 'Crown'];

  /* business details; anything empty stays hidden and is named in the footer note */
  all('[data-b]').forEach(e => { if (B[e.dataset.b]) e.textContent = B[e.dataset.b]; });
  all('[data-need]').forEach(e => { e.hidden = !B[e.dataset.need]; });
  all('[data-tel]').forEach(e => { if (B.phone) { e.href = 'tel:' + B.phone.replace(/\D/g, ''); e.textContent = B.phone; e.hidden = false; } });
  if (B.logo) $('crest').outerHTML = `<img src="${esc(B.logo)}" alt="">`;
  { const missing = [[B.phone, 'phone number'], [B.email, 'email'], [B.logo, 'logo'], [B.irrigatorName && B.irrigatorLicense, 'irrigator name and license number, which Texas requires on irrigation advertising'], [B.sendTo, 'where estimate requests should go']].filter(x => !x[0]).map(x => x[1]);
    const li = B.irrigatorLicense ? `Irrigation by ${B.irrigatorName}, ${B.irrigatorLicense}. Irrigation in Texas is regulated by the Texas Commission on Environmental Quality (TCEQ). ` : '';
    $('legal').textContent = li + (missing.length ? `Preview. Still needed before launch: ${missing.join('; ')}.` : ''); }

  /* the logo goes straight back to the first screen, in one click */
  document.querySelector('.logo').addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); });

  /* the property film */
  { const stage = $('property'), view = stage.querySelector('.view'), cv = $('lawn'), small = Math.min(innerWidth, innerHeight) < 620 || (navigator.connection && navigator.connection.saveData);
    const film = makeFilm(cv, { small, paper: () => getComputedStyle(document.body).backgroundColor, top: () => Math.round(document.querySelector('header').offsetHeight * cv.width / view.clientWidth) }), poses = [0, .75, 1.6, 2.7, 4.0, 5.2, 6.3, 7.85];
    const target = () => clamp(-stage.getBoundingClientRect().top / view.offsetHeight, 0, 7.85), snap = q => poses.reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a);
    let q = calm ? snap(target()) : target(), run = false, last = 0, shown = false, wet = -1, dirty = true;
    const fit = () => { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 1600 / Math.max(w, h), innerWidth < 760 ? 2 : 1.5); film.resize(Math.round(w * d), Math.round(h * d)); dirty = true; }; // the pictures are 1600 wide, so a bigger canvas only costs time
    const frame = now => { if (!run) return; const dt = Math.min(100, now - last), goal = calm ? snap(target()) : target(), was = q; last = now;
      q = calm || Math.abs(goal - q) > 1.3 ? goal : q + (goal - q) * (1 - Math.exp(-dt / 95)); // a menu click goes straight there if (Math.abs(goal - q) < .0004) q = goal;
      const w = calm ? 0 : Math.floor(now / 1000 * 15); if (q !== was || dirty || (film.wet(q) && w !== wet)) { wet = w; dirty = false; film.draw(q, w % film.frames); if (!shown && film.ready()) { shown = true; cv.classList.add('on'); } }
      requestAnimationFrame(frame); };
    film.onload = () => { dirty = true; }; cv.addEventListener('contextrestored', () => { dirty = true; }); fit(); new ResizeObserver(fit).observe(view);
    new IntersectionObserver(([e]) => { const r = run; run = e.isIntersecting; if (run && !r) { last = performance.now(); requestAnimationFrame(frame); } }).observe(stage);
    window.film = { get q() { return q; }, set q(v) { q = v; dirty = true; } }; }

  /* each scroll card fades as it leaves, so the next one has the stage */
  { const cards = [...all('.step>div')], fade = () => cards.forEach(c => { const b = c.getBoundingClientRect(); if (b.bottom > -50 && b.top < innerHeight) c.style.opacity = clamp((b.bottom / innerHeight - .62) / .2); }); addEventListener('scroll', fade, { passive: true }); fade(); }

  /* programs */
  let chosen = 0;
  { const T = [ /* place on the picture (percent), label, first program that includes it, what it means */
      [48, 69, 'Mowed weekly', 0, 'The whole lawn, cut every week.'], [58.5, 91, 'Edged and cleared', 0, 'Clean lines along the driveway and walks, and the clippings cleared before we go.'], [44, 50.3, 'Health check', 0, 'A look at the grass on every visit, so a small problem gets caught while it’s small.'],
      [25.9, 63.6, 'Fed with iron', 1, 'A full fertilization program with iron, timed to what the grass needs through the season.'], [42.7, 31, 'Shrubs trimmed', 2, 'Shrubs shaped and kept off the windows and walks.'], [69.5, 43.5, 'Beds cared for', 2, 'Flower beds kept clean and tidy through the year.'],
      [80.5, 71, 'Pressure washed', 2, 'A light wash for the driveway and walks.'], [68, 55.5, 'Irrigation checked', 2, 'The sprinklers get checked, so a dry corner is found before the grass shows it.']];
    const IN = ['Included in all three programs.', 'Included in Cornerstone and Crown.', 'Included in Crown.'], wall = [...all('.course')], imgs = [...all('#pic img')], say = (h, t, n = '') => { $('say').innerHTML = `<b>${h}</b><p>${t} <i>${n}</i></p>`; };
    $('tagz').innerHTML = T.map((t, k) => `<button type="button" data-k="${k}" aria-pressed="false" aria-label="${t[2]}" style="left:${t[0]}%;top:${t[1]}%">${t[2]}</button>`).join(''); const tags = [...all('#tagz button')];
    const show = (i, k = -1) => { chosen = i; press(wall, i); wall.forEach(b => { b.classList.toggle('in', +b.dataset.i <= i); b.classList.toggle('top', +b.dataset.i === i); }); imgs.forEach((m, n) => m.classList.toggle('on', n === i)); tags.forEach((s, n) => { s.classList.toggle('on', T[n][3] <= i); s.classList.toggle('new', T[n][3] === i); s.setAttribute('aria-pressed', n === k); });
      if (k >= 0) say(T[k][2], T[k][4], IN[T[k][3]]); else say(NAMES[i], wall.find(b => +b.dataset.i === i).querySelector('span').textContent, 'Click a label to read more.'); };
    /* a click on the picture picks the nearest label; if this program doesn't include it, move up to the one that does */
    $('pic').addEventListener('click', e => { const b = e.target.closest('button'), r = $('pic').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, k = b ? +b.dataset.k : T.reduce((m, t, n) => Math.hypot(t[0] - x, (t[1] - y) * .625) < Math.hypot(T[m][0] - x, (T[m][1] - y) * .625) ? n : m, 0); show(Math.max(chosen, T[k][3]), k); });
    const fit = i => { $('fit').innerHTML = i < 0 ? 'Tick what you’d like handled and we’ll point to the right program.' : `<strong>${NAMES[i]}</strong>${['covers everything you ticked.', 'covers everything you ticked, and Foundation comes with it.', 'covers everything you ticked, and the first two programs come with it.'][i]}`; $('fitBtn').textContent = i < 0 ? 'Request an estimate' : `Get a ${NAMES[i]} estimate`; };
    const read = () => Math.max(-1, ...[...all('#chips :checked')].map(c => +c.value));
    $('wall').addEventListener('click', e => { const b = e.target.closest('.course'); if (b) { show(+b.dataset.i); } });
    $('chips').addEventListener('change', () => { const i = read(); fit(i); if (i >= 0) show(i); });
    $('fitBtn').addEventListener('click', () => { const i = read(); if (i >= 0) { const r = $('p' + i); r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); } }); show(0); fit(read()); }

  /* warning signs */
  { const S = [
      { x: 13.6, y: 50.2, n: 'Yellow blades', h: 'Hungry for iron', p: ['The new growth turns yellow while the veins stay green. Soil here runs alkaline, which locks iron up where the roots can’t use it.', 'More water won’t help. Iron will, which is why Cornerstone includes it.'] },
      { x: 35.2, y: 63.2, n: 'Brown ring', h: 'Large patch, a fungus', p: ['It spreads in circles, sometimes with green coming back in the middle like a donut. It shows up from fall into early spring, when nights are cool and the lawn stays damp.', 'The round shape is the clue. Most other lawn damage has ragged edges.'] },
      { x: 59.8, y: 45.9, n: 'Footprints that stay', h: 'Thirsty grass', p: ['The lawn goes blue-gray, the blades curl, and your footprints don’t spring back.', 'If it’s only one area, the sprinklers may be missing it. That’s what the irrigation checks in Crown are for.'] },
      { x: 88.5, y: 59.8, n: 'Dead patch by the concrete', h: 'It could be chinch bugs', p: ['They go after St. Augustine in sunny spots during hot, dry weather, and the patches have uneven edges that grow and merge.', 'It looks a lot like drought, so the only way to be sure is to get down and look for the bugs.'] }];
    const pan = $('pan'), strip = $('strip'); pan.insertAdjacentHTML('beforeend', S.map((s, i) => `<button class="spot" data-i="${i}" aria-label="${s.n}" style="left:${s.x}%;top:${s.y}%"></button>`).join('')); $('signs').innerHTML = S.map((s, i) => `<button data-i="${i}">${s.n}</button>`).join('');
    let cur = 0; const go = i => { cur = i; press(all('.spot,#signs button'), i); $('signH').textContent = S[i].h; $('signP').innerHTML = S[i].p.map(x => `<p>${x}</p>`).join(''); place(); const t = $('signs'), b = t.children[i]; if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
    const place = () => { const w = pan.offsetWidth, v = strip.clientWidth; pan.style.transform = `translateX(${w > v + 2 ? clamp(v / 2 - S[cur].x / 100 * w, v - w, 0) : 0}px)`; };
    for (const id of ['pan', 'signs']) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); }); const ro = new ResizeObserver(place); ro.observe(strip); go(0); }

  /* the year */
  { const N = 'January February March April May June July August September October November December'.split(' ');
    const M = [['#c9ab6c', 34], ['#c2ac66', 34], ['#a3b551', 44], ['#7fb545', 58], ['#5fae3b', 78], ['#46a038', 86], ['#46a038', 84], ['#5aa63b', 76], ['#52a63a', 78], ['#6fab43', 66], ['#a2ad57', 46], ['#c0a868', 34]];
    const F = ['Cleanup', 'Cleanup', 'Mowing starts', 'Mow and edge', 'Weekly', 'Weekly', 'Weekly', 'Weekly', 'Weekly', 'Weekly', 'Leaves', 'Cleanup'], C = ['', '', '', 'First feeding', 'Iron', 'Feeding', 'Iron', '', 'Fall feeding', '', '', ''], W = ['Shrubs', 'Beds', 'Irrigation start-up', 'Beds', 'Irrigation', 'Shrubs', 'Irrigation', 'Irrigation', 'Shrubs', 'Wash', 'Beds', 'Wash'];
    const D = [
      ['The lawn is dormant. Winter weeds still get cut before they seed.', 'Nothing goes down. Sleeping grass can’t use it.', 'A good month to shape shrubs while growth is slow.'],
      ['Still dormant. The property stays tidy.', 'Still waiting. Feeding now only feeds weeds.', 'Beds get cleaned out before spring.'],
      ['Green-up begins and mowing picks back up. Live oaks drop their leaves, so there’s plenty to clear.', 'We hold off until the grass is truly growing.', 'Irrigation start-up. Every zone gets run before you need it.'],
      ['Regular mowing and edging are underway.', 'First slow-release feeding, once real grass has been mowed a couple of times.', 'Beds are weeded as everything wakes up.'],
      ['Weekly from here on. Growth takes off.', 'Iron, to deepen the green without pushing extra growth.', 'Irrigation check as the heat builds.'],
      ['Peak growth. Height matters more now, because taller grass shades its own soil.', 'Early summer feeding.', 'Shrubs get trimmed after the spring flush.'],
      ['Weekly visits, and a close watch for dry spots.', 'Iron keeps the color through the heat.', 'Irrigation check. This is when a missed corner shows.'],
      ['If it’s dry, the lawn may slow down. That’s normal.', 'A pause. Stressed grass shouldn’t be pushed.', 'Another irrigation check in the hottest stretch.'],
      ['The lawn wakes back up as nights cool.', 'Fall feeding, to build roots before winter.', 'Shrubs get their fall trim.'],
      ['Still weekly. We start watching for large patch.', 'Feeding is finished for the year.', 'Walks and driveway get a light pressure wash.'],
      ['Mowing slows and leaves come down. Thin layers get shredded back into the lawn.', 'Resting.', 'Beds are cleared for winter.'],
      ['The grass rests. Cleanup keeps the property looking cared for.', 'Resting.', 'A light wash before the holidays.']];
    const tuft = (c, h, k) => { seed = 40 + k; let s = ''; for (let i = 0; i < 22; i++) { const x = (i + R(.2, .8)) * 4.55, hh = h * R(1, 1.45), b = R(-5, 5); s += `<path d="M${(x - 2.4).toFixed(1)} 150Q${(x - 1.4 + b * .2).toFixed(1)} ${(150 - hh * .5).toFixed(1)} ${(x + b).toFixed(1)} ${(150 - hh).toFixed(1)}Q${(x + 2.6 + b * .2).toFixed(1)} ${(150 - hh * .5).toFixed(1)} ${(x + 2.4).toFixed(1)} 150z" opacity="${R(.7, 1).toFixed(2)}"/>`; } return `<svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><g fill="${c}">${s}</g></svg>`; };
    const row = (a, r, k) => a.map((t, i) => `<div class="cell ${t ? k : 'e'}" style="grid-column:${i + 2};grid-row:${r}">${t}</div>`).join('');
    $('months').innerHTML = '<div class="rl" style="grid-column:1;grid-row:1;margin:0"></div>' + NAMES.map((n, i) => `<div class="rl" style="grid-column:1;grid-row:${i + 2}">${n}</div>`).join('') + M.map((m, i) => `<button class="mon" data-i="${i}" style="grid-column:${i + 2};grid-row:1" aria-label="${N[i]}"><b>${N[i].slice(0, 3)}</b>${tuft(m[0], m[1], i)}</button>`).join('') + row(F, 2, 'f') + row(C, 3, 'c') + row(W, 4, 'w');
    const go = i => { press(all('.mon'), i); $('note').innerHTML = `<h3>${N[i]}</h3>` + NAMES.map((n, k) => `<div><h3>${n}</h3><p>${D[i][k]}</p></div>`).join(''); }; $('months').onclick = e => { const b = e.target.closest('.mon'); if (b) go(+b.dataset.i); };
    const now = new Date().getMonth(); go(now); const s = $('yearS'), b = all('.mon')[now]; s.scrollLeft = b.offsetLeft - s.clientWidth / 2 - 8; }

  /* films: the explainer plays while it is on screen, the long one when asked */
  { const v = $('ironV'), b = $('ironB'); let off = calm; const say = () => { b.textContent = v.paused ? 'Play' : 'Pause'; b.setAttribute('aria-pressed', !v.paused); }, go = () => v.play().catch(() => { });
    b.onclick = () => { if (v.paused) { off = false; go(); } else { off = true; v.pause(); } }; v.onplay = v.onpause = say; new IntersectionObserver(([e]) => { if (e.isIntersecting && !off) go(); else if (!e.isIntersecting) v.pause(); }, { threshold: .35 }).observe(v);
    const c = $('cineV'), p = $('cineB'); p.onclick = () => { c.controls = true; c.muted = false; c.volume = 1; p.hidden = true; c.play().catch(() => { }); c.focus(); }; c.onended = () => { p.hidden = false; c.controls = false; p.firstElementChild.textContent = 'Play it again'; }; }

  /* photo report */
  { const P = [['lawn', 'Front lawn', 'Mowed, edged and cleared. Color is even across the yard.'], ['beds', 'Beds and shrubs', 'Shrubs trimmed. Beds weeded.'], ['drive', 'Driveway', 'Light pressure wash finished.'], ['irrigation', 'Irrigation', 'All zones run. One head was leaning and has been straightened.']];
    $('repTh').innerHTML = P.map((p, i) => `<button data-i="${i}" aria-label="${p[1]}"><img src="img/report-${p[0]}.webp" width="1000" height="750" alt="" loading="lazy"></button>`).join('');
    const go = i => { press(all('#repTh button'), i); $('repImg').src = `img/report-${P[i][0]}.webp`; $('repImg').alt = P[i][1]; $('repCap').innerHTML = `<b>${P[i][1]}</b>${P[i][2]} <span style="color:var(--mut)">Example report.</span>`; }; $('repTh').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); }; go(0); }

  /* estimate request */
  { $('cities').innerHTML = B.cities.map((c, i) => `<label for="c${i}"><input type="radio" name="city" id="c${i}" value="${esc(c)}"${i ? '' : ' checked'}>${esc(c)}</label>`).join('');
    const f = $('ask'), ok = { qname: v => v.trim().length > 1, qphone: v => v.replace(/\D/g, '').length >= 10, qaddr: v => v.trim().length > 4 }, val = id => $(id).value.trim(), radio = n => f.querySelector(`[name=${n}]:checked`)?.value || '';
    const check = id => { const e = $(id), good = ok[id](e.value), m = e.nextElementSibling; m.hidden = good; m.id = id + 'Err'; e.setAttribute('aria-invalid', !good); e.setAttribute('aria-describedby', m.id); return good; };
    Object.keys(ok).forEach(id => $(id).addEventListener('input', () => { if ($(id).getAttribute('aria-invalid') === 'true') check(id); }));
    const parts = [...f.children].filter(c => c.id !== 'done'), swap = done => { parts.forEach(c => { c.hidden = done; }); $('done').hidden = !done; };
    const finish = (sent, text) => { const d = $('done'), first = esc(val('qname').split(' ')[0]);
      d.innerHTML = sent ? `<h3>Request sent. Thank you, ${first}.</h3><pre>${esc(text)}</pre>` : `<h3>Your request is ready, ${first}</h3><pre>${esc(text)}</pre><p>This is a preview, so nothing was sent.</p><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><button type="button" class="btn" id="copy">Copy request</button><button type="button" class="btn alt" id="again">Change something</button></div>`;
      swap(true); d.focus({ preventScroll: true }); $('estimate').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      if (!sent) { $('copy').onclick = () => navigator.clipboard.writeText(text).then(() => { $('copy').textContent = 'Copied'; }, () => { $('copy').textContent = 'Select the text to copy'; }); $('again').onclick = () => { swap(false); $('qname').focus(); }; } else f.reset(); };
    f.addEventListener('submit', async e => { e.preventDefault(); $('sendErr').hidden = true; const bad = Object.keys(ok).filter(id => !check(id)); if (bad.length) return $(bad[0]).focus();
      const data = { program: radio('prog'), name: val('qname'), mobile: val('qphone'), address: val('qaddr'), city: radio('city'), sprinklers: radio('irr'), alsoInterestedIn: ['a0', 'a1'].filter(i => $(i).checked).map(i => $(i).value).join(', '), notes: val('qnote') };
      const L = { program: 'Program', name: 'Name', mobile: 'Mobile', address: 'Address', city: 'City', sprinklers: 'Sprinkler system', alsoInterestedIn: 'Also interested in', notes: 'Notes' }, text = Object.entries(data).filter(x => x[1]).map(([k, v]) => `${L[k]}: ${v}`).join('\n');
      if (!B.sendTo) return finish(false, text);
      const b = $('send'); b.disabled = true; b.textContent = 'Sending'; try { const r = await fetch(B.sendTo, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); if (!r.ok) throw 0; finish(true, text); } catch (x) { $('sendErr').hidden = false; } b.disabled = false; b.textContent = 'Request my estimate'; }); }

  /* the name in the footer, standing in grass */
  { const row = (W, H, step, lo, hi, w) => { let d = ''; for (let x = -10; x < W + 10; x += step * R(.6, 1.4)) { const h = R(lo, hi), b = R(-14, 14); d += `M${x.toFixed(1)} ${H}Q${(x + 1 + b * .15).toFixed(1)} ${(H - h * .5).toFixed(1)} ${(x + b).toFixed(1)} ${(H - h).toFixed(1)}Q${(x + w + b * .3).toFixed(1)} ${(H - h * .5).toFixed(1)} ${(x + w).toFixed(1)} ${H}z`; } return d; };
    seed = 9; $('mark').innerHTML = `<text x="620" y="208" text-anchor="middle" font-family="Marcellus,Georgia,serif" font-size="212" textLength="1226" lengthAdjust="spacingAndGlyphs" fill="#e7eae1">${esc(B.name.split(' ').slice(0, 2).join(' '))}</text><path d="${row(1240, 238, 7, 24, 92, 9)}" fill="#2f8a4a"/><path d="${row(1240, 238, 6, 12, 56, 10)}" fill="#0a2a1b"/>`; }
}
