/* Generador local. La biografía de @melos.vegan publica este WhatsApp para entregas. */
(() => {
  'use strict';

  const deliveryChat = 'https://wa.me/527205916652';
  const instagramProfile = 'https://www.instagram.com/melos.vegan/';

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function field(label, control) {
    const wrapper = makeElement('label', 'message-field');
    wrapper.append(makeElement('span', '', label), control);
    return wrapper;
  }

  function channelLink(text, url) {
    const link = makeElement('a', '', text);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function createDraft(cityName, intent, dishName) {
    const greeting = '¡Hola, Melo’s! ';
    if (intent === 'visita') {
      return greeting + 'Quiero visitar su sucursal de ' + cityName + '. ¿Me confirman su horario de hoy? ¡Gracias!';
    }
    if (intent === 'carta') {
      if (dishName) {
        return greeting + '¿Tienen ' + dishName + ' en su sucursal de ' + cityName + ' hoy? Me gustaría conocer el precio. ¡Gracias!';
      }
      return greeting + '¿Me comparten la carta actual de su sucursal de ' + cityName + '? ¡Gracias!';
    }
    const craving = dishName ? ' Se me antoja ' + dishName + '.' : '';
    return greeting + 'Quiero pedir a domicilio de la sucursal de ' + cityName + '.' + craving + ' ¿Me ayudan a revisar si entregan en mi colonia?';
  }

  function mountGenerator(mount, city, dishNames = []) {
    const form = makeElement('form', 'message-form');
    form.setAttribute('aria-label', 'Generador de mensajes para Melo’s ' + city.name);
    form.addEventListener('submit', event => event.preventDefault());

    const fields = makeElement('div', 'message-fields');
    const intent = document.createElement('select');
    intent.add(new Option('Pedir a domicilio', 'entrega'));
    intent.add(new Option('Preguntar por la carta', 'carta'));
    intent.add(new Option('Planear mi visita', 'visita'));

    const dish = document.createElement('select');
    dish.add(new Option('Sin elegir', ''));
    for (const name of new Set(dishNames)) {
      if (name) dish.add(new Option(name, name));
    }
    const dishField = field('Mi antojo (opcional)', dish);
    fields.append(field('¿Qué te gustaría hacer?', intent), dishField);

    const draft = document.createElement('textarea');
    draft.rows = 4;
    draft.maxLength = 1600;
    const actions = makeElement('div', 'message-actions');
    const whatsapp = channelLink('Abrir WhatsApp', deliveryChat);
    const instagram = channelLink('Abrir Instagram', instagramProfile);
    const copy = makeElement('button', '', 'Copiar mensaje');
    copy.type = 'button';
    const hint = makeElement('p', 'message-hint');
    const status = makeElement('p', 'message-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    const drafts = new Map();
    let currentChoice;
    let revision = 0;

    function syncLinks() {
      const message = draft.value.trim();
      copy.disabled = !message;
      whatsapp.hidden = intent.value !== 'entrega' || !message;
      whatsapp.href = deliveryChat + '?text=' + encodeURIComponent(message);
      instagram.hidden = intent.value === 'entrega';
      status.textContent = '';
      revision++;
    }

    function updateDraft() {
      const canPickDish = intent.value !== 'visita' && dish.length > 1;
      const dishName = canPickDish ? dish.value : '';
      dishField.hidden = !canPickDish;
      const next = JSON.stringify([intent.value, dishName]);
      if (currentChoice !== undefined) drafts.set(currentChoice, draft.value);
      currentChoice = next;
      draft.value = drafts.get(next) ?? createDraft(city.name, intent.value, dishName);
      hint.textContent = intent.value === 'entrega'
        ? 'El WhatsApp de entregas de Melo’s se abrirá con tu mensaje listo para revisar.'
        : 'Copia tu mensaje y pégalo en un mensaje directo a @melos.vegan.';
      syncLinks();
    }

    async function copyDraft() {
      const message = draft.value;
      const requestedRevision = revision;
      try {
        await navigator.clipboard.writeText(message);
        if (revision === requestedRevision) status.textContent = 'Mensaje copiado.';
      } catch {
        if (revision !== requestedRevision) return;
        draft.focus();
        draft.select();
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch {
          // Se conserva la selección para el menú de copia nativo.
        }
        status.textContent = copied
          ? 'Mensaje copiado.'
          : 'Tu texto está seleccionado. Usa la opción Copiar de tu dispositivo.';
      }
    }

    form.addEventListener('melos:consulta', event => {
      const choice = typeof event.detail === 'string' ? {intent: event.detail} : event.detail;
      if (!choice || !['visita', 'carta', 'entrega'].includes(choice.intent)) return;
      if (choice.dish !== undefined) {
        if (!dishNames.includes(choice.dish)) return;
        dish.value = choice.dish;
      }
      intent.value = choice.intent;
      updateDraft();
    });
    draft.addEventListener('input', syncLinks);
    intent.addEventListener('change', updateDraft);
    dish.addEventListener('change', updateDraft);
    copy.addEventListener('click', copyDraft);
    actions.append(whatsapp, instagram, copy);
    const postcard = makeElement('div', 'message-postcard');
    const recipient = makeElement('p', 'message-recipient', 'Para Melo’s · ' + city.name);
    postcard.append(recipient, field('Tu recadito · puedes editarlo', draft));
    form.append(fields, postcard, hint, actions, status);
    mount.replaceChildren(form);
    updateDraft();
  }

  window.melosMensaje = mountGenerator;
})();
