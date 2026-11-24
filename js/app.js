/* =====================================================================
   app.js · Navigatie, tekenen en klik-/invoerafhandeling
   Navigatie via de hash in de url, bijvoorbeeld:
     #/product/medium   productpagina
     #/gegevens         gegevens invullen (fase 2)
     #/producten        productoverzicht (fase 3)
   ===================================================================== */
(function (BF) {
  const app = document.getElementById('app');
  const bar = document.getElementById('bar');
  const modal = document.getElementById('modal');

  /* ---------- routes ---------- */
  const STANDAARD = '/product/medium'; // in fase 3 wordt dit het productoverzicht

  function huidigeRoute() {
    const hash = location.hash.replace(/^#/, '') || STANDAARD;
    const delen = hash.split('/').filter(Boolean);
    return { naam: delen[0] || 'product', id: delen[1] || null };
  }

  function pagina(route) {
    if (route.naam === 'product') return BF.pages.product;
    return {
      render: () => BF.pages.binnenkort.render(route.naam)
    };
  }

  /** Naar een andere pagina. 'product' gaat naar het gekozen product. */
  BF.go = naam => {
    const doel = naam === 'product' ? '/product/' + (BF.S.productId || 'medium') : '/' + naam;
    if (location.hash === '#' + doel) {
      BF.render();
      window.scrollTo(0, 0);
    } else {
      location.hash = doel;
    }
  };

  /* ---------- tekenen ---------- */
  let huidig = null;
  let bezig = false;

  /** Tekent de huidige pagina opnieuw. focusId: element dat focus krijgt. */
  BF.render = focusId => {
    bezig = true;
    setTimeout(() => { bezig = false; }, 0);

    const route = huidigeRoute();
    if (route.naam === 'product' && route.id) BF.S.productId = route.id;

    const nieuw = pagina(route);
    if (huidig && huidig !== nieuw && huidig.leave) huidig.leave();
    huidig = nieuw;

    // Focus en cursorpositie onthouden, zodat typen niet onderbroken wordt
    const a = document.activeElement;
    const focus = a && a.name ? { n: a.name, v: a.type === 'radio' ? a.value : null, s: a.selectionStart } : null;

    app.innerHTML = huidig.render();

    if (huidig.afterRender) {
      huidig.afterRender();
    } else {
      bar.classList.remove('show');
      bar.innerHTML = '';
    }

    BF.save();

    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) el.focus({ preventScroll: true });
      return;
    }

    if (focus) {
      const sel = focus.v != null ? `[name="${focus.n}"][value="${focus.v}"]` : `[name="${focus.n}"]`;
      const el = app.querySelector(sel);
      if (el && el.type !== 'file') {
        el.focus({ preventScroll: true });
        try {
          if (focus.s != null && el.setSelectionRange) el.setSelectionRange(focus.s, focus.s);
        } catch (e) {
          // Niet elk veld ondersteunt een cursorpositie.
        }
      }
    }
  };

  window.addEventListener('hashchange', () => {
    BF.closeModal();
    BF.render();
    window.scrollTo(0, 0);
  });

  /* ---------- invoer ---------- */
  document.addEventListener('change', e => {
    const t = e.target;
    if (!t.name || !app.contains(t)) return;
    if (huidig && huidig.onChange) huidig.onChange(t);
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (!t.name || !app.contains(t)) return;
    if (['radio', 'checkbox', 'file', 'date'].includes(t.type)) return;
    if (huidig && huidig.onInput) huidig.onInput(t);
  });

  app.addEventListener('keydown', e => {
    if (huidig && huidig.onKeydown) huidig.onKeydown(e);
  });

  app.addEventListener('submit', e => e.preventDefault());

  /* ---------- klikken ---------- */
  document.addEventListener('click', e => {
    // Pop-up: sluiten, eventueel met vervolgactie
    const sluit = e.target.closest('[data-close]');
    if (sluit) {
      const na = sluit.dataset.actAfter;
      BF.closeModal();
      if (na && huidig && huidig.afterModal) huidig.afterModal(na);
      return;
    }
    if (e.target === modal) return BF.closeModal();

    const go = e.target.closest('[data-go]');
    if (go) {
      e.preventDefault();
      return BF.go(go.dataset.go);
    }

    if (huidig && huidig.onClick && huidig.onClick(e)) return;

    const act = e.target.closest('[data-act]');
    if (act) {
      e.preventDefault();
      if (huidig && huidig.onAction) huidig.onAction(act.dataset.act, act);
      return;
    }

    const melding = e.target.closest('[data-toast]');
    if (melding) {
      e.preventDefault();
      BF.toast(melding.dataset.toast);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && BF.isModalOpen()) BF.closeModal();
  });

  // Voorkomt dat een snelle herteken-actie tijdens het typen focus kwijtraakt
  BF.isRendering = () => bezig;

  /* ---------- start ---------- */
  if (!location.hash) history.replaceState(null, '', '#' + STANDAARD);
  BF.render();
})(window.BF);