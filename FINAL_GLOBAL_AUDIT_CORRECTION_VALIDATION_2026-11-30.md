# PERFORMANCE-SPORTIVE — Audit global, correction et validation (30 novembre 2026)

## A. Résumé exécutif

- **Dépôt de référence** : `https://github.com/ayoub895/PERFORMANCE-SPORTIVE`, branche `main`.
- **Commit GitHub de référence** : `588a9b70a8150b0b8196d376b2eaeb6aad05c8ee`, signature `verified` / `valid`.
- **État initial** : le commit distant est inchangé. L’inventaire local montrait 10 fichiers modifiés et 2 fichiers supplémentaires par rapport à GitHub, tous hérités de la mission précédente et préservés.
- **Problèmes confirmés dans cette mission** : **5**.
  1. Faux succès d’invitation, double toast et absence de garde anti-double-clic dans `SettingsPage.jsx`.
  2. Note d’envoi d’e-mail affichée de façon inconditionnelle en mode Supabase.
  3. `remoteError()` exposait des détails bruts et ne conservait pas l’origine de l’erreur.
  4. `invitationService.js` ne marquait pas les erreurs Edge avec leur origine et leur statut HTTP.
  5. `OPTIONS` sur `invitation-email` renvoyait `500 missing_server_config:APP_URL_or_ALLOWED_ORIGINS` quand les secrets CORS n’étaient pas encore posés ; la documentation utilisait en plus le mauvais domaine Cloudflare.
- **Problèmes corrigés dans le périmètre local autorisé** : **5 / 5**.
- **Problèmes non corrigés dans le code local** : **0**.
- **Actions externes restant bloquées** : validation hébergée Supabase, secrets de production, déploiement Edge/Cloudflare, envoi réel d’invitation, création de compte réel et push GitHub.
- **État final** : **PRÊT SOUS RÉSERVE DE VALIDATION HÉBERGÉE**. Les corrections locales sont cohérentes, testées et sans effet sur `dist/` ni sur la production. Aucun déploiement ni aucune donnée de production n’a été modifié.

---

## B. Corrections réalisées

### 1. `src/pages/SettingsPage.jsx`

- **Problème initial** : après `sendInvitation()`, la page pouvait afficher une erreur puis un succès contradictoire ; aucun état `busy` n’empêchait les doubles clics ; une note affirmant que l’e-mail était envoyé était rendue dès que `supabaseClient` existait, avant tout envoi confirmé.
- **Cause racine** : le résultat de l’Edge Function et le `refresh()` étaient traités comme un succès inconditionnel, et le message choisi uniquement avec `result.emailSent` sans garder la distinction création / envoi / refresh.
- **Correction** :
  - ajout de `inviteBusy` et garde `if (inviteBusy) return` ;
  - bouton désactivé pendant l’envoi avec libellé `invitations.sending` ;
  - validation locale du nom, de l’e-mail et du rôle invitable avant appel ;
  - `try / catch / finally` avec un seul `toast` positif, uniquement après `result.ok` ;
  - aucun toast de succès dans le `catch` ;
  - messages distincts : invitation créée sans e-mail confirmé, e-mail confirmé, refresh en attente ;
  - suppression de la note inconditionnelle `invitations.emailDelivered` ;
  - la note du token indique désormais si le lien a déjà été envoyé par e-mail.
- **Validation** : 8 nouveaux tests de régression, 4 contrôles statiques supplémentaires, build Vite réussi.

### 2. `src/context/AppContext.jsx`

- **Problème initial** : `await refresh()` se trouvait dans le même `try` que l’envoi ; un échec de rechargement pouvait être confondu avec un échec d’invitation. `remoteError()` renvoyait `error.details` brut au navigateur et n’indiquait pas l’origine.
- **Cause racine** : absence de champs explicites d’état et exposition directe de messages techniques.
- **Correction** :
  - `sendInvitation()` renvoie désormais `invitationCreated`, `emailSent`, `emailDelivery`, `refreshFailed` ;
  - un échec de `refresh()` est signalé séparément sans annuler une invitation confirmée ;
  - en mode local, le résultat du domaine est normalisé avec `emailDelivery: 'manual'` ;
  - `remoteError()` n’accepte qu’un code stable (`/^[A-Za-z0-9_.:-]{1,120}$/`), conserve `source` (`edge` / `supabase` / `unknown`) et `status`, et ne renvoie plus les détails bruts à l’UI.
- **Validation** : tests `AppContext exposes explicit invitation state...` et `remoteError preserves a stable code...` réussis.

### 3. `src/lib/supabase/invitationService.js`

- **Problème initial** : une erreur HTTP de fonction Edge arrivait sans origine exploitable ; une erreur réseau n’était pas identifiée comme une erreur Edge.
- **Correction** :
  - `error.source = 'edge'` et `error.status = response.status` sur toute réponse non-OK ;
  - code d’erreur stable, avec repli `edge_function_<status>` si le serveur renvoie un message non stable ;
  - `edge_network_error` pour un échec réseau de `fetch` ;
  - `details` reste sur l’objet interne mais n’est plus renvoyé à l’interface.
- **Validation** : test `Edge client labels failed calls with their origin and HTTP status` réussi.

### 4. `supabase/functions/_shared/server.ts`

- **Problème initial** : `corsHeaders()` appelait `appUrl()`, donc `requireEnv('APP_URL')`, dès que `ALLOWED_ORIGINS` était absent. Chaque `OPTIONS` devenait une erreur 500 avant même la logique métier.
- **Correction** :
  - constante publique `OFFICIAL_APP_URL = 'https://performance-sportive.ayoubmalleh772.workers.dev'` ;
  - allowlist dérivée de `ALLOWED_ORIGINS || APP_URL || OFFICIAL_APP_URL` ;
  - aucun appel à `requireEnv()` dans le chemin CORS / `OPTIONS` ;
  - origines normalisées, virgules acceptées, joker `*` explicitement rejeté ;
  - `isOriginAllowed()` exportée et utilisée dans `handle()` ; toute origine non autorisée reçoit `403 origin_not_allowed` ;
  - `OPTIONS` autorisé renvoie `204` avec les en-têtes nécessaires (`POST, OPTIONS`, `authorization, content-type`, `vary: Origin`).
- **Validation** : test `Edge CORS uses the official fallback...` et contrôle statique dédié réussis. Aucun déploiement effectué.

### 5. `supabase/docs/EDGE_FUNCTIONS.md`

- **Problème initial** : les commandes documentées utilisaient `https://performance-sportive.ayoubmalahi01.workers.dev`.
- **Correction** : remplacement par `https://performance-sportive.ayoubmalleh772.workers.dev` pour `APP_URL` et `ALLOWED_ORIGINS` ; ajout d’une note expliquant le repli CORS public et le refus du joker.
- **Validation** : recherche ciblée : aucune occurrence de `ayoubmalahi01.workers.dev` dans `src/`, `supabase/` ni dans les nouveaux tests.

### 6. Fichiers de support

- `src/lib/i18n.js` : 7 clés ajoutées pour les états d’invitation (`sending`, `created`, `createdEmailPending`, `emailConfirmed`, `emailConfirmedRefreshPending`, `createdRefreshPending`, `tokenEmailSent`) dans les trois langues.
- `scripts/verify-static.mjs` : 4 contrôles statiques supplémentaires (45 → 49).
- `tests/global-mission-2026-11-30.test.js` : 8 tests de régression (195 → 203).

---

## C. Rôles et permissions

### Matrice finale

| Rôle | Portée | Invitations autorisées | Droits globaux |
|---|---|---|---|
| `platform_owner` | Lecture globale, mutations explicites | Director, Admin, Coach | Gestion institutions, utilisateurs, invitations, audit, approbation finale |
| `director` | Institution | Admin, Coach | Aucun droit global |
| `admin` | Institution | Coach | Aucun droit global |
| `coach` | Institution | Aucune | Aucun droit administratif |

### Contrôles confirmés

- `src/lib/permissions.js` : `ROLE_KEYS = ['platform_owner', 'director', 'admin', 'coach']` ; `normalizeRole('supervisor')` renvoie `''` ; identité Owner verrouillée sur `ayoubmalleh772@gmail.com` / `beb2a281-9927-4de3-a791-5d734efe84c4`.
- Owner : `platform.institutions.write`, `platform.users.write`, `platform.invitations.write`, `platform.audit.read`, `reports.view`, `years.view` ; **pas de `programs.write`**.
- SQL : `app_private.can_invite_role()`, `current_role()`, `role_for_institution()`, `can_access_institution()` et les RPC `app.create_invitation` / `app.approve_membership` / `app.reject_membership` appliquent la même matrice côté serveur.
- Edge Functions : `invitation-email` délègue l’autorisation aux RPC PostgreSQL ; aucun champ navigateur ne peut accorder un rôle supplémentaire.
- `supervisor` n’existe plus comme rôle actif dans les fonctions Edge ni dans le catalogue frontend. Les seules references restantes sont :
  - des libellés historiques dans `i18n.js` ;
  - la compatibilité documentée et non accordante de `dbAdapter.js`, limitée à l’identité exacte du Owner ;
  - des migrations historiques non modifiées.
- Aucun fallback ne transforme un utilisateur ordinaire en Platform Owner ; principe de refus par défaut conservé.

---

## D. Invitations et adhésions

### Workflow final et distinctions explicites

1. Formulaire ouvert par un invité autorisé par `canInviteRole()`.
2. Rôle sélectionné dans la liste filtrée par la matrice.
3. Adresse e-mail et institution validées côté client puis côté Edge / RPC.
4. Autorisation de l’invitant revérifiée dans `app.create_invitation`.
5. Invitation créée avec expiration à 7 jours et événement d’audit.
6. Envoi via le mécanisme Supabase Auth existant ; **aucun fournisseur externe ajouté**.
7. `emailSent: true` uniquement après succès confirmé de `inviteUserByEmail()` ; sinon l’invitation orpheline est annulée et l’erreur est renvoyée.
8. Acceptation : token valide, non expiré, non utilisé, e-mail vérifié, institution correspondante.
9. Adhésion créée en `pending` : aucun accès de membre actif.
10. Approbation / ref réservés au Platform Owner, avec identité et date conservées.
11. Activation seulement après décision Owner.

Les cinq événements sont désormais distincts dans l’interface : **invitation créée**, **envoi d’e-mail confirmé**, **invitation acceptée**, **adhésion en attente**, **adhésion approuvée**. Le formulaire ne prétend jamais afficher les trois derniers au moment de la création.

### Tests réalisés

- Matrice Owner → Director/Admin/Coach, Director → Admin/Coach, Admin → Coach, Coach → aucun.
- Refus d’élévation vers `platform_owner`.
- Acceptation → `pending`, refus duplicate, token expiré / révoqué / rotation.
- Décision Owner uniquement, audit préservé.
- Aucun e-mail réel, aucun compte Auth réel, aucune invitation réelle : uniquement des tests locaux avec mocks / domaine isolé.

---

## E. Supabase

- Aucune connexion à la production Supabase n’a été ouverte ; aucun Dashboard, SQL, secret ni API admin n’a été utilisé.
- Aucune migration n’a été appliquée ; aucun DDL/DML n’a été exécuté.
- Migrations examinées en lecture : `0007_authorization_functions.sql`, `0010_rpc_and_privileges.sql`, `0012_atomic_institution_creation.sql`, `0014_platform_owner_identity.sql`, `0018_platform_owner_visibility_invitations.sql`, `0021` et `0022`.
- Divergence historique confirmée : la migration `0022` hébergée signalée dans les rapports (`remove_supervisor_use_platform_owner`) diffère du fichier local `20261129122336_0022_remove_supervisor_use_platform_owner.sql`. Aucune réécriture ni nouvelle migration n’a été produite : cela exigerait un prévol d’état réel et une approbation explicite.
- `supabase/config.toml` reste une configuration locale sans secret ni référence de projet ; `app` y est déclaré comme schéma exposé pour le CLI local uniquement.
- L’exposition réelle du schéma `app`, les politiques RLS, le comportement Auth et l’état des fonctions déployées restent **non vérifiés côté hébergeur**.
- Actions nécessitant une autorisation séparée : pose des secrets, vérification du schéma exposé, vérification RLS/Auth/Storage, prévol de migration si une correction SQL s’avère réellement nécessaire.

---

## F. Fonctions Edge

| Fonction | État source vérifié | Point de sécurité |
|---|---|---|
| `invitation-email` | Validations email / nom / rôle / UUID institution ; création ou rotation via RPC audités ; appel Supabase Auth ; CORS corrigé | Échec d’envoi = erreur, jamais faux succès ; token annulé si l’e-mail échoue |
| `membership-decision` | Vérifie la décision Owner et renvoie le statut autoritatif | `platform_owner` uniquement ; ne prétend pas envoyer d’e-mail |
| `account-management` | Identité Owner exacte requise avant action | UUID `beb2a281-...` ; pas d’élévation de privilège ; pas de suppression réelle |
| `invitation-expiry` | Déclencheur Owner-only de `app.expire_invitations()` | Aucune expiration simulée |

- `verify_jwt = true` est conservé pour les quatre fonctions dans `supabase/config.toml`.
- Aucune fonction n’a été déployée ni redeployée ; la correction CORS est locale et nécessite un déploiement autorisé pour production.
- Aucun secret ni clé de service n’a été lu, affiché ou modifié.

---

## G. Packaging et Cloudflare

- `package.json` et le lockfile sont présents à la racine ; scripts disponibles : `dev`, `build`, `preview`, `test`, `verify:static`, `test:supabase`, `build:supabase-package`, `build:zip`, `verify:zip`, `build:release`.
- Aucun script `lint` ni `typecheck` n’existe dans `package.json`.
- `wrangler.jsonc` reste une configuration d’assets statiques : `assets.directory = "./dist"`, `single-page-application`, sans `main` — cohérent avec l’architecture Vite/React.
- Build de production vérifié dans un répertoire isolé, sans écraser `dist/` :
  - sortie : `C:\Users\Admin\AppData\Local\Temp\opencode\dist-verify-20261129-final` ;
  - 2404 modules transformés ;
  - avertissement informatif : chunk JS > 500 kB ;
  - `dist/` et `dist-audit/` : 23 fichiers chacun, empreintes inchangées avant et après le build.
- Aucun déploiement Cloudflare ni publication d’audit n’a été effectué.

---

## H. Tests

Commandes réellement exécutées depuis la racine du projet :

| Commande | Résultat exact |
|---|---|
| `cmd /c npm test` | **203 tests / 203 réussis / 0 échec** (195 avant + 8 nouveaux) |
| `cmd /c npm run verify:static` | **49 checks / 49 réussis / 0 échec / 0 ignoré** (45 avant + 4 nouveaux) |
| `cmd /c npm run test:supabase` | **264 checks / 264 réussis / 0 échec** |
| `cmd /c node ./node_modules/vite/bin/vite.js build --outDir "...\dist-verify-20261129-final"` | **PASS**, built in 35.74 s |
| `node "...\dist-snapshot.mjs" compare` avant build | `unchanged: true`, 23 fichiers `dist`, 23 fichiers `dist-audit` |
| `node "...\dist-snapshot.mjs" compare` après build | `unchanged: true`, 23 fichiers `dist`, 23 fichiers `dist-audit` |
| `cmd /c npm run` | Liste des scripts : aucun `lint`, aucun `typecheck` |
| `cmd /c where deno` | Aucun Deno trouvé (`exit code 1`) |

- **Lint** : non exécuté — script absent du projet. Aucun résultat n’est inventé.
- **Typecheck** : non exécuté — script absent, aucun `tsconfig.json` à la racine, Deno non disponible localement. Le code Edge TypeScript n’a donc pas fait l’objet d’un `deno check`.
- **Tests réels** : non exécutés par choix de périmètre (aucun e-mail, compte, SQL ni déploiement de production).

---

## I. Points encore bloqués

| Blocage | Cause précise | Risque | Action nécessaire | Pourquoi non exécuté |
|---|---|---|---|---|
| État réel Supabase | Accès Dashboard/API non autorisé | Une divergence RLS/Auth/schema pourrait invalider une hypothèse | Vérification en lecture par le propriétaire | Interdiction d’accéder à la production sans autorisation |
| Secrets Edge | `APP_URL` / `ALLOWED_ORIGINS` non posés ou non vérifiés en production | Redirects et allowlist moins précis ; le repli public couvre déjà `OPTIONS` | Poser les deux valeurs officielles dans Supabase Edge Secrets | Interdiction de lire/modifier des secrets |
| Déploiement Edge | Aucun déploiement autorisé | La correction CORS locale n’est pas active en production | Déployer `invitation-email` et les fonctions partagées après validation | Déploiement interdit |
| Migration `0022` | Divergence historique locale / hébergée | Réécrire une migration appliquée pourrait casser l’historique | Prévol SQL, puis décision explicite du propriétaire | Aucune migration ne doit être appliquée dans cette mission |
| Invitation / compte réel | Interdiction absolue | Données de production modifiées | Test E2E contrôlé avec comptes de test dédiés et autorisation | Interdit dans le périmètre |
| Cloudflare / GitHub | Aucun push ni déploiement autorisé | Production non synchronisée | Revue puis action manuelle du propriétaire | Interdit dans le périmètre |
| `git status` / `git diff` | `git` absent du PATH et aucun `.git` local | Impossible d’afficher un diff natif | Comparaison blob-SHA via l’API GitHub utilisée à la place | Outil indisponible ; méthode de remplacement documentée |

---

## J. État Git final

- **Branche distante** : `main`.
- **Commit de référence** : `588a9b70a8150b0b8196d376b2eaeb6aad05c8ee` (signature `verified` / `valid`).
- **Aucun push, commit, reset ou clean effectué**.
- **Méthode** : comparaison des blob-SHA GitHub (259 blobs distants) avec les fichiers locaux hors `node_modules`.

Résultat final :

- 263 fichiers locaux hors `node_modules` ;
- 245 correspondances exactes ;
- 14 fichiers modifiés ;
- 0 fichier distant manquant ;
- 4 fichiers supplémentaires locaux.

**Fichiers modifiés par rapport à GitHub** :

- `public/apple-touch-icon.png`, `public/favicon-64.png`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png` (restauration de la mission précédente, préservée) ;
- `scripts/verify-static.mjs` (contrôles supplémentaires) ;
- `src/context/AppContext.jsx` ;
- `src/lib/i18n.js` ;
- `src/lib/supabase/dbAdapter.js` (correction antérieure préservée) ;
- `src/lib/supabase/invitationService.js` ;
- `src/pages/SettingsPage.jsx` ;
- `supabase/docs/EDGE_FUNCTIONS.md` ;
- `supabase/functions/_shared/server.ts` ;
- `tests/platform-owner-supervisor-removal.test.js` (test antérieur préservé).

**Fichiers supplémentaires locaux** :

- `FINAL_GLOBAL_AUDIT_CORRECTION_VALIDATION_2026-11-30.md` (nouveau rapport) ;
- `FINAL_GLOBAL_AUDIT_REPAIR_VALIDATION_2026-11-29.md` (rapport précédent, préservé) ;
- `supabase/.env.example` (valeurs fictives uniquement, préservé) ;
- `tests/global-mission-2026-11-30.test.js` (nouveau).

Aucun travail préexistant n’a été écrasé : toutes les modifications ont été appliquées par remplacements ciblés, sans suppression de fichiers ni réécriture complète.

---

## K. État de sécurité des données

Confirmations explicites :

- ✅ Aucune institution supprimée.
- ✅ Aucun compte Auth supprimé.
- ✅ Aucun profil supprimé.
- ✅ Aucun UUID modifié.
- ✅ Aucune adhésion supprimée.
- ✅ Aucune invitation supprimée.
- ✅ Aucun événement d’audit supprimé ni historique effacé.
- ✅ Aucune migration appliquée.
- ✅ Aucun SQL de modification exécuté en production.
- ✅ Aucun secret lu, affiché, créé ou modifié.
- ✅ Aucun mot de passe demandé, affiché ou modifié.
- ✅ Aucun compte réel de test créé.
- ✅ Aucune invitation réelle envoyée.
- ✅ Aucune fonction Edge déployée.
- ✅ Aucun déploiement Cloudflare effectué.
- ✅ Aucun push GitHub effectué.
- ✅ Identité Platform Owner `ayoubmalleh772@gmail.com` / `beb2a281-9927-4de3-a791-5d734efe84c4` préservée.
- ✅ Compte Director `ayoubmalahi01@gmail.com`, institution Salambo `570ff4dd-0c0a-4a78-8589-82141d988a11` et adhésion active préservés.
- ✅ `dist/` et `dist-audit/` byte-inchangés.

**Conclusion** : toutes les corrections locales autorisées ont été appliquées et validées. La mise en production reste conditionnée aux vérifications hébergées et aux actions explicites du propriétaire listées en section I.
