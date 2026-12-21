'use strict';
(() => {
  const form = document.getElementById('quote-form');
  if (!form) return;
  const business = form.elements.business;
  const locale = document.documentElement.lang;
  const messages = {
    'pt-BR': {
      intro: 'Olá, Guilherme! Gostaria de solicitar um orçamento para um projeto.',
      fields: ['Tipo de projeto', 'Ramo do negócio', 'Funcionalidades', 'Detalhes'],
      error: 'Informe o ramo do seu negócio.'
    },
    es: {
      intro: '¡Hola, Guilherme! Me gustaría solicitar un presupuesto para un proyecto.',
      fields: ['Tipo de proyecto', 'Sector', 'Funciones', 'Detalles'],
      error: 'Indica el sector de tu negocio.'
    },
    en: {
      intro: 'Hi Guilherme! I would like a quote for a project.',
      fields: ['Project type', 'Business sector', 'Features', 'Details'],
      error: 'Enter your business sector.'
    },
    fr: {
      intro: 'Bonjour Guilherme ! Je souhaiterais un devis pour un projet.',
      fields: ['Type de projet', 'Secteur', 'Fonctionnalités', 'Détails'],
      error: 'Indiquez votre secteur d’activité.'
    }
  };
  const {intro, fields, error} = messages[locale] || messages['pt-BR'];
  business.addEventListener('input', () => business.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const sector = business.value.trim();
    if (!sector) {
      business.setCustomValidity(error);
      business.reportValidity();
      return;
    }
    const type = form.elements.type.selectedOptions[0].textContent.trim();
    const features = [...form.querySelectorAll('input[name=feature]:checked')]
      .map(input => input.nextElementSibling.textContent.trim()).join(', ');
    const details = form.elements.idea.value.trim();
    const text = [
      intro, fields[0] + ': ' + type, fields[1] + ': ' + sector,
      features && fields[2] + ': ' + features,
      details && fields[3] + ': ' + details
    ].filter(Boolean).join('\n');
    const contact = document.querySelector('.quote-alternative a');
    const url = new URL(contact.href);
    url.searchParams.set('text', text);
    // Navigate only; no message is submitted automatically.
    window.location.assign(url.href);
  });
  form.hidden = false;
})();
