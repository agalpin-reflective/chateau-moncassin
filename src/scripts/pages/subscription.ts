import { $, $$ } from '../lib/dom';
import { gsap, ScrollTrigger, finePointer, motion } from '../lib/motion';
import { ease } from '../lib/ease';
import { newReference, saveOrder } from '../lib/order';
import { getLenis } from '../core/smooth-scroll';

type Key = 'prenom' | 'nom' | 'pays' | 'adresse' | 'cp' | 'ville' | 'bprenom' | 'bnom' | 'email' | 'age';
interface FormuleInfo {
  label: string;
  summary: string;
  /** Vrai quand la formule comprend le tee shirt : sa taille est alors demandée. */
  tee: boolean;
}
/** Règle du code postal d'un pays livré (`deliveryCountries` dans content.ts). */
interface CountryInfo {
  zipLength: number;
  zipPattern: string;
  zipError: string;
  extraCost: boolean;
  extraCostZip?: string;
}
/** Ce que l'API dit de l'ouverture des souscriptions (`GET /v1/subscriptions`) : le château les ferme à la main, ou un plafond est atteint. */
interface GateState {
  open: boolean;
  reason: 'CLOSED' | 'FULL' | null;
  /** Phrase écrite par le château dans le backoffice, affichée sur la page « Le Cercle est complet ». */
  message: string | null;
}
/** Une étape de l'année de la vigne (`stages` dans content.ts), pour dire ce qui se passe au domaine ce mois ci. */
interface StageInfo {
  from: number;
  to: number;
  when: string;
  title: string;
  text: string;
  works: string[];
}
/** Textes du mode invitation (`invitation` dans content.ts). */
interface InvitationCopy {
  eyebrow: string;
  title: string;
  intro: string;
  banner: string;
  price: string;
  submit: string;
  busy: string;
  errors: Record<string, string>;
}

const MESSAGES = {
  prenom: 'Indiquez votre prénom.',
  nom: 'Indiquez votre nom.',
  adresse: 'Indiquez votre adresse.',
  cpEmpty: 'Indiquez votre code postal.',
  pays: 'Choisissez un pays dans la liste.',
  ville: 'Indiquez votre ville.',
  bprenom: 'Indiquez le prénom de la personne.',
  bnom: 'Indiquez le nom de la personne.',
  emailEmpty: 'Indiquez votre adresse email.',
  emailBad: 'Cette adresse semble incomplète. Exemple : prenom.nom@exemple.fr',
  age: 'Cochez cette case pour confirmer votre majorité et accepter les conditions.',
  taille: 'Choisissez la taille du tee shirt.',
};
/* Même règle que l'API : ni « & » ni « = », qui séparent les champs envoyés à la banque. */
const EMAIL = /^[^\s@&=\x00-\x1f\x7f]+@[^\s@&=\x00-\x1f\x7f]+\.[^\s@&=\x00-\x1f\x7f]{2,}$/;

/** Messages affichés au retour de la page de paiement, ou quand la commande n'a pas pu être ouverte. */
const ALERTS = {
  refuse: "Le paiement a été refusé par la banque. Aucun montant n'a été débité : vous pouvez réessayer, avec une autre carte si besoin.",
  annule: "Le paiement a été annulé. Aucun montant n'a été débité : votre demande reste à valider ci dessous.",
  network: "La commande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.",
  server: "La commande n'a pas pu être ouverte. Réessayez dans un instant.",
};
/** Champ du formulaire correspondant à chaque champ refusé par l'API. */
const API_FIELDS: Record<string, Key> = {
  firstName: 'prenom', lastName: 'nom', email: 'email', addressLine1: 'adresse', zipCode: 'cp', city: 'ville', country: 'pays',
  recipientFirstName: 'bprenom', recipientLastName: 'bnom', acceptTerms: 'age',
};

/**
 * Formulaire de souscription et récapitulatif nominatif (page /souscrire).
 * La formule peut arriver par l'adresse (?formule=domaine) depuis les cartes de l'accueil.
 * Quand le paiement est activé, la validation ouvre une commande auprès de l'API (dépôt chateau-moncassin-api), qui renvoie
 * un formulaire signé : le navigateur l'envoie tel quel à la page de paiement du Crédit Agricole.
 * Sinon le formulaire reste en mode démonstration et rien ne quitte le navigateur.
 *
 * Avec le paiement, la page demande aussi à l'API si les souscriptions sont ouvertes : fermées, la page
 * « Le Cercle est complet » (Complet.astro) prend la place du formulaire. Et un lien d'invitation du château
 * (?invitation=…) ouvre le parrainage sans paiement, dans la formule fixée par l'invitation, même souscriptions fermées.
 */
export function initSubscription(): void {
  const form = $<HTMLFormElement>('#form');
  if (!form) return;

  const formules = JSON.parse(form.dataset.formules ?? '{}') as Record<string, FormuleInfo>;
  const countries = JSON.parse(form.dataset.countries ?? '{}') as Record<string, CountryInfo>;
  const api = form.dataset.api ?? '';
  const section = form.closest<HTMLElement>('.sous');
  const invitationCopy = JSON.parse(form.dataset.invitation ?? '{}') as InvitationCopy;
  const merciUrl = form.dataset.merci ?? '/merci';
  /** Code de l'invitation en cours, une fois vérifiée auprès de l'API. Vide : parcours payant. */
  let invitationCode = '';
  const fields = {
    prenom: $<HTMLInputElement>('#f-prenom', form)!,
    nom: $<HTMLInputElement>('#f-nom', form)!,
    pays: $<HTMLSelectElement>('#f-pays', form)!,
    adresse: $<HTMLInputElement>('#f-adresse', form)!,
    cp: $<HTMLInputElement>('#f-cp', form)!,
    ville: $<HTMLInputElement>('#f-ville', form)!,
    bprenom: $<HTMLInputElement>('#f-bprenom', form)!,
    bnom: $<HTMLInputElement>('#f-bnom', form)!,
    email: $<HTMLInputElement>('#f-email', form)!,
    age: $<HTMLInputElement>('#f-age', form)!,
  };
  const keys = Object.keys(fields) as Key[];
  const dangerIcon = $<HTMLTemplateElement>('#icon-danger')?.innerHTML ?? '';
  const ticketName = $('#t-name');
  const ticketFormule = $('#t-formule');
  const ticketContent = $('#t-content');
  const ticketGiver = $('#t-giver');
  const ticketGiverRow = $('#t-giver-row');
  const ticketSize = $('#t-size');
  const ticketSizeRow = $('#t-size-row');
  const ticketDelivery = $('#t-delivery');
  const teeFields = $('#tee-fields', form);
  const sizeRadios = $$<HTMLInputElement>('input[name="taille"]', form);
  const sizeError = $('#e-taille', form);
  const giftFields = $('#gift-fields', form);
  const messageField = $<HTMLTextAreaElement>('#f-message', form);
  const complement = $<HTMLInputElement>('#f-complement', form);
  const delivery = $<HTMLTextAreaElement>('#f-livraison', form);
  const alertBox = $('#form-alert', form);
  const submitButton = $<HTMLButtonElement>('#f-submit', form)!;
  const submitLabel = $('.btn-label', submitButton)!;
  let idleLabel = submitLabel.textContent ?? '';
  const done = $('#form-done');
  let submitted = false;

  const selected = () => $<HTMLInputElement>('input[name="formule"]:checked', form)?.value ?? 'decouverte';

  const hasTee = () => formules[selected()]?.tee === true;
  const selectedSize = () => sizeRadios.find((radio) => radio.checked)?.value ?? '';
  /* La taille n'est demandée que si la formule choisie comprend le tee shirt. */
  const sizeErrorText = () => (hasTee() && !selectedSize() ? MESSAGES.taille : '');

  const isGift = () => $<HTMLInputElement>('input[name="pour"]:checked', form)?.value === 'cadeau';
  const fullName = (first: HTMLInputElement, last: HTMLInputElement) => `${first.value.trim()} ${last.value.trim()}`.trim();

  const errorFor = (key: Key): string => {
    if (key === 'age') return fields.age.checked ? '' : MESSAGES.age;
    if ((key === 'bprenom' || key === 'bnom') && !isGift()) return '';
    const value = fields[key].value.trim();
    if (key === 'email') {
      if (!value) return MESSAGES.emailEmpty;
      return EMAIL.test(value) ? '' : MESSAGES.emailBad;
    }
    /* Le pays est une liste fermée : toute autre valeur est refusée, ici comme par l'API. */
    if (key === 'pays') return countries[value] ? '' : MESSAGES.pays;
    if (key === 'cp') {
      if (!value) return MESSAGES.cpEmpty;
      const country = countries[fields.pays.value];
      /* Sans pays reconnu, c'est le champ pays qui porte l'erreur. */
      if (!country) return '';
      return new RegExp(country.zipPattern).test(value) ? '' : country.zipError;
    }
    return value ? '' : MESSAGES[key];
  };

  const showError = (key: Key, message: string) => {
    const el = $(`#e-${key}`);
    if (!el) return;
    if (message) {
      el.innerHTML = dangerIcon;
      const text = document.createElement('span');
      text.textContent = message;
      el.appendChild(text);
      el.hidden = false;
      fields[key].setAttribute('aria-invalid', 'true');
    } else {
      el.hidden = true;
      el.textContent = '';
      fields[key].removeAttribute('aria-invalid');
    }
  };

  const showSizeError = (message: string) => {
    if (!sizeError) return;
    if (message) {
      sizeError.innerHTML = dangerIcon;
      const text = document.createElement('span');
      text.textContent = message;
      sizeError.appendChild(text);
    } else {
      sizeError.textContent = '';
    }
    sizeError.hidden = !message;
  };

  const updateSize = () => {
    const size = selectedSize();
    if (ticketSize) {
      ticketSize.textContent = size ? `Taille ${size}` : 'Taille à choisir';
      ticketSize.classList.toggle('is-empty', !size);
    }
    if (size) showSizeError('');
  };

  /* Le ticket porte le nom qui figurera sur le certificat : l'acheteur, ou la personne à qui il offre le parrainage. */
  const updateName = () => {
    const gift = isGift();
    const buyer = fullName(fields.prenom, fields.nom);
    const name = gift ? fullName(fields.bprenom, fields.bnom) : buyer;
    if (ticketName) {
      ticketName.textContent = name || (gift ? 'Son nom' : 'Votre nom');
      ticketName.classList.toggle('is-empty', !name);
    }
    if (ticketGiverRow) ticketGiverRow.hidden = !gift;
    if (ticketGiver) ticketGiver.textContent = buyer || 'Votre nom';
  };

  const setGift = (gift: boolean) => {
    const radio = $<HTMLInputElement>(gift ? '#f-pour-cadeau' : '#f-pour-moi', form);
    if (radio && !radio.checked) radio.checked = true;
    if (giftFields) giftFields.hidden = !gift;
    if (!gift) (['bprenom', 'bnom'] as Key[]).forEach((key) => showError(key, ''));
    updateName();
    if (motion) ScrollTrigger.refresh();
  };

  const setFormule = (id: string, animate = true) => {
    const info = formules[id];
    if (!info) return;
    const radio = $<HTMLInputElement>(`#f-${id}`, form);
    if (radio && !radio.checked) radio.checked = true;
    if (ticketFormule) ticketFormule.textContent = info.label;
    if (ticketContent) ticketContent.textContent = info.summary;
    if (teeFields) teeFields.hidden = !info.tee;
    if (ticketSizeRow) ticketSizeRow.hidden = !info.tee;
    if (!info.tee) showSizeError('');
    if (motion && animate) ScrollTrigger.refresh();
    if (motion && animate) gsap.fromTo([ticketFormule, ticketContent], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, ease, stagger: 0.06 });
  };

  /* La validation au départ du champ n'intervient qu'après une première tentative d'envoi :
     un message qui apparaît pendant le clic décalerait le bouton sous le pointeur. */
  keys.forEach((key) => {
    const field = fields[key];
    field.addEventListener(key === 'age' ? 'change' : 'blur', () => {
      if (submitted || key === 'age') showError(key, errorFor(key));
    });
    field.addEventListener('input', () => {
      if (submitted) showError(key, errorFor(key));
    });
  });
  [fields.prenom, fields.nom, fields.bprenom, fields.bnom].forEach((field) => field.addEventListener('input', updateName));
  /* Le récapitulatif dit si l'adresse saisie entraîne des frais de livraison supplémentaires (Belgique, Luxembourg, outre mer). */
  const updateDelivery = () => {
    const country = countries[fields.pays.value];
    const zip = fields.cp.value.trim();
    const extra = Boolean(country && (country.extraCost || (country.extraCostZip && new RegExp(country.extraCostZip).test(zip))));
    if (ticketDelivery) ticketDelivery.textContent = (extra ? ticketDelivery.dataset.extra : ticketDelivery.dataset.included) ?? '';
  };
  fields.cp.addEventListener('input', updateDelivery);
  /* Le code postal suit le pays : sa longueur, puis sa règle si une erreur est déjà affichée. */
  const updateCountry = () => {
    const country = countries[fields.pays.value];
    if (country) fields.cp.maxLength = country.zipLength;
    updateDelivery();
    if (submitted) (['pays', 'cp'] as Key[]).forEach((key) => showError(key, errorFor(key)));
  };
  fields.pays.addEventListener('change', updateCountry);
  $$<HTMLInputElement>('input[name="pour"]', form).forEach((radio) => radio.addEventListener('change', () => setGift(radio.value === 'cadeau')));
  $$<HTMLInputElement>('input[name="formule"]', form).forEach((radio) => radio.addEventListener('change', () => setFormule(radio.value)));
  sizeRadios.forEach((radio) => radio.addEventListener('change', updateSize));
  /* Formule choisie sur l'accueil, ou conservée par le navigateur au retour sur la page. */
  const params = new URLSearchParams(location.search);
  setFormule(params.get('formule') ?? selected(), false);
  setGift(params.get('pour') === 'cadeau' || isGift());
  /* Taille et pays conservés par le navigateur au retour sur la page. */
  updateSize();
  updateCountry();

  const setBusy = (busy: boolean, label = idleLabel) => {
    submitButton.disabled = busy;
    if (busy) submitButton.setAttribute('aria-busy', 'true');
    else submitButton.removeAttribute('aria-busy');
    submitLabel.textContent = label;
  };

  /* `focus` : faux pour un message posé au chargement, qui ne doit pas déplacer le curseur de la personne. */
  const showAlert = (text: string, focus = true) => {
    if (!alertBox) return;
    alertBox.textContent = text;
    alertBox.hidden = !text;
    if (text && focus) alertBox.focus();
  };

  /** L'étape de l'année de la vigne du mois en cours. L'année du vignoble commence en novembre : novembre vaut 0, octobre 11. */
  const showCurrentStage = (closed: HTMLElement) => {
    const box = $('#complet-now', closed);
    const all = JSON.parse(box?.dataset.stages ?? '[]') as StageInfo[];
    const month = (new Date().getMonth() + 2) % 12;
    const stage = all.find((candidate) => month >= candidate.from && month < candidate.to);
    if (!box || !stage) return;
    const set = (id: string, text: string) => {
      const el = $(`#${id}`, box);
      if (el) el.textContent = text;
    };
    set('now-when', stage.when);
    set('now-title', stage.title);
    set('now-text', stage.text);
    $('#now-works', box)?.replaceChildren(
      ...stage.works.map((work) => {
        const item = document.createElement('li');
        item.textContent = work;
        return item;
      }),
    );
  };

  /**
   * Souscriptions fermées par le château : la page « Le Cercle est complet » prend la place du formulaire.
   * `notice` : ce qu'il reste à dire à la personne (une invitation qui ne vaut plus). `focus` : la fermeture
   * est apprise après un envoi, la page remonte à son titre.
   */
  const showClosed = (message: string | null, { notice = '', focus = false } = {}) => {
    const closed = $('#complet');
    if (!closed || !section) return;
    section.hidden = true;
    const box = $('#complet-message', closed);
    const text = $('#complet-message-text', closed);
    if (box && text) {
      text.textContent = message ?? '';
      box.hidden = !message;
    }
    const alert = $('#complet-alert', closed);
    if (alert) {
      alert.textContent = notice;
      alert.hidden = !notice;
    }
    showCurrentStage(closed);
    closed.hidden = false;
    if (closed.dataset.pageTitle) document.title = closed.dataset.pageTitle;
    if (focus) {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      $('#complet-title', closed)?.focus({ preventScroll: true });
    }
    if (motion) {
      /* Opacité seule, sans masquer : le titre vient peut être de recevoir le curseur, et un élément masqué le perdrait. */
      gsap.fromTo($$('.complet-copy > *, .complet-media', closed), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease, stagger: 0.06, clearProps: 'transform,opacity' });
      ScrollTrigger.refresh();
    }
  };

  /**
   * Demande à l'API si les souscriptions sont ouvertes, et affiche la page « complet » sinon. Rend vrai quand le formulaire reste.
   * Sans réponse, il reste : l'API refuserait de toute façon la commande.
   */
  const checkGate = async (options: { notice?: string; focus?: boolean } = {}): Promise<boolean> => {
    try {
      const response = await fetch(`${api}/v1/subscriptions`, { headers: { Accept: 'application/json' } });
      if (!response.ok) return true;
      const state = (await response.json()) as GateState;
      if (state.open) return true;
      showClosed(state.message, options);
      return false;
    } catch {
      return true;
    }
  };

  const invitationError = (reason: unknown, status: number) =>
    invitationCopy.errors[String(reason ?? '')] ?? (status === 404 ? invitationCopy.errors.unknown : invitationCopy.errors.unreachable);

  /** Passe le formulaire en mode invitation : la formule est celle du château, offerte, et rien n'est à payer. */
  const enterInvitation = (code: string, formule: { id: string; label: string }) => {
    invitationCode = code;
    setFormule(formule.id, false);
    const set = (selector: string, text: string) => {
      const el = $(selector);
      if (el) el.textContent = text;
    };
    const show = (selector: string, visible: boolean) => {
      const el = $(selector);
      if (el) el.hidden = !visible;
    };
    show('#formule-fields', false);
    set('#invite-text', invitationCopy.banner.replace('{formule}', formule.label));
    show('#invite', true);
    set('#sous-eyebrow', invitationCopy.eyebrow);
    set('#sous-title', invitationCopy.title);
    set('#sous-intro', invitationCopy.intro);
    set('#t-price', invitationCopy.price);
    show('#note-payment', false);
    show('#note-invitation', true);
    idleLabel = invitationCopy.submit;
    submitLabel.textContent = idleLabel;
    if (motion) ScrollTrigger.refresh();
  };

  /**
   * Vérifie le lien d'invitation auprès de l'API. S'il ne vaut plus, la page redevient celle de tout le monde,
   * avec l'explication. S'il n'a pas pu être vérifié, l'envoi est bloqué : une personne invitée ne doit pas payer par mégarde.
   * Seuls 404 (inconnu) et 410 (utilisé, expiré, annulé) sont un refus : toute autre réponse, limite de débit ou panne, laisse le doute.
   */
  const loadInvitation = async (code: string): Promise<void> => {
    const unverified = () => {
      showAlert(invitationCopy.errors.unreachable, false);
      submitButton.disabled = true;
    };
    let response: Response;
    try {
      response = await fetch(`${api}/v1/invitations/${encodeURIComponent(code)}`, { headers: { Accept: 'application/json' } });
    } catch {
      return unverified();
    }
    const data = await response.json().catch(() => null);
    if (response.ok && data?.formule && formules[data.formule.id]) {
      enterInvitation(code, data.formule);
      return;
    }
    if (response.status !== 404 && response.status !== 410) return unverified();
    const notice = invitationError(data?.error?.reason, response.status);
    if (await checkGate({ notice })) showAlert(notice, false);
  };

  /**
   * Ouvre la commande auprès de l'API, puis envoie à la banque le formulaire signé qu'elle renvoie.
   * Le montant et la signature viennent du serveur : rien de ce que le navigateur envoie ne peut changer le prix.
   */
  const openPayment = async (body: Record<string, unknown>) => {
    let response: Response;
    try {
      response = await fetch(`${api}/v1/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    } catch {
      setBusy(false);
      showAlert(ALERTS.network);
      return;
    }
    const data = await response.json().catch(() => null);
    /* Invitation : la commande est confirmée sans paiement, la page du certificat s'ouvre aussitôt. Seuls la référence et le jeton sont repris du lien renvoyé. */
    if (response.ok && invitationCode && typeof data?.certificateUrl === 'string') {
      location.assign(`${merciUrl}${new URL(data.certificateUrl, location.href).search}`);
      return;
    }
    if (!response.ok || !data?.payment) {
      setBusy(false);
      const reason = String(data?.error?.reason ?? '');
      const refused = String(data?.error?.details?.field ?? '');
      const field = API_FIELDS[refused];
      if (reason === 'SUBSCRIPTIONS_CLOSED') {
        /* Le château a fermé les souscriptions depuis l'ouverture de la page. */
        if (await checkGate({ focus: true })) showAlert(ALERTS.server);
      } else if (invitationCode && (reason.startsWith('INVITATION_') || response.status === 404)) {
        showAlert(invitationError(reason, response.status));
      } else if (response.status === 400 && refused === 'teeSize') {
        showSizeError(MESSAGES.taille);
        sizeRadios[0]?.focus();
      } else if (response.status === 400 && field) {
        showError(field, errorFor(field) || data.error.message);
        fields[field].focus();
      } else {
        showAlert(ALERTS.server);
      }
      return;
    }
    const payment = data.payment as { url: string; fields: { name: string; value: string }[] };
    const bankForm = document.createElement('form');
    bankForm.method = 'POST';
    bankForm.action = payment.url;
    bankForm.acceptCharset = 'UTF-8';
    bankForm.hidden = true;
    payment.fields.forEach(({ name, value }) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      bankForm.appendChild(input);
    });
    document.body.appendChild(bankForm);
    bankForm.submit();
  };

  const returned = params.get('paiement');
  if (returned === 'refuse' || returned === 'annule') showAlert(ALERTS[returned]);

  /*
   * Avec le paiement branché, le formulaire attend d'être montré (attribut `data-gate`, voir souscription.css) :
   * d'abord savoir si la personne vient avec une invitation, ou si les souscriptions sont fermées.
   */
  const reveal = () => section?.removeAttribute('data-gate');
  const invited = params.get('invitation') ?? '';
  if (!api) reveal();
  else if (invited) void loadInvitation(invited).finally(reveal);
  else void checkGate().finally(reveal);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitted = true;
    let firstInvalid: HTMLElement | null = null;
    /* La taille vient avant les coordonnées dans le formulaire : elle est contrôlée la première, pour que le curseur aille au premier champ à corriger. */
    const sizeMessage = sizeErrorText();
    showSizeError(sizeMessage);
    if (sizeMessage) firstInvalid = sizeRadios[0] ?? null;
    keys.forEach((key) => {
      const message = errorFor(key);
      showError(key, message);
      if (message && !firstInvalid) firstInvalid = fields[key];
    });
    if (firstInvalid) {
      (firstInvalid as HTMLElement).focus();
      return;
    }

    const formule = selected();
    const gift = isGift();
    const buyer = fullName(fields.prenom, fields.nom);
    showAlert('');

    if (api) {
      setBusy(true, invitationCode ? invitationCopy.busy : 'Ouverture du paiement sécurisé');
      openPayment({
        ...(invitationCode ? { invitation: invitationCode } : {}),
        formule,
        firstName: fields.prenom.value.trim(),
        lastName: fields.nom.value.trim(),
        email: fields.email.value.trim(),
        addressLine1: fields.adresse.value.trim(),
        addressLine2: complement?.value.trim() ?? '',
        zipCode: fields.cp.value.trim(),
        city: fields.ville.value.trim(),
        country: fields.pays.value,
        isGift: gift,
        recipientFirstName: fields.bprenom.value.trim(),
        recipientLastName: fields.bnom.value.trim(),
        giftMessage: messageField?.value.trim() ?? '',
        deliveryAddress: delivery?.value.trim() ?? '',
        teeSize: hasTee() ? selectedSize() : '',
        acceptTerms: fields.age.checked,
      });
      return;
    }

    /* Mode démonstration : la souscription reste dans le navigateur, où la page du certificat la relit. */
    saveOrder({
      buyer,
      gift,
      recipient: gift ? fullName(fields.bprenom, fields.bnom) : buyer,
      message: gift ? (messageField?.value.trim() ?? '') : '',
      formule,
      date: new Date().toISOString(),
      reference: newReference(),
    });

    const skeleton = $('#form-skel');
    setBusy(true, 'Préparation du récapitulatif');
    if (skeleton) skeleton.hidden = false;
    window.setTimeout(() => {
      if (skeleton) skeleton.hidden = true;
      setBusy(false);
      form.hidden = true;
      if (!done) return;
      const title = $('#done-title', done);
      if (title) title.textContent = `Votre récapitulatif est prêt, ${fields.prenom.value.trim()}`;
      done.hidden = false;
      done.focus();
      if (motion) {
        gsap.fromTo(done, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease });
        ScrollTrigger.refresh();
      }
    }, 900);
  });

  /* Retour depuis la page de paiement avec le bouton Précédent : le bouton redevient actif. */
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) setBusy(false);
  });

  $('#form-edit')?.addEventListener('click', () => {
    if (done) done.hidden = true;
    form.hidden = false;
    fields.prenom.focus();
    if (motion) ScrollTrigger.refresh();
  });

  /* Le récapitulatif s'incline légèrement sous le pointeur, comme un carton d'invitation. */
  const wrap = $('.ticket-wrap');
  const ticket = $('#ticket');
  if (motion && finePointer && wrap && ticket) {
    const rx = gsap.quickTo(ticket, 'rotationX', { duration: 0.9, ease });
    const ry = gsap.quickTo(ticket, 'rotationY', { duration: 0.9, ease });
    wrap.addEventListener('pointermove', (e) => {
      const r = wrap.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    });
    const reset = () => {
      rx(0);
      ry(0);
    };
    wrap.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
  }
}
