/* =====================================================================
   api/aanvraag.js · Vercel-functie: aanvraag ontvangen en mailen
   ---------------------------------------------------------------------
   Draait op de server van Vercel (niet in de browser van de klant).
   Stuurt de aanvraag via Resend (https://resend.com) naar Blossombs.
   Twee soorten:
     offerte  keuzes uit de productpagina, met ontwerp en offerte-PDF
     custom   vrije omschrijving, met optionele bijlage

   Instellen in Vercel → Project → Settings → Environment Variables:
     RESEND_API_KEY          verplicht · API-sleutel uit Resend (begint met re_)
     MAIL_TO                 verplicht · ontvanger(s), komma-gescheiden
     MAIL_TO_CUSTOM          optioneel · ontvanger(s) voor custom aanvragen (anders MAIL_TO)
     MAIL_FROM               optioneel · afzender, bijv. "Blossombs <offerte@blossombs.com>"
                                         standaard: "Blossombs offerte-flow <onboarding@resend.dev>"
     BEVESTIGING_AAN_KLANT   optioneel · "ja" = klant krijgt ook een bevestigingsmail
                                         (werkt pas met een geverifieerd domein in Resend)

   Testen of de functie online staat: open /api/aanvraag in de browser.
   ===================================================================== */

const MAX_BYTES = 4.4 * 1024 * 1024; // Vercel-grens is 4,5 MB per verzoek
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8' }
});

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
const eur = n => '€ ' + Number(n || 0).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Adressen altijd zonder spaties en in kleine letters (Resend vergelijkt letterlijk)
const lijst = v => String(v || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
const veiligeNaam = n => String(n || 'bestand').replace(/[^\w.\- ()]+/g, '_').slice(0, 120);

async function bijlage(file) {
  if (!file || typeof file === 'string' || !file.size) return null;
  const buffer = Buffer.from(await file.arrayBuffer());
  return { filename: veiligeNaam(file.name), content: buffer.toString('base64') };
}

async function stuurMail(bericht) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bericht)
  });
  if (!res.ok) {
    const tekst = await res.text().catch(() => '');
    throw new Error('Resend ' + res.status + ': ' + tekst.slice(0, 300));
  }
  return res.json();
}

/* ---------- mail aan Blossombs ---------- */
function rij(label, waarde) {
  if (waarde === '' || waarde == null) return '';
  return `<tr><td style="padding:4px 16px 4px 0;color:#8E8D89;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:4px 0">${waarde}</td></tr>`;
}

function interneMail(d, bijlagen) {
  const k = d.klant, o = d.ontwerp, c = d.keuzes;
  const naam = [k.voornaam, k.achternaam].filter(Boolean).join(' ');

  const offerteRegels = (d.regels || []).map(r =>
    `<tr><td style="padding:4px 16px 4px 0;color:#8E8D89">${esc(r[0])}</td><td style="padding:4px 16px 4px 0">${esc(r[1])}</td><td style="padding:4px 0;text-align:right;white-space:nowrap">${esc(r[2])}</td></tr>`
  ).join('');

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#32312F;max-width:640px">
    <h2 style="margin:0 0 4px">Nieuwe offerte-aanvraag ${esc(d.nummer)}</h2>
    <p style="margin:0 0 20px;color:#8E8D89">${esc(d.product)} · ${esc(new Date(d.verstuurdOp).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' }))}</p>

    <h3 style="margin:20px 0 6px">Klant</h3>
    <table style="border-collapse:collapse">
      ${rij('Type', k.type === 'bedrijf' ? 'Bedrijf' : 'Particulier')}
      ${rij('Bedrijf', esc(k.bedrijfsnaam))}
      ${rij('KVK', esc(k.kvk))}
      ${rij('Naam', esc(naam))}
      ${rij('E-mail', `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`)}
      ${rij('Telefoon', esc(k.telefoon))}
      ${rij(d.adres.buitenland ? 'Adres (buitenland)' : 'Afleveradres', esc(d.adres.tekst))}
    </table>

    <h3 style="margin:20px 0 6px">Keuzes</h3>
    <table style="border-collapse:collapse">
      ${rij('Onderdeel', esc(c.onderdeel))}
      ${rij('Personalisatie', esc(c.personalisatie) + (c.thema ? ' · thema ' + esc(c.thema) : ''))}
      ${rij('Zin op de hoes', c.zin ? '“' + esc(c.zin) + '”' : '')}
      ${rij('Aantal', esc(Number(c.aantal).toLocaleString('nl-NL')) + ' stuks')}
      ${rij('Ontwerp', esc(c.ontwerp))}
      ${rij('Levering', esc(c.levering) + (c.spoed ? ' <b>(spoed)</b>' : ''))}
    </table>

    <h3 style="margin:20px 0 6px">Ontwerp</h3>
    <table style="border-collapse:collapse">
      ${rij('Bestand', o.later ? 'Klant stuurt het later' : (o.bestand ? esc(o.bestand) + ' (bijlage)' : (o.keuze === 'laten' ? 'Blossombs maakt het ontwerp' : '-')))}
      ${rij(o.keuze === 'laten' ? 'Wensen' : 'Opmerkingen', o.opmerkingen ? esc(o.opmerkingen).replace(/\n/g, '<br>') : '')}
    </table>

    <h3 style="margin:20px 0 6px">Prijsindicatie (excl. btw, voorbeeldprijzen)</h3>
    <table style="border-collapse:collapse;width:100%">${offerteRegels}</table>
    <p style="margin:10px 0 0;font-size:16px"><b>Totaal ${eur(d.totaal.excl)} excl. btw</b> · ${eur(d.totaal.incl)} incl. btw · ${eur(d.totaal.perStuk)} per stuk</p>

    <p style="margin:24px 0 0;color:#8E8D89;font-size:12px">
      Bijlagen: ${bijlagen.length ? bijlagen.map(b => esc(b.filename)).join(', ') : 'geen'}.
      Beantwoord deze mail om direct de klant te mailen.
    </p>
  </div>`;
}

/* ---------- bevestiging aan de klant (optioneel) ---------- */
function klantMail(d) {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#32312F;max-width:560px">
    <h2 style="margin:0 0 12px">Bedankt ${esc(d.klant.voornaam)}, we hebben je aanvraag ontvangen</h2>
    <p>Je aanvraagnummer is <b>${esc(d.nummer)}</b>. We bekijken je aanvraag en sturen je binnen 2 werkdagen de definitieve offerte.</p>
    <p>In de bijlage vind je de prijsindicatie op basis van je keuzes.</p>
    <p style="margin-top:24px">Hartelijke groet,<br>Blossombs</p>
  </div>`;
}

/* ---------- custom aanvraag ---------- */
function klantTabel(k) {
  const naam = [k.voornaam, k.achternaam].filter(Boolean).join(' ');
  return `
    <table style="border-collapse:collapse">
      ${rij('Type', k.type === 'bedrijf' ? 'Bedrijf' : 'Particulier')}
      ${rij('Bedrijf', esc(k.bedrijfsnaam))}
      ${rij('KVK', esc(k.kvk))}
      ${rij('Naam', esc(naam))}
      ${rij('E-mail', `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`)}
      ${rij('Telefoon', esc(k.telefoon))}
    </table>`;
}

function interneCustomMail(d, bijlagen) {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#32312F;max-width:640px">
    <h2 style="margin:0 0 4px">Nieuwe custom aanvraag ${esc(d.nummer)}</h2>
    <p style="margin:0 0 20px;color:#8E8D89">${esc(new Date(d.verstuurdOp).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' }))}</p>

    <h3 style="margin:20px 0 6px">Klant</h3>
    ${klantTabel(d.klant)}

    <h3 style="margin:20px 0 6px">Wat de klant wil</h3>
    <div style="background:#FAF6EE;border-radius:8px;padding:14px 16px;line-height:1.5">${esc(d.wens).replace(/\n/g, '<br>')}</div>

    <p style="margin:24px 0 0;color:#8E8D89;font-size:12px">
      Bijlage: ${bijlagen.length ? bijlagen.map(b => esc(b.filename)).join(', ') : 'geen'}.
      Beantwoord deze mail om direct de klant te mailen.
    </p>
  </div>`;
}

function klantCustomMail(d) {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#32312F;max-width:560px">
    <h2 style="margin:0 0 12px">Bedankt ${esc(d.klant.voornaam)}, we hebben je aanvraag ontvangen</h2>
    <p>Je aanvraagnummer is <b>${esc(d.nummer)}</b>. We bekijken je wensen en nemen binnen 2 werkdagen contact met je op om de mogelijkheden en de prijs te bespreken.</p>
    <p style="margin:18px 0 6px;color:#8E8D89">Je aanvraag:</p>
    <div style="background:#FAF6EE;border-radius:8px;padding:14px 16px;line-height:1.5">${esc(d.wens).replace(/\n/g, '<br>')}</div>
    <p style="margin-top:24px">Hartelijke groet,<br>Blossombs</p>
  </div>`;
}

/* ---------- controle van de binnenkomende gegevens ---------- */
function controleerBasis(d) {
  if (!d || typeof d !== 'object') return 'Geen gegevens ontvangen';
  if (!/^BLS-\d{8}-[A-Z0-9]{4}$/.test(String(d.nummer || ''))) return 'Ongeldig aanvraagnummer';
  if (!d.klant || !String(d.klant.voornaam || '').trim()) return 'Voornaam ontbreekt';
  if (!EMAIL.test(String(d.klant.email || '').trim())) return 'E-mailadres ontbreekt of klopt niet';
  return '';
}

function controleerCustom(d) {
  const basis = controleerBasis(d);
  if (basis) return basis;
  const wens = String(d.wens || '').trim();
  if (!wens) return 'Omschrijving ontbreekt';
  if (wens.length > 5000) return 'Omschrijving is te lang';
  return '';
}

function controleer(d) {
  const basis = controleerBasis(d);
  if (basis) return basis;
  if (!d.adres || !String(d.adres.tekst || '').trim()) return 'Adres ontbreekt';
  if (!d.keuzes || !Number(d.keuzes.aantal)) return 'Aantal ontbreekt';
  if (!d.totaal || !d.ontwerp || !Array.isArray(d.regels)) return 'Onvolledige aanvraag';
  return '';
}

export default {
  async fetch(request) {
    if (request.method === 'GET') {
      return json({
        ok: true,
        status: 'De aanvraag-functie staat online.',
        mailIngesteld: Boolean(process.env.RESEND_API_KEY && process.env.MAIL_TO)
      });
    }

    if (request.method !== 'POST') return json({ ok: false, fout: 'Methode niet toegestaan' }, 405);

    if (!process.env.RESEND_API_KEY || !process.env.MAIL_TO) {
      console.error('RESEND_API_KEY of MAIL_TO ontbreekt in de Environment Variables.');
      return json({ ok: false, fout: 'Mail is nog niet ingesteld' }, 500);
    }

    const grootte = Number(request.headers.get('content-length') || 0);
    if (grootte > MAX_BYTES) return json({ ok: false, fout: 'te-groot' }, 413);

    let form, data;
    try {
      form = await request.formData();
      data = JSON.parse(String(form.get('data') || ''));
    } catch (e) {
      return json({ ok: false, fout: 'Ongeldige aanvraag' }, 400);
    }

    // Valstrik voor spam-robots: mensen laten dit veld leeg
    if (!data || typeof data !== 'object') return json({ ok: false, fout: 'Ongeldige aanvraag' }, 400);
    if (data.website) return json({ ok: true, bevestiging: false });

    const custom = data && data.soort === 'custom';
    const fout = custom ? controleerCustom(data) : controleer(data);
    if (fout) return json({ ok: false, fout }, 400);

    const bijlagen = (await Promise.all([bijlage(form.get('bestand')), custom ? null : bijlage(form.get('offerte'))])).filter(Boolean);

    const ontvangers = custom && process.env.MAIL_TO_CUSTOM ? lijst(process.env.MAIL_TO_CUSTOM) : lijst(process.env.MAIL_TO);
    const afzender = process.env.MAIL_FROM || 'Blossombs offerte-flow <onboarding@resend.dev>';
    const klantNaam = data.klant.bedrijfsnaam || [data.klant.voornaam, data.klant.achternaam].filter(Boolean).join(' ');

    const onderwerp = custom
      ? `Custom aanvraag ${data.nummer} · ${klantNaam}`
      : `Offerte-aanvraag ${data.nummer} · ${klantNaam} · ${Number(data.keuzes.aantal).toLocaleString('nl-NL')} st.${data.keuzes.spoed ? ' · SPOED' : ''}`;

    try {
      await stuurMail({
        from: afzender,
        to: ontvangers,
        reply_to: data.klant.email,
        subject: onderwerp,
        html: custom ? interneCustomMail(data, bijlagen) : interneMail(data, bijlagen),
        attachments: bijlagen
      });
    } catch (e) {
      console.error('Interne mail mislukt', e);
      return json({ ok: false, fout: 'Mail versturen mislukt' }, 502);
    }

    // Bevestiging aan de klant: een mislukking hier laat de aanvraag niet mislukken
    let bevestiging = false;
    if (String(process.env.BEVESTIGING_AAN_KLANT || '').toLowerCase() === 'ja') {
      try {
        await stuurMail({
          from: afzender,
          to: [String(data.klant.email).trim().toLowerCase()],
          reply_to: ontvangers[0],
          subject: custom
            ? `We hebben je aanvraag ontvangen (${data.nummer})`
            : `We hebben je offerte-aanvraag ontvangen (${data.nummer})`,
          html: custom ? klantCustomMail(data) : klantMail(data),
          attachments: custom ? [] : bijlagen.filter(b => b.filename.startsWith('offerte-indicatie'))
        });
        bevestiging = true;
      } catch (e) {
        console.error('Bevestiging aan klant mislukt', e);
      }
    }

    return json({ ok: true, nummer: data.nummer, bevestiging });
  }
};