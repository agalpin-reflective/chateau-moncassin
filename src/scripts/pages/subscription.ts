import { $, $$ } from '../lib/dom';
import { gsap, ScrollTrigger, finePointer, motion } from '../lib/motion';
import { ease } from '../lib/ease';
import { newReference, saveOrder } from '../lib/order';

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
 */
export function initSubscription(): void {
  const form = $<HTMLFormElement>('#form');
  if (!form) return;

  const formules = JSON.parse(form.dataset.formules ?? '{}') as Record<string, FormuleInfo>;
  const countries = JSON.parse(form.dataset.countries ?? '{}') as Record<string, CountryInfo>;
  const api = form.dataset.api ?? '';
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
  const idleLabel = submitLabel.textContent ?? '';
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

  const showAlert = (text: string) => {
    if (!alertBox) return;
    alertBox.textContent = text;
    alertBox.hidden = !text;
    if (text) alertBox.focus();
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
    if (!response.ok || !data?.payment) {
      setBusy(false);
      const refused = String(data?.error?.details?.field ?? '');
      const field = API_FIELDS[refused];
      if (response.status === 400 && refused === 'teeSize') {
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
      setBusy(true, 'Ouverture du paiement sécurisé');
      openPayment({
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
