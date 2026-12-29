(function () {
  const W = window.W, { h } = W;
  W.on('edit-tour', (el) => {
    const t = W.get('tours', el.dataset.id);
    W.form({
      title: `Edit ${t.name}`, record: t,
      fields: [{ name: 'name', label: 'Tour name', required: true }, { name: 'place', label: 'Destination', required: true, half: true }, { name: 'leaderId', label: 'Tour leader', type: 'select', options: W.all('users').filter((u) => u.active || u.id === t.leaderId).map((u) => [u.id, u.name]), required: true, half: true }, { name: 'price', label: 'Price per person, USD', type: 'number', min: 1, required: true, half: true, hint: 'Applies to new bookings only' }, { name: 'supplement', label: 'Single supplement, USD', type: 'number', min: 0, half: true }, { name: 'cap', label: 'Places', type: 'number', min: 1, max: 12, required: true, half: true }, { name: 'medical', label: 'Guests need a medical form', type: 'check' }, { name: 'visaNote', label: 'Visa advice', type: 'textarea' }, { name: 'packing', label: 'Packing advice', type: 'textarea' }],
      validate: (v) => (v.cap < W.seats(t.id).length + W.held(t) ? `${W.seats(t.id).length + W.held(t)} places are already taken or held.` : ''),
      onSave: (v, opId) => { const r = W.update('tours', t.id, v, { opId, tourId: t.id, summary: `Edited ${v.name}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); },
    });
  });
  W.tourPage({
    tab: 'tour',
    render: (t) => {
      const c = W.checks(t), seats = W.seats(t.id), guests = W.guestsOf(t.id), m = W.money(t), bk = W.bookingsOf(t.id), held = W.held(t);
      const count = (f) => guests.reduce((o, g) => { const k = f(g); o[k] = (o[k] || 0) + 1; return o; }, {}), meals = count((g) => g.meal);
      const care = guests.filter((g) => W.hasAllergy(g) || g.medical || g.mobility), occ = seats.flatMap((s) => W.occasions(t, s).map((o) => ({ ...o, g: W.get('guests', s.guestId) })));
      return h`<div class="columns"><section><h2>Needs attention</h2>${c.length ? W.checkList(c) : W.empty('Nothing outstanding', 'Documents, rooms, vehicles and rosters are all in order for this stage.')}
          <h2>Guests who need extra care</h2>${care.length ? W.table(['Guest', 'Allergies', 'Medical', 'Mobility'], care.map((g) => h`<tr><th scope="row">${W.guestLink(g)}</th><td>${W.hasAllergy(g) ? h`<b class="late">${g.allergies}</b>` : '–'}</td><td>${g.medical || '–'}</td><td>${g.mobility || '–'}</td></tr>`)) : h`<p class="muted">No allergies, medical or mobility notes recorded.</p>`}</section>
        <aside><section class="card"><div class="card-head"><h2>At a glance</h2>${W.btn('Edit', 'edit-tour', { id: t.id }, 'small')}</div><dl class="facts">
            <div><dt>Places</dt><dd>${seats.length} confirmed${held ? `, ${held} held` : ''}, ${Math.max(0, W.open(t))} open</dd></div>
            <div><dt>Bookings</dt><dd>${bk.filter((b) => b.status === 'Confirmed').length} of ${bk.length} confirmed</dd></div>
            <div><dt>Received</dt><dd>${W.usd(m.received)} of ${W.usd(m.revenue)}</dd></div>
            <div><dt>Meals</dt><dd>${Object.entries(meals).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(', ') || '–'}</dd></div>
            <div><dt>Visas</dt><dd>${t.visaNote || '–'}</dd></div><div><dt>Packing</dt><dd>${t.packing || '–'}</dd></div></dl></section>
          <section class="card"><h2>Moments to mark</h2>${occ.length ? h`<ul class="plain">${occ.map((o) => h`<li>${W.guestLink(o.g)}<span>${o.text}${o.date ? ', ' + W.short(o.date) : ''}</span></li>`)}</ul>` : h`<p class="muted">None recorded. Add them from the guest list.</p>`}</section>
          <section class="card"><h2>Recent changes</h2><ul class="plain">${W.all('audit').filter((a) => a.tourId === t.id).slice(-5).reverse().map((a) => h`<li>${a.summary}<span>${W.userName(a.by)}, ${W.short(a.at)} ${W.time(a.at)}</span></li>`)}</ul><a class="more" href="audit.html?tour=${t.id}">Full history</a></section></aside></div>`;
    },
  });
})();
