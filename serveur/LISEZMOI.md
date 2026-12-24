# Le serveur

Un petit programme qui tourne chez Google, sur ton compte : toutes les minutes, ou toutes
les cinq minutes si Telegram lui apporte les messages (étape 1 bis).
Il fait ce que l'appli ne peut pas faire quand elle est fermée :

- **recevoir** tes messages Telegram et les ranger (tâche, note, mesure, coche) ;
- **envoyer** le brief du matin, le point de midi s'il y a du neuf, la clôture du soir ;
- **rappeler** une tâche du jour à son heure (« payer la cantine vendredi 18h ») ;
- **sauvegarder** chaque nuit les deux classeurs (Kanban et Finances) ;
- **interroger l'assistant**, sur ton abonnement Claude (étape 2, facultative) ;
- **tenir le rôle de coach** : la séance du jour, l'assiette, la semaine à venir.

## Ce qui sort, et ce qui ne sort pas

Toutes tes tâches sont lues, celles des projets ADP comprises : titre, date, heure,
lieu, importance, projet et reports. Leurs notes et leurs sous-tâches ne partent pas.
Pour restreindre : ⋯ → **Jarvis** → décoche **Toutes mes tâches**, puis choisis les projets.

L'onglet ADP, lui, n'est jamais lu : ni projets, ni contacts, ni jalons, ni budgets, ni
journaux ne partent vers Telegram ou vers l'assistant. `tests/serveur.js` le vérifie.

Exception évidente : ce que **tu** écris au bot passe par Telegram.

Ce dépôt est public. Aucun jeton n'y figure : ils vont dans les « Propriétés du
script », visibles de toi seul. Ne les colle jamais ici, ni dans une conversation.

## Bon à savoir

- **Rappels.** Une tâche du jour qui porte une heure te vaut un message à cette heure, avec
  « Fait », « Dans 1 h » et « Demain ». Il peut tomber quatre minutes en avance, jamais en
  retard. Le délai se règle dans ⋯ → **Jarvis** (à l'heure, 10, 30 ou 60 minutes avant, jamais).
- **Week-ends et jours fériés.** Les projets du travail (GLD, DCB, Airside, à changer dans les
  réglages) sortent des trois priorités ; une ligne dit combien de tâches attendent, et
  jusqu'à quand. `/taches` les montre toujours, et une tâche choisie à la main reste.
- **Une panne chez Google.** Ton message est gardé et retenté pendant une heure. S'il ne passe
  toujours pas, le bot te rend le texte. Une préparation ratée est retentée quatre fois,
  toutes les demi-heures.
- **Les carnets.** Ce que tu dis de toi ne devient plus une tâche : la ligne va au carnet de celui
  que ça regarde, et y reste. Voir plus bas.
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
d'où un plafond de 15 demandes par jour, réglable dans l'appli.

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
fiche, les carnets et vos derniers échanges, que le serveur lui remet à chaque fois.

**Ce qu'il reçoit** : tes tâches, habitudes, objectifs, mesures
(90 jours), séances, papiers (titre et date), proches (nom, anniversaire, dernière
nouvelle), ta fiche, son carnet, et ton japonais pour les demandes de japonais. Pour les demandes de
sport ou de repas, seulement le coach : ton profil (taille, année de naissance, objectif…),
tes séances, tes repas, ta ligne directrice, tes pesées, pas et sommeil. Tes finances :
seulement si tu l'as choisi, voir plus bas. **Jamais** : l'onglet ADP, les notes, les décisions.

**Ce qu'il peut faire** : proposer. Une tâche, un report, une note ne s'appliquent
qu'après ton « Valider », dans l'appli ou sur Telegram. Seule exception : une ligne à son
carnet, deux au plus par réponse. Il te la montre, et « Effacer » la retire.

## Quatre rôles, et leurs carnets

C'est le même Claude, mais chaque rôle a ses consignes et ne reçoit que ses données. Jarvis relie
l'ensemble : tes objectifs dépendent du sport, de l'argent et du japonais, il lit donc tous les carnets.

| Rôle | Quand | Ce qu'il lit | Son carnet |
|---|---|---|---|
| **Jarvis** | tes tâches, ta journée, la revue du dimanche | tâches, habitudes, objectifs, mesures, papiers, proches, et **les carnets des trois autres** | carnet de Jarvis |
| **Le coach** | sport, repas, corps, la semaine du dimanche | séances, repas, poids, sommeil, ligne directrice | carnet du coach |
| **Le comptable** | une question d'argent | tes finances si tu les ouvres, et tes tâches | carnet du comptable |
| **Le professeur** | le japonais | leçons, erreurs, Anki | son carnet d'erreurs |

Ta fiche et le **carnet commun** sont lus par les quatre. Le carnet du comptable ne parvient à personne,
Jarvis compris, tant que l'accès à tes finances est fermé. Du professeur, Jarvis reçoit la liste des
points qui bloquent, pas les exercices.

| Tu écris | Il se passe |
|---|---|
| `j'ai mal au genou depuis hier` | carnet du coach, quatre semaines |
| `pas dispo mardi` | carnet commun, jusqu'à mardi |
| `retiens que je préfère le matin` | carnet de Jarvis, jusqu'à ce que tu l'effaces |
| `mon loyer passe à 900 €` | carnet du comptable, lu seulement si tes finances sont ouvertes |
| `/carnet` | tout ce qui est retenu, avec un bouton pour effacer |
| `tâche : …` | une tâche, quoi que dise la phrase |

Chaque ligne arrive avec trois boutons : demander un avis tout de suite, « C'est une tâche » s'il
s'est trompé, « Annuler ». Tout se lit et se corrige dans l'appli, page **Jarvis**, et chez le coach et
le comptable.

## Le coach

Rien à installer : remplis ton profil dans l'appli (**Sport** → **Coach** → **Profil**).
Sur Telegram :

| Tu écris | Il se passe |
|---|---|
| `/seance` | la séance du jour, avec tes charges ; des boutons pour la raccourcir, la faire à la maison ou la noter |
| `mangé 3 œufs et du riz` | le repas est estimé et noté ; un plat inconnu est estimé par Claude |
| `/repas` | où tu en es de la journée, et de quoi la finir |
| `je fais quoi pour mes courbatures ?` | la question va au coach |

Le dimanche à 18 h, il propose les séances de la semaine, et le menu avec sa liste de
courses si tu l'as coché (⋯ → Jarvis). Rien ne s'écrit sans ton « Valider ».

Les besoins viennent d'une formule (Mifflin-St Jeor), puis de tes propres chiffres après
deux semaines de repas et de pesées. Ce sont des repères, pas un avis médical.

## Le conseiller financier

Par défaut, Jarvis ne sait **rien** de ton argent. Tu choisis dans l'appli, ⋯ → **Jarvis** → **Mes finances** :

| Réglage | Ce qui part pour une question d'argent |
|---|---|
| **Rien** | rien |
| **Les totaux** | argent disponible, placé, risqué ; dépenses et épargne par mois ; plan de la paie. Ni compte, ni marchand, ni ligne |
| **Tout** | en plus : tes comptes, tes abonnements, tes projets, tes simulations, et tes lignes des 90 derniers jours |

Dès que l'accès est ouvert, le carnet du comptable part aussi avec les questions posées à Jarvis. Les
montants de ce tableau, eux, ne partent que pour une question d'argent.

Ensuite, demande : « je peux me permettre 800 € de voyage en mars ? », sur Telegram, sur la page
Jarvis ou dans **Finances** → **Ce mois**. Une question posée sur Telegram reçoit sa réponse sur Telegram.

L'appli écrit ce résumé dans l'onglet `fin_resume` quand tu ouvres la page Finances ; le serveur ne lit que
lui pour répondre. Le nom de ton employeur en est retiré. Revenir à **Rien** vide l'onglet et coupe l'accès
tout de suite, carnet du comptable compris. Ce qui est déjà parti dans une question ne se reprend pas.

Il raisonne en familles et en montants. Il ne conseille aucun titre, et ce n'est pas un avis fiscal.

## Étape 3 — Google Health (facultatif, sans serveur)

Pas, sommeil et poids arrivent seuls dans la page **Mesures**, et une séance vue par ta
montre se propose sur la page **Séance**. C'est l'appli qui les
lit, en lecture seule ; les étapes 1 et 2 ne sont pas nécessaires.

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

## Mettre à jour

Recolle [`Code.gs`](https://raw.githubusercontent.com/TomWeschler/kanban/main/serveur/Code.gs)
à la place de l'ancien et enregistre. Tes jetons ne bougent pas. Si tu as déployé l'application web :
**Déployer** → **Gérer les déploiements** → crayon → Version : **Nouvelle version** → **Déployer**.

Il n'y a rien à relancer : dans les minutes qui suivent, le bot écrit « Serveur à jour ». Si tu
oublies de redéployer, il te le rappelle au bout de dix minutes, et l'appli le montre aussi.

## Tout arrêter

Dans l'éditeur, icône réveil (**Déclencheurs**) → supprime `battement`.
Dans BotFather, `/revoke` annule le jeton.
