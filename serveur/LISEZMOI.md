# Le serveur

Un petit programme qui tourne chez Google, sur ton compte : toutes les minutes, ou toutes
les cinq minutes si Telegram lui apporte les messages (étape 1 bis).
Il fait ce que l'appli ne peut pas faire quand elle est fermée :

- **recevoir** tes messages, de Telegram ou du chat de l'appli, et les ranger (tâche, note, mesure, coche) ;
- **envoyer** le brief du matin, le point de midi s'il y a du neuf, la clôture du soir ;
- **rappeler** une tâche du jour à son heure (« payer la cantine vendredi 18h ») ;
- **sauvegarder** chaque nuit les deux classeurs (Kanban et Finances) ;
- **interroger l'assistant**, sur ton abonnement Claude (étape 2, facultative) ;
- **préparer** la revue de la semaine, tes séances, le menu, un atelier de japonais.

## Parler au bot

Écris-lui comme à quelqu'un. Il n'y a qu'un interlocuteur : aucune commande à connaître, et
personne à désigner. `aide` rappelle tout ce qui suit.

| Tu veux | Tu écris | Il répond |
|---|---|---|
| **Noter** | `payer la cantine vendredi 18h` · `rappelle-moi dans 2 h de sortir le linge` · `mangé 3 œufs et du riz` · `poids 82,4` · `note : …` | tout de suite |
| **Voir** | `bonjour` · `j'ai quoi demain ?` · `et lundi ?` · `ma semaine` · `toutes mes tâches` · `ma séance` · `mon assiette` · `ma nuit` · `mes objectifs` · `mes habitudes` | tout de suite |
| **Noter une dépense, un proche** | `payé 12,50 € boulangerie` · `vu Marie hier` · `idée cadeau Marie : un livre` | tout de suite |
| **Changer** | `c'est fait pour la cantine` · `décale le dentiste à jeudi 10h` · `reporte tout à demain` · `supprime le rendez-vous` | tout de suite |
| **Objectifs et habitudes** | `repousse l'objectif lire 12 livres à 2028` · `mets l'habitude étirements en pause jusqu'au 15 janvier` · `reprends les étirements` | tout de suite |
| **La bourse** | `cours de LVMH` · `signaux` · `mes stops` · `bilan bourse` · `bilan bourse de novembre` | tout de suite |
| **Tenir** | `mon cap` · `change mon cap` | tout de suite |
| **Le poids** | `poids 82,4` · `tour de taille 92` · `mon verdict` | tout de suite |
| **Un moment difficile** | `j'ai faim` · `j'ai envie de sucre` · `j'ai craqué` | tout de suite, un seul geste |
| **Lire** | `nouveau livre : Sapiens, 500 pages` · `lu 12 pages` · `page 143` · `j'ai fini Sapiens` · `retenu : …` · `mes livres` | tout de suite |
| **Apprendre** | `ma leçon` · `encore une leçon` · `révise-moi` · `apprends-moi la Révolution française` | tout de suite, une à trois minutes pour un sujet demandé |
| **Quand rien ne va** | `petite journée` | tout de suite, trois gestes |
| **Reprendre après une pause** | `je reprends en douceur lundi` · `je commence le 28 décembre, à fond le 4 janvier, au retour des congés` · `mise en route` | le programme, à confirmer d'un doigt |
| **Demander** | `par quoi je commence ?` · `je peux me permettre 300 € ?` · `explique-moi は et が` · une phrase en japonais, qu'il corrige | une à trois minutes |
| **Faire préparer** | `prépare ma semaine de sport` · `fais-moi un menu` · `fais le point sur ma semaine` · `un atelier de japonais` | une à cinq minutes |
| **À la salle** | `je commence ma séance` · `séance à 18h30` | tout de suite, un mouvement à la fois |
| **Acheter une carte** | `la cote de Dracaufeu 151` · `Dracaufeu 199 à 45 €, bon prix ?` | tout de suite |
| **Le dimanche** | `point du dimanche`, ou attends 17 h 30 | une question à la fois |
| **Envoyer une photo** | ta compta, ton assiette, une carte Pokémon | une à trois minutes |
| **Raconter** | `j'ai mal au genou` · `pas dispo mardi` · `retiens que je préfère le matin` | tout de suite, et il s'en souvient |

Quelques réflexes :

- **`oui` ou `non`** répond à sa dernière question. Si vous avez parlé d'autre chose depuis, il te remontre
  sa proposition avant de l'appliquer. Les boutons numérotés valident une seule ligne.
- **`annule`** défait ce qui vient d'être noté ou changé, et tout ce qu'un seul « oui » a validé.
  Supprimer demande toujours confirmation. Seule une séance déjà rangée se corrige dans l'appli.
- **Une date ou une heure seule** (`plutôt mardi`, `18h`, `10h30, à la maison`) corrige la tâche dont
  vous venez de parler, ou la première tâche du matin qui n'a pas d'heure.
- **S'il te pose une question**, réponds simplement : il garde le fil. Pour revenir sur un ancien
  message, utilise « Répondre » de Telegram.
- **S'il a mal compris** : `tâche : …` force une tâche, `? …` force une question, et le bouton « C'était une
  question » rattrape une tâche créée à tort.
- **La voix** : prends le micro du clavier, qui écrit ce que tu dis. Ni message vocal, ni vidéo.
- **Le menu « / »** garde les raccourcis : `/jour`, `/taches`, `/semaine`, `/seance`, `/repas`…

### Depuis l'appli

Le bouton 💬 en haut de l'appli (ou la touche **J**) ouvre la même conversation : mêmes phrases, mêmes boutons,
photos comprises. Sur ordinateur elle se place à côté de la page, sur téléphone elle prend l'écran.

- **Un seul fil, lu dans l'appli.** Elle montre aussi ce qui s'est dit sur Telegram. L'inverse n'est pas vrai :
  ton téléphone ne sonne pas quand tu écris depuis l'appli.
- **Plus direct.** Une tâche dictée apparaît aussitôt sur le Board, et `annule` agit tout de suite.
- **« / »** ouvre les raccourcis, **↩** répond à un message précis, **Entrée** envoie, **Maj + Entrée** va à la ligne.
- **Sans réseau**, le message reste avec « Réessayer ». Il ne sera jamais compris deux fois.

Il faut la version 12 du serveur ou une plus récente, et l'étape 1 bis (l'application web). Telegram, lui, n'est pas nécessaire.

Ce qui reste dans l'appli : créer un objectif, remplir ton profil et ta fiche, ouvrir l'accès à tes
finances, faire les exercices de japonais.

## Les messages du matin et du soir

**Le matin**, à 7 h 30 : ta nuit, une phrase qui change chaque jour, tes trois priorités, la séance et ce qui mérite
ton attention. La phrase est écrite par Claude à partir de tes données. Elle compte pour une demande par jour et
se coupe dans ⋯ → **Jarvis** (« Mot du matin »). Sans elle, ou s'il répond trop tard, le bot en tire une de ce
qui s'est passé la veille, jamais la même deux jours de suite.

**Le soir**, à 21 h : ce que la journée a été, tes habitudes et ton humeur à toucher du doigt, les trois tâches de
demain (voir plus bas), et une question qui change. Ta réponse va dans la note du jour, avec la question. Si rien n'est coché,
il te demande ce qui a pris la place, au plus une fois tous les trois jours :

- *le temps* : une seule tâche pour demain ;
- *l'énergie* : l'heure à laquelle te coucher ;
- *pas clair* : tu écris le premier geste, il devient une tâche ;
- *un imprévu* : c'est noté, rien d'autre ;
- *j'ai avancé, sans cocher* : les boutons pour rattraper.

**Le cap.** Trois habitudes au plus, pendant deux semaines. Le soir, il ne te demande que celles-là. À la fin, il te
dit ce que tu as tenu et ce qui a bougé pendant ce temps : sommeil, pas, humeur, tâches.

**Les habitudes cochées seules.** Si le titre le dit, l'appli coche d'après tes données : « 5 000 pas », « Japonais 20 min », « Anki »,
« Lecture 10 pages », « Leçon de culture » (trois questions répondues dans la journée, celles d'une leçon ou celles à revoir, dans Savoir → Culture ou au bot). Décochée à la main, elle ne revient pas.
Pour enlever d'un coup celles en pause : **Habitudes → Toute → Supprimer les … en pause**, en bas. Elles restent trente jours dans la corbeille.

**Les objectifs.** Quand un délai arrive au bout, il demande une fois quoi en faire : atteint, trois mois de plus, ou en pause.

## Tes tâches : comment il choisit

Trois quarts d'heure avant le message du soir, il relit toute ta liste, essaie de comprendre chaque tâche et choisit
au plus trois tâches pour demain. Il tient compte de ta fiche (horaires, énergie, priorités), de son carnet, de tes
objectifs, du jour (travail, repos, magasins fermés) et de tes refus. Chaque proposition dit **quand**, **combien de
temps** et **pourquoi**. Le matin, ce sont les mêmes ; elles ne changent plus de la journée, dans l'appli comme ici.
Si Claude ne répond pas, un calcul fait le choix avec les mêmes règles.

Un soir sur trois au plus, il peut proposer **une** tâche nouvelle, si un objectif n'en a aucune en cours.

**Ce qui l'aide**, du plus utile au moins utile :

1. **Trier une fois.** Écris `trie mes tâches` ici, ou « 🧹 tâches à préciser » dans Aujourd'hui. Une tâche à la fois,
   déjà à moitié remplie : durée, nature, date, importance. Ce que tu dis là l'emporte toujours sur ce qu'il devine,
   et sert aux tâches qui se ressemblent.
2. **Un verbe et un objet.** « Appeler le garage » se comprend, « Garage » non.
3. **La vraie nature de la date.** *D'ici là* : un souhait. *Ce jour-là* : il n'en parle pas avant. *Dernier délai* :
   quelqu'un l'attend, il compte à rebours et ne le déplace jamais.
4. **Dire pourquoi, en refusant.** « ↻ Pas aujourd'hui » demande une raison : *pas le temps* (elle change de jour),
   *pas clair* (il cherche un premier geste), *j'attends quelqu'un* (il propose de relancer au bout d'une semaine),
   *plus utile* (supprimée). Une autre prend la place.
5. **Relier une tâche à un objectif** quand elle le fait avancer.

**Sur le moment.** « J'ai 20 minutes », « que faire maintenant ? » : la réponse vient tout de suite, sans Claude, avec
ce qui tient à cette heure-là.

La préparation du soir compte pour une demande par jour. Elle se coupe dans ⋯ → **Jarvis** (« Les trois de demain »).

## La mise en route

Il faut la version 16. Pour commencer, ou reprendre après une pause, sans tout remettre le même jour.

- **Avant le premier jour** : silence. Seule passe une tâche à faire le jour même, ou une vraie échéance. La veille au soir, le programme du lendemain.
- **La montée** : les habitudes arrivent par trois au plus, à chaque étape. Deux séances courtes par semaine, sans matériel pendant les congés.
  On mange normalement, protéines d'abord. Aucun reproche sur ce qui n'a pas commencé.
- **Les congés** : les tâches du travail attendent le jour du retour. Ce matin-là, un bouton les étale sur quatre jours ouvrés.
- **Le plein régime** : toutes les habitudes, tes jours de séance, la cible de calories. Il dit ce qui a été tenu ; sous 40 %,
  il propose une semaine de plus en douceur.

Pour déplacer une habitude d'une étape à l'autre : dans l'appli, la ligne 🌱 en haut du Board. Pour l'arrêter : « Tout enlever », dans cette fenêtre ou après `mise en route` au bot.
Tout compte aussitôt, avec tes jours et ta durée de séance habituels ; les congés restent posés.

## Tenir toute l'année

Il faut la version 15. Rien à régler : tout part de ce que tu écris.

- **Le verdict de la semaine.** Il regarde ta tendance de poids sur les dernières semaines, et ton tour de taille si tu le mesures.
  Il dit une chose : continuer, ou en changer **une seule**, pendant deux semaines. Le ruban se passe à mi-chemin entre
  les côtes et la hanche, en fin d'expiration.
- **Les moments difficiles.** `j'ai faim`, `j'ai craqué` : un geste simple, sans reproche, puis la cause d'un doigt si tu veux.
  Au bout de quelques fois, il montre ce qui revient : une heure, un jour, une cause. Ce n'est pas un avis médical :
  si ces moments deviennent fréquents ou te font souffrir, parles-en à ton médecin.
- **La lecture.** Tes pages avancent le livre en cours et l'objectif de l'année. Une idée `retenu : …` t'est redemandée
  le lendemain, puis de plus en plus loin.
- **La leçon du jour.** Cinq minutes d'histoire, de sciences, d'art ou d'économie, et trois questions. Elles reviennent après
  1, 3, 7, 16, 35 et 90 jours ; une erreur les ramène au lendemain. Les leçons du programme ont été vérifiées avant d'être publiées.
  Celles que tu demandes (`apprends-moi …`) sont écrites par Claude à la minute : garde un œil critique.
- **La petite journée.** Trois gestes de cinq minutes, pas de message de midi, un soir court. `journée normale` remet tout.
- **Le silence.** Après trois jours sans un mot, il ne pose plus qu'une question : « Comment ça va ? ». Une échéance proche passe quand même.

Tout se fait aussi dans l'appli : **Savoir → Culture**, **Sport → Coach**, et la page **Aujourd'hui**.
Pour ne plus voir la leçon le matin : **Jarvis → réglages → La leçon du jour**.

## Les photos

Envoie l'image, seule ou avec un mot (`compta`, `mon midi`, `carte à 45 €`). Sans un mot, il demande
ce que c'est. Plusieurs captures d'un coup partent ensemble.

- **Ta compta.** Il recopie les opérations et te les montre. Tu dis « oui », et elles t'attendent dans l'appli,
  page **Finances** : elle propose le type d'après ton fichier, tu corriges, tu places. Rien ne s'écrit
  avant. Un commerçant corrigé une fois l'est pour les suivantes. Cache ce que tu ne veux pas envoyer, le solde par exemple.
- **Ton assiette.** Calories et protéines estimées, notées comme un repas écrit. `annule` la retire.
- **Une carte Pokémon.** Il lit le nom et le numéro, puis compare la cote et le prix, et te propose de l'ajouter.

L'image reste chez Telegram : le serveur ne la copie nulle part. Claude la lit par un lien valable pour cette
seule demande, qui se ferme avec la réponse, ou au bout d'une demi-heure. Il faut l'assistant (étape 2).

Depuis le chat de l'appli, elle ne passe pas par Telegram : elle attend dans la mémoire du script, qui
l'efface au bout de deux heures.

### Les photos de suivi du coach (facultatif)

Pour que le coach juge une évolution, crée dans ton Drive un dossier nommé exactement `Kanban — suivi du coach`, et mets-y des
photos nommées avec la date et la vue : `AAAA-MM-JJ face.jpg`, `profil`, `dos`. Il ouvre la première série et la dernière, quand
tu demandes un `bilan sport` ou que tu lui parles de ton physique. Il faut la version 14.

- Elles restent dans ce dossier. L'appli ne les montre pas, le classeur et Telegram ne les reçoivent pas.
- Claude, lui, les voit : il les ouvre par un lien valable pour cette seule demande. Il a pour consigne de ne pas les décrire
  dans sa réponse, qui reste dans la conversation.
- Pour arrêter, vide le dossier ou renomme-le.

## Ce qui sort, et ce qui ne sort pas

Toutes tes tâches sont lues, celles des projets ADP comprises : titre, date, heure,
lieu, importance, projet, reports, et ce qui est précisé de chacune (durée, nature, sorte de date, objectif,
premier geste, raison d'un refus). Leurs notes, leurs sous-tâches et le nom de qui tu attends ne partent pas.
Pour restreindre : ⋯ → **Jarvis** → décoche **Toutes mes tâches**, puis choisis les projets.

L'onglet ADP, lui, n'est jamais lu : ni projets, ni contacts, ni jalons, ni budgets, ni
journaux ne partent vers Telegram ou vers l'assistant. `tests/serveur.js` le vérifie.

Exception évidente : ce que **tu** écris ou photographies pour le bot passe par Telegram, captures de ta
banque comprises.

La conversation est gardée dans ton classeur, onglet `jarvis_chat` : les trois cents derniers messages, ceux de
Telegram compris. Cet onglet n'est jamais envoyé à Claude. Pour tout effacer, vide-le.

Ce dépôt est public. Aucun jeton n'y figure : ils vont dans les « Propriétés du
script », visibles de toi seul. Ne les colle jamais ici, ni dans une conversation.

### Une clé secrète envoyée par erreur

Depuis la version 13, un message qui ressemble à une clé (jeton Telegram, Claude, Google, GitHub…) n'est ni noté,
ni transmis. Le bot efface le message de Telegram et te prévient. L'appli refuse aussi d'en faire une tâche, et
propose de supprimer celles qui en contiennent déjà, sans passer par la corbeille.

Une clé qui a traîné quelque part se remplace, même si tu l'as effacée :

- **Telegram** : écris `/revoke` à @BotFather, choisis ton bot, puis mets le nouveau jeton dans la propriété `TELEGRAM_JETON`.
- **Claude** : refais le jeton de la tâche planifiée « Jarvis » (étape 2), puis mets-le dans `CLAUDE_JETON`.

Les propriétés sont dans Apps Script : **⚙ Paramètres du projet** → **Propriétés du script**.

## Bon à savoir

- **Rappels.** Une tâche du jour qui porte une heure te vaut un message à cette heure, avec
  « Fait », « Dans 1 h » et « Demain ». Il peut tomber quatre minutes en avance, jamais en
  retard. Le délai se règle dans ⋯ → **Jarvis** (à l'heure, 10, 30 ou 60 minutes avant, jamais).
- **Le matin, sans bruit** (version 17). Le message du matin arrive sans son ni vibration, tous les jours,
  quelle que soit son heure. Avant neuf heures, un bilan ou une leçon ratée ne sonnent pas non plus. Sonnent toujours :
  le rappel d'une tâche à son heure, une réponse, et le quart d'heure avant ta séance (il se coupe dans ⋯ → **Jarvis**).
- **Week-ends et jours fériés.** Les projets du travail (GLD, DCB, Airside, à changer dans les
  réglages) sortent des trois priorités ; une ligne dit combien de tâches attendent, et
  jusqu'à quand. `/taches` les montre toujours, et une tâche choisie à la main reste.
- **Une panne chez Google.** Ton message est gardé et retenté pendant une heure. S'il ne passe
  toujours pas, le bot te rend le texte. Une préparation ratée est retentée quatre fois,
  toutes les demi-heures.
- **Sa mémoire.** Ce que tu dis de toi ne devient pas une tâche : il le retient. Voir plus bas.
- **Vos échanges.** Une question part avec les quatre derniers échanges des dernières
  vingt-quatre heures. Ceux qui parlent d'argent n'y sont plus si tu fermes l'accès aux finances.

## Étape 1 — Installer (Telegram et sauvegarde)

1. **Le bot.** Dans Telegram, ouvre une conversation avec **@BotFather**, envoie
   `/newbot`, choisis un nom puis un identifiant qui finit par `bot`. Il te répond
   avec un jeton du type `123456:ABC…`. Garde-le sous la main.
2. **Le programme.** Va sur <https://script.google.com> → **Nouveau projet**.
   Efface ce qui s'y trouve et colle tout le contenu de
   [`Code.gs`](https://raw.githubusercontent.com/TomWeschler/kanban/main/serveur/Code.gs).
   Enregistre (Ctrl + S) et nomme le projet « Jarvis ».
3. **Le jeton.** Roue dentée à gauche (**Paramètres du projet**) → tout en bas,
   **Propriétés du script** → **Ajouter** : propriété `TELEGRAM_JETON`, valeur : le
   jeton de BotFather. Enregistre.
4. **Lancer.** Retour à l'éditeur (`< >`). En haut, choisis la fonction
   **installer**, puis **Exécuter**. Google demande l'autorisation : c'est ton
   propre programme, donc « Google n'a pas validé cette application » est normal →
   **Paramètres avancés** → **Accéder à Jarvis**.
5. **Relier.** Le journal d'exécution affiche une ligne `/start 123456`. Envoie-la
   à ton bot. Il répond « Relié » dans la minute ; à partir de là, il ignore tout
   le monde sauf toi.

Pour vérifier : envoie `/etat`, puis `/sauvegarde`. Les copies arrivent dans le
dossier Drive « Kanban — sauvegardes » : quatorze jours, plus le premier de
chaque mois pendant un an.

## Étape 1 bis — Des réponses immédiates (facultatif)

Sans rien faire de plus, le bot répond en une minute au pire, et plus vite dans la
foulée d'un premier message. Pour du presque immédiat :

1. **Déployer** → **Nouveau déploiement** → type **Application Web**. Exécuter en
   tant que : **moi**. Accès : **tout le monde**. Copie l'adresse, qui finit par `/exec`.
2. Propriétés du script : ajoute `URL` avec cette adresse, puis relance **installer**.
3. Exécute **modeInstantane**, écris au bot, puis exécute **verifier**. Si Telegram
   n'aime pas la façon dont Google répond, le serveur revient seul à la relève.

« Tout le monde » veut dire que l'adresse est joignable, pas que tes données sont
lisibles : sans le mot de passe que le serveur a tiré au sort, elle ne fait rien.

## Étape 2 — Brancher l'assistant (sur ton abonnement Claude)

Pas de clé à payer : chaque question ouvre une **tâche planifiée** de ton compte
Claude, qui répond puis s'arrête. Ça compte dans les limites de ton abonnement,
d'où un plafond de 15 demandes par jour, réglable dans l'appli. Une fois atteint, le bot propose
« 5 de plus aujourd'hui ».

Il faut avoir fait l'étape 1, et les points 1 et 2 de l'étape 1 bis (Claude répond
sur l'adresse de l'application web).

**Les points 1 et 2 sont faits** (24 décembre 2026) : la tâche « Jarvis » et son
environnement existent. Reprends au point 3. Ils restent décrits pour pouvoir les refaire.

1. **La tâche.** Sur <https://claude.ai/code/routines>, crée une tâche « Jarvis »
   sans horaire, sans dépôt et sans connecteur. Comme instructions, colle le
   contenu de [`assistant.md`](https://raw.githubusercontent.com/TomWeschler/kanban/main/serveur/assistant.md).
2. **Son environnement.** Réseau limité à deux adresses : `script.google.com` et
   `script.googleusercontent.com`. L'assistant ne peut alors écrire nulle part ailleurs.
3. **Le déclencheur.** Ouvre la tâche, menu à côté de son nom → **Edit**. Ligne
   **Trigger** : **+** → **API**. Copie la **Fire URL**, puis **Generate token** et
   copie le jeton : il ne s'affiche qu'une fois. Rien d'autre à enregistrer.
4. **Relier.** Propriétés du script : `CLAUDE_URL` (l'adresse donnée avec le jeton,
   qui finit par `/fire`) et `CLAUDE_JETON`. Relance **installer**.

Pour vérifier : écris au bot « par quoi je commence ? ». Il dit qu'il regarde, puis
la réponse arrive. Dans l'appli, c'est la page **Jarvis** (G puis J).

**À quel moment** : à chaque demande, le serveur relit ton classeur, en tire ce qui sert et
l'envoie avec ta question. Claude ne garde rien d'une demande à l'autre : sa mémoire, ce sont ta
fiche, ce que le bot a retenu et vos derniers échanges, que le serveur lui remet à chaque fois.

**Ce qu'il reçoit** : ce que ta question touche, et rien de plus.

| Ta question parle de | Ce qui part |
|---|---|
| ta journée, tes objectifs, un peu de tout | tâches, habitudes, objectifs, mesures (90 jours), séances, papiers (titre et date), proches (nom, anniversaire, dernière nouvelle) |
| ton sport, ton corps, tes repas | ton profil, tes séances, tes repas, ta ligne directrice, tes pesées, pas et sommeil |
| ton argent | tes finances, seulement si tu les as ouvertes (voir plus bas), et tes tâches |
| le japonais | les points vus et ceux qui t'échappent, tes erreurs, tes scores, ton relevé d'Anki |

Ta fiche part toujours. Une question qui touche plusieurs sujets part avec chacun d'eux. S'il manque
quand même quelque chose, le serveur renvoie la même question avec le reste, une fois, sans rien te
demander ; cela compte pour une demande de plus. **Jamais** : l'onglet ADP, les notes, les décisions.

**Ce qu'il peut faire** : proposer. Créer, déplacer, modifier ou supprimer une tâche ne
s'applique qu'après ton « oui », dans l'appli ou sur Telegram. Seule exception : il retient de lui-même
deux lignes au plus par réponse. Il te les montre, et « Effacer » les retire.

## Ce qu'il retient de toi

| Tu écris | Il retient |
|---|---|
| `j'ai mal au genou depuis hier` | sous « Sport et santé », quatre semaines |
| `pas dispo mardi` | sous « Toute ta vie », jusqu'à mardi |
| `retiens que je préfère le matin` | sous « Organisation », jusqu'à ce que tu l'effaces |
| `mon loyer passe à 900 €` | sous « Argent », relu seulement si tes finances sont ouvertes |
| `que sais-tu de moi ?` | il te montre tout, avec un bouton pour effacer |

Chaque ligne arrive avec trois boutons : demander un avis tout de suite, « C'est une tâche » s'il
s'est trompé, « Annuler ». Tout se lit et se corrige dans l'appli, page **Jarvis**.

## Le sport et les repas

Rien à installer : remplis ton profil dans l'appli (**Sport** → **Coach** → **Profil**). Sans lui, le
bot ne peut préparer ni séances ni menu, et te le dit.

`ma séance` donne celle du jour avec tes charges, et des boutons pour la raccourcir, la faire à la
maison ou la noter. `je commence ma séance` te guide mouvement par mouvement : réponds « fait » ou ta charge.
Donne-lui une heure (`séance à 18h30`) et il te prévient un quart d'heure avant ; pas possible, il te
propose un autre jour. Le lundi matin, il demande ta pesée. `mangé …` estime le repas ; un plat inconnu est estimé par Claude.

Le dimanche à 18 h, il propose les séances de la semaine, et le menu avec sa liste de
courses si tu l'as coché (⋯ → Jarvis). Rien ne s'écrit sans ton « oui ».

Les besoins viennent d'une formule (Mifflin-St Jeor), puis de tes propres chiffres après
deux semaines de repas et de pesées. Ce sont des repères, pas un avis médical.

## Le point du dimanche

À 17 h 30 (à régler dans ⋯ → **Jarvis**), il te propose dix minutes, une question à la fois : les retards, la
compta, la pesée, les séances de la semaine, le menu, un proche dont tu n'as plus de nouvelles, puis lundi. Il
saute ce qui n'a pas lieu d'être. Chaque réponse coche l'habitude qui va avec. « Suite » passe, « Arrêter » arrête.

## Le japonais

Tout se joue dans l'appli : **Savoir → 日本語**, bouton **Commencer**. Une seule séance par jour, que le professeur compose :
quarante-cinq minutes environ, d'une traite le soir ou en deux fois.

1. **Ce que tu allais oublier.** Chaque leçon tenue garde sa propre date de retour, calculée sur tes réponses. Tes fautes reviennent aussi.
2. **Une leçon neuve, une seule**, du N5 au N3, dans l'ordre. Trop de révisions, ou trop de fautes : il n'en donne pas ce jour-là, et dit pourquoi.
3. **Une conversation** dans Claude, à l'écrit ou à la voix : le dimanche au début, puis deux fois par semaine dès la moitié du N5. Huit échanges, avec la grammaire que tu connais. L'appli prépare la consigne ; au retour, colle le bilan, et tes fautes rejoignent les révisions.
4. **Une écoute** tous les quatre jours : quatre questions sur des dialogues par de vraies voix.
5. **Un texte** : un par semaine en N5, tous les quatre jours en N4, tous les trois jours en N3. D'abord ceux du cours, un par chapitre ; ensuite ceux que Claude écrit pour toi, préparés d'avance.
6. **De la pratique**, quand il reste du temps : dialogues, dictée, mots en phrase, du français vers le japonais, ou un atelier écrit par Claude.
7. **Anki**, quinze minutes, quand tu veux dans la journée. Pas encore fait le soir : il ferme la séance.

**Tu écris plus que tu ne choisis** : deux exercices sur trois dans une leçon, presque tous en révision. Une phrase juste dite autrement compte :
groupes dans un autre ordre, 私は sous-entendu, じゃないです pour ではありません. Bloqué ? « Un coup de pouce » donne les mots, pas la phrase.
L'appli se trompe encore parfois : **C'était juste** rend le point.

**En faire plus** : chaque étape faite garde un **＋**, qui en lance une autre du même genre (la leçon suivante, une autre scène, dix mots de plus…).
Le bouton sous la séance ouvre tout le reste, le plus utile d'abord. Une autre leçon, une conversation, un texte, des révisions
d'avance, autant que tu veux. Rien ne se paie le lendemain, sauf les révisions que chaque leçon ajoute.

**En voiture** : bouton **En voiture**, réseau nécessaire. La leçon d'écoute du moment, quelques phrases de tes leçons, la leçon encore, puis les
deux précédentes. Les boutons du volant et du casque marchent. Les questions arrivent dans la séance du soir. Les voix viennent
d'[Irodori](https://www.irodori.jpf.go.jp/), © The Japan Foundation : 72 leçons, de débutant à pré-intermédiaire.

**Les examens blancs** (**日本語 → Professeur → Examen blanc**) : deux avant le JLPT N4 de décembre 2027, puis un par mois de janvier à juin 2028,
un dimanche. Une heure environ, en trois sections au chronomètre, qui peuvent se faire à des moments différents. La note sur 180 est une estimation :
le vrai barème tient compte de la difficulté. La section la plus faible revient ensuite plus souvent dans tes séances.

**L'atelier** ne travaille que ce que tu as déjà vu. Un nouveau se prépare le matin, une fois le précédent fait, à partir de cinq leçons.
`un atelier de japonais` en demande un tout de suite. Le message du matin dit combien de points sont à rafraîchir.

**Anki** se règle une fois, sur l'ordinateur, Anki ouvert avec l'extension AnkiConnect (code 2055492159) :
**日本語 → Progrès → Relier Anki**, puis **Laisser le professeur régler Anki**.

- Ses cartes vont dans le paquet « 日本語 · Professeur », à ouvrir en premier : cinq mots et une phrase par leçon tenue, plus les fautes qui reviennent.
- Un mot déjà dans ton grand paquet n'est pas recréé. S'il y dormait, sa carte passe dans celui du professeur.
- Quand ton grand paquet n'a plus rien de neuf, il prend le relais : 1 406 mots courants, chacun dans une phrase, du plus simple au niveau N3.
- Il garde un paquet de mots (Kaishi s'il est là) et un de kanji (RTK), et met les autres en pause. Rien n'est supprimé.
- Gros retard : 90 révisions par jour, les mieux sues d'abord, et rien de neuf hors de tes leçons jusqu'à ce qu'il soit résorbé.
- Pendant ce temps, un mot ou un kanji de tes leçons (les trois prochaines et celles déjà tenues), déjà vu et à revoir, n'attend pas son tour : sa carte passe dans le paquet du professeur, avec son historique. Quinze mots et dix kanji par jour au plus, retirés de la part des deux autres paquets : la journée n'est pas plus longue.
- **Rendre mes réglages** remet tes limites d'avant.
- Au dos de chaque carte, la phrase entière en kana, pour vérifier que tu as bien lu les kanji.
- **Pas de son, ou « no players found »** : Anki parle avec les voix de Windows. Ajoute la japonaise dans Paramètres → Heure et langue → Voix → Ajouter des voix, puis relance Anki.
- **Dans l'ordre** : la leçon d'abord (ses cartes partent seules dans Anki, s'il est ouvert), puis Anki. À ton retour sur la page, l'appli recompte tes révisions et coche l'étape quand tout est vu, ou à partir de 45 révisions.
- **« Relire »**, sur la ligne Anki d'Aujourd'hui, ne sert que dans trois cas : tu as révisé sur le téléphone, tu t'arrêtes avant la fin et tu veux que ça compte, ou Anki était fermé pendant la leçon. Il synchronise Anki, compte, puis envoie les cartes en attente.
- Fait sur le téléphone, tout attend l'ordinateur : les cartes partent quand tu ouvres la page, Anki lancé.

## Tes cartes Pokémon

Les cotes viennent de TCGdex, qui relève Cardmarket. Il compare un prix à la cote, à ce que tu as déjà et à ton
budget du mois, réglé dans **Cartes** → **Conseil**. Cette page propose aussi les cartes qui manquent à tes sets et les
doubles à vendre. Une cote n'est pas une promesse de prix ; les cartes japonaises n'en ont pas ici.

## Ton argent

Par défaut, Jarvis ne sait **rien** de ton argent. Tu choisis dans l'appli, ⋯ → **Jarvis** → **Mes finances** :

| Réglage | Ce qui part pour une question d'argent |
|---|---|
| **Rien** | rien |
| **Les totaux** | argent disponible, placé, risqué ; dépenses et épargne par mois ; plan de la paie. Ni compte, ni marchand, ni ligne |
| **Tout** | en plus : tes comptes, tes abonnements, tes projets, tes simulations, et tes lignes des 90 derniers jours |

Dès que l'accès est ouvert, ce qu'il a retenu de ton argent part aussi avec tes questions générales. Les
montants de ce tableau, eux, ne partent que pour une question qui touche à l'argent.

Ensuite, demande : « je peux me permettre 800 € de voyage en mars ? », sur Telegram, sur la page
Jarvis ou dans **Finances** → **Ce mois**. Une question posée sur Telegram reçoit sa réponse sur Telegram.

L'appli écrit ce résumé dans l'onglet `fin_resume` quand tu ouvres la page Finances ; le serveur ne lit que
lui pour répondre. Le nom de ton employeur en est retiré. Revenir à **Rien** vide l'onglet et coupe l'accès
tout de suite, ce qu'il a retenu compris. Ce qui est déjà parti dans une question ne se reprend pas.

Il raisonne en familles de dépenses et en montants. Il ne conseille aucun titre, et ce n'est pas un avis fiscal.

## Les cours de bourse

La page **Bourse** a besoin des cours, et Yahoo Finance ne laisse pas une page web les lire. Le serveur
(version 11) les demande donc à sa place : dans la page, **Télécharger les cours**. Vingt ans de séances
arrivent une fois, puis seulement les jours neufs à chaque ouverture. Il faut l'étape 1 bis.

- Ce qui part chez Yahoo : des symboles d'actions et une date. Ni tes ordres, ni tes montants.
- Les cours restent sur l'appareil. Tes ordres sont dans ton classeur, onglet `bourse_ordres`.
- Yahoo n'a pas de service officiel gratuit : il peut refuser les adresses de Google (« 429 ») ou changer.
  La voie de secours marche sans serveur : `python3 outils/bourse/cours.py` sur un ordinateur, puis dans
  la page, **⋯ → Charger un fichier de cours**.

Depuis la version 13, le serveur regarde aussi les signaux **Cipher B** après la clôture, les jours de semaine, et
les met en une ligne dans le message du matin suivant. Par défaut, seulement pour les actions que tu suis (l'étoile à
côté du nom, dans le graphique). Le réglage est sous le screener : **Mes suivies**, **SBF 120** ou **Non**.
`signaux` les redonne, `cours de LVMH` donne le dernier cours. Un signal dit qu'une règle s'est déclenchée, pas qu'il faut acheter.

### Tes stops et ton bilan du mois

Depuis la version 14, le serveur lit aussi tes ordres (`bourse_ordres`) pour deux messages :

- **Un stop touché.** Il regarde tous les quarts d'heure pendant la séance, puis une dernière fois après 18 h 20 avec
  les cours complets. Yahoo peut avoir un quart d'heure de retard. Le message part une seule fois, avec le nom de l'action,
  le stop et le cours. **Rien n'est vendu** : l'ordre se passe chez ton courtier. Si tu vends, note-le dans l'appli.
- **Le bilan du mois**, une ligne dans le message du matin, le premier jour de semaine du mois : ta performance, celle d'un ETF
  CAC 40, l'action qui a le plus aidé et celle qui a le plus freiné. Le détail et les montants sont dans l'appli.

Le stop se choisit dans **Bourse → Portefeuille**, sous le nom de l'action : **Large** (dix fois l'amplitude moyenne d'une séance
sous le plus haut depuis ton achat), **Serré** (deux fois et demie), **Prix fixe** ou **Aucun**. Celui par défaut et la case qui
coupe ces messages sont dans **⋯ → Mon PEA**. L'appli et le serveur font le même calcul : il n'est écrit qu'une fois, dans
`bourse/moteur.js`, et recopié ici par `outils/bourse/partage.py`.

Ce qui part chez Yahoo : le symbole des actions que tu détiens. Chez Claude : rien, même si tu réponds à l'un de ces messages.

## Étape 3 — Google Health (facultatif, sans serveur)

Pas, sommeil et poids arrivent seuls dans la page **Mesures**, avec ce que ta montre donne en plus : les phases
de la nuit, le pouls au repos, la variabilité du cœur, la respiration, la température et l'effort. La page a trois
vues : **Aujourd'hui**, **Hier** et **Semaine**. Le coach s'en sert pour alléger une séance après une mauvaise nuit.
Une séance vue par ta montre se propose sur la page **Séance**. C'est l'appli qui lit, en lecture seule ;
les étapes 1 et 2 ne sont pas nécessaires.

1. **Activer l'API.** Dans la console Google Cloud, choisis le projet de l'appli
   (numéro `43084703914`), puis **API et services** → **Bibliothèque** →
   « Google Health API » → **Activer**.
2. **Déclarer les droits.** **Google Auth Platform** → **Accès aux données** →
   ajoute ces trois-là, et eux seuls :
   `googlehealth.activity_and_fitness.readonly`, `googlehealth.sleep.readonly`,
   `googlehealth.health_metrics_and_measurements.readonly`.
3. **Relier.** Dans l'appli : **Perso** → **Mesures** → **Relier**. Google prévient
   que l'application n'est pas validée : c'est normal, elle n'est qu'à toi. Continue
   par les paramètres avancés.

La validation payante de Google ne concerne que les applications publiques ; un usage
personnel, à moins de cent comptes, s'en passe. Si l'accord est à redonner chaque
semaine, l'application est en mode « Test » : passe-la « En production » dans
**Google Auth Platform** → **Audience**.

Ensuite, l'appli relève une fois par jour, à l'ouverture : une fenêtre Google peut
passer un instant. Si le navigateur la bloque, **↻ Relever** fait la même chose.

Si la lecture échoue, la page **Mesures** affiche la raison donnée par Google.
`ACCOUNT_NOT_LINKED` veut dire que ce compte n'a pas de profil Google Health actif :
termine l'inscription avec lui, ou prends **Autre compte** pour choisir celui de ton
téléphone. En mode « Test », cet autre compte doit aussi être utilisateur test.

Une valeur saisie à la main n'est jamais remplacée. Ces points sont des mesures comme
les autres : si l'assistant est branché, il les reçoit aussi.

### Tes nuits dans le message du matin (facultatif)

L'appli ne lit ta montre que quand tu l'ouvres. Pour que la nuit soit déjà dans le message de 7 h 30, le serveur
peut la lire lui-même. Il faut l'étape 1 bis (l'application web).

**Cette partie n'a jamais été essayée en vrai**, seulement avec un Google imité. Si elle coince, tout le reste marche sans elle.

1. Console Google Cloud, même projet → **Google Auth Platform** → **Clients** → le client « Application Web » de l'appli.
   Sous **URI de redirection autorisés**, ajoute l'adresse de ton application web, celle qui finit par `/exec`, et enregistre.
2. Sur la même page, crée ou copie le **code secret du client**.
3. Dans l'éditeur Apps Script : **Paramètres du projet** → **Propriétés du script** → ajoute `GOOGLE_SECRET` avec ce
   code. Nulle part ailleurs : ni ici, ni dans une conversation.
4. **Audience** : l'application doit être « En production ». En mode « Test », Google ferme l'accès au bout de sept jours.
5. Écris `relie ma santé` au bot et ouvre le lien qu'il te donne.

`/etat` dit ensuite « Santé : lue par moi ». Pour arrêter, retire l'accès sur
[myaccount.google.com/connections](https://myaccount.google.com/connections) : le bot te le dit et s'arrête là.

## Mettre à jour

Recolle [`Code.gs`](https://raw.githubusercontent.com/TomWeschler/kanban/main/serveur/Code.gs)
à la place de l'ancien et enregistre. Tes jetons ne bougent pas. Si tu as déployé l'application web :
**Déployer** → **Gérer les déploiements** → crayon → Version : **Nouvelle version** → **Déployer**.

Il n'y a rien à relancer : dans les minutes qui suivent, le bot écrit « Serveur à jour ». Si tu
oublies de redéployer, il te le rappelle au bout de dix minutes, et l'appli le montre aussi.

## Tout arrêter

Dans l'éditeur, icône réveil (**Déclencheurs**) → supprime `battement`.
Dans BotFather, `/revoke` annule le jeton.
