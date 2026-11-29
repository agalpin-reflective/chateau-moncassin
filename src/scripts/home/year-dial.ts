import { $, $$ } from '../lib/dom';
import { gsap, ScrollTrigger, motion } from '../lib/motion';
import { createVine } from './vine';

const CENTER = 300;
const RADIUS = 236;
/** Fin de la course pilotée par le défilement, en part d'année : mi septembre, en pleines vendanges. */
const SCROLL_END = 10.5 / 12;

/**
 * Cadran des douze mois de la vigne. La section défile comme les autres, sans épinglage : pendant qu'elle traverse l'écran,
 * le défilement fait avancer l'aiguille de novembre aux vendanges. Un curseur permet de parcourir soi même les douze mois ;
 * dès qu'on y touche, il prend la main et le défilement ne pilote plus rien.
 * Sans script ou en mouvement réduit, le curseur reste masqué et toutes les étapes sont listées.
 */
export function initYearDial(): void {
  const section = $('#annee');
  const progress = $<SVGCircleElement>('.dial .progress');
  if (!section || !progress) return;
  const heads = $$<SVGCircleElement>('.dial .head circle');
  const labels = $$<SVGTextElement>('.dial .mlabel');
  const stages = $$('.stage', section);
  const titles = stages.map((s) => $('h3', s)?.textContent ?? '');
  const num = $('#dial-num');
  const kicker = $('#dial-kicker');
  const rangeWrap = $('.dial-range', section);
  const range = $<HTMLInputElement>('#dial-range');
  const marks = $$('.dial-months li', section);
  const bounds = stages.map((s) => Number(s.dataset.to));
  const months = JSON.parse(section.dataset.months ?? '[]') as string[];
  const names = JSON.parse(section.dataset.monthNames ?? '[]') as string[];
  const vine = createVine(section);
  let current = -1;
  /** Vrai dès que l'utilisateur a déplacé le curseur : le défilement ne pilote plus le cadran. */
  let manual = false;
  let spoken = '';

  const set = (value: number) => {
    const p = Math.min(1, Math.max(0, value));
    progress.style.strokeDashoffset = String(1 - p);
    const a = ((-90 + p * 360) * Math.PI) / 180;
    const x = (CENTER + RADIUS * Math.cos(a)).toFixed(2);
    const y = (CENTER + RADIUS * Math.sin(a)).toFixed(2);
    heads.forEach((c) => {
      c.setAttribute('cx', x);
      c.setAttribute('cy', y);
    });
    const month = p * 12;
    const monthIndex = Math.min(11, Math.floor(month));
    const label = months[monthIndex];
    if (num && label && num.textContent !== label) num.textContent = label;
    labels.forEach((l, i) => l.classList.toggle('is-on', i < month));
    marks.forEach((m, i) => m.classList.toggle('is-on', i < month));
    vine?.seek(month);
    let index = stages.length - 1;
    for (let i = 0; i < bounds.length; i++) {
      if (month < bounds[i]) {
        index = i;
        break;
      }
    }
    if (index !== current) {
      current = index;
      stages.forEach((s, i) => s.classList.toggle('is-active', i === index));
    }
    if (range) {
      /* Tant que le défilement pilote, le curseur suit l'aiguille ; ensuite c'est l'utilisateur qui le place. */
      if (!manual) range.value = String(month);
      range.style.setProperty('--p', String(Number(range.value) / 12));
      const text = `${names[monthIndex] ?? label} : ${titles[index]}`;
      if (text !== spoken) {
        spoken = text;
        range.setAttribute('aria-valuetext', text);
      }
    }
  };

  if (!motion || !range || !rangeWrap) {
    if (kicker) kicker.textContent = 'Parrainage';
    set(1);
    if (num) num.textContent = '12';
    stages.forEach((s) => s.classList.add('is-active'));
    vine?.ripe();
    return;
  }

  section.classList.add('is-live');
  rangeWrap.hidden = false;
  if (kicker) kicker.textContent = 'Mois';
  set(0);

  let target = 0;
  let value = 0;
  const trigger = ScrollTrigger.create({
    trigger: $('.dial-wrap', section) ?? section,
    start: 'top 85%',
    end: 'center 45%',
    onUpdate: (self) => {
      if (!manual) target = self.progress * SCROLL_END;
    },
  });
  range.addEventListener('input', () => {
    if (!manual) {
      manual = true;
      trigger.kill();
    }
    target = Number(range.value) / 12;
  });
  /* L'aiguille rattrape sa cible en douceur : un peu plus vite sous le doigt qu'au défilement. */
  gsap.ticker.add(() => {
    if (Math.abs(target - value) < 0.0004) {
      if (value !== target) {
        value = target;
        set(value);
      }
      return;
    }
    value += (target - value) * (manual ? 0.24 : 0.14);
    set(value);
  });
}
