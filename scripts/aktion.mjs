// Advents-Rabatt (Owner-Entscheid Maurice 30.11.2026): gemeinsame Quelle für Startseite, Leistungs-Hubs und Anzeigen-Landingpages.
// Daten: data/copy/lp.json, Root „aktion“ (bis, badge, karte_titel, karte_bedingung = Entrümpelung, bedingung_allgemein, bedingung_hecke, hecke_zusatz, text).
// Ende doppelt abgesichert: Build-Zeit (aktionAktiv, Europe/Berlin, bis 23:59:59) und Laufzeit (jedes Element trägt data-bis und entfernt sich selbst).
// SIM_NOW (ISO-Zeitstempel) simuliert „jetzt“ für Build und Abnahme, z. B. SIM_NOW=2026-12-25T00:00:00+01:00 (scripts/advent-ablauf-test.mjs).
import fs from 'fs';

export const jetzt = () => (process.env.SIM_NOW ? new Date(process.env.SIM_NOW).getTime() : Date.now());
export const endeMs = bis => new Date(bis + 'T23:59:59+01:00').getTime();   // 24.12. liegt in der Winterzeit (MEZ, +01:00)
export const aktionAktiv = a => !!(a && a.bis) && jetzt() <= endeMs(a.bis);

// Root-Aktion + optionaler LP-Override (lps[].aktion als Objekt überschreibt einzelne Felder, z. B. karte_bedingung); false = keine Karte.
// variante:'hecke' setzt karte_bedingung aus root.bedingung_hecke (eine Quelle für den Wortlaut „Abfuhr inklusive“).
export const aktionVon = (root, lpAktion) => {
  if (lpAktion === false) return null;
  if (!lpAktion || typeof lpAktion !== 'object') return root;
  const { variante, ...rest } = lpAktion;
  return { ...root, ...(variante === 'hecke' ? { karte_bedingung: root.bedingung_hecke } : {}), ...rest };
};

const root = () => { try { return JSON.parse(fs.readFileSync('data/copy/lp.json', 'utf8')).aktion || null; } catch { return null; } };

// Laufzeit-Abbau: das Skript steht im Element selbst und entfernt das Elternelement nach Ablauf.
const SELBST_ENTFERNEN = `<script>(function(){var s=document.currentScript,p=s&&s.parentNode;if(p&&Date.now()>new Date(p.getAttribute('data-bis')+'T23:59:59+01:00').getTime())p.remove()})();</script>`;

// CSS steckt im Element (verschwindet mit ihm, ändert site.css und damit den Cache-Hash aller Seiten nicht). Nur Tokens aus tokens.css.
const CSS = `<style>
.advent{background:var(--green-d);color:var(--dark-text2)}
.advent .advent-badge{flex:0 0 auto;display:grid;place-items:center;border-radius:50%;background:var(--green-deep);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18);color:var(--dark-text1);font-family:var(--font-display);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.advent a:not(.btn){color:var(--dark-text1)}
.advent-home{padding:26px 0 30px}
.advent-home .advent-in{display:grid;grid-template-columns:auto 1fr;gap:16px 18px;align-items:center}
.advent-home .advent-badge{width:68px;height:68px;font-size:21px}
.advent-home h2{margin:0;font-size:clamp(22px,5.6vw,32px);line-height:1.15;letter-spacing:-.015em;text-wrap:balance}
.advent-home .advent-txt{grid-column:1/-1;display:grid;gap:6px}
.advent-home .advent-txt p{margin:0;font-size:16px;line-height:1.45}
.advent-home .advent-txt .advent-fine{font-size:14px;line-height:1.4}
.advent-home .advent-bed{color:var(--dark-text1);font-weight:600}
.advent-home .advent-cta{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px}
.advent-home .advent-cta .btn{flex:1 1 100%;justify-content:center;white-space:nowrap}
.advent-home .advent-cta .btn-line{border-color:rgba(255,255,255,.55);color:var(--dark-text1)}
.advent-home .advent-cta .btn-line:hover{background:#fff;color:var(--green-deep);border-color:#fff}
@media(min-width:760px){
.advent-home{padding:34px 0}
.advent-home .advent-in{grid-template-columns:auto minmax(0,1fr) auto;gap:6px 28px}
.advent-home .advent-badge{width:88px;height:88px;font-size:27px;grid-row:1/3}
.advent-home .advent-txt{grid-column:2}
.advent-home .advent-cta{grid-column:3;grid-row:1/3;flex-direction:column;align-items:stretch}
.advent-home .advent-cta .btn{flex:0 0 auto}
}
.advent-leiste{padding:12px 0}
.advent-leiste .advent-in{display:flex;align-items:center;gap:14px}
.advent-leiste .advent-badge{width:46px;height:46px;font-size:15px}
.advent-leiste p{margin:0;display:grid;gap:2px;flex:1 1 auto;min-width:0}
.advent-leiste b{color:var(--dark-text1);font-size:16px;line-height:1.3;text-wrap:balance}
.advent-leiste p span{font-size:14px;line-height:1.35}
.advent-leiste .advent-kurz{display:none}
.advent-leiste small{font-size:13px;line-height:1.35}
.advent-leiste .advent-go{display:inline-flex;align-items:center;min-height:44px;flex:0 0 auto;font-weight:600;font-size:15px;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
@media(max-width:600px){.advent-leiste.advent-streifen .advent-in{flex-wrap:nowrap;gap:12px}.advent-leiste.advent-streifen p{flex:1 1 auto}.advent-streifen p span{display:none}.advent-leiste.advent-streifen p .advent-kurz{display:block;font-size:14px;white-space:nowrap}.advent-streifen .advent-badge{width:42px;height:42px;font-size:14px}.advent-streifen b{font-size:15px}.advent-leiste.advent-streifen .advent-go{margin-left:0;font-size:14px}.advent-leiste .advent-in{flex-wrap:wrap}.advent-leiste p{flex-basis:calc(100% - 62px)}.advent-leiste .advent-go{margin-left:60px}}
</style>`;


// Startseite: Band direkt unter dem Hero. Badge, Titel, Bedingung, Hecke-Zusatzzeile, zwei Wege (Heckenschnitt-Seite, Anruf).
export function adventBand({ esc, tel, telDisp }) {
  const a = root();
  if (!aktionAktiv(a)) return '';
  const titel = esc(a.karte_titel).replace('Festpreis', '<em>Festpreis</em>');
  return `<section class="advent advent-home zone-dark" id="advent" data-bis="${esc(a.bis)}" aria-label="${esc(a.name)}">${CSS}<div class="wrap"><div class="advent-in"><span class="advent-badge" aria-hidden="true">${esc(a.badge)}</span><h2 class="serif">${titel}</h2><div class="advent-txt"><p class="advent-bed">${esc(a.bedingung_allgemein)}</p><p>${esc(a.hecke_zusatz)}</p><p class="advent-fine">${esc(a.ausnahme)}</p></div><div class="advent-cta"><a class="btn btn-acc" href="/heckenschnitt/">Heckenschnitt ansehen</a><a class="btn btn-line" href="tel:${esc(tel)}">Anrufen: ${esc(telDisp)}</a></div></div></div>${SELBST_ENTFERNEN}</section>`;
}

// Leistungs-Hubs: schmale Leiste. variante: 'hecke' | 'entruempelung' | sonst allgemein.
// opt.streifen: Startseiten-Streifen über dem Hero (ohne Ausnahme-Satz, Link springt zum Band #advent).
export function adventLeiste({ esc, variante, streifen = false }) {
  const a = root();
  if (!aktionAktiv(a)) return '';
  const bed = variante === 'hecke' ? a.bedingung_hecke : variante === 'entruempelung' ? a.karte_bedingung : a.bedingung_allgemein;
  return `<section class="advent advent-leiste${streifen ? ' advent-streifen' : ''} zone-dark" data-bis="${esc(a.bis)}" aria-label="${esc(a.name)}">${CSS}<div class="wrap"><div class="advent-in"><span class="advent-badge" aria-hidden="true">${esc(a.badge)}</span><p><b>${esc(a.karte_titel)}</b><span>${esc(bed)}</span>${streifen ? `<span class="advent-kurz">bis ${esc(a.bis.slice(8))}.${esc(a.bis.slice(5, 7))}.</span>` : `<small>${esc(a.ausnahme)}</small>`}</p><a class="advent-go" href="${streifen ? '#advent' : '/kontakt/#anfrage'}">${streifen ? 'Mehr dazu' : 'Festpreis anfragen'}</a></div></div>${SELBST_ENTFERNEN}</section>`;
}
