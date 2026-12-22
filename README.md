# Cabinet Hyde — site statique GitHub Pages

Paquet structuré à pré-déploiement avec pages conservées, modules sources adaptés, routeur Apps Script séparé et relais Node minimal. Le backend n’est pas activé: `config.js` reste vide et l’interface échoue fermé sans relais.

Publier les pages statiques à la racine GitHub Pages (`index.html`, `.nojekyll`). Ne pas publier `apps-script/` ni `relay/`; déployer ces composantes séparément. Les chemins détaillés, paramètres serveur, couverture UI, sécurité et tests obligatoires figurent dans `INSTALLATION-FR.md`. Aucun test live, accès aux Sheets/Drive ou déploiement n’a été réalisé.
