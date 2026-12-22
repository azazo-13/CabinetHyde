# Limites d’intégration

Le ZIP embarque maintenant un transport POST navigateur → relais HTTPS → Web App Apps Script et une politique RPC explicite. Cela reste une intégration à installer et tester en environnement non productif: aucune connexion réelle ni opération Sheets/Drive n’a été effectuée. Voir `INSTALLATION-FR.md`. L’URL relais est vide par défaut; sans configuration aucune donnée de démonstration ni appel n’est fourni. Aucun JSONP ni jeton en URL. Les routes non allowlistées/politiques sont refusées côté Apps Script. La configuration des origines, identifiant sécurité, rôles, feuilles, documents, déclencheurs et droits est à vérifier avant déploiement.

Pages sources interfacées: login, consultation, nouveau dossier, factures, dépenses, gestion utilisateurs/suppressions; vérification UI n’est jamais une autorisation. Le serveur est seul à contrôler sessions/permissions. Client dossier: `@nom` seulement, jamais une règle pour PIN/récupération.
