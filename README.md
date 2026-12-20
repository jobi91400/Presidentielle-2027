# Présidentielle 2027 : comparer les programmes

Site statique qui compare, thème par thème, les mesures des 15 principaux candidats à l'élection présidentielle 2027. Il est neutre, sourcé, et ne donne aucune consigne de vote.

## Contenu

- `index.html`, `assets/` : le site (HTML, CSS et JavaScript, sans dépendance).
- `data/candidats.json` : toutes les données (candidats, statut du programme, mesures par thème, sources). C'est le seul fichier à modifier pour mettre l'étude à jour.

## Voir le site en local

Le site charge ses données avec `fetch`, il faut donc un petit serveur :

```sh
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Mettre à jour l'étude

1. Modifier `data/candidats.json` : ajouter ou corriger des mesures, changer `statut` (`complet`, `premieres` ou `aucun`) quand un candidat publie son programme, compléter `sources`, et changer `miseAJour`.
2. Publier : à chaque modification de la branche `main`, GitHub construit une nouvelle image Docker (`ghcr.io/jobi91400/presidentielle-2027:latest`). Il suffit ensuite de la retélécharger sur le NAS (voir ci-dessous).

## Numéro de version

Le numéro est dans `version.json` et s'affiche en bas de page, avec le commit et la date de construction de l'image. Augmentez-le à chaque modification : le dernier chiffre pour une mise à jour des données, le deuxième pour une nouvelle fonctionnalité. L'image est aussi publiée sous ce numéro (`ghcr.io/jobi91400/presidentielle-2027:1.3.0`).

## Héberger sur un NAS Synology (Container Manager)

L'image est construite automatiquement par GitHub Actions pour les processeurs Intel/AMD et ARM.

1. Dans **Container Manager**, ouvrir **Projet**, puis **Créer**. Choisir un dossier (par exemple `/docker/presidentielle-2027`) et coller le contenu de `docker-compose.yml`.
2. Lancer le projet. Le site répond sur `http://IP-DU-NAS:8090` (port modifiable dans le fichier).
3. Pour l'exposer sur Internet, passer par **Panneau de configuration > Portail de connexion > Avancé > Proxy inversé** avec un certificat HTTPS.

**Mettre à jour après une modification des données :** dans Container Manager, **Projet > presidentielle-2027 > Action > Construire** (ou `docker compose pull && docker compose up -d` en SSH). Pour que ce soit automatique, ajoutez un container Watchtower.

En ligne de commande, sans Container Manager : `docker build -t presidentielle-2027 .` puis `docker run -p 8090:80 presidentielle-2027`.

## Sources

Sites de campagne des candidats, agrégateurs [trouvetoncandidat.fr](https://trouvetoncandidat.fr/) et [Poligraph](https://poligraph.fr/elections/presidentielle-2027), presse (Public Sénat, Euronews, Le Club des juristes, Toute l'Europe). Repère sondage : YouGov, 9 au 15 décembre 2026, via [Sondax](https://sondax.fr/).
