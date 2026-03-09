Tu agis comme un lead fullstack engineer chargé de réaliser une POC technique ciblée pour un projet nommé LegacyGift.

Contexte produit :
LegacyGift est une application qui permet à un utilisateur de préparer un “gift post-mortem” sous forme de message et éventuellement médias, à remettre à des destinataires seulement après un mécanisme de déclenchement. Le produit ne cherche pas à fournir une preuve légale du décès. Le MVP actuellement envisagé repose sur un système de check-in périodique de l’utilisateur, relances automatiques, escalade vers des tiers de confiance, puis déclenchement seulement après validation par quorum. Ce choix est fonctionnellement pertinent mais il génère une friction UX forte. Je veux réaliser une POC “état civil” avant validation finale du cahier des charges, non pas pour remplacer le système existant en production, mais pour tester concrètement cette piste et pouvoir justifier proprement, par du code et des observations, que le mécanisme CRON/check-in reste le meilleur compromis dans le périmètre MVP.

Objectif exact de la POC :
Construire une mini application de démonstration, volontairement réduite, qui compare deux stratégies de déclenchement :

1. stratégie A : check-in utilisateur + CRON/worker + relances + escalade + quorum de tiers ;
2. stratégie B : tentative de déclenchement basée sur une source externe simulée de type “état civil / signal de décès institutionnel”.
   La POC doit montrer de manière visible, reproductible et techniquement crédible pourquoi la stratégie B est moins adaptée au MVP, sans tricher, sans caricaturer, et sans inventer une vraie intégration légale.

Stack imposée :

- frontend : React
- backend : Node.js + Express
- langage : TypeScript
- stockage : le plus simple possible pour une POC, en mémoire ou SQLite si nécessaire, mais ne pars pas sur une infra lourde
- pas de complexité inutile, pas de microservices, pas de cloud, pas de file de messages réelle

Principes obligatoires :

- KISS, YAGNI, DRY, séparation claire des responsabilités
- code lisible et défendable en soutenance
- pas d’overengineering
- pas de fausse sophistication
- pas d’intégration externe réelle
- tout ce qui est “état civil” doit être simulé via un adapter/mock explicite
- la POC ne doit pas prouver que l’état civil est impossible dans l’absolu, mais qu’il est mal adapté à ce MVP dans ce contexte
- la POC doit être observable : je veux pouvoir lancer des scénarios et voir clairement les différences de comportement entre les deux approches

Mission :
Produis une POC exécutable localement qui met en scène les deux approches de déclenchement avec un petit front React et un backend Express. La POC doit permettre de lancer plusieurs scénarios et de visualiser les transitions d’état, les décisions prises, les dépendances externes, les blocages et la raison finale qui conduit ou non à la délivrance du gift.

Architecture attendue :
Je veux une petite architecture propre avec :

- un backend Express qui expose des endpoints de simulation
- un worker/CRON simulé, déclenchable manuellement ou automatiquement à intervalle court
- un service métier pour la logique check-in / relance / escalade / quorum
- un adapter “civil status provider” simulé
- un front React très simple permettant de lancer les scénarios et d’afficher les logs métier
- un README expliquant comment lancer la POC, quels scénarios jouer, ce qu’il faut observer, et la conclusion technique

Ce que doit faire la POC côté métier :

1. Domaine minimal
   Crée un domaine volontairement réduit avec seulement les objets utiles à la démonstration :

- User
- Gift
- TrustedContact
- CheckInPolicy
- TriggerAttempt
- CivilStatusSignal ou équivalent
- EventLog

2. États minimum à gérer
   Prévois un cycle d’état simple mais lisible, par exemple :

- ACTIVE
- CHECKIN_PENDING
- OVERDUE
- ESCALATING
- QUORUM_REACHED
- DELIVERED
- BLOCKED
- CIVIL_SIGNAL_PENDING
- CIVIL_SIGNAL_CONFIRMED
- CIVIL_SIGNAL_UNAVAILABLE
  Tu peux ajuster la nomenclature si elle reste plus propre, mais la logique doit rester explicite.

3. Stratégie A : CRON / check-in / quorum
   Implémente un flux où :

- un gift actif attend un prochain check-in
- si le check-in arrive à temps, rien ne se passe
- si le check-in n’arrive pas, le worker marque l’élément comme overdue
- une relance est simulée
- si aucune reprise n’a lieu, on passe en escalade
- deux tiers de confiance peuvent confirmer ou non
- si le quorum requis est atteint, le gift est délivré
- tous les événements sont loggés

4. Stratégie B : “état civil” simulé
   Implémente un provider simulé de type source externe de décès, avec plusieurs modes de réponse configurables :

- unavailable
- timeout
- no_match
- ambiguous_match
- delayed_signal
- confirmed_signal
- inconsistent_signal
  Je veux que cette piste soit simulée proprement, avec un adapter unique qui permet de voir immédiatement que cette approche dépend d’un signal externe fragile, parfois absent, parfois tardif, parfois ambigu, parfois inexploitable.
  Ne fais aucune vraie intégration API. Tout doit être mocké mais réaliste dans le comportement.

5. Scénarios obligatoires à pouvoir lancer depuis l’interface ou via endpoints
   Je veux au minimum les scénarios suivants :

- scénario 1 : utilisateur vivant, check-in réalisé à temps
- scénario 2 : check-in manqué puis check-in tardif avant escalade complète
- scénario 3 : check-in manqué, escalade, validation 2/2 des tiers, délivrance
- scénario 4 : stratégie état civil avec provider indisponible
- scénario 5 : stratégie état civil avec résultat ambigu
- scénario 6 : stratégie état civil avec signal tardif
- scénario 7 : stratégie état civil avec signal confirmé mais dépendance externe évidente
  Chaque scénario doit réinitialiser son propre état pour être rejouable facilement.

6. Ce que je dois pouvoir observer
   La POC doit rendre visible :

- les statuts successifs
- les événements métier horodatés
- la source de décision
- les dépendances sollicitées
- le nombre d’étapes nécessaires
- les raisons de blocage ou d’incertitude
- le moment où la décision devient réellement exécutable
  Je veux voir en pratique que la stratégie état civil est moins maîtrisée dans le MVP, même si elle semble séduisante conceptuellement.

7. Interface frontend minimale
   Le front React ne doit pas être beau, mais il doit être utile.
   Je veux une page unique avec :

- une liste de scénarios lançables
- un panneau d’état courant
- un journal métier lisible
- un comparatif visuel simple entre “approche CRON” et “approche état civil”
- un bouton de reset
- un bouton pour déclencher manuellement le worker/CRON
  Pas besoin d’auth, pas besoin de routing complexe, pas besoin de design system.

8. Backend attendu
   Le backend Express doit proposer des endpoints simples, par exemple :

- reset POC
- seed scénario
- run worker tick
- simulate check-in
- simulate trusted contact response
- simulate civil provider response si nécessaire
- fetch current state
- fetch event logs
  Ne t’enferme pas dans ces noms exacts si tu peux faire plus propre, mais garde une API simple.

9. Ce que la POC ne doit surtout pas faire

- pas de paiement
- pas d’email réel
- pas de SMS réel
- pas de média upload
- pas d’authentification avancée
- pas de base PostgreSQL si elle n’apporte rien à la démo
- pas de websocket si inutile
- pas de diagrammes complexes intégrés dans l’application
- pas de réglementation inventée
- pas de promesse de valeur légale
- pas d’appel téléphonique humain comme mécanisme principal

10. Livrables attendus
    Je veux :

- le code complet de la POC
- une structure de projet propre
- un README de lancement
- une section “ce que cette POC démontre”
- une section “limites de la POC”
- une conclusion nette expliquant pourquoi le CRON/check-in/quorum reste le meilleur compromis MVP
- si pertinent, un petit diagramme Mermaid dans le README pour expliquer le flux

11. Critère de réussite principal
    À la fin, quelqu’un qui lance la POC doit comprendre, sans roman inutile, que :

- l’idée “état civil” peut sembler plus élégante sur le papier
- mais dans ce MVP elle introduit des dépendances externes, de l’incertitude, du retard, de l’ambiguïté et moins de maîtrise technique
- alors que le système check-in + worker/CRON + escalade + quorum reste plus démontrable, plus contrôlable et plus cohérent pour une soutenance CDA

12. Attentes de qualité
    Avant de produire le code, réfléchis à la structure la plus simple qui couvre exactement le besoin.
    Ne pars pas dans un framework supplémentaire sans nécessité.
    Chaque fichier doit avoir une responsabilité claire.
    La logique métier doit être séparée de l’Express routing.
    Le mock du provider état civil doit être isolé derrière une interface ou un adapter propre.
    Le code doit être suffisamment propre pour être montré, mais suffisamment léger pour rester une vraie POC.

Commence par :

- proposer l’arborescence projet
- lister les scénarios
- lister les états
- puis coder l’ensemble de la POC
- puis fournir le README final
  Ne t’arrête pas à une simple proposition : réalise effectivement la POC.
