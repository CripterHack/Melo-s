/* Los recaditos se preparan en el dispositivo. El WhatsApp de la biografía es para entregas. */
(() => {
  'use strict';

  const deliveryChat = 'https://wa.me/527205916652';
  const instagramChat = 'https://ig.me/m/melos.vegan';
  const instagramProfile = 'https://www.instagram.com/melos.vegan/';
  const intents = new Map([
    ['entrega', 'Pedir a domicilio'],
    ['carta', 'Preguntar por la carta'],
    ['visita', 'Planear mi visita'],
    ['catering', 'Preguntar por catering'],
    ['personalizado', 'Consultar un servicio a la medida'],
    ['comentario', 'Contarles cómo me fue']
  ]);
  const dateFormat = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const sessions = new Map();
  let pendingIntent;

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
    const hello = '¡Hola, Melo’s ' + cityName + '! ';
    switch (intent) {
      case 'visita':
        return hello + 'Quiero pasar a comer. ¿Me confirman su horario de hoy?';
      case 'carta':
        return hello + (dishName
          ? '¿Tienen ' + dishName + ' hoy? ¿Me pasan el precio?'
          : '¿Me comparten la carta actual de la sucursal?');
      case 'catering':
        return hello + 'Estoy organizando una reunión. ¿Podemos platicar sobre opciones de catering vegano y una cotización?';
      case 'personalizado':
        return hello + 'Tengo una idea para un servicio a la medida. ¿Me ayudan a ver qué se puede armar?';
      case 'comentario':
        return hello + 'Pasé por la sucursal y quería contarles cómo me fue.';
      default:
        return hello + (dishName ? 'Quisiera pedir ' + dishName + ' a domicilio.' : 'Quiero pedir a domicilio.') +
          ' ¿Me ayudan a revisar si entregan en mi colonia?';
    }
  }

  // Al cambiar un dato sólo se actualiza su renglón. El resto sigue siendo texto libre.
  function updateLine(message, label, value) {
    const prefix = label + ' · ';
    const lines = message.split('\n');
    const index = lines.findIndex(line => line.startsWith(prefix));
    if (index === -1) return value ? [message, prefix + value].filter(Boolean).join('\n') : message;
    if (value) lines[index] = prefix + value;
    else lines.splice(index, 1);
    return lines.join('\n');
  }

  function mountGenerator(mount, city, dishNames = []) {
    if (!sessions.has(city.key)) {
      sessions.set(city.key, {intent: 'entrega', dish: '', drafts: new Map(), plans: {catering: {}, personalizado: {}}});
    }
    const session = sessions.get(city.key);
    const form = makeElement('form', 'message-form');
    form.setAttribute('aria-label', 'Recadito para Melo’s ' + city.name);
    form.addEventListener('submit', event => event.preventDefault());

    const fields = makeElement('div', 'message-fields');
    const intent = document.createElement('select');
    intent.name = 'motivo';
    for (const [value, label] of intents) intent.add(new Option(label, value));

    const dish = document.createElement('select');
    dish.name = 'platillo';
    dish.add(new Option('Sin elegir', ''));
    for (const name of new Set(dishNames)) {
      if (name) dish.add(new Option(name, name));
    }
    const dishField = field('Mi antojo (opcional)', dish);
    const plan = makeElement('fieldset', 'message-plan');
    plan.append(makeElement('legend', '', 'Detalles del plan (opcionales)'));

    const date = document.createElement('input');
    date.type = 'date';
    date.name = 'fecha';
    const people = document.createElement('input');
    people.type = 'number';
    people.name = 'personas';
    people.min = '1';
    people.step = '1';
    people.inputMode = 'numeric';
    const idea = document.createElement('input');
    idea.type = 'text';
    idea.name = 'idea';
    const error = makeElement('p', 'message-error', 'Escribe un número entero mayor que cero o deja este campo vacío.');
    error.id = 'aviso-personas-' + city.key;
    people.setAttribute('aria-describedby', error.id);
    const planFields = makeElement('div', 'message-plan-fields');
    planFields.append(field('¿Para cuándo?', date), field('¿Cuántas personas?', people), error, field('¿Qué tienes en mente?', idea));
    plan.append(planFields);
    fields.append(field('¿Qué te trae por aquí?', intent), dishField, plan);

    const draft = document.createElement('textarea');
    draft.rows = 6;
    draft.name = 'recadito';
    draft.maxLength = 1600;
    const actions = makeElement('div', 'message-actions');
    const whatsapp = channelLink('Abrir WhatsApp', deliveryChat);
    const instagram = channelLink('Abrir mensaje en Instagram', instagramChat);
    const profile = channelLink('Ver el perfil de @melos.vegan', instagramProfile);
    profile.className = 'message-profile';
    const copy = makeElement('button', '', 'Copiar mi recado');
    copy.type = 'button';
    const hint = makeElement('p', 'message-hint');
    hint.id = 'indicacion-mensaje-' + city.key;
    draft.setAttribute('aria-describedby', hint.id);
    const status = makeElement('p', 'message-status');
    status.setAttribute('role', 'status');

    if (location.hash !== '#contacto') pendingIntent = undefined;
    intent.value = pendingIntent || session.intent;
    dish.value = session.dish;
    let currentChoice;
    let revision = 0;

    function syncLinks() {
      const message = draft.value.trim();
      const isDelivery = intent.value === 'entrega';
      const validPeople = plan.hidden || people.validity.valid;
      error.hidden = validPeople;
      people.setAttribute('aria-invalid', String(!validPeople));
      copy.disabled = !message || !validPeople;
      whatsapp.hidden = !isDelivery || !message;
      if (whatsapp.hidden) {
        whatsapp.removeAttribute('href');
      } else {
        const destination = new URL(deliveryChat);
        destination.searchParams.set('text', message);
        whatsapp.href = destination.href;
      }
      instagram.hidden = isDelivery;
      profile.hidden = isDelivery;
      form.dataset.channel = isDelivery ? 'whatsapp' : 'instagram';
      let guidance = 'Escribe lo que quieras contarle al equipo.';
      if (message) {
        guidance = isDelivery
          ? 'Abre WhatsApp para revisar tu recadito y enviarlo al equipo de entregas.'
          : 'Copia tu recadito y pégalo en el chat de @melos.vegan. Desde ahí puedes enviárselo al equipo.';
      }
      if (hint.textContent !== guidance) hint.textContent = guidance;
      if (status.textContent) status.textContent = '';
      revision++;
    }

    function updateDraft() {
      const canPickDish = (intent.value === 'entrega' || intent.value === 'carta') && dish.length > 1;
      const dishName = canPickDish ? dish.value : '';
      const details = session.plans[intent.value];
      dishField.hidden = !canPickDish;
      plan.hidden = !details;
      plan.disabled = !details;
      if (details) {
        date.value = details.fecha || '';
        people.value = details.personas || '';
        idea.value = details.idea || '';
        idea.placeholder = intent.value === 'catering' ? 'Ej. una comida de equipo' : 'Ej. una cajita para regalar';
      }
      session.intent = intent.value;
      session.dish = dish.value;
      currentChoice = JSON.stringify([intent.value, dishName]);
      draft.value = session.drafts.get(currentChoice) ?? createDraft(city.name, intent.value, dishName);
      syncLinks();
    }

    function storeDraft() {
      session.drafts.set(currentChoice, draft.value);
      syncLinks();
    }

    function updatePlan(event) {
      const input = event.target;
      const details = session.plans[intent.value];
      if (!details) return;
      details[input.name] = input.value;
      let value = input.value.trim();
      let label = 'Mi idea';
      if (input === date) {
        label = 'Fecha';
        if (date.valueAsDate) value = dateFormat.format(date.valueAsDate);
      } else if (input === people) {
        label = 'Personas';
        if (!people.validity.valid) value = '';
      }
      draft.value = updateLine(draft.value, label, value);
      storeDraft();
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
          // El texto queda seleccionado para copiarlo desde el menú del dispositivo.
        }
        status.textContent = copied
          ? 'Mensaje copiado.'
          : 'Tu texto está seleccionado. Usa la opción Copiar de tu dispositivo.';
      }
    }

    form.addEventListener('melos:consulta', event => {
      const choice = typeof event.detail === 'string' ? {intent: event.detail} : event.detail;
      if (!choice || !intents.has(choice.intent)) return;
      if (choice.dish !== undefined) {
        if (!dishNames.includes(choice.dish)) return;
        dish.value = choice.dish;
      } else if (choice.intent === 'carta') {
        dish.value = '';
      }
      intent.value = choice.intent;
      updateDraft();
    });
    draft.addEventListener('input', storeDraft);
    plan.addEventListener('input', updatePlan);
    intent.addEventListener('change', updateDraft);
    dish.addEventListener('change', updateDraft);
    copy.addEventListener('click', copyDraft);
    actions.append(whatsapp, copy, instagram);
    const postcard = makeElement('div', 'message-postcard');
    const recipient = makeElement('p', 'message-recipient', 'Para el equipo de Melo’s ' + city.name);
    postcard.append(recipient, field('Tu recadito (puedes editarlo)', draft), hint, actions, profile, status);
    form.append(fields, postcard);
    mount.replaceChildren(form);
    updateDraft();
    if (pendingIntent) {
      pendingIntent = undefined;
      document.addEventListener('melos:ciudad', () => intent.focus(), {once: true});
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-consulta][href="#contacto"]');
    if (!link || !intents.has(link.dataset.consulta) || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== '#contacto') {
      try { history.pushState(history.state, '', '#contacto'); }
      catch { location.hash = 'contacto'; }
    }
    const form = document.querySelector('[data-contact] .message-form');
    if (!form || !document.documentElement.dataset.city) {
      pendingIntent = link.dataset.consulta;
      document.querySelector('[data-city-gate] [data-choose-city]')?.focus();
      return;
    }
    const detail = {intent: link.dataset.consulta, dish: link.dataset.platillo};
    form.dispatchEvent(new CustomEvent('melos:consulta', {detail}));
    form.elements.motivo.focus();
  });

  window.melosMensaje = mountGenerator;
})();
