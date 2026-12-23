# Ressources du projet recap-system-100s

> Mis à jour le 23/12/2026 · **aucune valeur secrète ici** : seulement les noms, les formats, les comptes et où tout trouver.
> Les clés elles-mêmes, si tu veux les noter : `RESSOURCES.local.md` (ignoré par git, à ajouter au `.gitignore` avant de le remplir).

Le dépôt est un plugin Claude Code : il ne tourne sur aucun serveur et ne demande **aucune clé pour
fonctionner**. Seule la voix off IA des vidéos (facultative) utilise une clé Gemini, rangée hors du dépôt.

## 1. Comptes

| Fournisseur | Compte | Organisation / projet / ID | Sert à | Lien console |
|---|---|---|---|---|
| GitHub | `100sluca` | dépôt `100sluca/recap-system-100s` (public) | Code, marketplace Claude Code (elle clone le dépôt) | https://github.com/100sluca/recap-system-100s |
| Google (AI Studio) | à préciser (le compte de chaque utilisateur) | à préciser | Clé Gemini de la voix off IA, facultative | https://aistudio.google.com/apikey |

## 2. Services et adresses

| Source | Ressource | Adresse | À quoi ça sert | Projet | État |
|---|---|---|---|---|---|
| GitHub | Marketplace `recap-system-100s` | `100sluca/recap-system-100s` (`.claude-plugin/marketplace.json`) | Installer le plugin : `/plugin marketplace add 100sluca/recap-system-100s` | racine | actif |
| GitHub | Moteur Archify (cloné au premier usage) | https://github.com/tt-a1i/archify | Dessiner les schémas de la pièce 4 | `plugin/skills/carte/carte.mjs` | actif |
| GitHub | Moteur Floorplan 0.6.3 (tag `floorplan--v0.6.3`) | https://github.com/haydenschmitty/floorplan | Dessiner le plan du code de la pièce 4 | `plugin/skills/carte/carte.mjs` | actif |
| Google | Gemini API (TTS) | `https://generativelanguage.googleapis.com/v1beta/interactions` | Voix off IA des vidéos, modèle `gemini-3.8-flash-tts` | `plugin/skills/film/outils/voix.mjs` | facultatif |
| npm | Remotion et ses paquets | registre npm | Installés dans l'atelier vidéo, hors du projet (~300 Mo) | `plugin/skills/film/modele/package.json` | actif (à la demande) |

Les moteurs et l'atelier vidéo vivent hors du dépôt : `~/.claude/recap-system-100s/` et `~/recap-film` (réglage `ateliers`).

## 3. Variables d'environnement

| Source | Projet | Où la définir | Variable | Valeur attendue | Obligatoire | Lien |
|---|---|---|---|---|---|---|
| Google AI Studio | skill `film` | `~/.claude/recap-system-100s/.env` (copié du modèle `plugin/skills/recap-system-100s/.env.example` ; autre fichier : réglage `envGemini`) | `GEMINI_API_KEY` | clé `AIza…` | non (voix IA seulement) | https://aistudio.google.com/apikey |
| Claude Code | `version.mjs` | environnement de Claude Code | `CLAUDE_CONFIG_DIR` | chemin du dossier de config (défaut `~/.claude`) | non | – |
| Overlay | `overlay/overlay.py` | environnement | `RECAP_OVERLAY_DUREE_MS` | entier en ms (défaut `1500`) | non | – |

Depuis la 1.1.2, `GEMINI_API_KEY` n'est plus lue dans l'environnement : seulement dans le fichier `.env` ci-dessus.

## 4. Clés d'API et fournisseurs

| Fournisseur | Type | API / modèle | Sert à | Compte lié | Variable | Stockée où | Offre | Ta clé |
|---|---|---|---|---|---|---|---|---|
| Google (Gemini) | TTS | `gemini-3.8-flash-tts` | Voix off IA des vidéos | à préciser | `GEMINI_API_KEY` | `~/.claude/recap-system-100s/.env` | gratuite (quota ; Google peut se servir des textes) ou payante | |

Règle 100S : zéro dépense API par défaut. La voix IA et les rendus ne se lancent qu'à la demande de Luca.

## 5. Jetons, accès et scopes

Aucun jeton utilisé par le plugin. Le clone de la marketplace et des moteurs passe par `git` en HTTPS public, sans authentification.

## 6. API publiques sans clé

| Source | Adresse | Usage | Projet |
|---|---|---|---|
| GitHub | https://github.com/tt-a1i/archify.git | `git clone --depth 1 --sparse` du moteur des schémas | `plugin/skills/carte/carte.mjs` |
| GitHub | https://github.com/haydenschmitty/floorplan.git | `git clone` du tag `floorplan--v0.6.3` | `plugin/skills/carte/carte.mjs` |

## 7. Ports locaux

Le plugin n'a pas de serveur permanent, donc pas de port réservé au registre `port-registry-100s`. Les outils de la vidéo ouvrent des ports le temps d'une commande :

| Port | Service | Commande |
|---|---|---|
| 3073 | Studio Remotion (dans l'atelier vidéo) | `npx remotion studio --port=3073` |
| 3074 | Page de doublage (voix enregistrée), sur `127.0.0.1` | `node plugin/skills/film/outils/doublage.mjs` (option `--port`) |
| 9333 | Chrome headless (débogage distant) | `node plugin/skills/film/outils/capturer.mjs` |
| 9334 | Chrome headless (relevé de la DA d'un site) | `node plugin/skills/film/outils/da.mjs` |

À signaler au registre des ports quand il sera publié : ces quatre ports sont fixés en dur.
