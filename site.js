(() => {
  // Mobile menu
  const btn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }));
  }

  // Footer year
  document.querySelectorAll('#year').forEach(e => { e.textContent = new Date().getFullYear(); });

  // Contact form: sends straight to office@ through FormSubmit (no email app needed).
  // First-ever submission triggers a one-time activation email to office@marvalparkingsolutions.com.
  const TO = 'office@marvalparkingsolutions.com';
  document.querySelectorAll('form.js-contact').forEach(form => {
    const status = form.querySelector('.f-status');
    const button = form.querySelector('button[type=submit]');
    const show = (cls, msg) => { if (status) { status.className = 'f-status ' + cls; status.textContent = msg; } };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = new FormData(form);
      if (d.get('_honey')) return; // bot
      const label = button.textContent;
      button.disabled = true; button.textContent = 'Sending…';
      show('', '');
      const payload = {
        name: d.get('name') || '',
        company: d.get('company') || '',
        email: d.get('email') || '',
        phone: d.get('phone') || '',
        interest: d.get('interest') || 'General Inquiry',
        message: d.get('message') || '',
        page: location.pathname,
        _subject: 'Website inquiry — ' + (d.get('interest') || 'General') + ' — ' + (d.get('name') || ''),
        _replyto: d.get('email') || '',
        _template: 'table'
      };
      try {
        const r = await fetch('https://formsubmit.co/ajax/' + TO, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'Send failed');
        form.reset();
        show('ok', 'Thanks — your request was sent. We\'ll get back to you within one business day.');
      } catch (err) {
        const body = Object.entries(payload).filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n');
        show('err', 'Sorry, that didn\'t go through. Please call (980) 420-1476 or email ' + TO + '.');
        const a = document.createElement('a');
        a.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(body);
        a.textContent = ' Open it in your email app instead.';
        status.appendChild(a);
      } finally {
        button.disabled = false; button.textContent = label;
      }
    });
  });
})();
