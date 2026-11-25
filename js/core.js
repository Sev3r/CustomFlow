/* =====================================================================
   core.js · Gedeelde basis: hulpfuncties, iconen, toestand, melding, pop-up
   Alles hangt onder window.BF (Blossombs Flow).
   ===================================================================== */
window.BF = window.BF || {};

(function (BF) {
  /* ---------- tekst en getallen ---------- */
  BF.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  BF.eur = n => '€ ' + Number(n || 0).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  BF.num = n => Number(n || 0).toLocaleString('nl-NL');

  /* ---------- iconen ---------- */
  BF.icon = {
    chev: '<svg class="chev" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1.5 4.5 7 10l5.5-5.5" stroke="#32312F" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tick: s => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.4 6.6 11.5 12.5 5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    back: '<svg width="6" height="10" viewBox="0 0 6 10" fill="none" aria-hidden="true"><path d="M5 1 1 5l4 4" stroke="#32312F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg class="home" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 7.2 8 2l6 5.2V14H2V7.2Z" stroke="#32312F" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.3 14v-4h3.4v4" stroke="#32312F" stroke-width="1.2"/></svg>',
    download: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3v8M5 8l3 3 3-3M3 13h10" stroke="#32312F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- toestand ----------
     De keuzes van de klant staan in BF.S. Ze worden tijdelijk bewaard in
     sessionStorage (alleen dit tabblad, weg na sluiten), zodat een
     herlaadactie de keuzes niet wist. Er wordt niets centraal opgeslagen. */
  const STORAGE_KEY = 'blossombs-offerte-v1';

  BF.initState = () => ({
    productId: 'medium',

    // productoverzicht: budgetrekentool
    bud: { open: false, on: false, budget: '', aantal: '', ontwerp: 'zelf', verz: 'standaard' },

    // productpagina
    onderdeel: null,
    pers: null,
    thema: 'bloemenweide',
    zin: '',
    staffel: null,
    eigenAantal: '',
    btw: 'excl',
    ontwerp: null,
    controle: true,
    lever: null,
    datum: '',
    view: 0,
    open: { onderdeel: true },
    acc: { hoe: false, specs: false, tpl: true },

    // gegevenspagina
    klant: 'bedrijf',
    bedrijfsnaam: '',
    kvk: '',
    voornaam: '',
    achternaam: '',
    email: '',
    telefoon: '',
    postcode: '',
    huisnummer: '',
    toevoeging: '',
    straat: '',
    plaats: '',
    adresStatus: '',      // '' | 'zoeken' | 'gevonden' | 'niet-gevonden'
    handmatig: false,
    buitenNL: false,
    land: '',
    adresBuitenland: '',
    later: false,
    opm: '',
    bestandNaam: '',

    // volledig custom aanvragen
    wens: '',
    customBestandNaam: '',

    errors: {},
    showErr: false,
    sending: false,
    verzendFout: '',
    nummer: '',           // aanvraagnummer, blijft gelijk bij een nieuwe poging
    verzonden: null       // { soort, nummer, datum, bevestiging } na versturen
  });

  /* Bestanden kunnen niet in sessionStorage. Ze staan alleen in het geheugen
     van de pagina; na herladen moet de klant opnieuw uploaden. */
  BF.files = { ontwerp: null, custom: null };

  function load() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const S = raw ? Object.assign(BF.initState(), JSON.parse(raw)) : BF.initState();
      // Na herladen is een eerder gekozen bestand niet meer beschikbaar
      S.bestandNaam = '';
      S.customBestandNaam = '';
      S.sending = false;
      S.bud = Object.assign(BF.initState().bud, S.bud, { open: false });
      return S;
    } catch (e) {
      return BF.initState();
    }
  }

  BF.S = load();

  BF.save = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(BF.S));
    } catch (e) {
      // Bewaren is een gemak, geen vereiste.
    }
  };

  BF.resetState = () => {
    const productId = BF.S.productId;
    BF.S = BF.initState();
    BF.S.productId = productId;
    BF.files.ontwerp = null;
    BF.files.custom = null;
    BF.save();
  };

  /* ---------- meldingen ---------- */
  BF.toast = text => {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  };

  /* ---------- pop-up ---------- */
  let lastFocus = null;

  BF.openModal = html => {
    const modal = document.getElementById('modal');
    lastFocus = document.activeElement;
    modal.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
    modal.hidden = false;
    const first = modal.querySelector('button, input, a');
    if (first) first.focus();
  };

  BF.closeModal = () => {
    const modal = document.getElementById('modal');
    modal.hidden = true;
    modal.innerHTML = '';
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
  };

  BF.isModalOpen = () => !document.getElementById('modal').hidden;
})(window.BF);