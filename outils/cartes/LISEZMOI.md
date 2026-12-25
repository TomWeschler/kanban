# Les données des sets et des lignées

La vue « Par set » de la page Cartes s'appuie sur des tables écrites dans
`index.html` : `CA_SETS` (six sets complets), `CA_LIGNEES` (les familles
d'évolution) et `CA_RARETES` (la rareté de chaque case). Elles viennent des
données ouvertes de deux projets, qu'il faut d'abord récupérer :

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/PokemonTCG/pokemon-tcg-data.git ptcg
(cd ptcg && git sparse-checkout set --no-cone sets/ /cards/en/)
git clone --depth 1 --filter=blob:none --sparse https://github.com/tcgdex/cards-database.git tcgdex
(cd tcgdex && git sparse-checkout set --no-cone /data/ /data-asia/)
```

Puis, depuis la racine du dépôt :

```bash
python3 outils/cartes/lignees.py ptcg tcgdex   # réécrit CA_LIGNEES
python3 outils/cartes/raretes.py ptcg tcgdex   # réécrit CA_RARETES — toujours après
node tests/cartes.js                           # vérifier
```

**Ajouter une lignée** : une ligne dans `FAMILLES` de `lignees.py` (noms
anglais, noms japonais, titre affiché) et ses noms français dans `FR`.

## Les tendances de prix

`tendances.py` écrit les quatre fichiers de `donnees/` que lit l'onglet Conseil :

```bash
python3 outils/cartes/tendances.py relever    # prend les relevés du 24 qui manquent
python3 outils/cartes/tendances.py frais      # pareil, plus les prix d'hier et leurs points de comparaison
python3 outils/cartes/tendances.py calculer   # contrôle, puis réécrit donnees/*.json
node tests/cartesconseil.js                   # vérifier
```

Il faut 7-Zip (`7z`), ou à défaut `pip install py7zr`. La méthode et ses limites
sont en tête du script.

| Fichier | Contenu | Lu |
| --- | --- | --- |
| `tendances.json` | époques, séries, palmarès | à l'ouverture du Conseil |
| `tendances-cartes.json` | cinq durées par carte, et ses signes | à l'ouverture du Conseil |
| `achats.json` | cartes à quatre signes ou plus, et la mesure des signes | à l'ouverture du Conseil |
| `achats-courbes.json` | prix mois par mois des cartes d'au moins 5 $ | à l'ouverture d'un dossier |

**Les cinq signes d'un bon achat** (`signes_de`, `juger`, `preuve`) sont décrits en
tête du script. La mesure est refaite à chaque calcul et s'affiche dans l'appli :
si les cartes à quatre signes ne font plus mieux que les autres, la page le dit.
Un numéro qui porte plusieurs produits (motif Poké Ball, avant-première…) n'est
représenté que par sa carte ordinaire.

**Tout seul, ou à la main.** L'action GitHub « Tendances des cartes »
(`.github/workflows/tendances.yml`) fait ce travail le 25 de chaque mois. Pour
la lancer : onglet *Actions* du dépôt → *Tendances des cartes* → *Run workflow*
(le lien « Mettre à jour » de l'onglet Conseil y mène). Sous sept jours, elle ne
reprend pas de prix, sauf si la case est cochée. Si le résultat paraît amputé,
elle s'arrête et l'appli garde les prix d'avant.

**`releves/` ne se vide pas.** TCGCSV, la source, demande de ne jamais
retélécharger une archive déjà prise : elles sont donc gardées là, compressées,
environ 0,23 Mo chacune.

## Pourquoi ces scripts sont ici

La première version de `lignees.py` vivait dans un répertoire temporaire. Un
redémarrage de l'environnement l'a effacée, et il a fallu la réécrire. Ce qui
n'est pas versionné n'existe pas.
