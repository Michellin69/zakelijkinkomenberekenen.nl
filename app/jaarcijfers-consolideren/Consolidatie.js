"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BALANS, RESULTAAT, INVOER, consolideer, geld, lees } from "./bereken";
import { maakPdf } from "./pdf";
import { overtypen } from "../overtypen";

const MAX_BVS = 6;
const JAAR = new Date().getFullYear();
const JAREN = [JAAR, JAAR - 1, JAAR - 2, JAAR - 3];

/* Verzonnen voorbeeldcijfers */
const VOORBEELD = [
  { naam: "Holding BV", deel: "150.000", groepV: "60.000", dga: "25.000", liq: "45.000", ev: "245.000", kort: "35.000", omzet: "90.000", groepO: "90.000", kosten: "75.000", finres: "3.000", vpb: "3.420", resdeel: "68.850" },
  { naam: "Werk BV", mat: "110.000", voorraad: "30.000", vord: "95.000", liq: "65.000", ev: "150.000", lang: "40.000", kort: "50.000", groepS: "60.000", omzet: "620.000", kosten: "530.000", groepK: "90.000", finres: "-5.000", vpb: "16.150" },
];
const LEEG = [{ naam: "Holding BV" }, { naam: "Werk BV" }];

const eur = (n) => { const a = Math.round(n); return (a < 0 ? "−" : "") + "€ " + Math.abs(a).toLocaleString("nl-NL"); };
const getal = (n) => { const a = Math.round(n); return a === 0 ? "–" : (a < 0 ? "−" : "") + Math.abs(a).toLocaleString("nl-NL"); };
const proc = (n) => (n === null ? "n.v.t." : n.toLocaleString("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%");
const ratio = (n) => (n === null ? "n.v.t." : n.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

const heeftCijfers = (bv) => INVOER.some((r) => (bv[r.k] || "").trim());

const STIJL = `
.cs-wrap { overflow-x: auto; background: var(--surface); border-radius: 12px; box-shadow: var(--shadow-sm); }
.cs-tabel { width: 100%; border-collapse: collapse; font-size: 13px; }
.cs-tabel th, .cs-tabel td { padding: 5px 8px; border-bottom: 1px solid var(--border-light); text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.cs-tabel .cs-label { position: sticky; left: 0; z-index: 1; background: var(--surface); text-align: left; white-space: normal; min-width: 220px; padding-left: 20px; font-weight: 400; color: var(--text); }
.cs-hint { display: block; font-size: 11px; color: var(--text-sec); margin-top: 1px; }
.cs-kop th { padding-top: 22px !important; font-size: 14px; font-weight: 700 !important; color: var(--primary) !important; }
.cs-som th, .cs-som td { background: var(--primary-light) !important; font-weight: 600 !important; padding-top: 10px; padding-bottom: 10px; }
.cs-waarvan .cs-label { padding-left: 36px; }
.cs-invoer { width: 100%; min-width: 104px; height: 36px; padding: 0 9px; text-align: right; font: inherit; color: var(--text); background: #fff; border: 1.5px solid var(--border); border-radius: var(--radius-sm); }
.cs-invoer:focus-visible, .cs-knop:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
.cs-invoer[aria-invalid] { border-color: var(--danger); background: var(--danger-bg); }
.cs-naam { font-weight: 600; text-align: left; }
.cs-groep { font-weight: 600; color: var(--text); padding-right: 20px !important; }
.cs-elim { color: var(--text-sec); }
.cs-knop { font: inherit; font-size: 13px; font-weight: 600; padding: 10px 16px; border-radius: 8px; border: 1.5px solid var(--primary); background: transparent; color: var(--primary); cursor: pointer; }
.cs-knop:disabled { opacity: .45; cursor: not-allowed; }
.cs-vol { background: var(--primary); color: #fff; }
.cs-tabs { display: none; }
@media (max-width: 820px) {
  .cs-tabs { display: flex; gap: 6px; overflow-x: auto; position: sticky; top: 60px; z-index: 5; background: var(--bg); padding: 10px 0; }
  .cs-tabs button { flex: 0 0 auto; }
  .cs-kol:not(.cs-actief) { display: none; }
  .cs-tabel .cs-label { min-width: 0; padding-left: 14px; }
  .cs-waarvan .cs-label { padding-left: 26px; }
  .cs-tabel th, .cs-tabel td { padding-left: 5px; padding-right: 5px; }
  .cs-groep { padding-right: 12px !important; }
  .cs-invoer { font-size: 16px; min-width: 0; width: 128px; height: 42px; }
  .cs-invoer.cs-naam { width: 100%; }
}`;

const kaart = { padding: 24, borderRadius: 12, background: "var(--surface)", boxShadow: "var(--shadow-sm)" };
const h2 = { fontSize: 17, fontWeight: 700, margin: "0 0 12px", color: "var(--text)" };

function Oordeel({ ok, children }) {
  return <span style={{ display: "inline-block", whiteSpace: "nowrap", marginLeft: 8, padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: ok ? "var(--success-bg)" : "var(--danger-bg)", color: ok ? "var(--success)" : "var(--danger)" }}>{ok ? "✓" : "✗"} {children}</span>;
}

export default function Consolidatie() {
  const [bvs, setBvs] = useState(VOORBEELD);
  const [jaar, setJaar] = useState(JAAR - 1);
  const [tab, setTab] = useState(0); // alleen op de telefoon: welke kolom zichtbaar is
  const [pdf, setPdf] = useState("");

  const zet = (i, k, v) => setBvs((o) => o.map((b, j) => (j === i ? { ...b, [k]: v } : b)));
  const namen = bvs.map((b, i) => b.naam.trim() || `BV ${i + 1}`);
  const tabNu = Math.min(tab, bvs.length); // bvs.length = tab "Groep"
  const actief = (i) => "cs-kol" + (tabNu === i ? " cs-actief" : "");

  const { gelezen, r } = useMemo(() => {
    const gelezen = bvs.map(lees);
    return { gelezen, r: gelezen.some((g) => g.fout.length) ? null : consolideer(gelezen.map((g) => g.w)) };
  }, [bvs]);

  const blokkades = [], meldingen = [];
  gelezen.forEach((g, i) => g.fout.length && blokkades.push(`Controleer de rood gemarkeerde velden bij ${namen[i]}. Schrijf bedragen als 60.000. Kosten en onderlinge posten vult u zonder minteken in, en het deel van eigen BV's kan niet hoger zijn dan het totaal.`));
  if (r) {
    const v = r.verschil;
    v.balans.forEach((d, i) => Math.abs(d) > 2 && blokkades.push(`De balans van ${namen[i]} sluit niet. De activa zijn ${eur(Math.abs(d))} ${d > 0 ? "hoger" : "lager"} dan de passiva.`));
    if (Math.abs(v.rc) > 5) meldingen.push(`De onderlinge vorderingen (${eur(r.per.reduce((s, p) => s + p.groepV, 0))}) en schulden (${eur(r.per.reduce((s, p) => s + p.groepS, 0))}) zijn niet gelijk. Het verschil van ${eur(Math.abs(v.rc))} blijft als kortlopende ${v.rc > 0 ? "vordering" : "schuld"} op de balans staan.`);
    const f = r.fee;
    // Leeg gelaten is iets anders dan een ingevulde 0: met een 0 bevestigt de bezoeker dat er geen onderlinge omzet is.
    if (r.per[0].omzet > 0 && !(bvs[0].groepO || "").trim()) meldingen.push(`${namen[0]} heeft ${eur(r.per[0].omzet)} omzet, maar bij "Waarvan aan eigen BV's" is niets ingevuld. Bij een holding is dit vaak managementfee. Vul dat deel in, en bij de werk-BV hetzelfde bedrag bij "Waarvan van eigen BV's". Anders tellen omzet en kosten van de groep dubbel. Komt de omzet niet van eigen BV's? Vul dan 0 in.`);
    if (!f.gelijk) {
      const minder = f.verschil > 0 ? "kosten" : "omzet";
      meldingen.push(`De managementfee en andere onderlinge omzet sluiten niet aan. Als omzet aan eigen BV's staat er ${eur(f.omzet)}, als kosten van eigen BV's ${eur(f.kosten)}. Er ontbreekt ${eur(Math.abs(f.verschil))} aan de kant van de ${minder}. Controleer of het hele bedrag in de ${minder} van de andere BV staat. ${f.verschil > 0 ? "Staat het daar niet in, dan is de winst van de groep te hoog." : "Staat het daar niet in, dan is de winst van de groep te laag."} Let ook op btw en op verschillen in boekjaar.`);
    } else if (f.zelfde.length) {
      meldingen.push(`Bij ${f.zelfde.map((i) => namen[i]).join(" en ")} staan de onderlinge omzet en kosten in dezelfde BV. Een managementfee hoort bij de ene BV in de omzet en bij de andere BV in de kosten.`);
    }
    if (Math.abs(v.deel) > 5) meldingen.push(`De boekwaarde van de deelnemingen is ${eur(Math.abs(v.deel))} ${v.deel > 0 ? "hoger" : "lager"} dan het eigen vermogen van de dochters. Daardoor wijkt het eigen vermogen van de groep af van dat van ${namen[0]}. Dit kan kloppen, bijvoorbeeld als de deelneming tegen de aankoopprijs op de balans staat.`);
  }
  const klaar = r && !blokkades.length;
  const voorbeeld = bvs === VOORBEELD;

  const b = r?.basis, d = r?.dga;
  const kern = r ? [
    ["Balanstotaal", eur(b.totaal), d && eur(d.totaal)],
    ["Eigen vermogen", eur(b.ev), d && eur(d.ev)],
    ["Solvabiliteit", proc(b.solv), d && proc(d.solv)],
    ["Vlottende activa", eur(b.vlottend), d && eur(d.vlottend)],
    ["Kortlopende schulden", eur(b.kort), d && eur(d.kort)],
    ["Liquiditeit (current ratio)", ratio(b.liq), d && ratio(d.liq)],
    ["Werkkapitaal", eur(b.werk), d && eur(d.werk)],
  ] : [];
  const oordeel = (i, k) => (i === 2 && k.solv !== null ? <Oordeel ok={k.solv >= 25}>{k.solv >= 25 ? "≥25%" : "<25%"}</Oordeel>
    : i === 5 && k.liq !== null ? <Oordeel ok={k.liq >= 1}>{k.liq >= 1 ? "≥1,00" : "<1,00"}</Oordeel> : null);

  const wissen = () => {
    if (!voorbeeld && bvs.some(heeftCijfers) && !window.confirm("Alle ingevulde cijfers wissen?")) return;
    setBvs(LEEG); setTab(0);
  };
  const verwijder = (i) => {
    if (heeftCijfers(bvs[i]) && !window.confirm(`${namen[i]} met alle cijfers verwijderen?`)) return;
    setBvs((o) => o.filter((_, j) => j !== i)); setTab(0);
  };
  const download = async () => {
    setPdf("bezig");
    try {
      await maakPdf({ groep: namen[0], jaar, namen, r, meldingen: meldingen.map((m) => m.replaceAll("−", "-")), kern: kern.map((k) => k.map((c) => (typeof c === "string" ? c.replaceAll("−", "- ") : c))), voorbeeld });
      setPdf("");
    } catch { setPdf("fout"); }
  };

  const rij = (g) => g.kop ? (
    <tr key={g.kop} className="cs-kop">
      <th scope="col" className="cs-label">{g.kop}</th>
      {bvs.map((_, i) => <td key={i} className={actief(i)} />)}
      <td className={actief(bvs.length)} /><td className={actief(bvs.length)} />
    </tr>
  ) : (
    <tr key={g.k} className={g.som ? "cs-som" : g.waarvan ? "cs-waarvan" : undefined}>
      <th scope="row" className="cs-label">{g.label}{g.hint && <span className="cs-hint">{g.hint}</span>}</th>
      {bvs.map((bv, i) => (
        <td key={i} className={actief(i)}>
          {g.som ? (r ? getal(r.per[i][g.k]) : "–") : (
            <input className="cs-invoer" type="text" inputMode="text" autoComplete="off" placeholder="0" value={bv[g.k] || ""}
              aria-label={`${g.label}, ${namen[i]}`} aria-invalid={gelezen[i].fout.includes(g.k) || undefined}
              {...overtypen}
              onChange={(e) => zet(i, g.k, e.target.value)}
              onBlur={(e) => { const t = e.target.value, n = geld(t); if (t.trim() && !Number.isNaN(n)) { const net = n.toLocaleString("nl-NL", { maximumFractionDigits: 2 }); if (net !== t) zet(i, g.k, net); } }} />
          )}
        </td>
      ))}
      <td className={actief(bvs.length) + " cs-elim"}>{r && !g.waarvan ? getal(r.elim[g.k]) : ""}</td>
      <td className={actief(bvs.length) + " cs-groep"}>{r ? (g.waarvan ? "" : getal(r.cons[g.k])) : "–"}</td>
    </tr>
  );

  return (
    <section style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 24px 64px" }}>
      <style>{STIJL}</style>
      <div style={{ maxWidth: 680, marginBottom: 24 }}>
        <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: "var(--radius-sm)", background: "var(--primary-ghost)", border: "1px solid var(--primary-border)", color: "var(--primary)", fontSize: 11, fontWeight: 600, marginBottom: 14 }}>Holding en werk-BV&apos;s</div>
        <h1 style={{ fontSize: "clamp(24px, 4vw, 32px)", fontWeight: 700, margin: "0 0 10px", color: "var(--text)", letterSpacing: "-0.025em", lineHeight: 1.2 }}>Jaarcijfers van uw BV&apos;s consolideren</h1>
        <p style={{ fontSize: 15, color: "var(--text-sec)", margin: 0, lineHeight: 1.6 }}>
          Vul per BV de cijfers uit de jaarrekening in. De tool telt ze op, streept onderlinge posten weg en toont de solvabiliteit en liquiditeit van de hele groep. Uw cijfers blijven in uw browser en worden niet opgeslagen.
        </p>
      </div>

      {voorbeeld && (
        <div style={{ padding: "12px 16px", borderRadius: 8, background: "var(--primary-light)", color: "var(--text)", fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
          U ziet nu verzonnen voorbeeldcijfers van een holding met één werk-BV.
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        <label style={{ fontSize: 13, color: "var(--text-sec)", display: "flex", alignItems: "center", gap: 8 }}>
          Boekjaar
          <select value={jaar} onChange={(e) => setJaar(+e.target.value)} className="cs-invoer" style={{ width: 90, minWidth: 0, textAlign: "left" }}>
            {JAREN.map((j) => <option key={j}>{j}</option>)}
          </select>
        </label>
        <span style={{ flex: 1 }} />
        <button type="button" className={"cs-knop" + (voorbeeld ? " cs-vol" : "")} onClick={wissen}>{voorbeeld ? "Eigen cijfers invullen" : "Alles wissen"}</button>
        <button type="button" className="cs-knop" disabled={bvs.length >= MAX_BVS} onClick={() => { setBvs((o) => [...o, { naam: `Werk BV ${o.length}` }]); setTab(bvs.length); }}>BV toevoegen</button>
      </div>

      <div className="cs-tabs" role="group" aria-label="Kies welke cijfers u ziet">
        {[...namen, "Groep"].map((n, i) => (
          <button key={i} type="button" className={"cs-knop" + (tabNu === i ? " cs-vol" : "")} aria-pressed={tabNu === i} onClick={() => setTab(i)}>{n}</button>
        ))}
      </div>

      <div className="cs-wrap">
        <table className="cs-tabel">
          <thead>
            <tr>
              <th className="cs-label" style={{ fontSize: 12, color: "var(--text-sec)" }}>Bedragen in euro&apos;s</th>
              {bvs.map((bv, i) => (
                <th key={i} className={actief(i)} style={{ verticalAlign: "top", paddingTop: 14 }}>
                  <input className="cs-invoer cs-naam" value={bv.naam} maxLength={40} aria-label={`Naam van BV ${i + 1}`} {...overtypen} onChange={(e) => zet(i, "naam", e.target.value)} />
                  <div style={{ fontSize: 11, fontWeight: 400, color: "var(--text-sec)", textAlign: "left", marginTop: 4 }}>
                    {i === 0 ? "Moedermaatschappij" : bvs.length > 2 ? <button type="button" onClick={() => verwijder(i)} aria-label={`${namen[i]} verwijderen`} style={{ font: "inherit", border: "none", background: "none", padding: "2px 0", textDecoration: "underline", color: "inherit", cursor: "pointer" }}>Verwijderen</button> : "Dochter"}
                  </div>
                </th>
              ))}
              <th className={actief(bvs.length)} style={{ verticalAlign: "top", paddingTop: 24, fontWeight: 500, color: "var(--text-sec)" }}>Weggestreept</th>
              <th className={actief(bvs.length) + " cs-groep"} style={{ verticalAlign: "top", paddingTop: 24 }}>Groep</th>
            </tr>
          </thead>
          <tbody>{BALANS.map(rij)}{RESULTAAT.map(rij)}</tbody>
        </table>
      </div>

      <div aria-live="polite">
        {blokkades.map((m) => <div key={m} style={{ marginTop: 12, padding: "12px 16px", borderRadius: 8, background: "var(--danger-bg)", color: "var(--danger)", fontSize: 13, lineHeight: 1.6 }}>{m}</div>)}
        {meldingen.map((m) => <div key={m} style={{ marginTop: 12, padding: "12px 16px", borderRadius: 8, background: "var(--warn-bg)", border: "1px solid var(--warn-border)", color: "var(--warn)", fontSize: 13, lineHeight: 1.6 }}>{m}</div>)}
        {r && r.fee.omzet > 0 && r.fee.gelijk && !r.fee.zelfde.length && <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 8, background: "var(--success-bg)", color: "var(--success)", fontSize: 13, lineHeight: 1.6 }}>✓ De managementfee en andere onderlinge omzet sluiten aan: {eur(r.fee.omzet)} staat bij de ene BV in de omzet en bij de andere in de kosten.</div>}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginTop: 28, alignItems: "flex-start" }}>
        <div style={{ ...kaart, flex: "1.4 1 480px", maxWidth: "100%", border: "2px solid var(--primary)" }}>
          <h2 style={h2}>Uitkomst voor de groep, {jaar}</h2>
          {klaar ? (
            <>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead><tr>
                    <td />
                    <th scope="col" style={{ textAlign: "right", padding: "6px 0", fontWeight: 500, color: "var(--text-sec)" }}>Geconsolideerd</th>
                    {d && <th scope="col" style={{ textAlign: "right", padding: "6px 0 6px 12px", fontWeight: 500, color: "var(--text-sec)" }}>Na aftrek RC DGA</th>}
                  </tr></thead>
                  <tbody>
                    {kern.map(([l, x, z], i) => {
                      const sterk = i === 2 || i === 5;
                      return (
                        <tr key={l} style={{ borderTop: "1px solid var(--border-light)", fontWeight: sterk ? 600 : 400 }}>
                          <th scope="row" style={{ textAlign: "left", padding: "9px 0", fontWeight: "inherit", color: sterk ? "var(--text)" : "var(--text-sec)" }}>{l}</th>
                          <td style={{ textAlign: "right", padding: "9px 0" }}>{x}{oordeel(i, b)}</td>
                          {d && <td style={{ textAlign: "right", padding: "9px 0 9px 12px" }}>{z}{oordeel(i, d)}</td>}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
                {[["Resultaat voor belasting", r.cons.voor], ["Resultaat na belasting", r.cons.na]].map(([l, n]) => (
                  <div key={l} style={{ flex: "1 1 180px", padding: "14px 18px", borderRadius: "var(--radius)", background: "var(--primary)", color: "#fff" }}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{l}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{eur(n)}</div>
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ fontSize: 14, color: "var(--text-sec)", lineHeight: 1.6 }}>De uitkomst verschijnt zodra de meldingen hierboven zijn opgelost.</p>}
          <button type="button" className="cs-knop cs-vol" disabled={!klaar || pdf === "bezig"} onClick={download} style={{ width: "100%", marginTop: 16, padding: 14 }}>{pdf === "bezig" ? "PDF wordt gemaakt" : "PDF downloaden"}</button>
          {pdf === "fout" && <p role="alert" style={{ fontSize: 13, color: "var(--danger)", marginTop: 8 }}>De PDF kon niet worden gemaakt. Ververs de pagina niet, want dan raakt u uw cijfers kwijt. Probeer het nog een keer.</p>}
        </div>

        <div style={{ ...kaart, flex: "1 1 320px", maxWidth: "100%" }}>
          <h2 style={h2}>Zo rekent de tool</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>
            <li style={{ marginBottom: 6 }}>De tool gaat ervan uit dat alle dochters voor 100% van de groep zijn en hetzelfde boekjaar hebben.</li>
            <li style={{ marginBottom: 6 }}>De boekwaarde van deelnemingen valt weg tegen het eigen vermogen van de dochters.</li>
            <li style={{ marginBottom: 6 }}>Heeft een dochter een negatief eigen vermogen en staat daarvoor een voorziening bij de moeder? Vul die dan met een minteken in bij de deelnemingen, en niet bij de voorzieningen.</li>
            <li style={{ marginBottom: 6 }}>Rente tussen eigen BV&apos;s valt vanzelf weg, omdat die bij de ene BV een last is en bij de andere een bate.</li>
            <li style={{ marginBottom: 6 }}>De rekening-courant DGA gaat in de tweede kolom volledig van het eigen vermogen en de vlottende activa af. In de <Link href="/toetsinkomen-dga" style={{ color: "var(--primary)", textDecoration: "underline" }}>berekening van uw toetsinkomen als DGA</Link> blijft de eerste € 17.500 buiten die correctie. Gebruik daar de cijfers uit de eerste kolom.</li>
            <li style={{ marginBottom: 6 }}>Winst op voorraden die BV&apos;s aan elkaar hebben verkocht, wordt niet gecorrigeerd.</li>
            <li>De uitkomst is indicatief en vervangt geen jaarrekening van een accountant.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
