// Story 5.1 (D1): the waiting state on «Nytt arrangement». No inline JS. On submit the button is
// disabled and says «Lager utkast …», and a second submit is stopped. The server-side token is the
// real guard; this only tells the organizer that the draft is on its way.
(() => {
  'use strict';

  var WAITING_TEXT = 'Lager utkast …';

  document.addEventListener('submit', (event) => {
    var form = event.target;
    if (!form.hasAttribute('data-submit-once')) return;
    if (form.getAttribute('aria-busy') === 'true') {
      event.preventDefault();
      return;
    }
    form.setAttribute('aria-busy', 'true');
    var button = form.querySelector('button[type="submit"]');
    if (!button) return;
    button.setAttribute('data-label', button.textContent);
    button.textContent = WAITING_TEXT;
    button.disabled = true;
  });

  // Back from the event page: the browser may restore the page as it was, so the button works again.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.querySelectorAll('form[data-submit-once]').forEach((form) => {
      form.removeAttribute('aria-busy');
      var button = form.querySelector('button[data-label]');
      if (!button) return;
      button.textContent = button.getAttribute('data-label');
      button.removeAttribute('data-label');
      button.disabled = false;
    });
  });
})();
