/* =====================================================================
   pages/product.js · Productpagina (configurator)
   Vijf uitklapblokken: onderdeel → personalisatie → oplage → ontwerp →
   levering, met ernaast een live offerte en onderin een vaste balk.
   ===================================================================== */
(function (BF) {
  const P = BF.price;
  const { esc, eur, num, icon } = BF;

  /* ---------- hulpjes ---------- */
  const tick = `<span class="tick">${icon.tick(13)}</span>`;

  function sectie(key, titel, inhoud) {
    const S = BF.S, open = Boolean(S.open[key]), klaar = P.klaar(key);
    return `
      <section class="sec ${open ? 'open' : 'closed'}" id="sec-${key}">
        <button type="button" class="sh" data-sec="${key}" aria-expanded="${open}" aria-controls="sb-${key}">
          <b>${titel}</b>
          <span class="val">${esc(P.label[key]())}</span>
          <span class="pr">${P.prijsLabel[key]()}</span>
          ${klaar ? `<span class="ok" aria-label="Gekozen">${icon.tick(12)}</span>` : '<span class="todo" aria-hidden="true"></span>'}
          ${icon.chev}
        </button>
        <div class="sb" id="sb-${key}">${open ? inhoud() : ''}</div>
      </section>`;
  }

  function downloadKnoppen(D) {
    return D.templates.map((t, i) => `
      <button type="button" data-act="template" data-i="${i}">
        <img src="img/id.png.png" alt="">${esc(t.label)}
      </button>`).join('');
  }

  function uitklapblokken(D) {
    const S = BF.S;
    return `
      <div class="acc ${S.acc.hoe ? 'open' : ''}">
        <button type="button" data-acc="hoe" aria-expanded="${S.acc.hoe}">Hoe werkt het${icon.chev}</button>
        ${S.acc.hoe ? `<div class="body"><ul>${D.hoeWerktHet.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <div class="acc ${S.acc.specs ? 'open' : ''}">
        <button type="button" data-acc="specs" aria-expanded="${S.acc.specs}">Drukwerk specificaties${icon.chev}</button>
        ${S.acc.specs ? `<div class="body">${specsLijst()}</div>` : ''}
      </div>
      <div class="acc ${S.acc.tpl ? 'open' : ''}" style="border-bottom:0">
        <button type="button" data-acc="tpl" aria-expanded="${S.acc.tpl}">Templates${icon.chev}</button>
        ${S.acc.tpl ? `<div class="tpl">${downloadKnoppen(D)}</div>` : ''}
      </div>`;
  }

  const specsLijst = () => `<ul>${CONFIG.aanleverspecificaties.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;

  /* ---------- blokken ---------- */
  function blokOnderdeel(D) {
    const laagste = D.staffels[D.staffels.length - 1].stuk;
    return `
      <div class="opts c3" role="radiogroup" aria-label="Welk onderdeel">
        ${D.onderdelen.map(o => `
          <label class="card">
            <input type="radio" name="onderdeel" value="${esc(o.id)}" ${BF.S.onderdeel === o.id ? 'checked' : ''}>${tick}
            <div class="im"><img src="${esc(o.img)}" alt=""></div>
            <div><div class="n">${esc(o.naam)}</div><div class="p">v.a. ${eur(P.toon(laagste + o.opslag))} per stuk</div></div>
          </label>`).join('')}
        <div class="card off" style="cursor:default">
          <div class="im"><img src="${esc(D.customDoos.img)}" alt=""></div>
          <div>
            <div class="n">${esc(D.customDoos.naam)}</div>
            <div class="p light">v.a. ${num(D.maxAantal)} stuks</div>
            <button type="button" class="lnk" data-go="custom" style="position:relative">Volledig custom aanvragen</button>
          </div>
        </div>
      </div>`;
  }

  function blokPersonalisatie(D) {
    const S = BF.S;
    const gekozenOnderdeel = P.onderdeel() || D.onderdelen[D.onderdelen.length - 1];
    const metThema = P.personalisatie()?.metThema;

    return `
      <div class="opts c2" role="radiogroup" aria-label="Soort personalisatie">
        ${D.personalisaties.map(o => `
          <label class="card">
            <input type="radio" name="pers" value="${esc(o.id)}" ${S.pers === o.id ? 'checked' : ''}>${tick}
            <div class="im"><img src="${esc(o.img || gekozenOnderdeel.img)}" alt=""></div>
            <div class="n">${esc(o.naam)}</div>
            <div class="d">${esc(o.beschrijving)}</div>
            <div class="p">${o.opslag ? '+ ' + eur(P.toon(o.opslag)) + ' per stuk' : 'Inbegrepen'}</div>
          </label>`).join('')}
      </div>
      ${metThema ? `
        <div class="inset">
          <h3>Kies je thema</h3>
          <div class="sw" role="radiogroup" aria-label="Thema">
            ${D.themas.map(t => `
              <label>
                <input type="radio" name="thema" value="${esc(t.id)}" ${S.thema === t.id ? 'checked' : ''}>
                <span ${t.kleur ? `style="background:${t.kleur}"` : ''}>${t.img ? `<img src="${esc(t.img)}" alt="">` : ''}</span>
                <em>${esc(t.naam)}</em>
              </label>`).join('')}
          </div>
          <label class="fld">
            <span>Jouw zin op de hoes <span class="muted light">(optioneel)</span></span>
            <input name="zin" id="zin" maxlength="${D.zinMax}" value="${esc(S.zin)}" placeholder="Bijvoorbeeld: Bedankt voor de samenwerking">
          </label>
          <p class="hint"><span data-live="zin">${S.zin.length}</span> / ${D.zinMax} tekens. Je logo upload je in de volgende stap.</p>
          <div style="text-align:right;margin-top:8px"><button type="button" class="btn pri sm" data-act="next" data-k="pers">Verder</button></div>
        </div>` : ''}`;
  }

  function blokOplage(D) {
    const S = BF.S, c = P.calc(), n = P.aantal();
    const basis = D.staffels[0].stuk + (P.onderdeel()?.opslag || 0) + (P.personalisatie()?.opslag || 0);
    const eigenFout = S.staffel === 'eigen' && S.eigenAantal
      ? (n < D.minAantal ? 'Het minimum is ' + num(D.minAantal) + ' stuks.' : n > D.maxAantal ? 'Boven ' + num(D.maxAantal) + ' stuks: vraag een volledig custom offerte aan.' : '')
      : '';

    return `
      <div class="tbar">
        <span>Minimaal ${num(D.minAantal)}</span>
        <div class="seg" role="radiogroup" aria-label="Btw">
          ${[['excl', 'Excl. btw'], ['incl', 'Incl. btw']].map(o => `<label><input type="radio" name="btw" value="${o[0]}" ${S.btw === o[0] ? 'checked' : ''}>${o[1]}</label>`).join('')}
        </div>
      </div>
      <div class="tbl" role="radiogroup" aria-label="Oplage">
        <div class="tr h"><span></span><span>Aantal</span><span class="r">Per stuk</span><span class="r tc">Totaal</span></div>
        ${D.staffels.map(s => {
          const u = P.stuk(s.vanaf), korting = Math.round((1 - u / basis) * 100);
          return `
            <label class="tr">
              <input type="radio" name="staffel" value="${s.vanaf}" ${S.staffel === s.vanaf ? 'checked' : ''}>
              <span class="rd"></span>
              <span>${num(s.vanaf)} stuks${korting > 0 ? `<span class="badge">-${korting}%</span>` : ''}</span>
              <span class="r">${eur(P.toon(u))}</span>
              <span class="r tc">${eur(P.toon(u * s.vanaf))}</span>
              <span class="tip">${num(s.vanaf)} × ${eur(P.toon(u))} = ${eur(P.toon(u * s.vanaf))}${korting > 0 ? ' · ' + korting + '% voordeliger per stuk' : ''}</span>
            </label>`;
        }).join('')}
        <label class="tr">
          <input type="radio" name="staffel" value="eigen" ${S.staffel === 'eigen' ? 'checked' : ''}>
          <span class="rd"></span>
          <span>Eigen aantal</span>
          <span class="r" data-live="ou">${S.staffel === 'eigen' && c.ok ? eur(P.toon(c.u)) : '–'}</span>
          <span class="r tc" data-live="ot">${S.staffel === 'eigen' && c.ok ? eur(P.toon(c.sub)) : '–'}</span>
        </label>
      </div>
      ${S.staffel === 'eigen' ? `
        <div class="own">
          <label class="fld"><span>Aantal stuks</span><input name="eigenAantal" id="eigenAantal" inputmode="numeric" placeholder="Bijvoorbeeld 750" value="${esc(S.eigenAantal)}"></label>
          <button type="button" class="btn pri sm" data-act="next" data-k="oplage" style="margin-bottom:4px">Toepassen</button>
        </div>
        <p class="hint ${eigenFout ? 'e' : ''}" data-live="own">${eigenFout || 'Tussen ' + num(D.minAantal) + ' en ' + num(D.maxAantal) + ' stuks. De prijs rekent direct mee.'}</p>` : ''}`;
  }

  function blokOntwerp() {
    const S = BF.S;
    return `
      <div class="rcs" role="radiogroup" aria-label="Ontwerp">
        <label class="rc">
          <input type="radio" name="ontwerp" value="zelf" ${S.ontwerp === 'zelf' ? 'checked' : ''}><span class="rd"></span>
          <span class="g"><span class="t">Ik lever zelf een ontwerp aan</span><span class="d">Upload een drukklare PDF in de volgende stap, of stuur hem later na.</span></span>
          <span class="p">Gratis</span>
        </label>
        ${S.ontwerp === 'zelf' ? `
          <label class="sub">
            <input type="checkbox" name="controle" ${S.controle ? 'checked' : ''}>
            <span>
              <span class="t">Laat mijn ontwerp controleren <span class="muted">+ ${eur(P.toon(CONFIG.drukwerkcontrole))}</span></span>
              <span class="d">Onze specialisten checken resolutie, formaat, afloop, kleurmodus en leesbaarheid, en lossen kleine dingen voor je op. <button class="lnk" data-act="specs" type="button">Bekijk de aanleverspecificaties</button></span>
            </span>
          </label>` : ''}
        <label class="rc">
          <input type="radio" name="ontwerp" value="laten" ${S.ontwerp === 'laten' ? 'checked' : ''}><span class="rd"></span>
          <span class="g"><span class="t">Blossombs maakt het ontwerp</span><span class="d">Jij levert je wensen en logo aan, wij ontwerpen. Inclusief één correctieronde en drukwerkcontrole.</span></span>
          <span class="p">+ ${eur(P.toon(CONFIG.latenOntwerpen))}</span>
        </label>
      </div>
      <p style="margin-top:12px"><button type="button" class="lnk" data-act="template" data-i="0">Download het ontwerptemplate (InDesign / PDF)</button></p>`;
  }

  function blokLevering() {
    const S = BF.S, std = BF.delivery.standaard(), sp = BF.delivery.spoed(), ck = BF.delivery.check(S.datum);
    const melding = {
      leeg: ['', 'Kies een datum. We laten direct zien of die haalbaar is.'],
      geenwerkdag: ['e', 'We leveren alleen op werkdagen (geen weekend of feestdag). Kies een andere dag.'],
      std: ['ok', 'Haalbaar met standaard levering, zonder toeslag.'],
      spoed: ['ok', 'Haalbaar met spoedlevering (+ ' + eur(P.toon(CONFIG.spoed)) + ').'],
      nee: ['e', 'Niet haalbaar. De vroegst mogelijke datum is ' + BF.delivery.lang(sp) + '.']
    }[ck.st];

    return `
      <div class="rcs" role="radiogroup" aria-label="Levering">
        <label class="rc">
          <input type="radio" name="lever" value="standaard" ${S.lever === 'standaard' ? 'checked' : ''}><span class="rd"></span>
          <span class="g"><span class="t">Standaard</span><span class="d">Uiterlijk <b>${BF.delivery.lang(std)}</b> in huis</span></span>
          <span class="p">Gratis</span>
        </label>
        <label class="rc">
          <input type="radio" name="lever" value="spoed" ${S.lever === 'spoed' ? 'checked' : ''}><span class="rd"></span>
          <span class="g"><span class="t">Spoed</span><span class="d">Uiterlijk <b>${BF.delivery.lang(sp)}</b> in huis</span></span>
          <span class="p">+ ${eur(P.toon(CONFIG.spoed))}</span>
        </label>
        <label class="rc">
          <input type="radio" name="lever" value="datum" ${S.lever === 'datum' ? 'checked' : ''}><span class="rd"></span>
          <span class="g"><span class="t">Ik heb een vaste datum</span><span class="d">Bijvoorbeeld voor een event of feestdag. We checken of het haalbaar is.</span></span>
        </label>
      </div>
      ${S.lever === 'datum' ? `
        <div class="inset">
          <label class="fld" style="max-width:240px"><span>Gewenste leverdatum</span><input type="date" name="datum" id="datum" min="${BF.delivery.iso(sp)}" value="${esc(S.datum)}"></label>
          <p class="hint ${melding[0]}" role="status">${melding[1]}</p>
          ${ck.st === 'nee' ? `<p style="margin-top:6px"><button type="button" class="lnk" data-go="custom">Toch eerder nodig? Neem contact op</button></p>` : ''}
        </div>` : ''}
      <p class="hint" style="margin-top:10px">Data zijn een indicatie en gaan uit van akkoord op offerte en ontwerp binnen ${CONFIG.levering.akkoordBinnenWerkdagen} werkdagen.</p>`;
  }

  function samenvatting(D) {
    const S = BF.S, c = P.calc(), klaar = P.allesKlaar();
    return `
      <div class="sum" id="sum">
        <h2>Jouw offerte-aanvraag</h2>
        <p class="pn">${esc(D.korteNaam)}</p>
        <dl class="rows">${P.regels().map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd><dd class="p">${r[2]}</dd>`).join('')}</dl>
        <div class="tot"><span>Totaal <span class="muted" style="font-size:14px">${S.btw === 'incl' ? 'incl.' : 'excl.'} btw</span></span><b>${c.ok ? eur(P.toon(c.excl)) : '€ –'}</b></div>
        <p class="small">${c.ok ? (S.btw === 'incl' ? eur(c.excl) + ' excl. btw' : eur(c.incl) + ' incl. btw') + ' · ' + eur(P.toon(c.excl) / c.n) + ' per stuk all-in · ' : ''}Voorbeeldprijzen.</p>
        <div class="btns">
          <button type="button" class="lnk" data-act="reset" style="margin-right:auto;align-self:center">Start opnieuw</button>
          <button type="button" class="btn sec" data-act="pdf">Offerte downloaden</button>
          <button type="button" class="btn pri ${klaar ? '' : 'dim'}" data-act="aanvragen">Offerte aanvragen</button>
        </div>
      </div>`;
  }

  /* ---------- pagina ---------- */
  function render() {
    const D = P.detail(), S = BF.S;
    if (!D) return BF.pages.binnenkort.render();

    const kop = cls => `<div class="${cls}"><h1 class="h-am ptitle">${esc(D.titel)}</h1><p class="plead">${esc(D.intro)}</p></div>`;
    const beeld = D.galerij[S.view] || D.galerij[0];

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(D.kruimelpad, 'producten')}
        ${kop('m-only')}
        <div class="cols">
          <div class="left">
            <div class="main"><img ${beeld.foto ? 'class="photo"' : ''} src="${esc(beeld.img)}" alt="${esc(D.korteNaam)}"></div>
            <div class="thumbs">${D.galerij.map((g, i) => `<button type="button" class="${S.view === i ? 'on' : ''}" data-view="${i}" aria-label="Foto ${i + 1}"><img src="${esc(g.thumb)}" alt=""></button>`).join('')}</div>
            <div class="accs d-only">${uitklapblokken(D)}</div>
          </div>
          <div class="right">
            ${kop('d-only')}
            ${sectie('onderdeel', 'Welk onderdeel', () => blokOnderdeel(D))}
            ${sectie('pers', 'Soort personalisatie', () => blokPersonalisatie(D))}
            ${sectie('oplage', 'Oplage', () => blokOplage(D))}
            ${sectie('ontwerp', 'Ontwerp', () => blokOntwerp(D))}
            ${sectie('lever', 'Wanneer wil je het in huis hebben?', () => blokLevering())}
            ${samenvatting(D)}
            <div class="accs m-only">${uitklapblokken(D)}</div>
          </div>
        </div>
      </div>` + BF.layout.footer();
  }

  function balk() {
    const D = P.detail(), c = P.calc(), keuzes = P.STAPPEN.map(k => P.label[k]()).filter(Boolean);
    return `
      <div class="in">
        <div class="l"><b>${esc(D.balkNaam)}</b><div class="chips">${keuzes.length ? esc(keuzes.join('  ·  ')) : 'Maak je keuzes om de prijs te zien'}</div></div>
        <span class="amt">${c.ok ? eur(P.toon(c.excl)) + (BF.S.btw === 'incl' ? ' incl. btw' : ' excl. btw') : '€ – excl. btw'}</span>
        <button type="button" class="btn pri ${P.allesKlaar() ? '' : 'dim'}" data-act="aanvragen">Offerte aanvragen</button>
      </div>`;
  }

  /* ---------- gedrag ---------- */

  // Klapt het huidige blok dicht en het eerstvolgende open blok open
  function verder(k, openHouden) {
    const S = BF.S;
    if (!openHouden) S.open[k] = false;
    const volgende = P.STAPPEN.slice(P.STAPPEN.indexOf(k) + 1).find(x => !P.klaar(x)) || P.STAPPEN.find(x => !P.klaar(x));
    if (volgende) S.open[volgende] = true;
    BF.render();
    const el = document.getElementById(volgende ? 'sec-' + volgende : 'sum');
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 70 || r.top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + r.top - 90, behavior: 'smooth' });
    }
  }

  function onChange(t) {
    const S = BF.S, n = t.name;

    if (n === 'staffel') {
      if (t.value === 'eigen') {
        S.staffel = 'eigen';
        return BF.render('eigenAantal');
      }
      S.staffel = parseInt(t.value, 10);
      return verder('oplage');
    }

    if (n === 'datum') {
      S.datum = t.value;
      return BF.render();
    }

    if (n === 'controle') {
      S.controle = t.checked;
      return BF.render();
    }

    if (t.type !== 'radio') return;
    S[n] = t.value;

    if (n === 'onderdeel') return verder('onderdeel');
    if (n === 'pers') return P.personalisatie()?.metThema ? BF.render() : verder('pers');
    if (n === 'ontwerp') return verder('ontwerp', t.value === 'zelf');
    if (n === 'lever') return t.value === 'datum' ? BF.render('datum') : verder('lever');
    BF.render();
  }

  function onInput(t) {
    const S = BF.S;

    if (t.name === 'eigenAantal') {
      t.value = t.value.replace(/\D/g, '').slice(0, 6);
      S.eigenAantal = t.value;
      const c = P.calc(), D = P.detail(), n = P.aantal();
      const zet = (k, v) => document.querySelectorAll(`[data-live="${k}"]`).forEach(x => { x.textContent = v; });
      zet('ou', c.ok ? eur(P.toon(c.u)) : '–');
      zet('ot', c.ok ? eur(P.toon(c.sub)) : '–');
      const fout = n && n < D.minAantal ? 'Het minimum is ' + num(D.minAantal) + ' stuks.' : n > D.maxAantal ? 'Boven ' + num(D.maxAantal) + ' stuks: vraag een volledig custom offerte aan.' : '';
      document.querySelectorAll('[data-live="own"]').forEach(x => {
        x.textContent = fout || 'Tussen ' + num(D.minAantal) + ' en ' + num(D.maxAantal) + ' stuks. De prijs rekent direct mee.';
        x.classList.toggle('e', Boolean(fout));
      });
      document.getElementById('bar').innerHTML = balk();
      BF.save();
      return;
    }

    if (t.name === 'zin') {
      S.zin = t.value;
      document.querySelectorAll('[data-live="zin"]').forEach(x => { x.textContent = S.zin.length; });
      BF.save();
    }
  }

  function onKeydown(e) {
    if (e.key === 'Enter' && e.target.name === 'eigenAantal') {
      e.preventDefault();
      if (P.aantalOk()) verder('oplage');
      else BF.render('eigenAantal');
    }
  }

  function downloadTemplate(index) {
    const t = P.detail()?.templates?.[index];
    if (!t || !t.url) {
      BF.toast('Dit template is nog niet beschikbaar. Neem contact op, dan sturen we het je toe.');
      return;
    }
    const a = document.createElement('a');
    a.href = t.url;
    a.download = '';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const MODALS = {
    specs: () => `
      <h2>Specificaties en templates</h2>${specsLijst()}
      <div class="acts">
        <button type="button" class="btn sec" data-close data-act-after="template">Download template</button>
        <button type="button" class="btn pri" data-close>Sluiten</button>
      </div>`,
    reset: () => `
      <h2>Start opnieuw?</h2><p>Al je keuzes worden teruggezet.</p>
      <div class="acts">
        <button type="button" class="btn sec" data-close>Annuleren</button>
        <button type="button" class="btn pri" data-close data-act-after="reset">Ja, start opnieuw</button>
      </div>`
  };

  function onAction(act, el) {
    const S = BF.S;

    if (MODALS[act]) return BF.openModal(MODALS[act]());

    if (act === 'next') {
      const k = el.dataset.k;
      if (k === 'oplage' && !P.aantalOk()) return BF.render('eigenAantal');
      return verder(k);
    }

    if (act === 'template') return downloadTemplate(Number(el.dataset.i || 0));

    if (act === 'pdf') {
      if (!P.calc().ok) {
        BF.toast('Kies eerst een oplage, dan kunnen we je offerte maken.');
        S.open.oplage = true;
        return BF.render();
      }
      return BF.offertePdf();
    }

    if (act === 'aanvragen') {
      if (!P.allesKlaar()) {
        const k = P.STAPPEN.find(x => !P.klaar(x));
        S.open[k] = true;
        BF.render();
        const sec = document.getElementById('sec-' + k);
        window.scrollTo({ top: window.scrollY + sec.getBoundingClientRect().top - 90, behavior: 'smooth' });
        return BF.toast('Maak eerst je keuze bij “' + sec.querySelector('b').textContent + '”.');
      }
      return BF.go('gegevens');
    }
  }

  // Acties die pas ná het sluiten van de pop-up worden uitgevoerd
  function afterModal(act) {
    if (act === 'template') return downloadTemplate(0);
    if (act === 'reset') {
      BF.resetState();
      BF.render();
      window.scrollTo(0, 0);
      BF.toast('Je keuzes zijn teruggezet.');
    }
  }

  function onClick(e) {
    const S = BF.S;
    const v = e.target.closest('[data-view]');
    if (v) {
      S.view = Number(v.dataset.view);
      BF.render();
      return true;
    }
    const s = e.target.closest('[data-sec]');
    if (s) {
      S.open[s.dataset.sec] = !S.open[s.dataset.sec];
      BF.render();
      return true;
    }
    const a = e.target.closest('[data-acc]');
    if (a) {
      S.acc[a.dataset.acc] = !S.acc[a.dataset.acc];
      BF.render();
      return true;
    }
    return false;
  }

  // Vaste balk onderin: zichtbaar zodra de offerte uit beeld is
  let observer = null;
  function afterRender() {
    const bar = document.getElementById('bar');
    if (observer) observer.disconnect();
    if (!P.detail()) {
      // Product zonder productpagina: geen balk
      bar.classList.remove('show');
      bar.innerHTML = '';
      return;
    }
    bar.innerHTML = balk();
    const sum = document.getElementById('sum');
    if (!sum) return;
    observer = new IntersectionObserver(entries => {
      bar.classList.toggle('show', !entries[0].isIntersecting);
    }, { threshold: 0.15 });
    observer.observe(sum);
  }

  function leave() {
    if (observer) observer.disconnect();
    observer = null;
  }

  BF.pages = BF.pages || {};
  BF.pages.product = { render, onChange, onInput, onKeydown, onAction, afterModal, onClick, afterRender, leave };
})(window.BF);