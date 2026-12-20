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
2. Publier : GitHub Pages republie le site automatiquement à chaque modification de la branche `main`.

## Sources

Sites de campagne des candidats, agrégateurs [trouvetoncandidat.fr](https://trouvetoncandidat.fr/) et [Poligraph](https://poligraph.fr/elections/presidentielle-2027), presse (Public Sénat, Euronews, Le Club des juristes, Toute l'Europe). Repère sondage : YouGov, 9 au 15 décembre 2026, via [Sondax](https://sondax.fr/).
