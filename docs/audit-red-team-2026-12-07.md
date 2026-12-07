# Contre-expertise Red Team — LocaSimple

**Date de référence : 7 décembre 2026 (UTC)** · **Version examinée : `0bc9633a0a59f9cb5408b3dfb8afbce1e9bfbfc8`** · **PR #1**  
**Verdict initial (audit du commit `0bc9633`) : NO GO production.** Depuis, les modes inconnus sont rejetés explicitement et axe couvre maintenant les 4 pages en clair/sombre à 390 px. Le commit `5a6071f` passe CI push/PR (6 E2E) et Vercel Preview. Ces améliorations ne prouvent ni WCAG complet, ni la configuration runtime des providers, ni la couverture de transport. Verdict actuel reste NO GO production. Cette revue est une analyse technique sur dépôt et preuves CI, non un audit juridique, un pentest externe, un test utilisateur, ni une signature de 14 personnes réelles.

## 1. Synthèse exécutive

La validation récente a levé les régressions responsive testées et les violations sérieuses axe détectées sur la home dans le périmètre du test. Elle ne prouve ni la conformité WCAG complète, ni le fonctionnement sur Safari/iOS/Android, ni la disponibilité de tous les modes de transport, ni l’exploitation production. `src/App.tsx` mappe les modes inconnus sur le profil routier voiture (`profileForMode`), tandis que `src/services/providers.ts` ne configure que voiture, vélo et marche. Les espaces Livraison et Quotidien conservent en plus leur propre état local.

### Top 10 des risques

| ID | Risque / preuve principale | Sévérité | Confiance |
|---|---|---|---|
| R-01 | Au commit audité, les autres modes retombaient sur voiture; correctif strict au commit `b247e2b`, tests locaux et CI verts. Providers et couverture de transport runtime restent non prouvés. | Majeur jusqu’à preuve des providers réels | Certain — code + CI |
| R-02 | Aucun fournisseur de transit, ferry, taxi, covoiturage ou itinéraire multimodal recensé dans le registre fournisseur (`providers.ts`). | Bloquant | Certain — code audité; couverture territoriale exacte à vérifier |
| R-03 | CI ne déploie/teste pas la production, ne lance ni Lighthouse ni tests cross-browser (`.github/workflows/ci.yml`). | Critique | Certain |
| R-04 | Accessibilité: axe sérieux/critique n’est vérifié que sur la home, avec un seul navigateur; aucun audit manuel. | Critique | Certain |
| R-05 | Pas de mesure LCP/INP/CLS, alerting, SLO ni test de rollback établis dans les fichiers observés. | Critique | Certain pour le dépôt; configuration Vercel externe à vérifier |
| R-06 | Plusieurs états métier locaux, non consolidés; Quotidien et Livraison gèrent des états internes distincts (`LifestyleWorkspace.tsx`, `DeliveryWorkspace.tsx`). | Majeur | Certain |
| R-07 | Données d’adresse et préférences en `localStorage`; appels client vers géocodeur/Overpass/routage, sans politique de conservation/consentement documentée. | Majeur | Certain sur code; traitement RGPD à qualifier |
| R-08 | CSS contient des couleurs littérales et tokens dupliqués; le thème n’est pas garanti sur tous les états/composants. | Majeur | Certain — CSS audité; couverture visuelle exhaustive non mesurée |
| R-09 | Dépendances verrouillées avec plages semver; audit effectué ici limité aux dépendances de production (`npm audit --omit=dev`: 0 vulnérabilité signalée). | Majeur | Certain — résultat daté; chaîne complète à auditer |
| R-10 | Preview GitHub/Vercel PASS, mais elle n’est pas une preuve de smoke test utilisateur multi-plateforme ni de production. | Majeur | Certain |

**Décision de lancement :** refus de GO tant que R-01 à R-05 n’ont pas de résolution et preuves adaptées. En particulier, ne pas annoncer les modes absents comme disponibles.

## 2. Revue par rôle — contre-expertise documentaire

Les intitulés ci-dessous sont des **rôles d’analyse simulés**, pas des personnes physiques ni des signatures professionnelles. Chaque conclusion indique son statut de preuve.

### 2.1 Senior Product Designer UX/UI — « lu, contesté »
- **UXD-01 — Majeur / Certain.** Home, recherche, livraison et quotidien n’emploient pas une même composition cartographique : la home est éditoriale, la recherche possède carte/panneau, les deux autres sont des formulaires/panneaux. Cela contredit l’objectif de positions et de contrôles identiques. **Preuve :** `HomeDashboard.tsx`, `App.tsx`, `DeliveryWorkspace.tsx`, `LifestyleWorkspace.tsx` et leurs feuilles CSS. **Impact :** changement de modèle mental selon la section. **Action :** définir une grille partagée et une bibliothèque de composants; propriétaire Design System; échéance proposée 2026-12-14; clôture par revue comparative des 4 vues à 320/390/1024/1440 px et captures clair/sombre.
- **UXD-02 — Majeur / Certain.** Des couleurs littérales subsistent dans CSS clair/sombre (`src/styles.css`, `home.css`, `delivery.css`, `lifestyle.css`); les tokens sémantiques sont donc incomplets. **Action :** inventaire des couleurs, migration vers tokens, contraste mesuré par état.

### 2.2 Senior UX Researcher — « lu, contesté »
- **UXR-01 — Majeur / Certain.** Aucun protocole, participant, verbatim, tâche ou mesure de compréhension n’est présent dans le dépôt. Le critère « action compréhensible en moins de 3 secondes » est donc non prouvé. **Impact :** risque de hiérarchie supposée plutôt que validée. **Action :** test modéré de 5 tâches avec utilisateurs cibles, 5–8 participants; mesurer réussite sans aide, temps et erreurs; seuil proposé ≥80 % réussite et action principale identifiée en ≤3 s chez ≥80 %.
- **UXR-02 — Mineur / Certain.** Les libellés de compte/login annoncent des fonctions indisponibles via feedback explicite; ne pas interpréter ces CTA comme des services d’authentification existants. Revoir les tâches avec participants.

### 2.3 Senior UI/UX Engineer / Frontend Lead — « lu, contesté »
- **FE-01 — Majeur / Certain.** La source de vérité n’est pas un store global unique : état racine dans `App.tsx`, état de comparaison Quotidien dans `LifestyleWorkspace.tsx`, état Livraison dans `DeliveryWorkspace.tsx`, flip de catégories dans `HomeDashboard.tsx`. **Test :** suivre `useState`/`localStorage` par composant et comparer avec les mutations dans App. **Impact :** propagation et restauration inter-vues partielles. **Action :** spécifier les slices et événements, puis migrer seulement les états partagés; test refresh/back sur chaque slice.
- **FE-02 — Bloquant / Certain au commit audité, corrigé dans le code courant.** Au commit `0bc9633`, `profileForMode` retournait `driving` pour tout mode différent de « Vélo » ou « À pied ». Au commit correctif `b247e2b`, `src/services/providers.ts` utilise un registre strict et lève une erreur explicite pour les modes inconnus; `src/services/providers.test.ts` couvre Bus, Tramway, Taxi/VTC, Covoiturage, Navibus, Féerie et valeur vide. **Retest :** 24 tests unitaires passent localement; CI push et pull_request sur `b247e2b` sont SUCCESS avec 5 tests E2E. Le test unitaire prouve le rejet par la fonction de mapping; aucune preuve réseau d’appel provider n’est incluse. La configuration réelle des providers voiture/vélo/marche reste à vérifier.
- **FE-03 — Mineur / Certain.** Les appels de recherche gèrent annulation et timeout en partie; l’abort relay est ajouté à un contrôleur sans retirer explicitement son listener après succès. Nettoyer les listeners et tester annulation/recherche concurrente.

### 2.4 Senior DevOps / Platform Engineer — « lu, contesté »
- **OPS-01 — Critique / Certain.** `.github/workflows/ci.yml` exécute typecheck, lint, unit tests, build et Playwright Chromium; il ne configure pas Lighthouse, snapshots visuels de référence, matrices navigateur, scan complet de dépendances ni smoke test production. L’upload d’artefacts n’est pas un test de régression visuelle. **Action :** compléter par étapes graduelles; exiger rapports attachés et seuils documentés.
- **OPS-02 — Critique / Certain pour le dépôt, externe à vérifier.** Vérifications PR observées au commit : `verify=SUCCESS`, `Vercel=SUCCESS`, `Vercel Preview Comments=SUCCESS`. Cela prouve CI et génération de preview, non règle de protection, smoke test post-déploiement, environnement de production ou rollback. **Action :** auditer réglages GitHub/Vercel avec accès administrateur et documenter rollback testé.
- **OPS-03 — Majeur / À vérifier.** Branch protection et secrets GitHub/Vercel ne sont pas inspectables depuis les seuls fichiers suivis. Ne pas affirmer leur présence/absence sans preuve console.

### 2.5 Senior Security Engineer / AppSec — « lu, contesté »
- **SEC-01 — Majeur / Certain.** Aucun serveur applicatif/authentification n’apparaît dans le dépôt : les parcours de compte sont des notifications. Pas de preuve de contrôle d’accès serveur, CSRF, rate limiting ou endpoints privés à auditer. **Impact :** ne pas présenter cette version comme fournissant un compte sécurisé. **Action :** avant backend, threat model et tests d’autorisation/abus.
- **SEC-02 — Majeur / Certain.** Les bases d’API configurables en `VITE_*` sont nécessairement publiques dans le bundle; elles ne doivent contenir aucun secret. **Preuve :** `providers.ts`, `poiProvider.ts`. **Action :** n’y placer que des URLs publiques sans privilège; secret côté serveur/proxy si fournisseur exige une clé.
- **SEC-03 — Mineur / Certain dans l’audit réalisé.** `npm audit --omit=dev --audit-level=high` renvoie « found 0 vulnerabilities » au 2026-12-07. Cela n’inclut pas les devDependencies, licences, compromission de mainteneur ni audit statique complet. **Action :** audit complet régulier, SBOM, politique de mise à jour/licences.
- **SEC-04 — À vérifier.** Pas de pentest externe, fuzzing, scan CSP/header ou configuration Vercel dans cette revue; risque CVSS non attribué faute de vulnérabilité démontrée.

### 2.6 Senior Accessibility Expert — « lu, contesté »
- **A11Y-01 — Critique / Certain.** Au commit audité, axe ne couvrait que la home. Correctif: `e2e/interaction.spec.ts` analyse désormais home, recherche, quotidien et livraison, clair/sombre à 390 px; après corrections des contrastes et du nom accessible « Effacer le brouillon de tournée », CI sur `5a6071f` passe avec 6 E2E. Cela ne couvre pas tous les états/largeurs, lecteur d’écran réel, zoom ni WCAG 2.2 AA complet. **Action restante :** audit manuel VoiceOver/TalkBack, clavier, zoom, autres états/breakpoints; ne pas déclarer conformité complète.
- **A11Y-02 — Majeur / Certain.** Les pavés utilisent un flip 3D. Le bouton de flip est accessible, mais ordre de focus et annonces après bascule nécessitent test réel; la transformation visuelle ne garantit pas l’alternative accessible. **Action :** test clavier/lecteur d’écran et option liste persistante sans animation.
- **A11Y-03 — À vérifier.** Contraste des tokens est partiellement automatisé; aucun rapport de contraste exhaustif pour cartes, disabled/loading, focus, erreur et composants non-home.

### 2.7 Senior Performance Engineer — « lu, contesté »
- **PERF-01 — Critique / Certain.** Aucune mesure LCP/INP/CLS ou budget bloquant n’est définie dans le workflow. Taille build Vite locale n’est pas une mesure terrain. **Action :** Lighthouse CI en environnement reproductible + RUM avec consentement approprié; seuils vérifiés sur mobile/desktop.
- **PERF-02 — Majeur / À vérifier.** Pas de preuve réseau 3G/CPU ralenti, mémoire ou 60 fps. `maplibre-gl` et composants cartographiques doivent être mesurés sur appareils modestes avant affirmation de fluidité.

### 2.8 Senior QA / Test Lead — « lu, contesté »
- **QA-01 — Majeur / Certain.** La CI valide actuellement 24 tests unitaires et 6 scénarios E2E Chromium, dont responsiveness à large éventail de largeurs pour home et quatre vues sur sous-ensemble, drawer/theme, navigation, contrôles carte et axe des 4 pages en clair/sombre à 390 px. Aucun navigateur Firefox/WebKit, orientation, état hors ligne, permission denied complète ni parcours transport étendu n’est dans ce pipeline. **Action :** matrice et fixtures reproductibles, pas de test « mode » sans provider réel.
- **QA-02 — Certain.** Les preuves CI au commit vérifié : workflow `Web quality and responsive checks`, runs push/PR SUCCESS; un run antérieur échouait au point 1024 px sur topbar, corrigé par `0bc9633`; run suivant vert. Cela prouve seulement scénarios définis.

### 2.9 Senior Data & Privacy Officer — « lu, contesté »
- **DPO-01 — Critique / Certain pour les flux, qualification légale à vérifier.** La géolocalisation est sollicitée à la demande (`App.tsx`); adresse/requêtes de recherche partent aux fournisseurs configurés; coordonnées/lieux favoris sont stockés localement. Aucun registre de traitement, durée de rétention, mécanisme d’effacement documenté ou liste d’hébergeurs/transferts n’est visible dans le dépôt. **Action :** cartographier finalités/destinataires/durées, informer avant envoi, effacement exportable, vérifier contrats et transferts UE; consulter DPO/juriste.
- **DPO-02 — Mineur / Certain.** `localStorage` est accessible au JavaScript du même origin; ce n’est pas du secure storage. Pas de preuve de cookies analytiques dans le code consulté; ne pas conclure à l’absence d’analytics Vercel externes sans configuration.

### 2.10 Senior Product Manager / Delivery Lead — « lu, contesté »
- **PM-01 — Bloquant / Certain.** Le brief couvre davantage de services que les providers et états observés. La définition de « fini » confond présence UI, intégration et disponibilité réelle. **Action :** backlog par mode avec statut `available/configured/unsupported/error`, responsable, preuve fournisseur et critère métier.
- **PM-02 — Critique / Certain.** PR ouverte et preview prête ne valent pas release production. Pas de GO en l’état; séquencer suppression des promesses non supportées avant extension de périmètre.

### 2.11 Senior Cartography / GIS Expert — « lu, contesté »
- **GIS-01 — Bloquant / Certain.** `getRoute` accepte seulement trois profils configurables et `profileForMode` replie le reste sur la voiture. `LiveRoute` associe géométrie/distance/durée provider, mais aucun provider transit/GTFS, horaires, perturbations, covoiturage, ferry ou segments multimodaux n’est présent dans les fichiers observés. **Action :** ne publier que profils explicitement fournis; provenance, licence, fraîcheur et couverture documentées.
- **GIS-02 — Majeur / Certain.** Les endpoints externes et couverture géographique dépendent de configuration runtime; absent ou indisponible, l’app indique un échec. Il n’y a pas de preuve d’un fallback garanti. **Action :** tests régionaux sur données réelles autorisées et limites de service.
- **GIS-03 — À vérifier.** Exactitude des itinéraires dépend des endpoints en environnement; aucun échantillon terrain/benchmark géospatial n’a été fourni.

### 2.12 Senior Content & Localization Lead — « lu, contesté »
- **LOC-01 — Majeur / Certain.** L’interface est en français; l’action langue est une notification disant que seul le français est disponible. Ce n’est pas une localisation multi-langue. **Action :** retirer ou désactiver clairement le sélecteur jusqu’à implémentation i18n.
- **LOC-02 — Mineur / Certain.** Nombres et textes sont majoritairement français; formats de date/devise, RTL, catalogue complet et revue éditoriale ne sont pas testés. N’affirmer ni RTL ni l10n complète.

### 2.13 Senior SRE / Reliability Engineer — « lu, contesté »
- **SRE-01 — Critique / Certain.** Des timeouts et annulations existent dans les fetch de providers; aucun SLO, dashboard, alerting, retry/backoff gouverné, statut fournisseur ni plan incident n’est démontré. Retry aveugle sur Overpass public pourrait aggraver la saturation. **Action :** timeouts bornés, retry uniquement idempotent avec jitter/rate control, erreurs visibles et instrumentation non sensible.
- **SRE-02 — Majeur / Certain.** Les fonctions critiques dépendent de services externes configurés; en absence, erreur utilisateur plutôt que mode de démonstration trompeur, ce qui est sain mais réduit la disponibilité. Définir niveau de service et dégradation avant lancement.

### 2.14 Senior Design Ops / Design System Lead — « lu, contesté »
- **DS-01 — Majeur / Certain.** CSS/tokens sont répartis entre `styles.css` et feuilles de features; usages colorimétriques littéraux et classes dark dispersées. Aucun catalogue/contrat de composants versionné n’a été vérifié. **Action :** source token unique claire/sombre, documentation états, lint contre couleurs interdites, revue d’adoption.
- **DS-02 — Mineur / Certain.** La présence de variables sémantiques n’équivaut pas à un système complet; cartographie des tokens transport, disabled, error, success, overlay et map style à produire.

## 3. Registres consolidés

### 3.1 Incohérences et défauts

| ID | Attendu vs constat | Reproduction / preuve | Sév. / statut | Correctif et clôture |
|---|---|---|---|---|
| D-01 | Au commit audité `0bc9633`, modes inconnus devenaient voiture; mapping strict et tests ajoutés dans `b247e2b` | Unit tests passent; CI push/PR SUCCESS; tests d’intégration réseau non réalisés | Corrigé dans la fonction / couverture provider restante | Vérifier providers runtime avant d’activer tout mode; aucun mode non configuré ne doit apparaître actif |
| D-02 | Layout sans overflow | CI run `47936269047` a trouvé #search overflow à 1024 px; `0bc9633` corrige topbar; run `47936546415` SUCCESS | Corrigé pour scénario / retest vert | Garder test; étendre orientation et navigateurs |
| D-03 | Contraste clair/sombre sur l’app entière | axe CI ciblé home, `e2e/interaction.spec.ts` | Critique / Ouvert hors périmètre testé | axe sur vues/états et audit manuel; 0 serious/critical sur matrice définie |
| D-04 | Source de vérité transversale | States dans App et composants enfants | Majeur / Ouvert | Persistance/back tests par état partagé |
| D-05 | Recherche cartographique résiliente | Overpass externe, timeout 25 s et erreur 429 gérée; pas de SLO/fallback prouvé | Majeur / Ouvert | test réseau lent/429/offline, message et absence de données inventées |
| D-06 | Unité disponible partout | sélecteur global masqué ≤380 px (`styles.css`); état unité reste persisté | Mineur / Ouvert | déplacer le réglage dans menu mobile; clavier/screen-reader test |
| D-07 | Navigation langue multi-locale | bouton FR affiche un message, interface uniquement française | Mineur / Ouvert | supprimer CTA ou implémenter traductions réellement complètes |
| D-08 | Contrôles compte fonctionnels | `App.tsx` affiche notification « prochain lot »/absence backend | Majeur / Ouvert | masquer/renommer en fonction non disponible; aucun faux parcours compte |

### 3.2 Registre de sécurité / confidentialité

| ID | Domaine | Constat et preuve | Criticité / confiance | Action |
|---|---|---|---|---|
| S-01 | Secret/config | `VITE_*` provider endpoints sont bundle client | Majeur / Certain | aucun secret dans VITE; proxy serveur si credentials requis |
| S-02 | Auth/access control | aucun backend/auth observé; parcours compte notification | À vérifier / Certain sur dépôt | ne pas prétendre à comptes; threat model si introduit |
| S-03 | Injection/XSS | React échappe le texte usuel; aucun exploit prouvé par cette revue | À vérifier | SAST, tests de contenu hostile, CSP/header check |
| S-04 | API/rate limiting | appels directs vers services carto, aucune limite côté app prouvée | Majeur / Certain | quotas/proxy contrôlé ou termes fournisseurs; limiter requêtes client |
| S-05 | Dépendances | production `npm audit --omit=dev`: 0 vulnérabilité au 07/12/2026; dev deps non couvertes par cette commande | Mineur / Certain | audit complet + SBOM/licences |
| S-06 | RGPD | géolocalisation, adresses, requêtes externes et localStorage | Critique / certain sur flux, statut juridique à vérifier | registre, notice, base légale, durées, contrats/transferts, effacement |
| S-07 | CSRF/IDOR/SSRF | pas d’API métier/backend démontré; surface non applicable au code observé, architecture Vercel externe à examiner | À vérifier | scan endpoints/déploiement avant service serveur |

Aucun score CVSS n’est attribué : aucun exploit vérifié n’est établi dans cette revue et une note chiffrée serait spéculative.

### 3.3 Registre de risques

| ID | Risque | Niveau | Réduction attendue |
|---|---|---|---|
| RK-01 | Présenter transport non calculé ou calculé voiture comme transport réel | Bloquant | feature gating + vérification provider avant affichage |
| RK-02 | Lancer sans accessibilité multi-page/mobile vérifiée | Critique | audit WCAG indépendant, corrections et preuve versionnée |
| RK-03 | Données d’adresse/localisation envoyées sans documentation de traitement adéquate | Critique | cartographie données, notices/contrats et revue DPO |
| RK-04 | Dépendance aux providers publics sans capacité/SLO | Majeur | quotas, statut service, dégradation gracieuse, tests de charge prudents |
| RK-05 | Absence de preuve prod, observabilité et rollback | Critique | procédure release, smoke tests et rollback en staging |
| RK-06 | Sélecteur langue/compte donnent impression de capacités absentes | Majeur | clarifier/masquer CTA et tester compréhension |

## 4. Matrice adversariale minimale

| Test / surface | Reproduction concrète | Preuve actuelle | Manque / retest requis |
|---|---|---|---|
| Responsive home | Chromium, largeurs 320–1920 selon test dédié | CI `47936546415` SUCCESS | Safari/Firefox/WebKit, orientation, zoom, clavier virtuel |
| Responsive 4 pages | Chromium 320, 390, 768, 1024, 1920 | CI vert au commit | autres largeurs pour chaque page; devices physiques |
| Clair/sombre | axe home light + dark; drawer theme interaction | CI vert | axe complet 4 pages et états erreur/disabled, carte réelle |
| Modes | vérifier provider config, `profileForMode` pour catalogue | code montre repli voiture | chaque mode déclaré × provider réellement configuré × zone; multimodal indisponible tant qu’absent |
| Recherche réseau | provoquer timeout, abort, HTTP 429 et offline | fonctions provider ont timeouts/erreurs | tests E2E deterministes et récupération après retry |
| Persistance/navigation | refresh/back sur états App | localStorage + popstate partiels | tester état quotidien/livraison/selection/URL/scroll |
| Sécurité | npm audit prod | 0 vulnérabilité signalée | audit full, SAST, headers, configuration Vercel et pentest |
| Performance | budgets locaux | aucune mesure prouvée | Lighthouse mobile/desktop, throttling, Web Vitals terrain |

## 5. Journal des contradictions (revue documentaire, non réunion humaine)

| Débat | Position A | Position B | Arbitrage factuel | Désaccord restant |
|---|---|---|---|---|
| « CI verte = prête production » | QA/DevOps : les scénarios CI passent | PM/SRE : la définition production inclut disponibilité, observabilité, prod et rollback | CI verte valide uniquement scripts présents; NO GO production | Aucun désaccord sur les preuves; statut Vercel externe à auditer |
| « Tous les modes affichés sont intégrés » | UX peut considérer un sélecteur comme découvrabilité | GIS/Frontend contestent la correspondance provider | `profileForMode` force les inconnus sur voiture; ne pas appeler cela un mode opérationnel | Couverture territoriale et providers commerciaux restent à établir |
| « Axe passe donc AA » | automatisation détecte une partie des violations | Accessibilité exige audit manuel et pages/états complets | test axe home seul insuffisant pour déclaration AA | Nécessite audit indépendant |
| « localStorage est persistance sûre » | UX apprécie reprise rapide | AppSec/DPO contestent sécurité, confidentialité, effacement | stockage local JS non sécurisé; usage présent doit être documenté | qualification juridique et risques XSS à vérifier |

Aucune session interpersonnelle n’a été tenue ni aucune signature de rôle réel obtenue. Le tableau consigne des contradictions analytiques afin de ne pas fabriquer un consensus.

## 6. Plan de remédiation priorisé

| Priorité | Travail / propriétaire | Échéance proposée | Critère de sortie binaire |
|---|---|---|---|
| P0 | Frontend + GIS : registre modes strict, retirer modes sans provider | 2026-12-10 | test exhaustif: modes non configurés marqués indisponibles; aucun profil par défaut voiture |
| P0 | DPO + PM : inventaire données/adresses/geoloc/providers, notice et rétention | 2026-12-14 | flux, finalité, destinataire, durée, base légale et droits documentés/revus |
| P0 | QA + Accessibilité : audit complet clair/sombre 4 pages, clavier/lecteur d’écran | 2026-12-18 | rapport reproduisible, aucun blocant/critique ouvert, retests attachés |
| P1 | DevOps/SRE : Lighthouse budgets, smoke preview, staging, rollback | 2026-12-18 | pipeline bloque sur seuils; rollback exercice consigné; prod smoke séparé |
| P1 | Frontend : store partagé minimal / persistance & navigation | 2026-12-21 | tests refresh/back confirment états partagés sans divergence |
| P1 | Performance : RUM et réseau ralenti, appareil milieu de gamme | 2026-12-21 | mesures publiées; LCP/INP/CLS observés avec méthode et échantillon |
| P2 | Design System : tokens centralisés, gouvernance CSS et audit états | 2027-01-08 | audit couleurs/tokens complet + lint ou vérification CI |
| P2 | Research/Content : tests utilisateurs et stratégie locale | 2027-01-08 | protocole, échantillon, résultats et décisions consignés |

Délais proposés pour planification, non engagements de capacité ou de mise en production.

## 7. Checklist de retest et critères de sortie

- [ ] Modes du catalogue comparés à un registre provider/configuration; chaque mode absent est explicitement indisponible.
- [ ] Aucun fallback implicite vers voiture; erreurs provider visibles, sans itinéraire factice.
- [ ] Home, recherche, livraison et quotidien validés à 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920 px; portrait/paysage; iOS Safari, Android Chrome, desktop Chrome/Firefox/Safari/Edge selon disponibilité.
- [ ] Thème auto/light/dark persiste sans flash; tests axe + clavier + VoiceOver/TalkBack; contraste vérifié par paire de tokens.
- [ ] État partagé restauré après navigation/back/refresh et URL; tests de concurrence/annulation providers.
- [ ] Audit dépendances complet, secrets non publiés, en-têtes, endpoints et permissions Vercel vérifiés.
- [ ] Registre traitements RGPD, contrats providers, transferts et durée de conservation revus par référent compétent.
- [ ] CI bloquante inclut lint, types, unit, interaction, accessibilité, visuels, Lighthouse; PR preview smoke test.
- [ ] Déploiement staging puis production avec smoke test clair/sombre; rollback réellement exécuté; Web Vitals observés.
- [ ] Aucun GO avant fermeture Bloquant/Critique avec preuve liée au commit et URL de déploiement.

## 8. Preuves et limites de l’audit

- Code examiné au commit `0bc9633`, notamment `src/App.tsx`, `src/services/providers.ts`, `src/services/poiProvider.ts`, `src/features/{home,delivery,lifestyle,map,discovery}`, `src/styles.css`, `e2e/interaction.spec.ts`, `.github/workflows/ci.yml`, `package.json`.
- GitHub PR #1 : https://github.com/pivori-app/apps-locasimple/pull/1 — pour le correctif d’accessibilité au commit `5a6071f`, `verify`, `Vercel` et `Vercel Preview Comments` sont SUCCESS.
- Run push CI : https://github.com/pivori-app/apps-locasimple/actions/runs/47942732494 — 6 E2E passés (inclut axe clair/sombre pour les 4 pages à 390 px).
- Run PR CI : https://github.com/pivori-app/apps-locasimple/actions/runs/47942743658 — SUCCESS.
- Preview Vercel associée : https://vercel.com/pivoris-projects-c21681dc/locasimple/9QciSpJAwTEHMYSyWUiXQFq77o7q (PASS).
- `npm audit --omit=dev --audit-level=high`: 0 production vulnerabilities signalées au 2026-12-07; audit complet non établi.
- Pas de mesures Lighthouse/Web Vitals, captures multiplateformes, test utilisateur, scan externe, pentest ni accès à la configuration privée GitHub/Vercel dans les preuves disponibles.

**Verdict final : NO GO production.** Preview et CI démontrent une révision web testée, pas la satisfaction du périmètre total, la conformité légale, la validation multi-appareils, ni la robustesse opérationnelle.
