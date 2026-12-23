recap-system-100s

Dossier code : la racine du dépôt (deux dossiers au-dessus de cette fiche) ; le plugin est dans plugin/
Dépôt : https://github.com/100sluca/recap-system-100s (branche main)
Lancer : recap-system-100s - demarrer.bat (Windows) ou .sh (Linux)  (= node plugin/skills/recap-system-100s/prerequis.mjs, puis etat.mjs sur le dépôt ; lecture seule)
Utiliser : dans Claude Code, /plugin marketplace add 100sluca/recap-system-100s puis /plugin install recap-system-100s@recap-system-100s

Front : aucun serveur (plugin Claude Code : skills + bandeau register.tsx + overlay sur l'écran)
Back : aucun en local ; outils ponctuels : studio Remotion 3073 et doublage 3074 (dans l'atelier vidéo), Chrome headless 9333/9334
Bdd : aucune (réglages dans ~/.claude/recap-system-100s/reglages.json)
Internet : GitHub (la marketplace Claude Code clone le dépôt) ; pas de site en ligne

Projet : le plugin Claude Code qui tient le récap en 5 pièces de chaque projet de code 100S.
Last update : 1.4.0, le plan du code (Floorplan) rejoint les schémas (Archify)
Last update date : 2026_11_05
Next update : à définir (rien de noté par Luca)
À ne pas oublier : le récap de ce dépôt est dans le .gitignore (choix de Luca, ~24 Mo) ; README dit Archify MIT, GitHub dit Apache-2.0
