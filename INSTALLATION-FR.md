# Cabinet Hyde — paquet Pages + API sécurisée (pré-déploiement)

Ce ZIP unit les pages de `cabinet-hyde-github-pages.rar`, les révisions structurées précédentes, les modules adaptés et une copie séparée du routeur serveur fondée sur **WebApp 3.gs**. Ce n’est pas un déploiement testé en production. Aucune URL, clé ou donnée réelle n’est incluse.

## Contenu / publication
- `index.html`, pages et ressources statiques: racine GitHub Pages; `source-pages/`: modules HTML Apps Script adaptés; `original/HTML/`: sources originales préservées.
- `apps-script/WebApp.gs`: copie serveur sécurisée destinée au projet Apps Script seulement; ne pas la publier dans GitHub Pages.
- `relay/`: relais Node 20 minimal et Dockerfile, destiné à Cloud Run ou un serveur HTTPS de confiance. `config.js` n’a aucune URL active.
- Les raccourcis top-level des modules vont vers les pages connectées; sans relais configuré le RPC échoue fermé (pas de données fictives).

GitHub: copier le contenu du dossier `cabinet-hyde-github-pages/` à la racine du dépôt, Settings → Pages → branche choisie → `/ (root)`. Garder `apps-script/` et `relay/` hors de la publication publique, idéalement déployer seulement un dossier de publication contenant les pages statiques. `index.html` est l’entrée.

## Installation du serveur Apps Script (à faire sur un projet de test)
1. Dans le projet Apps Script lié au tableur de test, remplacer le fichier routeur WebApp par `apps-script/WebApp.gs`; importer les autres `.gs` d’origine nécessaires **du projet source séparé** comme fichiers serveur (jamais dans le dépôt Pages). Ne pas importer des copies en double.
2. Dans `HYDE_SECURITE.BASE_ID`, remplacer uniquement `CONFIGURER_ID_BASE_SECURITE_COTE_SERVEUR` par l’ID du classeur de sécurité prévu. Vérifier dans chaque source les noms/IDs, feuilles, dossiers, autorisations et effets destructeurs; ne pas pointer sur les feuilles réelles pendant les essais. N’ajouter aucune clé au JavaScript public.
3. Résoudre les doublons de fonctions globales s’ils apparaissent à l’assemblage Apps Script; enregistrer les propriétés et feuilles requises et vérifier que chaque opération invoquée existe. Exécuter la configuration initiale sous un compte administrateur de test.
4. Déployer → Nouveau déploiement → Application Web. Exécuter en tant que compte propriétaire prévu; accès: compte(s) autorisés selon politique interne. Le relais doit pouvoir appeler le service selon ce réglage. Copier l’URL `/exec`; elle est configurée côté serveur relais uniquement. Ne pas déployer ou transmettre le PIN, le code de récupération, jeton ou données à l’URL.

## Installer le relais
Répertoire exact: `relay/`. Déployer son Dockerfile sur Cloud Run avec Node 20, port 8080, endpoint `/rpc`. Variables de service (jamais dans Pages): `APPS_SCRIPT_URL=https://script.google.com/macros/s/ID_DEPLOIEMENT/exec` et `ALLOWED_ORIGIN=https://NOM_COMPTE.github.io` (origine uniquement, sans chemin; pour un domaine custom, utiliser son origine). Autoriser l’accès HTTP du service Cloud Run pour les navigateurs; son contrôle d’origine est restrictif et les sessions vérifiées par Apps Script. Exiger TLS HTTPS. Le relais ne journalise ni jeton ni corps. Prévoir quota, supervision sans journalisation sensible et limitation/révocation d’accès.

Puis modifier `config.js` → `window.CABINET_CONFIG = { RELAY_URL: 'https://SERVICE_CLOUD_RUN/rpc' };`. Ne jamais mettre l’URL Apps Script directement dans `config.js`. L’interface conserve le jeton de session dans `sessionStorage` (portée onglet) et l’envoie dans le corps POST via le relais; PIN/récupération ne sont jamais utilisés comme email client.

## Transport, périmètre et contrôles
Le navigateur envoie exclusivement POST `text/plain` vers le relais, sans credentials cookies, sans jeton en URL, ni JSONP. Ce mode contourne les redirections/CORS variables des Web Apps Google par un relais même-origine autorisée. Le relais refuse origine/méthode/type non prévus; il valide l’URL amont, limite la taille et applique un seuil mémoire par IP. Apps Script accepte uniquement `doPost`, déclare un allowlist et une politique pour chaque action; action inconnue/bloquée sans politique refusée; session/role/permission vérifiés côté serveur. Les routes admin sont réservées ADMIN et les méthodes héritées recevant le jeton admin le reçoivent du serveur, pas du client. Les pages GUI/permissions ne sont jamais la frontière de sécurité.

Permissions utilisateur existantes autorisées pour les modules principaux: `DOSSIERS`, `CONSULTATION`, `FACTURES`; admin seul pour dépenses, effectifs, tarifs, finances, suppressions, comptes et automatisations. Adapter les permissions seulement après revue et essais. `hydeCreerDossier` et modification section client imposent `@nom` par règle `/^@[^\s@]+$/` côté interface et serveur, exclusivement pour l’adresse client.

## Tests préalables obligatoires (copies non productives uniquement)
- `node --check relay/server.js`, vérifier `apps-script/WebApp.gs` dans l’éditeur Apps Script (menu Exécuter/test); publier d’abord une version de test.
- Démarrer relais avec variables factices, tester `/rpc`: origine incorrecte → 403, GET → 405, body excessif → 413, rate limit → 429; aucune réponse Apps Script invalide ne doit être acceptée.
- Déployer Pages de préproduction, ouvrir la console réseau: absence d’URL/JSONP contenant token, accès sans session refusé, PIN invalide refusé, session valable autorise uniquement ses permissions, rôle non-admin refusé pour une route admin, action inconnue refusée.
- Tester création/modification dossier avec email `@nom`, puis refuser vide, `nom`, `@`, `@a@b`, `@a b`. Tester appels facturation, dépenses, Drive/Docs et toutes suppressions uniquement sur données et dossiers factices. Vérifier le retrait des accès/révocation de sessions.
- Les tests locaux de ce ZIP ne remplacent aucun test live. Aucun appel à Apps Script, aucune feuille ni déploiement n’a été effectué par le constructeur.

## Couverture UI livrée / limites connues
Connectés via RPC: connexion/récupération PIN (action serveur publique contrôlée par son code), consultation et création/modification dossiers, facturation et détail/paiement/statut, gestion utilisateurs et révocation/suppressions via pages sources, dépenses, effectifs, tarifs/paramètres, administration/Drive. Les liens statiques conservés ne garantissent pas que tous les anciens formulaires internes à Apps Script ou appels des sources archivées soient migrés. En particulier les pages `original/HTML/` sont archive seulement; les vues de gestion cabinet/compteurs/Drive simplifiées peuvent rester des aperçus. Fonctions Drive/Docs et écritures réelles n’ont pas été exécutées. La routeur API permet seulement des fonctions connues de sa liste et bloque toute route sans politique; réviser le contrat complet avant usage.

Le stockage navigateur de jeton reste exposé aux scripts exécutés sur l’origine (XSS); appliquer CSP et revue des dépendances avant production. La limitation mémoire du relais ne survit pas à redémarrage/instances multiples; mettre un rate-limiter partagé pour production. La restriction d’origine seule n’est pas une authentification; c’est la session Apps Script et ses politiques qui autorisent. Aucune revendication de succès live.
