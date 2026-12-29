(function () {
  const W = window.W, { h } = W;
  let shown = false;
  const find = () => W.get('guests', W.param('id'));
  W.on('edit', () => W.guestForm(find()));
  W.on('reveal', () => {
    const g = find();
    if (!shown) W.commit({ action: 'Viewed', entity: 'guests', id: g.id, summary: `Viewed passport number for ${W.name(g)}` });
    shown = !shown; W.refresh();
  });
  W.init();
  W.page({
    nav: 'guests', title: find() ? W.name(find()) : 'Guest',
    render: () => {
      const g = find();
      if (!g) return W.empty('Guest not found', 'They may have been removed when the sample data was reset.', h`<a class="btn primary" href="guests.html">All guests</a>`);
      const trips = W.trips(g.id), next = trips.filter((x) => x.tour.end >= W.TODAY).pop(), p = W.passportState(g, next && next.tour), partner = g.partnerId && W.get('guests', g.partnerId), fb = W.all('feedback').filter((f) => f.guestId === g.id), hist = W.all('audit').filter((a) => a.entityId === g.id || W.all('tourGuests').some((s) => s.guestId === g.id && s.id === a.entityId)).slice(-6).reverse();
      const facts = (list) => h`<dl class="facts">${list.map(([k, v]) => h`<div><dt>${k}</dt><dd>${v || '–'}</dd></div>`)}</dl>`;
      return h`<p class="crumb"><a href="guests.html">Guests</a></p>${W.head(`${g.title ? g.title + ' ' : ''}${W.name(g)}`, [g.nationality, W.age(g) + ' years old', g.home].filter(Boolean).join(', '), W.btn('Edit', 'edit', {}, 'primary'))}
        ${W.hasAllergy(g) || g.medical ? h`<p class="note warn">${[W.hasAllergy(g) && `Allergy: ${g.allergies}`, g.medical].filter(Boolean).join('. ')}</p>` : ''}
        <div class="columns"><div>${g.notes ? h`<section class="card"><h2>Personal touches</h2><p>${g.notes}</p></section>` : ''}
          <section class="card"><h2>Looking after them</h2>${facts([['Meals', g.meal], ['Allergies', g.allergies], ['Room', g.room + (g.roomNote ? '. ' + g.roomNote : '')], ['Travels with', partner ? W.guestLink(partner) : ''], ['Mobility', g.mobility], ['Medical, staff only', g.medical], ['Body weight', g.weight ? g.weight + ' kg' : '']])}</section>
          <section><h2>Tours with us</h2>${trips.length ? W.table(['Tour', 'Dates', 'Status', 'Visa', 'Spent'], trips.map(({ seat, tour }) => h`<tr><th scope="row"><a href="tour.html?id=${tour.id}">${tour.name}</a></th><td>${W.range(tour.start, tour.end)}</td><td>${W.badge(W.status(tour))}</td><td>${W.badge(seat.visa.status)}</td><td class="num">${W.usd(seat.price)}</td></tr>`)) : h`<p class="muted">Not booked on a tour yet.</p>`}${fb.map((f) => h`<blockquote class="single"><p>${f.quote}</p><footer>${W.get('tours', f.tourId).name}, ${f.overall} of 5</footer></blockquote>`)}</section></div>
        <aside><section class="card"><div class="card-head"><h2>Passport</h2>${g.passport.no ? W.btn(shown ? 'Hide number' : 'Show number', 'reveal', {}, 'small') : ''}</div>${facts([['Number', g.passport.no ? (shown ? g.passport.no : '•••• ' + g.passport.no.slice(-3)) : ''], ['Expires', g.passport.expiry ? W.date(g.passport.expiry) : ''], ['Check', W.badge(p.text)], ['Date of birth', W.date(g.dob)]])}<p class="hint">Showing the number is recorded in the audit log.</p></section>
          <section class="card"><h2>Contact</h2>${facts([['Email', g.email], ['Phone', g.phone], ['Home airport', g.airport], ['Emergency', g.emergency && g.emergency.name ? `${g.emergency.name} (${(g.emergency.relation || 'contact').toLowerCase()}), ${g.emergency.phone || 'no phone'}` : h`<span class="late">Not recorded</span>`]])}</section>
          <section class="card"><h2>Recent changes</h2>${hist.length ? h`<ul class="plain">${hist.map((a) => h`<li>${a.summary}<span>${W.userName(a.by)}, ${W.short(a.at)} ${W.time(a.at)}</span></li>`)}</ul>` : h`<p class="muted">No changes recorded.</p>`}</section></aside></div>`;
    },
  });
})();
