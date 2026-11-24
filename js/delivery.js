/* =====================================================================
   delivery.js · Levertijden
   Werkdagen = maandag t/m vrijdag, zonder Nederlandse feestdagen:
   Nieuwjaarsdag, 2e paasdag, Koningsdag, Hemelvaart, 2e pinksterdag,
   1e en 2e kerstdag. (Goede Vrijdag en 5 mei tellen als werkdag.)
   ===================================================================== */
(function (BF) {
  const holidayCache = new Map();

  const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const addDays = (d, n) => {
    const r = startOfDay(d);
    r.setDate(r.getDate() + n);
    return r;
  };

  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // Paaszondag (Gregoriaanse kalender)
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }

  function holidays(y) {
    if (holidayCache.has(y)) return holidayCache.get(y);
    const e = easter(y);
    const kings = new Date(y, 3, 27);
    if (kings.getDay() === 0) kings.setDate(26);
    const set = new Set([
      iso(new Date(y, 0, 1)),
      iso(addDays(e, 1)),
      iso(kings),
      iso(addDays(e, 39)),
      iso(addDays(e, 50)),
      iso(new Date(y, 11, 25)),
      iso(new Date(y, 11, 26))
    ]);
    holidayCache.set(y, set);
    return set;
  }

  const isWorkday = d => d.getDay() !== 0 && d.getDay() !== 6 && !holidays(d.getFullYear()).has(iso(d));

  function addWorkdays(d, n) {
    let r = startOfDay(d), added = 0;
    while (added < n) {
      r = addDays(r, 1);
      if (isWorkday(r)) added += 1;
    }
    return r;
  }

  const today = () => startOfDay(new Date());

  BF.delivery = {
    iso,
    isWorkday,
    addWorkdays,

    standaard: () => addWorkdays(today(), CONFIG.levering.werkdagenStandaard),
    spoed: () => addWorkdays(today(), CONFIG.levering.werkdagenSpoed),

    /** Controleert een gekozen datum (YYYY-MM-DD).
        st: 'leeg' | 'geenwerkdag' | 'std' | 'spoed' | 'nee' */
    check(value) {
      if (!value) return { st: 'leeg' };
      const d = new Date(value + 'T00:00:00');
      if (Number.isNaN(d.getTime())) return { st: 'leeg' };
      if (!isWorkday(d)) return { st: 'geenwerkdag', d };
      if (d >= BF.delivery.standaard()) return { st: 'std', d };
      if (d >= BF.delivery.spoed()) return { st: 'spoed', d };
      return { st: 'nee', d };
    },

    lang: d => d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }),
    langMetJaar: d => d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  };
})(window.BF);