# Le plan du code (moteur Floorplan)

Le plan montre **tout** le code d'un projet : ses parties, chaque fichier avec un nom et une phrase
en français, les liens entre eux (imports, requêtes web), les écrans, les services extérieurs, des
parcours guidés, et le **travail récent** (ce qui vient de changer, et pourquoi). On y descend de
la vue d'ensemble jusqu'au fichier. Les cartes Archify racontent ; le plan sert à s'y retrouver.

La méthode est celle de Floorplan : lire `MOTEUR_PLAN/SKILL.md` (le déroulé, première fois et mise
à jour), puis `MOTEUR_PLAN/references/schema.md`, `choosing-boundaries.md` et
`writing-descriptions.md`, où `MOTEUR_PLAN` est `~/.claude/recap-system-100s/floorplan/skills/floorplan/`.
Ce qui suit dit seulement ce qui change dans le système.

## Les commandes

Toujours passer par `carte.mjs`, jamais par les scripts du moteur directement : c'est lui qui
habille le plan, le range dans le récap et en garde la source versionnée.

| Étape de Floorplan | Commande |
|---|---|
| état (un plan existe ?) | `node carte.mjs plan status <racine>` |
| scan | `node carte.mjs plan scan <racine>` |
| fiches à remplir | `node carte.mjs plan describe <racine>` |
| faits du travail récent | `node carte.mjs plan recent <racine>` |
| construire | `node carte.mjs plan build <racine>` |
| mettre à jour | `node carte.mjs plan refresh <racine>` |
| montrer | `node carte.mjs plan open <racine> --no-open`, puis ouvrir l'adresse dans le navigateur intégré |

Après `build` et `refresh`, `carte.mjs` :
- habille `floorplan/index.html` (le plan vivant : la question à la carte et la mise à jour en
  direct passent par son petit serveur local) ;
- exporte `4-archi/plan.html`, la copie à partager : un seul fichier, sans le chemin de la
  machine, sans la barre de questions, **sans le bilan de santé** (il dit où le code est fragile) ;
- recopie la source (`architecture.json`, `descriptions/`, `recent-work.json`, `custom-flows.json`)
  dans `4-archi/plan/`, avec `plan.json`, le reçu (le commit reflété), que l'état du récap compare
  au code. Sur un clone neuf, `carte.mjs` remet cette source dans `floorplan/` avant le moteur.

`floorplan/` reste hors de git (il s'ignore lui-même) ; c'est `4-archi/` qui est versionné.

## Écrire le plan

- **En français**, en mots simples, avec le tutoiement des cartes : `audience` laissé à
  `everyone`. Labels courts (« Espace Cours », « Aperçu des liens »), une phrase par partie, une
  par fichier.
- **`ignore`** : toujours `__recap-system-100s/**` et `floorplan/**` (sinon le scan compte les
  cartes et les vidéos comme du code), plus `dist/**`, les fichiers générés et les copies.
- **`include: ["code", "config"]`** quand la mise en ligne vit dans la configuration
  (`.github/`, `wrangler.toml`, `vercel.json`) : elle reçoit alors sa partie « Mise en ligne ».
- **Services extérieurs** (`kind: external`) : la base, les API, l'hébergeur de fonctions. Du code
  qui tourne ailleurs que dans le dépôt (fonctions Supabase, tâches d'un autre dépôt) devient une
  partie extérieure dont la phrase dit « son code n'est pas dans ce dépôt ».
- **Jamais de lien entre deux parties extérieures** : en 0.6.3, le placement échoue et le plan
  s'affiche vide. Le dire dans la phrase de la partie à la place.
- **Les liens que le scan ne voit pas** (`edges`) : une requête vers une adresse construite, un
  appel à une fonction distante, le déploiement. Libellé court, `protocole · ce qui circule`
  comme sur les cartes quand c'est utile (`GET /api/apercu`).
- **2 ou 3 parcours guidés** (`flows`) : les mêmes histoires que la carte du fonctionnement, ici
  rejouées sur le code.
- **Les fichiers à décrire** : jusqu'à une soixantaine, les faire soi-même ; au-delà, répartir les
  fiches (`floorplan/.cache/worksheets/<clé>.md`) entre des sous-agents en parallèle, 40 à 60
  fichiers chacun, chacun n'écrivant que ses `descriptions/<clé>.json`, clés inchangées.
- **Le travail récent** : ce qui a été fait dans la session, sinon le dernier commit
  (`git show --stat HEAD`). `plan recent` liste aussi les fichiers non suivis ; ceux du récap ne
  sont pas sur le plan et ne comptent pas.

## Montrer et rendre compte

- Le plan vivant s'ouvre avec `plan open … --no-open`, puis l'adresse dans le navigateur intégré.
  La copie `4-archi/plan.html` s'ouvre d'un double-clic, ou servie comme les cartes.
- La question à la carte passe par la CLI Claude Code de la machine : si elle n'est pas
  connectée, le plan le dit ; l'utilisateur lance `claude` une fois dans un terminal.
- Compte-rendu : la forme du projet en 3 à 5 lignes, les surprises (fichier énorme, fichier que
  rien n'utilise, lien inattendu), les points **importants** du bilan de santé, jamais une valeur
  secrète. Le bilan de santé est un contrôle rapide : pour un audit, `/guard-system-100s`.
- Le moteur propose une note dans `CLAUDE.local.md` pour que les sessions suivantes interrogent le
  plan (`node floorplan/query.mjs`) : la proposer une fois, l'ajouter seulement sur un oui
  (`plan build <racine> --claude-md`).

## Le plan, point de départ des cartes

Avant d'écrire une carte Archify, partir du plan plutôt que de relire tout le code :

- `node floorplan/query.mjs overview` : les parties, leurs modules, les services extérieurs ;
- `node floorplan/query.mjs show <id>` : les fichiers d'une partie, ce qu'elle utilise et ce qui
  l'utilise ;
- `node floorplan/query.mjs path <id> <id>` : la chaîne entre deux points, la colonne vertébrale
  d'un parcours ;
- `node floorplan/query.mjs find "<mots>"` : retrouver un fichier par ce qu'il fait.

Les chemins qu'il donne deviennent les `sources` des boîtes ; ses parties extérieures, les boîtes
`cloud` et `external`. Ce que le plan ne sait pas (où ça tourne, quel protocole, ce qui manque et
pourquoi, les secrets) se lit dans le code et la configuration, comme avant.
