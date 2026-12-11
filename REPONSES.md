# TP final « Médiathèque » : réponses

> Les expérimentations (E…) qui demandent le navigateur (onglet Réseau, DevTools, Lighthouse) n'ont pas été
> rejouées à la main : les résultats ci-dessous sont ceux que le comportement des outils produit et que le code
> permet de prédire. Ceux marqués ✅ ont été vérifiés en terminal (tests, curl, tsc). À confirmer au navigateur avant le rendu.

Dépôt git : https://github.com/ninon2/mediatheque

---

## Étape 0 : projet

**Expérimentations**
- E0.1 La page s'affiche quand même (Vite ne fait que retirer les types, il ne les vérifie pas). `npm run typecheck` et `npm run build` échouent (TS2322 : `string` non assignable à `number`).
- E0.2 Sans relancer Vite, `import.meta.env.API_URL` vaut `undefined` : `.env` n'est lu qu'au démarrage. Après relance il vaut toujours `undefined` : seules les variables préfixées `VITE_` sont exposées au navigateur. `VITE_API_URL` redevient `undefined` tant que le nom n'est pas remis.
- E0.3 Avec `strictPort: true`, le second `npm run dev` échoue : « Port 5173 is already in use ». Sans `strictPort`, Vite prend 5174 en silence, et le proxy / les liens vers 5173 pointent alors vers l'ancien serveur.
- E0.4 `localhost:3001/users` → 403 `{"error":"forbidden"}` ✅ ; `5173/api/users` → idem, via le proxy. Le POST `/login` renvoie 200 et l'utilisateur sans mot de passe ✅ (onglet Réseau : Response). Le `Content-Type` n'a pas besoin d'être JSON : `readBody` parse le texte.
- E0.5 La durée se lit dans l'onglet Réseau, colonne « Time » (et le détail « Timing / Waiting for server response »), ≈ 2 s.

**Questions**
- Q0.1 Le proxy rend l'API *same-origin* : pas de CORS, pas d'URL d'API codée en dur côté client. En production, il faut un équivalent : un reverse proxy (nginx, Caddy…) ou la plateforme d'hébergement qui route `/api` vers le backend, ou bien une `VITE_API_URL` absolue + CORS configuré côté serveur.
- Q0.2 Vite (Rolldown) résout les imports à l'exécution/au build ; `tsc` résout les imports pour le typage. Ce sont deux outils indépendants. Sans l'alias Vite : le build/dev plante (« failed to resolve import »). Sans `paths` TS : l'app tourne, mais `tsc` et l'éditeur signalent « Cannot find module '@/…' ».
- Q0.3 Critère : le code est-il livré dans le bundle navigateur / nécessaire à l'exécution ? Avec Vite tout est de toute façon *bundlé* : `react` et `zod` (utilisés à l'exécution) → `dependencies` ; `json-server` (outil de dev), `tailwindcss` (compilé au build, rien d'embarqué) → `devDependencies`. (Pour une app Vite, la distinction est surtout sémantique ; elle compte pour une librairie ou un serveur Node.)
- Q0.4 `tsc -b` vérifie les types (E0.1 : l'erreur n'est vue que par lui) ; `vite build` seul transpile sans rien vérifier. Le `&&` empêche de publier un build qui contient des erreurs de types.
- Q0.5 Non : toute variable `VITE_*` est incluse en clair dans le JavaScript envoyé au navigateur. N'importe qui peut lire la clé et utiliser le service payant à nos frais. Il faut appeler le service depuis un backend (qui garde la clé) et exposer au front un endpoint à nous.

## Étape 1 : domaine

**Expérimentations**
- E1.1 `GENRE_LABELS … satisfies Record<Genre, string>` signale l'oubli de `poesie` (propriété manquante) ; idem `GENRE_COLORS` dans GenreBadge.
- E1.2 `export enum` → TS1294 « This syntax is not allowed when 'erasableSyntaxOnly' is enabled » (option du tsconfig). Les enums génèrent du code runtime, que Node/les outils qui « effacent » simplement les types ne savent pas produire.
- E1.3 Sans `as const`, `GENRES` est un `string[]` : `Genre` devient `string`, `z.enum(GENRES)` n'accepte plus le tableau (il faut un tuple non vide), `GENRE_LABELS` n'est plus vérifié en exhaustivité.
- E1.4 Dans `db-corrompu.json` l'année du livre 2 est une chaîne (ex. `"1857"`) : c'est une erreur de **type** → le message personnalisé de `z.number("Année obligatoire")` s'applique à tout type invalide ✅ (sortie de `check-db.ts`). Même message pour un champ absent.
- E1.5 `new Date(2026,0,1,0,30).toISOString().slice(0,10)` → `"2025-12-31"` à Paris : `toISOString` convertit en UTC (UTC+1 en hiver, donc 23 h 30 la veille). D'où `toIsoDate` basé sur les composantes locales (testé à 0 h 30 ✅).
- E1.6 `parse` lève une `ZodError` ; `safeParse` renvoie `{ success, data | error }`. `parse` quand une donnée invalide est un bug/impossible (config, valeur déjà vérifiée, `.catch` qui ne peut pas échouer) ; `safeParse` pour des données externes (API, formulaire, localStorage) où on veut gérer l'échec.

**Questions**
- Q1.1 `Book` est inféré du schéma Zod (`z.infer`). Une seule déclaration donne le type **et** le validateur à l'exécution, alors qu'au module 2 il fallait écrire le type `Card` *et* le prédicat `isCard`, qui pouvaient se désynchroniser.
- Q1.2 `BookInputSchema` = ce que l'utilisateur saisit ; `BookSchema` = ce que le serveur renvoie. Le formulaire ne doit jamais envoyer `id`, `borrowedBy`, `dueDate` : le serveur les génère (`randomId()`, `null`).
- Q1.3 JSON n'a pas de type date : une `Date` est sérialisée en chaîne. Les chaînes ISO sont lisibles, triables lexicographiquement, sans fuseau ambigu ; l'objet Date est reconstruit seulement au besoin.
- Q1.4 Construire un `Intl.DateTimeFormat` est coûteux : on le fait une fois et on le réutilise. `timeZone: "UTC"` car `"2026-12-09"` est interprétée comme minuit UTC : en fuseau local négatif (Amérique) on afficherait le 8.
- Q1.5 Avec `Record<string, string>` l'oubli n'est plus détecté (toute clé est permise) et on perd aussi les clés précises : `GENRE_LABELS.sf` n'est plus garanti, `GENRE_LABELS.nimportequoi` compile. `satisfies` vérifie sans élargir le type.

## Étape 2 : composants et listes

**Expérimentations**
- E2.1 Sans `key` : avertissement console « Each child in a list should have a unique key prop » ; le linter (`react/jsx-key`) peut aussi le signaler selon les règles actives.
- E2.2 `[].length && <Grid/>` affiche un `0` à l'écran (le piège du zéro : `0` est rendu, contrairement à `false`). Avec `SAMPLE_BOOKS.length > 0 &&` ou un ternaire, rien.
- E2.3 Deux astérisques en développement : `StrictMode` rend deux fois pour détecter les impuretés. En prod, un seul (la mutation de la prop est un bug : un rendu doit être pur).
- E2.4 En JSX un nom en minuscule désigne une balise HTML : TypeScript signale `Property 'bookCard' does not exist on type 'JSX.IntrinsicElements'`. Au module 1 (JS), le navigateur créait simplement un élément `<bookcard>` inconnu, vide, sans aucune erreur.
- E2.5 Erreur TS : la prop `children` est requise. C'est voulu : un `Panel` vide n'a pas de sens.

**Questions**
- Q2.1 Composants : Panel, BookGrid, BookCard, GenreBadge, Availability (+ App) ; éléments `<BookCard />` : 1 seul écrit dans le code (dans le `.map`) ; instances : 6 à l'écran.
- Q2.2 `Pick<Book, "borrowedBy" | "dueDate">` : le composant déclare uniquement ce dont il a besoin → on peut l'appeler avec un objet partiel (ex. `{ borrowedBy: null, dueDate: null }` dans un test) et il est moins couplé.
- Q2.3 L'index identifie une *position*, pas un livre : si la liste est triée/filtrée, l'état d'une carte (ex. « Plus d'infos ouvert ») resterait attaché à la position (cf. E3.3).
- Q2.4 Préfixes responsive (mobile-first) : 1 colonne par défaut, 2 colonnes dès `sm` (640 px), 4 dès `lg` (1024 px).

## Étape 3 : state

**Expérimentations**
- E3.1 Rien ne se passe à l'écran : (1) une variable locale est recréée à chaque rendu et (2) la modifier ne déclenche pas de re-rendu. Il faut un state.
- E3.2 L'**ancienne** valeur : le state n'est mis à jour qu'au prochain rendu ; `filters` reste la valeur capturée par ce rendu.
- E3.3 La carte ouverte est la nouvelle première carte (un autre livre) : avec `key=index`, l'instance (et son state) est associée à la position ; React réutilise l'instance 0 pour un autre livre.
- E3.4 Doubler les rendus (un rendu avec l'ancienne liste, puis le state, puis un rendu avec la nouvelle), états intermédiaires incohérents. Le linter signale `set-state-in-effect`. Raisons : la valeur est **dérivable** pendant le rendu ; l'effet ajoute un rendu inutile et une désynchronisation temporaire.
- E3.5 Au début identique. Dès qu'on tape « du », la liste change de taille et les hooks de `BookCard` ne sont plus appelés dans le même ordre : erreur « Rendered fewer hooks than expected ». Un composant doit être rendu par React (`<BookCard/>`), pas appelé comme une fonction.
- E3.6 Avec le Compiler le badge « Memo ✨ » est affiché ; sans, il disparaît : c'est le compilateur qui ajoute la mémoïsation automatique.

**Questions**
- Q3.1 Il est partagé par le filtre et la liste (frères) : on le remonte au parent commun. Dans `CatalogFilters`, la liste ne pourrait pas le lire.
- Q3.2 Il n'intéresse que sa carte : state local, au plus près de l'usage. Dans `App`, ouvrir une carte les ouvrirait toutes (ou imposerait un state par id).
- Q3.3 La forme fonctionnelle part du dernier state à jour. `{...filters, ...changes}` utilise la valeur capturée au rendu : fausse quand plusieurs mises à jour s'enchaînent dans le même événement (la 2ᵉ écrase la 1ʳᵉ).
- Q3.4 `as Genre` fait confiance sans vérifier : une valeur inconnue passerait en tant que `Genre` et produirait un bug silencieux plus loin. `parseGenre` retombe sur `"tous"`.

## Étape 4 : charger à la main

**Expérimentations**
- E4.1 Deux requêtes en développement : l'effet est monté, démonté, remonté par `StrictMode`. Ce n'est pas un bug : cela révèle un effet sans nettoyage correct. Le drapeau `ignore` ignore la réponse de la 1ʳᵉ, mais ne l'annule pas.
- E4.2 TS : un effet doit renvoyer `void` ou une fonction de nettoyage, pas une `Promise`. Un effet async renverrait une promesse que React ne peut pas utiliser comme nettoyage.
- E4.3 Sans `ignore` avec le jitter : non, le `<select>` et la liste peuvent diverger (la réponse de « sf » arrive après celle de « essai »). `ignore` règle le problème.
- E4.4 `/bookz` → 404 : « HTTP 404 » ; sans test `!response.ok`, on validerait le corps `{}` avec le schéma → « Réponse inattendue du serveur », moins clair.
- E4.5 Écran : « Réponse inattendue du serveur » ; console : la liste des champs invalides via `z.prettifyError`, comme `check-db.ts` — c'est le même schéma.
- E4.6 Le linter signale `react/exhaustive-deps` ; en changeant de genre, l'application ne recharge plus (effet figé sur le genre initial).

**Questions**
- Q4.1 Avec trois states, on peut avoir `isLoading && books` ou `error && books` (état absurde). L'union discriminée rend ces combinaisons impossibles.
- Q4.2 Appeler un setter synchrone dans un effet provoque un rendu supplémentaire immédiat (cascade). Il suggère de dériver l'état ou de le mettre dans un handler.
- Q4.3 Oui la requête repart, « Chargement… » réapparaît : pas de cache. Manquent : cache, dédoublonnage, retry, revalidation au focus, invalidation, annulation, gestion du stale…
- Q4.4 Pour décider du comportement : 404 → « Ce livre n'existe pas » (fiche) ; 409 `isbn_taken` (formulaire) ; 409 `already_borrowed`/`loan_limit` (emprunt) ; 401 (connexion).

## Étape 5 : TanStack Query

**Expérimentations**
- E5.1 Toutes les listes partagent la même entrée : on voit la même donnée pour tous les genres (cache incorrect), 1 seule entrée dans les devtools.
- E5.2 Par défaut : 1 essai + 3 retries (délais 1 s, 2 s, 4 s) → 4 requêtes, ≈ 7 s avant l'erreur. Option : `retry`.
- E5.3 Non, pas de « Chargement… » : les données en cache s'affichent instantanément, et une requête repart en arrière-plan (stale par défaut, `staleTime: 0`). Devtools : fetching puis fresh/stale.
- E5.4 Au retour sur l'onglet, refetch (`refetchOnWindowFocus`) de ce qui est stale. Avec `staleTime: 10_000` : pas de refetch tant que les données ont < 10 s.
- E5.5 Une seule requête `books` au chargement : même clé → déduplication. 
- E5.6 Non : la clé de requête distingue les genres et le résultat affiché correspond à la clé courante.

**Questions**
- Q5.1 Gérés par la librairie : `ignore` (clé de requête), union loading/error/success (`status`), `attempt` (`refetch`/retry).
- Q5.2 `isPending` : pas encore de données ; `isFetching` : une requête est en cours. Au retour sur « sf » : `isFetching` vrai, `isPending` faux.
- Q5.3 `staleTime` : durée pendant laquelle une donnée est « fraîche » (pas de refetch) ; `gcTime` : durée de conservation en cache d'une requête sans observateur. Un long `staleTime` est dangereux pour des données qui changent vite (stock, solde, disponibilité d'un livre).
- Q5.4 Une seule source de vérité pour la clé et la fonction : pas de typo, réutilisable (prefetch, loader, invalidation), typé.

## Étape 6 : React Router

**Expérimentations**
- E6.1 Un `<a href>` provoque un rechargement complet de la page (nouvelle requête document) ; le cache Query est perdu.
- E6.2 Sans `<Outlet />`, l'en-tête s'affiche mais pas la page.
- E6.3 `string | undefined` : le routeur ne sait pas à la compilation quels paramètres existent, ni que la route correspondante est bien montée.
- E6.4 Le genre n'est pas conservé (state local) ; avec le bouton précédent non plus, puisque la page est remontée avec l'état initial. Corrigé à l'étape 7.
- E6.5 Non : la fiche est en cache (gcTime 5 min).

**Questions**
- Q6.1 `/` (RootLayout), puis `catalogue/:bookId` (BookPage) avec `bookId = "12"`.
- Q6.2 Si créé dans un composant, il serait recréé à chaque rendu (perte d'état de navigation).
- Q6.3 `NavLink` connaît l'état actif ; `Link` est déclaratif (clic), `useNavigate` est impératif (après une action).
- Q6.4 `replace` remplace l'entrée de l'historique : sans lui, le bouton précédent ramène sur `/` qui redirige de nouveau (boucle).

## Étape 7 : l'URL est un état

**Expérimentations**
- E7.1 Oui : l'URL contient les filtres, les ouvrir dans un nouvel onglet les restitue, et le retour arrière les retrouve.
- E7.2 Valeurs par défaut (`genre=tous`, `page=1`, tri par titre) grâce à `.catch`. Sans `.catch` sur `genre`, `parse` lève une `ZodError` → l'`errorElement` (RouteError) s'affiche.
- E7.3 `replace: true` : un seul pas arrière pour tout ce qu'on a tapé ; `replace: false` : une entrée d'historique par lettre. Préférence : `replace: true` pour la saisie.
- E7.4 Avec `keepPreviousData` l'ancienne page reste visible (en transparence) ; sans, « Chargement… » à chaque page, la page blanche / saute.
- E7.5 Toutes les listes partageraient une clé : même page affichée quel que soit le filtre, plus grave car filtres, pages et tri sont tous concernés.
- E7.6 Une requête par lettre (« f », « fo », …) : seule la dernière est utile (voir bonus B1).

**Questions**
- Q7.1 L'URL est modifiable par l'utilisateur (favori, lien partagé, édition manuelle) : c'est une entrée externe.
- Q7.2 Sinon, page 3 d'un filtre qui n'a que 1 page → page vide.
- Q7.3 Client : instantané, pas de requête ; serveur : scalable, peu de données transférées. Quelques milliers de livres.
- Q7.4 Chaque frappe changerait la clé → le composant suspendrait → le catalogue entier disparaîtrait au profit du fallback, ce qui fait perdre le focus de la saisie.

## Étape 8 : feature folders

**Expérimentations**
- E8.1 Erreur du linter : « shared/ ne dépend d'aucune feature » (`no-restricted-imports`).
- E8.2 « Importer une autre feature par son index.ts » ; correction : `import … from "@/features/books"`.
- E8.3 Refusé : `@/features/books/api/queries` correspond au motif `@/features/*/*`. À l'intérieur d'une feature on utilise des chemins relatifs pour distinguer l'interne de l'externe.

**Questions**
- Q8.1 Supprimer une feature = supprimer un dossier, et les dépendances sont explicites.
- Q8.2 Sinon `shared/` n'est plus réutilisable (cycles, dépendance vers du code métier).
- Q8.3 L'`index.ts` (API publique) + la règle de lint : personne d'extérieur n'importe les fichiers internes.

## Étape 9 : loaders, Suspense, erreurs

**Expérimentations**
- E9.1 Étape 6 : la page s'affichait avec « Chargement du livre… » après le rendu, la requête démarrait dans le composant. Étape 9 : la requête démarre à la **navigation** (loader), l'ancienne page reste affichée avec la barre de chargement.
- E9.2 Au survol : `GET /books/ID` part ; un clic dans la seconde : pas de seconde requête (cache frais, `staleTime`) ; 20 s après : le clic réutilise le cache sans requête tant que `staleTime` (30 s) n'est pas écoulé. Réglage : `staleTime`.
- E9.3 Dans la route sans path : l'erreur s'affiche dans le layout, sous l'en-tête. Sans cet `errorElement`, c'est celui de la route racine qui s'affiche : la page entière est remplacée (sans en-tête).
- E9.4 Elle fonctionne : le Suspense du layout affiche un spinner pendant l'attente. On perd le chargement à la navigation (la page vide le temps du chargement, pas de 404 géré par le loader).

**Questions**
- Q9.1 `useEffect` : après le rendu et le montage ; `useQuery` : au rendu/montage également (effet de l'observateur) ; loader : dès le début de la navigation, avant le rendu.
- Q9.2 Le cache de Query est partagé : une mutation (emprunt) invalide et met à jour la fiche affichée ; un loader qui renverrait les données les figerait.
- Q9.3 `data: Book` : si la donnée n'est pas prête le composant suspend ; si erreur, elle est levée → `data` n'est jamais `undefined` à l'affichage.
- Q9.4 La fiche est une page « une donnée, un chargement » : loading/erreurs gérés par le routeur. Le catalogue change de clé à chaque frappe : `useQuery` + `placeholderData` évite de suspendre à chaque filtre.

## Étape 10 : état global

**Expérimentations**
- E10.1 Le sélecteur renvoie un nouvel objet à chaque appel → boucle de rendus : « The result of getSnapshot should be cached » / Maximum update depth exceeded. `useShallow((s) => ({ user: s.user }))` compare les propriétés au lieu de l'identité.
- E10.2 `{"state":{"user":{…"role":"member"}},"version":0}`. Avec `"admin"`, le lien Administration et `/admin` deviennent accessibles côté client. L'API doit vérifier le rôle (jeton/session) pour chaque opération sensible.
- E10.3 La session est perdue (retour déconnecté) : `merge` valide avec `PersistedSchema`, et ignore la valeur invalide.
- E10.4 L'e-mail serait vidé : après une action de formulaire React 19, les champs non contrôlés sont réinitialisés. D'où `defaultValue={state.email}`.
- E10.5 Non : `useFormStatus` ne lit que le `<form>` **parent** ; dans le composant qui contient le `<form>`, `pending` reste `false`.
- E10.6 On arrive sur `/catalogue` ; évite l'*open redirect* (hameçonnage).

**Questions**
- Q10.1 Famille : état client global (persistant). Zustand : sélecteurs fins (pas de rendus inutiles), pas de Provider, `persist`.
- Q10.2 Tout le monde peut y écrire (DevTools, extensions, autre version de l'app).
- Q10.3 Cookie `httpOnly` : inaccessible au JavaScript (donc à un XSS) ; il faut ajouter `Secure`/`SameSite` (anti-CSRF). `localStorage` est lisible par tout script de la page.
- Q10.4 Un formulaire à 2 champs avec état serveur (pending/erreur) est parfaitement servi par les Actions ; RHF apporte de la valeur sur la validation riche, champ par champ.
- Q10.5 Oui : synchroniser un système externe (le DOM de `<html>`). Contrairement à E3.4, on ne calcule pas une valeur dérivable.

## Étape 11 : mutations

**Expérimentations**
- E11.1 Les listes/fiches restent obsolètes (le livre reste « Disponible », le compteur inchangé) jusqu'au prochain refetch (focus, `staleTime`…).
- E11.2 « Quelqu'un vient d'emprunter ce livre. » (409 `already_borrowed`) ; avec `onSuccess` seul la fiche reste affichée comme disponible (aucune invalidation sur erreur) ; avec `onSettled` elle se recharge.
- E11.3 Le livre disparaît **immédiatement** (avant la réponse). API arrêtée : il disparaît puis revient (rollback) avec le message d'erreur.
- E11.4 Sans `onError`, il ne revient pas tout de suite ; `onSettled` invalide et recharge la liste, mais l'API est arrêtée donc le refetch échoue : il faut restaurer la photo.
- E11.5 Muter le cache en place modifie aussi la « photo » (même référence) : le rollback restaure l'état déjà modifié. Principe : l'immutabilité.
- E11.6 Deux PATCH ; le second reçoit 409 `already_borrowed` alors que le premier a réussi.

**Questions**
- Q11.1 C'est de l'état serveur, déjà dans le cache Query ; le dupliquer dans Zustand le désynchroniserait.
- Q11.2 Toutes les entrées dont la clé commence par `["books"]` sont marquées obsolètes ; seules les requêtes **actives** (montées) sont rechargées immédiatement.
- Q11.3 Le retour réussit presque toujours (aucune règle à vérifier), alors que l'emprunt peut échouer (déjà emprunté, limite 3) : on ne veut pas afficher un faux succès.
- Q11.4 Il annule les requêtes en cours pour qu'une réponse ancienne n'écrase pas la mise à jour optimiste.
- Q11.5 Traduction/UX côté client sans changer l'API ; le serveur reste indépendant de la langue et du ton.

## Étape 12 : formulaire d'administration

**Expérimentations**
- E12.1 Sans `valueAsNumber`, RHF renvoie une chaîne ; message « Année obligatoire » (type invalide), comme E1.4.
- E12.2 Livre existant : le client accepte (ISBN valide), le serveur renvoie 409 → « Cet ISBN est déjà au catalogue » (serveur). Dernier chiffre faux : « Clé de contrôle invalide » (client, Zod).
- E12.3 Avec `mutate`, `onSubmit` rend la main immédiatement : `isSubmitting` repasse à `false`, le bouton est réactivé pendant l'envoi → risque de double envoi.
- E12.4 Formulaire : seul le champ saisi (RHF, champs non contrôlés) ; recherche : le catalogue complet (state dans l'URL, la page se rend).
- E12.5 Un chunk `AdminPage-….js` (+ dialog) ; pas pour Léa (redirigée par `RequireAuth`).
- E12.6 Le focus va dans le champ (`label htmlFor`). Après erreur : `aria-invalid="true"` et `aria-describedby` → l'id du message, pour les lecteurs d'écran.

**Questions**
- Q12.1 Un seul : `schemas.ts` (`min(1500)`).
- Q12.2 Un client peut être contourné (curl). L'unicité ne dépend que des données qui sont chez le serveur.
- Q12.3 Connexion : 2 champs, résultat serveur → Actions. Livre : validation Zod, erreurs par champ, erreurs serveur mappées sur champs → RHF.

## Étape 13 : style

**Expérimentations**
- E13.1 Le contenu est dans un `<div>` à la fin de `<body>` (portail Radix). Le contexte React passe par l'arbre **React**, pas par le DOM → `useQueryClient` fonctionne.
- E13.2 Le focus reste piégé dans la modale (focus trap) ; à la fermeture il revient sur le bouton « Nouveau livre ».
- E13.3 La fausse modale est rognée/cassée par `overflow-hidden`/`transform` (le `transform` crée un contexte pour `fixed`) ; avec `createPortal(document.body)`, elle s'affiche normalement sur tout l'écran.
- E13.4 `cn` utilise `tailwind-merge` → `"text-sm px-4"` (px-4 gagne). La concaténation garde `px-2` et `px-4` : le résultat dépend de l'ordre dans le CSS généré, pas de l'ordre dans la chaîne.
- E13.5 À faire dans Chrome (Lighthouse).

**Questions**
- Q13.1 Avantage : on possède le code (personnalisation totale). Inconvénient : on le maintient (pas de mises à jour automatiques).
- Q13.2 Headless : comportement + accessibilité sans style (on stylise) ; kit complet : composants stylés et opinionés.
- Q13.3 CSS-in-JS runtime : coût en JS/rendu et conflits avec le rendu concurrent/serveur. Tailwind génère le CSS au build : zéro coût runtime.

## Étape 14 : tests

**Expérimentations**
- E14.1 Les tests d'erreur (500, 404 de fiche) attendent le message mais l'erreur n'apparaît qu'après 3 retries (timeout de `findBy…` = 1 s).
- E14.2 `getBy…` ne patiente pas : l'élément n'existe pas encore → échec immédiat.
- E14.3 Le test de filtre par genre (le catalogue ne se met pas à jour). Conclusion : le test d'intégration protège bien contre une régression de cache.
- E14.4 « [MSW] Cannot bypass a request when using the "error" strategy for the "onUnhandledFrame" option » : produit par `onUnhandledFrame: "error"`.
- E14.5 Les tests `toIsoDate` à 0 h 30 échouent. Sans `TZ` dans la config + `TZ=UTC` : ils passent à tort (le bug ne se manifeste plus).
- E14.6 Les handlers surchargés (500) fuiteraient dans les tests suivants.

**Questions**
- Q14.1 Avec `vi.mock`, on ne teste plus `http()`, la validation Zod, la construction de l'URL ni les en-têtes : on teste notre propre mock. MSW simule le réseau.
- Q14.2 C'est ce que perçoit l'utilisateur (et les lecteurs d'écran) : les tests survivent aux refactorings et vérifient l'accessibilité.
- Q14.3 Isolation : le cache est partagé sinon (un test hérite des données d'un autre).
- Q14.4 `format`, `schemas`, `search` : unitaires ; pages avec routeur + Query + MSW : intégration. Reste au E2E : vrai navigateur, vrai serveur, CSS réel, chunks lazy, persistance du localStorage.
