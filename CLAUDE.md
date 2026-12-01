# Notes pour Claude

Site Astro statique du Cercle des parrains du Château Moncassin. Lire le README pour la stack, la configuration et la structure.

## Avant de livrer une modification

- `npm run check` puis `npm run build` doivent passer sans erreur.
- Vérifier le rendu à 390 px et à 1440 px de large : aucun défilement horizontal.
- Vérifier le comportement avec `prefers-reduced-motion: reduce` : pas de Lenis, pas d'épinglage, tout le contenu visible.

## Conventions

- Textes en français, sans trait d'union dans le contenu affiché (règle de la direction artistique). Seule exception : le texte des conditions générales de parrainage.
- Contenus éditables dans `src/data/content.ts` et `src/data/site.ts`, pas en dur dans les composants.
- Couleurs, espacements et durées uniquement via les variables de `src/styles/tokens.css` ; tailles de texte sur les paliers 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 96, 128 px.
- Deux polices : Vidaloka (`--font-display`, graisse 400 uniquement, jamais de gras) pour les titres et les grands chiffres, Manrope (`--font`) pour le texte et l'interface. Pas d'italique, pas de dégradé en arrière plan (seul le titre du hero a un dégradé de texte).
- Logo : composant `Logo.astro` (tracé officiel dans `src/data/logo.ts`, vectorisé depuis le fichier du château). Ne pas le redessiner ni le recomposer.
- Icônes : composant `Icon.astro` (jeu Solar, variantes `-linear`).
- GSAP est le seul système d'animation, Lenis le seul moteur de défilement. Le cadran des douze mois n'est pas épinglé : la section défile normalement, ScrollTrigger ne fait que lire la progression pendant qu'elle traverse l'écran, et un curseur (`input type="range"`) laisse l'utilisateur parcourir l'année ; dès qu'il y touche, le défilement ne pilote plus le cadran.
- Rien ne doit dépendre de la hauteur d'écran en direct (media query `height`, unités `vh` ou `svh` sur une hauteur de section) : sur téléphone, la barre du navigateur la fait varier pendant le défilement.
- L'année de la vigne va de novembre à octobre (`vineMonths`, `stages` dans `content.ts`) ; la frise du cep (`home/vine.ts`) suit le même découpage.
- Le formulaire de souscription vit sur la page `/souscrire`, jamais sur l'accueil. Les cartes des formules y renvoient avec `?formule=`.
- Paiement : Up2pay e-Transactions (Crédit Agricole) via l'API du dépôt voisin `chateau-moncassin-api` (privé, cloné dans `../chateau-moncassin-api`), servie sous `/api`. Le prix est fixé par le serveur ; une commande ne passe à « payée » que sur une notification signée par la banque. Le prix, les formules, les tailles du tee shirt (`teeSizes` dans `content.ts`) et les pays livrés (`deliveryCountries`, avec leurs règles de code postal) doivent rester alignés avec le catalogue de l'API.
- Ne jamais générer de clé HMAC de production dans le back office de la banque : cela désactive celle de la boutique du château.
- L'API locale écoute sur le port 4100 (le 4000 est pris par Splitz sur le poste d'Antoine).
- Ouverture des souscriptions : paiement activé, `/souscrire` demande à l'API si les souscriptions sont ouvertes (`GET /api/v1/subscriptions`) avant de montrer le formulaire. Fermées, la page « Le Cercle est complet » (`Complet.astro`, textes dans `closed`) le remplace. Le formulaire porte `data-gate` tant que la réponse n'est pas connue et se montre de lui même après `--dur-reveal` : ne pas retirer ce repli, ni la balise `noscript` qui l'accompagne. La page « complet » ne promet aucune date : seule la phrase écrite par le château dans le backoffice en donne une.
- Invitation : `/souscrire?invitation=CODE` offre un parrainage sans paiement, dans la formule fixée par le château. Le code vaut un parrainage : ne jamais l'écrire dans un journal, un outil de mesure ou une adresse construite par le site. Si le code n'a pas pu être vérifié, l'envoi reste bloqué, pour qu'une personne invitée ne paie pas par mégarde.
- Certificat (`/merci`) : la mise en page n'existe qu'à un endroit, `scripts/certificate/layout.ts`. L'aperçu SVG et le PDF la lisent tous les deux : ne jamais retoucher l'un sans l'autre, et contrôler le PDF avec `node tools/render-certificate.mjs`. Le module PDF reste en import dynamique (1 Mo).
- Le certificat est daté à l'heure de Paris, comme les emails et le backoffice (`formatDate` et `endDate` dans `layout.ts`) : ne jamais y formater une date dans le fuseau de l'appareil.
- Conditions générales de parrainage (`/conditions`) : le texte est celui du château (`src/data/conditions.ts`). Il garde l'orthographe du document, traits d'union compris. Ne pas en retoucher le fond, sauf les passages alignés sur le site à la demande d'Antoine, chacun signalé par un commentaire « Aligné sur le site » (frais d'expédition des articles 4 et 6, nom des formules) : ils doivent rester d'accord avec `deliveryCountries`, `deliveryExtra` et `formules` dans `content.ts`. Ce que le château n'a pas renseigné reste marqué « À compléter ».
- Restaurants des alentours (`nearby`, `content.ts`) : noms et communes fournis par le château, chaque lien est une recherche Google Maps à vérifier avant de l'ajouter.
- Une apparition au défilement ne doit masquer un élément que s'il est sous la ligne de flottaison au chargement.
- Ne jamais présenter d'image, d'avis ou de logo qui ne vient pas du château. Les informations légales manquantes restent marquées « À compléter ».
- La mention loi Évin doit rester visible dans le pied de page, le menu et la porte d'âge.
