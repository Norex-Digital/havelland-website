// Advents-Rabatt (Owner-Entscheid Maurice 30.11.2026): gemeinsame Quelle für Startseite, Leistungs-Hubs und Anzeigen-Landingpages.
// Daten: data/copy/lp.json, Root „aktion“ (bis, badge, karte_titel, karte_bedingung = Entrümpelung, bedingung_allgemein, bedingung_hecke, hecke_zusatz, text).
// Ende doppelt abgesichert: Build-Zeit (aktionAktiv, Europe/Berlin, bis 23:59:59) und Laufzeit (jedes Element trägt data-bis und entfernt sich selbst).
// SIM_NOW (ISO-Zeitstempel) simuliert „jetzt“ für Build und Abnahme, z. B. SIM_NOW=2026-12-25T00:00:00+01:00 (scripts/advent-ablauf-test.mjs).
// Startseite seit 30.11.2026 (Owner-Wahl Variante A): adventStreifen unter dem Header + adventKasten im Winter-Block (components.mjs saisonTeaser). Das frühere Band unter dem Hero gibt es nicht mehr.
// root.hecke_zusatz wird nicht mehr ausgegeben: Die Hecken-Frist steht im Winter-Block selbst (Punkt 01).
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
export const SELBST_ENTFERNEN = `<script>(function(){var s=document.currentScript,p=s&&s.parentNode;if(p&&Date.now()>new Date(p.getAttribute('data-bis')+'T23:59:59+01:00').getTime())p.remove()})();</script>`;

// CSS steckt im Element (verschwindet mit ihm, ändert site.css und damit den Cache-Hash aller Seiten nicht). Nur Tokens aus tokens.css.
// Dieses CSS gehört zur Leiste der Leistungs-Hubs und bleibt unverändert, damit die Hub-Seiten byteweise gleich bleiben. Die Regeln .advent-home und .advent-streifen darin sind seit dem Startseiten-Umbau ohne Wirkung (die Startseite bringt eigenes CSS mit, siehe unten); beim Abbau der Aktion mit entfernen.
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


// ---- Startseite ----
// Streifen unter dem Header: Hinweis im ersten Bildschirm. Die ganze Fläche ist der Link (Tippziel), Ziel ist der Kasten im Winter-Block.
// Mobil ohne Badge, damit Titel und Bedingung in je eine Zeile passen (393 px: 59 px hoch statt vorher 84 px).
const CSS_STREIFEN = `<style>
.advent-streifen{background:var(--green-d);color:var(--dark-text2)}
.advent-streifen .as-in{display:flex;align-items:center;gap:14px;min-height:56px;padding:12px 0;color:inherit;text-decoration:none}
.advent-streifen .advent-badge{flex:0 0 auto;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--green-deep);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18);color:var(--dark-text1);font-family:var(--font-display);font-weight:700;font-size:14.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.advent-streifen .as-txt{display:grid;gap:1px;flex:1 1 auto;min-width:0}
.advent-streifen b{color:var(--dark-text1);font-size:16px;line-height:1.3}
.advent-streifen .as-bed{font-size:14.5px;line-height:1.35}
.advent-streifen .as-go{flex:0 0 auto;color:var(--dark-text1);font-weight:600;font-size:15px;white-space:nowrap;text-decoration:underline;text-underline-offset:3px}
.advent-streifen .as-in:hover .as-go{text-decoration-thickness:2px}
@media(max-width:600px){.advent-streifen .as-in{gap:10px;padding:10px 0}.advent-streifen .advent-badge,.advent-streifen .as-go span{display:none}.advent-streifen b{font-size:15.5px}.advent-streifen .as-bed{font-size:13.5px}.advent-streifen .as-go{text-decoration:none;font-size:18px}}
@media(max-width:380px){.advent-streifen b{font-size:14.5px}.advent-streifen .as-bed{font-size:13px;text-wrap:balance}}
</style>`;
export function adventStreifen({ esc }) {
  const a = root();
  if (!aktionAktiv(a)) return '';
  return `<section class="advent advent-streifen zone-dark" data-bis="${esc(a.bis)}" aria-label="${esc(a.name)}">${CSS_STREIFEN}<div class="wrap"><a class="as-in" href="#advent"><span class="advent-badge" aria-hidden="true">${esc(a.badge)}</span><span class="as-txt"><b>${esc(a.karte_titel)}</b><span class="as-bed">${esc(a.bedingung_allgemein)}</span></span><span class="as-go"><span>Mehr dazu </span>→</span></a></div>${SELBST_ENTFERNEN}</section>`;
}

// Kasten im Winter-Block (Muster .fx-band der Hecken-Hubs: dunkler Kasten neben einer Liste). Kein h2/h3: Die befristete Aktion gehört nicht in die Überschriften-Gliederung.
// scroll-margin-top: feste Kopfzeile (75 px) + Luft; 22 px davon gleicht den Versatz der Einblendung (.rv) beim Sprung vom Streifen aus.
// Ein Linien-Button, kein zweiter Holz-Button (mobil steht die Fußleiste mit Anruf und WhatsApp im Bild, deshalb dort ohne Telefon-Link).
const CSS_KASTEN = `<style>
.advent-kasten{display:grid;gap:14px;border-radius:22px;padding:26px 22px 22px;scroll-margin-top:116px}
.advent-kasten .ak-kopf{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}
.advent-kasten .advent-badge{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--green);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2);color:var(--dark-text1);font-family:var(--font-display);font-weight:700;font-size:18px;font-variant-numeric:tabular-nums;white-space:nowrap}
.advent-kasten .ak-titel{margin:0;font-family:var(--font-display);font-weight:700;color:var(--dark-text1);font-size:22px;line-height:1.15;letter-spacing:-.012em;text-wrap:balance}
.advent-kasten .advent-nb{white-space:nowrap}
.advent-kasten .ak-bed{margin:0;color:var(--dark-text1);font-weight:600;font-size:17px;line-height:1.4;text-wrap:balance}
.advent-kasten .ak-fine{margin:0;font-size:15px;line-height:1.5}
.advent-kasten .ak-cta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px;margin-top:6px}
.advent-kasten .ak-cta .btn{flex:1 1 auto;white-space:nowrap;transition:background .2s,color .2s,transform var(--t-fast) var(--ease)}
.advent-kasten .ak-cta .btn:active{transform:scale(.96)}
.advent-kasten .ak-tel{display:none;align-items:center;min-height:44px;color:var(--dark-text1);font-weight:600;white-space:nowrap;text-decoration:underline;text-decoration-color:rgba(255,255,255,.45);text-underline-offset:4px;transition:text-decoration-color .2s}
.advent-kasten .ak-tel:hover{text-decoration-color:currentColor}
@media(min-width:900px){.advent-kasten{gap:16px;padding:34px 32px 30px}.advent-kasten .ak-kopf{gap:16px}.advent-kasten .advent-badge{width:76px;height:76px;font-size:23px}.advent-kasten .ak-titel{font-size:clamp(23px,2.3vw,28px)}.advent-kasten .ak-cta .btn{flex:0 0 auto}.advent-kasten .ak-tel{display:inline-flex}}
</style>`;
export function adventKasten({ esc, tel, telDisp }) {
  const a = root();
  if (!aktionAktiv(a)) return '';
  // „Advents-Rabatt:“ bricht nicht am Bindestrich um; der Wortlaut bleibt (Tags zählen nicht zum Text).
  const titel = esc(a.karte_titel).replace(esc(a.label), `<span class="advent-nb">${esc(a.label)}</span>`);
  return `<aside class="advent advent-home advent-kasten zone-deep rv" id="advent" data-bis="${esc(a.bis)}" aria-label="${esc(a.name)}">${CSS_KASTEN}<div class="ak-kopf"><span class="advent-badge" aria-hidden="true">${esc(a.badge)}</span><p class="ak-titel">${titel}</p></div><p class="ak-bed">${esc(a.bedingung_allgemein)}</p><p class="ak-fine">${esc(a.ausnahme)}</p><div class="ak-cta"><a class="btn btn-line" href="/kontakt/#anfrage">Festpreis anfragen</a><a class="ak-tel" href="tel:${esc(tel)}">Anrufen: ${esc(telDisp)}</a></div>${SELBST_ENTFERNEN}</aside>`;
}

// ---- Leistungs-Hubs ----
// Schmale Leiste unter dem Hub-Hero. variante: 'hecke' | 'entruempelung' | sonst allgemein.
export function adventLeiste({ esc, variante }) {
  const a = root();
  if (!aktionAktiv(a)) return '';
  const bed = variante === 'hecke' ? a.bedingung_hecke : variante === 'entruempelung' ? a.karte_bedingung : a.bedingung_allgemein;
  return `<section class="advent advent-leiste zone-dark" data-bis="${esc(a.bis)}" aria-label="${esc(a.name)}">${CSS}<div class="wrap"><div class="advent-in"><span class="advent-badge" aria-hidden="true">${esc(a.badge)}</span><p><b>${esc(a.karte_titel)}</b><span>${esc(bed)}</span><small>${esc(a.ausnahme)}</small></p><a class="advent-go" href="/kontakt/#anfrage">Festpreis anfragen</a></div></div>${SELBST_ENTFERNEN}</section>`;
}
