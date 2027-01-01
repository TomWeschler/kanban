# Les épreuves

Une suite par sujet. Chacune ouvre `index.html` dans un vrai navigateur et
vérifie ce que le code **doit** faire, pas ce qu'il fait.

## Lancer

```bash
python3 -m http.server 8899 --bind 127.0.0.1 &   # depuis la racine du dépôt
npm install playwright --no-audit --no-fund       # une fois
node tests/coeur.js
node tests/vitesse.js
node tests/serveur.js
node tests/jarvis.js
node tests/quotidien.js
node tests/taches.js
node tests/vivant.js
node tests/tenir.js
node tests/sante.js
node tests/cartesconseil.js
node tests/modeles.js
node tests/notes.js
node tests/transverse.js
node tests/boursemoteur.js   # sans navigateur
node tests/bourse.js
node tests/chat.js
node tests/assistant.js
node tests/japonais.js
node tests/japonaisn3.js
node tests/confort.js
node tests/coach.js
node tests/mouvements.js
node tests/lienweb.js
node tests/curseur.js
node tests/lignesvides.js
node tests/maj.js
node tests/cartes.js
node tests/cartesgestion.js
node tests/nba.js
node tests/systeme.js
node tests/finances.js
node tests/conseil.js
node tests/financesformat.js
```

## Les suites

| Fichier | Sujet |
|---|---|
| `coeur.js` | Le cœur : tâches, écriture concurrente, hors ligne, objectifs, ADP, automatismes, signaux, sauvegarde. |
| `vitesse.js` | L'ouverture : le Board avant la connexion, aucun voile, rien de perdu quand on agit trop tôt, écritures croisées, vignettes, service worker (cache, nouvelle version, publication à moitié arrivée, hors ligne). |
| `serveur.js` | Le serveur Apps Script (`serveur/Code.gs`), avec Google et Telegram imités : aucune donnée pro ne sort, envois, sauvegarde, assistant, séance guidée, point du dimanche, cartes, photos, messages du matin et du soir, cap, nuits lues par le serveur. |
| `confort.js` | L'accueil, les cinq espaces du menu, les pages masquées (ADP, Décisions), le mode discret, le focus, les parades, la prévision de fin de mois, Google Health (imité), les raccourcis sur clavier français, l'écran du téléphone. |
| `epure.js` | L'interface épurée, sur téléphone : seize pages sans rien hors de l'écran ni rangée écrasée, la liste des notes, les menus « ⋯ », les volets des fenêtres de saisie. Et ce qui se lit : étiquettes du Board, tailles et contraste dans les onze thèmes, tâches à côté de la quête sur PC. |
| `coach.js` | Le coach : le moteur (charges, forme, semaine, besoins, repas), la page Séance (proposée, cochée, reprise après fermeture, corrigée), le coach et ses quatre vues, la séance guidée, l'assiette, l'assistant (imité). Données inventées. |
| `japonais.js` | L'écriture en lettres latines, le cours N5, le plan jusqu'à l'examen. Le professeur : banque de questions, test de niveau, plan, leçon, carnet d'erreurs, lecture, examen, Anki (imité) et le relais de ses mots. Écrire plus que choisir, les réponses dites autrement, la conversation, « En faire plus ». |
| `japonaisn3.js` | Jusqu'au N3 : les 1 406 mots, les leçons d'écoute et la voiture (lecteur imité), les textes, les huit examens blancs, 45 minutes par jour. Le japonais assez grand sur téléphone et ordinateur. |
| `assistant.js` | Page Jarvis : questions, propositions à valider, annulation, fiche, revue de semaine rangée dans sa note. |
| `quotidien.js` | Trois priorités du jour, clôture du soir, papiers, proches, décisions, objectifs qui suivent une donnée. |
| `sante.js` | Google Health imité : ce qui est lu, les vues Aujourd'hui, Hier et Semaine, les signes de fatigue, le cap. |
| `vivant.js` | Objectifs branchés sur les données, dates de poids, habitudes cochées par les pas, le japonais et Anki. |
| `route.js` | La mise en route : la phrase, les étapes, le sport et l'assiette pendant la montée ; les messages du bot du 25 décembre au 4 janvier ; la ligne du Board, la fenêtre, les habitudes à venir, le travail à étaler. |
| `mouvements.js` | Les gestes en images : le nom écrit librement mène au bon dessin ou à rien, chaque image a ses conseils, la page Séance et la séance guidée au téléphone et sur PC, hors ligne. |
| `taches.js` | Le gestionnaire de tâches : comprendre un titre, choisir selon le jour, tenir le plan, refuser avec une raison, tri éclair, « j'ai 20 minutes », demande du soir à Claude. Trois parties : le moteur, le bot, l'appli. |
| `tenir.js` | Tenir l'année : verdict du poids et tour de taille, moments difficiles, lecture, questions qui reviennent, petite journée, silence. Trois parties : les calculs, les conversations avec le bot, l'appli. Contrôle aussi `donnees/culture.json` : trois questions par leçon, et chaque réponse attendue acceptée. |
| `cartesconseil.js` | Onglet Conseil des cartes : bons achats (signes, filtres, prix en Europe, dossier d'une carte), budget et cartes manquantes, avis sur un prix, doubles à vendre, carte prise dans Telegram, tendances (époques, séries, mes cartes, palmarès, fiche) et contrôle des fichiers de `donnees/`. |
| `boursemoteur.js` | Les calculs de la Bourse, sans navigateur : nettoyage, indicateurs, aucun regard vers l'avenir, frais et taxe, portefeuille simulé, compte réel (divisions, dividendes, rompus), stop d'une position, bilan du mois, paquets de cours. Cours inventés. |
| `bourse.js` | La page Bourse : menu, actions suivies, semaine, taille d'un ordre, réglage du matin, téléchargement, reprise, action divisée, refus de Yahoo, fichier de secours, ordres, stop de chaque action, bilan du mois, screener, graphique, backtest comparé au moteur, mode discret, téléphone. |
| `transverse.js` | Ce qui traverse les sujets : chercher partout, une journée, à venir, bouton Retour, corbeille, liens vers une fiche, chiffres des revues, mode discret, dépense ou nouvelles d'un proche en une phrase. |
| `notes.js` | L'ordre des notes (dates, nombres, glisser, fenêtre « Ranger », même ordre sur l'autre appareil) et la création, ouverte en édition, jamais perdue pendant une relecture. |
| `modeles.js` | Modèles de notes : la fenêtre, chaque modèle, compléter une note, modèles personnels, bilans de trimestre et d'année ; et ce que l'appli lit dans ces notes (capture, rituel du soir, trois choses de la semaine). |
| `jarvis.js` | Côté appli : opérations notées par le serveur, capture en une phrase, quand et où, réglages. |
| `chat.js` | Le chat de bout en bout (objectifs, habitudes et clés secrètes compris) : l'appli dans un navigateur, face au vrai `serveur/Code.gs`, sur le même classeur. Phrases, boutons, annulation, questions, photos, Telegram en miroir, pannes de réseau, serveur ancien, téléphone. |
| `faux-google.js` | Pas une suite : Google, Telegram et Claude imités pour exécuter `Code.gs`, partagés par `serveur.js` et `chat.js`. |
| `classeur.js` | Pas une suite : le classeur Google simulé, au niveau du réseau, que les suites récentes partagent. |
| `lienweb.js` | Poser et rendre un lien vers une page web. |
| `curseur.js` | La position du curseur dans l'éditeur de notes, à travers les reconstructions de l'interface. |
| `lignesvides.js` | Les lignes vides voulues, rendues à la lecture. |
| `cartes.js` | La collection de cartes d'OMEGA : onglet du classeur, images archivées dans Drive et gardées sur l'appareil. |
| `cartesgestion.js` | Gérer la collection : historique de mes prix, ce qui a bougé, vue tableau, revue rapide, ventes, sauvegarde. |
| `nba.js` | Le défi NBA : saisons, paris et leur règlement, statistiques d'équipes et de joueurs lues chez ESPN (simulé). |
| `systeme.js` | Le Système : niveau, rang (G à S), stats, quête quotidienne, annonces. |
| `finances.js` | Les finances, un onglet par année : colonnes de l'onglet Comptes, transactions rangées par leur mois, lignes placées, opérations lues en photo. |
| `conseil.js` | Le comptable et le conseiller : ce qui revient, clôture, plan de la paie, bilan, simulations, répartition, impôts. Données inventées, horloge fixée au 24 décembre 2026. |
| `financesformat.js` | Un fichier rangé par année (« 2026 », « 2027 »…) : placement dans l'onglet de l'année, création d'un onglet manquant et de sa colonne dans Comptes, annulation. |
| `maj.js` | La mise à jour de l'application : les trois paliers, et le refus de boucler en silence. |

Le navigateur est cherché dans `/opt/pw-browsers/chromium` (le lien vers la version installée), à défaut `/opt/pw-browsers/chromium-1194/…` ; sur une
autre machine, indiquer le sien : `PW_CHROME=/chemin/vers/chrome node tests/…`.

## Pourquoi elles sont ici

Elles ont vécu des mois dans un répertoire temporaire, et un redémarrage
d'environnement les a effacées d'un coup — trente-huit suites, deux mille
assertions. Ce qui n'est pas versionné n'existe pas.
