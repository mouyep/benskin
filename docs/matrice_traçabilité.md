# Matrice de traçabilité BendSkin Go

| Exigence | Type | Technique de test | Test | Résultat (version actuelle) | Anomalie révélée |
|----------|------|-------------------|------|---------------------------|-----------------|
| EF-TAR-03 | Unitaire | Valeurs limites | tests/unit/tarif.test.ts › tranche 1500 m | Échec | ANO-01 |
| EF-TAR-06 | Unitaire | Valeurs limites | tests/unit/tarif.test.ts › nuit 22:00 | Échec | ANO-02 |
| EF-CHF-05 | Unitaire | Classes d'équivalence | tests/unit/validation.test.ts › plaque | Échec | ANO-03 |
| EF-CYC-01 | Unitaire | Transitions invalides | tests/unit/regles.test.ts › demarrer depuis ANNULEE | Échec | ANO-04 |
| Commission | Unitaire | Valeurs limites | tests/unit/regles.test.ts › commission 550 | Échec | ANO-05 |
| EF-F6 (R4) | Unitaire | Table de décision | tests/unit/regles.test.ts › annulation ARRIVEE | Échec | ANO-06 |
| EF-NOT-03 | Unitaire | Injection XSS | tests/unit/validation.test.ts › script | Échec | ANO-07 |
| ENF-CONF-01 | API | Inspection logs | tests/api/auth.test.ts › mot de passe pas logué | Échec | ANO-08 |
| ENF-HOR-01 | Unitaire | Fuseau horaire | tests/unit/temps.test.ts › heure Douala vs UTC | Échec | ANO-09 |
| EF-AUT-04 | API | Inspection JWT | tests/api/auth.test.ts › expiration | Échec | ANO-10 |
| EF-CYC-02 | API | Contrôle d'accès | tests/api/course.test.ts › GET course autre utilisateur | Partiel (200 non 403) | ANO-12 |
| EF-ATT-01 | Unitaire | Valeurs limites | tests/unit/regles.test.rs › chauffeur 3,1 km | Échec | ANO-13 |
| EF-PAI-03 | API | Concurrence | tests/api/course.test.ts › double paiement simultané | Partiel | ANO-14 |
| ENF-PERF-04 | Unitaire | ReDoS | tests/unit/validation.test.rs › plaque longue | En cours | ANO-15 |
| EF-ADM-03 | API | Requêtes N+1 | tests/api/stats.test.ts | Partiel | ANO-16 |

Mise à jour : 12 décembre 2026 - Projet V&V INF563 BendSkin Go