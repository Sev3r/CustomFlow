/* =====================================================================
   velden.js · Gedeelde formulieronderdelen
   Gebruikt door de gegevenspagina (offerte) en volledig custom aanvragen.
   De ingevulde persoonsgegevens worden gedeeld: wie de ene vult, heeft
   ze in de andere al staan.
   ===================================================================== */
(function (BF) {
  const { esc } = BF;

  const KVK = /^\d{8}$/;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- validatie van de persoonsgegevens ---------- */
  const persoonRegels = {
    bedrijfsnaam: S => S.klant === 'bedrijf' && !S.bedrijfsnaam.trim() ? 'Vul je bedrijfsnaam in' : '',
    kvk: S => S.klant === 'bedrijf' && S.kvk.trim() && !KVK.test(S.kvk.trim()) ? 'KVK nummer heeft 8 cijfers' : '',
    voornaam: S => !S.voornaam.trim() ? 'Vul je voornaam in' : '',
    email: S => !S.email.trim() ? 'Vul je e-mailadres in' : !EMAIL.test(S.email.trim()) ? 'Controleer je e-mailadres' : ''
  };

  /** Controleert alle regels en zet de foutmeldingen in BF.S.errors. */
  function valideer(regels) {
    const fouten = {};
    Object.keys(regels).forEach(k => {
      const m = regels[k](BF.S);
      if (m) fouten[k] = m;
    });
    BF.S.errors = fouten;
    return !Object.keys(fouten).length;
  }

  const geldig = regels => Object.keys(regels).every(k => !regels[k](BF.S));

  /* ---------- invoerveld ---------- */
  function veld(name, label, o = {}) {
    const S = BF.S, fout = S.showErr && S.errors[name];
    const attrs = `name="${name}" id="f-${name}" placeholder="${esc(o.ph || '')}" ${o.type ? `type="${o.type}"` : ''} ${o.im ? `inputmode="${o.im}"` : ''} ${o.ac ? `autocomplete="${o.ac}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${fout ? `aria-invalid="true" aria-describedby="m-${name}"` : ''}`;
    return `
      <label class="fl ${fout ? 'err' : ''}">
        <span>${label}${o.req ? ' <i>*</i>' : ''}</span>
        ${o.area
          ? `<textarea ${attrs} ${o.h ? `style="height:${o.h}px"` : ''}>${esc(S[name])}</textarea>`
          : `<input ${attrs} value="${esc(S[name])}">`}
        ${fout ? `<span class="msg" id="m-${name}">${esc(fout)}</span>` : ''}
      </label>`;
  }

  /* ---------- blok "Gegevens" ---------- */
  function persoon() {
    const S = BF.S;
    return `
      <h2>Gegevens</h2>
      <h3 id="ikben">Ik ben</h3>
      <div class="pills" role="radiogroup" aria-labelledby="ikben">
        ${[['particulier', 'Particulier'], ['bedrijf', 'Bedrijf']].map(o => `
          <label class="pill"><input type="radio" name="klant" value="${o[0]}" ${S.klant === o[0] ? 'checked' : ''}><span class="rd"></span>${o[1]}</label>`).join('')}
      </div>
      ${S.klant === 'bedrijf' ? `
        <h3>Bedrijfsgegevens</h3>
        <div class="frow">
          ${veld('bedrijfsnaam', 'Bedrijfsnaam', { req: true, ph: 'Bedrijfsnaam B.V.', ac: 'organization' })}
          ${veld('kvk', 'KVK nummer', { ph: '12345678', im: 'numeric', max: 8 })}
        </div>` : ''}
      <h3>Naamgegevens</h3>
      <div class="frow">
        ${veld('voornaam', 'Voornaam', { req: true, ph: 'Emma', ac: 'given-name' })}
        ${veld('achternaam', 'Achternaam', { ph: 'de Vries', ac: 'family-name' })}
        ${veld('email', 'E-mailadres', { req: true, ph: 'emma@bedrijf.nl', type: 'email', ac: 'email' })}
        ${veld('telefoon', 'Telefoonnummer', { ph: '+31 6 12345678', type: 'tel', ac: 'tel' })}
      </div>`;
  }

  /* ---------- foutoverzicht bovenaan het formulier ---------- */
  function foutoverzicht() {
    const S = BF.S, fouten = Object.values(S.errors).filter(Boolean);
    return (S.showErr && fouten.length
      ? `<div class="errsum" role="alert" id="errsum" tabindex="-1">Nog ${fouten.length === 1 ? '1 veld' : fouten.length + ' velden'} om na te kijken: ${fouten.map(esc).join(' · ')}</div>`
      : '') +
      (S.verzendFout ? `<div class="errsum" role="alert" id="verzendfout" tabindex="-1">${esc(S.verzendFout)}</div>` : '');
  }

  /* ---------- bestanden ---------- */
  const maxMB = () => String(CONFIG.mail.maxBestandMB).replace('.', ',');

  /** true als het bestand mee kan; anders een melding en false */
  function bestandOk(file) {
    if (!file) return false;
    if (file.size > CONFIG.mail.maxBestandMB * 1024 * 1024) {
      BF.toast(`Dit bestand is groter dan ${maxMB()} MB. Stuur het later per mail, dan vragen we het bij je op.`);
      return false;
    }
    return true;
  }

  const clip = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="m21.5 11.9-8.6 8.6a5.4 5.4 0 0 1-7.7-7.7l8.6-8.6a3.6 3.6 0 0 1 5.1 5.1l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l8-7.9" stroke="#32312F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const prullenbak = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 4h9M5.5 4V2.5h3V4M3.5 4l.6 7.5h5.8L10.5 4" stroke="#697B56" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /** Gekozen bestand met verwijderknop */
  const bestandChip = (naam, act) => `
    <div class="file">
      <img src="img/pdf.png.png" alt="">
      <span class="nm">${esc(naam)}</span>
      <button type="button" data-act="${act}" aria-label="Verwijder bestand">${prullenbak}</button>
    </div>`;

  /** Uploadvlak (klikken of slepen) */
  const uploadVlak = (name, drop, accept, tekst, fout, extra = '') => `
    <label class="drop ${fout ? 'err' : ''}" data-drop="${drop}">
      <input type="file" name="${name}" accept="${esc(accept)}">
      ${clip}${esc(tekst)}
    </label>
    <p class="hint">Maximaal ${maxMB()} MB.${extra ? ' ' + esc(extra) : ''}</p>`;

  /** Slepen en neerzetten; roept zet(file) aan bij loslaten */
  function sleep(e, zet) {
    const zone = e.target.closest('[data-drop]');
    if (!zone) return;
    if (e.type === 'dragover') {
      e.preventDefault();
      zone.classList.add('over');
    } else if (e.type === 'dragleave') {
      zone.classList.remove('over');
    } else if (e.type === 'drop') {
      e.preventDefault();
      zone.classList.remove('over');
      zet(e.dataTransfer.files[0]);
    }
  }

  /** Invoer opschonen: alleen cijfers waar dat hoort */
  function schoon(t) {
    if (t.name === 'kvk' || t.name === 'huisnummer') t.value = t.value.replace(/\D/g, '');
  }

  BF.velden = {
    EMAIL, persoonRegels, valideer, geldig, veld, persoon, foutoverzicht,
    bestandOk, bestandChip, uploadVlak, sleep, schoon
  };
})(window.BF);