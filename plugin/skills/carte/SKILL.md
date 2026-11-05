---
name: carte
description: "Dessine les cartes d'un projet en pages HTML interactives à l'habillage du système et les range dans __recap-system-100s/4-archi/ du projet. Trois regards - le plan du code (moteur Floorplan : tout le code, chaque fichier nommé et décrit en mots simples, les liens entre eux, les écrans, des parcours guidés, le travail récent de l'IA et un bilan de santé), le fonctionnement (le parcours d'une donnée, en mots simples) et la vue d'architecte (front, back, base de données, IA, passerelles, hébergement, protocoles et données échangées, en haut niveau puis en détail par module), ces deux-là avec le moteur Archify - plus, au besoin, les échanges entre services et les états d'un objet. À utiliser dès que l'utilisateur demande une carte, un plan du code, un schéma, un diagramme, une cartographie, un schéma d'architecture, la stack ou les technos d'un projet, un visuel de « comment ça marche », « où est quoi » ou « qu'est-ce que l'IA vient de changer », de mettre à jour ou refaire une carte ou un plan existant, d'habiller une sortie Archify, ou quand un projet vient d'être terminé ou a changé d'architecture, même s'il ne dit ni « carte » ni « Archify » ni « Floorplan ». Pas pour les graphiques de chiffres ni les tableaux de bord."
---

# carte : la carte d'un projet

**Avant tout** : `node "${CLAUDE_SKILL_DIR}/../recap-system-100s/version.mjs" carte`. S'il répond
« PÉRIMÉE » (une session ouverte avant une mise à jour du plugin garde l'ancienne version), suivre
le SKILL.md qu'il indique, avec ses outils, et non celui-ci.

## Pourquoi

On veut comprendre ce qu'on construit et pouvoir le refaire seul. Trois regards, trois questions :

| Regard | Question | Moteur | Page |
|---|---|---|---|
| le plan du code | où est quoi, qui dépend de qui, qu'est-ce que l'IA vient de changer ? | Floorplan | `plan.html` |
| le fonctionnement | comment ça marche, d'un coup d'œil ? | Archify | `<nom>.html` (`workflow`) |
| la vue d'architecte | qui tourne où, en quelle techno, et qu'est-ce qui circule ? | Archify | `architecture.html`, `detail-<morceau>.html` |

Le plan est exhaustif et se tient à jour pour presque rien (seul ce qui a changé est relu) ; les
cartes choisissent ce qui compte et le racontent. Chacune est une page HTML autonome (zoom, clair
et sombre, recherche) qu'on ouvre d'un double-clic. C'est la pièce 4 du récap (skill
`recap-system-100s`).

## Comment c'est fait

- **Deux moteurs**, sous licence MIT, jamais livrés avec le skill : `carte.mjs` les clone (git) au
  premier usage dans `~/.claude/recap-system-100s/`.
  - **Archify** (https://github.com/tt-a1i/archify) dessine les cartes. Ses fichiers sont sous
    `~/.claude/recap-system-100s/archify/archify/` (noté `MOTEUR` ci-dessous). L'agent ne dessine
    rien : il écrit un JSON (boîtes, flèches, couloirs). Le moteur place les boîtes, trace les
    flèches, puis vérifie le résultat dans un vrai navigateur.
  - **Floorplan** (https://github.com/haydenschmitty/floorplan) dessine le plan. Ses fichiers sont
    sous `~/.claude/recap-system-100s/floorplan/skills/floorplan/` (noté `MOTEUR_PLAN`). Ses
    scripts scannent le code (imports, routes, requêtes, écrans) ; l'agent écrit les parties et
    une phrase par fichier.
- **L'habillage** est dans `theme/` : les polices, `100s.css` (posé sur le preset `editorial`
  d'Archify), `plan-100s.css` et `plan-fr.js` (les couleurs du système et l'interface en
  français sur le plan).
- **`carte.mjs` fait tout le circuit** : pour une carte, il prépare le JSON (preset, langue `fr`,
  libellés de l'interface en français), lance `finalize`, habille la page et la range ; pour le
  plan, il lance l'étape de Floorplan, habille, exporte la copie à partager et range la source.
- **Ne jamais modifier un moteur.** Une retouche visuelle se fait dans `theme/`, puis on redessine
  une carte ou reconstruit un plan pour vérifier.

Dans les commandes ci-dessous, `carte.mjs` désigne `"${CLAUDE_SKILL_DIR}/carte.mjs"` et
`<racine>` la racine du projet.

## Les familles de couleur

Des couleurs franches, une teinte par famille. Le champ `type` de chaque boîte choisit la famille : composants
en `architecture`, nœuds en `workflow` et `dataflow`, participants en
`sequence`. On choisit selon le **rôle** de la boîte dans le projet, pas
selon la techno. Une carte `lifecycle` a ses propres types d'états
(`start`, `active`, `waiting`, `decision`, `success`, `failure`), définis
dans son schéma.

| `type` Archify | Famille | Couleur | Exemples |
|---|---|---|---|
| `external` | Sources, personnes, ce qui vient de dehors | blanc | comptes suivis, utilisateur, site d'un éditeur, API publique |
| `backend` | Calcul : ce qui tourne chez nous | vert | script Python, tâche planifiée, API, fonction, agent, serveur MCP |
| `cloud` | Services tiers et hébergement | jaune | Gemini, GitHub, Cloudflare, Supabase (le service) |
| `database` | Stockage | violet | SQLite, tables, fichiers de données, bucket, dépôt Git qui sert de base |
| `frontend` | Sorties : ce qu'on lit ou voit | bleu | site, page, Google Sheet, e-mail envoyé |
| `security` | Sécurité, accès, passerelles | rose | mot de passe d'éditeur, Access, jetons, API Gateway, AI Gateway, MCP Gateway |
| `messagebus` | Files, événements, webhooks | orange | webhook, file de messages |

Dans `meta.legend.entries`, chaque famille utilisée reçoit un libellé
français propre au projet : « Étape Python (ton PC) », « Service gratuit »,
« Ce que tu lis »… La légende parle à l'utilisateur, en français. Sur les
cartes d'architecture, les boîtes et les flèches emploient en plus le
vocabulaire d'architecte et les noms exacts des technos.

## Le plan du code, d'abord

Pour un projet qui a du code, le plan se fait en premier : il coûte peu à tenir à jour et les
cartes partent de lui. Méthode, commandes et règles d'écriture :
`${CLAUDE_SKILL_DIR}/references/le-plan.md`, à lire avant tout plan. En bref :

```bash
node carte.mjs plan status <racine>     # un plan existe ? alors : plan refresh <racine>
node carte.mjs plan scan <racine>       # puis écrire floorplan/architecture.json
node carte.mjs plan build <racine>      # corriger jusqu'à ce qu'il soit propre
node carte.mjs plan describe <racine>   # puis une phrase par fichier dans floorplan/descriptions/
node carte.mjs plan recent <racine>     # puis floorplan/recent-work.json, et build à nouveau
node carte.mjs plan open <racine> --no-open
```

Chaque `build` ou `refresh` range `4-archi/plan.html` (la copie à partager, sans le bilan de
santé) et la source versionnée dans `4-archi/plan/`.

## Étapes d'une carte

### 1. Choisir la question et le nom

Une carte répond à une seule question. En plus du plan, chaque projet reçoit deux regards :

- **le fonctionnement** : le parcours principal (type `workflow`, ou
  `dataflow` si c'est surtout de la donnée qui circule), en mots simples,
  nommé d'après ce qu'il fait : `veille`, `publication`… ;
- **la vue d'architecte** (type `architecture`), en deux niveaux :
  - `architecture` (obligatoire) : front, back, données, IA, passerelles,
    hébergement, qui appelle qui, par quel protocole, et ce qui circule ;
  - `detail-<morceau>` : les modules d'un morceau et les fonctions qu'ils
    s'appellent, avec le type de donnée échangé. Une par morceau assez gros
    pour qu'on s'y perde (`detail-veille`, `detail-site`).

  La méthode complète (les couches à passer en revue, les conventions de
  flèches, les quatre cartes de texte, le placement) est dans
  `${CLAUDE_SKILL_DIR}/references/vue-architecte.md`. La lire avant toute carte
  `architecture` ou `detail-<morceau>`.

Sinon : `sequence` pour des échanges aller-retour entre services (une requête
critique de bout en bout), `lifecycle` pour les états d'un objet
(brouillon → publié).

Rangement : `__recap-system-100s/4-archi/<nom>.json` (la source, versionnée) et
`__recap-system-100s/4-archi/<nom>.html` (la page produite), dans le dossier du
récap du projet (skill `recap-system-100s`). Un projet qui ne suit pas encore
le système les range dans `docs/carte/`.

### 2. Lire avant d'écrire

Dans un seul lot de lectures, sous `MOTEUR` (`~/.claude/recap-system-100s/archify/archify/`) :

- `references/authoring-defaults.md` ;
- le schéma du type, `schemas/<type>.schema.json`, plus `schemas/common.schema.json` ;
- l'exemple du type :
  - `architecture` : `examples/web-app.architecture.json` (ou `production-deployment.architecture.json` pour un dépôt de déploiement) ;
  - `workflow` : `examples/agent-tool-call.workflow.json` ;
  - `sequence` : `examples/cache-miss-request.sequence.json` ;
  - `dataflow` : `examples/product-analytics.dataflow.json` ;
  - `lifecycle` : `examples/deployment-release.lifecycle.json`.

Pour une carte qui doit refléter du vrai code, lire aussi
`references/repository-authoring.md` et suivre le code lui-même : les
fichiers, les scripts, le README. Si le projet a un plan, partir de lui
(`node floorplan/query.mjs overview`, `show <id>`, `path <id> <id>` : voir
« Le plan, point de départ des cartes » dans `references/le-plan.md`) : ses
chemins deviennent les `sources` des boîtes, ses parcours guidés la trame du
fonctionnement.

Une carte existante du même genre montre le ton attendu : celles déjà dans
`__recap-system-100s/4-archi/` du projet, sinon la carte de ce skill
(`${CLAUDE_SKILL_DIR}/docs/carte/carte.json`, type `architecture`). Les exemples
apprennent la forme, pas les faits : identifiants, textes et placement sont à
écrire à neuf.

### 3. Écrire le JSON

- `meta.title` en français, en une phrase simple (« Comment marche la veille 100s »).
- `meta.legend.entries` en français (voir les familles), et
  `meta.quality_profile: "showcase"`.
- **Inutile d'écrire** `meta.output`, `meta.visual_preset`, `meta.locale` ni
  `meta.translations` : `carte.mjs` les pose.
- **Les mots de l'utilisateur** : tutoiement (« ton PC », « ce que tu lis »), phrases
  courtes, noms exacts des outils, des commandes et des fichiers.
- **Aucun secret.** Le nom d'une variable (`GOOGLE_API_KEY`) est permis, sa
  valeur jamais.
- Écrire le candidat complet d'un coup, sans planifier les coordonnées en
  prose. Les routes automatiques d'abord, des routes explicites seulement si
  une vérification les réclame.

### 4. Dessiner

```bash
node carte.mjs dessiner <type> __recap-system-100s/4-archi/<nom>.json
```

Pour une carte adossée au code, ajouter `--repo-root <racine du dépôt>`.
Options : `--sortie <dossier>` (par défaut, le dossier du JSON) et
`--quality standard` pour une carte dense.

Un code de sortie non nul n'est jamais un succès. `carte.mjs` affiche les
portes, les diagnostics et le chemin du reçu détaillé. Corriger le JSON
source (jamais la page HTML), puis relancer. La méthode de réparation et sa
limite de tentatives sont dans
`MOTEUR/references/delivery-contract.md`, section « Failed finalize
and candidate repair ». Pour des flèches emmêlées en `architecture`, voir
`references/architecture-layout-repair.md`.

### 5. Regarder la carte

Les 4 portes d'Archify (`validate`, `deliver`, `check`, `browser-check`)
prouvent que la page est saine, pas qu'elle est claire. Pour une nouvelle carte :

1. L'ouvrir dans un navigateur. Le navigateur intégré de Claude n'ouvre pas les
   `file://` : servir le dossier (une entrée de serveur statique dans le
   `.claude/launch.json` du projet, par exemple `npx serve __recap-system-100s/4-archi`),
   ou ouvrir le fichier dans le navigateur de l'utilisateur.
2. Prendre une capture, vérifier que les familles se distinguent et que
   rien ne déborde, et regarder aussi le mode sombre.

### 6. Compte-rendu

Donner :
- le chemin de la page, le type et les portes ;
- ce qui a été regardé à l'œil, et rien de plus ;
- la commande pour redessiner.

Si le projet a une fiche (`__recap-system-100s/1-demarrer/`), y ajouter ou
mettre à jour le chemin de la carte. Le README du dépôt mérite
la même ligne.

## Mettre à jour une carte ou le plan

Le JSON est la source de vérité. On le modifie, puis on relance
`dessiner` : la page est réécrite au même endroit. On ne retouche jamais le
HTML à la main.

Le plan se met à jour avec `node carte.mjs plan refresh <racine>` : il relit
seulement ce qui a changé et dit quoi faire (nouvelles fiches, parties à
revoir). Puis le travail récent de la session, et `plan build`. Si une partie
entière apparaît ou disparaît sur le plan, l'architecture a changé : proposer
de redessiner les cartes.

## Habiller une sortie Archify existante

Si la page a été rendue avec le preset `editorial` :

```bash
node carte.mjs habiller <entree.html> <sortie.html>
```

Pour un autre preset, `carte.mjs` refuse et demande de redessiner depuis le JSON.

## Les moteurs

- `node carte.mjs doctor` : vérifie les deux moteurs et le thème.
- `node carte.mjs installer` : installe ce qui manque (clone partiel du
  dossier `archify/` du dépôt d'Archify ; Floorplan à sa version publiée
  `floorplan--v0.6.3`, dossier `skills/floorplan/`).
- `node carte.mjs maj` : met les deux moteurs à jour (Floorplan à sa dernière
  version publiée). Seulement quand l'utilisateur le demande, ou quand
  `dessiner` annonce une version plus récente. Dans ce cas, le lui proposer.
  Après une mise à jour, redessiner une carte et reconstruire un plan connus
  pour vérifier que le thème tient toujours.
