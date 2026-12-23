'use strict';
(() => {
  const TEXTE = window.TEXTE, WOERTER = window.WOERTER, KAT = window.KATEGORIEN;
  const app = document.getElementById('app'), leiste = document.getElementById('leiste');
  const popup = document.getElementById('popup'), hinweis = document.getElementById('hinweis');
  const WORT = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñàèòçöäÖÄß]+/g;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const I = {
    zurueck: '<path d="M15 5l-7 7 7 7"/>',
    herz: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10C19.500 15.400 12 20 12 20z"/>',
    ton: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    stopp: '<path d="M7 7h10v10H7z"/>',
    zu: '<path d="M6 6l12 12M18 6L6 18"/>',
    buch: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>',
    wand: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    pdf: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>'
  };
  const icon = (n, voll) => `<svg class="i${voll ? ' voll' : ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // ---------- Speicher (nur auf diesem Gerät) ----------
  const LEER = { gelesen: {}, favoriten: [], quiz: {}, zuletzt: null, groesse: 1, tempo: 0.9, stufe: 'Alle', kat: '' };
  let S = { ...LEER };
  try { S = { ...LEER, ...JSON.parse(localStorage.getItem('azulejo') || '{}') }; } catch (e) { /* Speicher gesperrt */ }
  const sichern = () => { try { localStorage.setItem('azulejo', JSON.stringify(S)); } catch (e) { /* läuft auch ohne */ } };

  let suchwort = '', listenPosition = 0, melder;
  const melde = t => { hinweis.textContent = t; hinweis.classList.add('da'); clearTimeout(melder); melder = setTimeout(() => hinweis.classList.remove('da'), 2600); };
  const minuten = t => Math.max(1, Math.round(t.n / 110));

  // ---------- Bibliothek ----------
  const zeile = i => {
    const t = TEXTE[i];
    return `<button class="zeile" data-text="${i}">${kachel(t.c, i)}<span><strong lang="es">${esc(t.t)}</strong><span class="thema">${esc(t.h)}</span></span>` +
      `<span class="rand"><b>${t.l}</b>${S.gelesen[i] ? '<span class="fertig">gelesen</span>' : minuten(t) + ' Min.'}</span></button>`;
  };
  const einfach = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function treffer() {
    const q = einfach(suchwort.trim());
    return TEXTE.map((t, i) => i).filter(i => {
      const t = TEXTE[i];
      return (S.stufe === 'Alle' || t.l === S.stufe) && (!S.kat || t.c === S.kat) && (!q || einfach(t.t + ' ' + t.h + ' ' + t.g).includes(q));
    });
  }
  function listeZeigen() {
    const l = treffer();
    document.getElementById('anzahl').textContent = l.length === 1 ? '1 Text' : l.length + ' Texte';
    document.getElementById('liste').innerHTML = l.length ? l.map(i => `<li>${zeile(i)}</li>`).join('') : '';
    document.getElementById('leer').hidden = !!l.length;
  }
  function bibliothek() {
    const w = S.zuletzt != null && !S.gelesen[S.zuletzt] && TEXTE[S.zuletzt] ? S.zuletzt : null;
    const fries = ['GE', 'RE', 'ES', 'KU', 'AL', 'NA', 'WI', 'SO', 'AR', 'ER'];
    app.innerHTML =
      `<header class="kopf"><div class="kopf-text"><h1>Azulejo</h1><p>150 Texte, um Spanisch zu lesen</p></div>
       <div class="fries">${Array.from({ length: 34 }, (_, i) => kachel(fries[i % 10], i)).join('')}</div></header>
       ${w != null ? `<section class="weiter"><h2>Weiterlesen</h2>${zeile(w)}</section>` : ''}
       <div class="filter">
         <div class="stufen" role="group" aria-label="Niveau">${['Alle', 'B1', 'B2', 'C1', 'C2'].map(s => `<button data-stufe="${s}" aria-pressed="${s === S.stufe}">${s}</button>`).join('')}</div>
         <div class="suche"><select id="kat" aria-label="Themenbereich"><option value="">Alle Themen</option>${Object.entries(KAT).map(([k, n]) => `<option value="${k}"${k === S.kat ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
         <input id="suche" type="search" placeholder="Suchen" aria-label="Texte durchsuchen" autocomplete="off" value="${esc(suchwort)}"></div>
       </div>
       <p class="anzahl" id="anzahl" role="status"></p><ul class="liste" id="liste"></ul>
       <div class="leer" id="leer" hidden><p>Kein Text passt zu dieser Auswahl.</p><button class="knopf zart" data-reset>Filter zurücksetzen</button></div>`;
    listeZeigen();
    document.getElementById('kat').onchange = e => { S.kat = e.target.value; sichern(); listeZeigen(); };
    document.getElementById('suche').oninput = e => { suchwort = e.target.value; listeZeigen(); };
  }

  // ---------- Favoriten ----------
  function favoriten() {
    app.innerHTML = `<div class="seite"><h1>Favoriten</h1></div>` + (S.favoriten.length
      ? `<ul class="liste">${S.favoriten.map(i => `<li>${zeile(i)}</li>`).join('')}</ul>`
      : `<div class="leer"><p>Tippe beim Lesen auf das Herz, dann findest du den Text hier wieder.</p><button class="knopf zart" data-ziel="">Texte ansehen</button></div>`);
  }

  // ---------- Fortschritt: die Kachelwand ----------
  function fortschritt() {
    const g = Object.keys(S.gelesen).length;
    const q = Object.values(S.quiz), richtig = q.reduce((a, b) => a + b, 0);
    app.innerHTML = `<div class="seite"><h1>Deine Wand</h1>
      <p>${g ? `${g} von ${TEXTE.length} Texten gelesen${q.length ? `, ${richtig} von ${q.length * 3} Fragen richtig` : ''}.` : 'Jeder gelesene Text setzt eine Kachel. Noch ist die Wand leer.'}</p>
      <div class="wand">${['B1', 'B2', 'C1', 'C2'].map(s => {
        const l = TEXTE.map((t, i) => i).filter(i => TEXTE[i].l === s);
        return `<h2>${s}<span>${l.filter(i => S.gelesen[i]).length} von ${l.length}</span></h2><div class="mauer">${l.map(i =>
          `<button data-text="${i}" class="${S.gelesen[i] ? 'gelesen' : ''}" aria-label="${esc(TEXTE[i].t)}${S.gelesen[i] ? ', gelesen' : ''}">${S.gelesen[i] ? kachel(TEXTE[i].c, i) : ''}</button>`).join('')}</div>`;
      }).join('')}</div>
      <div class="info"><h2>Über die App</h2>
      <p>Alle Texte wurden mit KI für diese App geschrieben. Privatpersonen, ihre Zitate, Rezensionen und Anzeigen sind erfunden.</p>
      <p>Bedeutungen sind auf den jeweiligen Text ausgerichtet, Herkunftsangaben bewusst kurz. Ist eine Herkunft umstritten, steht das dabei.</p>
      <p>Fortschritt und Favoriten bleiben auf diesem Gerät. Es werden keine Daten übertragen.</p>
      <button class="knopf gelb" data-intro>Intro noch einmal ansehen</button>
      ${g || S.favoriten.length ? '<button class="knopf zart" data-loeschen>Fortschritt und Favoriten löschen</button>' : ''}</div></div>`;
  }

  // ---------- Lesen ----------
  let akt = null; // Index des offenen Textes
  const ausnahmen = t => { const m = {}; t.o.forEach(([p, i, l]) => { m[p + ':' + i] = l; }); return m; };

  // Zerlegt einen Absatz in Sätze: [Start, Ende)
  function saetze(p) {
    const r = []; let a = 0;
    const re = /[.!?…]+[»)”"]*\s+(?=[—«¿¡(„]*[A-ZÁÉÍÓÚÑ¿¡«])/g; let m;
    while ((m = re.exec(p))) { r.push([a, m.index + m[0].length]); a = m.index + m[0].length; }
    if (a < p.length) r.push([a, p.length]);
    return r;
  }
  function wendungen(p, x) {
    const r = [], k = p.toLowerCase();
    x.forEach((e, n) => { let i = -1; const s = e[0].toLowerCase(); while ((i = k.indexOf(s, i + 1)) >= 0) r.push([i, i + s.length, n]); });
    return r;
  }
  function absatz(p, pi, t, aus) {
    const w = wendungen(p, t.x);
    let nr = 0;
    return saetze(p).map(([a, b]) => {
      let h = '', pos = a; WORT.lastIndex = a; let m;
      while ((m = WORT.exec(p)) && m.index < b) {
        h += esc(p.slice(pos, m.index)); pos = m.index + m[0].length;
        if (aus[pi + ':' + m.index] === -1) { h += esc(m[0]); continue; }
        const we = w.find(e => m.index >= e[0] && m.index < e[1]);
        h += `<span class="w${we ? ' wendung' : ''}" data-p="${pi}" data-i="${m.index}"${we ? ` data-x="${we[2]}"` : ''}>${m[0]}</span>`;
      }
      h += esc(p.slice(pos, b));
      return `<span class="satz" data-satz="${pi}-${nr++}">${h}</span>`;
    }).join('');
  }
  const mitArtikel = w => w[1] ? (w[1] === 'el (f.)' ? 'el ' + w[0] + ' (f.)' : w[1] + ' ' + w[0]) : w[0];

  function mische(q, seed) { // feste, aber gemischte Reihenfolge
    const o = [0, 1, 2]; let z = seed * 7919 + 13;
    for (let i = 2; i > 0; i--) { z = (z * 1103515245 + 12345) % 2147483648; const j = z % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }

  function lesen(i) {
    const t = TEXTE[i], aus = ausnahmen(t), gedicht = t.g === 'Gedicht', fav = S.favoriten.includes(i);
    akt = i; S.zuletzt = i; sichern();
    app.innerHTML =
      `<div class="lesekopf"><button data-zurueck aria-label="Zurück">${icon('zurueck')}</button><span class="platz"></span>
        <button data-groesse="-1" aria-label="Schrift kleiner" style="font:700 17px var(--lese)">A</button>
        <button data-groesse="1" aria-label="Schrift größer" style="font:700 25px var(--lese)">A</button>
        <button data-tempo aria-label="Vorlesetempo" style="font-weight:700">${tempoText()}</button>
        <button data-vorlesen aria-label="Text vorlesen">${icon('ton')}</button>
        <button data-fav class="${fav ? 'an' : ''}" aria-label="Favorit" aria-pressed="${fav}">${icon('herz', fav)}</button></div>
      <article>
        <header class="titelblock"><div><h1 lang="es">${absatz(t.t, 0, { x: [] }, aus)}</h1><p class="art">${t.l}, ${esc(t.g)}, etwa ${minuten(t)} Min.</p></div>${kachel(t.c, i)}</header>
        <p class="hauptthema"><b>Hauptthema:</b> ${esc(t.h)}</p>
        <div class="text${gedicht ? ' gedicht' : ''}" lang="es" style="--groesse:${S.groesse}">${t.p.map((p, n) => `<p${gedicht && n && n % 4 === 0 ? ' class="strophe"' : ''}>${absatz(p, n + 1, t, aus)}</p>`).join('')}</div>
        <p class="tipp">Tippe auf ein Wort für Bedeutung und Herkunft. Unterstrichenes gehört zu einer Wendung.</p>
      </article>
      <section class="abschnitt"><h2>Vokabelliste</h2>
        <ul class="vok">${t.v.map(k => { const w = WOERTER[k]; return `<li><button data-sprich="${esc(w[0])}" aria-label="${esc(mitArtikel(w))} anhören"><span class="es" lang="es">${esc(mitArtikel(w))}</span><span class="de">${esc(w[2])}</span><span class="he">${esc(w[3])}</span></button></li>`; }).join('')}
        ${t.x.map(e => `<li><button data-sprich="${esc(e[1].replace(/\s*\(.*?\)/g, ''))}" aria-label="${esc(e[1])} anhören"><span class="es" lang="es">${esc(e[1])}</span><span class="de">${esc(e[2])}</span><span class="he">Wendung</span></button></li>`).join('')}</ul>
        <button class="knopf gelb" data-pdf>${icon('pdf')}Vokabelliste als PDF laden</button></section>
      <section class="abschnitt"><h2>Hast du alles verstanden?</h2><div id="quiz"></div></section>
      <section class="abschnitt" id="ende"></section>`;
    quiz(); ende(); pdfVorbereiten();
  }
  const tempoText = () => ({ 0.7: '0,7×', 0.9: '0,9×', 1: '1×' })[S.tempo] || '0,9×';

  let antworten = [];
  function quiz() {
    antworten = [null, null, null];
    const t = TEXTE[akt];
    document.getElementById('quiz').innerHTML = t.q.map((q, n) => `<div class="frage" data-frage="${n}" lang="es"><p>${esc(q[0])}</p>${mische(q, akt * 3 + n).map(o =>
      `<button class="antwort" data-antwort="${o}">${esc(q[o + 1])}<i lang="de"></i></button>`).join('')}</div>`).join('') + '<p class="ergebnis" id="ergebnis" role="status"></p>';
  }
  function antwort(b) {
    const f = b.closest('.frage'), n = +f.dataset.frage; if (antworten[n] != null) return;
    const ok = b.dataset.antwort === '0'; antworten[n] = ok;
    f.querySelectorAll('.antwort').forEach(x => { x.disabled = true; if (x.dataset.antwort === '0') { x.classList.add('richtig'); x.querySelector('i').textContent = 'Richtig'; } });
    if (!ok) { b.classList.add('daneben'); b.querySelector('i').textContent = 'Deine Wahl'; }
    if (antworten.every(a => a != null)) {
      const r = antworten.filter(Boolean).length;
      S.quiz[akt] = r; S.gelesen[akt] = S.gelesen[akt] || Date.now(); sichern(); ende();
      document.getElementById('ergebnis').textContent = `${r} von 3 richtig. ${r === 3 ? '¡Muy bien!' : 'Lies die Stellen noch einmal nach.'}`;
    }
  }
  function ende() {
    const g = S.gelesen[akt], n = akt + 1 < TEXTE.length ? akt + 1 : null;
    document.getElementById('ende').innerHTML =
      `<button class="knopf zart" data-gelesen style="margin-top:0">${g ? 'Gelesen (wieder als ungelesen markieren)' : 'Als gelesen markieren'}</button>` +
      (n != null ? `<button class="knopf" data-text="${n}">Nächster Text: ${esc(TEXTE[n].t)}</button>` : '');
  }

  // ---------- Pop-up ----------
  let gewaehlt = null;
  function popupZu() { if (gewaehlt) gewaehlt.classList.remove('gewaehlt'); gewaehlt = null; popup.hidden = true; }
  function nachschlagen(wort, p, i) {
    const t = TEXTE[akt], o = t.o.find(e => e[0] === p && e[1] === i), k = wort.toLowerCase();
    if (o && typeof o[2] === 'string') { const n = window.NAMEN[o[2]]; return { kopf: o[2], art: '', bed: n[0], herk: n[1], auch: [] }; }
    const form = window.FORMEN;
    let id = o ? o[2] : Object.prototype.hasOwnProperty.call(form, k) ? form[k] : direkt[k];
    if (id == null) return null;
    const w = WOERTER[id], m = Object.prototype.hasOwnProperty.call(window.MEHRDEUTIG, k) ? window.MEHRDEUTIG[k] : [];
    return { kopf: w[0], voll: mitArtikel(w), bed: w[2], herk: w[3], auch: m.filter(x => x !== id).map(x => WOERTER[x]) };
  }
  const direkt = Object.create(null); WOERTER.forEach((w, i) => { direkt[w[0]] = i; });

  function popupAuf(el) {
    const e = nachschlagen(el.textContent, +el.dataset.p, +el.dataset.i); if (!e) return;
    popupZu(); gewaehlt = el; el.classList.add('gewaehlt');
    const x = el.dataset.x != null ? TEXTE[akt].x[+el.dataset.x] : null;
    const anders = el.textContent.toLowerCase() !== e.kopf.toLowerCase();
    popup.innerHTML = `<div class="pk"><h2 id="popup-wort" lang="es">${esc(e.voll || e.kopf)}${anders ? ` <small lang="de">im Text: ${esc(el.textContent)}</small>` : ''}</h2>
        <button data-sprich="${esc(el.textContent)}" aria-label="Wort anhören">${icon('ton')}</button><button data-popup-zu aria-label="Schließen">${icon('zu')}</button></div>
      <dl><dt>Bedeutung</dt><dd class="bed">${esc(e.bed)}</dd><dt>Herkunft</dt><dd>${esc(e.herk)}</dd>
      ${x ? `<dt>Hier in der Wendung</dt><dd><b lang="es">${esc(x[1])}</b>: ${esc(x[2])}</dd>` : ''}
      ${e.auch.length ? `<dt>Die Form kann auch gehören zu</dt><dd>${e.auch.map(w => `<b lang="es">${esc(w[0])}</b>: ${esc(w[2])}`).join('<br>')}</dd>` : ''}</dl>`;
    popup.hidden = false;
    const r = el.getClientRects()[0], b = popup.offsetWidth, h = popup.offsetHeight, vw = document.documentElement.clientWidth;
    const mitte = r.left + r.width / 2, links = Math.max(12, Math.min(mitte - b / 2, vw - b - 12));
    const unten = window.innerHeight - 70 - r.bottom >= h + 14 || r.top - 60 < h + 14;
    popup.classList.toggle('oben', !unten);
    popup.style.left = links + window.scrollX + 'px';
    popup.style.top = (unten ? r.bottom + 12 : r.top - h - 12) + window.scrollY + 'px';
    popup.style.setProperty('--pfeil', Math.max(22, Math.min(mitte - links, b - 22)) + 'px');
    const ueber = popup.getBoundingClientRect().bottom - (window.innerHeight - 70);
    if (unten && ueber > 0) window.scrollBy({ top: ueber + 8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  // ---------- Vorlesen ----------
  const sprecher = window.speechSynthesis; let lauf = 0;
  function stimme() {
    const v = sprecher ? sprecher.getVoices().filter(x => /^es([-_]|$)/i.test(x.lang)) : [];
    return v.find(x => /^es[-_]ES/i.test(x.lang) && /enhanced|premium|mónica|marisol/i.test(x.name)) || v.find(x => /^es[-_]ES/i.test(x.lang)) || v[0] || null;
  }
  if (sprecher && sprecher.addEventListener) { sprecher.getVoices(); sprecher.addEventListener('voiceschanged', () => sprecher.getVoices()); }
  function aeusserung(s) { const u = new SpeechSynthesisUtterance(s); const v = stimme(); if (v) u.voice = v; u.lang = v ? v.lang : 'es-ES'; u.rate = S.tempo; return u; }
  function sprich(s) { if (!sprecher) return melde('Dieses Gerät kann nicht vorlesen.'); stopp(); sprecher.speak(aeusserung(s)); }
  function stopp() {
    lauf++; if (sprecher) sprecher.cancel();
    document.querySelectorAll('.satz.laeuft').forEach(e => e.classList.remove('laeuft'));
    const b = document.querySelector('[data-vorlesen]'); if (b) { b.innerHTML = icon('ton'); b.setAttribute('aria-label', 'Text vorlesen'); b.classList.remove('an'); }
  }
  function vorlesen() {
    if (!sprecher) return melde('Dieses Gerät kann nicht vorlesen.');
    const b = document.querySelector('[data-vorlesen]');
    if (b.classList.contains('an')) return stopp();
    stopp(); const meins = lauf; popupZu();
    b.innerHTML = icon('stopp', true); b.classList.add('an'); b.setAttribute('aria-label', 'Vorlesen beenden');
    const s = [...document.querySelectorAll('.titelblock .satz, .text .satz')]; let n = 0;
    const weiter = () => {
      if (meins !== lauf) return;
      if (n) s[n - 1].classList.remove('laeuft');
      if (n >= s.length) return stopp();
      const e = s[n++], u = aeusserung(e.textContent.trim()); e.classList.add('laeuft');
      const r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 90 || r.top < 60) window.scrollTo({ top: scrollY + r.top - 130 });
      u.onend = weiter; u.onerror = ev => { if (meins === lauf && ev.error !== 'interrupted' && ev.error !== 'canceled') { stopp(); melde('Vorlesen ist gerade nicht möglich.'); } };
      vorlesen.u = u; sprecher.speak(u);
    };
    weiter();
  }

  // ---------- PDF ----------
  const lade = src => new Promise((ok, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); nein(new Error(src)); }; document.head.append(s); });
  let pdfBereit = null;
  function pdfVorbereiten() {
    if (!pdfBereit) pdfBereit = Promise.all([window.jspdf ? 0 : lade('jspdf.umd.min.js'), window.PDF_SCHRIFTEN ? 0 : lade('pdf-schriften.js')]).catch(e => { pdfBereit = null; throw e; });
    pdfBereit.catch(() => {}); return pdfBereit;
  }
  function pdfBauen(i) {
    const t = TEXTE[i], d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    [['Alegreya', 'titel'], ['AlegreyaSans', 'normal'], ['AlegreyaSansFett', 'fett']].forEach(([n, s]) => { d.addFileToVFS(n + '.ttf', window.PDF_SCHRIFTEN[n]); d.addFont(n + '.ttf', s, 'normal'); });
    d.setProperties({ title: 'Vokabelliste: ' + t.t, subject: t.h, creator: 'Azulejo' });
    const L = 18, B = 174, SP = [L, L + 52, L + 112], BR = [48, 56, 62], UNTEN = 282;
    const rot = [181, 18, 27], gelb = [255, 197, 43], tinte = [43, 17, 19], grau = [111, 85, 80];
    let y = 20;
    const kopf = () => { d.setFont('fett'); d.setFontSize(10.5); d.setTextColor(...grau); ['Spanisch', 'Deutsch', 'Herkunft'].forEach((s, k) => d.text(s, SP[k], y)); y += 2.4; d.setDrawColor(...gelb); d.setLineWidth(1); d.line(L, y, L + B, y); y += 5.6; };
    d.setFont('titel'); d.setFontSize(24); d.setTextColor(...rot);
    const tz = d.splitTextToSize(t.t, B); d.text(tz, L, y); y += tz.length * 9.2;
    d.setFont('normal'); d.setFontSize(12); d.setTextColor(...tinte);
    d.text(`Hauptthema: ${t.h}`, L, y); y += 5.6; d.setTextColor(...grau); d.text(`Niveau ${t.l}, ${t.g}`, L, y); y += 11;
    kopf();
    const reihe = (a, b, c) => {
      d.setFont('fett'); d.setFontSize(12); const za = d.splitTextToSize(a, BR[0]);
      d.setFont('normal'); d.setFontSize(12); const zb = d.splitTextToSize(b, BR[1]); d.setFontSize(10.5); const zc = d.splitTextToSize(c, BR[2]);
      const h = Math.max(za.length * 5, zb.length * 5, zc.length * 4.5);
      if (y + h > UNTEN) { d.addPage(); y = 20; kopf(); }
      d.setFont('fett'); d.setFontSize(12); d.setTextColor(...rot); d.text(za, SP[0], y);
      d.setFont('normal'); d.setTextColor(...tinte); d.text(zb, SP[1], y); d.setFontSize(10.5); d.setTextColor(...grau); d.text(zc, SP[2], y);
      y += h; d.setDrawColor(236, 220, 192); d.setLineWidth(.2); d.line(L, y - 2.2, L + B, y - 2.2); y += 2.5;
    };
    t.v.forEach(k => { const w = WOERTER[k]; reihe(mitArtikel(w), w[2], w[3]); });
    t.x.forEach(e => reihe(e[1], e[2], 'Wendung'));
    const n = d.getNumberOfPages();
    for (let s = 1; s <= n; s++) { d.setPage(s); d.setFont('normal'); d.setFontSize(9.5); d.setTextColor(...grau); d.text('Azulejo, Spanisch lesen', L, 289); d.text(`Seite ${s} von ${n}`, L + B, 289, { align: 'right' }); }
    return d;
  }
  async function pdf() {
    try {
      await pdfVorbereiten();
      const t = TEXTE[akt], d = pdfBauen(akt);
      const name = 'Vokabeln ' + t.l + ' ' + t.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim() + '.pdf';
      const datei = new File([d.output('blob')], name, { type: 'application/pdf' });
      // iPhone: Teilen-Menü öffnen (dort „In Dateien sichern“), sonst normaler Download
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [datei] })) {
        try { await navigator.share({ files: [datei], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      d.save(name); melde('PDF gespeichert');
    } catch (e) { melde('Das PDF konnte nicht erstellt werden. Öffne die App einmal mit Internetverbindung und versuche es erneut.'); }
  }

  // ---------- Navigation ----------
  function route() {
    const war = akt; stopp(); popupZu(); akt = null;
    const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^text-(\d+)$/);
    const lese = m && TEXTE[+m[1]];
    leiste.hidden = !!lese;
    if (lese) { lesen(+m[1]); window.scrollTo(0, 0); return; }
    if (h === 'favoriten') favoriten(); else if (h === 'fortschritt') fortschritt(); else bibliothek();
    const seite = h === 'favoriten' || h === 'fortschritt' ? h : '';
    leiste.innerHTML = [['', 'Texte', 'buch'], ['favoriten', 'Favoriten', 'herz'], ['fortschritt', 'Fortschritt', 'wand']].map(([z, n, i]) =>
      `<button data-ziel="${z}"${z === seite ? ' aria-current="page"' : ''}>${icon(i, z === seite && i !== 'buch')}${n}</button>`).join('');
    window.scrollTo(0, war != null ? listenPosition : 0);
  }
  const gehe = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
  addEventListener('hashchange', route);

  document.addEventListener('click', ev => {
    const el = ev.target.closest('.w, button');
    if (!popup.hidden && !popup.contains(ev.target) && !(el && el.classList.contains('w'))) popupZu();
    if (!el) return;
    if (el.classList.contains('w')) { if (el === gewaehlt) popupZu(); else popupAuf(el); return; }
    const d = el.dataset;
    if ('popupZu' in d) popupZu();
    else if (d.sprich) sprich(d.sprich);
    else if (d.text) { if (akt == null) listenPosition = scrollY; gehe('text-' + d.text); }
    else if ('ziel' in d) gehe(d.ziel);
    else if (d.stufe) { S.stufe = d.stufe; sichern(); document.querySelectorAll('[data-stufe]').forEach(b => b.setAttribute('aria-pressed', b === el)); listeZeigen(); }
    else if ('reset' in d) { S.stufe = 'Alle'; S.kat = ''; suchwort = ''; sichern(); bibliothek(); }
    else if ('zurueck' in d) gehe('');
    else if (d.groesse) { S.groesse = Math.min(1.5, Math.max(.8, Math.round((S.groesse + .1 * d.groesse) * 10) / 10)); sichern(); document.querySelector('.text').style.setProperty('--groesse', S.groesse); }
    else if ('tempo' in d) { S.tempo = { 0.9: 1, 1: 0.7, 0.7: 0.9 }[S.tempo] || 0.9; sichern(); el.textContent = tempoText(); melde('Vorlesetempo ' + tempoText()); }
    else if ('vorlesen' in d) vorlesen();
    else if ('fav' in d) {
      const an = !S.favoriten.includes(akt); S.favoriten = an ? [akt, ...S.favoriten] : S.favoriten.filter(x => x !== akt); sichern();
      el.classList.toggle('an', an); el.setAttribute('aria-pressed', an); el.innerHTML = icon('herz', an); melde(an ? 'Zu den Favoriten hinzugefügt' : 'Aus den Favoriten entfernt');
    }
    else if ('pdf' in d) pdf();
    else if (d.antwort) antwort(el);
    else if ('gelesen' in d) { if (S.gelesen[akt]) delete S.gelesen[akt]; else S.gelesen[akt] = Date.now(); sichern(); ende(); }
    else if ('intro' in d) intro();
    else if ('loeschen' in d) {
      if (el.dataset.sicher) { S = { ...LEER, gelesen: {}, favoriten: [], quiz: {}, groesse: S.groesse, tempo: S.tempo }; sichern(); fortschritt(); melde('Gelöscht'); }
      else { el.dataset.sicher = 1; el.textContent = 'Wirklich alles löschen?'; }
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') popupZu(); });
  addEventListener('resize', popupZu);
  addEventListener('pagehide', stopp);

  // ---------- Intro ----------
  function intro() {
    if (document.getElementById('intro') || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const w = innerWidth, h = innerHeight, g = Math.max(74, Math.ceil(Math.sqrt(w * h / 60)));
    let sp = Math.ceil(w / g), ze = Math.ceil(h / g); sp += 1 - sp % 2; ze += 1 - ze % 2; // ungerade, damit eine Kachel in der Mitte liegt
    const mx = (sp - 1) / 2, my = (ze - 1) / 2, max = Math.hypot(mx, my) || 1, motive = ['ES', 'KU', 'GE', 'WI', 'NA'];
    let k = '';
    for (let y = 0; y < ze; y++) for (let x = 0; x < sp; x++) {
      const dx = Math.abs(x - mx), dy = Math.abs(y - my); // gespiegelt wie ein echtes Kachelbild
      k += kachel(motive[(dx + 2 * dy) % 5], (dx + dy) % 3).replace('<svg ', `<svg style="--d:${(Math.hypot(dx, dy) / max).toFixed(2)}" `);
    }
    const e = document.createElement('div'); e.id = 'intro'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<div class="iw" style="grid-template:repeat(${ze},${g}px)/repeat(${sp},${g}px)">${k}</div><div class="it"><b>Azulejo</b><span>Spanisch lesen</span></div>`;
    document.body.append(e);
    const auf = () => { if (e.classList.contains('auf')) return; e.classList.add('auf'); setTimeout(() => e.remove(), 880); };
    e.addEventListener('click', ev => { ev.stopPropagation(); auf(); });
    setTimeout(auf, 2100);
  }

  route();
  if (!/^#text-/.test(location.hash)) {
    let neu = true; try { neu = !sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch (e) { /* dann eben jedes Mal */ }
    if (neu) intro();
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
