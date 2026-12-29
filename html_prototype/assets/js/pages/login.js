/* Sign-in: email, then a one-time code (simulated). */
(function () {
  const W = window.W, { h } = W;
  W.init();
  const next = () => { const n = W.param('next'); return /^[a-z-]+\.html(\?[\w=&%.-]*)?$/.test(n) && !n.startsWith('index') ? n : 'dashboard.html'; };
  const box = document.getElementById('login');
  document.getElementById('brand').innerHTML = String(W.logo());
  const step1 = (err) => {
    box.innerHTML = String(h`<h1>Sign in</h1><p>We’ll email you a six-digit code.</p>
      <form id="f1"><div class="field"><label for="email">Work email</label><input id="email" type="email" required autocomplete="email" value="nandini@example.com"></div>${err ? h`<p class="form-error" role="alert">${err}</p>` : ''}<button class="btn primary full">Email me a code</button></form>
      <div class="demo-users"><p>Try the prototype as</p>${W.all('users').filter((u) => u.active).map((u) => h`<button type="button" class="link" data-email="${u.email}">${u.name}, ${u.role === 'admin' ? 'admin' : u.job.toLowerCase()}</button>`)}</div>`);
    box.querySelector('#f1').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = W.all('users').find((x) => x.email === box.querySelector('#email').value.trim().toLowerCase());
      if (!u || !u.active) step1('No active user has that email. Ask your admin to add you.'); else step2(u);
    });
    box.querySelectorAll('[data-email]').forEach((b) => b.addEventListener('click', () => { box.querySelector('#email').value = b.dataset.email; box.querySelector('#email').focus(); }));
  };
  const step2 = (u) => {
    box.innerHTML = String(h`<h1>Enter your code</h1><p>Sent to ${u.email}. In this prototype any six digits work.</p>
      <form id="f2"><div class="field"><label for="code">Six-digit code</label><input id="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required value="270118" autocomplete="one-time-code"></div><button class="btn primary full">Sign in</button></form><button type="button" class="link" id="back">Use a different email</button>`);
    box.querySelector('#code').focus();
    box.querySelector('#back').addEventListener('click', () => step1());
    box.querySelector('#f2').addEventListener('submit', (e) => { e.preventDefault(); W.signIn(u.id); location.href = next(); });
  };
  step1();
})();
