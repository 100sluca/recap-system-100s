#!/usr/bin/env bash
# Fait le point sur recap-system-100s, en lecture seule : les prérequis de la machine, puis l'état
# des 5 pièces du récap de ce dépôt. Rien n'est installé ni modifié.
# Le plugin lui-même ne se lance pas : il s'installe dans Claude Code (voir la fiche).
ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPOT="$(cd "$ICI/../.." && pwd)"
SKILL="$DEPOT/plugin/skills/recap-system-100s"
fin() { echo; [ -t 0 ] && read -n 1 -s -r -p "Touche pour fermer"; echo; exit "${1:-0}"; }

[ -f "$SKILL/etat.mjs" ] || { echo "[ERREUR] Dépôt introuvable ou incomplet : $DEPOT"; fin 1; }
command -v node >/dev/null 2>&1 || { echo "[ERREUR] Node.js absent : installer Node 20 ou plus (https://nodejs.org)."; fin 1; }
MAJ="$(node -p 'process.versions.node.split(".")[0]')"
[ "$MAJ" -ge 20 ] || { echo "[ERREUR] Node $MAJ trouvé, il faut Node 20 ou plus."; fin 1; }
command -v git >/dev/null 2>&1 || { echo "[ERREUR] git absent."; fin 1; }

echo; echo " recap-system-100s - prérequis de la machine"; echo
node "$SKILL/prerequis.mjs"
echo; echo " recap-system-100s - état du récap de ce dépôt"; echo
node "$SKILL/etat.mjs" "$DEPOT"
echo; echo " Installer le plugin : /plugin marketplace add 100sluca/recap-system-100s"
echo "                       /plugin install recap-system-100s@recap-system-100s"
fin 0
