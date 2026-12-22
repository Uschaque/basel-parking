# Vérifier les relevés de stationnement

## Un parking ouvert peut être complet

La [capture du README](preview.png) utilise deux relevés simulés. Les deux parkings sont ouverts. Storchen annonce zéro place libre sur 142. Clarahuus ne fournit aucun nombre de places libres. Seul Storchen doit afficher un taux d’occupation de 100 %.

Le [test navigateur](../basel_parking/tests/browser.v4.test.cjs) vérifie ce cas ainsi que celui de Post Basel, où le nombre de places libres est connu mais la capacité manque. À City, un doublon sans date valide arrive après un relevé horodaté. Le premier chiffre doit rester visible.

## Contrôle sur le site

1. Dans l’onglet Réseau du navigateur, chercher la requête contenant `100088`. Comparer les champs `free`, `total` et `published` avec la carte du même parking.
2. Bloquer les requêtes vers `data.bs.ch` et actualiser les résultats. Les anciens chiffres doivent disparaître. Rétablir l’accès et relancer la requête.
3. Choisir une heure future. La requête vers `100014` doit porter sur le jour de la semaine et l’heure choisis à Bâle. Changer de langue et vérifier que la sélection reste intacte.

Le [guide de développement](../basel_parking/README.md) indique comment lancer les tests. Chromium simule un écran de 375 × 667 pixels. Le rendu sur un iPhone physique reste à vérifier.

## Cas à surveiller

La capacité publiée pour Badischer Bahnhof diffère de celle indiquée pour les visiteurs. Le site conserve le nombre de places libres communiqué, mais masque le pourcentage et l’estimation. Pour Anfos, certaines ouvertures exceptionnelles demandent une confirmation de l’exploitant.

- [Capacité du Badischer Bahnhof](https://www.parkleitsystem-basel.ch/parkhaus/badbahnhof.html)
- [Horaires d’Anfos](https://www.parkleitsystem-basel.ch/parkhaus/anfos.html)
- [Dates du carnaval](https://www.basel.com/en/events/carnival)
