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

  /** A new one-time token in the server's format: 18 random bytes as base64url, 24 characters. */
  function newToken() {
    var bytes = crypto.getRandomValues(new Uint8Array(18));
    var binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_');
  }

  // Back from the event page: the browser may restore the page as it was, so the button works again.
  // The form gets a new token, or a second event sent from it would be joined to the first (D1).
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.querySelectorAll('form[data-submit-once]').forEach((form) => {
      form.removeAttribute('aria-busy');
      var token = form.querySelector('input[name="createToken"]');
      if (token) token.value = newToken();
      var button = form.querySelector('button[data-label]');
      if (!button) return;
      button.textContent = button.getAttribute('data-label');
      button.removeAttribute('data-label');
      button.disabled = false;
    });
  });
})();
