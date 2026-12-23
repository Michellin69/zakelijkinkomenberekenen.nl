/* Consolidatie van losse BV-cijfers. Puur rekenwerk, zonder scherm.
   Uitgangspunt: alle dochters zijn 100% eigendom. */

/* Regels van de consolidatiestaat. soort:
   invoer    = bedrag per BV
   waarvan   = deel van de regel erboven, alleen nodig voor het wegstrepen
   som       = berekende regel
   min: true = een negatief bedrag is hier een invoerfout */
export const BALANS = [
  { kop: "Activa" },
  { k: "immat", label: "Immateriële vaste activa", hint: "Zoals goodwill" },
  { k: "mat", label: "Materiële vaste activa", hint: "Zoals pand, inventaris en auto's" },
  { k: "fin", label: "Overige financiële vaste activa", hint: "Zonder deelnemingen en leningen aan eigen BV's" },
  { k: "deel", label: "Deelnemingen in eigen BV's", hint: "Boekwaarde op de balans", groep: true },
  { k: "voorraad", label: "Voorraden" },
  { k: "vord", label: "Debiteuren en overige vorderingen", hint: "Zonder eigen BV's en DGA" },
  { k: "groepV", label: "Vorderingen op eigen BV's", hint: "Rekening-courant en leningen", groep: true, min: true },
  { k: "dga", label: "Rekening-courant DGA", hint: "Wat u privé aan de BV schuldig bent", min: true },
  { k: "liq", label: "Liquide middelen" },
  { k: "activa", label: "Totaal activa", som: true },
  { kop: "Passiva" },
  { k: "ev", label: "Eigen vermogen" },
  { k: "voorz", label: "Voorzieningen" },
  { k: "lang", label: "Langlopende schulden", hint: "Zonder schulden aan eigen BV's" },
  { k: "kort", label: "Kortlopende schulden", hint: "Zonder schulden aan eigen BV's" },
  { k: "groepS", label: "Schulden aan eigen BV's", hint: "Rekening-courant en leningen", groep: true, min: true },
  { k: "passiva", label: "Totaal passiva", som: true },
];

export const RESULTAAT = [
  { kop: "Winst en verlies" },
  { k: "omzet", label: "Omzet", hint: "Totaal, inclusief eigen BV's" },
  { k: "groepO", label: "Waarvan aan eigen BV's", hint: "Zoals managementfee", groep: true, waarvan: "omzet", min: true },
  { k: "kosten", label: "Bedrijfskosten", hint: "Totaal, als positief bedrag", min: true },
  { k: "groepK", label: "Waarvan van eigen BV's", hint: "Zoals managementfee", groep: true, waarvan: "kosten", min: true },
  { k: "bedrijf", label: "Bedrijfsresultaat", som: true },
  { k: "finres", label: "Financiële baten en lasten", hint: "Lasten met een minteken" },
  { k: "voor", label: "Resultaat voor belasting", som: true },
  { k: "vpb", label: "Vennootschapsbelasting", hint: "Als positief bedrag" },
  { k: "resdeel", label: "Resultaat uit deelnemingen", hint: "Winstaandeel of dividend van eigen BV's", groep: true },
  { k: "na", label: "Resultaat na belasting", som: true },
];

export const REGELS = [...BALANS, ...RESULTAAT].filter((r) => r.k);
export const INVOER = REGELS.filter((r) => !r.som);

/* Bedrag in Nederlandse notatie: 60.000, -1.250,50. Leeg is 0, onleesbaar is NaN. */
export const geld = (v) => {
  const t = String(v ?? "").replace(/[€\s]/g, "").replace(/,-$/, "").replace(/^[−–]/, "-");
  if (!t) return 0;
  return /^-?(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(t) ? +t.replace(/\./g, "").replace(",", ".") : NaN;
};

/* Zet de ingevulde teksten van één BV om in getallen en verzamelt foute velden. */
export function lees(tekst) {
  const w = {}, fout = [];
  for (const r of INVOER) {
    w[r.k] = geld(tekst[r.k]);
    if (Number.isNaN(w[r.k]) || (r.min && w[r.k] < 0)) fout.push(r.k);
  }
  for (const r of INVOER) if (r.waarvan && w[r.k] > Math.max(0, w[r.waarvan])) fout.push(r.k);
  return { w, fout };
}

const metTotalen = (w) => {
  const vast = w.immat + w.mat + w.fin + w.deel;
  const vlottend = w.voorraad + w.vord + w.groepV + w.dga + w.liq;
  const bedrijf = w.omzet - w.kosten, voor = bedrijf + w.finres;
  return {
    ...w, vast, vlottend, activa: vast + vlottend,
    passiva: w.ev + w.voorz + w.lang + w.kort + w.groepS,
    bedrijf, voor, na: voor - w.vpb + w.resdeel,
  };
};

export const kengetallen = (ev, totaal, vlottend, kort) => ({
  ev, totaal, vlottend, kort,
  solv: totaal > 0 ? (ev / totaal) * 100 : null,
  liq: kort > 0 ? vlottend / kort : null,
  werk: vlottend - kort,
});

/* Sluit de onderlinge omzet (zoals managementfee) aan op de onderlinge kosten?
   zelfde = BV's met alleen bedragen bij zichzelf: omzet aan een eigen BV hoort
   bij een ándere BV in de kosten te staan, en andersom. */
export function controleerFee(bvs) {
  const omzet = bvs.reduce((s, b) => s + b.groepO, 0), kosten = bvs.reduce((s, b) => s + b.groepK, 0);
  const gelijk = Math.abs(omzet - kosten) <= 5;
  const zelfde = bvs.flatMap((b, i) => (b.groepO > kosten - b.groepK + 5 || b.groepK > omzet - b.groepO + 5 ? [i] : []));
  return { omzet, kosten, verschil: omzet - kosten, gelijk, zelfde };
}

/* bvs: getallen per BV, de eerste is de moedermaatschappij. */
export function consolideer(bvs) {
  const per = bvs.map(metTotalen);
  const som = Object.fromEntries(INVOER.map((r) => [r.k, bvs.reduce((s, b) => s + b[r.k], 0)]));

  // Van onderlinge posten verdwijnt alleen het deel dat aan beide kanten staat;
  // een verschil blijft zichtbaar, zodat de balans blijft sluiten.
  const rc = Math.min(som.groepV, som.groepS), omzet = Math.min(som.groepO, som.groepK);
  const elim = Object.fromEntries(INVOER.map((r) => [r.k, 0]));
  Object.assign(elim, {
    deel: -som.deel, ev: -som.deel, groepV: -rc, groepS: -rc,
    omzet: -omzet, groepO: -omzet, kosten: -omzet, groepK: -omzet, resdeel: -som.resdeel,
  });
  const cons = metTotalen(Object.fromEntries(INVOER.map((r) => [r.k, som[r.k] + elim[r.k]])));

  const kort = cons.kort + cons.groepS;
  return {
    fee: controleerFee(bvs),
    per, elim: metTotalen(elim), cons,
    basis: kengetallen(cons.ev, cons.activa, cons.vlottend, kort),
    // Rekening-courant DGA volledig van eigen vermogen en vlottende activa af
    dga: cons.dga > 0 ? kengetallen(cons.ev - cons.dga, cons.activa - cons.dga, cons.vlottend - cons.dga, kort) : null,
    verschil: {
      balans: per.map((p) => p.activa - p.passiva),
      rc: som.groepV - som.groepS,
      deel: som.deel - per.slice(1).reduce((s, p) => s + p.ev, 0),
    },
  };
}
