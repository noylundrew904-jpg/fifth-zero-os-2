/* Noel Andrew — portfolio prototype. Vanilla JS, no build, no paid services.
   Source of truth: data/library.json (never written to). Edits made in the
   Library view are stored as local overrides and can be exported as JSON. */
{
const app = document.getElementById('app');
const KEY = 'na-portfolio-overrides-v1';
const FILTERS = ['All','AI Creative','Creative Direction','Commercial Films','Motion Graphics','Corporate Films','Experiential','Photography','Independent Studies'];
const CLASSES = ['To confirm','Commissioned client work','Agency-produced work','Independent professional work','Speculative AI creative studies','Experimental personal projects'];
const PURPOSES = {
  tech: {label:'Technology company', phrase:'a technology team', w:{ind:{Technology:3}, cat:{'Corporate Films':2,'Motion Graphics':2}, client:{IBM:3,Kyndryl:3}}},
  food: {label:'Food & beverage company', phrase:'a food and beverage brand', w:{ind:{'Food & Beverage':3,Hospitality:1}, cat:{'AI Creative':1,Photography:2,'Commercial Films':1}, client:{Amintiri:5}}},
  agency: {label:'Creative agency', phrase:'a creative agency', w:{cat:{'Creative Direction':3,'Commercial Films':2,'Motion Graphics':2,'AI Creative':2}}, studies:true},
  events: {label:'Event agency', phrase:'an experiential and events team', w:{cat:{Experiential:3,'Corporate Films':2,'Motion Graphics':1}}},
  ai: {label:'AI creative role', phrase:'an AI creative role', w:{cat:{'AI Creative':4,'Creative Direction':1}}, studies:true}
};
let LIB = null, AUDIT = null, filter = 'All', query = '', builder = null;

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
const loadOv = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {p:{}, order:null}; } catch (e) { return {p:{}, order:null}; } };
const saveOv = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { toast('This browser will not save edits'); } };
let OV = loadOv();

function projects() {
  const list = LIB.projects.map(p => Object.assign({}, p, OV.p[p.id] || {}));
  if (OV.order) { const ix = new Map(OV.order.map((id, i) => [id, i])); list.sort((a, b) => (ix.has(a.id) ? ix.get(a.id) : 1e6 + a.order) - (ix.has(b.id) ? ix.get(b.id) : 1e6 + b.order)); }
  else list.sort((a, b) => a.order - b.order);
  return list;
}
const pub = () => projects().filter(p => p.visibility === 'public' && p.media.kind !== 'missing');
const byId = id => projects().find(p => p.id === id);
const thumbOf = p => p.media.thumb || p.media.poster || '';
const kindLabel = p => p.media.kind === 'youtube' ? 'Film · ' + p.media.duration : p.media.kind === 'video' ? (p.assets.length > 1 ? p.assets.length + ' pieces' : 'AI film') : '';
const clientLine = p => /^to confirm/i.test(p.client) ? '' : p.client.replace(/\s*\(.*\)$/, '');

function card(p, cls = '') {
  return `<a class="card ${cls}" href="#project-${esc(p.id)}">
    <div class="thumb"><img loading="lazy" src="${esc(thumbOf(p))}" alt="${esc(p.observed || p.title)}">
      <span class="badge">${esc(kindLabel(p))}</span></div>
    <div class="meta"><b>${esc(p.title)}</b><span>${esc(p.categories[0] || '')}</span></div>
    <div class="tags">${esc(p.industries.join(' · '))}</div></a>`;
}
function studyTile(s, i) {
  const pos = [[20,15],[70,30],[40,80],[85,75],[15,60],[60,10],[30,40],[90,20],[50,55],[10,90]][i % 10];
  return `<a class="study" href="#studies" style="--x:${pos[0]}%;--y:${pos[1]}%"><span class="n">${String(s.number).padStart(2, '0')}</span>
    <span><small>OXYMORE study</small><br>${s.title ? esc(s.title) : '<small>Artwork awaited</small>'}</span></a>`;
}

/* ---------- views ---------- */
function home() {
  const P = pub();
  const feat = P.filter(p => p.featured);
  const prof = feat.filter(p => p.id !== 'showreel-2024').slice(0, 7);
  const sizes = ['big', '', 'half', 'half', '', '', ''];
  const exp = LIB.profile.expertise_existing.map(x => {
    const ex = P.filter(p => p.categories.some(c => x.categories.includes(c))).slice(0, 4);
    return `<div><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p><ul>${ex.map(p => `<li><a href="#project-${esc(p.id)}">${esc(p.title)}</a></li>`).join('')}</ul></div>`;
  }).join('');
  const c = LIB.profile.contact;
  app.innerHTML = `
  <section class="hero"><div class="hero-media"><img src="media/ballroom.jpg" alt="A couple in a candlelit ballroom, his head a red bouquet, hers a chocolate cake"></div>
    <div class="hero-copy"><h1>Beautifully impossible.</h1>
      <div><p>${esc(LIB.profile.intro_existing)}</p><p class="cap">Above: Amintiri — The Ballroom, AI image</p>
      <p class="cap"><a class="more" href="#project-showreel-2024">Watch the 2024 showreel</a></p></div></div></section>
  <section class="sec" id="home-work"><div class="wrap">
    <div class="sec-head"><h2>Selected work</h2><p>Brand films, event content, motion design and AI campaigns for clients across technology, logistics and food.</p><a class="more" href="#work">All ${P.length} projects</a></div>
    <div class="grid">${prof.map((p, i) => card(p, sizes[i])).join('')}</div></div></section>
  <section class="sec" id="home-studies"><div class="wrap">
    <div class="sec-head"><h2>Independent studies</h2><p>OXYMORE: ten self-initiated studies in things that should not exist, but do.</p><a class="more" href="#studies">Enter the exhibition</a></div>
    <div class="studies">${LIB.studies.map(studyTile).join('')}</div></div></section>
  <section class="sec" id="home-expertise"><div class="wrap">
    <div class="sec-head"><h2>Expertise</h2><p>Each discipline is listed with the work that shows it.</p></div>
    <div class="exp">${exp}</div></div></section>
  <section class="sec" id="home-about"><div class="wrap about">
    <div><h2 style="font-size:clamp(40px,5.6vw,80px);line-height:1;margin-bottom:24px">About</h2>
      <p class="lead">${esc(LIB.profile.about_existing)}</p>
      <p style="color:var(--mute);margin-top:24px">Based in ${esc(LIB.profile.location)}. ${esc(LIB.profile.availability_existing)}</p>
      <p style="color:var(--mute);font-size:14px">Tools: ${esc(LIB.profile.tools_cv2025.join(', '))}, plus generative AI image and film tools.</p></div>
    <ol class="tl">${LIB.profile.experience_cv2025.map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[2])}</span><i>${esc(r[1])}</i></li>`).join('')}</ol></div></section>
  <section class="sec contact" id="home-contact"><div class="wrap">
    <h2>Let’s make something they can’t ignore.</h2>
    <div class="clinks">
      <a href="mailto:${esc(c.email)}">Email<span>${esc(c.email)}</span></a>
      <a href="tel:+918095938434">Call<span>${esc(c.phone)}</span></a>
      <a href="${esc(c.whatsapp)}" target="_blank" rel="noopener">WhatsApp<span>Message me ↗</span></a>
      <a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn<span>↗</span></a>
      <a href="${esc(c.behance)}" target="_blank" rel="noopener">Behance<span>↗</span></a>
      <a href="${esc(c.youtube)}" target="_blank" rel="noopener">YouTube<span>Film playlist ↗</span></a>
    </div></div></section>`;
}

function work() {
  const P = pub();
  const count = f => f === 'All' ? P.length + LIB.studies.length : f === 'Independent Studies' ? LIB.studies.length : P.filter(p => p.categories.includes(f)).length;
  app.innerHTML = `<div class="wrap tool"><h1>Work</h1><p class="sub">Every published project, searchable. ${P.length} projects and ${LIB.studies.length} independent studies.</p>
    <div class="bar"><input class="search" id="q" type="search" placeholder="Search client, film or industry" aria-label="Search work" value="${esc(query)}">
    ${FILTERS.map(f => `<button class="chip ${f === filter ? 'on' : ''}" data-f="${esc(f)}">${esc(f)}<em>${count(f)}</em></button>`).join('')}</div>
    <div id="res"></div></div>`;
  const draw = () => {
    const q = query.trim().toLowerCase();
    let L = filter === 'All' ? P : P.filter(p => p.categories.includes(filter));
    if (q) L = L.filter(p => [p.title, p.client, p.source_title, p.observed, ...p.categories, ...p.industries, ...p.services].join(' ').toLowerCase().includes(q));
    const S = (filter === 'All' || filter === 'Independent Studies') && !q ? LIB.studies : [];
    const res = document.getElementById('res');
    if (filter === 'Independent Studies') res.innerHTML = `<div class="studies">${S.map(studyTile).join('')}</div>`;
    else res.innerHTML = (L.length ? `<div class="grid">${L.map(p => card(p)).join('')}</div>` : `<p class="empty">${filter === 'Photography' ? 'No verified photography in the library yet.' : 'Nothing matches that search.'}</p>`)
      + (S.length ? `<h2 style="font-size:44px;margin:64px 0 20px">Independent studies</h2><div class="studies">${S.map(studyTile).join('')}</div>` : '');
  };
  app.querySelectorAll('.chip').forEach(b => b.onclick = () => { filter = b.dataset.f; app.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  document.getElementById('q').oninput = e => { query = e.target.value; draw(); };
  draw();
}

function studies() {
  app.innerHTML = `<div class="wrap tool"><h1>OXYMORE</h1>
    <p class="sub">Ten independent creative studies. Speculative work, not commissioned by any brand. The frames below are empty because no OXYMORE artwork was found in your repo, Drive or Higgsfield workspace. Send the ten pieces and they drop straight in.</p>
    <div class="studies big-studies">${LIB.studies.map(studyTile).join('')}</div></div>`;
}

function detail(id) {
  const all = pub(), p = byId(id);
  if (!p) { app.innerHTML = `<div class="wrap tool"><h1>Not found</h1><p class="sub">No project called “${esc(id)}”. <a href="#work">Back to work</a></p></div>`; return; }
  const i = all.findIndex(x => x.id === p.id), prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
  let hero = '';
  if (p.media.kind === 'youtube') hero = `<div class="yt"><img src="${esc(p.media.thumb)}" alt="${esc(p.observed)}"><a class="play" href="${esc(p.media.url)}" target="_blank" rel="noopener"><span>Play on YouTube · ${esc(p.media.duration)}</span></a></div>`;
  else if (p.media.kind === 'video') hero = `<video src="${esc(p.media.src)}" poster="${esc(p.media.poster)}" controls playsinline preload="metadata"></video>`;
  else hero = `<p style="padding:80px 24px;color:var(--mute)">No media found for this project yet.</p>`;
  const pend = [];
  if (/to confirm/i.test(p.role)) pend.push('your role');
  if (/to confirm/i.test(p.employer)) pend.push('the employer or agency it was made under');
  if (/to confirm/i.test(p.client)) pend.push('the client');
  if (/to confirm/i.test(p.classification)) pend.push('how it is classified');
  if (p.permission !== 'cleared') pend.push('permission to show it');
  const gal = p.assets.length > 1 ? `<div class="wrap"><h2 style="font-size:44px;margin-bottom:20px">The campaign</h2><div class="gal">${p.assets.map(a => `<figure>${a.type === 'video' ? `<video src="${esc(a.src)}" poster="${esc(a.poster)}" muted loop playsinline controls preload="none"></video>` : `<img loading="lazy" src="${esc(a.src)}" alt="${esc(a.alt)}">`}<figcaption>${esc(a.title.replace(/^Amintiri — /, ''))}</figcaption></figure>`).join('')}</div></div>` : '';
  app.innerHTML = `<div class="dhero">${hero}</div>
  <div class="wrap"><div class="dgrid"><div>
    <h1>${esc(p.title)}</h1><p class="client">${esc(clientLine(p) || 'Client to confirm')} · ${esc(p.year)}</p>
    <p style="font-size:18px;max-width:60ch">${esc(p.summary || 'What the film shows: ' + p.observed + '.')}</p>
    ${p.summary ? '' : '<p style="color:var(--mute);font-size:14px">A written description is still needed. This line comes only from the video’s title and opening frame.</p>'}
    ${pend.length ? `<div class="pending"><b>To confirm before launch:</b> ${esc(pend.join(', '))}. ${esc(p.permission_note)}</div>` : ''}
  </div><dl class="facts">
    <dt>Client</dt><dd>${esc(p.client)}</dd>
    <dt>Discipline</dt><dd>${esc(p.categories.join(', '))}</dd>
    <dt>Industry</dt><dd>${esc(p.industries.join(', '))}</dd>
    <dt>Deliverable</dt><dd>${esc(p.services.join(', '))}</dd>
    <dt>Role</dt><dd>${esc(p.role)}</dd>
    <dt>Made under</dt><dd>${esc(p.employer)}</dd>
    <dt>Type</dt><dd>${esc(p.classification)}</dd>
    <dt>Source title</dt><dd>${esc(p.source_title)}</dd>
    <dt>Sources</dt><dd>${p.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.type)} ↗</a>`).join('<br>')}</dd>
  </dl></div></div>${gal}
  <div class="wrap"><div class="nextp"><a href="#project-${esc(prev.id)}">← ${esc(prev.title)}</a><a href="#project-${esc(next.id)}">${esc(next.title)} →</a></div></div>`;
}

/* ---------- private: library ---------- */
function dupGroups(list) {
  const norm = s => s.toLowerCase().replace(/\(.*?\)|v\d+|final|video|captian/g, m => m === 'captian' ? 'captain' : '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
  const groups = {};
  list.forEach(p => { if (p.duplicate_group) (groups[p.duplicate_group] = groups[p.duplicate_group] || []).push(p); });
  const pairs = [];
  for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
    const A = new Set(norm(list[a].source_title || list[a].title)), B = norm(list[b].source_title || list[b].title);
    const shared = B.filter(w => A.has(w)).length, sim = shared / Math.max(A.size, B.length, 1);
    const sameLen = list[a].media.duration && list[a].media.duration === list[b].media.duration;
    if (sim >= .6 || (sameLen && sim >= .3)) pairs.push([list[a], list[b], Math.round(sim * 100), sameLen]);
  }
  return {groups, pairs};
}
function library() {
  const L = projects();
  const {pairs} = dupGroups(L);
  app.innerHTML = `<div class="wrap tool"><h1>Project library</h1>
    <p class="sub">The single source of truth: ${L.length} projects from every source checked. Edits here are saved in this browser as overrides on top of <code>data/library.json</code>, which is never changed. Export to keep them.</p>
    <div class="row" style="margin-bottom:20px"><button class="btn" id="exp">Copy library JSON</button><button class="btn" id="dl">Download JSON</button>
      <label class="btn">Import JSON<input type="file" id="imp" accept="application/json,.json" hidden></label>
      <button class="btn" id="reset">Discard my edits</button></div>
    <div class="scroll"><table class="lib stack"><thead><tr><th></th><th>Project</th><th>Client</th><th>Type</th><th>Permission</th><th>Visible</th><th>Featured</th><th>Order</th></tr></thead><tbody>
    ${L.map((p, i) => `<tr data-id="${esc(p.id)}">
      <td>${thumbOf(p) ? `<img src="${esc(thumbOf(p))}" alt="">` : '<span class="pill p-restricted">No media</span>'}</td>
      <td><input type="text" data-k="title" value="${esc(p.title)}" aria-label="Title"><small style="color:var(--mute)">${esc(p.categories.join(' · '))}${p.duplicate_group ? ' · group: ' + esc(p.duplicate_group) : ''}</small></td>
      <td><input type="text" data-k="client" value="${esc(p.client)}" aria-label="Client"></td>
      <td><select data-k="classification" aria-label="Classification">${[...new Set([p.classification, ...CLASSES])].map(c => `<option ${c === p.classification ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></td>
      <td><select data-k="permission" aria-label="Permission">${['cleared', 'uncertain', 'restricted'].map(c => `<option ${c === p.permission ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
      <td><select data-k="visibility" aria-label="Visibility">${['public', 'private', 'hidden'].map(c => `<option ${c === p.visibility ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
      <td><input type="checkbox" data-k="featured" ${p.featured ? 'checked' : ''} aria-label="Featured" style="width:22px;height:22px;accent-color:var(--acc)"></td>
      <td><div class="row"><button class="btn sm" data-mv="-1" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-mv="1" aria-label="Move down" ${i < L.length - 1 ? '' : 'disabled'}>↓</button></div></td></tr>`).join('')}
    </tbody></table></div>
    <h2 style="font-size:36px;margin:48px 0 12px">Possible duplicates</h2>
    <p class="sub">Found by comparing titles and running times. Keep both, merge, or hide one.</p>
    <ul class="pick">${pairs.map(([a, b, s, len]) => `<li><span></span><img src="${esc(thumbOf(a))}" alt=""><span>${esc(a.title)} <small>and ${esc(b.title)}</small></span><small>${s}% title match${len ? ', same length' : ''}</small></li>`).join('') || '<li>None found.</li>'}</ul></div>`;
  const tb = app.querySelector('tbody');
  tb.onchange = e => {
    const el = e.target, id = el.closest('tr').dataset.id, k = el.dataset.k; if (!k) return;
    OV.p[id] = Object.assign(OV.p[id] || {}, {[k]: el.type === 'checkbox' ? el.checked : el.value}); saveOv(OV); toast('Saved in this browser');
  };
  tb.onclick = e => {
    const b = e.target.closest('[data-mv]'); if (!b) return;
    const ids = projects().map(p => p.id), id = b.closest('tr').dataset.id, i = ids.indexOf(id), j = i + Number(b.dataset.mv);
    [ids[i], ids[j]] = [ids[j], ids[i]]; OV.order = ids; saveOv(OV); library();
    app.querySelector(`tr[data-id="${CSS.escape(id)}"] [data-mv="${b.dataset.mv}"]`)?.focus();
  };
  const json = () => JSON.stringify(Object.assign({}, LIB, {projects: projects().map((p, i) => Object.assign({}, p, {order: (i + 1) * 10}))}), null, 1);
  document.getElementById('exp').onclick = () => navigator.clipboard.writeText(json()).then(() => toast('Library copied'), () => toast('Copy was blocked here; use Download'));
  document.getElementById('dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json()], {type: 'application/json'})); a.download = 'library.json'; a.click(); toast('If nothing downloaded, use Copy'); };
  document.getElementById('imp').onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(d.projects)) throw 0;
      const known = new Set(LIB.projects.map(p => p.id)); OV = {p: {}, order: d.projects.map(p => p.id).filter(id => known.has(id))};
      d.projects.forEach(p => { if (known.has(p.id)) OV.p[p.id] = {title: p.title, client: p.client, classification: p.classification, permission: p.permission, visibility: p.visibility, featured: !!p.featured}; });
      saveOv(OV); library(); toast('Imported ' + OV.order.length + ' projects');
    } catch (err) { toast('That file is not a library export'); }
  };
  document.getElementById('reset').onclick = () => { OV = {p: {}, order: null}; saveOv(OV); library(); toast('Back to the source library'); };
}

/* ---------- private: builder ---------- */
function score(p, key) {
  const w = PURPOSES[key].w; let s = 0, why = [];
  p.industries.forEach(i => { if (w.ind && w.ind[i]) { s += w.ind[i]; why.push(i); } });
  p.categories.forEach(c => { if (w.cat && w.cat[c]) { s += w.cat[c]; why.push(c); } });
  Object.keys(w.client || {}).forEach(c => { if (p.client.includes(c)) { s += w.client[c]; why.push(c); } });
  if (p.featured) s += .5;
  return {s, why: [...new Set(why)].slice(0, 3)};
}
function suggest(key) {
  return pub().filter(p => p.permission !== 'restricted' && !p.duplicate_of).map(p => Object.assign({p}, score(p, key))).filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
}
function intro(b) {
  const P = b.ids.map(byId).filter(Boolean);
  const clients = [...new Set(P.map(clientLine).filter(Boolean))].slice(0, 3);
  const kinds = [...new Set(P.flatMap(p => p.categories))].slice(0, 3).map(s => s.toLowerCase());
  return `Hello ${b.name || 'there'},\n\nThis is a short selection of ${P.length} projects chosen for ${PURPOSES[b.purpose].phrase}: ${kinds.join(', ')}${clients.length ? `, including work featuring ${clients.join(', ')}` : ''}.${b.studies ? '\n\nAt the end are OXYMORE, my independent studies in AI imagery.' : ''}\n\nI would be glad to talk about what you are making next.\n\nNoel Andrew`;
}
const OPENERS = [['media/ballroom.jpg', 'Amintiri — The Ballroom'], ['media/yt/j-pgZugtJVw.jpg', 'Showreel 2024'], ['media/yt/PJXa8F7vfyc.jpg', 'DP World — Dubai'], ['media/like-father-like-child.jpg', 'Amintiri — Like Father, Like Child'], ['media/yt/p6h186-C9-0.jpg', 'Infosys Springboard Summit 2025']];
function newBuilder(purpose = 'tech', name = '') {
  const b = {name, purpose, ids: suggest(purpose).slice(0, 6).map(x => x.p.id), studies: !!PURPOSES[purpose].studies, opener: purpose === 'tech' ? 2 : 0, text: null};
  b.text = intro(b); return b;
}
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'you';
function encode(b) {
  const all = LIB.projects.map(p => p.id);
  return 'for-' + slug(b.name) + '--' + Object.keys(PURPOSES).indexOf(b.purpose) + '-' + b.opener + '-' + (b.studies ? 1 : 0) + '-' + b.ids.map(id => all.indexOf(id).toString(36)).join('x');
}
function decode(h) {
  const m = /^for-(.*)--(\d+)-(\d+)-([01])-([0-9a-zx]*)$/.exec(h); if (!m) return null;
  const all = LIB.projects.map(p => p.id), key = Object.keys(PURPOSES)[+m[2]] || 'tech';
  const b = {name: m[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), purpose: key, opener: +m[3] % OPENERS.length, studies: m[4] === '1', ids: m[5].split('x').filter(Boolean).map(x => all[parseInt(x, 36)]).filter(Boolean)};
  let saved = null; try { saved = JSON.parse(localStorage.getItem('na-intro-' + h)); } catch (e) {}
  b.text = saved || intro(b); return b;
}
function builderView() {
  if (!builder) builder = newBuilder();
  const b = builder, sug = suggest(b.purpose), chosen = new Set(b.ids);
  const rest = pub().filter(p => !chosen.has(p.id) && p.permission !== 'restricted');
  const why = new Map(sug.map(x => [x.p.id, x.why]));
  const li = (p, on, i) => `<li data-id="${esc(p.id)}"><input type="checkbox" ${on ? 'checked' : ''} aria-label="Include ${esc(p.title)}"><img src="${esc(thumbOf(p))}" alt=""><span>${esc(p.title)}<small>${why.has(p.id) ? `<span class="why">Matches ${esc(why.get(p.id).join(', '))}</span>` : esc(p.categories.join(', '))}${p.permission === 'uncertain' ? ' · permission to confirm' : ''}</small></span>
    ${on ? `<span class="row"><button class="btn sm" data-mv="-1" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-mv="1" aria-label="Move down" ${i < b.ids.length - 1 ? '' : 'disabled'}>↓</button></span>` : '<span></span>'}</li>`;
  app.innerHTML = `<div class="wrap tool"><h1>Portfolio builder</h1>
    <p class="sub">Make a version of the portfolio for one recipient. Projects are suggested by matching tags in the library: no AI service, no cost. Everything stays editable. <a class="more" href="#${encode(newBuilder('tech', 'Sample technology company'))}">See a sample for a technology company</a></p>
    <div class="bgrid"><div>
      <label class="field"><span>Recipient or company</span><input id="bn" type="text" value="${esc(b.name)}" placeholder="e.g. the hiring team at a studio"></label>
      <label class="field"><span>Purpose</span><select id="bp">${Object.entries(PURPOSES).map(([k, v]) => `<option value="${k}" ${k === b.purpose ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select></label>
      <label class="field"><span>Opening visual</span><select id="bo">${OPENERS.map((o, i) => `<option value="${i}" ${i === b.opener ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>
      <label class="row field" style="gap:10px"><input id="bs" type="checkbox" ${b.studies ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--acc)"> Include the OXYMORE studies</label>
      <label class="field"><span>Introduction (edit freely)</span><textarea id="bt">${esc(b.text)}</textarea></label>
      <div class="row"><button class="btn" id="regen">Rewrite from template</button><button class="btn pri" id="prev">Preview</button><button class="btn pri" id="link">Create share link</button></div>
      <div class="linkbox" id="lb" hidden><input id="lbv" readonly aria-label="Share link"><button class="btn" id="cp">Copy</button></div>
      <p style="color:var(--mute);font-size:13px">In this prototype the link reopens the same selection. An edited introduction travels only on this browser; the production build will store it with the link.</p>
    </div><div>
      <h2 style="font-size:32px;margin-bottom:8px">In this portfolio · ${b.ids.length}</h2>
      <ul class="pick" id="pk">${b.ids.map(byId).filter(Boolean).map((p, i) => li(p, true, i)).join('')}</ul>
      <h2 style="font-size:32px;margin:32px 0 8px">Add more</h2>
      <ul class="pick" id="pk2">${rest.sort((a, c) => (why.has(c.id) - why.has(a.id))).map(p => li(p, false)).join('')}</ul>
    </div></div></div>`;
  const val = id => document.getElementById(id);
  val('bn').oninput = e => { b.name = e.target.value; };
  val('bp').onchange = e => { builder = newBuilder(e.target.value, b.name); builderView(); };
  val('bo').onchange = e => { b.opener = +e.target.value; };
  val('bs').onchange = e => { b.studies = e.target.checked; };
  val('bt').oninput = e => { b.text = e.target.value; };
  val('regen').onclick = () => { b.text = intro(b); val('bt').value = b.text; };
  const listClick = e => {
    const li = e.target.closest('li'); if (!li) return; const id = li.dataset.id;
    const mv = e.target.closest('[data-mv]');
    if (mv) { const i = b.ids.indexOf(id), j = i + +mv.dataset.mv; [b.ids[i], b.ids[j]] = [b.ids[j], b.ids[i]]; builderView(); return; }
    if (e.target.type === 'checkbox') { b.ids = e.target.checked ? [...b.ids, id] : b.ids.filter(x => x !== id); builderView(); }
  };
  val('pk').onclick = listClick; val('pk2').onclick = listClick;
  val('prev').onclick = () => { const h = encode(b); try { localStorage.setItem('na-intro-' + h, JSON.stringify(b.text)); } catch (e) {} location.hash = h; };
  val('link').onclick = () => { const h = encode(b); try { localStorage.setItem('na-intro-' + h, JSON.stringify(b.text)); } catch (e) {}
    val('lb').hidden = false; val('lbv').value = location.href.split('#')[0] + '#' + h; };
  val('cp').onclick = () => navigator.clipboard.writeText(val('lbv').value).then(() => toast('Link copied'), () => { val('lbv').select(); toast('Select the link and copy it'); });
}
function forView(h) {
  const b = decode(h);
  if (!b) { app.innerHTML = `<div class="wrap tool"><h1>Link not recognised</h1><p class="sub"><a href="#builder">Open the builder</a></p></div>`; return; }
  const P = b.ids.map(byId).filter(Boolean), o = OPENERS[b.opener];
  app.innerHTML = `<section class="hero" style="min-height:min(70vh,700px)"><div class="hero-media"><img src="${esc(o[0])}" alt="${esc(o[1])}"></div>
    <div class="hero-copy"><h1 style="font-size:clamp(48px,8vw,128px)">Beautifully impossible.</h1><div><p>Selected work for ${esc(b.name || 'you')}</p><p class="cap">Opening image: ${esc(o[1])}</p></div></div></section>
    <div class="wrap"><div class="forhead"><small>Prepared for ${esc(b.name || 'you')} · ${esc(PURPOSES[b.purpose].label)}</small><p style="margin-top:16px">${esc(b.text)}</p></div>
    <div class="sec" style="border:0"><div class="grid">${P.map((p, i) => card(p, i === 0 ? 'big' : '')).join('')}</div></div>
    ${b.studies ? `<div class="sec"><div class="sec-head"><h2>Independent studies</h2><p>OXYMORE, self-initiated work.</p></div><div class="studies">${LIB.studies.map(studyTile).join('')}</div></div>` : ''}
    <div class="row" style="padding:0 0 64px"><a class="btn" href="#builder">Edit in the builder</a><a class="btn" href="#home-contact">Contact</a></div></div>`;
}

/* ---------- private: audit & previews ---------- */
function audit() {
  const A = AUDIT, L = projects();
  const st = {ok: ['Read', 'st-ok'], part: ['Partly read', 'st-part'], no: ['Not read', 'st-no']};
  const {pairs, groups} = dupGroups(L);
  const perm = k => L.filter(p => p.permission === k).length;
  app.innerHTML = `<div class="wrap tool au"><h1>Portfolio audit</h1>
    <p class="sub">What was found, what was imported and what is still missing, as of ${esc(A.generated)}. Nothing has been excluded or deleted: every source record is in the library.</p>
    <div class="stats"><div><b>${A.imported.source_records}</b><span>source records imported (${A.imported.from_site} site, ${A.imported.from_youtube} YouTube)</span></div>
      <div><b>${L.length}</b><span>projects in the library (${A.imported.from_cv_only} known only from the CV)</span></div>
      <div><b>${pub().length}</b><span>shown in this prototype</span></div>
      <div><b>${Object.keys(groups).length}</b><span>related groups · ${pairs.length} likely duplicate pairs</span></div>
      <div class="acc"><b>${perm('uncertain')}</b><span>need display permission confirmed</span></div>
      <div class="acc"><b>${A.missing.length}</b><span>missing assets or details</span></div></div>
    <h2>Sources checked</h2><div class="scroll"><table class="stack"><thead><tr><th>Source</th><th>Status</th><th>What was found</th></tr></thead><tbody>
      ${A.sources.map(s => `<tr><td>${esc(s.name)}</td><td class="${st[s.status][1]}">${st[s.status][0]}</td><td>${esc(s.detail)}</td></tr>`).join('')}</tbody></table></div>
    <h2>Known references</h2><div class="scroll"><table class="stack"><thead><tr><th>Reference</th><th>Result</th><th>Detail</th></tr></thead><tbody>
      ${A.leads.map(s => `<tr><td>${esc(s.ref)}</td><td>${esc(s.result)}</td><td>${esc(s.detail)}</td></tr>`).join('')}</tbody></table></div>
    <h2>Inventory</h2><div class="scroll"><table class="stack"><thead><tr><th>Project</th><th>Source</th><th>Permission</th><th>Group</th><th>Visible</th></tr></thead><tbody>
      ${L.map(p => `<tr><td><a href="#project-${esc(p.id)}">${esc(p.title)}</a></td><td>${esc(p.source_title)}</td><td><span class="pill p-${esc(p.permission)}">${esc(p.permission)}</span></td><td>${esc(p.duplicate_group || '')}</td><td>${esc(p.visibility)}</td></tr>`).join('')}</tbody></table></div>
    <h2>Duplicates</h2><p>Groups are kept as separate projects, linked so you can merge them later. Likely true duplicates:</p>
    <ul class="pick">${pairs.map(([a, b, s, len]) => `<li><span></span><img src="${esc(thumbOf(a))}" alt=""><span>${esc(a.source_title)} <small>and ${esc(b.source_title)}</small></span><small>${s}%${len ? ', same length' : ''}</small></li>`).join('')}</ul>
    <h2>Missing assets</h2><div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>What is needed</th></tr></thead><tbody>${A.missing.map(m => `<tr><td>${esc(m.item)}</td><td>${esc(m.need)}</td></tr>`).join('')}</tbody></table></div>
    <h2>Broken links</h2><p>None. All 26 YouTube videos answered as playable and embeddable, and every media file in the repo is present.</p>
    <h2>Questions for you</h2><ol>${A.questions.map(q => `<li style="margin-bottom:10px">${esc(q)}</li>`).join('')}</ol></div>`;
}
function previews() {
  app.innerHTML = `<div class="wrap tool"><h1>Homepage previews</h1><p class="sub">The live homepage at desktop (1440 px, scaled) and phone (390 px) widths. Both frames scroll.</p>
    <div class="previews"><figure style="margin:0;flex:1 1 560px"><div class="frame desk" id="fd"><iframe src="index.html?embed=1#home" title="Desktop homepage preview"></iframe></div><figcaption>Desktop · 1440 × 900</figcaption></figure>
    <figure style="margin:0"><div class="frame mob"><iframe src="index.html?embed=1#home" title="Mobile homepage preview"></iframe></div><figcaption>Phone · 390 × 780</figcaption></figure></div></div>`;
  const fd = document.getElementById('fd'), fit = () => { fd.firstElementChild.style.transform = `scale(${fd.clientWidth / 1440})`; };
  const ro = new ResizeObserver(fit); ro.observe(fd); fit();
}

/* ---------- router ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let v = h;
  if (h.startsWith('project-')) { detail(h.slice(8)); v = 'work'; }
  else if (h.startsWith('for-')) { forView(h); v = 'builder'; }
  else if (h.startsWith('home-')) { if (!app.querySelector('.hero')) home(); document.getElementById(h)?.scrollIntoView(); v = h === 'home-about' ? 'about' : h === 'home-contact' ? 'contact' : 'home'; document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v)); return; }
  else ({home, work, studies, library, builder: builderView, audit, preview: previews}[h] || home)();
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  window.scrollTo(0, 0);
}
if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('embed');
Promise.all([fetch('data/library.json').then(r => r.json()), fetch('data/audit.json').then(r => r.json())])
  .then(([l, a]) => { LIB = l; AUDIT = a; route(); addEventListener('hashchange', route); })
  .catch(() => { app.innerHTML = '<p class="loading">The project library could not load. Serve this folder over http (for example: npx serve .) rather than opening the file directly.</p>'; });
}
