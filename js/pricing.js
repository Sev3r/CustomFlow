/* =====================================================================
   pricing.js · Berekeningen en teksten voor de offerte
   Werkt op de huidige keuzes in BF.S en de productinstellingen in CONFIG.
   ===================================================================== */
(function (BF) {
  const STAPPEN = ['onderdeel', 'pers', 'oplage', 'ontwerp', 'lever'];

  const product = () => CONFIG.producten.find(p => p.id === BF.S.productId) || null;
  const detail = () => {
    const p = product();
    return p && p.detail ? CONFIG.details[p.detail] : null;
  };

  const onderdeel = () => (detail()?.onderdelen || []).find(o => o.id === BF.S.onderdeel) || null;
  const personalisatie = () => (detail()?.personalisaties || []).find(o => o.id === BF.S.pers) || null;
  const thema = () => (detail()?.themas || []).find(t => t.id === BF.S.thema) || null;

  const aantal = () => BF.S.staffel === 'eigen' ? (parseInt(BF.S.eigenAantal, 10) || 0) : (BF.S.staffel || 0);

  const aantalOk = () => {
    const D = detail(), n = aantal();
    return Boolean(D) && n >= D.minAantal && n <= D.maxAantal;
  };

  // Staffel die bij een aantal hoort (onder de eerste staffel geldt de eerste prijs)
  const tier = n => {
    const list = detail()?.staffels || [];
    let t = list[0] || { stuk: 0 };
    list.forEach(s => { if (n >= s.vanaf) t = s; });
    return t;
  };

  const opslagen = () => (onderdeel()?.opslag || 0) + (personalisatie()?.opslag || 0);
  const stuk = n => tier(n).stuk + opslagen();

  // Toont een bedrag excl. of incl. btw, afhankelijk van de schakelaar
  const toon = v => BF.S.btw === 'incl' ? v * (1 + CONFIG.btw) : v;

  /* ---------- levering ---------- */
  const isSpoed = () => BF.S.lever === 'spoed' || (BF.S.lever === 'datum' && BF.delivery.check(BF.S.datum).st === 'spoed');

  const leverDatum = () => {
    if (BF.S.lever === 'standaard') return BF.delivery.standaard();
    if (BF.S.lever === 'spoed') return BF.delivery.spoed();
    if (BF.S.lever === 'datum') {
      const c = BF.delivery.check(BF.S.datum);
      return ['std', 'spoed'].includes(c.st) ? c.d : null;
    }
    return null;
  };

  /* ---------- voortgang ---------- */
  const klaar = k => ({
    onderdeel: Boolean(onderdeel()),
    pers: Boolean(personalisatie()),
    oplage: aantalOk(),
    ontwerp: Boolean(BF.S.ontwerp),
    lever: Boolean(leverDatum())
  }[k]);

  const allesKlaar = () => STAPPEN.every(klaar);

  /* ---------- totaal ---------- */
  function calc() {
    const n = aantal(), ok = aantalOk(), u = ok ? stuk(n) : 0, sub = u * n;
    const ctrl = BF.S.ontwerp === 'zelf' && BF.S.controle ? CONFIG.drukwerkcontrole : 0;
    const ontw = BF.S.ontwerp === 'laten' ? CONFIG.latenOntwerpen : 0;
    const sp = isSpoed() ? CONFIG.spoed : 0;
    const verz = CONFIG.verzending;
    const excl = ok ? sub + ctrl + ontw + sp + verz : 0;
    return { n, ok, u, sub, ctrl, ontw, sp, verz, excl, incl: excl * (1 + CONFIG.btw) };
  }

  /* ---------- teksten per stap (kop van het uitklapblok + overzicht) ---------- */
  const label = {
    onderdeel: () => onderdeel()?.naam || '',
    pers: () => {
      const p = personalisatie();
      if (!p) return '';
      return p.metThema ? p.naam + ' · ' + (thema()?.naam || '') : p.naam;
    },
    oplage: () => aantalOk() ? BF.num(aantal()) + ' stuks' : '',
    ontwerp: () => {
      if (!BF.S.ontwerp) return '';
      if (BF.S.ontwerp === 'laten') return 'Blossombs maakt het ontwerp';
      return 'Zelf aanleveren' + (BF.S.controle ? ' + controle' : '');
    },
    lever: () => {
      const d = leverDatum();
      return d ? (isSpoed() ? 'Spoed: ' : 'Standaard: ') + BF.delivery.lang(d) : '';
    }
  };

  const prijsLabel = {
    onderdeel: () => {
      const o = onderdeel();
      if (!o) return '';
      return o.opslag ? '+ ' + BF.eur(toon(o.opslag)) + ' p.st.' : 'Inbegrepen';
    },
    pers: () => {
      const p = personalisatie();
      if (!p) return '';
      return p.opslag ? '+ ' + BF.eur(toon(p.opslag)) + ' p.st.' : 'Inbegrepen';
    },
    oplage: () => aantalOk() ? BF.eur(toon(calc().sub)) : '',
    ontwerp: () => {
      const c = calc();
      if (!BF.S.ontwerp) return '';
      if (c.ontw) return '+ ' + BF.eur(toon(c.ontw));
      if (c.ctrl) return '+ ' + BF.eur(toon(c.ctrl));
      return 'Gratis';
    },
    lever: () => leverDatum() ? (isSpoed() ? '+ ' + BF.eur(toon(CONFIG.spoed)) : 'Gratis') : ''
  };

  /** Regels voor het offerte-overzicht: [omschrijving, keuze, bedrag] */
  function regels() {
    const c = calc(), nk = '<span class="muted">Nog kiezen</span>';
    const r = [
      ['Onderdeel', BF.esc(label.onderdeel()) || nk, ''],
      ['Personalisatie', BF.esc(label.pers()) || nk, ''],
      ['Oplage', c.ok ? BF.num(c.n) + ' stuks × ' + BF.eur(toon(c.u)) : nk, c.ok ? BF.eur(toon(c.sub)) : ''],
      ['Ontwerp', BF.esc(label.ontwerp()) || nk, BF.S.ontwerp ? (c.ontw ? BF.eur(toon(c.ontw)) : 'Gratis') : '']
    ];
    if (c.ctrl) r.push(['Drukwerkcontrole', '', BF.eur(toon(c.ctrl))]);
    r.push(['Levering', BF.esc(label.lever()) || nk, leverDatum() ? (c.sp ? BF.eur(toon(c.sp)) : 'Gratis') : '']);
    r.push(['Verzending', 'Standaard, Nederland', BF.eur(toon(c.verz))]);
    return r;
  }

  BF.price = {
    STAPPEN,
    product,
    detail,
    onderdeel,
    personalisatie,
    thema,
    aantal,
    aantalOk,
    tier,
    stuk,
    toon,
    isSpoed,
    leverDatum,
    klaar,
    allesKlaar,
    calc,
    label,
    prijsLabel,
    regels
  };
})(window.BF);