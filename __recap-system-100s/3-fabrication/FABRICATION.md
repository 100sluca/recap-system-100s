# Fabrication du projet recap-system-100s

> Mis à jour le 23/12/2026 · code au commit `1067afe` · **de quoi le projet est fait, et pourquoi**.
> Ce qu'il *utilise* (comptes, services, clés, variables) est dans [RESSOURCES.md](../2-ressources/RESSOURCES.md).
> Comment il *marche* est dans les cartes : [4-archi/](../4-archi/).

## En bref

- **4 morceaux.** La marketplace (`.claude-plugin/marketplace.json`) qui pointe vers le plugin (`plugin/`) ; les 6 skills (`recap-system-100s`, `code-start`, `project-table`, `fabrication`, `carte`, `film`), leurs instructions plus leurs scripts Node ; le bandeau de Claude Code (`plugin/hooks/register.tsx`) ; l'overlay de l'écran (`overlay.ps1` sous Windows, `overlay.py` sous macOS et Linux).
- **Les données.** Pas de base : le récap de chaque projet vit dans son `__recap-system-100s/`, les réglages et les présences dans `~/.claude/recap-system-100s/`.
- **L'IA.** Le plugin est fait d'instructions qu'exécute Claude Code (des skills, pas un agent à lui). Dans son code, un seul appel de modèle : de simples appels HTTP à Gemini TTS pour la voix off (`film/outils/voix.mjs`), facultatifs, sans outils ni boucle.

## 1. La stack

Les versions sont celles **déclarées** le 23/12/2026 (`plugin/skills/film/modele/package.json`, versions exactes). Rien n'est installé dans le dépôt : l'atelier vidéo installe ces paquets hors du projet. Licences lues sur le registre npm le 23/12/2026.

### Front

| Rôle | Techno | Version | Licence | Où |
|---|---|---|---|---|
| Bandeau au-dessus de la saisie | mod Claude Code (`claude-code` : `atom`, `read`, `update`) en TSX | celle de Claude Code | – | `plugin/hooks/register.tsx`, `plugin/types/index.d.ts` |
| Overlay Windows | PowerShell + WPF | celle de Windows | – | `plugin/skills/recap-system-100s/overlay/overlay.ps1` |
| Overlay macOS / Linux | Python 3 + tkinter | celle de la machine | – | `plugin/skills/recap-system-100s/overlay/overlay.py` |
| Pages produites | HTML + CSS maison, polices OFL (Funnel Display, Funnel Sans, Geist Mono, Martian Mono…) | – | OFL-1.1 | `plugin/skills/carte/theme/`, `plugin/skills/film/modele/public/fonts/` |

### Back (scripts Node, lancés par les skills)

| Rôle | Techno | Version | Licence | Où |
|---|---|---|---|---|
| Scripts des skills | Node.js, modules intégrés seulement (`fs`, `path`, `child_process`, `http`, `zlib`) | Node ≥ 20.11 (`prerequis.mjs`) | – | `plugin/skills/*/*.mjs`, `plugin/skills/film/outils/*.mjs` |
| Vidéo : moteur | Remotion : `remotion`, `@remotion/cli`, `@remotion/fonts`, `@remotion/media`, `@remotion/motion-blur`, `@remotion/three`, `@remotion/transitions` | 4.0.534 | licence Remotion (gratuite jusqu'à 3 salariés, payante au-delà) | `plugin/skills/film/modele/` |
| Vidéo : interface | `react`, `react-dom` | 19.2.3 | MIT | idem |
| Vidéo : 3D | `three` 0.186.1 ; `@react-three/fiber` 9.8.1 | voir colonne Techno | MIT | idem |
| Vidéo : validation des props | `zod` | 4.5.4 | MIT | idem |
| Vidéo : polices en 3D | `opentype.js` (dev) | 1.3.4 | MIT | idem, `film/outils/typeface.mjs` |
| Vidéo : types | `typescript` 5.9.3, `@types/react` 19.2.7, `@types/three` 0.186.0, `@types/web` 0.0.166 (dev) | voir colonne Techno | Apache-2.0 (`typescript`, `@types/web`), MIT (les autres) | idem |

### Données, hébergement, livraison

| Rôle | Techno | Où |
|---|---|---|
| Distribution | Marketplace Claude Code sur GitHub (clone du dépôt entier) | `.claude-plugin/marketplace.json` → `./plugin` |
| Schémas (pièce 4) | Archify, cloné au premier usage | `~/.claude/recap-system-100s/archify` |
| Plan du code (pièce 4) | Floorplan 0.6.3, cloné à part, jamais modifié | `~/.claude/recap-system-100s/` |
| Navigateur des schémas | Chrome, Edge, Chromium ou Brave de la machine | `plugin/skills/recap-system-100s/navigateur.mjs` |
| Rendu vidéo | ffmpeg et Chrome fournis par Remotion | `plugin/skills/film/outils/binaires.mjs` |

### Outils de fabrication

| Outil | Sert à |
|---|---|
| Claude Code (Opus 5.5) | Écrit le code et les skills (co-auteur de chaque commit) |
| `tsc` (`npm run verifier` dans l'atelier) | Vérifier les types du modèle vidéo |
| `plugin/hooks/register.test.tsx` | Tests du bandeau |
| `plugin/skills/fabrication/verifier.mjs` | Vérifier que cette fiche suit les dépendances |

## 2. Les décisions

Chaque choix technique, avec son pourquoi et ce qu'on a écarté. La ligne la plus récente est en bas. Reprises des messages de commit ; rien n'est ajouté.

| Date | Décision | Pourquoi | Écarté | Trace |
|---|---|---|---|---|
| 07/10/2026 | Un seul plugin partageable : marketplace à la racine, plugin dans `plugin/` | Plus aucun chemin propre à une machine ; installable par tous | – | `bd6533d` |
| 07/10/2026 | Réglages par utilisateur dans `~/.claude/recap-system-100s/reglages.json` | Sortir les chemins personnels du code | – | `bd6533d` |
| 07/10/2026 | Moteur Archify cloné au premier usage | Ne pas l'embarquer dans le dépôt | – | `bd6533d` |
| 07/10/2026 | Tempo des musiques mesuré en Node | Une dépendance de moins | Python | `bd6533d` |
| 12/10/2026 | DA par rôles (`da.json`), celle du projet ou d'un client relevée sur son site | Faire chaque film dans la DA du projet | une charte 100s par défaut (devenue `marques/100s/`) | `94fa590` |
| 12/10/2026 | Voix off : Gemini TTS, ou doublage par la voix de l'utilisateur | Un pitch lu ; le doublage pour un projet confidentiel (rien ne sort de la machine) | – | `94fa590` |
| 12/10/2026 | Historique durable des musiques, tirage parmi celles qui vont au style | Une musique différente à chaque film | le réglage `musique` imposé (devenu une suggestion) | `f76a943` |
| 12/10/2026 | Le récap de l'auteur et le `CLAUDE.md` racine ignorés par git | La marketplace clone tout le dépôt : ~24 Mo de plus à chaque installation | – | `9b653a0` |
| 12/10/2026 | Clé Gemini dans un fichier `.env` hors du projet | La clé jamais dans le chat ni dans un projet | la variable d'environnement (n'est plus lue) | `4bd837d` |
| 12/10/2026 | Son ramené à des niveaux de base (BS.1770 en Node) | La musique 18 dB sous la voix, quel que soit le morceau | – | `06e5584` |
| 12/10/2026 | Chaque skill vérifie qu'il est la version installée (`version.mjs`) | Une session ouverte avant une mise à jour gardait l'ancienne version | – | `f5759d1` |
| 12/10/2026 | Court-métrage 3D proposé à chaque film | Un vrai style en plus des cinq autres | – | `c92df3c` |
| 05/11/2026 | Floorplan 0.6.3 pour le plan du code, avant les schémas Archify | Le plan du code comme point de départ des schémas | – | `1067afe` |

## 3. Les inspirations

D'où l'on est parti, ce qu'on en a repris, et ce que la licence impose. Licences vérifiées sur GitHub le 23/12/2026 (`gh api repos/<owner>/<repo>`).

| Source | Lien | Ce qu'on a repris | Licence | Ce que ça impose |
|---|---|---|---|---|
| Archify | https://github.com/tt-a1i/archify | Rien de copié : cloné au premier usage et appelé tel quel | **Apache-2.0** (le README du dépôt dit « MIT ») | Garder la licence et le NOTICE si on le redistribue ; ici on ne le redistribue pas. **Corriger le README.** |
| Floorplan | https://github.com/haydenschmitty/floorplan | Rien de copié : tag `floorplan--v0.6.3` cloné à part, page habillée et traduite par `theme/plan-100s.css` et `theme/plan-fr.js` | MIT | Garder la mention de copyright si on copie du code ; ici on ne le copie pas |
| Remotion | https://www.remotion.dev/license | Le moteur de rendu vidéo (paquet npm) | licence Remotion (GitHub : non reconnue) | Gratuit pour une personne ou une entreprise de 3 salariés au plus ; payant au-delà |
| Polices | `plugin/skills/*/…/fonts/*-OFL.txt` | Les fichiers de police, embarqués | OFL-1.1 | Livrer le texte de la licence avec la police (fait : fichiers `*-OFL.txt`) |

## 4. Les cartes

| Carte | Ce qu'elle montre | Code |
|---|---|---|
| à faire | Plan du code et schémas : attendent une session Claude Code avec le plugin et `-a` (Floorplan, Archify, un navigateur) | – |

## 5. À faire

- Le README dit Archify « sous licence MIT » : GitHub indique Apache-2.0. À corriger dans `README.md` (section Licence).
- `plugin/skills/film/modele/package.json` n'a pas de lockfile (relevé par guard-system-100s, LIV-03) : les versions sont exactes, mais pas celles des dépendances de second rang.
- Scan guard du 23/12/2026 : `execSync` avec des chemins interpolés dans `film/outils/apercus.mjs:46,61` et `film/outils/rendre.mjs:60` (INJ-04). Valeurs locales (chemins de l'atelier, identifiants du catalogue), pas d'entrée extérieure ; mais un chemin avec un guillemet casserait la commande. Passer à `execFileSync` avec un tableau d'arguments.
- Pièces 4 et 5 de ce récap : à faire dans une session avec le plugin (`-a`, puis `-v` à la fin).
