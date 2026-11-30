// Waitlist: opens a pre-filled email to the team. Swap for a real form endpoint when ready:
// set data-endpoint on a form to POST JSON there instead.
document.querySelectorAll('form[data-waitlist]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = f.querySelector('input[type=email]').value.trim();
    if (!email) return;
    var endpoint = f.getAttribute('data-endpoint');
    var done = function () {
      f.innerHTML = '<p class="note" style="font-size:18px;font-weight:700;color:inherit">You are on the list. We will be in touch.</p>';
    };
    if (endpoint) {
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email }) })
        .then(done).catch(function () { f.submit(); });
    } else {
      location.href = 'mailto:hello@evolvemax.com?subject=' + encodeURIComponent('Early access for Max') +
        '&body=' + encodeURIComponent('Please add me to the Max early access list: ' + email);
      done();
    }
  });
});
