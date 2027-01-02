# Suivi du chantier « outil ultime »

Liste numérotée validée le 24/12/2026. Le 21 (banque automatique) est écarté.
On coche ici **au moment où c'est publié**, pour pouvoir reprendre après une coupure.

## Règles du chantier
- L'onglet ADP ne va jamais dans Telegram ni chez l'assistant (projets, contacts, jalons, budgets, journaux). Les tâches des projets ADP, elles, y vont depuis la v2.8.1.
- Pas de clé API : l'intelligence passe par les tâches planifiées de Claude (abonnement).
- Aucun secret dans ce dépôt, qui est public : tout vit dans les propriétés du script Google.
- Une étape = du code, ses épreuves, une version publiée, une case cochée.
- Quand `Code.gs` est à recoller, donner à chaque fois les deux liens : le fichier brut sur GitHub et le projet Apps Script de l'utilisateur (à retrouver dans son Drive ; son adresse ne s'écrit pas ici, le dépôt est public).

## A. Moteur
- [x] 4. Épreuves du cœur (tâches, ADP, objectifs, automatismes, signaux, sauvegarde)
- [x] 1. Serveur Google Apps Script
- [x] 2. Telegram dans les deux sens
- [x] 3. Sauvegarde chaque nuit, Finances comprises

## B. Assistant
- [x] 5. Capture en une phrase
- [x] 6. Brief du matin
- [x] 25. Une seule file d'alertes, 3 envois par jour
- [x] 7. Questions sur les données
- [x] 8. Actions sur demande (proposer, valider, annuler)
- [x] 9. Revue de semaine pré-rédigée
- [x] 10. Fiche « ce que Jarvis sait de moi »

## C. Décider et tenir
- [x] 11. 3 priorités du jour, le reste replié
- [x] 12. « Quand et où » sur les tâches importantes
- [x] 13. Clôture du soir en 2 minutes
- [x] 14. Objectifs alimentés par mesures, habitudes, épargne
- [x] 15. Obstacle prévu et parade par objectif
- [x] 16. Mode focus avec minuteur
- [x] 17. Journal de décisions avec date de relecture

## D. Pans de vie absents
- [x] 18. Papiers et échéances
- [x] 19. Relations personnelles
- [x] 20. Prévision de fin de mois
- [x] 22. Santé automatique (Google Health) — accès individuel à vérifier d'abord

## E. À modifier
- [x] 23. Accueil sur « Aujourd'hui » + mode discret
- [x] 24. Menu en cinq espaces : Jour, Pro, Perso, Argent, Savoir
- [x] 26. Le Système : ne plus l'enrichir (décision, rien à coder)

## F. Japonais et langues
- [x] 27. Remettre 日本語 au menu
- [x] 28. Test de niveau de 20 minutes
- [x] 29. Plan recalculé jusqu'à l'examen (juillet 2028)
- [x] 30. Leçon du jour, 10 minutes
- [x] 31. Correction de phrases
- [x] 32. Conversation écrite puis orale
- [x] 33. Carnet d'erreurs
- [x] 34. Écoute en voiture
- [x] 35. Lecture guidée
- [x] 36. Examens blancs par section
- [x] 37. Lire les statistiques Anki
- [x] 38. Envoyer des cartes à Anki
- [x] 39. Progression mesurée
- [x] 40. Bilan mensuel du professeur
- [x] 41. Base multi-langues

## G. Coach sportif et nutritionniste (demandé le 24/12/2026)
- [x] Moteur commun à l'appli et au serveur : charges, forme du jour, semaine, besoins, repas
- [x] Page Coach : Aujourd'hui, Semaine, Assiette, Progrès, Profil ; séance guidée
- [x] Assistant et Telegram : semaine, menu, point, questions, repas inconnus, `/seance`, `/repas`
- [x] Épreuves (`tests/coach.js`), guide, version 2 du serveur

## H. Comptable et conseiller financier (demandé le 24/12/2026)
- [x] Clôture du mois : vrais soldes, écart, ligne oubliée ou en double
- [x] Abonnements : liste, coût par an, garder ou résilier, hausses de prix
- [x] Dossier Impôts : crypto, cartes, jeux, placements, documents, règles datées et sourcées
- [x] Plan de la paie : charges, matelas, précaution, projets, placements
- [x] Et si ? : effet d'un achat, d'un voyage ou d'un revenu qui baisse, jusqu'à fin 2028
- [x] Répartition : disponible, placé, risqué, écart avec la cible choisie
- [x] Bilan du mois : trois constats, une action
- [x] Jarvis : accès aux finances au choix (rien, totaux, tout), « rien » au départ ; version 3 du serveur

## I. Tenir l'année 2027 (demandé le 25/12/2026) — v2.25, serveur 15
Refusé, à ne pas reproposer : un budget lissé au mois ou à la semaine. Les revenus sont irréguliers.
- [x] Le poids : tour de taille, un verdict par semaine, une seule chose à changer pendant deux semaines
- [x] Les moments difficiles : « j'ai faim », « j'ai craqué » ; un geste, et ce qui revient
- [x] La lecture : pages, avance ou retard, ce qui a été retenu et qui est redemandé
- [x] La culture générale : une leçon de cinq minutes par jour, des questions qui reviennent
- [x] La petite journée (trois gestes), et le silence (une seule question après trois jours)
- [x] La mise en route : départ en douceur le 28 décembre, plein régime le 4 janvier au retour des congés (v2.26, serveur 16)
- [x] Un seul collage de `Code.gs`, à la fin : la version 16 (la 15 n'a jamais été collée)

Règles du lot : tout écart est noté sans reproche ; un signe de trouble alimentaire renvoie vers un médecin et une ligne d'écoute, rien d'autre. Les quatre onglets (`moments`, `livres`, `lectures`, `revisions`) appartiennent à l'appli ; le serveur passe par l'opération `tenir`.

## J. Le professeur de japonais, refait (demandé le 30/12/2026)
Demande : le cours le plus complet possible, une seule séance par jour (deux leçons semblables se croisaient), des révisions décidées par le professeur, et les cartes Anki gérées par lui.

- [x] Cours N5 réécrit : 50 leçons, 10 bilans, dans `japonais/n5.txt` (chargé à la demande) et `japonais/mots.txt`
- [x] Moteur : mémoire par point (`jp_memoire`, FSRS-6), séance unique, consolidation, onglet « Révisions », plan recalculé (v2.39)
- [x] Cours N4 : 50 leçons, 10 bilans (v2.40)
- [x] Cours N3 : 55 leçons, 11 bilans (v2.41)
- [x] Anki piloté : cartes des leçons et des erreurs, rôles des paquets, retard absorbé (v2.42)
- [x] Assistant : un « atelier » sur les points déjà vus, jamais une leçon neuve (serveur 18, un seul collage à la fin) (v2.43, serveur 18)
- [x] Épreuves, écrans, guide, passe complète (33 suites, 3 579 vérifications), publication (v2.43)

Règles du lot : explications et exemples écrits ici, jamais recopiés d'un manuel. Lectures et accents : UniDic (NINJAL, licence BSD). Les listes de points de grammaire ne servent que de repère d'ordre et de niveau. Les identifiants `n5-1` à `n5-40` gardent leur sens d'avant : une leçon déjà faite le reste.

## Reprise
Les étapes en cours sont poussées sur la branche au fur et à mesure ; `main` (le site) ne reçoit que les étapes finies.

**Publié en v2.1.0** : serveur (1, 2, 3), capture en une phrase (5), brief (6), quand et où (12), file d'alertes (25).
Vérifié avec un Google et un Telegram imités ; l'essai en vrai attend l'installation par Tom (`serveur/LISEZMOI.md`).

**Publié en v2.2.0** : trois priorités du jour (11), clôture du soir (13), objectifs qui avancent seuls (14), décisions (17), papiers (18), proches (19). `tests/quotidien.js` : 37 sur 37.

**Publié en v2.3.0** : l'assistant (7, 8, 9, 10), page Jarvis. `tests/assistant.js` : 23 sur 23, `tests/serveur.js` : 66 sur 66.
Les consignes par type de demande vivent dans `SV_CONSIGNES` (`serveur/Code.gs`) ; la tâche planifiée ne contient que `serveur/assistant.md`.
Pas encore essayé avec le vrai Claude : il faut l'installation, étape 2 de `serveur/LISEZMOI.md`.

**Publié en v2.4.0** : tout le japonais (27 à 41). `tests/japonais.js` : 52 sur 52, `tests/serveur.js` : 70 sur 70.
- Fonctionnent dès maintenant : test de niveau, plan, entraînement, carnet d'erreurs, conversation dans Claude, Anki sur l'ordinateur.
- Attendent l'assistant (étape 2 du guide) : leçon du jour, correction, lecture, examen blanc, bilan du mois.
- 32 : la conversation se tient dans l'appli Claude (écrit ou voix), pas dans la page : une réponse par tâche planifiée prend une minute ou plus.
- 41 : chaque ligne porte sa langue ; une autre langue = une entrée dans `JP_LANGUES` et une banque de questions. Seul le japonais existe.
- Dates du JLPT de juillet 2028 : premier dimanche du mois, à confirmer à l'ouverture des inscriptions.

**Publié en v2.5.0** : parades (15), focus (16), prévision de fin de mois (20), santé (22), accueil et mode discret (23), cinq espaces (24). `tests/confort.js` : 56 sur 56.
- 22 : l'appli lit Google Health elle-même, en lecture seule. Accès d'un particulier possible sans audit : application non vérifiée, usage personnel. Pas essayé avec le vrai compte : étape 3 de `serveur/LISEZMOI.md`.
  v2.5.1 : premier essai réel, les trois lectures refusées sans raison visible ; l'appli affiche maintenant la réponse de Google et permet de choisir un autre compte. Cause trouvée : `DISALLOWED_OAUTH_SCOPES`.
  v2.5.2 : Google Health refuse un jeton qui porte aussi l'accès aux feuilles de calcul ; il a maintenant le sien, demandé une fois par jour à l'ouverture. À confirmer avec le vrai compte.
- 23 : le mode discret ne garde que Board et Aujourd'hui, sans les tâches « Perso ». Il s'arrête à minuit.
- 24 : menu revu en v2.7.0, voir plus bas.
- 26 : décision, rien à coder.

**Publié en v2.6.0** : le coach (G). `tests/coach.js` : 96 sur 96, `tests/serveur.js` : 97 sur 97.
- Le moteur vit dans `serveur/commun.js`, recopié tel quel dans `app.js` et `serveur/Code.gs` : ne modifier que l'original.
- L'appli écrit seule dans `sport_plan`, `sport_log`, `sport_program` et `repas` ; le serveur passe par `jarvis_ops`.
- Le serveur annonce sa version : sous la 2, l'appli demande de recoller `Code.gs` au lieu d'envoyer des demandes qu'il ne connaît pas.
- Séances vues par Google Health : lecture écrite d'après la documentation, pas encore essayée avec le vrai compte. Son échec est sans effet.

**Publié en v2.7.0** : le menu revu à la demande de l'utilisateur. `tests/coach.js` : 106 sur 106, `tests/confort.js` : 67 sur 67.
- Accueil : le Board. Espaces : Jour, Sport, Perso, Argent, Savoir.
- Sport s'ouvre toujours sur **Séance** (`#pageseance`), puis **Coach** (`#pagesport` : Semaine, Assiette, Progrès, Profil).
- Séance : une séance proposée se remplit telle quelle, le premier geste la programme. Le brouillon se garde à chaque geste (`kanban_seance_brouillon`) jusqu'à l'enregistrement.
- ADP et Décisions sont masqués, pas supprimés : ni menu, ni carte, ni signal, ni pastille ; Ctrl+K y mène si on les cherche. Pour les remettre : les retirer de `PAGES_MASQUEES`. Les automatismes tournent toujours.
- Passe complète avant publication : les dix-huit suites au vert.

**Publié en v2.8.0** : le comptable et le conseiller (H). Quatre vues de plus sur la page Finances : Ce mois, Abonnements, Et si ?, Impôts. `tests/conseil.js` : 108 sur 108, `tests/assistant.js` : 39 sur 39, `tests/serveur.js` : 108 sur 108. Passe complète avant publication : les dix-neuf suites au vert.
- Tout se calcule dans l'appli, sans IA, section « FINANCES — LE COMPTABLE ET LE CONSEILLER » de `app.js`. Le classeur Finances n'est jamais modifié par ces vues : une ligne trouvée passe par « Placer des lignes » et son aperçu.
- Tes choix vivent dans les onglets `fin_clotures`, `fin_abos`, `fin_bilans`, `fin_scenarios`, `fin_impots`, `fin_reglages`, compris dans la sauvegarde.
- Impôts : seuils et taux dans `FC_FISC`, vérifiés le 24 décembre 2026 pour les revenus de 2026. **À revérifier chaque année** ; l'appli l'affiche pour toute autre année.
- Jarvis : le résumé passe par l'onglet `fin_resume`, écrit par l'appli seulement si l'accès est ouvert. Le serveur (version 3) relit le réglage à chaque question d'argent.
- L'appli ne conseille jamais un titre : règle à garder.
- Pas encore essayé en vrai : une question au conseiller, qui demande de recoller `Code.gs`.

**Publié en v2.8.1** : Jarvis voit toutes les tâches, celles des projets ADP comprises, à la demande de l'utilisateur (24/12/2026). `tests/serveur.js` : 113 sur 113, `tests/assistant.js` : 41 sur 41, `tests/jarvis.js` : 39 sur 39.
- D'une tâche partent le titre, la date, l'heure, le lieu, l'importance, le projet et les reports ; jamais ses notes ni ses sous-tâches. L'onglet ADP n'est toujours pas lu.
- Réglage `toutes` (vrai au départ), une seule règle pour l'appli et le serveur : `jvVisible` dans `serveur/commun.js`. Un serveur d'avant la version 4 reçoit la liste de tous les projets.
- Épreuves : jamais de vrai montant dans un jeu de données. L'historique a été réécrit ce jour-là pour en retirer ; les identifiants de commits à partir du 21 décembre 2026 ont donc changé.

**Tâche planifiée « Jarvis »** : créée le 24 décembre 2026, sans horaire ni connecteur, dans son propre environnement (deux adresses Google, rien d'autre). Reliée au serveur et lancée une première fois le même jour. Consigne mise à jour pour le coach (v2.6.0). Si `serveur/assistant.md` change, recopier le texte dans la tâche.

**Grande passe de non-régression, sur la v2.5.0**
- Au vert : coeur 44, quotidien 37, jarvis 37, assistant 23, serveur 70, maj 23, lignesvides 20, curseur 20, lienweb 29, financesformat 8, finances 65, confort 56, systeme 232, nba 213, japonais 52, cartes 379, cartesgestion 119. Les dix-sept suites passent.
- `systeme.js` ne dépend plus du jour : le monstre de la semaine ne peut plus tomber pendant l'épreuve de la quête. `finances.js`, qui s'était coupée sur la v2.1.0, va au bout.

**Publié en v2.9.0** (24/12/2026), serveur en version 5, à coller une seule fois. Relecture complète de `Code.gs` avant sa mise en place, douze points :
corrigé : message perdu pendant une panne de Google ; préparation ratée jamais relancée ; habitudes et mesures du bot absentes des calculs avant l'ouverture de l'appli ; question sur plusieurs lignes coupée ; `/sauvegarde` qui jetait la copie du jour ; leçon qui plantait sur un gros carnet d'erreurs ; version affichée en retard, et celle de l'application web inconnue. S'y ajoutent une fiche trop longue et un classeur en panne, qui arrêtaient le serveur.
Ajouté : rappel à l'heure ; suite des échanges ; réponses mises en forme ; week-ends et jours fériés sans les projets du travail (appli et serveur, même règle dans le bloc commun) ; réveil toutes les cinq minutes en mode immédiat.
Grande passe complète, tout au vert : cartes 379, systeme 232, nba 213, cartesgestion 119, conseil 108, coach 106, confort 67, finances 65, japonais 52, quotidien 48, coeur 45, jarvis 43, assistant 41, lienweb 29, maj 23, curseur 20, lignesvides 20, financesformat 8 ; `serveur` 187 après la relecture. Reste à voir pour de vrai, une fois collé : le changement de réveil et la lecture de la version par l'application web.

**v2.10.0** (24/12/2026), serveur en version 6, à coller à la place de la 5 jamais installée. Un carnet par rôle.
- Une phrase sur soi (« j'ai mal au genou », « retiens que… ») devient une ligne de carnet au lieu d'une tâche : `crConfie`, `crRole`, `crFin` dans `serveur/commun.js`. Ce qui passe s'oublie après quatre semaines, une date dite fait foi, une préférence reste.
- Onglet `jarvis_carnets`, écrit par l'appli seule. Le serveur passe par `jarvis_ops` (`carnet`, `oubli`) et compte aussitôt ce qui attend.
- Chaque rôle reçoit le commun et le sien (`carnetPour`). Claude y écrit seul, deux lignes au plus, dans le carnet de son rôle (`carnetDe`) ; c'est décrit dans la consigne du serveur, la tâche planifiée ne change pas.
- Le carnet du comptable ne part que si l'accès aux finances est ouvert, sans le nom de l'employeur.
- Le calcul automatique de séance, sans Claude, ne lit pas le carnet.
- Corrigé au passage : le script de changement de version abîmait l'icône du plastron depuis la v2.5.0.
- Passe complète, tout au vert : cartes 379, systeme 232, serveur 218, nba 213, cartesgestion 119, conseil 108, coach 106, confort 67, finances 65, japonais 52, quotidien 48, coeur 45, jarvis 43, assistant 41, carnets 32, lienweb 29, maj 23, curseur 20, lignesvides 20, financesformat 8. `finances` s'est figée une fois à l'ouverture du navigateur, avant de charger l'appli ; relancée, elle passe.
- Reste à voir pour de vrai, une fois collé : une ligne que Claude écrit de lui-même.

**v2.10.1** (24/12/2026), serveur en version 7 : à la demande de l'utilisateur, Jarvis lit les carnets de tous les rôles, puisqu'il suit les objectifs. Les autres lisent toujours le leur et le commun.
- Chaque ligne porte « de » (coach, comptable, commun, toi) ; du professeur, Jarvis reçoit les points encore ouverts (`carnetProf`), pas les exercices.
- Le carnet du comptable ne part que si l'accès aux finances est ouvert. Une réponse nourrie par l'argent est marquée (`avecArgent`) et ne repart plus dans les échanges une fois l'accès fermé. Une ligne qui parle d'argent se range toujours chez le comptable.
- Épreuves relancées : serveur 225, plus jarvis, carnets, assistant, coeur et maj. Côté appli, seuls des textes ont changé.

**v2.11.1** (24/12/2026), serveur toujours en version 8 : relecture complète avant l'unique collage. La version en service est la 2 ; c'est celle-ci qu'il faut coller, aucune autre.
- Une panne de Telegram ne fait plus rien deux fois : ce qui est écrit n'est pas rejoué, un envoi raté a une seconde chance, un bouton pressé tard agit quand même et le dit.
- « Oui » et « non » répondent à la dernière question du bot, quelle qu'elle soit (supprimer, tout reporter, séance faite, priorités de demain, proposition de Claude). Après un détour, la proposition est remontrée avant d'être appliquée.
- « Annule » défait tout ce qu'un seul « oui » a validé, et décoche aussi une habitude déjà rangée (`JV_OPS.annuler`). Une séance déjà rangée se corrige dans l'appli, et le bot le dit.
- La question du matin (« à quel moment, et où ? ») attend deux heures et comprend « 10h30, à la maison ». Un rappel demandé suit la tâche quand elle est déplacée.
- Après une question de Claude, une tâche datée reste une tâche et une liste reste immédiate.
- Phrases de tous les jours : « faut que je pense à… », « une pizza ce midi », « urgent : … », « finalement non », « stop », « résume ma journée », « toutes mes tâches ».
- Vérifié : consigne de la tâche planifiée identique à `assistant.md` ; passage de la version 2 à la 8 rejoué avec les deux codes (adresse, mot de passe, mode et liaison gardés, sans relancer `installer`) ; plus de 200 000 messages tirés au hasard sans erreur ; bot joué sur une copie locale du vrai classeur, sans anomalie.
- Passe complète : cartes 379, systeme 232, nba 213, cartesgestion 119, conseil 108, coach 106, confort 67, finances 65, japonais 52, jarvis 50, quotidien 48, coeur 45, assistant 41, carnets 32, lienweb 29, maj 23, curseur 20, lignesvides 20, financesformat 8, serveur 345.
- Pas vérifiable d'ici : la version 8 chez Google, avec le vrai Telegram et le vrai Claude. Trois messages le diront après le collage : `/etat`, `rappelle-moi dans 10 minutes de boire`, `par quoi je commence ?`.

**v2.11.0** (24/12/2026), serveur en version 8, à coller à la place de la version en service (les 5, 6 et 7 n'ont pas à l'être). Le bot Telegram devient le point d'entrée, et la séparation des rôles ne se voit plus.
- Un seul interlocuteur. `aiguiller` (`serveur/commun.js`) choisit le spécialiste pour une question d'un seul sujet, Jarvis avec les données de chacun pour les autres. S'il manque un sujet à Claude, il rend l'action `passer` et le serveur renvoie la même question, une seule fois. Finances fermées : elles ne partent jamais, même réclamées.
- Le bot comprend sans commande (`entendre` dans `Code.gs`) : voir sa journée ou sa semaine, dire que c'est fait, décaler, supprimer (avec confirmation), annuler, répondre oui ou non, reprendre un numéro de la liste, préparer une semaine de sport, un menu, un bilan, une leçon. Ce qui se lit dans le classeur se répond sans appeler Claude.
- Nouvelles opérations `modifier` et `supprimer` ; chacune garde ce qu'elle remplace (`av`) pour que l'appli puisse la défaire.
- Un rappel demandé (« rappelle-moi dans 2 h ») sonne même si les rappels sont réglés sur « jamais ».
- Les carnets portent le nom de leur sujet : Toute ta vie, Organisation, Sport et santé, Argent. La fatigue s'oublie en trois jours, une douleur en quatre semaines.
- La limite quotidienne se repousse de cinq demandes depuis le bot. Le menu « / » se pose seul.
- Passe complète : cartes 379, systeme 232, nba 213, cartesgestion 119, conseil 108, coach 106, confort 67, finances 65, japonais 52, jarvis 49, quotidien 48, coeur 45, assistant 41, carnets 32, lienweb 29, maj 23, curseur 20, lignesvides 20, financesformat 8, serveur 305. `japonais` avait montré un bouton qui débordait sur téléphone, corrigé ; après cette passe, seules les suites touchées par les dernières retouches ont été rejouées.
- Pas vérifié pour de vrai : tout est joué sur un Google, un Telegram et un Claude simulés. À regarder après la mise en place : le menu « / », un rappel demandé, une question mixte.

**Publié en v2.12.0** (25/12/2026), serveur en version 9, à coller une seule fois : il contient toutes les versions depuis la 2.
- **Objectifs** : page Objectifs, « Voir » puis « Brancher ». Un objectif suit une mesure, une habitude, un compte, les séances, l'épargne de l'année, le JLPT ou ses sous-objectifs. Les habitudes prouvées par les données se cochent seules.
- **Séance dans Telegram** : guidée mouvement par mouvement, prévenue un quart d'heure avant, replacée si besoin, pesée le lundi, reprise allégée après trois semaines d'arrêt.
- **Conseil des cartes** : budget, cartes manquantes, avis sur un prix, doubles à vendre ; au bot, « la cote de… » et « … à 45 €, bon prix ? ». Cotes TCGdex, sans carte japonaise ni Pocket.
- **Point du dimanche**, 17 h 30 : une question à la fois, codes `D:` dans `Code.gs`.
- **Photos** : compta, assiette, carte. `doGet` sert l'image par un lien propre à la demande ; le jeton de Telegram n'en sort pas. Les opérations lues attendent dans l'onglet `fin_a_placer` et passent par l'aperçu de « Placer des lignes » ; une ligne placée sert de mémoire pour le même commerçant.
- La NBA reste au menu, à la demande de l'utilisateur.
- Tâche planifiée « Jarvis » : consigne remise au texte de `serveur/assistant.md` (section « Les photos »).
- Passe complète : cartes 379, systeme 232, nba 213, cartesgestion 119, conseil 108, coach 106, finances 75, confort 67, japonais 52, jarvis 51, quotidien 48, coeur 45, assistant 41, carnets 32, lienweb 29, vivant 27, cartesconseil 25, maj 23, curseur 20, lignesvides 20, financesformat 8, serveur 464. S'y ajoutent 44 600 messages et photos au hasard sans erreur, et le passage de la version 2 à la 9.
- **Jamais essayé en vrai** : les photos (Telegram, lien, lecture par Claude), la séance guidée et le point du dimanche. Tout est joué sur un Google, un Telegram et un Claude imités.

**Publié en v2.13.0** (25/12/2026), serveur en version 10, à coller une seule fois : il contient toutes les versions depuis la 2.
- **Mesures** : vues Aujourd'hui, Hier et Semaine. Lus en plus dans Google Health : phases de la nuit, pouls au repos, variabilité du cœur, respiration, température, effort. Chaque valeur se compare à l'habitude des quatre dernières semaines.
- **Coach** : une nuit qui s'écarte nettement de l'habitude allège ou déplace la séance ; Claude reçoit quatorze jours et les signes relevés.
- **Message du matin** : une phrase de Claude (type `mot`, une demande par jour, à couper dans ⋯ → Jarvis), sinon une phrase tirée des données (`angle`), jamais la même deux jours de suite. Les redites ont été retirées.
- **Message du soir** : ce que la journée a été, habitudes et humeur en un doigt, une question qui change, et « qu'est-ce qui a pris la place ? » quand rien n'est coché, au plus tous les trois jours.
- **Le cap** : trois habitudes au plus, deux semaines, puis un bilan. Constat de départ : le point faible n'est pas le nombre de fonctions, c'est la saisie.
- **Objectifs** : au bout du délai, une question en un doigt (atteint, trois mois de plus, en pause), opération `objectif`.
- Corrigé : les liens des photos utilisaient `c`, un paramètre que Google garde pour lui ; elles auraient échoué. C'est `m` maintenant.
- **Jamais essayé en vrai** : la lecture de Google Health par le serveur (facultative, `relie ma santé`), les photos, la séance guidée, le point du dimanche, le mot du matin.
- Passe complète : cartes 379, systeme 232, nba 213, cartesgestion 119, conseil 108, coach 106, finances 75, confort 67, japonais 52, jarvis 51, quotidien 48, coeur 45, assistant 41, sante 39, carnets 32, lienweb 29, vivant 28, cartesconseil 25, maj 23, curseur 20, lignesvides 20, financesformat 8, serveur 541. En plus, 52 000 messages et messages du matin ou du soir tirés au hasard sans erreur, et le passage de la version 2 à la 10 rejoué avec les deux codes.

**Publié en v2.14.0** (25/12/2026), serveur inchangé (version 10) : rien à recoller.
- **Écrire en japonais sans clavier japonais** : `jpSaisie` dans `app.js`. On tape en lettres latines, un espace entre les mots ; les MAJUSCULES donnent des katakana ; un mot souligné en pointillé a plusieurs écritures, un toucher (ou ↓) passe à la suivante. Lexique `JP_DICO`, sans service extérieur. Une réponse en kana vaut une réponse en kanji (`jpMemeSon`).
- **Cours de grammaire N5** depuis zéro : 40 leçons et 8 bilans (`JP_COURS_TXT`), une leçon acquise à 60 %. Le test de niveau et ses signaux se taisent tant que le cours n'est pas fini. L'assistant suit : il lit la phase en cours du plan.
- **Plan jusqu'au 2 juillet 2028** (`jpPlanCalculer`) : N5, N4, N3 jusqu'à fin février 2028, annales, rodage. L'ancien plan est remplacé une fois, avec annulation. Répétition N4 facultative le 5 décembre 2027.
- **Raccourcis** : les chiffres se lisent à leur place (clavier français), `N` crée ce que la page attend, `T` une tâche partout, `/` cherche dans la page ou partout, ← → changent de page, Ctrl + Entrée enregistre la fenêtre du dessus. La fiche commence par la page ouverte.
- **Interface** : en-tête d'une ligne sur téléphone ; page Aujourd'hui, les tâches avant les signaux et le Système ; Système replié sur la quête du jour (`kanban_sys_plie`) ; compteurs d'Objectifs et d'Habitudes en une ligne ; les sept jours d'habitudes tiennent sur un téléphone ; thèmes repliés dans ⋯ ; page 日本語 débarrassée de quatre boutons.
- Passe complète : 23 suites, 2 331 vérifications, aucun échec (serveur 541, cartes 379, systeme 232, nba 213, confort 80, japonais 69…).
- **Jamais essayé en vrai** : la saisie en lettres latines et l'en-tête sur le téléphone de l'utilisateur ; tout a été vu dans un navigateur réglé à la taille d'un téléphone.

**Publié en v2.15.0** (25/12/2026), serveur inchangé (version 10) : rien à recoller. Suite de l'épure, sur toutes les autres pages. Principe : l'essentiel en vue, le reste dans un menu « ⋯ » (`menuPlus`, `.menu-p`) ou un volet (`.m-plus`, `plusVolet`) qui s'ouvre tout seul dès qu'un de ses champs est rempli. Aucune fonction retirée.
- **Séance, Coach, Mesures, Jarvis** : une seule invitation au profil, séances à venir en liste, « Ce que Jarvis sait de toi » replié.
- **Finances** : prévision en une boîte, patrimoine et objectif repliés (`kanban_fin_plis`), 25 transactions d'abord. **Cryptobot** : quatre lignes par crypto, celles sans trade nommées sur une ligne. **NBA** : saisons dans « ⋯ ». **Cartes** : Revue et + Carte en vue, le reste dans « ⋯ » ; un mode en cours ressort du menu.
- **Notes** : un bouton Écrire / Lire, le reste dans « ⋯ ». **Papiers** : les gestes n'apparaissent qu'à l'approche de l'échéance. **Fenêtres** (tâche, habitude, objectif, papier, pari, carte) : champs par deux, détails pliés, même pied partout.
- **Défauts de téléphone corrigés** : la liste des notes n'était atteignable par aucun bouton ; les onglets des Finances étaient aplatis à zéro ; le montant des transactions était coupé ; l'arbre des objectifs s'ouvrait décalé, cartes coupées (il est vertical maintenant) ; la colonne « Mini » de la quête sortait de l'écran ; « Enregistrer » dépassait de la fenêtre d'une tâche ; les chiffres des graphes étaient écrasés (`gxLarg`).
- **ESPN coupé** : la mise à jour NBA renonce après huit échecs de suite, au lieu d'essayer trois cents jours (près de deux minutes).
- `tests/epure.js` (nouveau) : seize pages sur téléphone, rien hors de l'écran, rien d'écrasé ; menus, volets, liste des notes.
- Passe complète : 24 suites, 2 382 vérifications, aucun échec.
- **Jamais essayé en vrai** : l'ensemble sur le téléphone de l'utilisateur ; tout a été vu dans un navigateur réglé à la taille d'un téléphone.

**Publié en v2.27.1** (26/12/2026). **Rien à coller : serveur 16.** Signalé par l'utilisateur : en vue par set, ajouter une carte renvoyait en haut de la page.
- Cause : enregistrer redessine la page, et les sets hors de l'écran y reprenaient une hauteur supposée de 520 px (`content-visibility`) ; la page raccourcissait, le navigateur remontait.
- Correction : `caPlaceNoter` et `caPlaceRendre`. Chaque section garde sa hauteur, celle qu'on regardait revient au même endroit. Vaut pour toutes les vues, le cochage à la chaîne, « Annuler » et le bouton Retour. Changer de filtre ou de vue : rien n'est gardé.
- Fermer une fenêtre rend le focus sans faire bouger la page, partout dans l'appli.
- Épreuves : `tests/cartesgestion.js`, à la souris et au doigt.

**Publié en v2.28.0** (27/12/2026). **Rien à coller : serveur 16.** Moins de chargements, des réponses plus rapides, des images plus légères.
- **Le code est sorti de `index.html`** : tout le JavaScript vit dans `app.js` (chargé avec `?v=` la version). Le navigateur garde ainsi sa forme compilée. À modifier désormais : `app.js` pour le code, `index.html` pour la page et le style. La version s'écrit dans quatre fichiers (`index.html`, `app.js`, `sw.js`, `version.json`).
- **Service worker** : la page et le code s'ouvrent depuis l'appareil, sans attendre le réseau ; la nouvelle version arrive par la sonde `version.json`. À l'installation, chaque fichier doit porter la bonne version, sinon l'ancienne continue. Polices, fonds et images survivent aux mises à jour ; les images de cartes sont gardées à part (4 000 au plus).
- **Ouverture** (`sessionOuvrir`) : l'écran montre la copie de l'appareil, toutes les lectures partent ensemble, plus de voile sauf au tout premier lancement. Les notes et les cartes sont lues d'avance. Le jeton Google reste dans l'onglet (`sessionStorage`) : recharger ne reconnecte plus.
- **Rien ne se perd à l'ouverture** : une tâche changée avant la première lecture est fusionnée (`tachesFusionner`), une coche attend le journal (`habPret`), le reste passe par la file. Deux écritures du même onglet se suivent (`ecrituresOnglet`). Sans la liste des onglets, l'appli n'écrit aucun en-tête par-dessus.
- **Images** : fonds et GIF en WebP (sauf `zen1`, plus léger en GIF), 18 fichiers de police au lieu de 42, vignettes de cases en WebP chez TCGdex (`CA_LEGERES`) avec repli sur pokemontcg.io.
- Épreuve : `tests/vitesse.js`.
- **Lecture refusée** (session expirée, réseau) : notes, objectifs et séances affichés restent en place, au lieu d'être remplacés par une liste vide.

**Publié en v2.28.1** (27/12/2026). **Rien à coller : serveur 16.** Le ménage, sans rien changer à l'écran (38 vues comparées au pixel près).
- Retirés : huit fonctions et constantes jamais appelées, une dizaine de variables sans usage, 55 règles de style mortes, `theme-previews.html` (le comparatif de thèmes de juin, relié à rien). Quatre fonctions écrites deux fois n'en font plus qu'une (`habDateToYmd`, `dateLongue`, `jvEnAttente`, `coNom`).
- **`icones.js`** : les dessins du Système, sortis de `app.js`. Ils ne changent pas, une mise à jour ne les retélécharge donc plus. S'ils changent : augmenter « ?i= » dans `index.html` et `sw.js`.
- Laissés exprès : `dpTenu` et `MD_NOMS`, sans usage mais dans le bloc commun. Les retirer obligerait à recoller `Code.gs` ; à faire avec la prochaine version du serveur.
- Les épreuves ne dépendent plus du vrai Google.

**Publié en v2.28.2** (27/12/2026). **Rien à coller : serveur 16.** La ligne 🌱 « Reprendre en douceur ? » du Board s'affiche aussi quand la montre a coché les pas toute seule.
- « Je commence le 28, à fond le 4 janvier » (un jour sans son mois) était compris comme un départ le 4 : corrigé au serveur 17.

**v2.35.0 : la revue rapide des cartes, sans les cadeaux** (29/12/2026), serveur inchangé (version 17).
- Les étiquettes hors des totaux (« Noé ») ne passent plus dans la revue, sauf si on filtre exprès dessus. Le bandeau le dit.
- Nouveau critère « Sans étiquette » : l'étiquette se pose dans la revue (les plus utilisées proposées, ou les premières lettres puis Entrée). La carte se range à la fin de sa section.
- Textes d'aide remis à leur taille ; rappels du clavier masqués au doigt.
- Passe complète rejouée sur cette version : 33 suites, 3 464 vérifications sur 3 464.

**v2.34.0 : les exemplaires d'une même carte, un par un** (29/12/2026), serveur inchangé (version 17).
- La fiche aligne en tête les exemplaires de la carte (numéro, état, première étiquette). Un clic passe de l'un à l'autre ; ce qu'on retouche reste en brouillon (un point le marque) et « Enregistrer » écrit tout d'un coup, une ligne par exemplaire changé. « Annuler » n'écrit rien, et l'annulation après coup remet tout.
- Vue « Par set » : la miniature d'une case est l'exemplaire dont la première étiquette est cette collection, sinon celui qui la porte en deuxième, etc. (`caPourSet`). « Rocket » vaut « Team Rocket », « Fossil » vaut « Fossile ».
- Même carte = même case d'un set ou d'une lignée ; hors des sets, même impression, même fiche Cardmarket, ou même nom et même image (`caExemplaires`).
- Une carte montrée à la fois dans son set et dans sa lignée reçoit son image dans les deux tuiles dès le premier affichage.

**v2.33.1 : la fiche d'une carte, boutons toujours visibles** (29/12/2026), serveur inchangé (version 17).
- Seul le milieu de la fiche défile (`modal-flex`) ; Supprimer, Annuler et Enregistrer restent en bas. Sur PC, la tendance et l'historique passent sous l'image.
- Langues : les drapeaux seuls, sur une ligne. L'aide « rayure, coin blanchi… » est partie. Une liste d'étiquettes vide laissait un trait bleu : corrigé.

**v2.33.0 : le message du matin sans bruit** (29/12/2026). **À coller : serveur 17.** `tests/serveur.js` : 721 sur 721.
- Le message du matin part avec `disable_notification`, tous les jours et quelle que soit son heure (`sansBruit`, lu par `dire`). Pas de réglage en plus.
- Avant neuf heures (`SV_REVEIL`), se taisent aussi : une préparation ratée, le bilan de japonais du 1er, la nuit arrivée en retard, le bilan de bourse. Sonnent toujours : une réponse (ou son échec), le rappel d'une tâche, le quart d'heure avant la séance, midi, le soir, le dimanche.
- « Le 28 » sans son mois : le prochain 28, et la seconde date suit la première. `dpTenu` et `MD_NOMS` ne servaient qu'au serveur : sortis du bloc commun.

**v2.32.1 : Finances, le choix des années et la place perdue** (28/12/2026), serveur inchangé (version 16). `tests/finances.js` : 84 sur 84.
- Les années préparées dans le fichier (une colonne de « Comptes » ou un onglet) se choisissent, même à venir : « Patrimoine prévu », « Dépenses prévues ». Une année à venir sans aucune ligne n'affiche qu'une phrase.
- Années, onglets et boutons sur une seule ligne (deux au téléphone). Les comptes prennent toute la largeur et ne s'étirent plus à la hauteur de l'image.

**v2.32.0 : l'ordre des notes, et des pages qui défilent** (28/12/2026), serveur inchangé (version 16). `tests/notes.js` : 26 sur 26.
- L'ordre automatique suit le temps (« 8 Août 2026 » avant « 11 Novembre 2026 », « Journal 2026-08-08 » avant « 2026-08-31 lun ») et la valeur des nombres. Le chiffre devant le mois n'est plus utile.
- Glisser une note sur le bord d'une autre la pose avant ou après ; au milieu, dedans. Au téléphone : ⋯ → Ranger. L'ordre choisi est gardé dans `jarvis_config`, clé `notes_ordre`, une liste par dossier.
- Une note créée (y compris note du jour, revues et bilans) s'ouvre en édition. Corrigé : une relecture du classeur au même moment ramenait à la note précédente, ou perdait de vue la nouvelle.
- Corrigé : Jarvis, Culture, Papiers, Proches et Décisions ne défilaient pas. `tests/epure.js` le vérifie pour toute page en fiche.

**v2.31.1 : ordre du menu Jour, et mode discret jamais retenu** (28/12/2026), serveur inchangé (version 16). Jour : Board, Jarvis, Aujourd'hui, Habitudes. Le mode discret (touche D) n'est plus gardé d'une ouverture à l'autre ; tant qu'il est allumé, une mise à jour ne recharge pas la page.

**v2.31.0 : semaine à la maison, et mon prix qui prend la cote** (28/12/2026), serveur inchangé (version 16).
- Coach, Semaine : « 🏠 Semaine à la maison » refait les séances d'ici dimanche sans la salle, une par jour prévu, avec Annuler. Une séance déjà notée ne bouge pas. Si le profil est réglé sur la maison, le bouton propose l'inverse.
- Cartes, Tableau : sur une liste filtrée, « Mon prix = la cote (n) » remplit le prix des cartes NM ou MT qui ont une cote et pas encore de prix. Un prix déjà écrit ne bouge pas, et le bouton disparaît une fois servi.

**v2.30.1 : « Tout enlever » rend une vraie semaine normale** (28/12/2026), serveur inchangé (version 16). La mise en route retirée, le coach voyait la longue pause et remettait trois semaines allégées. « Tout enlever » avance maintenant le plein régime à aujourd'hui : toutes les habitudes, tous les jours de séance, la cible de calories, et plus de proposition de reprise en douceur. Les congés restent posés. Pareil quand la demande vient du bot, dès que l'appli s'ouvre. Il reste deux séries par exercice aux premières séances après une longue pause.

**v2.30.0 : toutes les promos de 151 dans le set** (28/12/2026). 28 tirages spéciaux ajoutés comme cases vides (370 → 398), serveur inchangé (version 16).
- Une case par tirage, clé « numéro:tirage » (`CA_VERSIONS`), rangée avec les promos ; sa provenance se lit dans la fenêtre de la case (`CA_TIRAGES`). L'image est celle de la carte normale.
- La cote vient de la fiche Cardmarket du tirage, sinon rien : jamais le prix de la carte normale. Corrigé au passage : la Mew-ex 205 recevait le prix de sa version en métal (`CA_COTE_ID`).
- Sources : TCGdex et le catalogue TCGplayer. Beaucoup de ces tirages ne sont attestés qu'en anglais. Écartée faute de preuve : une Alakazam-ex géante.

**v2.29.0 puis v2.29.1 : prix d'achat changé en lot, bouton retiré** (28/12/2026). Un bouton du Tableau des cartes a servi une fois à corriger le prix d'achat d'un classeur entier. Vérifié dans le classeur : toutes les cartes visées ont changé, et seulement leur prix. Bouton, fenêtre et épreuves retirés à la demande de Tom ; le code est dans l'historique (17a4fae) s'il resservait.

**Étude Bourse, sans suite dans l'appli** (27/12/2026). Demandé : trouver une stratégie de swing qui bat le marché et, si un test marche, mettre ses choix en tête du screener. **Aucune n'a passé l'épreuve : rien n'est ajouté.**
- **Méthode** : 40 indicateurs, 17 configurations d'entrée, 480 portefeuilles ; frais 0,5 %, TTF et glissement compris ; règle figée par écrit avant d'ouvrir des périodes et des pays jamais regardés (France 2017-2026, Europe, Royaume-Uni et Suisse, États-Unis, 2001-2006).
- **« Choc »** (gros volume et forte hausse propre sur une action déjà forte, gardée 60 séances) : +6 % par an de mieux que le marché en 2007-2016, −6 à −7 % en 2017-2026. Rejetée.
- **« Force propre »** (hausse sur douze mois sans le dernier, part du marché retirée, divisée par son agitation ; dix actions, une décision par mois) : la meilleure. France 2008-2026 : 10,7 % par an contre 9,1 %, écart qui peut venir du hasard (t 0,5) ; depuis juillet 2018 : 6,8 %, moins que l'ETF CAC 40 (8,4 %). Europe : +4,8 % (t 1,3). Royaume-Uni et Suisse : environ +1 %. États-Unis : 0. Détention moyenne de 15 mois : ce n'est plus du swing.
- **À savoir** : ces chiffres sont flattés, les actions disparues ne sont pas dans les listes. Un modèle qui pèse seul 22 indicateurs fait moins bien que cet indicateur seul.
- **Ne pas refaire** la même recherche sur les mêmes cours : ils ont tous été vus. Le seul juge neuf, ce sont les mois à venir (suivi à blanc, proposé à Tom, pas décidé).

**Publié en v2.27.0** (25/12/2026). **Rien à coller : le serveur reste en version 16.** Demandé le 25/12/2026 : une dernière salve sur l'interface.
- Méthode : les 19 pages photographiées sur PC et sur téléphone avec des données inventées bien remplies, ce qui gêne relevé, corrigé, puis rephotographié.
- Lire : plus aucun texte sous 9,9 px sur PC (il y en avait jusqu'à 89 par page sous 10,4), et le texte discret passe 4,5 de contraste dans les onze thèmes.
- Board : l'étiquette du projet ne recouvre plus le titre ; toucher une carte l'ouvre ; « AUJ. » et « DEMAIN » ne répètent plus la colonne ; au téléphone, une colonne vide laisse voir la suivante.
- Aujourd'hui : sur PC, les tâches en haut à gauche, à côté de la quête ; au téléphone, le titre prend la largeur ; « quand ? » devient un lien ; la phrase du jour perd un cadre vide (deux blocs portaient le même nom de style).
- Coach, Semaine : la semaine d'abord, avec en pointillés ce que « Remplir les jours vides » écrirait.
- Le reste : en-tête sans compteurs hors sujet ; habitudes sans lignes de zéros ; les cinq onglets d'Argent tiennent sur le téléphone ; montants, pourcentages, poids et dates à la française.
- Épreuves : `tests/epure.js`, section 5. L'ancienne règle « sur PC, les petits textes gardent leur taille » est levée.
- Passe complète : 31 suites, 3 335 vérifications, aucun échec. **Jamais essayé en vrai** : le rendu sur le téléphone de l'utilisateur.

**Publié en v2.26.0** (25/12/2026). **Serveur version 16 : à coller et à redéployer** (une seule fois, elle contient la 15). Demandé le 25/12/2026 : commencer le 28 décembre, monter en charge, plein régime le 4 janvier au retour des congés.
- **Mise en route** (ligne 🌱 du Board, `je reprends en douceur lundi` au bot ou dans l'appli) : un premier jour, un plein régime, des étapes entre les deux. Réglage `depart` : `{le, du, plein, conges, h}`, `h` donnant le jour où chaque habitude commence. Proposée seulement quand rien n'a été coché depuis quatorze jours.
- **Avant** : silence, sauf une tâche du jour ou une vraie échéance ; la veille au soir, le programme. **Pendant** : trois habitudes nouvelles au plus par étape, deux séances courtes par semaine sans matériel, pas de déficit alimentaire, japonais à dose réduite, ni relance ni reproche sur ce qui n'a pas commencé. **Le jour venu** : ce qui a été tenu, une semaine de plus proposée sous 40 %, les tâches du travail étalées sur quatre jours ouvrés d'un bouton.
- **Une habitude compte à partir de son jour** (`habPrevue`, `habPrevueLe` dans l'appli, `dpHab` dans le bloc commun) : séries, quêtes, or, revues et alertes suivent.
- `tests/route.js` (nouveau) : 71 vérifications, dont les messages du bot jour par jour, du 25 décembre au 4 janvier.
- **Jamais essayé en vrai** : le bot (Telegram imité), la fenêtre sur le téléphone de l'utilisateur.
- Passe complète : 31 suites, 3 324 vérifications, aucun échec.

**Publié en v2.25.0** (25/12/2026). **Serveur version 15 : à coller et à redéployer** (une seule fois). Demandé le 25/12/2026 : tenir l'année 2027.
- **Verdict du poids** (Coach → Progrès, `mon verdict` au bot) : la tendance, le tour de taille s'il est mesuré, et une seule décision. En cas de palier, une seule chose à changer pendant quatorze jours (`change`).
- **Moments difficiles** (Coach → Assiette, replié ; `j'ai faim`, `j'ai craqué`) : un geste, la cause d'un doigt, puis ce qui revient (heure, jour, cause). Des signes inquiétants renvoient vers un médecin et une ligne d'écoute.
- **Culture** (nouvelle page, espace Savoir, touche L) : la leçon du jour, les questions qui reviennent à 1, 3, 7, 16, 35 et 90 jours, les livres, ce qui a été retenu. Un objectif « 12 livres » avance tout seul, une habitude « Lire » se coche seule.
- **Programme** : `donnees/culture.json`, 101 leçons (histoire, sciences, arts et lettres, économie, en alternance). Dates et noms confrontés aux articles de Wikipédia en français : 563 sur 585 retrouvés d'emblée, le reste relu à la main. Pour en ajouter : même format, identifiant neuf qui ne commence pas par « d » (réservé aux leçons écrites par Claude).
- **Petite journée** (bouton sous les tâches, `petite journée` au bot) : trois gestes, le reste de la page se cache, une ligne sur le Board. **Silence** : après trois jours sans signe, une seule question le matin.
- **Corrigé en route** : l'opération du serveur s'appelait `ligne`, un nom déjà pris par la ligne directrice du coach ; elle s'appelle `tenir`.
- **Jamais essayé en vrai** : tout le bot (Telegram imité), la leçon demandée à Claude, la page sur le téléphone de l'utilisateur.
- Passe complète : 30 suites, 3 253 vérifications, aucun échec.

**Publié en v2.24.0** (25/12/2026), serveur inchangé (version 14, collée) : rien à recoller. Demandé le 25/12/2026 : de quoi reconnaître un bon achat dans Cartes → Conseil.
- **Bons achats**, en tête du Conseil : les cartes à quatre signes sur cinq ou plus, avec leur prix, leur courbe d'un an, leur hausse. Filtres : langue, époque, nom ou série, prix maximum, sans les miennes. À signes égaux, les Pokémon et les séries déjà collectionnés d'abord (l'ordre ne changeait rien dans la mesure, même tiré au hasard).
- **Cinq signes**, lus sur les relevés du mois : monte de 8 à 40 % en trois mois (et de 4 à 80 % en six) ; prix calme ; moins de 150 % en un an ; se vend (le prix bouge presque chaque mois) ; les autres cartes du même nom montent plus que le marché.
- **Mesure**, refaite chaque mois par `tendances.py` et affichée dans la page : achat compté un mois après la lecture des signes. International, un an après : +80 % à quatre ou cinq signes (3 sur 100 en baisse), +56 % à trois, +43 % à deux ou moins (17 sur 100). Mieux que l'ensemble chacun des dix mois. Japon, six mois après : +25 %, +17 %, +5 %. Si la mesure se retourne un jour, la page le dit.
- **Écarté parce que faux dans les relevés** : acheter après une forte baisse, suivre une carte qui vient de doubler, se limiter aux cartes de moins de 150 $, comparer l'Europe aux États-Unis pour les cartes anciennes.
- **Limites** : prix américains, période où presque tout montait, mois mesurés qui se chevauchent, effet bien plus faible sur les ventes eBay France (arrêtées en juin 2025), commissions et port non comptés.
- **Dossier d'une carte** (un toucher sur son nom, aussi depuis le palmarès et « Un prix, un avis ») : profil, prix en Europe et aux États-Unis, « bon prix sous » (12 % sous la cote), cinq signes cochés ou non avec les chiffres, courbe depuis février 2024, liens Cardmarket et ventes eBay, « Je l'ai ».
- **Corrigé** : une carte d'avant Soleil et Lune pouvait être jugée « chère » à tort, car la moyenne de Cardmarket mélange tous les états ; l'avis le dit maintenant. Une cote qui se contredit, ou du simple au triple entre l'Europe et les États-Unis, ne sert plus. Les relevés mélangeaient, sous un même numéro, la carte ordinaire et ses variantes (motif Poké Ball, avant-première…) : seule l'ordinaire compte, soit 24 795 cartes au lieu de 26 039.
- **Compléter un set** : « monte, à prendre tôt » ou « baisse, tu peux attendre » sur chaque carte manquante suivie.
- **Fichiers** : `donnees/achats.json`, et `donnees/achats-courbes.json` (0,7 Mo, lu à l'ouverture d'un dossier). Aucun prix européen dans le dépôt : ils se lisent chez TCGdex, pour les cartes à l'écran, et se gardent trois jours sur l'appareil.
- **Jamais essayé en vrai** : le lien direct vers la fiche Cardmarket (le site refuse les robots). L'action « Tendances des cartes » n'a toujours pas tourné ; à moins de sept jours du dernier relevé, cocher la case pour essayer toute la chaîne.
- Passe complète : 29 suites, 3 005 vérifications. Une seule en échec, de temps en temps, dans `cartes.js` : elle comptait la nouvelle tentative d'une autre carte fictive. Corrigée dans l'épreuve ; l'appli n'y était pour rien.

**Publié en v2.23.0** (25/12/2026). **Serveur version 14 : à recoller et à redéployer** (elle contient la 13). Demandé le 25/12/2026 : l'alerte de stop et le bilan mensuel du portefeuille.
- **Stop de chaque action**, écrit sous son nom dans le portefeuille : large (10 ATR, par défaut), serré (2,5), prix fixe ou aucun. Il suit l'action depuis l'achat et ne redescend pas, sauf s'il est touché. Un champ « Stop » à l'achat, rempli par « Noter cet ordre ». Réglages `stops`, `stop_k`, `avis` dans `bourse_reglages`.
- **Alerte** (`veilleStops`) : chaque quart d'heure de 9 h 05 à 17 h 45, puis après 18 h 20 sur les cours complets, une fois par stop touché. Le jour de l'achat, le plus bas de la séance ne compte pas. Commande `mes stops`.
- **Bilan du mois** : dans le portefeuille, replié, son titre dit la performance et l'écart à l'ETF CAC 40 ; dedans, ce que chaque action a rapporté et les douze derniers mois. Le bot en dit une ligne le premier jour de semaine du mois (`bilanMois`), sans montant. Commande `bilan bourse`.
- **Un seul calcul** : les zones « ▼ serveur » de `bourse/moteur.js` sont recopiées dans `Code.gs` par `outils/bourse/partage.py` ; `tests/serveur.js` vérifie la copie.
- **Rien du portefeuille chez Claude**, même quand on répond à l'un de ces messages (`sansPortefeuille`).
- **Coach** : photos de suivi facultatives, dans un dossier privé du Drive (`photosSuivi`), ouvertes par le lien à usage unique pour un bilan ou une question sur le physique. Ni l'appli, ni le dépôt, ni le classeur, ni Telegram ne les reçoivent.
- **Retiré** : la phrase « ce qu'en dit la règle » et son menu sous le portefeuille ; un signal récent s'écrit à côté du stop. **Défaut corrigé** : les champs inutiles d'un versement restaient affichés.
- **Jamais essayé en vrai** : l'alerte en séance, le bilan du matin et la lecture du dossier Drive par le serveur.
- Passe complète : 29 suites, 2 967 vérifications. Un échec isolé dans `finances.js` (quatre navigateurs à la fois), réussi aux trois passages suivants ; son message dit maintenant l'année active.

**Publié en v2.22.0** (25/12/2026). **Serveur version 13 : à recoller et à redéployer.** Demandé le 25/12/2026 : Bourse d'abord dans « Argent », puis ce qui peut encore s'améliorer.
- **Menu** : Bourse est le premier onglet d'« Argent », qui s'ouvre dessus à chaque lancement.
- **Bourse** : bougies en semaine, étoile pour suivre une action, filtre « Mes suivies », taille d'un ordre selon la perte acceptée, stop du Cipher B en un doigt (2,5 ou 10 ATR).
- **Cipher B mesuré** sur les vrais cours, 72 réglages choisis sur 2007-2016 puis vérifiés sur 2017-2026, frais compris : le stop de 2,5 ATR perd 20 % par an sur la seconde période, celui de 10 ATR en gagne 5,4 %, le marché 7,1 %. Aucun réglage ne bat le marché de façon fiable, les bougies en semaine non plus.
- **Clés secrètes** : ni notées, ni envoyées, par le bot comme par l'appli (`jvSansCle`, bloc commun). Les tâches qui en contiennent sont masquées pour Claude et Telegram, et l'appli propose de les supprimer.
- **Objectifs et habitudes** : repousser, mettre en pause, reprendre, d'une phrase ou sur proposition de Jarvis, avec « Annuler ». Avant, « repousse l'objectif » ne donnait qu'une tâche.
- **Signaux de bourse** : une ligne dans le message du matin, `signaux` et `cours de LVMH` au bot.
- **Jamais essayé en vrai** : la lecture des cours du soir par le serveur.
- Passe complète : 29 suites, 2 871 vérifications, aucun échec.

**Publié en v2.21.0** (25/12/2026), serveur inchangé (version 12, collée) : rien à recoller. Demandé le 25/12/2026.
- **Finances, Tableau** : le compte courant (prévision de fin de mois) est replié, une ligne avec le solde prévu et le nombre de points à voir. Ouvert une fois, il le reste (`FIN_PLIE`).
- **Bourse** : le screener est le premier onglet, et la page s'ouvre dessus à chaque lancement, sur la dernière séance. Sans signal ce jour-là, un lien élargit aux cinq dernières.
- **Graphique** : le Cipher B est sous les cours pour toutes les règles, dessiné comme sur TradingView (deux vagues, flux d'argent vert ou rouge, points aux croisements, vifs en zone extrême). Il se retire dans « Indicateurs », et ce choix est retenu jusqu'au changement de règle.
- Passe complète : 29 suites, 2 775 vérifications, aucun échec.

**Publié en v2.20.0** (25/12/2026). **Serveur version 12 : à recoller et à redéployer** (elle contient la 11, donc les cours de bourse). Le chat dans l'appli (demandé le 25/12/2026).
- **Bouton 💬 en haut**, ou touche **J** : la conversation du bot, avec ses boutons, ses photos, « / », la réponse à un message précis. À côté de la page sur ordinateur, plein écran sur téléphone. La page Jarvis et la barre « Écris une phrase » y envoient leurs questions.
- **Un seul bot** : l'appli envoie `{type:'chat'}` à l'application web, `chatter` fait passer le message par le même code que Telegram (`ecouter`, `traiterBouton`), et seule la sortie change (`svCanal`, `consigner`). Rien à écrire deux fois : une phrase apprise au bot marche des deux côtés.
- **Fil** : onglet `jarvis_chat`, 300 derniers messages, Telegram compris. Jamais envoyé à Claude. Ce qui se dit dans l'appli ne sonne pas sur Telegram.
- **Le bot comprend aussi** « payé 12,50 € boulangerie », « vu Marie hier », « idée cadeau Marie : un livre » (`jvEnPlus`, bloc commun), avec « Annuler ».
- **Défaut corrigé** : un onglet créé par le serveur après l'ouverture de l'appli n'était pas vu avant le lancement suivant.
- `tests/chat.js` (nouveau) : l'appli face au vrai `Code.gs`. `tests/faux-google.js` partage l'imitation de Google.
- Passe complète : 29 suites, 2 766 vérifications, aucun échec.
- **Jamais essayé en vrai** : le temps de réponse de Google pour un message du chat.

**Publié en v2.19.0** (25/12/2026). **Serveur version 11 : à recoller et à redéployer** pour recevoir les cours. Page Bourse (demandé le 25/12/2026 : fusion de BoursOmega et CryptOmega).
- **Argent → Bourse** (touche G puis V), quatre onglets. **Portefeuille** : ordres, courtage, TTF, dividendes et divisions calculés, comparaison à un ETF CAC 40, stop suiveur de chaque position, net après prélèvements sociaux. **Screener** : signaux des dernières séances, avec le passé de la règle sur l'action. **Graphique** : chandeliers, volume, dix indicateurs, opérations de la règle et ordres notés. **Backtest** : 2007 à aujourd'hui, 137 actions, réglages, comparaison des huit règles.
- **Fichiers** : `bourse/moteur.js` (calculs : page, Worker, Node), `bourse/page.js`, `bourse/page.css`, `bourse/graph.js` (Lightweight Charts 5.4.0 de TradingView, Apache 2.0 : garder le logo), `bourse/valeurs.json` (écrit par `outils/bourse/valeurs.py`). Chargés à la première ouverture.
- **Cours** : Yahoo Finance, sans clé, par le serveur (`coursBourse`) ; gardés sur l'appareil (IndexedDB `kanban-bourse`), jamais dans le dépôt public. Secours : `outils/bourse/cours.py`, puis « Charger un fichier de cours ».
- **Règles** : Cipher B (entrée de CryptOmega, stop suiveur 2,5 ATR), Supertrend, moyennes, MACD, repli RSI 2, cassure, Bollinger, Ichimoku.
- **Vérifié par un second calcul indépendant** (Python) sur les vrais cours : 2 262 opérations, deux portefeuilles et la ligne « marché », sans écart.
- **Constat** : avec leurs réglages d'origine et 0,5 % de courtage, aucune des huit règles ne bat le marché (8,0 % par an, équipondéré, biais du survivant compris ; ETF CAC 40 : 5,3 % depuis 2008). Meilleure : cassure, 3,8 %. Cipher B : −15,5 %. Les frais font l'essentiel de l'écart ; les réglages lents s'en approchent (cassure 120/60 : 10,0 %, mais 7,1 contre 7,3 sur la seconde moitié : rien de prouvé).
- **À tenir à jour** : la composition du SBF 120 (chaque trimestre) et la liste de la TTF (chaque décembre), dans `outils/bourse/valeurs.py`.
- Passe complète : 28 suites, 2 662 vérifications, aucun échec.
- **Jamais essayé en vrai** : la réponse de Yahoo aux adresses de Google.
- **Reste** : relire BoursOmega (Java) et CryptOmega (C#), restés sur le PC ; alertes de signaux par Telegram ; ordres importés d'un relevé.

**Publié en v2.18.0** (25/12/2026), serveur inchangé (version 10) : rien à recoller. Fonctions transverses aux sujets (demandé le 25/12/2026).
- **Chercher partout** (loupe ou « / ») : s'ajoutent les cartes, dépenses, abonnements, séances, repas, japonais et échanges avec Jarvis. Plusieurs mots dans le désordre, le plus proche d'abord, la phrase où le mot se trouve, huit lignes par sujet. Ce qui n'a pas été ouvert dans la session se lit en arrière-plan. Une date (« 24/12 », « hier », « lundi ») ouvre la journée. NBA et crypto n'y sont pas.
- **Une journée** (la date en haut d'Aujourd'hui, la recherche, un journal) : journal, tâches, séance, habitudes, corps, repas, argent, japonais, concentration, notes, cartes, décisions ; un jour futur montre ce qui est prévu. ‹ ›, choix d'une date, « Un an avant ».
- **À venir** (Aujourd'hui, troisième onglet) : tâches, papiers, anniversaires, objectifs, décisions à relire, phases du japonais et JLPT, prélèvements, par mois. Petites tâches et prélèvements repliés. La semaine montre aussi papiers et anniversaires. La fenêtre du Système ne s'affiche plus que dans « Aujourd'hui ».
- **Corbeille** (« ⋯ ») : trente jours, en entier, pour tâches, notes, objectifs, habitudes, cartes, séances, papiers, proches, décisions, lignes de carnet. Onglet `corbeille`, contenu réparti sur six cases. N'y vont pas : ADP, mesures, repas, paris, abonnements notés à la main (« Annuler » seulement). Supprimer une séance ne demande plus confirmation : elle s'annule.
- **Liens** : `[[Marie]]` ou `[[Passeport]]` ouvre la fiche au lieu de créer une note vide ; la fiche d'un proche ou d'un papier dit où il en est question.
- **Une phrase** : « payé 12,50 € boulangerie » (attend dans Finances, « Voir et placer »), « vu Marie hier », « idée cadeau Marie : un livre », « fait : étirements » (habitude). Le bot les comprend aussi depuis la version 12 du serveur.
- **Bouton Retour du téléphone** : ferme la fenêtre ouverte avant de changer de page.
- **Revues** de semaine, trimestre et année : habitudes, séances, sommeil, pas, japonais, concentration ; jamais de montant.
- Passe complète : 26 suites, 2 501 vérifications, aucun échec ; puis `transverse` (62), `modeles`, `assistant` et `epure` rejouées après les dernières retouches.
- **Jamais essayé en vrai** : le bouton Retour sur le téléphone, et la corbeille sur le vrai classeur.

**Publié en v2.17.0** (25/12/2026), serveur inchangé (version 10) : rien à recoller. Demandé le 25/12/2026 : relevé automatique des tendances, et modèles de notes.
- **Tendances, relevé automatique** : action GitHub « Tendances des cartes », le 25 de chaque mois ou à la main (lien « Mettre à jour » dans Conseil). À la main, elle prend les prix d'hier et leurs points de comparaison à 1, 3, 12 et 24 mois. Relevés gardés dans `outils/cartes/releves/`. Contrôle avant publication : un résultat amputé est refusé. Le jeton GitHub n'est donné qu'à l'étape qui publie.
- **À vérifier au premier lancement** : l'action n'a jamais tourné pour de vrai (la session n'a pas le droit de la lancer). Chaque étape a été essayée séparément, sur un faux dépôt. Point incertain : la demande de mise à jour du site par l'action ; si GitHub la refuse, les prix sont écrits et paraissent à la publication suivante. `donnees/tendances.json` est volontairement resté à l'ancien format (`mois` au lieu de `jours`, que l'appli ne lit pas) : le premier lancement le réécrit et essaie donc toute la chaîne, même sans prix nouveaux.
- **Notes → Modèles** : journal, revues de semaine et de mois, bilans de trimestre et d'année ; objectif et obstacle, avant de me lancer, après coup, décision, réunion ; vider ma tête, écrire ce qui pèse, lecture ou cours. « ⋯ » d'une note → la compléter. Une note `#modele` devient un modèle. Sources et taille des effets dans la fenêtre.
- **Journal** : le rituel du soir y est dès le matin, avant le fil du jour (la capture écrit toujours à la fin). **Revues** : état des objectifs, « quel jour, et où », « Si ça coince ». Titres lus par le code inchangés.
- Corrigé : « _(rien)_ » s'affichait avec ses tirets bas dans les revues.
- Passe complète : 25 suites, 2 440 vérifications, aucun échec.
- Connu, laissé tel quel : la page Revue (hors menu) nomme ses notes « Revue 2026-S52 », les Notes « Revue 2026 52 ».

**Publié en v2.16.0** (25/12/2026), serveur inchangé (version 10) : rien à recoller. Tendances des cartes Pokémon (demandé le 25/12/2026).
- **Cartes → Conseil → Tendances** : 1 mois, 3 mois, 1 an, 2 ans, depuis le premier relevé ; neuf époques qui s'ouvrent sur leurs séries ; mes cartes qui montent et baissent ; palmarès ; international et Japon. La fiche d'une carte porte aussi sa tendance.
- **Données** : `donnees/tendances.json` (affiché) et `donnees/tendances-cartes.json` (26 000 cartes), écrits par `outils/cartes/tendances.py`. Un relevé par mois, le 24. Source TCGCSV : marché américain, en dollars, depuis février 2024 (Japon : janvier 2025).
- **Limites trouvées** : pas de cinq ans (aucun historique libre) ; pas de prix par langue pour les cartes occidentales ; seule mesure française, eBay France, arrêtée en juin 2025. Le dépôt tcgdex de 2022 a été essayé et écarté : 8 à 84 % au-dessus pour les mêmes cartes au même moment.
- **Méthode** : cartes présentes aux deux dates, même finition, aberrations écartées, comparaison directe au dernier relevé (l'indice enchaîné mois par mois dérivait).
- Relevé automatique : fait en v2.17.0.
- Passe complète : 24 suites, 2 409 vérifications, aucun échec.

**Publié en v2.15.1** (25/12/2026), serveur inchangé (version 10) : rien à recoller. Vérification téléphone et tablette, sur sept tailles d'écran, sous-onglets et fenêtres compris.
- **En-tête** : entre 641 et 1 140 px (tablette, téléphone couché, fenêtre étroite sur PC), la loupe, « + TÂCHE » et « ⋯ » sortaient de l'écran, jusqu'à 496 px. Les compteurs s'effacent, les raccourcis de projet défilent, les boutons restent.
- **Au doigt** (`@media (pointer:coarse)`, à la fin des styles) : boutons de 2,2 rem, zone de toucher invisible autour des plus petits (`::after`), petits textes relevés à 0,65 rem par `--tx` (352 tailles ; 0 sur PC, où rien ne change). Sur iPhone, champs à 16 px pour que la page ne grossisse pas toute seule.
- **Board** : boutons des cartes sur une ligne, colonnes de 15 rem sur tablette, filtres sur une rangée qui défile.
- Mesuré : premier affichage sous 0,3 s, appli prête en moins d'une seconde avec un processeur six fois plus lent.
- `tests/epure.js` : sept largeurs, en-tête bien rempli, taille des boutons et des textes. Passe complète : 24 suites, 2 388 vérifications, aucun échec.

**v2.36.0 : le set « 25 ans », et plusieurs cartes d'un coup** (29/12/2026), serveur inchangé (version 17).
- Neuvième set de « Par set » : Célébrations (cel25), 25 cartes, puis la Collection Classique (CC 1 à CC 25). Noms et images d'après TCGdex, clés et images de la Collection Classique d'après pokemontcg.io.
- Fiche d'une nouvelle carte › « Plusieurs cartes d'un coup ? » : on colle un tableau (Nom, N°, Lien, Achat, Vente, État, Langue, Étiquettes) ou des adresses Cardmarket seules. Aperçu avec ce qu'on a déjà, une écriture, un seul Annuler.
- La colonne N° sert quand l'adresse Cardmarket donne l'extension sans le numéro (« …/Celebrations/Lugia »).

**v2.37.0 : un « Mini » vaut la moitié** (29/12/2026), serveur inchangé (version 17).
- Une habitude faite en version minimale rapportait tout. Elle rapporte maintenant la moitié : or (au centime supérieur), XP, coup au monstre, et sa part de la prime de la quête (tout en mini : 25 XP au lieu de 50).
- La quête et la série restent tenues. Les minis d'avant le 29/12/2026 gardent ce qu'ils ont rapporté.
- Le total d'or de la semaine, page Habitudes, additionne ce qui a vraiment été gagné.

**v2.38.0 : le japonais en grand** (29/12/2026), serveur inchangé (version 17).
- Phrases, exemples, questions et mots à ranger : 26 px (au lieu de 15 à 18). Mots, réponses au choix, corrections, carnet : 22 px (au lieu de 13 à 15). Lecture au-dessus des kanji : 12 à 13 px (au lieu de 8 à 10).
- Dans une phrase en français, seuls les morceaux de japonais grossissent (`jpT`, `jpMarquer`). Tout se règle à un endroit : `--ja`, `--ja-g`, `--ja-p` dans `index.html`.
- Une épreuve mesure chaque texte japonais, sur téléphone et sur ordinateur : rien sous 16 px, rien qui déborde.

**v2.39.0 : une seule séance de japonais par jour, composée par le professeur** (30/12/2026), serveur inchangé (version 17).
- La cause du doublon : deux fils séparés, le cours et la leçon préparée par l'assistant, qui la repréparait tant qu'elle n'était pas faite. Il n'y a plus qu'un fil, `jpSeance` : révisions dues, UNE leçon neuve, pratique s'il reste du temps, Anki. Une leçon de l'assistant sans `atelier:true` (serveur 17 ou avant) ne s'affiche plus.
- Pas de leçon neuve quand : plus de 12 points sont à revoir, les trois dernières révisions sont sous 70 %, six étapes ont été faites en six jours, ou au retour d'une absence avec des points dus. La raison est écrite sous la séance.
- Mémoire par point dans l'onglet `jp_memoire` (FSRS-6, réglages d'origine, 120 jours au plus). Une leçon faite avant en reçoit une d'après sa note.
- Cours N5 : 50 leçons (explication, piège, six exemples avec leurs mots, dialogue, accent de hauteur) et 10 bilans avec un texte. Une question ratée revient en fin de série. Dictée, phrases à dire, dialogues à compléter.
- « Je connais déjà » : un chapitre su d'avance se valide par son bilan, à 85 %.
- Le code du professeur est dans `japonais/prof.js`, chargé à la première leçon ; l'ancien cours de 40 leçons est retiré de `app.js`. Le plan se recalcule seul, une fois, avec annulation.

**v2.40.0 : le cours N4** (30/12/2026), serveur inchangé (version 17).
- 50 leçons et 10 bilans, au même format que le N5, dans `japonais/n4.txt` : phrase dans la phrase, volonté et projet, donner et recevoir, conditions, cause et but, états et essais, déroulement, impressions, passif et causatif, politesse, nuances. Elles s'enchaînent après le dernier bilan N5.
- Le programme s'ouvre toujours au niveau en cours ; l'autre niveau est à un clic.
- Lectures relues mot par mot. Un mot coupé par du gras garde sa bonne lecture (N5 corrigé aussi).

**v2.41.0 : le cours N3** (30/12/2026), serveur inchangé (version 17).
- 55 leçons et 11 bilans dans `japonais/n3.txt` : temps, sources et sujets, causes, obligations et certitudes, degrés, contrastes, évolutions, intentions, dire et nuancer, expressions de l'écrit, comparer et conclure. Le cours est complet : 155 leçons, 32 bilans, environ 1 850 mots expliqués.
- En exercice, le bouton des lectures ne couvre plus le compte des questions sur téléphone.

**v2.42.0 : Anki tenu par le professeur** (30/12/2026), serveur inchangé (version 17).
- Un seul paquet à lui, « 日本語 · Professeur », et deux formats : un mot dans sa phrase (lecture, accent, voix), une phrase à trou.
- Après une leçon tenue : cinq mots au plus (les cochés et les ratés d'abord) et une phrase. Une faute refaite, ou un point oublié deux fois, a aussi sa carte.
- Un mot déjà dans le grand paquet de vocabulaire n'est pas recréé ; s'il y dormait, sa carte change de paquet.
- Il trie les paquets : un seul de mots, un seul de kanji, le reste en pause. Gros retard : 60 révisions par jour, les mieux sues d'abord, rien de neuf hors des leçons. Rien ne change sans un oui, et un bouton rend les réglages d'avant.
- Les cartes partent toutes seules dès qu'Anki est ouvert sur l'ordinateur relié. Le code d'Anki se charge à la demande (`japonais/anki.js`).

**v2.43.0 : l'assistant suit le cours** (30/12/2026), serveur 18, à recoller.
- La « leçon » préparée le matin devient un atelier : de la pratique sur deux ou trois points déjà vus, jamais une leçon neuve. Il faut cinq points vus, et le suivant attend que le précédent soit fait.
- Claude reçoit les points vus, les fragiles, les ateliers passés et l'avancement. Un atelier incomplet est refusé, avec la raison.
- Le message du matin dit combien de points de japonais sont à rafraîchir, et si un atelier est prêt.
- Guide : une partie « Le japonais » (la séance, l'atelier, Anki).

**v2.43.1** (30/12/2026), serveur inchangé (version 18).
- Un paquet nommé « Hiragana » n'était pas reconnu comme du japonais : il échappait au tri. Corrigé, avec d'autres noms courants.
- Dans la séance, un nom de paquet à rallonge se dit court.

**v2.44.0 : viser le N3** (30/12/2026), serveur 19, à recoller.
- **Les mots.** `japonais/vocab.txt` : 1 406 mots courants (146 N5, 240 N4, 1 020 N3), chacun dans une phrase écrite pour ici, avec sa lecture et son accent. Quand Kaishi n'a plus rien de neuf, le professeur sert les siens, deux semaines d'avance dans Anki, derrière ceux des leçons.
- **De vraies voix.** `japonais/ecoute.txt` et `ecoute.js` : les 72 leçons d'Irodori (Japan Foundation), quatre questions chacune, écrites pour ici. Les pistes se lisent sur leur site, rien n'est recopié. Le mode voiture les enchaîne avec les phrases des leçons ; sans réseau, les phrases seules.
- **La lecture.** `japonais/textes.txt` : 31 textes, un par chapitre. Un par semaine en N5, tous les quatre jours en N4, tous les trois en N3. Ensuite, Claude en écrit un d'avance, plus long selon le niveau.
- **Les examens blancs.** `japonais/examen.txt` et `examen.js` : 31 octobre et 21 novembre 2027 (N4), puis un par mois du 30 janvier au 18 juin 2028 (N3). Trois sections, textes et pistes qui ne servent qu'une fois, note estimée sur 180, minimum par section. La section faible revient plus souvent.
- **45 minutes.** Anki le matin (15), le reste le soir (30), une heure le dimanche. Gros retard d'Anki : 90 révisions par jour au lieu de 60. Le message du matin le dit.
- À confirmer : les dates de décembre 2027 (Inalco). Bloqué : `www.nhk.or.jp`. En maintenance le 30/12/2026 : jlpt.jp, donc aucun exemple officiel repris.

**v2.44.1** (30/12/2026), serveur 20, à recoller (à la place du 19).
- Les 45 minutes ne sont plus coupées en deux : le cours d'abord, Anki pour finir, à toute heure si l'occasion se présente plus tôt. La fin de séance rappelle Anki s'il reste à faire.
- Le message du matin dit le programme de japonais, sans horaire.

**v2.45.0 : écrire, parler, en faire plus** (30/12/2026), serveur inchangé (version 20).
- **Écrire.** Dans une leçon, 8 exercices sur 12 se font en écrivant (5 sur 13 avant) ; en révision, presque tous. Une phrase dite autrement est acceptée (ordre des groupes, 私は sous-entendu, même négation), le modèle s'affiche à côté. « Un coup de pouce » donne les mots. Une question ratée sur deux ne remet plus un point à zéro.
- **Parler.** Une conversation deux fois par semaine dès la moitié du N5 (le dimanche avant), dans les 30 minutes. 24 scènes par niveau, consigne bornée à la grammaire vue, huit échanges. Elle a sa fenêtre ; l'onglet Professeur n'a plus qu'un bouton.
- **En faire plus.** Un bouton ouvre tout : révisions qui attendent, leçon suivante, conversation, texte, écoute, révisions d'avance. Le rythme se compte en jours de leçon, plus en leçons : une journée généreuse ne ferme pas les suivantes.
- Les révisions du jour s'arrêtent à douze points ; le reste passe au lendemain, ou dans « En faire plus ».

**v2.45.1** (30/12/2026), serveur inchangé (version 20).
- Japonais : un « ＋ » sur chaque étape faite, qui en lance une autre du même genre, Anki, kana et écoute compris. Sans rien de neuf en réserve, il propose la plus utile à revoir. Le reste de l'appli ne change pas (choix de l'utilisateur).
- Pour Anki : dix mots à écrire dans l'appli, ou quinze minutes de plus à noter.
- « En faire plus » est toujours visible, avec en plus la voiture, le vocabulaire, les kana et une autre pratique. Les examens blancs n'y sont pas : leurs textes ne servent qu'une fois.
- Refaire les kana le même jour ne compte plus comme deux contrôles tenus.

**v2.45.2** (30/12/2026), serveur inchangé (version 20).
- Kana : plus de choix en lettres latines. Dix kana se lisent en tapant (les ratés de la veille d'abord), dix se retrouvent en japonais parmi des sosies de la même écriture. Le champ n'affiche pas le kana pendant la saisie ; si, tu, hu, wo, nn sont acceptés.
- Après chaque réponse, la phrase entière en kana, espacée par groupes, sous la version avec kanji. Pareil en touchant une phrase d'une leçon ou d'un texte.
- Anki (modèle 2) : la phrase en kana au dos des cartes, par le style seul, donc sans synchronisation complète. Une lecture avec des espaces s'affichait brute (« 学生[ がくせい] ») : corrigé, et les cartes déjà parties sont reprises à la prochaine lecture d'Anki.
- Anki muet sur PC : ses voix sont celles de Windows. Sans voix japonaise, Progrès dit quoi installer.

**v2.48.0** (31/12/2026), serveur inchangé (version 20).
- Anki relu tout seul à chaque retour sur la page Japonais (avant : seulement à son ouverture, une fois par jour). Une seule question à Anki si rien n'a bougé ; rien pendant un exercice, ni avant d'avoir lu le classeur.
- « Relire » sur la ligne Anki d'Aujourd'hui, à l'ordinateur : synchronise d'abord, pour compter les révisions du téléphone. La ligne dit combien sont faites et combien il en reste.
- L'étape ne se coche plus après cinq cartes au passage : il faut avoir tout vu, 45 révisions, ou appuyer sur « Relire ». Deux lectures ne se croisent plus.

**v2.47.0** (30/12/2026), serveur inchangé (version 20).
- Culture reliée aux objectifs : nouvelle source « tes leçons de culture (retenues) ». Chaque question compte pour ses paliers franchis (six : sue pour de bon) ; une leçon ouverte puis oubliée ne vaut rien. Proposée pour un titre avec « culture », « cultivé » ou « érudit » ; un parent sans étapes suit ses sous-objectifs.
- Page Culture : l'objectif en tête, avec sa barre (clair : vues, plein : retenues) et la date où tout sera vu à ce rythme ; sinon un bouton « Relier », annulable.
- L'habitude « Leçon de culture » demande trois questions répondues, plus seulement une leçon ouverte. Le jour se déduit de la date où la question revient (rien de plus au classeur). Refaire une leçon avant l'heure ne fait plus monter ses questions.

**v2.46.0** (30/12/2026), serveur inchangé (version 20).
- Habitudes : sur « Toute », un bouton supprime d'un coup celles en pause, coches comprises, après confirmation. Annulable, puis trente jours dans la corbeille (une seule écriture pour le lot).
- « Leçon de culture » dans le titre : cochée seule quand une leçon est ouverte ou que des questions sont revues ce jour-là.
- Vu et laissé tel quel (choix de l'utilisateur) : pendant les congés, Jarvis ne propose pas les tâches du travail, même datées exprès, et complète avec ce qui vient, quelle que soit la priorité. À revoir s'il se trompe les week-ends.

**v2.49.0 : un vrai assistant pour les tâches** (31/12/2026), serveur 21, à recoller.
- **Pourquoi c'était aléatoire.** L'ancien choix ne lisait que l'échéance et l'importance, presque toujours celles que le formulaire met d'office ; et chaque écran refaisait le calcul de son côté.
- **Comprendre.** Colonne `infos` (P) de `tasks`, en JSON : sorte de date (d'ici là, ce jour-là, dernier délai), durée, nature, objectif, premier geste, ce que c'est, dernier refus. Devinée par le titre, complétée par Claude, corrigée par l'utilisateur ; ce qu'il a dit (`v`) n'est jamais écrasé. Un report garde le vrai délai (`l`).
- **Choisir.** Moteur commun `tk*` (commun.js) : le moment possible ce jour-là, le poids, deux longues au plus un jour de travail, une place pour le personnel. Une raison par tâche. Le plan est figé (`jarvis_etat`, clé `plan`) et le même partout.
- **Claude prépare demain.** Demande `plan`, de 45 à 3 minutes avant le message du soir ; réponse vérifiée par `planLu`. Trop tard, elle ne change plus ce qui est annoncé.
- **Répondre.** « Pas aujourd'hui » et quatre raisons (`tkRefuser`), tri éclair (appli et `/tri`), « j'ai 20 minutes » (`tkMaintenant`), relance d'une tâche en attente depuis sept jours.
- Gardé : les tâches du travail restent cachées les jours sans travail. Écarté : toute jauge de charge.
- Épreuves : `tests/taches.js`.

**v2.50.0 : les mouvements en images** (01/01/2027). Rien à recoller.
- Séance : sous chaque exercice, deux positions (départ, arrivée). On touche : elles s'agrandissent, avec deux ou trois conseils d'exécution.
- Séance guidée : le geste en grand ; les conseils à la première série seulement ; pendant le repos, le prochain exercice se prépare déjà.
- 81 mouvements : tous ceux du coach, et les classiques qu'il peut écrire librement. Un nom inconnu n'affiche rien, jamais un geste approchant. La planche montre aussi l'erreur à éviter.
- Base rangée dans `sport/` (moins d'un mégaoctet), gardée dans l'appareil à la première ouverture de la page Séance : elle marche sans réseau.
- Dessins Everkinetic, CC BY-SA 4.0, adaptés ; dix mouvements manquants composés avec `outils/mouvements/fabriquer.js`. Base de photos plus connue (free-exercise-db) écartée : droits des images incertains.

**v2.51.0 : les mots et les kanji des leçons se révisent quand il le faut** (02/01/2027). Rien à recoller.
- Le défaut : pendant un rattrapage, Anki montre les cartes les mieux sues d'abord, sous un plafond. Un mot de leçon déjà vu dans Kaishi, mais un peu oublié, restait derrière ; et le professeur, le croyant connu, ne faisait rien.
- La règle, la même pour les deux paquets gardés : une carte déjà vue, due, et utile à une leçon (les trois prochaines d'abord, puis celles tenues) passe dans le paquet du professeur, sans plafond, avec son historique. Quinze mots et dix kanji par jour au plus, déduits des 90.
- La séance le dit : « avec 5 mots et 3 kanji déjà vus, pour tes leçons ». Un kanji sorti est marqué `kanji-de-lecon` et ne compte pas comme un mot su. Une carte sortie n'est jamais recréée après la leçon.
