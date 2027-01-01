# Les mouvements en images

Un fichier par mouvement, `<nom>.webp` : deux positions côte à côte (départ,
arrivée), traits clairs sur fond transparent. Une dizaine de kilo-octets chacun,
moins d'un mégaoctet en tout.

**Origine et licence.** Dessins d'[Everkinetic](https://github.com/everkinetic/data)
(Greg Priday et contributeurs), sous licence
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Tous sont
adaptés : recadrés, mis en clair sur transparent, réunis deux par deux. Dix
n'existaient pas et sont composés à partir de ces dessins : `squat`, `goblet`,
`fentes`, `swing`, `rowing-kettlebell`, `developpe-epaules-kettlebell`, `planche`,
`pompes-piquees`, `releve-genoux-suspendu`, `rameur`. Les images de ce dossier
sont donc sous la même licence, CC BY-SA 4.0.

**Ajouter un mouvement.** Une ligne dans `BASE` (`outils/mouvements/fabriquer.js`)
avec le numéro du dessin d'origine, puis
`node outils/mouvements/fabriquer.js <dossier de travail> <nom>`, puis une ligne
dans `MV` (`app.js`) : comment reconnaître le nom, l'image, sa largeur, deux ou
trois conseils. L'épreuve `tests/mouvements.js` vérifie que tout se répond. Une
image refaite : augmenter `MV_BASE`, sinon les appareils gardent l'ancienne.
