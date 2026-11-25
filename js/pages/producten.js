/* =====================================================================
   pages/producten.js · Productoverzicht met budgetrekentool (startpagina)
   ---------------------------------------------------------------------
   De rekentool rekent per product:
     stukprijs = staffelprijs van het basisproduct × factor van het product
     totaal    = stukprijs × aantal + ontwerpkosten + verzending (+ spoed)
   Een product "past" als het totaal binnen het budget valt.
   Alle bedragen zijn excl. btw (voorbeeldprijzen uit config.js).
   ===================================================================== */
(function (BF) {
  const { esc, eur, num } = BF;

  const basis = () => CONFIG.details[CONFIG.overzicht.prijsBasis];
  const min = () => basis().minAantal;
  const max = () => basis().maxAantal;

  // Staffel bij een aantal (onder de eerste staffel geldt de eerste prijs)
  function staffelPrijs(n) {
    const list = basis().staffels;
    let t = list[0];
    list.forEach(s => { if (n >= s.vanaf) t = s; });
    return t.stuk;
  }

  const ONTWERP = () => [
    ['zelf', 'Zelf aanleveren', 0],
    ['check', 'Zelf aanleveren + drukwerkcontrole', CONFIG.drukwerkcontrole],
    ['blossombs', 'Blossombs ontwerpt', CONFIG.latenOntwerpen]
  ];
  const VERZENDING = () => [
    ['standaard', 'Standaard', CONFIG.verzending],
    ['spoed', 'Spoed', CONFIG.verzending + CONFIG.spoed]
  ];

  const getal = v => parseInt(String(v || '').replace(/\D/g, ''), 10) || 0;

  /** Berekening voor één product met de huidige rekentool-invoer */
  function reken(p) {
    const B = BF.S.bud, n = getal(B.aantal), budget = getal(B.budget);
    const ontwerp = (ONTWERP().find(o => o[0] === B.ontwerp) || ONTWERP()[0])[2];
    const verz = (VERZENDING().find(o => o[0] === B.verz) || VERZENDING()[0])[2];
    const stuk = staffelPrijs(n) * p.factor;
    const totaal = stuk * n + ontwerp + verz;
    return { n, stuk, totaal, past: n >= min() && n <= max() && totaal <= budget };
  }

  const passend = () => CONFIG.producten.filter(p => reken(p).past);

  function aantalTekst() {
    const B = BF.S.bud, n = getal(B.aantal);
    if (!getal(B.budget) || !n) return '';
    if (n < min()) return `Minimaal ${num(min())} stuks`;
    if (n > max()) return `Meer dan ${num(max())} stuks: vraag custom aan`;
    const k = passend().length;
    return k === 1 ? '1 product past' : `${k} producten passen`;
  }

  /* ---------- weergave ---------- */
  function keuzelijst(name, opties) {
    const B = BF.S.bud;
    return `<select name="bud-${name}" id="bud-${name}">${opties.map(o =>
      `<option value="${o[0]}" ${B[name] === o[0] ? 'selected' : ''}>${esc(o[1])} (${o[2] ? eur(o[2]) : 'gratis'})</option>`).join('')}</select>`;
  }

  function popup() {
    const B = BF.S.bud;
    return `
      <div class="bpop" role="dialog" aria-label="Bereken wat kan met jouw budget">
        <button type="button" class="hd" data-act="bud-toggle">Bereken wat kan met jouw budget</button>
        <div class="two">
          <label class="fld"><span>Je budget</span><input name="bud-budget" id="bud-budget" inputmode="numeric" placeholder="€ 1000" value="${esc(B.budget)}"></label>
          <label class="fld"><span>Aantal</span><input name="bud-aantal" id="bud-aantal" inputmode="numeric" placeholder="1000" value="${esc(B.aantal)}"></label>
        </div>
        <label class="fld"><span>Ontwerp</span>${keuzelijst('ontwerp', ONTWERP())}</label>
        <label class="fld"><span>Verzending</span>${keuzelijst('verz', VERZENDING())}</label>
        <p class="hint">Bedragen excl. btw. Minimaal ${num(min())} stuks.</p>
        <div class="acts">
          <span class="hint" id="bud-live" aria-live="polite">${esc(aantalTekst())}</span>
          <button type="button" class="btn pri sm" data-act="bud-toon">Toon producten</button>
        </div>
      </div>`;
  }

  function kaart(p) {
    const r = BF.S.bud.on ? reken(p) : null;
    const vanaf = basis().staffels[basis().staffels.length - 1].stuk * p.factor;
    const prijs = r
      ? `${eur(r.stuk)} per stuk<small>totaal ${eur(r.totaal)} excl. btw</small>`
      : `v.a. ${eur(vanaf)}`;
    return `
      <article class="pc">
        <div class="pi"><img src="${esc(p.img)}" alt="${esc(p.naam + ' ' + p.sub)}"></div>
        <div class="pb">
          <div class="n">${esc(p.naam)}<br>${esc(p.sub)}</div>
          <div class="i">${esc(p.info)}</div>
          <div class="f"><span class="v">${prijs}</span><button type="button" class="btn pri sm" data-act="kies" data-id="${esc(p.id)}">Kies</button></div>
        </div>
      </article>`;
  }

  function leeg() {
    const B = BF.S.bud, n = getal(B.aantal);
    const goedkoopst = Math.min(...CONFIG.producten.map(p => reken(p).totaal));
    return `
      <div class="empty">
        <b>Met dit budget past er nog geen product.</b><br>
        <span class="light">Verhoog je budget of verlaag het aantal. Voor ${num(n)} stuks is het goedkoopste product ${eur(goedkoopst)} excl. btw.</span>
      </div>`;
  }

  function render() {
    const S = BF.S, B = S.bud, O = CONFIG.overzicht;
    const lijst = B.on ? passend() : CONFIG.producten;

    const pil = B.on
      ? `<button type="button" class="fpill on" data-act="bud-toggle" aria-expanded="${B.open}">Budget: € ${esc(num(getal(B.budget)))} · ${esc(num(getal(B.aantal)))} stuks</button>`
      : `<button type="button" class="fpill" data-act="bud-toggle" aria-expanded="${B.open}">Bereken wat kan met jouw budget</button>`;

    return BF.layout.header() + `
      <div class="wrap">
        ${BF.layout.crumbs(O.kruimelpad, O.terugUrl)}
        <h1 class="h-am ah1" id="producten-h" tabindex="-1">${esc(O.titel)}</h1>
        <div class="filters">
          <div class="budget">${pil}${B.open ? popup() : ''}</div>
          ${B.on ? '<button type="button" class="lnk" data-act="bud-wis">Wissen</button>' : ''}
        </div>
        <div class="grid">
          ${lijst.map(kaart).join('')}
          ${B.on && !lijst.length ? leeg() : ''}
          <article class="pc custom">
            <div class="pi">Een ander formaat, een volledig bedrukte doos of meer dan ${num(max())} stuks?</div>
            <div class="pb">
              <div class="n">Mijn optie staat er niet tussen</div>
              <div class="i">Vraag een volledig custom verpakking aan.</div>
              <div class="f"><span class="v">Op aanvraag</span><button type="button" class="btn pri sm" data-go="custom">Kies</button></div>
            </div>
          </article>
        </div>
      </div>` + BF.layout.footer();
  }

  /* ---------- gedrag ---------- */

  /** Neemt de rekentool-invoer over op de productpagina, zodat de klant niet dubbel hoeft te kiezen */
  function neemOver(D) {
    const S = BF.S, B = S.bud, n = getal(B.aantal);
    if (!B.on || n < D.minAantal || n > D.maxAantal) return false;

    const staffel = D.staffels.find(s => s.vanaf === n);
    S.staffel = staffel ? staffel.vanaf : 'eigen';
    S.eigenAantal = staffel ? '' : String(n);
    S.ontwerp = B.ontwerp === 'blossombs' ? 'laten' : 'zelf';
    S.controle = B.ontwerp === 'check';
    S.lever = B.verz === 'spoed' ? 'spoed' : 'standaard';
    S.datum = '';
    return true;
  }

  function kies(id) {
    const p = CONFIG.producten.find(x => x.id === id);
    if (!p) return;
    if (!p.detail) {
      BF.toast('Dit product kun je binnenkort online samenstellen. Nu al nodig? Kies "Mijn optie staat er niet tussen".');
      return;
    }
    if (BF.S.productId !== p.id) {
      // Ander product: oude keuzes horen daar niet bij (de rekentool blijft staan)
      const bud = BF.S.bud;
      BF.resetState();
      BF.S.bud = bud;
    }
    const S = BF.S;
    S.productId = p.id;
    S.bud.open = false;
    if (neemOver(CONFIG.details[p.detail])) {
      BF.toast('Je aantal, ontwerp en verzending uit de rekentool staan al ingevuld.');
    }
    BF.go('product');
  }

  function toon() {
    const B = BF.S.bud, n = getal(B.aantal);
    if (!getal(B.budget) || !n) return BF.toast('Vul je budget en het aantal in.');
    if (n < min()) return BF.toast(`Het minimum is ${num(min())} stuks.`);
    if (n > max()) return BF.toast(`Meer dan ${num(max())} stuks? Vraag een volledig custom offerte aan.`);
    B.on = true;
    B.open = false;
    BF.render();
  }

  function onAction(act, el) {
    const B = BF.S.bud;
    if (act === 'bud-toggle') {
      B.open = !B.open;
      return BF.render(B.open ? 'bud-budget' : null);
    }
    if (act === 'bud-toon') return toon();
    if (act === 'bud-wis') {
      Object.assign(B, BF.initState().bud);
      return BF.render();
    }
    if (act === 'kies') return kies(el.dataset.id);
  }

  function werkLiveBij() {
    const el = document.getElementById('bud-live');
    if (el) el.textContent = aantalTekst();
    BF.save();
  }

  function onInput(t) {
    if (!t.name.startsWith('bud-')) return;
    if (t.name === 'bud-budget' || t.name === 'bud-aantal') t.value = t.value.replace(/\D/g, '');
    BF.S.bud[t.name.slice(4)] = t.value;
    werkLiveBij();
  }

  function onChange(t) {
    if (t.tagName === 'SELECT') onInput(t);
  }

  function onKeydown(e) {
    const B = BF.S.bud;
    if (!B.open) return;
    if (e.key === 'Enter' && e.target.name && e.target.name.startsWith('bud-')) {
      e.preventDefault();
      toon();
    }
    if (e.key === 'Escape') {
      B.open = false;
      BF.render();
      const pil = document.querySelector('.budget .fpill');
      if (pil) pil.focus();
    }
  }

  /** Klik buiten de rekentool sluit hem */
  function onClick(e) {
    const B = BF.S.bud;
    if (B.open && !e.target.closest('.budget')) {
      B.open = false;
      BF.render();
    }
    return false;
  }

  BF.pages = BF.pages || {};
  BF.pages.producten = { render, onAction, onInput, onChange, onKeydown, onClick, focus: 'producten-h' };
})(window.BF);