/**
 * Contenus éditoriaux de la page d'accueil.
 * Règle de rédaction du site : pas de trait d'union dans les textes affichés
 * (on écrit « tee shirt », et les questions évitent l'inversion du sujet).
 */

/** Textes du premier écran qui ne viennent pas de site.ts. */
export const hero = {
  glassHint: 'Bougez le curseur pour faire danser le vin',
};

/** Délai de livraison annoncé par le château. */
export const deliveryDelay = 'sous 7 jours ouvrés';

export type DeliveryCountryCode = 'FR' | 'BE' | 'LU';

export interface DeliveryCountry {
  /** Code ISO 3166 1 alpha 2, envoyé à l'API. */
  code: DeliveryCountryCode;
  name: string;
  /** Nombre de chiffres du code postal. */
  zipLength: number;
  /** Expression régulière du code postal, lue par le formulaire. */
  zipPattern: string;
  zipError: string;
  /** Vrai quand la livraison dans ce pays entraîne des frais supplémentaires. */
  extraCost: boolean;
  /** Codes postaux du pays soumis aux frais supplémentaires, quand le reste du pays ne l'est pas. */
  extraCostZip?: string;
}

/** Zone de livraison, telle qu'elle s'écrit dans une phrase. */
export const deliveryZone = 'en France, en Belgique et au Luxembourg';
/** La livraison n'est comprise dans le prix qu'en France métropolitaine. */
export const deliveryIncluded = 'Livraison incluse en France métropolitaine';
export const shippingIncluded = 'expédition incluse en France métropolitaine';
/** Mention décidée par le château : le prix reste le même partout, les frais supplémentaires ne sont pas chiffrés sur le site. */
export const deliveryExtra = "Des frais de livraison supplémentaires s'appliquent pour la Belgique, le Luxembourg et l'outre mer.";
/** Ligne du récapitulatif quand l'adresse saisie est concernée. */
export const deliveryExtraShort = 'Frais de livraison supplémentaires pour cette destination';

/**
 * Pays livrés, le premier étant proposé par défaut. Le château n'expédie pas ailleurs : le coût d'envoi du vin y est trop élevé.
 * Le prix est le même partout ; la Belgique, le Luxembourg et l'outre mer (codes postaux 97, et 984 à 988) entraînent des frais supplémentaires.
 * À garder aligné avec `DELIVERY_COUNTRIES` dans src/v1/catalogue.ts de l'API, qui impose la même liste,
 * et avec l'article 4 des conditions générales (`conditions.ts`), qui écrit la même règle.
 */
export const deliveryCountries: DeliveryCountry[] = [
  {
    code: 'FR',
    name: 'France',
    zipLength: 5,
    zipPattern: '^\\d{5}$',
    zipError: 'En France, le code postal compte cinq chiffres.',
    extraCost: false,
    extraCostZip: '^(97|98[4-8])',
  },
  { code: 'BE', name: 'Belgique', zipLength: 4, zipPattern: '^[1-9]\\d{3}$', zipError: 'En Belgique, le code postal compte quatre chiffres.', extraCost: true },
  { code: 'LU', name: 'Luxembourg', zipLength: 4, zipPattern: '^[1-9]\\d{3}$', zipError: 'Au Luxembourg, le code postal compte quatre chiffres.', extraCost: true },
];

export type FormuleId = 'decouverte' | 'domaine';

export interface Formule {
  id: FormuleId;
  label: string;
  title: string;
  kicker: string;
  bottles: number;
  bottlesLabel: string;
  items: { icon: string; text: string }[];
  summary: string;
  short: string;
  /** Vrai quand la formule comprend le tee shirt : le formulaire demande alors sa taille. */
  tee: boolean;
}

/** Tailles proposées pour le tee shirt. À garder alignées avec `TEE_SIZES` dans src/v1/catalogue.ts de l'API. */
export const teeSizes = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export const formules: Formule[] = [
  {
    id: 'decouverte',
    label: 'Découverte',
    title: 'La formule découverte',
    kicker: 'Pour les amateurs de vin',
    bottles: 6,
    bottlesLabel: 'bouteilles de découverte',
    items: [
      { icon: 'scissors-linear', text: '1 journée de vendanges' },
      { icon: 'chef-hat-minimalistic-linear', text: '1 repas pour une personne' },
      { icon: 'delivery-linear', text: `${deliveryIncluded}, ${deliveryDelay}` },
    ],
    summary: '6 bouteilles de découverte, 1 journée de vendanges, 1 repas pour une personne',
    short: '6 bouteilles de découverte',
    tee: false,
  },
  {
    id: 'domaine',
    label: 'Domaine',
    title: 'La formule domaine',
    kicker: "Pour vivre l'esprit Moncassin",
    bottles: 3,
    bottlesLabel: 'bouteilles du domaine',
    items: [
      { icon: 't-shirt-linear', text: '1 tee shirt Château Moncassin' },
      { icon: 'scissors-linear', text: '1 journée de vendanges' },
      { icon: 'chef-hat-minimalistic-linear', text: '1 repas pour une personne' },
      { icon: 'delivery-linear', text: `${deliveryIncluded}, ${deliveryDelay}` },
    ],
    summary: '3 bouteilles du domaine, 1 tee shirt Château Moncassin, 1 journée de vendanges, 1 repas pour une personne',
    short: '3 bouteilles et le tee shirt',
    tee: true,
  },
];

/**
 * L'année de la vigne suit le cycle du vignoble : elle commence en novembre, après les vendanges,
 * et s'achève en octobre. Les mois sont comptés depuis novembre (0 = début novembre, 12 = fin octobre).
 */
export const vineMonths = [
  { initial: 'N', short: 'Nov', name: 'novembre' },
  { initial: 'D', short: 'Déc', name: 'décembre' },
  { initial: 'J', short: 'Janv', name: 'janvier' },
  { initial: 'F', short: 'Févr', name: 'février' },
  { initial: 'M', short: 'Mars', name: 'mars' },
  { initial: 'A', short: 'Avril', name: 'avril' },
  { initial: 'M', short: 'Mai', name: 'mai' },
  { initial: 'J', short: 'Juin', name: 'juin' },
  { initial: 'J', short: 'Juil', name: 'juillet' },
  { initial: 'A', short: 'Août', name: 'août' },
  { initial: 'S', short: 'Sept', name: 'septembre' },
  { initial: 'O', short: 'Oct', name: 'octobre' },
];

/** Curseur du cadran des douze mois : l'intitulé lu par les lecteurs d'écran et l'invitation affichée au dessus. */
export const yearDial = {
  rangeLabel: "Mois de l'année de la vigne",
  rangeHint: "Faites glisser pour parcourir l'année",
};

export interface Stage {
  from: number;
  to: number;
  when: string;
  title: string;
  text: string;
  /** Travaux du vignoble pendant la période. */
  works: string[];
  harvest?: boolean;
}

export const stages: Stage[] = [
  {
    from: 0, to: 3, when: 'Novembre à janvier', title: 'Le repos hivernal',
    text: "Les feuilles tombent et la vigne s'endort. Il ne reste que le bois de l'année, que le vigneron prépare pour l'hiver.",
    works: ['Buttage', 'Retrait des agrafes', 'Démontage', 'Sarmentage'],
  },
  {
    from: 3, to: 4, when: 'Février', title: 'La taille',
    text: "Chaque pied est taillé à la main. Le vigneron choisit les bourgeons qui porteront les raisins de l'année.",
    works: ['Taille', 'Réparation du palissage'],
  },
  {
    from: 4, to: 6, when: 'Mars et avril', title: 'Les pleurs et le débourrement',
    text: 'La sève remonte et perle au bout des bois taillés : la vigne pleure. Puis les bourgeons éclosent et les premiers rameaux poussent.',
    works: ['Repiquage', 'Débuttage', 'Attachage', 'Épandage'],
  },
  {
    from: 6, to: 8, when: 'Mai et juin', title: 'La floraison',
    text: 'Les rameaux grandissent, les feuilles se déploient, puis la vigne fleurit. Chaque fleur deviendra un grain de raisin.',
    works: ['Ébourgeonnage', 'Désherbage', 'Relevage', 'Labourage', 'Accolage'],
  },
  {
    from: 8, to: 10, when: 'Juillet et août', title: 'La véraison',
    text: 'Les grappes grossissent sous le soleil et changent de couleur. Le raisin noir prend sa teinte et se gorge de sucre.',
    works: ['Vendanges vertes', 'Traitements', 'Rognages'],
  },
  {
    from: 10, to: 12, when: 'Septembre et octobre', title: 'La maturité et les vendanges', harvest: true,
    text: 'Le raisin est mûr. Vous rejoignez le domaine pour vivre la récolte, approcher le travail de la vigne et partager un repas.',
    works: ['Vendanges', 'Repiquage'],
  },
];

/**
 * La famille du château. Les prénoms et le lien de parenté viennent du château ;
 * ne rien ajouter ici (dates, nombre de générations) qui n'ait été confirmé par lui.
 */
export const famille = {
  eyebrow: 'Une histoire de famille',
  title: 'De père en fils, la vigne se transmet',
  lead: "Au Château Moncassin, Vincent et son fils Étienne travaillent côte à côte, de la vigne au chai. Les gestes, le goût du vin et l'attachement au domaine passent d'une génération à l'autre.",
  text: "En parrainant un pied de vigne, vous soutenez un domaine familial et vous prenez place, le temps d'une année, dans cette histoire qui continue.",
  people: [
    { name: 'Vincent', role: 'Le père' },
    { name: 'Étienne', role: 'Le fils' },
  ],
  alt: 'Un père et son fils posent la main sur des barriques de chêne marquées Château Moncassin, devant les cuves en inox du chai',
  caption: 'Vincent et Étienne, père et fils, dans le chai du château.',
};

export const experiences = [
  {
    icon: 'scissors-linear',
    title: 'Une journée au cœur des vendanges',
    text: "Découvrez l'ambiance de la récolte, approchez le travail de la vigne et profitez d'une journée au domaine, accompagnée d'un repas pour une personne.",
    tagIcon: 'chef-hat-minimalistic-linear',
    tag: 'Repas pour une personne inclus',
  },
  {
    icon: 'wineglass-linear',
    title: 'Les vins du château, chez vous',
    text: 'Recevez une sélection de nos vins et prenez le temps de découvrir les cuvées du domaine, leurs caractères et leur histoire.',
    tagIcon: 'delivery-linear',
    tag: `Livraison ${deliveryDelay}`,
  },
  {
    icon: 'key-linear',
    title: 'Douze mois de privilèges au domaine',
    text: "Pendant un an, bénéficiez de réductions sur les chambres d'hôtes, les gîtes, la boutique de vins et la privatisation des espaces du château.",
    tagIcon: 'user-linear',
    tag: 'Avantages nominatifs',
  },
];

export const perks = [
  { icon: 'bed-linear', value: 10, scope: "Sur les chambres d'hôtes et les gîtes" },
  { icon: 'shop-2-linear', value: 10, scope: 'Sur les vins en boutique, en ligne et au domaine' },
  { icon: 'key-linear', value: 5, scope: 'Sur la privatisation des salles ou du domaine' },
];

/** Le tee shirt de la formule domaine (section d'aperçu de l'accueil). */
export const tee = {
  eyebrow: 'Formule domaine',
  title: 'Le tee shirt du parrain',
  text: "Sur le cœur, le logo du château, le nom du cercle et l'année de votre inscription. Le dos reste neutre.",
  /** Texte imprimé sous le logo. */
  print: 'Le Cercle des parrains',
  points: [
    { icon: 't-shirt-linear', text: 'Sur le cœur : le logo du Château Moncassin' },
    { icon: 'calendar-linear', text: "Le Cercle des parrains et votre année d'inscription" },
    { icon: 'check-circle-linear', text: 'Dos neutre, sans impression' },
  ],
  note: 'Compris dans la formule domaine. Aperçu non contractuel : le modèle définitif peut différer.',
};

/** Autour du château : ce que l'on trouve à Casteljaloux. Liste et liens fournis par le château, sans distance. */
export const nearbyIntro = {
  eyebrow: 'Autour du château',
  title: 'Casteljaloux, à proximité du domaine',
  text: 'Votre journée de vendanges peut devenir un séjour. À proximité du château, Casteljaloux a de quoi remplir un week end entier.',
};

export interface NearbyPlace {
  icon: string;
  title: string;
  text: string;
  /** Sites des établissements, fournis par le château. Ils s'ouvrent dans un nouvel onglet. */
  links?: { label: string; url: string }[];
  /**
   * Tables citées par le château, regroupées par lieu. Chaque nom ouvre une recherche Google Maps sur l'établissement :
   * le château n'a fourni que les noms et les communes, aucun site. Avant d'en ajouter une, ouvrir son lien et vérifier
   * qu'il mène à la fiche de l'établissement, pas à une liste de résultats. Une case qui en porte occupe toute la largeur de la grille.
   */
  tables?: NearbyTableGroup[];
}

export interface NearbyTableGroup {
  label: string;
  items: { name: string; place?: string; url: string }[];
  /** Carte Google My Maps du groupe (« Restaurants à Casteljaloux », sur le compte Google d'Antoine). Elle épingle La Vieille Auberge, Le Cass', L'Atelier Gourmand, La Brasserie des Cadets et Los Tios, pas encore Le Grand Café. */
  map?: { label: string; url: string };
}

/** Recherche Google Maps sur un établissement (nom, adresse ou commune). */
const mapsSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const nearby: NearbyPlace[] = [
  {
    icon: 'golf-linear', title: 'Le golf', text: 'Pour une partie avant ou après votre journée au domaine.',
    links: [{ label: 'Golf de Casteljaloux', url: 'https://www.golfdecasteljaloux.fr/' }],
  },
  {
    icon: 'bath-linear', title: 'Le centre thermal', text: 'Pour un moment de détente après les vendanges.',
    links: [{ label: 'Thermes de Casteljaloux', url: 'https://www.thermes-casteljaloux.com/' }],
  },
  {
    icon: 'home-smile-linear', title: 'Center Parcs', text: 'Pour prolonger le séjour en famille.',
    links: [{ label: 'Les Landes de Gascogne', url: 'https://www.centerparcs.fr/fr-fr/france/fp_LG_vacances-les-landes-de-gascogne' }],
  },
  {
    icon: 'moon-stars-linear', title: 'Le casino', text: 'Pour finir la journée par une soirée de jeux.',
    links: [{ label: 'Casino de Casteljaloux', url: 'https://casino-casteljaloux.com/' }],
  },
  { icon: 'water-linear', title: 'Le lac', text: "Pour une promenade au bord de l'eau." },
  {
    icon: 'chef-hat-linear', title: 'Les restaurants', text: 'Une multitude de tables pour prolonger la dégustation, à Casteljaloux et dans les villages voisins.',
    tables: [
      {
        label: 'À Casteljaloux',
        items: [
          { name: 'La Vieille Auberge', url: mapsSearch('La Vieille Auberge, 47700 Casteljaloux') },
          { name: "Le Cass'", url: mapsSearch("Le Cass', 47700 Casteljaloux") },
          { name: "L'Atelier Gourmand", url: mapsSearch("L'Atelier Gourmand, 47700 Casteljaloux") },
          { name: 'La Brasserie des Cadets', url: mapsSearch('La Brasserie des Cadets, 47700 Casteljaloux') },
          { name: 'Los Tios', url: mapsSearch('Los Tios, 47700 Casteljaloux') },
          { name: 'Le Grand Café', url: mapsSearch('Le Grand Café, 13 place Gambetta, 47700 Casteljaloux') },
        ],
        map: { label: 'Voir Casteljaloux sur la carte', url: 'https://www.google.com/maps/d/viewer?mid=1CdH1quc0m963z3YA7fzkouOsfiLWG6o&ll=44.3145,0.0845&z=16' },
      },
      {
        /* Noms relevés auprès des établissements : la note du château disait « Chez Franck » et « L'Escale ». */
        label: 'Dans les villages voisins',
        items: [
          { name: 'Chez Francky', place: 'Villefranche du Queyran', url: mapsSearch('Chez Francky, Grand Rue, 47160 Villefranche-du-Queyran') },
          { name: 'Chez Marcel', place: 'Lagruère', url: mapsSearch('Chez Marcel, 80 rue de la Briqueterie, 47400 Lagruère') },
          { name: 'Le Moulin des Saveurs', place: 'Barbaste', url: mapsSearch('Restaurant Le Moulin des Saveurs, Barbaste') },
          { name: 'Le Vigneron', place: 'Buzet sur Baïse', url: mapsSearch('Le Vigneron, 20 boulevard de la République, 47160 Buzet-sur-Baïse') },
          { name: "Auberge de l'Escale", place: 'Pont des Sables', url: mapsSearch("Auberge de l'Escale, Pont des Sables, 47200 Fourques-sur-Garonne") },
        ],
      },
    ],
  },
];

export const steps = [
  { title: 'Choisissez votre formule', text: "Sélectionnez votre coffret de découverte au moment de l'achat." },
  { title: 'Recevez vos cadeaux', text: `Vos bouteilles et, selon la formule, votre tee shirt sont livrés ${deliveryDelay}, frais d'envoi inclus en France métropolitaine.` },
  { title: 'Vivez votre journée au domaine', text: 'Réservez votre journée de vendanges auprès du Château Moncassin.' },
  { title: 'Profitez de vos privilèges', text: 'Utilisez vos réductions nominatives pendant les douze mois suivant votre achat.' },
];

export const faq = [
  {
    q: "Le pied de vigne m'appartient ?",
    a: "Non. Le parrainage est symbolique : il ne confère aucun droit de propriété sur un pied de vigne. Il vous ouvre l'univers du domaine pendant douze mois.",
  },
  {
    q: 'Quelle différence entre les deux formules ?',
    a: 'La formule découverte comprend six bouteilles de découverte. La formule domaine comprend trois bouteilles du domaine et un tee shirt Château Moncassin. Les deux incluent une journée de vendanges, un repas pour une personne et la livraison, au même tarif de 150 € TTC.',
  },
  {
    q: 'Combien coûte le parrainage ?',
    a: `150 € TTC pour douze mois de parrainage, quelle que soit la formule choisie. L'expédition est incluse en France métropolitaine, avec une livraison ${deliveryDelay}. ${deliveryExtra}`,
  },
  {
    q: 'Le parrainage se renouvelle automatiquement ?',
    a: "Non. Il s'agit d'une souscription annuelle de douze mois, nominative, sans renouvellement automatique.",
  },
  {
    q: 'Comment se passe la journée de vendanges ?',
    a: "Vous découvrez l'ambiance de la récolte, approchez le travail de la vigne et profitez d'une journée au domaine, accompagnée d'un repas pour une personne. Vous réservez votre journée directement auprès du Château Moncassin.",
  },
  {
    q: 'Quand vais je recevoir mes bouteilles ?',
    a: `La livraison a lieu ${deliveryDelay} après votre commande. Vos bouteilles et, selon la formule, votre tee shirt sont expédiés frais d'envoi inclus en France métropolitaine.`,
  },
  {
    q: 'Dans quels pays livrez vous ?',
    a: `Nous livrons uniquement ${deliveryZone}. Le prix du parrainage est le même partout, et la livraison est incluse en France métropolitaine. ${deliveryExtra}`,
  },
  {
    q: "Quelles réductions pendant l'année ?",
    a: '10 % sur les chambres d\'hôtes et les gîtes, 10 % sur les vins en boutique, en ligne et au domaine, et 5 % sur la privatisation des salles ou du domaine.',
  },
  {
    q: 'Mes avantages sont valables combien de temps ?',
    a: 'Ils sont nominatifs et valables pendant les douze mois suivant votre achat, selon les conditions de réservation et de vente du château.',
  },
];

/**
 * Page de souscription, quand la personne arrive avec un lien d'invitation du château (/souscrire?invitation=…).
 * Le lien est créé dans le backoffice : il offre une formule, sans paiement, une seule fois. Les accolades sont remplacées par le script.
 */
export const invitation = {
  eyebrow: 'Votre invitation',
  title: 'Le Château Moncassin vous offre un parrainage',
  intro: "Indiquez le nom du parrain et l'adresse où livrer vos bouteilles. {months} mois de parrainage vous sont offerts : rien n'est à payer.",
  bannerTitle: 'Invitation du château',
  banner: "Formule {formule}, offerte par le Château Moncassin. Ce lien ne sert qu'une fois.",
  price: 'Offert',
  submit: 'Confirmer mon parrainage',
  busy: 'Confirmation de votre parrainage',
  note: 'Invitation du château : aucun paiement ne vous est demandé.',
  /** Pourquoi un lien n'ouvre plus de parrainage (raisons renvoyées par l'API). */
  errors: {
    INVITATION_USED: "Cette invitation a déjà été utilisée. Si c'est la vôtre, votre certificat est dans l'email de confirmation que vous avez reçu.",
    INVITATION_EXPIRED: "Cette invitation a expiré. Écrivez au château si vous pensez qu'il s'agit d'une erreur.",
    INVITATION_REVOKED: 'Cette invitation a été annulée par le château.',
    unknown: "Ce lien d'invitation n'est pas valable. Vérifiez que vous l'avez ouvert en entier.",
    unreachable: "Votre invitation n'a pas pu être vérifiée. Rechargez la page dans un instant.",
  },
};

/**
 * Page affichée à la place du formulaire de souscription quand le château a fermé les souscriptions
 * (interrupteur ou plafond de parrainages, réglés dans le backoffice). Elle doit donner envie de revenir.
 * Rien ici ne promet de date : c'est le château qui l'écrit, s'il le souhaite, dans la phrase du backoffice.
 */
export const closed = {
  pageTitle: 'Le Cercle est complet · Château Moncassin',
  eyebrow: 'Le Cercle des parrains',
  title: 'Le Cercle est complet',
  lead: "Les parrainages de cette saison ont tous trouvé leur parrain. Le Cercle rouvrira ses portes : d'ici là, la vigne continue son année, et vous pouvez déjà la suivre.",
  /** Intitulé de la phrase écrite par le château dans le backoffice. */
  messageLabel: 'Un mot du château',
  cta: {
    notify: 'Me prévenir à la réouverture',
    notifySubject: 'Prévenez moi à la réouverture du Cercle des parrains',
    follow: "Suivre l'année de la vigne",
    discover: 'Découvrir le parrainage',
  },
  notes: [
    { icon: 'ticket-linear', text: 'Vous avez reçu une invitation du château ? Ouvrez le lien qui vous a été remis : il reste valable.' },
    { icon: 'verified-check-linear', text: 'Vous êtes déjà parrain ? Votre certificat et vos privilèges restent valables pendant vos douze mois.' },
  ],
  now: {
    eyebrow: 'En ce moment à la vigne',
    worksLabel: 'Les travaux du moment',
    link: "Voir toute l'année de la vigne",
  },
  next: {
    eyebrow: 'À la réouverture',
    title: 'Ce qui vous attendra',
    text: 'Le parrainage reste le même : une année au rythme du domaine, ses vins, ses vendanges et ses privilèges.',
  },
  alt: "Étienne, accroupi dans un rang, écarte les feuilles d'un pied de vigne et soutient une grosse grappe de raisin encore vert",
  caption: 'La vigne ne ferme jamais : au domaine, chaque saison prépare la suivante.',
};

/** Textes du certificat de parrainage (aperçu, impression et PDF). Les accolades sont remplacées à la génération. */
export const certificate = {
  club: 'Le Cercle des parrains',
  title: 'Certificat de parrainage',
  certifies: 'Le Château Moncassin certifie que',
  statement: 'parraine symboliquement un pied de vigne du domaine',
  period: 'pour douze mois, du {start} au {end}.',
  months: 12,
  giftFrom: 'Un cadeau de {giver}',
  formuleLabel: 'Formule',
  dateLabel: 'Fait au château',
  dated: 'le {date}',
  house: 'Château Moncassin',
  reference: 'Référence {reference}',
  legal: "Parrainage symbolique : il ne confère aucun droit de propriété sur un pied de vigne. L'abus d'alcool est dangereux pour la santé. À consommer avec modération.",
};

/** Page du certificat, affichée après la souscription (/merci). */
export const thanks = {
  /** Affiché tant que le paiement n'est pas confirmé ; le script le remplace par copy.eyebrowPaid ensuite. */
  eyebrow: 'Votre parrainage',
  eyebrowDemo: 'Version de démonstration',
  intro: "Merci pour votre parrainage. Votre année au rythme de la vigne commence aujourd'hui, et votre certificat est prêt : vérifiez le nom, puis téléchargez ou imprimez la page.",
  formTitle: 'Personnalisez votre certificat',
  caption: 'Aperçu du certificat. Le PDF est une page A4 en paysage, prête à imprimer.',
  noscript: "L'aperçu et le téléchargement du certificat ont besoin de JavaScript.",
  /** Textes utilisés par le script de la page. */
  copy: {
    eyebrowPaid: 'Paiement confirmé',
    eyebrowInvited: 'Invitation confirmée',
    eyebrowRefunded: 'Commande remboursée',
    titleRefunded: 'Ce parrainage a été annulé',
    refunded: "Cette commande a été remboursée : le parrainage est annulé et son certificat n'est plus délivré. Le détail du remboursement vous a été envoyé par email.",
    pending: 'Votre paiement est en cours de confirmation par la banque. Le certificat apparaît dans quelques secondes.',
    pendingTimeout: "La banque n'a pas encore confirmé votre paiement. Rechargez cette page dans une minute : votre lien reste valable, et il vous est aussi envoyé par email.",
    invalidLink: "Ce lien de certificat n'est pas valable. Utilisez le lien reçu par email après votre paiement.",
    unreachable: 'Le certificat ne peut pas être chargé pour le moment. Réessayez dans un instant.',
    locked: 'Le certificat est délivré après le paiement : ouvrez le lien reçu par email, ou devenez parrain depuis la page de souscription.',
    titlePending: 'Merci pour votre commande',
    titleSelf: 'Bienvenue dans le cercle',
    titleGift: 'Votre cadeau est prêt',
    placeholder: 'Nom du parrain',
    formTitleFixed: 'Votre certificat',
    helpReference: 'Indiquez votre référence :',
    giverPlaceholder: 'votre prénom',
    alt: 'Certificat de parrainage au nom de',
    missing: 'Indiquez le nom à inscrire pour télécharger le certificat.',
    preparing: 'Préparation du PDF',
    done: 'Le certificat a été téléchargé.',
    missingGlyphs: "Certains caractères n'existent pas dans les polices du PDF et ont été remplacés. Pour les conserver, utilisez Imprimer puis « Enregistrer au format PDF ».",
    failed: "Le PDF n'a pas pu être préparé sur cet appareil. Utilisez Imprimer puis « Enregistrer au format PDF ».",
  },
  tips: [
    { icon: 'gift-linear', gift: true, text: "Pour l'offrir : imprimez le certificat et glissez la page dans une enveloppe, ou envoyez le PDF par message." },
    { icon: 'printer-minimalistic-linear', gift: false, text: 'Impression : format A4, orientation paysage, sans marges si votre imprimante le permet.' },
    { icon: 'shield-check-linear', gift: false, text: 'Le PDF est fabriqué dans votre navigateur, à partir de votre commande.' },
  ],
  /** Récapitulatif figé d'une commande payée : rien ne s'y modifie. */
  summary: { name: 'Nom inscrit sur le certificat', giver: 'De la part de', message: 'Dédicace', formule: 'Formule', fixed: 'Ces informations sont celles de votre commande. Elles ne se modifient pas ici.' },
  /** Bloc de contact, affiché quand le paiement est activé. */
  help: { title: 'Une erreur ou un souci ?', text: 'Si le nom est mal orthographié ou si votre commande pose problème, écrivez au château. Nous corrigeons le certificat pour vous.', cta: 'Écrire au château', subject: 'Certificat de parrainage' },
  nextTitle: 'Et maintenant',
  next: [
    { title: 'Vos cadeaux sont préparés', text: `Les bouteilles et, selon la formule, le tee shirt sont livrés ${deliveryDelay} à l'adresse indiquée à la commande. Les frais d'envoi sont inclus en France métropolitaine.` },
    { title: 'Réservez la journée de vendanges', text: 'Contactez le {house} pour choisir la journée au domaine, repas compris.' },
    { title: 'Profitez des privilèges', text: "Les réductions sont nominatives : elles sont au nom inscrit sur le certificat, pendant les douze mois qui suivent l'achat." },
  ],
};
