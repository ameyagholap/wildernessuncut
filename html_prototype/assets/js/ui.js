/* ui.js — page shell, dialogs, forms, toasts and the small components pages share. */
(function () {
  'use strict';
  const W = window.W, { h, raw } = W;

  /* ---------- icons (Lucide outlines) ---------- */
  const ICON = {
    Hotel: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    Flight: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    Road: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L16 10l-2.7-3.4A2 2 0 0 0 11.7 6H6.500a2 2 0 0 0-1.8 1.100L3 10.500A4 4 0 0 0 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    Boat: '<path d="M2 20c1 .6 1.6 1 3 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c.9 0 1.5.4 2 .8M4 17l-1.5-4h19L19 18M12 13V3l7 7h-7"/>',
    Safari: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M10 15.500c1-.8 3-.8 4 0M3 13.5 5.5 5H9v9M21 13.5 18.5 5H15v9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', close: '<path d="M18 6 6 18M6 6l12 12"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  };
  ICON.Charter = ICON.Flight;
  W.icon = (k) => raw(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ''}</svg>`);
  const MARK = '<svg class="mark" viewBox="335 50 300 170" fill="none" stroke="currentColor" stroke-width="18" aria-hidden="true"><path d="M350 63 440 200 530 63M440 63l90 137 90-137M396 63l48 74q10 14 24 14M574 63l-48 74q-10 14-24 14"/></svg>';
  W.logo = () => raw(`<span class="logo">${MARK}<span>Wilderness<br>Uncut</span></span>`);

  /* ---------- small components ---------- */
  const TONE = {
    Confirmed: 'ok', Granted: 'ok', 'Not needed': 'mute', 'Up to date': 'ok', Paid: 'ok', Valid: 'ok', 'On tour': 'ok', Active: 'ok', Complete: 'ok',
    Requested: 'warn', Applied: 'warn', 'Due soon': 'warn', 'Space held': 'warn', Incomplete: 'warn',
    'To book': 'bad', 'To apply': 'bad', 'Changed since sent': 'bad', Overdue: 'bad', Missing: 'bad', 'Under 6 months left': 'bad', 'Expires before return': 'bad',
  };
  W.badge = (text, tone) => h`<span class="badge ${tone || TONE[text] || 'mute'}">${text}</span>`;
  W.btn = (label, act, data = {}, cls = '') => h`<button type="button" class="btn ${cls}" data-act="${act}" ${Object.entries(data).map(([k, v]) => h`data-${k}="${v}" `)}>${label}</button>`;
  W.empty = (title, text, action) => h`<div class="empty"><p class="empty-title">${title}</p><p>${text}</p>${action || ''}</div>`;
  // Pass sort = { by, dir } (column number, 1 or -1) to make every heading a button that fires the 'sort' action.
  W.table = (heads, rows, cls = '', sort = null) => h`<div class="table-wrap" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"><table class="${cls}"><thead><tr>${heads.map((x, i) => h`<th scope="col" ${sort && sort.by === i ? raw(`aria-sort="${sort.dir > 0 ? 'ascending' : 'descending'}"`) : ''} class="${/^(Amount|Cost|Price|Value|Paid|Spent|Trips|Guests|Bookings)$/.test(x) ? 'num' : ''}">${sort && x ? h`<button type="button" class="sort" data-act="sort" data-by="${i}">${x}<span aria-hidden="true">${sort.by !== i ? '↕' : sort.dir > 0 ? '↑' : '↓'}</span></button>` : x}</th>`)}</tr></thead><tbody>${rows}</tbody></table></div>`;
  /* Profile pages: a panel per group of details. Its Edit button fires 'edit' with data-group. */
  W.facts = (list) => h`<dl class="facts">${list.map(([k, v]) => h`<div><dt>${k}</dt><dd>${v || '–'}</dd></div>`)}</dl>`;
  W.panel = (key, title, body, extra) => h`<section class="card"><div class="card-head"><h2>${title}</h2><div class="row-actions">${extra || ''}<button type="button" class="btn small" data-act="edit" data-group="${key}" aria-label="Edit ${title.toLowerCase()}">Edit</button></div></div>${body}</section>`;
  W.recentChanges = (hist) => h`<section class="card"><h2>Recent changes</h2>${hist.length ? h`<ul class="plain">${hist.map((a) => h`<li>${a.summary}<span>${W.userName(a.by)}, ${W.short(a.at)} ${W.time(a.at)}</span></li>`)}</ul>` : h`<p class="muted">No changes recorded.</p>`}</section>`;
  W.guestLink = (g) => h`<a href="guest.html?id=${g.id}">${W.name(g)}</a>`;
  W.checkList = (list, showTour) => h`<ul class="checks">${list.map((c) => h`<li class="${c.level}"><a href="${c.href}"><span class="check-text">${c.text}</span>${c.detail || showTour ? h`<span class="check-detail">${[showTour ? c.tour.name : '', c.detail].filter(Boolean).join(' · ')}</span>` : ''}</a></li>`)}</ul>`;
  const LABEL = { 'passport.no': 'Passport number', 'passport.expiry': 'Passport expiry', 'arrival.at': 'Arrival time', 'departure.at': 'Departure time', payDue: 'Payment due', paidOn: 'Paid on', nextOn: 'Next step date', ownerId: 'Owner', leaderId: 'Tour leader', tourId: 'Tour', cap: 'Capacity', cover: 'Photo', from: 'From day', to: 'To day' };
  W.fieldLabel = (f) => LABEL[f] || (/^days\.\d+\./.test(f) ? `Day ${+f.split('.')[1] + 1} ${f.split('.')[2] === 'plan' ? 'timings' : f.split('.')[2]}` : '') || f.replace(/\./g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()).replace(/ [A-Z]/g, (c) => c.toLowerCase());
  W.fieldValue = (f, v) => {
    if (v === '' || v == null) return 'empty';
    if (v === true || v === false) return v ? 'Yes' : 'No';
    if (/ownerId|leaderId/.test(f)) return W.userName(v);
    if (/(^|\.)(cover|photo)$/.test(f)) return (W.get('photos', v) || {}).name || 'a removed photo';
    if (f === 'days') return W.plural(v.length, 'day');
    if (f === 'tourId') return (W.get('tours', v) || {}).name || v;
    if (/^\d{4}-\d\d-\d\d(T.*)?$/.test(v)) return (W.date(v) + ' ' + W.time(v)).trim();
    return String(v);
  };

  /* ---------- toast ---------- */
  W.toast = (msg, action) => {
    let box = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = String(h`<span>${msg}</span>${action ? h`<a href="${action.href}">${action.label}</a>` : ''}`);
    box.appendChild(el);
    setTimeout(() => el.remove(), 6000);
  };

  /* ---------- dialogs ---------- */
  W.dialog = ({ title, body, footer, wide, onOpen }) => {
    const d = document.createElement('dialog');
    d.className = 'dialog' + (wide ? ' wide' : '');
    d.setAttribute('aria-label', title);
    d.innerHTML = String(h`<div class="dialog-head"><h2>${title}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${W.icon('close')}</button></div><div class="dialog-body">${body}</div>${footer ? h`<div class="dialog-foot">${footer}</div>` : ''}`);
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => d.remove());
    d.showModal();
    if (onOpen) onOpen(d);
    return d;
  };
  W.confirm = ({ title, text, yes, danger, onYes }) => {
    const d = W.dialog({ title, body: h`<p>${text}</p>`, footer: h`<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-yes>${yes}</button>` });
    d.querySelector('[data-yes]').addEventListener('click', () => { d.close(); onYes(); });
  };

  /* W.form: field names are dot paths into the record, so one definition both fills the form
     and produces the patch. An operation id is minted when the form opens (see W.commit). */
  const field = (f, rec) => {
    if (f.type === 'heading') return h`<h3 class="form-heading">${f.label}</h3>`;
    const val = f.value !== undefined ? f.value : W.getPath(rec, f.name), id = 'f_' + f.name.replace(/\W/g, '_');
    if (f.type === 'check') return h`<label class="check-field"><input type="checkbox" name="${f.name}" ${val ? 'checked' : ''}> ${f.label}</label>`;
    if (f.type === 'photo') return h`<fieldset class="photo-field"><legend>${f.label}${f.required ? '' : h` <span class="optional">optional</span>`}</legend><div class="photo-pick">${f.required ? '' : h`<label><input type="radio" name="${f.name}" value="" ${val ? '' : 'checked'}><span class="no-photo">No photo</span></label>`}${W.all('photos').map((p) => h`<label><input type="radio" name="${f.name}" value="${p.id}" ${p.id === val ? 'checked' : ''} ${f.required ? 'required' : ''}><img src="${W.photo(p.id)}" alt=""><span>${p.name}</span></label>`)}</div><p class="hint">${W.isAdmin() ? 'Add more on the Photos page.' : 'The admin can add more photos.'}</p></fieldset>`;
    const req = f.required ? 'required' : '';
    let input;
    if (f.type === 'select') input = h`<select id="${id}" name="${f.name}" ${req}>${f.options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return h`<option value="${v}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${l}</option>`; })}</select>`;
    else if (f.type === 'textarea') input = h`<textarea id="${id}" name="${f.name}" rows="${f.rows || 3}" ${req}>${val ?? ''}</textarea>`;
    else input = h`<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${f.type === 'datetime-local' ? (val || '').slice(0, 16) : val ?? ''}" ${f.min != null ? h`min="${f.min}"` : ''} ${f.max != null ? h`max="${f.max}"` : ''} ${f.readonly ? 'readonly' : ''} ${req}>`;
    return h`<div class="field ${f.half ? 'half' : ''}"><label for="${id}">${f.label}${f.required ? '' : h` <span class="optional">optional</span>`}</label>${input}${f.hint ? h`<p class="hint">${f.hint}</p>` : ''}</div>`;
  };
  W.form = ({ title, fields, record = {}, submit = 'Save', intro, extra, wide, validate, onSave }) => {
    const opId = W.uid('op');
    const d = W.dialog({
      title, wide,
      body: h`<form method="dialog" id="wform">${intro ? h`<p class="intro">${intro}</p>` : ''}<div class="fields">${fields.map((f) => field(f, record))}</div>${extra || ''}<p class="form-error" role="alert" hidden></p></form>`,
      footer: h`<button type="button" class="btn" data-close>Cancel</button><button type="submit" form="wform" class="btn primary">${submit}</button>`,
    });
    const form = d.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = {};
      fields.forEach((f) => {
        if (f.type === 'heading') return;
        const el = form.elements[f.name];
        v[f.name] = f.type === 'check' ? el.checked : f.type === 'number' ? (el.value === '' ? 0 : Number(el.value)) : el.value.trim();
      });
      const err = validate && validate(v);
      const box = form.querySelector('.form-error');
      if (err) { box.textContent = err; box.hidden = false; return; }
      if (onSave(v, opId, form) !== false) { d.close(); W.refresh(); }
    });
    return d;
  };

  /* Payment terms: the same fields wherever a guest joins a tour or their trip is edited.
     x = { price, pct1, due1, pct2, due2, paid } where paid is as in W.termAmounts. */
  W.termFields = (x, label = 'Total price, USD', hint = '') => {
    const [a, b] = x.paid || [null, null], any = a != null || b != null;
    return [{ type: 'heading', label: 'Payment terms' }, { name: 'price', label, type: 'number', min: 0, required: true, value: x.price, hint: a != null && b != null ? 'Fully paid, so the price is fixed.' : hint, readonly: a != null && b != null },
      { name: 'pct1', label: 'Deposit, %', type: 'number', min: 1, max: 99, required: true, half: true, value: x.pct1, hint: ' ', readonly: any }, { name: 'due1', label: 'Deposit due', type: 'date', required: true, half: true, value: x.due1, readonly: a != null },
      { name: 'pct2', label: 'Balance, %', type: 'number', min: 1, max: 99, required: true, half: true, value: x.pct2, hint: ' ', readonly: any }, { name: 'due2', label: 'Balance due', type: 'date', required: true, half: true, value: x.due2, readonly: b != null }];
  };
  W.checkTerms = (v, paid = [null, null]) => {
    if (paid[0] == null && paid[1] == null && v.pct1 + v.pct2 !== 100) return `Deposit and balance must add up to 100%. They add up to ${v.pct1 + v.pct2}%.`;
    if (v.due1 > v.due2 && !(paid[0] != null && paid[1] != null)) return 'The balance cannot be due before the deposit.';
    return '';
  };
  // Keeps the two percentages at 100 and shows what each comes to. Returns a function that adds to the price.
  W.linkTerms = (d, paid = [null, null]) => {
    const f = d.querySelector('form').elements, open = paid[0] == null && paid[1] == null;
    const show = () => {
      const price = Number(f.price.value), sums = W.termAmounts(price, Number(f.pct1.value), paid);
      if (!open && price) { f.pct1.value = Math.round(sums[0] / price * 100); f.pct2.value = 100 - f.pct1.value; }
      [f.pct1, f.pct2].forEach((el, i) => { el.closest('.field').querySelector('.hint').textContent = W.usd(sums[i]) + (paid[i] != null ? ', received' : ''); });
    };
    const pair = (from, to) => from.addEventListener('input', () => { const n = Number(from.value); if (Number.isInteger(n) && n > 0 && n < 100) to.value = 100 - n; show(); });
    pair(f.pct1, f.pct2); pair(f.pct2, f.pct1);
    f.price.addEventListener('input', show); show();
    return (n) => { f.price.value = Number(f.price.value) + n; show(); };
  };

  /* ---------- events: one delegated click listener ---------- */
  const acts = (W.acts = {});
  W.on = (name, fn) => { acts[name] = fn; };
  W.param = (k) => new URLSearchParams(location.search).get(k) || '';

  /* Sorting for a list drawn into #rows. keys gives the value each column sorts on, in column order;
     blanks always go last and ties fall back to the first column. start is the column sorted at first. Pass sort on to W.table. */
  W.sortable = (keys, rows, start = 0) => {
    const sort = { by: start, dir: 1 }, cmp = (a, b) => (typeof a === 'number' ? a - b : a.localeCompare(b, 'en', { sensitivity: 'base' }));
    W.on('sort', (el) => {
      const by = +el.dataset.by, box = document.getElementById('rows');
      sort.dir = sort.by === by ? -sort.dir : 1; sort.by = by;
      box.innerHTML = String(rows());
      box.querySelector(`[data-by="${by}"]`).focus();
    });
    const order = (a, b) => {
      const x = keys[sort.by](a) ?? '', y = keys[sort.by](b) ?? '';
      if ((x === '') !== (y === '')) return x === '' ? 1 : -1;
      return cmp(x, y) * sort.dir || cmp(keys[0](a), keys[0](b));
    };
    return { sort, order };
  };

  /* ---------- shell ---------- */
  const NAV = [['dashboard', 'Today'], ['enquiries', 'Enquiries'], ['tours', 'Tours'], ['guests', 'Guests'], ['vendors', 'Vendors'], ['messages', 'Messages'], ['payments', 'Payments'], ['feedback', 'Feedback'], ['audit', 'Audit log'], ['photos', 'Photos'], ['users', 'Users']];
  let current = null;
  W.refresh = () => {
    if (!current) return;
    document.getElementById('main').innerHTML = String(current.render());
    if (current.after) current.after(document.getElementById('main'));
  };
  W.page = (p) => {
    current = p;
    W.init();
    const me = W.me();
    if (!me) { location.replace('index.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search)); return; }
    document.title = p.title + ' · Wilderness Uncut';
    document.body.innerHTML = String(h`
      <a class="skip" href="#main">Skip to content</a>
      <header class="topbar"><button type="button" class="icon-btn" data-act="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="side">${W.icon('menu')}</button>${W.logo()}</header>
      <aside class="side" id="side">
        <a href="dashboard.html" class="side-logo" aria-label="Wilderness Uncut, go to Today">${W.logo()}</a>
        <form class="side-search" action="guests.html" role="search">${W.icon('search')}<input name="q" type="search" aria-label="Find a guest" placeholder="Find a guest"></form>
        <nav aria-label="Main">${NAV.filter(([k]) => !['photos', 'users'].includes(k) || W.isAdmin()).map(([k, l]) => h`<a href="${k}.html" ${p.nav === k ? raw('aria-current="page"') : ''}>${l}</a>`)}</nav>
        <div class="side-foot"><p class="who">${me.name}<span>${me.role === 'admin' ? 'Admin' : me.job}</span></p><button type="button" class="link" data-act="sign-out">Sign out</button><button type="button" class="link" data-act="reset">Reset sample data</button><p class="demo-note">Prototype. Sample data, dated ${W.date(W.TODAY)}. Nothing is really sent.</p></div>
      </aside>
      <main id="main" tabindex="-1"></main><div id="toasts" role="status" aria-live="polite"></div>`);
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (el && acts[el.dataset.act]) acts[el.dataset.act](el, e);
    });
    W.refresh();
  };
  W.on('nav-toggle', (el) => { const open = document.body.classList.toggle('nav-open'); el.setAttribute('aria-expanded', String(open)); });
  W.on('sign-out', () => { W.signOut(); location.href = 'index.html'; });
  W.on('print', () => window.print());
  W.on('reset', () => W.confirm({ title: 'Reset sample data?', text: 'Everything you changed in this browser is replaced with the original sample data.', yes: 'Reset', danger: true, onYes: () => { W.reset(); if (!W.me()) W.signIn('u1'); location.reload(); } }));

  /* ---------- tour pages: shared header ---------- */
  const TABS = [['tour', 'Overview'], ['tour-itinerary', 'Itinerary'], ['tour-guests', 'Guests'], ['tour-bookings', 'Bookings'], ['tour-arrivals', 'Flights in and out'], ['tour-rooming', 'Rooms'], ['tour-transport', 'Vehicles'], ['tour-messages', 'Rosters and updates'], ['tour-money', 'Money'], ['tour-feedback', 'Feedback']];
  /* One form for adding and editing a tour: W.tourForm() adds, W.tourForm(tour) edits.
     Bookings and day plans use day numbers, so a new first day moves them all. A new length adds
     blank days at the end or removes the last ones; days with bookings on them are never removed. */
  W.on('edit-tour', (el) => W.tourForm(W.get('tours', el.dataset.id)));
  W.tourForm = (t) => {
    const taken = t ? W.seats(t.id).length + W.held(t) : 0;
    const length = (v) => W.daysBetween(v.start, v.end) + 1;
    let agreed = 0; // the shorter length the user has already been warned about
    const d = W.form({
      title: t ? `Edit ${t.name}` : 'Add a tour', submit: t ? 'Save' : 'Add tour', wide: true, record: t || { cap: 12, leaderId: 'u2', cover: W.all('photos')[0].id },
      fields: [{ name: 'name', label: 'Tour name', required: true }, { name: 'place', label: 'Destination', required: true, hint: 'Shown under the tour name' },
        { name: 'start', label: 'First day', type: 'date', min: t ? null : W.TODAY, required: true, half: true, hint: t ? 'Day plans and bookings move with it. Guest flights and payment due dates do not.' : '' }, { name: 'end', label: 'Last day', type: 'date', required: true, half: true, hint: t ? 'A later date adds blank days at the end.' : '' },
        { name: 'leaderId', label: 'Tour leader', type: 'select', options: W.all('users').filter((u) => u.active || (t && u.id === t.leaderId)).map((u) => [u.id, u.name]), required: true, half: true }, { name: 'cap', label: 'Max Capacity', type: 'number', min: 1, max: 12, required: true, half: true, hint: 'Groups are kept to 12' }, { name: 'price', label: 'Price per person, USD', type: 'number', min: 1, required: true, half: true, hint: t ? 'Applies to new bookings only' : '' }, { name: 'supplement', label: 'Single supplement, USD', type: 'number', min: 0, half: true }, { name: 'cover', label: 'Photo', type: 'photo', required: true }, { name: 'medical', label: 'Guests need a medical form', type: 'check' }, { name: 'visaNote', label: 'Visa advice', type: 'textarea' }, { name: 'packing', label: 'Packing advice', type: 'textarea' }],
      validate: (v) => {
        const n = length(v);
        if (n < 2) return 'The last day must be after the first day.';
        if (n > 40) return 'A tour can be 40 days at most.';
        if (!t) return '';
        if (v.cap < taken) return `${taken} places are already taken or held.`;
        const booked = W.bookingsOf(t.id).filter((b) => b.to > n);
        if (booked.length) return `That makes the tour ${n} days, but these bookings run later: ${booked.map((b) => `${b.title} (to day ${b.to})`).join(', ')}. Change or remove them first.`;
        const lost = t.days.slice(n).filter((x) => x.text || x.plan || x.photo || x.route !== 'To be planned');
        if (lost.length && agreed !== n) { agreed = n; return `This removes the plans for ${lost.map((x) => `day ${x.n} (${x.title})`).join(', ')}. Save again to go ahead.`; }
        return '';
      },
      onSave: (v, opId) => {
        if (!t) {
          const id = W.uid('tour'), days = Array.from({ length: length(v) }, (_, i) => W.blankDay(i + 1));
          Object.assign(days[0], { route: `Arrive, ${v.place}`, title: 'Welcome' });
          W.insert('tours', { id, ...v, days, itineraryChangedAt: '' }, { opId, tourId: id, summary: `Added tour ${v.name}` });
          W.toast(`${v.name} added`, { href: `tour-itinerary.html?id=${id}`, label: 'Plan the days' });
          return;
        }
        const n = length(v), moved = v.start !== t.start || v.end !== t.end, patch = { ...v };
        if (n !== t.days.length) patch.days = Array.from({ length: n }, (_, i) => t.days[i] || W.blankDay(i + 1));
        const r = W.update('tours', t.id, patch, { opId, tourId: t.id, summary: `Edited ${v.name}` });
        if (!r.ok) { W.toast('Nothing changed'); return; }
        if (!moved) { W.toast('Saved'); return; }
        W.quiet((x) => { x.tours.find((y) => y.id === t.id).itineraryChangedAt = W.now(); });
        W.toast('Saved with new dates. Guests have not been told.', { href: `tour-messages.html?id=${t.id}&compose=change`, label: 'Write to guests' });
      },
    });
    // Moving the first day keeps the length, so the last day follows it. A new tour starts at 8 days.
    const { start, end } = d.querySelector('form').elements;
    let nights = t ? W.daysBetween(t.start, t.end) : 7;
    start.addEventListener('change', () => { if (start.value) end.value = W.addDays(start.value, nights); });
    end.addEventListener('change', () => { if (start.value && end.value > start.value) nights = W.daysBetween(start.value, end.value); });
  };
  W.tourPage = ({ tab, render, after }) => {
    W.init();
    const label = TABS.find((x) => x[0] === tab)[1], find = () => W.get('tours', W.param('id') || 'leopards');
    W.page({
      nav: 'tours', title: `${label}, ${(find() || {}).name || 'Tour'}`, after,
      render: () => {
        const t = find();
        if (!t) return W.empty('Tour not found', 'It may have been removed when the sample data was reset.', h`<a class="btn primary" href="tours.html">All tours</a>`);
        const st = W.status(t);
        return h`<div class="tour-head" style="background-image:linear-gradient(90deg,rgb(38,47,41) 0%,rgb(38,47,41) 38.5%,rgba(38,47,41,.1) 100%),url('${W.photo(t.cover)}')">
            ${W.btn('Edit tour', 'edit-tour', { id: t.id })}<h1>${t.name}</h1><p>${t.place}</p>
            <p>${W.range(t.start, t.end)} · led by ${W.userName(t.leaderId)} · ${W.seats(t.id).length} of ${t.cap} guests</p>
            <p class="tour-when">${st === 'Upcoming' ? `Leaves in ${W.plural(W.daysBetween(W.TODAY, t.start), 'day')}` : st === 'On tour' ? `On tour: day ${W.daysBetween(t.start, W.TODAY) + 1} of ${t.days.length}` : 'Completed'}</p></div>
          <nav class="tabs" aria-label="Tour sections">${TABS.map(([k, l]) => h`<a href="${k}.html?id=${t.id}" ${k === tab ? raw('aria-current="page"') : ''}>${l}</a>`)}</nav>${render(t)}`;
      },
    });
  };
  W.head = (title, text, actions, level = 1) => h`<div class="page-head"><div>${raw(`<h${level}>`)}${title}${raw(`</h${level}>`)}${text ? h`<p>${text}</p>` : ''}</div>${actions ? h`<div class="actions">${actions}</div>` : ''}</div>`;

  /* ---------- board: put people into rooms or vehicles (drag, or click a name) ---------- */
  W.board = (t, b) => {
    const hotel = b.type === 'Hotel', groups = W.groupsOf(b.id), un = W.unassigned(t, b), warn = W.groupWarnings(t, b);
    const chip = (p) => {
      const g = p === 'leader' ? null : W.get('guests', p), s = g && W.seats(t.id).find((x) => x.guestId === p);
      const sub = !g ? 'Tour leader' : hotel ? `${g.room === W.UNKNOWN ? 'Room type not recorded' : 'Wants ' + g.room.toLowerCase()}${g.roomNote ? ' · ' + g.roomNote : ''}` : b.meets && s[b.meets].at ? `${b.meets === 'arrival' ? 'Lands' : 'Flies'} ${W.time(s[b.meets].at)}` : g.mobility || g.home;
      return h`<button type="button" class="chip" draggable="true" data-act="move" data-person="${p}" data-booking="${b.id}"><span>${W.personName(t, p)}</span><small>${sub}</small></button>`;
    };
    return h`${warn.length ? h`<ul class="checks boxed">${warn.map((w) => h`<li class="bad"><span class="check-text">${w}</span></li>`)}</ul>` : ''}
      <div class="board">
      <section class="slot unassigned" data-drop="" data-booking="${b.id}"><header><h4>${hotel ? 'No room yet' : 'No seat yet'}</h4><span>${un.length}</span></header>${un.length ? un.map(chip) : h`<p class="muted">Everyone is placed.</p>`}</section>
      ${groups.map((g) => h`<section class="slot" data-drop="${g.id}" data-booking="${b.id}"><header><h4>${g.name}</h4><button type="button" class="link" data-act="edit-group" data-id="${g.id}" aria-label="Edit ${g.name}">Edit</button></header>
        <p class="slot-meta">${hotel ? g.bed : `${g.driver || 'Driver to be named'}${g.plate ? ' · ' + g.plate : ''}${g.time ? ' · ' + g.time : ''}`} · ${g.people.length} of ${g.cap}</p>${g.people.map(chip)}</section>`)}</div>`;
  };
  const place = (bookingId, person, groupId) => {
    const b = W.get('bookings', bookingId), t = W.get('tours', b.tourId), to = groupId && W.get('groups', groupId), nm = W.personName(t, person);
    const from = W.groupsOf(bookingId).find((g) => g.people.includes(person));
    if ((from ? from.id : '') === (groupId || '')) return;
    if (to && to.people.length >= to.cap) { W.toast(`${to.name} is full. Move someone out first.`); return; }
    W.commit({ action: 'Moved', entity: 'groups', id: bookingId, tourId: t.id, summary: `Moved ${nm} at ${b.title}` }, (d) => {
      d.groups.filter((g) => g.bookingId === bookingId).forEach((g) => { g.people = g.people.filter((p) => p !== person); if (g.id === groupId) g.people.push(person); });
      return [{ field: b.type === 'Hotel' ? 'room' : 'vehicle', from: from ? from.name : '', to: to ? to.name : '' }];
    });
    W.refresh();
  };
  W.on('move', (el) => {
    const { person, booking } = el.dataset, b = W.get('bookings', booking), t = W.get('tours', b.tourId), hotel = b.type === 'Hotel';
    const at = W.groupsOf(booking).find((g) => g.people.includes(person));
    const d = W.dialog({
      title: `Move ${W.personName(t, person)}`,
      body: h`<div class="pick">${W.groupsOf(booking).map((g) => h`<button type="button" class="btn" data-to="${g.id}" ${g === at || g.people.length >= g.cap ? 'disabled' : ''}>${g.name} <small>${hotel ? g.bed + ', ' : ''}${g === at ? 'here now' : g.people.length >= g.cap ? 'full' : `${g.cap - g.people.length} free`}</small></button>`)}
        ${at ? h`<button type="button" class="btn" data-to="">${hotel ? 'Take out of room' : 'Take out of vehicle'}</button>` : ''}</div>`,
    });
    d.addEventListener('click', (e) => { const x = e.target.closest('[data-to]'); if (x) { d.close(); place(booking, person, x.dataset.to); } });
  });
  const groupForm = (b, g) => {
    const hotel = b.type === 'Hotel', word = hotel ? 'room' : 'vehicle';
    W.form({
      title: g ? `Edit ${g.name}` : `Add a ${word}`, record: g || { bed: 'Double', cap: hotel ? 2 : 5, name: '' }, submit: g ? 'Save' : `Add ${word}`,
      fields: hotel
        ? [{ name: 'name', label: 'Room name or number', required: true }, { name: 'bed', label: 'Bed', type: 'select', options: ['Double', 'Twin', 'Single'], required: true, half: true }, { name: 'cap', label: 'Sleeps', type: 'number', min: 1, max: 4, required: true, half: true }]
        : [{ name: 'name', label: 'Vehicle', required: true }, { name: 'cap', label: 'Passenger seats', type: 'number', min: 1, max: 40, required: true, half: true }, { name: 'time', label: 'Pick-up time', type: 'time', half: true }, { name: 'driver', label: 'Driver or guide', half: true }, { name: 'phone', label: 'Their phone', half: true }, { name: 'plate', label: 'Number plate', half: true }],
      extra: g ? h`<button type="button" class="link danger-text" data-act="remove-group" data-id="${g.id}">Remove this ${word}</button>` : '',
      validate: (v) => (g && v.cap < g.people.length ? `${g.people.length} people are in it. Move someone out first.` : ''),
      onSave: (v, opId) => {
        if (g) W.update('groups', g.id, v, { opId, tourId: b.tourId, summary: `Edited ${v.name} at ${b.title}` });
        else W.insert('groups', { id: W.uid('grp'), bookingId: b.id, people: [], ...v }, { opId, tourId: b.tourId, summary: `Added ${v.name} at ${b.title}` });
      },
    });
  };
  W.on('add-group', (el) => groupForm(W.get('bookings', el.dataset.id)));
  W.on('edit-group', (el) => { const g = W.get('groups', el.dataset.id); groupForm(W.get('bookings', g.bookingId), g); });
  W.on('remove-group', (el) => {
    const g = W.get('groups', el.dataset.id), b = W.get('bookings', g.bookingId);
    el.closest('dialog').close();
    W.commit({ action: 'Removed', entity: 'groups', id: g.id, tourId: b.tourId, summary: `Removed ${g.name} at ${b.title}` }, (d) => { d.groups = d.groups.filter((x) => x.id !== g.id); });
    W.toast(`${g.name} removed`); W.refresh();
  });
  /* Copy the arrangement from another booking of the same kind. */
  W.on('copy-groups', (el) => {
    const b = W.get('bookings', el.dataset.id), hotel = b.type === 'Hotel';
    const from = W.bookingsOf(b.tourId).filter((x) => x.id !== b.id && (hotel ? x.type === 'Hotel' : x.type !== 'Hotel') && W.groupsOf(x.id).length);
    if (!from.length) { W.toast(`No other ${hotel ? 'stay' : 'journey'} on this tour has a plan to copy.`); return; }
    W.form({
      title: `Copy a plan into ${b.title}`, intro: `This replaces the ${hotel ? 'rooms' : 'vehicles'} set up here now.`, submit: 'Copy plan',
      fields: [{ name: 'src', label: 'Copy from', type: 'select', options: from.map((x) => [x.id, x.title]), required: true }],
      onSave: (v, opId) => W.commit({ action: 'Copied', entity: 'groups', id: b.id, tourId: b.tourId, opId, summary: `Copied the ${hotel ? 'rooming' : 'seating'} plan from ${W.get('bookings', v.src).title} to ${b.title}` }, (d) => {
        const copy = d.groups.filter((g) => g.bookingId === v.src).map((g) => ({ ...g, id: W.uid('grp'), bookingId: b.id, people: [...g.people], ...(hotel ? {} : { driver: '', phone: '', plate: '', time: '' }) }));
        d.groups = d.groups.filter((g) => g.bookingId !== b.id).concat(copy);
      }),
    });
  });
  W.boardEvents = (root) => {
    let held = null;
    root.addEventListener('dragstart', (e) => { const c = e.target.closest('.chip'); if (c) { held = c.dataset; e.dataTransfer.setData('text/plain', c.dataset.person); e.dataTransfer.effectAllowed = 'move'; } });
    root.addEventListener('dragend', () => { held = null; root.querySelectorAll('.over').forEach((x) => x.classList.remove('over')); });
    root.addEventListener('dragover', (e) => { const s = e.target.closest('[data-drop]'); if (held && s && s.dataset.booking === held.booking) { e.preventDefault(); root.querySelectorAll('.over').forEach((x) => x !== s && x.classList.remove('over')); s.classList.add('over'); } });
    root.addEventListener('drop', (e) => { const s = e.target.closest('[data-drop]'); if (held && s && s.dataset.booking === held.booking) { e.preventDefault(); place(held.booking, held.person, s.dataset.drop); } });
  };

  /* ---------- rosters: preview, send, download ---------- */
  const rosterTable = (r) => W.table(r.cols, r.rows.map((row) => h`<tr>${row.map((c, i) => (i ? h`<td>${c}</td>` : h`<th scope="row">${c}</th>`))}</tr>`), 'compact');
  W.csv = (name, rows) => {
    const cell = (c) => { let s = String(c); if (/^[=+\-@]/.test(s) && !/^\+?[\d ]+$/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  W.on('csv-roster', (el) => { const b = W.get('bookings', el.dataset.id), r = W.roster(b); W.csv(`roster-${b.tourId}-${b.id}.csv`, [r.cols, ...r.rows]); });
  W.on('send-roster', (el) => {
    const b = W.get('bookings', el.dataset.id), t = W.get('tours', b.tourId), v = W.get('vendors', b.vendorId), r = W.roster(b), rs = W.rosterState(b);
    const gaps = r.rows.filter((x) => x.some((c) => /To be advised|To follow/.test(c))).length;
    W.form({
      title: `Roster for ${v.name}`, wide: true, submit: rs.last ? 'Send updated roster' : 'Send roster',
      record: { channel: v.channel, subject: `${rs.last ? 'UPDATED: ' : ''}${t.name}: guest roster for ${b.title}`, body: `Dear ${v.contact},\n\n${rs.last ? 'Our roster has changed since the one we sent on ' + W.short(rs.last.at) + '. Please replace it with the one below' + (rs.diffs.length ? '. What changed:\n' + rs.diffs.map((x) => '- ' + x).join('\n') : '.') : 'Please find our guest roster below.'}\n\n${r.when}.\nKindly confirm by reply with your booking reference.\n\n${W.me().name}\nWilderness Uncut` },
      intro: `To ${v.contact}, ${v.email}, ${v.phone}`,
      fields: [{ name: 'channel', label: 'Send by', type: 'select', options: ['Email', 'WhatsApp'], required: true, half: true }, { name: 'subject', label: 'Subject', required: true }, { name: 'body', label: 'Message', type: 'textarea', rows: 8, required: true }],
      extra: h`${gaps ? h`<p class="note warn">${W.plural(gaps, 'person has', 'people have')} details still to come. You can send now and update later.</p>` : ''}${rs.state === 'Up to date' ? h`<p class="note">${v.name} already has this exact roster, sent ${W.short(rs.last.at)}.</p>` : ''}<h3 class="form-heading">Attached roster</h3>${rosterTable(r)}`,
      onSave: (x, opId) => {
        const res = W.commit({ action: 'Sent', entity: 'messages', id: b.id, tourId: t.id, opId, summary: `Sent ${rs.last ? 'updated ' : ''}roster for ${b.title} to ${v.name}` }, (d) => {
          d.messages.push({ id: W.uid('msg'), kind: 'Roster', tourId: t.id, bookingId: b.id, vendorId: v.id, to: v.name, ...x, snapshot: r, at: W.now(), by: W.me().id });
          const bk = d.bookings.find((y) => y.id === b.id);
          if (bk.status === 'To book') { bk.status = 'Requested'; return [{ field: 'status', from: 'To book', to: 'Requested' }]; }
        });
        if (res.ok) W.toast(`Roster sent to ${v.name} (sample only)`);
      },
    });
  });
  W.on('view-message', (el) => {
    const m = W.get('messages', el.dataset.id), t = W.get('tours', m.tourId);
    W.dialog({
      title: m.subject, wide: !!m.snapshot,
      body: h`<p class="muted">To ${m.to} by ${m.channel}, ${W.date(m.at)} ${W.time(m.at)}. Sent by ${W.userName(m.by)}.</p>${m.guestIds ? h`<p class="muted">${m.guestIds.map((g) => W.personName(t, g)).join(', ')}</p>` : ''}<p class="letter">${m.body}</p>${m.snapshot ? rosterTable(m.snapshot) : ''}`,
    });
  });

  /* ---------- guest updates ---------- */
  const TPL = (t) => ({
    'Blank message': ['', 'Dear {first_name},\n\n\n\nWarm regards,\n' + W.me().name],
    'Itinerary has changed': [`A change to your ${t.name} itinerary`, `Dear {first_name},\n\nWe have made a small change to your itinerary:\n\n[What changed and why]\n\nEverything else stays as planned. Reply to this message if you have any questions.\n\nWarm regards,\n${W.me().name}`],
    'Your arrival pick-up': [`Meeting you on ${W.short(t.start)}`, `Dear {first_name},\n\nWe have you arriving on {arrival_flight}. Your driver will be outside arrivals with a Wilderness Uncut board: {arrival_vehicle}.\n\nSafe travels,\n${W.me().name}`],
    'Documents we still need': ['A few documents for your journey', `Dear {first_name},\n\nTo finish your arrangements we still need: {missing_documents}.\n\nReply with a photo or scan and we will take care of the rest.\n\nWarm regards,\n${W.me().name}`],
    'What to pack': [`Packing for ${t.name}`, `Dear {first_name},\n\n${t.packing || '[Packing advice]'}\n\nWarm regards,\n${W.me().name}`],
  });
  W.merge = (text, t, s) => {
    const g = W.get('guests', s.guestId), need = [];
    if (W.passportState(g, t).level === 'bad') need.push('a passport valid six months beyond the tour');
    if (['To apply', 'Applied'].includes(s.visa.status)) need.push('your visa');
    if (!s.docs.insurance) need.push('travel insurance');
    if (!s.docs.waiver) need.push('the signed waiver');
    if (t.medical && !s.docs.medical) need.push('the altitude medical form');
    if (!s.arrival.at) need.push('your arrival flight');
    const b = W.bookingsOf(t.id).find((x) => x.meets === 'arrival'), car = b && W.groupsOf(b.id).find((x) => x.people.includes(g.id));
    const map = { first_name: g.first, arrival_flight: s.arrival.at ? `${s.arrival.flight}, ${W.short(s.arrival.at)} at ${W.time(s.arrival.at)}` : '[flight not recorded]', arrival_vehicle: car ? `${car.name}${car.driver ? ', driver ' + car.driver : ''}${car.phone ? ', ' + car.phone : ''}` : '[vehicle not assigned]', missing_documents: need.join(', ') || 'nothing, you are all set' };
    return text.replace(/\{(\w+)\}/g, (m, k) => map[k] || m);
  };
  W.on('send-update', (el) => {
    const t = W.get('tours', el.dataset.id), seats = W.seats(t.id), tpl = TPL(t), start = el.dataset.template || 'Blank message';
    if (!seats.length) { W.toast('This tour has no guests to write to yet.'); return; }
    const d = W.form({
      title: `Update guests on ${t.name}`, wide: true, submit: 'Send update', record: { template: start, channel: 'Email', subject: tpl[start][0], body: tpl[start][1] },
      fields: [{ name: 'template', label: 'Start from', type: 'select', options: Object.keys(tpl), required: true, half: true }, { name: 'channel', label: 'Send by', type: 'select', options: ['Email', 'WhatsApp', 'Email and WhatsApp'], required: true, half: true }, { name: 'subject', label: 'Subject', required: true }, { name: 'body', label: 'Message', type: 'textarea', rows: 9, required: true, hint: 'Filled in for each guest: {first_name}, {arrival_flight}, {arrival_vehicle}, {missing_documents}' }],
      extra: h`<fieldset class="people"><legend>Send to</legend>${seats.map((s) => h`<label class="check-field"><input type="checkbox" name="guest" value="${s.guestId}" checked> ${W.personName(t, s.guestId)}</label>`)}</fieldset><h3 class="form-heading">Preview</h3><div class="letter" id="preview"></div>`,
      validate: (v) => (!d.querySelectorAll('[name=guest]:checked').length ? 'Choose at least one guest.' : /\[[^\]]+\]/.test([v.body, ...[...d.querySelectorAll('[name=guest]:checked')].map((x) => W.merge(v.body, t, seats.find((s) => s.guestId === x.value)))].join('\n')) ? 'Fill in the parts in [square brackets] first. If the preview looks complete, one of the chosen guests has no flight or vehicle recorded.' : ''),
      onSave: (v, opId, form) => {
        const ids = [...form.querySelectorAll('[name=guest]:checked')].map((x) => x.value), to = ids.length === 1 ? W.personName(t, ids[0]) : W.plural(ids.length, 'guest');
        const res = W.commit({ action: 'Sent', entity: 'messages', id: t.id, tourId: t.id, opId, summary: `Sent “${v.subject}” to ${to}` }, (x) => { x.messages.push({ id: W.uid('msg'), kind: 'Update', tourId: t.id, guestIds: ids, to, channel: v.channel, subject: v.subject, body: v.body, at: W.now(), by: W.me().id }); });
        if (res.ok) W.toast(`Update sent to ${to} (sample only)`);
      },
    });
    const f = d.querySelector('form'), prev = d.querySelector('#preview');
    const show = () => { const c = d.querySelector('[name=guest]:checked'); prev.textContent = c ? W.merge(f.elements.body.value, t, seats.find((s) => s.guestId === c.value)) : 'Choose at least one guest.'; };
    f.elements.template.addEventListener('change', () => { const x = tpl[f.elements.template.value]; f.elements.subject.value = x[0]; f.elements.body.value = x[1]; show(); });
    f.addEventListener('input', show); show();
  });

  /* ---------- guest profile form ----------
     The guest page has a panel for each group, and W.guestForm(guest, null, key) edits one of them.
     W.guestForm(null, done) adds a guest from personal details alone; the rest is filled in on their page. */
  const MEALS = ['No restrictions', 'Vegetarian', 'Vegan', 'Jain', 'Pescatarian', 'Halal', 'Kosher', 'Gluten free', 'Lactose free'];
  const guestGroups = (g) => [
    { key: 'personal', label: 'Personal details', fields: [
      { name: 'title', label: 'Title', half: true }, { name: 'first', label: 'First name, as on passport', required: true, half: true }, { name: 'last', label: 'Last name, as on passport', required: true, half: true }, { name: 'dob', label: 'Date of birth', type: 'date', max: W.TODAY, required: true, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true }, { name: 'phone', label: 'Phone', half: true }, { name: 'home', label: 'Home city', half: true }, { name: 'airport', label: 'Home airport code', half: true },
    ] },
    { key: 'passport', label: 'Passport', fields: [
      { name: 'nationality', label: 'Nationality', required: true, half: true }, { name: 'passport.no', label: 'Passport number', half: true }, { name: 'passport.expiry', label: 'Passport expiry', type: 'date', half: true },
    ] },
    { key: 'health', label: 'Food and health', fields: [
      { name: 'meal', label: 'Meals', type: 'select', options: MEALS, required: true, half: true }, { name: 'allergies', label: 'Allergies', half: true, hint: 'Write None if they have none' }, { name: 'medical', label: 'Medical notes', half: true, hint: 'Seen by staff only, never on rosters' }, { name: 'mobility', label: 'Mobility', half: true, hint: 'Shown to drivers and guides' }, { name: 'weight', label: 'Body weight in kg', type: 'number', min: 0, max: 250, half: true, hint: 'Light aircraft operators need this' },
    ] },
    { key: 'room', label: 'Room', fields: [
      { name: 'room', label: 'Room type', type: 'select', options: ['Single', 'Double', 'Twin'], required: true, half: true }, { name: 'partnerId', label: 'Travels with', type: 'select', options: [['', 'No one'], ...W.all('guests').filter((x) => !g || x.id !== g.id).map((x) => [x.id, W.name(x)])], half: true, hint: 'Partner sharing a double bed' }, { name: 'roomNote', label: 'Room requests' },
    ] },
    { key: 'emergency', label: 'Emergency contact', fields: [
      { name: 'emergency.name', label: 'Name', half: true }, { name: 'emergency.relation', label: 'Relationship', half: true }, { name: 'emergency.phone', label: 'Phone', half: true },
    ] },
    { key: 'notes', label: 'Personal touches', fields: [
      { name: 'notes', label: 'What to remember', type: 'textarea', hint: 'What they love, how they take their tea, what to avoid' },
    ] },
  ];
  W.guestForm = (g, done, key) => {
    const groups = guestGroups(g), one = groups.find((x) => x.key === (g ? key : 'personal')), what = one.label.toLowerCase();
    W.form({
      title: g ? `Edit ${what}` : 'Add a guest', intro: g ? W.name(g) : 'Passport, meals, room and the rest are added on their page afterwards.', submit: g ? 'Save' : 'Add guest',
      record: g || {},
      fields: one.fields,
      validate: (v) => (v['passport.no'] && !v['passport.expiry'] ? 'Add the passport expiry date too.' : ''),
      onSave: (v, opId) => {
        const id = g ? g.id : W.uid('g'), link = (d) => {
          d.guests.forEach((x) => { if (x.id !== id && x.partnerId === id && x.id !== v.partnerId) x.partnerId = ''; });
          const p = v.partnerId && d.guests.find((x) => x.id === v.partnerId);
          if (p && p.partnerId !== id) { d.guests.forEach((x) => { if (x.id !== id && x.partnerId === p.id) x.partnerId = ''; }); p.partnerId = id; }
        };
        if (g) { const r = W.update('guests', id, v, { opId, summary: `Edited ${what} for ${W.name(g)}` }); if (r.ok && 'partnerId' in v) W.quiet(link); W.toast(r.ok ? 'Saved' : 'Nothing changed'); }
        else {
          // "Not recorded" and a blank allergy mean nobody has asked yet, which is not the same as none.
          const o = { id, nationality: '', passport: { no: '', expiry: '' }, meal: W.UNKNOWN, allergies: '', medical: '', mobility: '', weight: 0, room: W.UNKNOWN, roomNote: '', partnerId: '', notes: '', emergency: {} }; Object.entries(v).forEach(([k, x]) => W.setPath(o, k, x));
          W.insert('guests', o, { opId, summary: `Added guest ${W.name(o)}` }); if (done) done(id, opId);
        }
      },
    });
  };
})();
