// WERK.E Jahresrückblick 2026: Fördermittel für unsere Kunden (2 Folien)
// Aufruf im Projektordner:  NODE_PATH=$(npm root -g) node build.js
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const Z = JSON.parse(fs.readFileSync("zahlen.json", "utf8"));

// Brand Book: Grün, Blau, Anthrazit. Gelb nur für Handlungsaufforderungen (hier keine).
const GREEN = "5DB55A", GREEN_LT = "B5DDB3", GREEN_BG = "E4F3E3", BLUE = "123A63", INK = "272425";
const WHITE = "FFFFFF", MUTE = "6B6869", LINE = "DDE3DC";
const F = "Calibri";

const de = (n, d = 0) => n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const mio = (n, d = 2) => de(n / 1e6, d) + " Mio. €";
const euro = (n) => (n >= 1e8 ? mio(n, 0) : n >= 1e7 ? mio(n, 1) : n >= 1e6 ? mio(n) : de(Math.round(n / 1000) * 1000) + " €");

const pres = new pptxgen();
pres.defineLayout({ name: "W", width: 13.333, height: 7.5 });
pres.layout = "W";
pres.title = "WERK.E Jahresrückblick 2026: Fördermittel für unsere Kunden";

function footer(s, nr, dark) {
  s.addText("WERK.E Energie-Effizienz-Beratung · Jahresrückblick · Dezember 2026", {
    x: 0.6, y: 7.02, w: 9, h: 0.3, fontFace: F, fontSize: 10, color: dark ? "A9A6A7" : MUTE, margin: 0 });
  s.addText(String(nr), { x: 12.1, y: 7.02, w: 0.65, h: 0.3, fontFace: F, fontSize: 10, color: dark ? "A9A6A7" : MUTE, align: "right", margin: 0 });
}

// ---------- Folie 1: Verlauf und Tabelle (hell) ----------
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  s.addText(`${Z.titelzeitraum}: ${de(Z.gesamt.summe / 1e6, 0)} Millionen Euro Fördermittel für unsere Kunden`, {
    x: 0.6, y: 0.42, w: 9.9, h: 0.75, fontFace: F, fontSize: 28, bold: true, color: INK, margin: 0, valign: "middle", fit: "shrink" });
  s.addImage({ path: "werke-logo.png", x: 10.83, y: 0.42, w: 1.9, h: 1.9 * 337 / 1004 });

  // Zwei kleine Balkendiagramme mit eigener Skala: Zuschüsse und Förderkredite
  const base = 5.0, hmax = 2.2;
  function chart(x0, w, title, key, dec, colHi, colLo) {
    s.addText(title, { x: x0, y: 1.5, w, h: 0.55, fontFace: F, fontSize: 13, bold: true, color: INK, margin: 0, valign: "top" });
    const n = Z.jahre.length, slot = w / n, bw = Math.min(0.72, slot * 0.74);
    const vmax = Math.max(...Z.jahre.map((j) => j[key]));
    Z.jahre.forEach((j, i) => {
      const h = Math.max(0.06, (j[key] / vmax) * hmax);
      const x = x0 + i * slot + (slot - bw) / 2;
      const last = i === n - 1;
      s.addShape(pres.shapes.RECTANGLE, { x, y: base - h, w: bw, h, fill: { color: last ? colHi : colLo }, line: { color: last ? colHi : colLo, width: 0 } });
      s.addText(de(j[key] / 1e6, dec), { x: x - 0.25, y: base - h - 0.42, w: bw + 0.5, h: 0.38, fontFace: F, fontSize: last ? 18 : 16, bold: true, color: INK, align: "center", valign: "bottom", margin: 0 });
      s.addText(j.jahr, { x: x - 0.25, y: base + 0.08, w: bw + 0.5, h: 0.3, fontFace: F, fontSize: 12, color: INK, align: "center", margin: 0 });
    });
    s.addShape(pres.shapes.LINE, { x: x0, y: base, w, h: 0, line: { color: "B9BDB8", width: 1 } });
  }
  chart(0.6, 2.65, "Zuschüsse, zugesagt, in Mio. €", "zuschuss", 2, GREEN, GREEN_LT);
  chart(3.55, 2.65, "Förderkredite, bestätigt, in Mio. €", "kredit", 1, BLUE, "A9BBCF");

  // Tabelle
  const a = Z.aktuell, g = Z.gesamt;
  const rows = [
    ["Fördermittel", mio(a.summe, 1), mio(g.summe, 1), true],
    ["Zuschüsse (BAFA)", euro(a.zuschuss), euro(g.zuschuss), false],
    ["Förderkredite (KfW)", euro(a.kredit.betrag), euro(g.kredit.betrag), false],
    ["Zuwendungsbescheide", de(a.zusagen), de(g.zusagen), false],
    ["KfW-Bestätigungen", de(a.kredit.n), de(g.kredit.n), false],
    ["Wohneinheiten (Kredit)", de(a.kredit.we), de(g.kredit.we), false],
  ];
  const tx = 6.55, c1 = 2.35, c2 = 1.95, c3 = 2.0, ty = 1.42, hh = 0.62;
  const rh = Math.min(0.72, 3.3 / rows.length);
  const th = hh + rows.length * rh + 0.12;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx + c1 + c2 + 0.05, y: ty, w: c3, h: th, rectRadius: 0.12, fill: { color: INK }, line: { color: INK, width: 0 } });
  s.addText(a.label, { x: tx + c1, y: ty, w: c2, h: hh, fontFace: F, fontSize: 15, bold: true, color: GREEN, align: "center", valign: "middle", margin: 0 });
  s.addText(g.label, { x: tx + c1 + c2 + 0.05, y: ty, w: c3, h: hh, fontFace: F, fontSize: 15, bold: true, color: WHITE, align: "center", valign: "middle", margin: 0 });
  rows.forEach((r, i) => {
    const y = ty + hh + i * rh;
    s.addShape(pres.shapes.LINE, { x: tx, y, w: c1 + c2, h: 0, line: { color: LINE, width: 1 } });
    s.addText(r[0], { x: tx + 0.05, y, w: c1, h: rh, fontFace: F, fontSize: 14, bold: true, color: INK, valign: "middle", margin: 0 });
    s.addText(r[1], { x: tx + c1, y, w: c2, h: rh, fontFace: F, fontSize: r[3] ? 19 : 14.5, bold: r[3], color: r[3] ? GREEN : INK, align: "center", valign: "middle", margin: 0 });
    s.addText(r[2], { x: tx + c1 + c2 + 0.05, y, w: c3, h: rh, fontFace: F, fontSize: r[3] ? 19 : 14.5, bold: r[3], color: r[3] ? GREEN : WHITE, align: "center", valign: "middle", margin: 0 });
  });

  // Aussage
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 5.56, w: 12.13, h: 0.74, rectRadius: 0.12, fill: { color: GREEN_BG }, line: { color: GREEN, width: 1 } });
  s.addText(Z.aussage, { x: 0.9, y: 5.56, w: 11.53, h: 0.74, fontFace: F, fontSize: 17, bold: true, color: BLUE, valign: "middle", margin: 0, fit: "shrink" });
  s.addText(Z.fussnote, { x: 0.6, y: 6.38, w: 12.13, h: 0.6, fontFace: F, fontSize: 9.5, color: MUTE, margin: 0, valign: "top" });
  footer(s, 1, false);
}

// ---------- Folie 2: Das Jahr in einer Zahl (dunkel) ----------
{
  const s = pres.addSlide();
  s.background = { color: INK };
  const a = Z.aktuell;
  s.addText(`2026: ${de(a.summe / 1e6, 0)} Millionen Euro Fördermittel für unsere Kunden`, {
    x: 0.6, y: 0.42, w: 9.9, h: 0.75, fontFace: F, fontSize: 28, bold: true, color: WHITE, margin: 0, valign: "middle", fit: "shrink" });
  s.addImage({ path: "werke-logo-white.png", x: 10.83, y: 0.44, w: 1.9, h: 1.9 * 186 / 547 });
  s.addText(mio(a.summe, 1), { x: 0.6, y: 1.3, w: 7.5, h: 1.3, fontFace: F, fontSize: 80, bold: true, color: GREEN, margin: 0, valign: "middle" });
  s.addText(`${mio(a.zuschuss, 1)} Zuschuss zugesagt und ${mio(a.kredit.betrag, 1)} Förderkredit bestätigt. Das sind rund ${de(Math.round(a.summe / Z.arbeitstage / 10000) * 10000)} € an jedem Arbeitstag.`, {
    x: 0.6, y: 2.62, w: 7.2, h: 0.8, fontFace: F, fontSize: 16, color: WHITE, margin: 0, valign: "top" });
  Z.kennzahlen.forEach((k, i) => {
    const y = 1.4 + i * 1.02;
    s.addText(k.wert, { x: 8.15, y, w: 1.75, h: 0.9, fontFace: F, fontSize: 42, bold: true, color: GREEN, margin: 0, valign: "middle", align: "right" });
    s.addText(k.text, { x: 10.1, y, w: 2.65, h: 0.9, fontFace: F, fontSize: 13, color: WHITE, margin: 0, valign: "middle" });
  });
  const cards = [
    [euro(a.em.betrag), "Einzelmaßnahmen", `Zuschuss, ${de(a.em.n)} Bescheide vom BAFA`],
    [euro(a.heizung.betrag), "Heizungstechnik", `Zuschuss, ${de(a.heizung.n)} Bescheide vom BAFA`],
    [euro(a.isfp.betrag), "Sanierungsfahrpläne", `Zuschuss, ${de(a.isfp.n)} Bescheide vom BAFA`],
    [euro(a.kredit.neubau.betrag), "Neubau", `Förderkredit für ${de(a.kredit.neubau.we)} Wohneinheiten`],
    [euro(a.kredit.sanierung.betrag), "Sanierung", `Förderkredit Effizienzhaus, ${de(a.kredit.sanierung.we)} Wohneinheiten`],
    [euro(a.gross.betrag), "davon Großprojekte", `${de(a.gross.n)} Vorhaben ab ${de(Z.gross_schwelle / 1e6)} Mio. € Fördermittel`],
  ];
  const gap = 0.25, cwd = (12.13 - gap * 2) / 3, ch = 1.08;
  cards.forEach((c, i) => {
    const x = 0.6 + (i % 3) * (cwd + gap), y = 3.55 + Math.floor(i / 3) * (ch + 0.17);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cwd, h: ch, rectRadius: 0.1, fill: { color: WHITE }, line: { color: WHITE, width: 0 } });
    s.addText(c[0], { x: x + 0.25, y, w: 1.75, h: ch, fontFace: F, fontSize: 21, bold: true, color: i < 3 ? GREEN : BLUE, margin: 0, valign: "middle", fit: "shrink" });
    s.addText(c[1], { x: x + 2.05, y: y + 0.2, w: cwd - 2.2, h: 0.36, fontFace: F, fontSize: 14, bold: true, color: INK, margin: 0, valign: "middle" });
    s.addText(c[2], { x: x + 2.05, y: y + 0.56, w: cwd - 2.2, h: 0.32, fontFace: F, fontSize: 11, color: MUTE, margin: 0, valign: "middle" });
  });
  s.addText("Geld, mit dem Häuser besser werden. Ihr habt es möglich gemacht.", {
    x: 0.6, y: 6.28, w: 12.13, h: 0.5, fontFace: F, fontSize: 18, bold: true, color: GREEN, margin: 0, valign: "middle" });
  footer(s, 2, true);
}

pres.writeFile({ fileName: "WERKE_Jahresrueckblick_2026_Foerdermittel.pptx" }).then((f) => console.log("geschrieben:", f));
