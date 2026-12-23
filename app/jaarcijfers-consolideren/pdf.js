import { BALANS, RESULTAAT } from "./bereken";

/* De standaardletter van jsPDF kent geen lang minteken, dus een gewoon streepje. */
const eur = (n) => { const a = Math.round(n); return (a < 0 ? "- " : "") + "€ " + Math.abs(a).toLocaleString("nl-NL"); };
const getal = (n) => { const a = Math.round(n); return a === 0 ? "-" : (a < 0 ? "-" : "") + Math.abs(a).toLocaleString("nl-NL"); };
const GROEN = [26, 86, 50], TEKST = [17, 24, 39], GRIJS = [107, 114, 128];

/* Gegevens gaan niet naar een server: het bestand wordt in de browser gemaakt. */
export async function maakPdf({ groep, jaar, namen, r, meldingen, kern, voorbeeld }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const M = 18;
  let y = 22;

  const kop = (t) => {
    if (y > doc.internal.pageSize.getHeight() - 45) { doc.addPage(); y = 22; }
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(...GROEN).text(t, M, y);
    y += 3;
  };
  const alinea = (t) => {
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...GRIJS);
    const regels = doc.splitTextToSize(t, doc.internal.pageSize.getWidth() - 2 * M);
    if (y + regels.length * 4.2 > doc.internal.pageSize.getHeight() - 20) { doc.addPage(); y = 22; }
    doc.text(regels, M, y);
    y += regels.length * 4.2 + 2;
  };
  const tabel = (body, opties = {}) => {
    const kolommen = body[0].cells.length;
    autoTable(doc, {
      startY: y, margin: { left: M, right: M, bottom: 20 }, theme: "plain",
      head: opties.head && [opties.head],
      body: body.map((b) => b.cells),
      styles: { font: "helvetica", fontSize: opties.klein || 9.5, cellPadding: { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 }, textColor: TEKST, lineColor: [229, 231, 235] },
      headStyles: { textColor: GRIJS, fontStyle: "bold", lineWidth: { bottom: 0.3 } },
      columnStyles: Object.fromEntries(Array.from({ length: kolommen - 1 }, (_, i) => [i + 1, { halign: "right" }])),
      didParseCell: (d) => {
        if (d.section === "head") { if (d.column.index) d.cell.styles.halign = "right"; return; }
        const b = body[d.row.index];
        d.cell.styles.lineWidth = { bottom: 0.1 };
        if (b.vet) { d.cell.styles.fontStyle = "bold"; d.cell.styles.fillColor = [232, 245, 238]; }
        if (b.kop) { d.cell.styles.fontStyle = "bold"; d.cell.styles.textColor = GROEN; }
      },
    });
    y = doc.lastAutoTable.finalY + 9;
  };

  doc.setFont("helvetica", "bold").setFontSize(19).setTextColor(...TEKST);
  const titel = doc.splitTextToSize(groep, 174);
  doc.text(titel, M, y);
  y += titel.length * 8;
  doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(...GRIJS)
    .text(`Geconsolideerd overzicht jaarcijfers, boekjaar ${jaar}`, M, y);
  y += 6;
  alinea(`Vennootschappen: ${namen.join(", ")}`);
  if (voorbeeld) alinea("Let op: dit overzicht is gemaakt met de voorbeeldcijfers van de rekentool.");
  y += 4;

  const c = r.cons;
  kop("Kerncijfers");
  tabel(kern.map((k) => ({ cells: r.dga ? k : k.slice(0, 2) })), { head: r.dga ? ["", "Geconsolideerd", "Na aftrek RC DGA"] : ["", "Geconsolideerd"] });

  const regel = (label, n) => ({ cells: [label, eur(n)] });
  const vet = (label, n) => ({ cells: [label, eur(n)], vet: true });
  kop("Geconsolideerde balans");
  tabel([
    regel("Vaste activa", c.vast), regel("Vlottende activa", c.vlottend), vet("Totaal activa", c.activa),
    regel("Eigen vermogen", c.ev), regel("Voorzieningen", c.voorz), regel("Langlopende schulden", c.lang),
    regel("Kortlopende schulden", r.basis.kort), vet("Totaal passiva", c.passiva),
  ]);
  kop("Geconsolideerde winst-en-verliesrekening");
  tabel([
    regel("Omzet", c.omzet), regel("Bedrijfskosten", -c.kosten), vet("Bedrijfsresultaat", c.bedrijf),
    regel("Financiële baten en lasten", c.finres), vet("Resultaat voor belasting", c.voor),
    regel("Vennootschapsbelasting", -c.vpb), vet("Resultaat na belasting", c.na),
  ]);
  kop("Weggestreepte onderlinge posten");
  tabel([
    regel("Deelnemingen tegen eigen vermogen", -r.elim.deel),
    regel("Onderlinge vorderingen en schulden", -r.elim.groepV),
    regel("Onderlinge omzet en kosten", -r.elim.omzet),
    regel("Resultaat uit deelnemingen", -r.elim.resdeel),
  ]);
  if (meldingen.length) {
    kop("Aandachtspunten");
    y += 3;
    meldingen.forEach((m) => alinea(m));
  }

  doc.addPage("a4", "landscape");
  y = 20;
  const staat = (regels) => regels.map((g) => g.kop
    ? { cells: [g.kop, ...namen.map(() => ""), "", ""], kop: true }
    : { cells: [(g.waarvan ? "   " : "") + g.label, ...r.per.map((p) => getal(p[g.k])), g.waarvan ? "" : getal(r.elim[g.k]), g.waarvan ? "" : getal(c[g.k])], vet: g.som });
  const head = ["Bedragen in euro's", ...namen, "Weggestreept", "Groep"];
  const klein = namen.length > 4 ? 7 : 8;
  kop("Cijfers per vennootschap: balans");
  tabel(staat(BALANS), { head, klein });
  doc.addPage("a4", "landscape");
  y = 20;
  kop("Cijfers per vennootschap: winst en verlies");
  tabel(staat(RESULTAAT), { head, klein });
  alinea("Dit overzicht is gemaakt met de rekentool op zakelijkinkomenberekenen.nl, op basis van cijfers die de gebruiker zelf heeft ingevuld. Het is geen jaarrekening en niet gecontroleerd door een accountant. Uitgangspunt is dat alle dochters voor 100% eigendom zijn. Geldverstrekkers kunnen aanvullende stukken vragen of andere correcties toepassen.");

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    const b = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...GRIJS);
    doc.text("zakelijkinkomenberekenen.nl, indicatief en niet gecontroleerd", M, h - 10);
    doc.text(`${i} / ${n}`, b - M, h - 10, { align: "right" });
  }
  doc.save(`geconsolideerd-overzicht-${jaar}.pdf`);
}
