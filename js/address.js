/* =====================================================================
   address.js · Straat en plaats opzoeken op postcode + huisnummer
   Gebruikt de gratis Locatieserver van PDOK (overheid, geen account nodig).
   Lukt het niet, dan vult de klant straat en plaats zelf in.
   ===================================================================== */
(function (BF) {
  const URL_PDOK = 'https://api.pdok.nl/bzk/locatieserver/search/v3_1/free';
  const POSTCODE = /^\d{4}\s?[A-Za-z]{2}$/;

  let timer = null;
  let laatsteZoekvraag = '';

  BF.address = {
    POSTCODE,

    postcodeGeldig: v => POSTCODE.test(String(v || '').trim()),

    normaliseerPostcode: v => String(v || '').replace(/\s+/g, '').toUpperCase(),

    /** Plant een zoekactie (na 400 ms rust). Roept daarna BF.render() aan. */
    plan() {
      clearTimeout(timer);
      timer = setTimeout(() => BF.address.zoek(), 400);
    },

    async zoek() {
      const S = BF.S;
      if (S.buitenNL || S.handmatig) return;

      const postcode = BF.address.normaliseerPostcode(S.postcode);
      const huisnummer = String(S.huisnummer || '').trim();

      if (!BF.address.postcodeGeldig(postcode) || !/^\d+$/.test(huisnummer)) {
        if (S.adresStatus) {
          S.adresStatus = '';
          S.straat = '';
          S.plaats = '';
          BF.render();
        }
        return;
      }

      const zoekvraag = postcode + '-' + huisnummer;
      if (zoekvraag === laatsteZoekvraag && S.adresStatus === 'gevonden') return;
      laatsteZoekvraag = zoekvraag;

      S.adresStatus = 'zoeken';
      BF.render();

      try {
        const params = new URLSearchParams();
        params.append('fq', 'postcode:' + postcode);
        params.append('fq', 'huisnummer:' + huisnummer);
        params.append('fq', 'type:adres');
        params.append('rows', '1');
        params.append('fl', 'straatnaam,woonplaatsnaam');

        const res = await fetch(URL_PDOK + '?' + params.toString());
        if (!res.ok) throw new Error('PDOK ' + res.status);
        const data = await res.json();
        const doc = data?.response?.docs?.[0];

        // Ondertussen iets anders ingetypt? Dan dit antwoord negeren.
        if (zoekvraag !== BF.address.normaliseerPostcode(BF.S.postcode) + '-' + String(BF.S.huisnummer || '').trim()) return;

        if (doc && doc.straatnaam) {
          BF.S.straat = doc.straatnaam;
          BF.S.plaats = doc.woonplaatsnaam || '';
          BF.S.adresStatus = 'gevonden';
        } else {
          BF.S.straat = '';
          BF.S.plaats = '';
          BF.S.adresStatus = 'niet-gevonden';
        }
      } catch (e) {
        console.warn('Adres opzoeken mislukt', e);
        BF.S.adresStatus = 'niet-gevonden';
      }

      BF.render();
    },

    /** Het volledige adres als tekst, of '' als het nog niet compleet is. */
    tekst() {
      const S = BF.S;
      if (S.buitenNL) return [S.adresBuitenland.trim(), S.land.trim()].filter(Boolean).join(', ');
      if (!S.straat.trim() || !S.plaats.trim()) return '';
      const nr = String(S.huisnummer).trim() + String(S.toevoeging || '').trim();
      return `${S.straat.trim()} ${nr}, ${BF.address.normaliseerPostcode(S.postcode).replace(/^(\d{4})/, '$1 ')} ${S.plaats.trim()}`;
    }
  };
})(window.BF);