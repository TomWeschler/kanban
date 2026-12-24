# Suivi du chantier « outil ultime »

Liste numérotée validée le 24/12/2026. Le 21 (banque automatique) est écarté.
On coche ici **au moment où c'est publié**, pour pouvoir reprendre après une coupure.

## Règles du chantier
- Aucune donnée ADP dans Telegram ni chez l'assistant (projets, contacts, journaux, tâches liées).
- Pas de clé API : l'intelligence passe par les tâches planifiées de Claude (abonnement).
- Aucun secret dans ce dépôt, qui est public : tout vit dans les propriétés du script Google.
- Une étape = du code, ses épreuves, une version publiée, une case cochée.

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
- [ ] 15. Obstacle prévu et parade par objectif
- [ ] 16. Mode focus avec minuteur
- [x] 17. Journal de décisions avec date de relecture

## D. Pans de vie absents
- [x] 18. Papiers et échéances
- [x] 19. Relations personnelles
- [ ] 20. Prévision de fin de mois
- [ ] 22. Santé automatique (Google Health) — accès individuel à vérifier d'abord

## E. À modifier
- [ ] 23. Accueil sur « Aujourd'hui » + mode discret
- [ ] 24. Menu en cinq espaces : Jour, Pro, Perso, Argent, Savoir
- [ ] 26. Le Système : ne plus l'enrichir (décision, rien à coder)

## F. Japonais et langues
- [ ] 27. Remettre 日本語 au menu
- [ ] 28. Test de niveau de 20 minutes
- [ ] 29. Plan recalculé jusqu'à l'examen (juillet 2028)
- [ ] 30. Leçon du jour, 10 minutes
- [ ] 31. Correction de phrases
- [ ] 32. Conversation écrite puis orale
- [ ] 33. Carnet d'erreurs
- [ ] 34. Écoute en voiture
- [ ] 35. Lecture guidée
- [ ] 36. Examens blancs par section
- [ ] 37. Lire les statistiques Anki
- [ ] 38. Envoyer des cartes à Anki
- [ ] 39. Progression mesurée
- [ ] 40. Bilan mensuel du professeur
- [ ] 41. Base multi-langues

## Reprise
Les étapes en cours sont poussées sur la branche au fur et à mesure ; `main` (le site) ne reçoit que les étapes finies.

**Publié en v2.1.0** : serveur (1, 2, 3), capture en une phrase (5), brief (6), quand et où (12), file d'alertes (25).
Vérifié avec un Google et un Telegram imités ; l'essai en vrai attend l'installation par Tom (`serveur/LISEZMOI.md`).

**Publié en v2.2.0** : trois priorités du jour (11), clôture du soir (13), objectifs qui avancent seuls (14), décisions (17), papiers (18), proches (19). `tests/quotidien.js` : 37 sur 37.

**Publié en v2.3.0** : l'assistant (7, 8, 9, 10), page Jarvis. `tests/assistant.js` : 23 sur 23, `tests/serveur.js` : 66 sur 66.
Les consignes par type de demande vivent dans `SV_CONSIGNES` (`serveur/Code.gs`) ; la tâche planifiée ne contient que `serveur/assistant.md`.
Pas encore essayé avec le vrai Claude : il faut l'installation, étape 2 de `serveur/LISEZMOI.md`.

**En cours : 27, 28, 29, 30, 33, 37, 38** — le japonais

**Pour la grande passe de non-régression, à la fin**
- `systeme.js` : 231 sur 232. « La quête accomplie » attend 305 XP et en trouve 405, à cause des 100 XP du monstre de la semaine vaincu. Même résultat sur la v2.0.0 : l'épreuve dépend du jour, à corriger.
- `finances.js` : le navigateur s'est fermé en route sur la v2.1.0, sans résultat. À rejouer.
- `cartes.js` et `cartesgestion.js` : pas rejouées sur la v2.1.0.
