# Le serveur

Un petit programme qui tourne chez Google, sur ton compte, toutes les minutes.
Il fait ce que l'appli ne peut pas faire quand elle est fermée :

- **recevoir** tes messages Telegram et les ranger (tâche, note, mesure, coche) ;
- **envoyer** le brief du matin, le point de midi s'il y a du neuf, la clôture du soir ;
- **sauvegarder** chaque nuit les deux classeurs (Kanban et Finances) ;
- **interroger l'assistant**, sur ton abonnement Claude (étape 2, facultative).

## Ce qui sort, et ce qui ne sort pas

Seules les tâches des projets cochés dans l'appli (⋯ → Jarvis, « Perso » au départ)
sont lues. Les tâches DCB, GLD et Airside, l'onglet ADP, ses contacts, ses jalons,
ses budgets et ses journaux ne partent ni vers Telegram ni vers l'assistant.
Une tâche sans projet est considérée comme professionnelle, sauf si tu décides
l'inverse. `tests/serveur.js` le vérifie.

Exception évidente : ce que **tu** écris au bot passe par Telegram.

Ce dépôt est public. Aucun jeton n'y figure : ils vont dans les « Propriétés du
script », visibles de toi seul. Ne les colle jamais ici, ni dans une conversation.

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

**Ce qu'il reçoit** : tes tâches des projets cochés, habitudes, objectifs, mesures
(90 jours), séances, papiers (titre et date), proches (nom, anniversaire, dernière
nouvelle), ta fiche, et ton japonais pour les demandes de japonais. **Jamais** :
l'ADP, les notes, les finances, les décisions.

**Ce qu'il peut faire** : proposer. Une tâche, un report, une note ne s'appliquent
qu'après ton « Valider », dans l'appli ou sur Telegram.

## Étape 3 — Google Health (facultatif, sans serveur)

Pas, sommeil et poids arrivent seuls dans la page **Mesures**. C'est l'appli qui les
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

Recolle `Code.gs` et enregistre. Si tu as déployé l'application web :
**Déployer** → **Gérer les déploiements** → crayon → Version : **Nouvelle version**.

## Tout arrêter

Dans l'éditeur, icône réveil (**Déclencheurs**) → supprime `battement`.
Dans BotFather, `/revoke` annule le jeton.
