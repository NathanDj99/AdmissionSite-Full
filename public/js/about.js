// Newsletter box on the About page.
// TODO: this only shows a thank-you message. Send the email to your backend
// (for example POST /api/subscribers) before using it for real.
(function () {
  const form = document.getElementById('newsletterForm');
  const input = document.getElementById('newsletterEmail');
  const message = document.getElementById('newsletterMsg');

  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    message.classList.remove('error');

    if (!input.checkValidity()) {
      message.textContent = 'Please enter a valid email address.';
      message.classList.add('error');
      input.focus();
      return;
    }

    message.textContent = 'Thank you for subscribing!';
    form.reset();
  });
})();
