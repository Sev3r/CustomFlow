/* =====================================================================
   offerte-pdf.js · "Offerte downloaden" als PDF (via jsPDF)
   Een vrijblijvende prijsindicatie op basis van de huidige keuzes.
   ===================================================================== */
(function (BF) {
  const P = BF.price;

  function laadLogo() {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = 'img/logo.png.png';
    });
  }

  // HTML uit de overzichtsregels halen (die bevatten soms <span>)
  const platteTekst = html => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent.trim();
  };

  /** Maakt de offerte-PDF.
      opties.blob: true = geef het bestand terug (voor de mail) in plaats van te downloaden.
      opties.nummer: aanvraagnummer om op de PDF te zetten. */
  BF.offertePdf = async (opties = {}) => {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      if (!opties.blob) BF.toast('De PDF kon niet worden gemaakt. Controleer je internetverbinding en probeer het opnieuw.');
      return null;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const D = P.detail(), c = P.calc(), S = BF.S;
    const olijf = [105, 123, 86], inkt = [50, 49, 47], grijs = [142, 141, 137];
    const links = 20, rechts = 190;
    let y = 20;

    const logo = await laadLogo();
    if (logo) {
      const h = 16, w = h * logo.naturalWidth / logo.naturalHeight;
      doc.addImage(logo, 'PNG', links, y - 4, w, h);
    }

    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...grijs);
    doc.text('Vrijblijvende offerte-indicatie', rechts, y, { align: 'right' });
    doc.text(new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }), rechts, y + 5, { align: 'right' });
    if (opties.nummer) doc.text('Aanvraagnummer ' + opties.nummer, rechts, y + 10, { align: 'right' });

    y += 26;
    doc.setFont('helvetica', 'bold').setFontSize(16).setTextColor(...inkt);
    doc.text(D.korteNaam, links, y);
    y += 10;

    // Regels: in de PDF altijd excl. btw, ongeacht de schakelaar op de pagina
    const btwKeuze = S.btw;
    S.btw = 'excl';
    const regels = P.regels();
    S.btw = btwKeuze;

    doc.setFontSize(10);
    regels.forEach(([omschrijving, keuze, bedrag]) => {
      const keuzeTekst = platteTekst(keuze) || '-';
      const regels = doc.splitTextToSize(keuzeTekst, 95);
      doc.setFont('helvetica', 'bold').setTextColor(...inkt).text(omschrijving, links, y);
      doc.setFont('helvetica', 'normal').text(regels, links + 40, y);
      if (bedrag) doc.text(platteTekst(bedrag), rechts, y, { align: 'right' });
      y += 6 + (regels.length - 1) * 5;
    });

    if (P.personalisatie()?.metThema && S.zin) {
      doc.setFont('helvetica', 'bold').text('Zin op de hoes', links, y);
      doc.setFont('helvetica', 'normal').text(doc.splitTextToSize('“' + S.zin + '”', 95), links + 40, y);
      y += 6;
    }

    // Totaal
    y += 4;
    doc.setDrawColor(224, 224, 224).line(links, y, rechts, y);
    y += 8;
    doc.setFont('helvetica', 'bold').setFontSize(12).text('Totaal excl. btw', links, y);
    doc.text(BF.eur(c.excl), rechts, y, { align: 'right' });
    y += 7;
    doc.setFont('helvetica', 'normal').setFontSize(10);
    doc.text('Btw ' + Math.round(CONFIG.btw * 100) + '%', links, y);
    doc.text(BF.eur(c.incl - c.excl), rechts, y, { align: 'right' });
    y += 7;
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...olijf);
    doc.text('Totaal incl. btw', links, y);
    doc.text(BF.eur(c.incl), rechts, y, { align: 'right' });
    y += 6;
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...grijs);
    doc.text(BF.eur(c.excl / c.n) + ' per stuk all-in, excl. btw', rechts, y, { align: 'right' });

    // Toelichting
    y += 16;
    doc.setFontSize(9).setTextColor(...grijs);
    const toelichting = [
      'Dit is een vrijblijvende prijsindicatie op basis van je keuzes. Aan deze indicatie kunnen geen rechten worden ontleend.',
      'Je ontvangt de definitieve offerte nadat je je aanvraag hebt verstuurd en wij die hebben bekeken.',
      'Leverdata gaan uit van akkoord op offerte en ontwerp binnen ' + CONFIG.levering.akkoordBinnenWerkdagen + ' werkdagen.'
    ];
    toelichting.forEach(t => {
      const regels = doc.splitTextToSize(t, rechts - links);
      doc.text(regels, links, y);
      y += regels.length * 4.5 + 1;
    });

    if (opties.blob) return doc.output('blob');
    doc.save('offerte-indicatie-blossombs' + (opties.nummer ? '-' + opties.nummer : '') + '.pdf');
    return null;
  };
})(window.BF);