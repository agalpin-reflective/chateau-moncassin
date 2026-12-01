/**
 * Conditions générales de parrainage : le texte du château, tel qu'il figure dans son document
 * « CONDITIONS GÉNÉRALES DE PARRAINAGE » (signé le 17/10/2026), avec son orthographe. Ce texte juridique est la seule exception
 * à la règle du site : il garde ses traits d'union (« tee-shirt », « e-mail », « Leyritz-Moncassin », « ci-après »…) et ses tirets.
 * Seule la présentation suit le site : apostrophes droites, titres en minuscules.
 *
 * Passages alignés sur le site (décision d'Antoine, 2026-12-01), là où le document contredisait ce que le site vend.
 * Chacun porte un commentaire « Aligné sur le site » qui cite la phrase du document :
 * - article 4 : l'expédition n'est comprise qu'en France métropolitaine, des frais supplémentaires s'appliquent ailleurs
 *   (`deliveryCountries` et `deliveryExtra` dans `content.ts`) ;
 * - article 6 : les formules portent leur nom du site, « Découverte » et « Domaine » (`formules` dans `content.ts`),
 *   et l'article renvoie à l'article 4 pour les frais d'expédition.
 * Le reste du fond n'est pas retouché : toute autre correction passe par le château.
 *
 * Deux repères sont remplacés à l'affichage par la page `/conditions` :
 * - `{todo}` : ce que le château n'a pas encore renseigné (date de mise en application, médiateur de la consommation) ;
 * - `{privacy}` : le lien que le document laissait à compléter, vers la page de confidentialité du site.
 * Quand le château change son texte, reporter ici le nouveau document en entier, puis reprendre les passages alignés
 * s'il contredit encore le site.
 */
export type TermsBlock =
  | { kind: 'p'; text: string }
  | { kind: 'sub'; title: string }
  | { kind: 'list'; items: string[] }
  /** Lignes d'une adresse, affichées l'une sous l'autre. */
  | { kind: 'lines'; lines: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

export interface TermsArticle {
  number: number;
  title: string;
  blocks: TermsBlock[];
}

export const terms = {
  title: 'Conditions générales de parrainage',
  programme: "Programme « Parrain d'un pied de vigne » – Château Moncassin",
  company: 'SAS CMEV – Château Moncassin',
  version: 'Version du : {todo}',
  signed: 'Le 17/10/2026 à Leyritz Moncassin',
};

export const termsArticles: TermsArticle[] = [
  {
    number: 1,
    title: "Identité de l'organisateur",
    blocks: [
      { kind: 'p', text: "Le programme de parrainage « Parrain d'un pied de vigne » est proposé par :" },
      { kind: 'p', text: "SAS CMEV, société par actions simplifiée, dont le siège social est situé au 114 rue du Château, immatriculée au Registre du commerce et des sociétés d'Agen sous le numéro 941 473 894, exploitant le Château Moncassin, situé au 133 route du Lac, 47700 Leyritz-Moncassin." },
      { kind: 'p', text: "Ci-après désignée « l'Organisateur », « la Société » ou « le Domaine »." },
      { kind: 'p', text: 'Coordonnées :' },
      {
        kind: 'list',
        items: [
          'Adresse : 133 route du Lac, 47700 Leyritz-Moncassin',
          'E-mail : contact@chateaumoncassin.com',
          'Téléphone : 06 37 23 79 69',
          'Site internet : https://chateaumoncassin.com',
        ],
      },
      { kind: 'p', text: "Les présentes Conditions Générales de Parrainage, ci-après désignées « CGP », définissent les conditions de souscription, de fonctionnement et d'utilisation du programme." },
    ],
  },
  {
    number: 2,
    title: 'Objet du programme',
    blocks: [
      { kind: 'p', text: "Le programme permet à une personne physique majeure de devenir, pendant une période déterminée, le parrain symbolique d'un pied de vigne du Château Moncassin." },
      { kind: 'p', text: 'Le parrainage constitue une démarche symbolique de soutien au Domaine et de découverte de son activité viticole.' },
      { kind: 'p', text: 'Il ne constitue en aucun cas :' },
      {
        kind: 'list',
        items: [
          "l'achat ou la propriété d'un pied de vigne réel ;",
          "l'acquisition d'une parcelle ou d'une partie du vignoble ;",
          "un droit de propriété, d'exploitation ou de récolte ;",
          'un droit sur les raisins, le vin produit ou les revenus du Domaine ;',
          'une participation au capital de la SAS CMEV ;',
          'une promesse de rendement ou un placement financier.',
        ],
      },
      { kind: 'p', text: "Le pied de vigne parrainé est symbolique. Il n'est pas nécessairement identifié individuellement, marqué au nom du parrain ou réservé exclusivement à celui-ci." },
      { kind: 'p', text: 'Le parrainage donne accès aux avantages et prestations décrits dans les présentes CGP, selon les modalités, limites et disponibilités indiquées.' },
    ],
  },
  {
    number: 3,
    title: "Conditions d'admissibilité et de souscription",
    blocks: [
      { kind: 'p', text: 'Le programme est ouvert aux personnes physiques majeures capables de contracter, sous réserve des dispositions légales applicables.' },
      { kind: 'p', text: "La souscription peut être réalisée sur le site internet du Château Moncassin ou par tout autre moyen de commercialisation proposé par l'Organisateur." },
      { kind: 'p', text: 'Le souscripteur doit communiquer des informations exactes, notamment son nom, ses coordonnées, son adresse de livraison et, le cas échéant, les informations nécessaires à la gestion de ses réservations.' },
      { kind: 'p', text: 'Le parrainage est nominatif et personnel. Il est attaché à la personne ayant effectué la souscription.' },
      { kind: 'p', text: "La commande est considérée comme validée après confirmation de l'Organisateur et paiement intégral du prix." },
      { kind: 'p', text: 'Avant la validation de la commande, le souscripteur doit pouvoir prendre connaissance des présentes CGP, du descriptif des prestations, du prix total et des informations relatives à son éventuel droit de rétractation.' },
      { kind: 'p', text: 'La validation de la commande vaut acceptation des CGP, sous réserve des droits impératifs dont bénéficie le consommateur.' },
    ],
  },
  {
    number: 4,
    title: 'Prix et modalités de paiement',
    blocks: [
      { kind: 'p', text: 'Le prix du parrainage est fixé à 150 € TTC pour une durée de douze mois.' },
      { kind: 'p', text: 'Ce prix comprend :' },
      {
        kind: 'list',
        items: [
          'les avantages et prestations de la formule cadeau choisie ;',
          'les bouteilles de vin incluses dans cette formule ;',
          "le tee-shirt, lorsqu'il fait partie de la formule choisie ;",
          // Aligné sur le site. Document : « les frais d'expédition des bouteilles et, le cas échéant, du tee-shirt. »
          "les frais d'expédition des bouteilles et, le cas échéant, du tee-shirt, pour une livraison en France métropolitaine.",
        ],
      },
      // Aligné sur le site. Document : « […] à l'adresse indiquée lors de la commande, sous réserve […] », sans distinction de destination.
      { kind: 'p', text: "Aucun frais d'expédition supplémentaire n'est facturé pour l'envoi des produits inclus dans le parrainage à l'adresse indiquée lors de la commande lorsqu'elle est située en France métropolitaine, sous réserve des éventuels frais supplémentaires rendus nécessaires par une erreur d'adresse ou une demande particulière du parrain." },
      // Aligné sur le site : paragraphe absent du document. Il reprend `deliveryZone` et `deliveryExtra` de `content.ts`.
      { kind: 'p', text: "Les produits sont expédiés uniquement en France, en Belgique et au Luxembourg. Des frais de livraison supplémentaires s'appliquent pour la Belgique, le Luxembourg et l'outre-mer." },
      { kind: 'p', text: "Le prix est payable au moment de la souscription, selon les moyens de paiement proposés par l'Organisateur." },
      { kind: 'p', text: "La commande n'est définitive qu'après encaissement du paiement, sauf disposition contraire expressément convenue." },
      { kind: 'p', text: "Le prix applicable est celui affiché au moment de la souscription. Toute modification ultérieure du tarif ne s'applique pas aux parrainages déjà souscrits." },
    ],
  },
  {
    number: 5,
    title: 'Durée, date de début et renouvellement',
    blocks: [
      { kind: 'p', text: 'Le parrainage est conclu pour une durée de douze mois.' },
      { kind: 'p', text: "La période de validité commence à la date d'achat, correspondant à la date de validation de la commande et du paiement." },
      { kind: 'p', text: "Les avantages du programme sont utilisables pendant cette période, sous réserve de leurs conditions particulières d'utilisation." },
      { kind: 'p', text: "À l'expiration des douze mois, le parrainage prend fin automatiquement." },
      { kind: 'p', text: "Le parrainage ne fait l'objet d'aucun renouvellement automatique." },
      { kind: 'p', text: 'Pour bénéficier à nouveau du programme, le parrain doit effectuer une nouvelle souscription et régler le prix applicable à cette nouvelle période.' },
      { kind: 'p', text: "Les avantages non utilisés à la fin de la période ne sont pas reportés sur une période ultérieure, sauf accord écrit de l'Organisateur ou disposition légale contraire." },
    ],
  },
  {
    number: 6,
    title: 'Formules cadeau incluses',
    blocks: [
      { kind: 'p', text: 'Au moment de la souscription, le parrain choisit une formule parmi les deux options suivantes.' },
      // Aligné sur le site. Document : « 6.1. Formule A – Découverte des vins ».
      { kind: 'sub', title: '6.1. Formule Découverte' },
      { kind: 'p', text: 'Cette formule comprend :' },
      {
        kind: 'list',
        items: [
          'six bouteilles de découverte issues de la sélection du Château Moncassin ;',
          'une journée de vendanges au Domaine pour une personne ;',
          'un repas pour cette même personne lors de la journée de vendanges.',
        ],
      },
      // Aligné sur le site. Document : « 6.2. Formule B – Découverte et textile ».
      { kind: 'sub', title: '6.2. Formule Domaine' },
      { kind: 'p', text: 'Cette formule comprend :' },
      {
        kind: 'list',
        items: [
          'trois bouteilles de vin du Château Moncassin ;',
          'un tee-shirt Château Moncassin, dans la limite des tailles disponibles ;',
          'une journée de vendanges au Domaine pour une personne ;',
          'un repas pour cette même personne lors de la journée de vendanges.',
        ],
      },
      { kind: 'sub', title: '6.3. Choix de la formule' },
      { kind: 'p', text: 'Le choix de la formule est effectué lors de la souscription.' },
      { kind: 'p', text: "Une fois la commande validée, le choix ne peut être modifié, sauf accord exprès de l'Organisateur ou lorsque les circonstances imposent une solution de remplacement." },
      { kind: 'p', text: 'Les références, millésimes et compositions des assortiments de vins sont déterminés par le Domaine en fonction de ses stocks et de sa sélection.' },
      { kind: 'p', text: "En cas d'indisponibilité d'une référence, l'Organisateur pourra proposer une bouteille de remplacement de valeur et de qualité comparables." },
      { kind: 'p', text: 'Le tee-shirt est fourni dans une taille choisie par le parrain parmi les tailles disponibles au moment de la commande.' },
      { kind: 'p', text: "Les bouteilles et le tee-shirt sont expédiés à l'adresse communiquée par le parrain ou remis au Domaine, selon les modalités proposées lors de la commande." },
      // Aligné sur le site. Document : « […] sont compris dans le prix de 150 € TTC. »
      { kind: 'p', text: "Les frais d'expédition des produits inclus dans la formule sont compris dans le prix de 150 € TTC pour une livraison en France métropolitaine, dans les conditions de l'article 4." },
      { kind: 'p', text: "Les avantages ne peuvent être convertis en espèces ni échangés contre d'autres produits ou services du Domaine, sous réserve des droits légaux du consommateur et des dispositions relatives à l'indisponibilité ou à l'inexécution d'une prestation." },
    ],
  },
  {
    number: 7,
    title: 'Journée de vendanges et repas',
    blocks: [
      { kind: 'p', text: "La journée de vendanges est une expérience de découverte du vignoble et de participation symbolique à l'activité du Château Moncassin." },
      { kind: 'p', text: "Elle est organisée à une date déterminée par le Domaine en fonction du calendrier de récolte, de la maturité des raisins, des conditions météorologiques et des contraintes d'exploitation." },
      { kind: 'p', text: "La participation nécessite une réservation préalable et une confirmation de l'Organisateur." },
      { kind: 'p', text: "Le parrainage comprend la participation d'une personne et un repas pour cette même personne. Toute personne supplémentaire, prestation additionnelle ou dépense personnelle reste à la charge du participant." },
      { kind: 'p', text: "Le Domaine communique au participant les informations pratiques, notamment les horaires, les conditions d'accueil, le programme et les consignes de sécurité." },
      { kind: 'p', text: 'Le participant doit respecter les instructions du personnel et porter une tenue adaptée à une activité de vendanges en extérieur.' },
      { kind: 'p', text: "La journée de vendanges ne garantit pas la réalisation d'une opération viticole particulière, un volume de récolte ou une participation à l'ensemble des travaux du vignoble." },
      { kind: 'p', text: "En cas d'impossibilité d'organiser la journée à la date initialement prévue pour des raisons météorologiques, sanitaires, de sécurité ou d'exploitation, le Domaine pourra proposer une date de remplacement." },
      { kind: 'p', text: 'Si aucune date de remplacement raisonnable ou prestation équivalente ne peut être proposée, les conséquences contractuelles seront déterminées conformément à la réglementation applicable.' },
      { kind: 'p', text: "Les modalités de réservation et la période habituelle des vendanges sont communiquées par le Domaine. Le parrain est invité à réserver suffisamment tôt afin de bénéficier de l'expérience pendant la période de validité de son parrainage." },
    ],
  },
  {
    number: 8,
    title: 'Réductions accordées pendant la période de parrainage',
    blocks: [
      { kind: 'p', text: 'Pendant les douze mois de validité du parrainage, le parrain bénéficie des réductions suivantes :' },
      {
        kind: 'table',
        head: ['Prestation', 'Réduction'],
        rows: [
          ["Chambres d'hôtes et gîtes du Château Moncassin", '10 %'],
          ['Boutique de vins du Domaine, en ligne et physique', '10 %'],
          ['Privatisation des salles ou du Domaine', '5 %'],
        ],
      },
      { kind: 'p', text: 'Ces réductions sont personnelles, nominatives et utilisables pendant la durée de validité du parrainage.' },
      { kind: 'sub', title: "8.1. Réduction sur les chambres d'hôtes et gîtes" },
      { kind: 'p', text: "Le parrain bénéficie d'une réduction de 10 % sur les réservations de chambres d'hôtes et de gîtes effectuées directement auprès du Château Moncassin." },
      { kind: 'p', text: 'Cette réduction est soumise aux disponibilités du Domaine et aux conditions de réservation applicables.' },
      { kind: 'p', text: "Le parrain doit être le titulaire de la réservation et, sauf accord exprès de l'Organisateur, le bénéficiaire effectif du séjour." },
      { kind: 'p', text: "La réduction ne s'applique pas aux réservations effectuées par l'intermédiaire de plateformes tierces." },
      { kind: 'p', text: "Sauf indication contraire communiquée lors de la réservation, elle porte sur le prix de l'hébergement, hors taxes, options, prestations additionnelles et frais qui ne sont pas expressément inclus dans ce prix." },
      { kind: 'p', text: "La réservation doit être effectuée et confirmée pendant la période de validité du parrainage. Le séjour peut avoir lieu à une date ultérieure si cette possibilité est expressément confirmée par le Domaine avant l'expiration de l'abonnement." },
      { kind: 'sub', title: '8.2. Réduction sur la boutique de vins' },
      { kind: 'p', text: "Le parrain bénéficie d'une réduction de 10 % sur les achats de vins proposés dans la boutique physique du Château Moncassin et dans sa boutique en ligne." },
      { kind: 'p', text: "Pour les achats en ligne, un code promotionnel personnel est communiqué au parrain. Ce code est valable pendant douze mois à compter de la date d'achat du parrainage." },
      { kind: 'p', text: 'Pour les achats en boutique physique, le parrain présente son justificatif de parrainage en cours de validité ou utilise le dispositif de réduction communiqué par le Domaine.' },
      { kind: 'p', text: "La réduction est réservée aux vins commercialisés par le Domaine. Elle ne s'applique pas aux frais de livraison, aux cartes cadeaux ou aux produits expressément exclus lors de leur présentation." },
      { kind: 'p', text: "Sauf mention contraire affichée par le Domaine, la réduction n'est pas cumulable avec d'autres promotions, remises ou codes promotionnels." },
      { kind: 'p', text: 'Le code ne peut être vendu, transféré ou mis à la disposition de tiers.' },
      { kind: 'sub', title: '8.3. Réduction sur les privatisations' },
      { kind: 'p', text: "Le parrain bénéficie d'une réduction de 5 % sur les prestations de privatisation des salles ou du Domaine proposées directement par l'Organisateur." },
      { kind: 'p', text: "Toute demande de privatisation doit faire l'objet d'un devis et d'une confirmation écrite." },
      { kind: 'p', text: "La réduction s'applique au montant éligible de la prestation de privatisation, selon les conditions indiquées sur le devis." },
      { kind: 'p', text: "Elle ne s'applique pas aux frais, options, prestations extérieures ou services expressément exclus du devis." },
      { kind: 'p', text: "La réduction ne garantit ni la disponibilité d'une salle, ni celle du Domaine à une date donnée." },
      { kind: 'sub', title: '8.4. Conditions communes aux réductions' },
      { kind: 'p', text: 'Les réductions ne sont pas convertibles en espèces et ne donnent lieu à aucun remboursement.' },
      { kind: 'p', text: "Elles ne sont pas cumulables avec d'autres avantages ou offres promotionnelles, sauf accord exprès de l'Organisateur." },
      { kind: 'p', text: "Elles ne s'appliquent pas rétroactivement aux achats ou réservations réalisés avant la souscription." },
      { kind: 'p', text: "Les commandes et réservations demeurent soumises aux conditions générales de vente, de réservation et d'annulation applicables aux prestations concernées." },
    ],
  },
  {
    number: 9,
    title: 'Caractère nominatif et utilisation des avantages',
    blocks: [
      { kind: 'p', text: 'Le parrainage est attaché à la personne ayant souscrit.' },
      { kind: 'p', text: 'Pour bénéficier des réductions sur les hébergements, les privatisations ou les achats en boutique physique, le parrain doit justifier de son identité et de la validité de son abonnement.' },
      { kind: 'p', text: 'Le code promotionnel de la boutique en ligne est personnel. Il ne peut être cédé, vendu, publié sur un site de partage de codes promotionnels ou utilisé par une personne non autorisée.' },
      { kind: 'p', text: "L'Organisateur peut demander un justificatif de souscription en cas de doute raisonnable sur l'identité du bénéficiaire." },
      { kind: 'p', text: "En cas d'utilisation frauduleuse du code ou de tentative de contournement des conditions du programme, l'Organisateur pourra suspendre les avantages concernés après information du parrain, dans les limites prévues par la réglementation applicable." },
    ],
  },
  {
    number: 10,
    title: 'Disponibilités et réservations',
    blocks: [
      { kind: 'p', text: 'Les prestations comprises dans le parrainage et les réductions sont soumises aux disponibilités du Domaine.' },
      { kind: 'p', text: "La souscription ne constitue pas une réservation ferme d'un hébergement, d'une salle, d'une journée de vendanges ou d'une prestation particulière." },
      { kind: 'p', text: 'Le parrain doit effectuer ses demandes dans les délais communiqués par le Domaine et obtenir une confirmation avant de considérer sa réservation comme acquise.' },
      { kind: 'p', text: "Les conditions d'annulation, de modification, d'acompte et de paiement propres aux hébergements et aux privatisations sont précisées au moment de la réservation ou dans le devis correspondant." },
      { kind: 'p', text: "Le Domaine ne garantit pas la disponibilité d'une prestation à une date particulière." },
    ],
  },
  {
    number: 11,
    title: "Absence de cession, d'échange et de remboursement",
    blocks: [
      { kind: 'p', text: "Le parrainage est personnel et nominatif. Il ne peut être cédé à un tiers ni transféré à une autre personne, sauf accord exprès de l'Organisateur ou disposition légale contraire." },
      { kind: 'p', text: "Les avantages ne peuvent être échangés contre d'autres produits ou services du Château Moncassin ni convertis en espèces." },
      { kind: 'p', text: "Le parrainage et les avantages non utilisés ne sont pas remboursables du seul fait que le parrain ne souhaite pas les utiliser, ne réserve pas de séjour, ne participe pas aux vendanges ou n'utilise pas ses réductions avant leur expiration." },
      { kind: 'p', text: 'Cette disposition ne porte pas atteinte :' },
      {
        kind: 'list',
        items: [
          'au droit légal de rétractation applicable aux contrats conclus à distance ou hors établissement, lorsque ce droit existe ;',
          "aux droits du consommateur en cas de défaut de conformité, d'inexécution ou de manquement de l'Organisateur ;",
          "aux obligations légales de remboursement ou de résolution du contrat lorsque celles-ci s'imposent ;",
          "aux solutions applicables en cas d'annulation ou d'impossibilité d'exécution imputable à l'Organisateur.",
        ],
      },
      { kind: 'p', text: 'Les modalités de rétractation, notamment le délai applicable et les éventuelles exceptions relatives aux prestations de loisirs à date déterminée, sont précisées dans les informations contractuelles remises au souscripteur avant la commande.' },
    ],
  },
  {
    number: 12,
    title: 'Droit de rétractation',
    blocks: [
      { kind: 'p', text: 'Lorsque le parrainage est souscrit à distance ou hors établissement par un consommateur, celui-ci bénéficie, en principe, du droit légal de rétractation prévu par le Code de la consommation, dans les conditions et délais applicables.' },
      { kind: 'p', text: 'Le délai de rétractation est généralement de quatorze jours à compter de la conclusion du contrat de service, sous réserve des règles propres aux prestations incluses et des exceptions prévues par la loi.' },
      { kind: 'p', text: "L'exercice du droit de rétractation s'effectue par une déclaration dénuée d'ambiguïté adressée à l'Organisateur, par courrier ou par e-mail, ou au moyen du formulaire de rétractation mis à disposition lorsque cela est applicable." },
      { kind: 'p', text: "Lorsque le consommateur demande expressément que l'exécution d'une prestation commence avant la fin du délai de rétractation, les conséquences prévues par la réglementation lui sont communiquées avant son accord." },
      { kind: 'p', text: "Le droit de rétractation peut être soumis à des exceptions légales, notamment pour certaines prestations de loisirs devant être fournies à une date ou à une période déterminée. L'application d'une exception doit être vérifiée au regard de la prestation concernée." },
      { kind: 'p', text: "Le fait que les bouteilles ou le tee-shirt aient été expédiés, ou que certains avantages aient été utilisés, ne permet pas à lui seul d'écarter les droits impératifs du consommateur." },
      { kind: 'p', text: 'Les modalités précises de rétractation et le formulaire applicable sont communiqués au souscripteur avant la validation de sa commande.' },
    ],
  },
  {
    number: 13,
    title: "Modification du programme et impossibilité d'exécution",
    blocks: [
      { kind: 'p', text: "L'Organisateur peut adapter les modalités pratiques du programme lorsque cela est nécessaire à son fonctionnement, à la sécurité des participants ou aux contraintes d'exploitation du vignoble." },
      { kind: 'p', text: 'Toute modification substantielle des prestations ou des avantages déjà souscrits est portée à la connaissance du parrain et ne peut porter atteinte aux droits légalement acquis.' },
      { kind: 'p', text: "En cas d'indisponibilité définitive d'un avantage inclus, l'Organisateur pourra proposer une prestation de remplacement équivalente, sous réserve de l'accord du parrain lorsque celui-ci est requis." },
      { kind: 'p', text: "À défaut de solution acceptable, les conséquences contractuelles de l'impossibilité d'exécution sont déterminées conformément au droit applicable." },
    ],
  },
  {
    number: 14,
    title: 'Responsabilité et sécurité',
    blocks: [
      { kind: 'p', text: "Le participant aux vendanges s'engage à respecter les consignes de sécurité, les instructions du personnel et les règles applicables au Domaine." },
      { kind: 'p', text: 'Il doit signaler toute situation susceptible de compromettre sa sécurité ou celle des autres participants.' },
      { kind: 'p', text: "L'Organisateur ne saurait être tenu responsable des conséquences d'un comportement imprudent, du non-respect des consignes ou de la communication d'informations inexactes par le participant, dans les limites prévues par la loi." },
      { kind: 'p', text: "Le parrain est responsable de l'utilisation de ses identifiants et codes promotionnels. Il doit signaler sans délai à l'Organisateur toute utilisation non autorisée dont il a connaissance." },
      { kind: 'p', text: "Aucune stipulation des présentes CGP n'a pour effet d'exclure ou de limiter une responsabilité qui ne peut légalement être exclue ou limitée." },
    ],
  },
  {
    number: 15,
    title: 'Données personnelles',
    blocks: [
      { kind: 'p', text: 'Les informations recueillies lors de la souscription sont nécessaires à la gestion du parrainage, à la délivrance des avantages, aux réservations, à la livraison des produits et à la relation avec le parrain.' },
      { kind: 'p', text: 'Elles sont traitées par la SAS CMEV conformément à la réglementation applicable en matière de protection des données personnelles.' },
      { kind: 'p', text: "Le parrain dispose, selon les conditions prévues par la réglementation, de droits d'accès, de rectification, d'effacement, de limitation et d'opposition, ainsi que du droit de saisir l'autorité de contrôle compétente." },
      { kind: 'p', text: "Les modalités complètes de traitement, les durées de conservation, les destinataires des données et les moyens d'exercice des droits figurent dans la politique de confidentialité du Domaine, accessible à l'adresse suivante : {privacy}." },
      { kind: 'p', text: 'Les communications commerciales sont adressées dans le respect des règles applicables et des choix exprimés par le parrain.' },
    ],
  },
  {
    number: 16,
    title: 'Réclamations et médiation',
    blocks: [
      { kind: 'p', text: 'Toute réclamation concernant le parrainage peut être adressée à :' },
      { kind: 'lines', lines: ['SAS CMEV – Château Moncassin', '133 route du Lac', '47700 Leyritz-Moncassin', 'E-mail : contact@chateaumoncassin.com', 'Téléphone : 06 37 23 79 69'] },
      { kind: 'p', text: "L'Organisateur s'efforcera de rechercher une solution amiable à toute difficulté relative à l'application des présentes CGP." },
      { kind: 'p', text: "Conformément aux dispositions applicables du Code de la consommation, le consommateur peut, après avoir adressé une réclamation écrite à l'Organisateur et en l'absence de résolution amiable, recourir gratuitement au médiateur de la consommation dont les coordonnées doivent être communiquées dans les documents contractuels :" },
      { kind: 'p', text: 'Médiateur de la consommation : {todo}.' },
      { kind: 'p', text: 'Le consommateur peut également recourir aux dispositifs de règlement extrajudiciaire des litiges disponibles conformément à la réglementation applicable.' },
    ],
  },
  {
    number: 17,
    title: 'Droit applicable et litiges',
    blocks: [
      { kind: 'p', text: 'Les présentes CGP sont soumises au droit français.' },
      { kind: 'p', text: 'En cas de litige, les parties rechercheront prioritairement une solution amiable.' },
      { kind: 'p', text: 'À défaut de résolution amiable, le litige pourra être porté devant les juridictions compétentes conformément aux règles légales applicables, notamment celles protégeant les consommateurs.' },
      { kind: 'p', text: 'Aucune disposition des présentes CGP ne prive le consommateur des droits impératifs dont il bénéficie en vertu de la réglementation applicable.' },
    ],
  },
  {
    number: 18,
    title: 'Acceptation et entrée en vigueur',
    blocks: [
      { kind: 'p', text: 'Les présentes CGP sont mises à disposition du parrain avant la validation de sa commande.' },
      { kind: 'p', text: 'La souscription au programme implique leur acceptation, sous réserve des droits légaux du consommateur.' },
      { kind: 'p', text: 'Elles peuvent être conservées sur un support durable et sont applicables à compter de leur date de mise en application.' },
      { kind: 'p', text: "L'Organisateur recommande au parrain de conserver une copie de ses CGP, de sa confirmation de commande et des informations relatives à ses avantages." },
    ],
  },
];
