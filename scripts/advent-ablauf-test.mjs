// Ablauf-Test Advents-Rabatt: baut in einer Wegwerf-Kopie (os.tmpdir, die echte website/ bleibt unberührt) mit simuliertem Datum (SIM_NOW).
//   1) 24.12.2026 23:59:59 (Europe/Berlin): Aktion überall da, wo sie hingehört (Startseite, Leistungs-Hubs, 14 Anzeigen-LPs), Wortlaut stimmt.
//   2) 25.12.2026 00:00:00: KEIN Aktions-Markup mehr im Build (class="advent", class="lp-aktion"), accept-lp grün. Der Winter-Block der Startseite bleibt (eigenes data-bis = Ende Februar).
//   3) Laufzeit: das Selbst-Entfernen-Skript steckt in jedem Element, und die Zeitgrenze im Skript = Build-Grenze.
// Aufruf: node scripts/advent-ablauf-test.mjs   (Exit 1 bei Fehlern)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const lpJson = JSON.parse(fs.readFileSync(path.join(REPO, 'data/copy/lp.json'), 'utf8'));
const A = lpJson.aktion;
let fehler = 0;
const check = (n, ok) => { console.log(`${ok ? '✓' : '✗'} ${n}`); if (!ok) fehler++; };

function baue(simNow) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'advent-'));
  for (const d of ['data', 'assets', 'scripts', 'docs', '_src4k']) if (fs.existsSync(path.join(REPO, d))) fs.cpSync(path.join(REPO, d), path.join(tmp, d), { recursive: true });
  for (const f of ['vercel.json']) if (fs.existsSync(path.join(REPO, f))) fs.copyFileSync(path.join(REPO, f), path.join(tmp, f));
  execFileSync('node', ['scripts/generate.mjs'], { cwd: tmp, env: { ...process.env, SIM_NOW: simNow }, stdio: 'pipe' });
  return tmp;
}
const lies = (tmp, rel) => fs.readFileSync(path.join(tmp, 'website', rel, 'index.html'), 'utf8');
const alle = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(path.join(dir, e.name)) : (e.name.endsWith('.html') ? [path.join(dir, e.name)] : []));
const MARKUP = /class="advent[ "]|class="lp-aktion"/;

// --- 1) Letzte Sekunde: Aktion da
const ende = A.bis + 'T23:59:59+01:00';
const t1 = baue(ende);
const home = lies(t1, '');
// Startseite seit Umbau 30.11.2026 (Variante A): Streifen unter dem Header + Kasten im Winter-Block (#saison), kein Band mehr.
const saisonHome = (home.match(/<section class="sec section-alt" id="saison"[\s\S]*?<\/section>/) || [''])[0];
check('24.12. 23:59:59: Startseite zeigt den Streifen (ganze Fläche ein Link auf #advent)', /<section class="advent advent-streifen[^>]*data-bis="/.test(home) && /<a class="as-in" href="#advent">/.test(home));
check('24.12. 23:59:59: Startseite zeigt den Kasten im Winter-Block, kein Band mehr unter dem Hero', /<aside class="advent advent-home advent-kasten[^>]*id="advent"[^>]*data-bis="/.test(saisonHome) && (home.match(/id="advent"/g) || []).length === 1 && !/<section class="advent advent-home/.test(home));
check('Aktion ist keine eigene Überschrift (kein h2/h3 im Streifen oder Kasten)', !/<(section|aside) class="advent [^>]*>(?:(?!<\/(?:section|aside)>)[\s\S])*<h[1-6]/.test(home));
const homeText = home.replace(/<[^>]+>/g, '');
const kastenText = (saisonHome.match(/<aside class="advent [\s\S]*?<\/aside>/) || [''])[0].replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
for (const k of ['karte_titel', 'bedingung_allgemein', 'ausnahme']) check(`Kasten nennt ${k} wörtlich`, kastenText.includes(A[k]));
const streifenText = (home.match(/<section class="advent advent-streifen[\s\S]*?<\/section>/) || [''])[0].replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
for (const k of ['karte_titel', 'bedingung_allgemein']) check(`Streifen nennt ${k} wörtlich`, streifenText.includes(A[k]));
check('Winter-Block nennt die Hecken-Frist selbst (ersetzt den Hecke-Satz der Aktion) und verlinkt die drei Leistungen', /bis Ende Februar erlaubt/.test(saisonHome) && ['/hecke-zurueckschneiden/', '/baumschnitt/', '/entruempelung/'].every(u => saisonHome.includes(`href="${u}"`)));
check('Kasten: Badge, Weg „Festpreis anfragen“ (/kontakt/#anfrage), Telefon 03322 5078450', saisonHome.includes(`>${A.badge}<`) && saisonHome.includes('href="/kontakt/#anfrage">Festpreis anfragen') && saisonHome.includes('Anrufen: 03322 5078450'));
check('Zahl mit geschütztem Leerzeichen (15 %)', home.includes('15 %') && !/15 % auf den Festpreis/.test(home));
check('Wortlaut Titel/Bedingung hat kein Gedankenstrich-Ersatz und keine Aufschläge („nur für kurze Zeit“, „solange der Vorrat“)', !/nur für kurze Zeit|solange der Vorrat/i.test(home));
const hubs = { heckenschnitt: A.bedingung_hecke, 'hecke-zurueckschneiden': A.bedingung_hecke, heckenentfernung: A.bedingung_hecke, entruempelung: A.karte_bedingung, haushaltsaufloesung: A.karte_bedingung, baumschnitt: A.bedingung_allgemein };
for (const [s, bed] of Object.entries(hubs)) {
  const h = lies(t1, s);
  check(`Hub /${s}/: Leiste mit Titel, Bedingung und Ausnahme-Satz`, /class="advent advent-leiste/.test(h) && h.includes(A.karte_titel) && h.includes(bed) && h.includes(A.ausnahme));
}
for (const s of ['winterdienst', 'gartenpflege', 'objektbetreuung', 'unterhaltsreinigung', 'hausmeisterservice', 'gebaeudereinigung', 'dachrinnenreinigung']) check(`Dauer-/Partner-/B2B-Hub /${s}/: keine Aktion`, !MARKUP.test(lies(t1, s)));
const lps = (lpJson.lps || []).filter(l => l.aktion !== false).map(l => l.slug);   // aktion:false = bewusst ohne Karte (Nachlass, Haus)
const lpsOhne = (lpJson.lps || []).filter(l => l.aktion === false).map(l => l.slug);
check(`${lpsOhne.length} Anzeigen-LPs mit aktion:false tragen keine Aktionskarte (${lpsOhne.join(', ')})`, lpsOhne.every(s => !/class="lp-aktion"/.test(lies(t1, `lp/${s}`))));
let lpOk = 0; for (const s of lps) { const h = lies(t1, `lp/${s}`); const n = (h.match(/class="lp-aktion"/g) || []).length; if (s === 'gewerbe-entruempelung' ? n === 0 : (n === 2 && h.includes(A.karte_titel) && h.includes(`data-bis="${A.bis}"`))) lpOk++; }
check(`${lps.length} Anzeigen-LPs: je zwei Aktionskarten (Hero nach dem Formular + #preise) mit Titel und data-bis, B2B-LP gewerbe-entruempelung ohne (${lpOk})`, lpOk === lps.length);
check('Hecke-LP nennt „Abfuhr inklusive“, Entrümpelungs-LP den Entsorgungs-Zusatz', lies(t1, 'lp/heckenschnitt').includes(A.bedingung_hecke) && lies(t1, 'lp/wohnungsaufloesung').includes(A.karte_bedingung));
const skripte = [home, lies(t1, 'heckenschnitt'), lies(t1, 'lp/heckenschnitt')].every(h => h.includes("'T23:59:59+01:00'"));
check('Laufzeit-Skript (Zeitgrenze 23:59:59+01:00) in Startseite, Hub und LP', skripte);
fs.rmSync(t1, { recursive: true, force: true });

// --- 2) Eine Sekunde später: nichts mehr
const t2 = baue('2026-12-25T00:00:00+01:00');
const treffer = alle(path.join(t2, 'website')).filter(f => MARKUP.test(fs.readFileSync(f, 'utf8')));
check(`25.12. 00:00: kein Aktions-Markup im Build (${treffer.length} Treffer${treffer.length ? ': ' + treffer.slice(0, 3).map(f => path.relative(t2, f)).join(', ') : ''})`, treffer.length === 0);
const home2 = lies(t2, '');
const saison2 = (home2.match(/<section class="sec section-alt" id="saison"[\s\S]*?<\/section>/) || [''])[0];
check('25.12. 00:00: Winter-Block bleibt ohne Aktion stehen (drei Arbeiten, eigener Abbau Ende Februar)', (saison2.match(/<a class="it /g) || []).length === 3 && /Winter im Havelland/.test(saison2) && /id="saison" data-bis="2027-02-28"/.test(saison2) && saison2.includes("'T23:59:59+01:00'"));
const sprachlich = alle(path.join(t2, 'website')).filter(f => fs.readFileSync(f, 'utf8').includes('Advents-Rabatt'));
check(`25.12. 00:00: „Advents-Rabatt“ steht auf keiner Seite (${sprachlich.length})`, sprachlich.length === 0);
try { execFileSync('node', [path.join(REPO, 'scripts/accept-lp.mjs')], { cwd: t2, env: { ...process.env, SIM_NOW: '2026-12-25T00:00:00+01:00' }, stdio: 'pipe' }); check('25.12. 00:00: accept-lp grün (erwartet keine Karte mehr)', true); }
catch (e) { check('25.12. 00:00: accept-lp grün (erwartet keine Karte mehr)', false); console.log(String(e.stdout).split('\n').filter(l => l.includes('✗')).slice(0, 5).join('\n')); }
fs.rmSync(t2, { recursive: true, force: true });

// --- 3) Gegenprobe: Browser-Skript entfernt das Element nach Ablauf (Logik 1:1 aus aktion.mjs gegen Date.now)
const skript = fs.readFileSync(path.join(REPO, 'scripts/aktion.mjs'), 'utf8').match(/SELBST_ENTFERNEN = `<script>\(function\(\)\{(.*?)\}\)\(\);<\/script>`/);
check('Selbst-Entfernen-Skript in aktion.mjs gefunden', !!skript);
if (skript) {
  const lauf = (jetztIso) => { let entfernt = false; const p = { getAttribute: () => A.bis, remove: () => { entfernt = true; } }; const doc = { currentScript: { parentNode: p } };
    new Function('document', 'Date', skript[1])(doc, class extends Date { static now() { return new Date(jetztIso).getTime(); } }); return entfernt; };
  check('Browser 24.12. 23:59:59 Berlin: Element bleibt', lauf('2026-12-24T23:59:59+01:00') === false);
  check('Browser 25.12. 00:00:00 Berlin: Element wird entfernt', lauf('2026-12-25T00:00:00+01:00') === true);
}
console.log(fehler ? `\nADVENT-ABLAUF ROT: ${fehler} Fehler` : '\nADVENT-ABLAUF GRÜN');
process.exit(fehler ? 1 : 0);
