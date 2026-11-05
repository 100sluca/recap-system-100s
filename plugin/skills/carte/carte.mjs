#!/usr/bin/env node
// carte : dessine les cartes d'un projet, à l'habillage du système, avec deux moteurs.
//
//   node carte.mjs dessiner <type> <source.json> [--sortie <dossier>] [--repo-root <dépôt>] [--quality standard|showcase]
//   node carte.mjs habiller <entree.html> <sortie.html>
//   node carte.mjs plan <scan|describe|recent|build|refresh|status|open> <racine> [options du moteur]
//   node carte.mjs installer | maj | doctor
//
// Archify (MIT) dessine les cartes racontées (parcours, architecture, détail) : on lui donne
// un JSON préparé (preset editorial, langue fr), il valide, place, trace et vérifie dans un
// vrai navigateur. Floorplan (MIT) dessine le plan du code : tout le code scanné, chaque
// fichier décrit, les liens entre eux. Aucun moteur n'est jamais modifié : on pose
// l'habillage de theme/ sur les pages qu'ils produisent. Ils ne sont pas livrés avec le
// skill : ils sont clonés au premier usage (git) dans ~/.claude/recap-system-100s/, un
// dossier que les mises à jour du skill ne touchent pas. Le navigateur : Chrome, Chromium,
// Edge ou Brave.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { trouverNavigateur } from '../recap-system-100s/navigateur.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const MOTEURS = path.join(os.homedir(), '.claude', 'recap-system-100s');
const MOTEUR = path.join(MOTEURS, 'archify');
const ARCHIFY = path.join(MOTEUR, 'archify', 'bin', 'archify.mjs');
const THEME = path.join(ICI, 'theme');
const DEPOT = 'https://github.com/tt-a1i/archify.git';
// Floorplan : installé sur une version publiée ; « maj » passe à la dernière.
const PLAN = path.join(MOTEURS, 'floorplan');
const PLAN_SCRIPTS = path.join(PLAN, 'skills', 'floorplan', 'scripts');
const PLAN_DEPOT = 'https://github.com/haydenschmitty/floorplan.git';
const PLAN_VERSION = '0.6.3';
const PLAN_ETAPES = ['scan', 'describe', 'recent', 'build', 'refresh', 'status', 'open'];
// Ce que l'agent écrit (les noms, les descriptions, le travail récent, les parcours demandés) :
// Floorplan le garde hors de git dans floorplan/, on en tient une copie versionnée dans le récap.
const PLAN_SOURCES = ['architecture.json', 'descriptions', 'recent-work.json', 'custom-flows.json'];
// La copie à partager : sans le bilan de santé, qui dit où le code est fragile.
const PLAN_EXPORT = 'flows,notes,recent';
const TYPES = ['architecture', 'workflow', 'sequence', 'dataflow', 'lifecycle'];
const PRESET = 'editorial'; // la base que theme/100s.css habille
const POLICES = [
  ['Funnel Sans', 'funnel-sans.woff2', '300 800'],
  ['Funnel Display', 'funnel-display.woff2', '300 800'],
  ['Martian Mono', 'martian-mono.woff2', '100 800'],
  ['Geist Mono', 'geist-mono.woff2', '100 900'],
];

function arreter(message) {
  console.error(`carte : ${message}`);
  process.exit(1);
}

function options(args) {
  const opts = { libres: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) opts[args[i].slice(2)] = args[++i];
    else opts.libres.push(args[i]);
  }
  return opts;
}

function lireJson(fichier) {
  const texte = fs.readFileSync(fichier, 'utf8').replace(/^﻿/, '');
  try {
    return JSON.parse(texte);
  } catch (e) {
    arreter(`${fichier} n'est pas un JSON valide : ${e.message}`);
  }
}

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) arreter(`git ${args.join(' ')} a échoué :\n${r.stderr}`);
  return r.stdout.trim();
}

function versionMoteur() {
  try {
    return JSON.parse(fs.readFileSync(path.join(MOTEUR, 'archify', 'package.json'), 'utf8')).version;
  } catch {
    return null;
  }
}

function verifierMoteur() {
  if (!fs.existsSync(ARCHIFY)) arreter(`moteur absent (${ARCHIFY}). Lancer : node "${path.join(ICI, 'carte.mjs')}" installer`);
}

// ---------- habillage ----------

// Pose les polices, la feuille de style et, au besoin, un script de theme/ à la fin du <head>,
// à la place d'un habillage précédent : on peut habiller une page autant de fois qu'on veut.
function poser(html, feuille, script) {
  const polices = POLICES.map(([famille, fichier, poids]) => {
    const data = fs.readFileSync(path.join(THEME, 'fonts', fichier)).toString('base64');
    return `@font-face{font-family:'${famille}';font-weight:${poids};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2');}`;
  }).join('');
  const css = fs.readFileSync(path.join(THEME, feuille), 'utf8');
  const js = script ? `<script id="carte-100s-js">${fs.readFileSync(path.join(THEME, script), 'utf8')}</script>` : '';
  const sansAncien = html.replace(/<style id="carte-100s">[\s\S]*?<\/style>/, '').replace(/<script id="carte-100s-js">[\s\S]*?<\/script>/, '');
  return sansAncien.replace('</head>', () => `<style id="carte-100s">${polices}\n${css}</style>${js}</head>`);
}

function habiller(html) {
  const preset = (html.match(/<html[^>]*\sdata-preset="([^"]*)"/) || [])[1];
  if (preset !== PRESET) {
    arreter(`cette page a été rendue avec le preset « ${preset} ». L'habillage 100s se pose sur « ${PRESET} » : redessiner depuis le JSON avec « dessiner ».`);
  }
  if (!html.includes('</head>')) arreter('pas de </head> dans la page : ce n\'est pas une sortie Archify.');
  return poser(html, '100s.css');
}

function habillerPlan(fichier) {
  const html = fs.readFileSync(fichier, 'utf8');
  if (!html.includes('<script>window.FLOORPLAN = ') || !html.includes('</head>')) arreter(`${fichier} n'est pas une page Floorplan.`);
  fs.writeFileSync(fichier, poser(html, 'plan-100s.css', 'plan-fr.js'));
}

// ---------- commandes ----------

function dessiner(args) {
  const opts = options(args);
  const [type, source] = opts.libres;
  if (!TYPES.includes(type)) arreter(`type inconnu « ${type} ». Types : ${TYPES.join(', ')}.`);
  if (!source || !fs.existsSync(source)) arreter(`source introuvable : ${source}`);
  // Le moteur manque au premier dessin : on l'installe.
  if (!fs.existsSync(ARCHIFY)) installerArchify();
  verifierMoteur();

  const candidat = lireJson(source);
  const meta = (candidat.meta ??= {});
  const nom = path.basename(source).replace(/\.json$/i, '');
  if (meta.visual_preset && meta.visual_preset !== PRESET) {
    console.log(`(meta.visual_preset « ${meta.visual_preset} » remplacé par « ${PRESET} », la base de l'habillage 100s)`);
  }
  meta.visual_preset = PRESET;
  meta.locale ??= 'fr';
  if (meta.locale.startsWith('fr') && !meta.translations) {
    // Libellés de l'interface (boutons, menus, aide) en français, fournis par Archify.
    meta.translations = lireJson(path.join(MOTEUR, 'archify', 'examples', 'locales', 'fr.json'));
  }
  const qualite = opts.quality || meta.quality_profile || 'showcase';
  meta.quality_profile = qualite;
  meta.output = `${nom}.html`;

  const travail = fs.mkdtempSync(path.join(os.tmpdir(), `carte-${nom}-`));
  fs.writeFileSync(path.join(travail, 'candidate.json'), JSON.stringify(candidat, null, 2));
  const finalize = [ARCHIFY, 'finalize', type, 'candidate.json', meta.output, '--quality', qualite, '--json'];
  if (opts['repo-root']) finalize.push('--repo-root', path.resolve(opts['repo-root']));
  // Archify cherche Chrome ou Chromium ; on lui donne aussi Edge ou Brave s'il n'a que ceux-là.
  const env = { ...process.env };
  if (!env.ARCHIFY_CHROME) {
    const navigateur = trouverNavigateur();
    if (navigateur) env.ARCHIFY_CHROME = navigateur;
  }
  const r = spawnSync(process.execPath, finalize, { cwd: travail, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 });

  let recu = null;
  try {
    recu = JSON.parse(r.stdout.trim().split('\n').filter(Boolean).pop());
  } catch {
    // sortie non JSON : affichée telle quelle ci-dessous
  }
  if (r.status !== 0 || !recu?.ok) {
    console.error(`ÉCHEC de la vérification Archify (code ${r.status}). Corriger ${source} puis relancer.`);
    if (recu) {
      console.error(`Portes : ${JSON.stringify(recu.gates ?? {})}`);
      for (const d of recu.diagnostics ?? []) console.error(`- ${typeof d === 'string' ? d : JSON.stringify(d)}`);
      if (recu.evidence?.summaryReceipt) console.error(`Reçu détaillé : ${recu.evidence.summaryReceipt}`);
    } else {
      console.error((r.stdout || '') + (r.stderr || ''));
    }
    console.error(`Dossier de travail : ${travail}`);
    process.exit(1);
  }

  const sortie = path.resolve(opts.sortie || path.dirname(source));
  fs.mkdirSync(sortie, { recursive: true });
  const cible = path.join(sortie, `${nom}.html`);
  fs.writeFileSync(cible, habiller(fs.readFileSync(path.join(travail, meta.output), 'utf8')));

  console.log(`Carte prête : ${cible}`);
  console.log(`Type : ${type} · qualité ${qualite} · portes ${Object.entries(recu.gates).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  console.log(`Moteur Archify ${versionMoteur()} · reçus dans ${travail}`);
  if (recu.update?.noticeRequired) {
    console.log(`Mise à jour du moteur disponible : ${recu.update.installedVersion} → ${recu.update.availableVersion}. La proposer à l'utilisateur (node carte.mjs maj), ne pas l'installer sans son accord.`);
  }
}

function habillerFichier(args) {
  const [entree, sortie] = options(args).libres;
  if (!entree || !sortie) arreter('usage : node carte.mjs habiller <entree.html> <sortie.html>');
  fs.writeFileSync(sortie, habiller(fs.readFileSync(entree, 'utf8')));
  console.log(`Page habillée : ${path.resolve(sortie)}`);
}

// ---------- le plan du code (Floorplan) ----------

// Où ranger les cartes d'un projet : son récap s'il suit le système, sinon docs/carte/.
function dossierCartes(racine) {
  const recap = path.join(racine, '__recap-system-100s');
  return fs.existsSync(recap) ? path.join(recap, '4-archi') : path.join(racine, 'docs', 'carte');
}

// Recopie les sources du plan d'un dossier à l'autre ; une source qui n'existe plus disparaît aussi.
function copierSources(de, vers) {
  fs.mkdirSync(vers, { recursive: true });
  for (const nom of PLAN_SOURCES) {
    const cible = path.join(vers, nom);
    fs.rmSync(cible, { recursive: true, force: true });
    if (fs.existsSync(path.join(de, nom))) fs.cpSync(path.join(de, nom), cible, { recursive: true });
  }
}

function versionPlan() {
  const r = spawnSync('git', ['-C', PLAN, 'describe', '--tags', '--always'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim().replace(/^floorplan--v/, '') : null;
}

// Après chaque construction : le plan vivant habillé, sa copie à partager dans le récap (l'export
// reprend la page habillée), sa source versionnée et un reçu (le commit qu'il reflète, que l'état
// du récap compare au code).
function rangerPlan(racine) {
  const travail = path.join(racine, 'floorplan');
  habillerPlan(path.join(travail, 'index.html'));
  const rangement = dossierCartes(racine);
  const sources = path.join(rangement, 'plan');
  const page = path.join(rangement, 'plan.html');
  fs.mkdirSync(sources, { recursive: true });
  const r = spawnSync(process.execPath, [path.join(travail, 'serve.mjs'), '--export', page, '--include', PLAN_EXPORT], { encoding: 'utf8' });
  if (r.status !== 0) arreter(`l'export du plan a échoué :\n${r.stderr || r.stdout}`);
  copierSources(travail, sources);
  const graphe = lireJson(path.join(travail, 'graph.json'));
  const recu = {
    meta: { title: `Plan du code de ${graphe.project.name}`, engine: `floorplan ${versionPlan()}`, repository: { revision: graphe.meta.repos?.[0]?.head || '' } },
    construit: graphe.meta.generatedAt,
    fichiers: graphe.meta.counts.files,
    sante: graphe.health?.summary,
  };
  fs.writeFileSync(path.join(sources, 'plan.json'), `${JSON.stringify(recu, null, 2)}\n`);
  console.log(`\nPlan rangé : ${page} (la copie à partager, sans le bilan de santé)`);
  console.log(`Source versionnée et reçu : ${sources}`);
}

function plan(args) {
  const [etape, racineArg, ...reste] = args;
  if (!PLAN_ETAPES.includes(etape) || !racineArg) arreter(`usage : node carte.mjs plan <${PLAN_ETAPES.join('|')}> <racine du projet> [options du moteur]`);
  if (!fs.existsSync(PLAN_SCRIPTS)) installerPlan();
  const racine = path.resolve(racineArg);
  // Un clone neuf n'a que la copie versionnée : on la remet en place avant que le moteur la lise.
  const travail = path.join(racine, 'floorplan');
  const sources = path.join(dossierCartes(racine), 'plan');
  if (!fs.existsSync(path.join(travail, 'architecture.json')) && fs.existsSync(path.join(sources, 'architecture.json'))) {
    copierSources(sources, travail);
    console.log(`(sources du plan reprises de ${sources})`);
  }
  // « refresh » compare au dernier plan construit ; sans lui (clone neuf), on scanne et on construit
  // à partir de la source reprise.
  const neuf = etape === 'refresh' && !fs.existsSync(path.join(travail, 'graph.json')) && fs.existsSync(path.join(travail, 'architecture.json'));
  for (const e of neuf ? ['scan', 'build'] : [etape]) {
    const r = spawnSync(process.execPath, [path.join(PLAN_SCRIPTS, `${e}.mjs`), racine, ...(e === etape ? reste : [])], { cwd: racine, stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  if ((etape === 'build' || etape === 'refresh') && !reste.includes('--check') && fs.existsSync(path.join(travail, 'index.html'))) rangerPlan(racine);
}

// ---------- les moteurs ----------

function installerArchify() {
  if (fs.existsSync(path.join(MOTEUR, '.git'))) {
    console.log(`Moteur déjà installé (Archify ${versionMoteur()}). Pour le mettre à jour : node carte.mjs maj`);
    return;
  }
  fs.mkdirSync(MOTEURS, { recursive: true });
  console.log(`Installation du moteur Archify dans ${MOTEUR}…`);
  git(['clone', '--depth', '1', '--filter=blob:none', '--sparse', DEPOT, MOTEUR], MOTEURS);
  git(['sparse-checkout', 'set', 'archify'], MOTEUR);
  console.log(`Moteur installé : Archify ${versionMoteur()}`);
}

function installerPlan() {
  if (fs.existsSync(path.join(PLAN, '.git'))) {
    console.log(`Moteur du plan déjà installé (Floorplan ${versionPlan()}). Pour le mettre à jour : node carte.mjs maj`);
    return;
  }
  fs.mkdirSync(MOTEURS, { recursive: true });
  console.log(`Installation du moteur du plan (Floorplan ${PLAN_VERSION}) dans ${PLAN}…`);
  git(['clone', '--depth', '1', '--branch', `floorplan--v${PLAN_VERSION}`, '--filter=blob:none', '--sparse', PLAN_DEPOT, PLAN], MOTEURS);
  git(['sparse-checkout', 'set', 'skills/floorplan'], PLAN);
  console.log(`Moteur du plan installé : Floorplan ${versionPlan()}`);
}

function installer() {
  installerArchify();
  installerPlan();
  doctor();
}

function maj() {
  verifierMoteur();
  const avant = versionMoteur();
  git(['fetch', '--depth', '1', 'origin', 'HEAD'], MOTEUR);
  git(['reset', '--hard', 'FETCH_HEAD'], MOTEUR);
  const apres = versionMoteur();
  console.log(avant === apres ? `Moteur déjà à jour (Archify ${apres}).` : `Moteur mis à jour : Archify ${avant} → ${apres}.`);
  if (fs.existsSync(path.join(PLAN, '.git'))) {
    const avantPlan = versionPlan();
    const derniere = git(['ls-remote', '--tags', '--refs', '--sort=-v:refname', PLAN_DEPOT, 'floorplan--v*'], PLAN).split('\n')[0].split('refs/tags/')[1];
    git(['fetch', '--depth', '1', 'origin', 'tag', derniere], PLAN);
    git(['checkout', '-q', derniere], PLAN);
    const apresPlan = versionPlan();
    console.log(avantPlan === apresPlan ? `Moteur du plan déjà à jour (Floorplan ${apresPlan}).` : `Moteur du plan mis à jour : Floorplan ${avantPlan} → ${apresPlan}.`);
  }
  console.log('Redessiner une carte et reconstruire un plan connus pour vérifier que le thème tient toujours.');
}

function doctor() {
  verifierMoteur();
  const r = spawnSync(process.execPath, [ARCHIFY, 'doctor'], { encoding: 'utf8' });
  console.log(r.stdout.trim().split('\n').pop());
  const planOk = fs.existsSync(PLAN_SCRIPTS);
  console.log(planOk ? `Moteur du plan : Floorplan ${versionPlan()}.` : `Moteur du plan absent (${PLAN}). Lancer : node carte.mjs installer`);
  const manquants = ['100s.css', 'plan-100s.css', 'plan-fr.js', ...POLICES.map(([, f]) => path.join('fonts', f))].filter((f) => !fs.existsSync(path.join(THEME, f)));
  console.log(manquants.length ? `Thème incomplet, manquent : ${manquants.join(', ')}` : 'Thème 100s complet.');
  if (r.status !== 0 || !planOk || manquants.length) process.exit(1);
}

const [commande, ...reste] = process.argv.slice(2);
const commandes = { dessiner, habiller: habillerFichier, plan, installer, maj, doctor };
if (!commandes[commande]) {
  console.log('usage : node carte.mjs dessiner <type> <source.json> [--sortie <dossier>] [--repo-root <dépôt>] [--quality standard|showcase]');
  console.log('        node carte.mjs habiller <entree.html> <sortie.html>');
  console.log(`        node carte.mjs plan <${PLAN_ETAPES.join('|')}> <racine du projet> [options du moteur]`);
  console.log('        node carte.mjs installer | maj | doctor');
  process.exit(commande ? 1 : 0);
}
commandes[commande](reste);
