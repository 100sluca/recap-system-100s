// Les mots de l'interface du plan (moteur Floorplan) en français. Posé par carte.mjs sans
// toucher au moteur : on ne traduit qu'un texte connu, en entier (un nœud de texte, un
// placeholder, un title, un aria-label) ; un texte inconnu ou du contenu du projet reste tel quel.
(() => {
  const MOTS = {
    'Health': 'Santé', 'Health check': 'Bilan de santé', 'Recent work': 'Travail récent', 'Screens': 'Écrans',
    'Start here': 'Visite guidée', 'Export': 'Exporter', 'Flows': 'Parcours', 'Guided flows': 'Parcours guidés',
    'Overview': "Vue d'ensemble", 'Codebase': 'Le code', 'files': 'fichiers', 'lines': 'lignes', 'endpoints': 'points d’entrée',
    'Systems': 'Les parties', 'Apps people use': 'Ce que les gens ouvrent', 'what users and staff open': 'ce que les utilisateurs ouvrent',
    'Behind the scenes': 'En coulisses', 'servers, background work, shared code': 'serveurs, tâches de fond, code partagé',
    'Outside services': 'Services extérieurs', 'other companies your app relies on': 'les services dont ton appli dépend',
    'Developer tools': 'Outils du développeur', 'scripts, tests, deployment': 'scripts, tests, mise en ligne',
    'Repositories': 'Dépôts', 'Entrypoints': 'Points de départ', 'Inside': 'Dedans', 'Depends on': 'Dépend de',
    'Files': 'Fichiers', 'Open': 'Ouvrir', 'Recent work inside': 'Travail récent dedans', 'You asked:': 'Tu as demandé :',
    'Show connections': 'Montrer les liens', 'Uses': 'Utilise', 'Web requests': 'Requêtes web', 'Settings': 'Réglages',
    'Show technical detail': 'Montrer le détail technique', 'Highlight recent work': 'Surligner le travail récent',
    'Click a card to inspect it · double-click to open it': 'Clic : voir une carte · double-clic : entrer dedans',
    'Nothing urgent': 'Rien d’urgent', 'Start from a screen': 'Partir d’un écran', 'Back to map': 'Retour au plan',
    'Request a new flow…': 'Demander un nouveau parcours…', 'Laying out…': 'Mise en place…', 'Back': 'Retour',
    'Next': 'Suivant', 'Skip': 'Passer', 'Close': 'Fermer', 'Download': 'Télécharger', 'Export a copy': 'Exporter une copie',
    'Flows and the tour': 'Parcours et visite guidée', 'Notes pinned to files': 'Notes épinglées aux fichiers',
    'The guided walkthroughs, including ones you requested.': 'Les parcours guidés, y compris ceux que tu as demandés.',
    'The notes shown on file cards.': 'Les notes affichées sur les cartes des fichiers.',
    'What was just changed, and why.': 'Ce qui vient de changer, et pourquoi.',
    'Good to tidy up': 'À ranger', 'Show on map': 'Voir sur le plan', 'Fix with Claude': 'Corriger avec Claude',
    'Fix with Codex': 'Corriger avec Codex', 'Not a problem': 'Pas un problème',
    'Worth fixing': 'À corriger', 'One file is very large': 'Un fichier est très gros',
    'The screen itself': "L'écran lui-même", 'A component on this screen': 'Un morceau de cet écran',
    'Where the data is kept': 'Où sont les données', 'Changed': 'Modifié', 'New': 'Nouveau', 'More': 'Plus',
    'Search files, routes, modules': 'Chercher un fichier, une route, une partie',
    'Search by name, description, path or route…': 'Chercher par nom, description, chemin ou route…',
    'Find a screen…': 'Trouver un écran…', 'Zoom out (−)': 'Dézoomer (−)', 'Zoom in (+)': 'Zoomer (+)',
    'Fit to screen (F)': "Tout voir (F)", 'Up one level (Backspace)': 'Remonter d’un niveau (Retour arrière)',
    'Up one level': 'Remonter d’un niveau', 'Close (Esc)': 'Fermer (Échap)', 'Copy': 'Copier', 'Exit': 'Sortir',
    'Toggle details (P)': 'Afficher ou masquer le détail (P)', 'Toggle details': 'Afficher ou masquer le détail',
    'Connection types': 'Types de liens', 'Drag to resize': 'Glisser pour redimensionner',
    'What was just worked on, on one board': 'Ce qui vient d’être travaillé, sur un seul tableau',
    'Pick a screen of the app to see everything behind it': "Choisir un écran de l'appli pour voir tout ce qu'il y a derrière",
    'A one-minute tour of this codebase': 'Une visite d’une minute de ce code',
    'Export a copy of this map to share': 'Exporter une copie du plan à partager',
    'Health check: nothing urgent': 'Bilan de santé : rien d’urgent', 'Start here tour': 'Visite guidée',
    'Ask': 'Demander', 'Theme: Auto (follows your device). Press for Light.': 'Thème : auto (suit ton appareil). Appuyer pour clair.',
    'Made with': 'Fait avec', '· free and open source': '· libre et open source',
    'A copy of this map to look around in. Asking questions needs Floorplan with Claude Code or Codex, in the codebase itself.':
      'Une copie du plan, à explorer. Pour lui poser des questions, il faut Floorplan avec Claude Code ou Codex, dans le code lui-même.',
  };
  const pluriel = (n, un, plusieurs) => `${n} ${Number(n) > 1 ? plusieurs : un}`;
  const MOTIFS = [
    [/^(\d+) files?$/, (n) => pluriel(n, 'fichier', 'fichiers')],
    [/^(\d+) modules?$/, (n) => pluriel(n, 'partie', 'parties')],
    [/^(\d+) changed$/, (n) => pluriel(n, 'modifié', 'modifiés')],
    [/^(\d+) cards?$/, (n) => pluriel(n, 'carte', 'cartes')],
    [/^Show (\d+) cards?$/, (n) => `Montrer ${pluriel(n, 'carte', 'cartes')}`],
    [/^(\d+) steps?$/, (n) => pluriel(n, 'étape', 'étapes')],
    [/^(\d+) minor$/, (n) => pluriel(n, 'mineur', 'mineurs')],
    [/^\+(\d+) more$/, (n) => `+${n} de plus`],
    [/^Updated (\d+) days? ago$/, (n) => `Mis à jour il y a ${pluriel(n, 'jour', 'jours')}`],
    [/^(.+) · step (\d+) of (\d+)$/, (t, i, n) => `${t} · étape ${i} sur ${n}`],
    [/^(\d+) of (\d+)$/, (i, n) => `${i} sur ${n}`],
    [/^Exported (.+)$/, (d) => `Exporté le ${d}`],
    [/^(Uses|Web requests) · (\d+)$/, (k, n) => `${MOTS[k]} · ${n}`],
    [/^(Screen|Recent work) · (\d+) cards?$/, (k, n) => `${k === 'Screen' ? 'Écran' : 'Travail récent'} · ${pluriel(n, 'carte', 'cartes')}`],
    [/^Everything behind (\/\S*)$/, (p) => `Tout ce qu'il y a derrière ${p}`],
    [/^Ask anything about (.+)…$/, (p) => `Pose une question sur ${p === 'this codebase' ? 'ce code' : p}…`],
    [/^Affects (\d+) places? in here$/, (n) => `Touche ${pluriel(n, 'endroit', 'endroits')} ici`],
  ];
  function traduire(texte) {
    const t = texte.trim();
    if (!t) return null;
    let fr = MOTS[t];
    for (const [motif, f] of MOTIFS) {
      if (fr) break;
      const m = t.match(motif);
      if (m) fr = f(...m.slice(1));
    }
    return fr ? texte.replace(t, fr) : null;
  }
  const ATTRIBUTS = ['placeholder', 'title', 'aria-label'];
  function texteNoeud(n) {
    const fr = traduire(n.nodeValue);
    if (fr) n.nodeValue = fr;
  }
  function attributs(el) {
    for (const a of ATTRIBUTS) {
      const v = el.getAttribute(a);
      const fr = v && traduire(v);
      if (fr) el.setAttribute(a, fr);
    }
  }
  function passer(racine) {
    if (racine.nodeType === Node.TEXT_NODE) return texteNoeud(racine);
    if (racine.nodeType !== Node.ELEMENT_NODE) return;
    const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) texteNoeud(n);
    attributs(racine);
    racine.querySelectorAll('[placeholder],[title],[aria-label]').forEach(attributs);
  }
  function demarrer() {
    document.documentElement.lang = 'fr';
    passer(document.body);
    // Un texte traduit ne correspond plus à rien : le réécrire ne relance pas de traduction.
    new MutationObserver((changements) => {
      for (const c of changements) {
        if (c.type === 'characterData') texteNoeud(c.target);
        else if (c.type === 'attributes') attributs(c.target);
        else c.addedNodes.forEach(passer);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
