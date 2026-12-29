(function () {
  const W = window.W, { h } = W;
  let shown = false;
  const find = () => W.get('guests', W.param('id'));
  const logView = (g) => W.commit({ action: 'Viewed', entity: 'guests', id: g.id, summary: `Viewed passport number for ${W.name(g)}` });
  W.on('edit', (el) => {
    const g = find();
    if (el.dataset.group === 'passport' && g.passport.no && !shown) logView(g); // the form shows the full number
    W.guestForm(g, null, el.dataset.group);
  });
  W.on('reveal', () => {
    if (!shown) logView(find());
    shown = !shown; W.refresh();
  });
  W.init();
  W.page({
    nav: 'guests', title: find() ? W.name(find()) : 'Guest',
    render: () => {
      const g = find();
      if (!g) return W.empty('Guest not found', 'They may have been removed when the sample data was reset.', h`<a class="btn primary" href="guests.html">All guests</a>`);
      const trips = W.trips(g.id), next = trips.filter((x) => x.tour.end >= W.TODAY).pop(), p = W.passportState(g, next && next.tour), partner = g.partnerId && W.get('guests', g.partnerId), fb = W.all('feedback').filter((f) => f.guestId === g.id), hist = W.all('audit').filter((a) => a.entityId === g.id || W.all('tourGuests').some((s) => s.guestId === g.id && s.id === a.entityId)).slice(-6).reverse();
      const em = g.emergency || {}, none = h`<span class="late">Not recorded</span>`;
      return h`<p class="crumb"><a href="guests.html">Guests</a></p>${W.head(`${g.title ? g.title + ' ' : ''}${W.name(g)}`, [g.nationality, W.age(g) + ' years old', g.home].filter(Boolean).join(', '))}
        ${W.hasAllergy(g) || g.medical ? h`<p class="note warn">${[W.hasAllergy(g) && `Allergy: ${g.allergies}`, g.medical].filter(Boolean).join('. ')}</p>` : ''}
        <div class="columns"><div><div class="panels">
          ${W.panel('personal', 'Personal details', W.facts([['Name, as on passport', `${g.title ? g.title + ' ' : ''}${W.name(g)}`], ['Date of birth', W.date(g.dob)], ['Email', g.email], ['Phone', g.phone], ['Home city', g.home], ['Home airport', g.airport]]))}
          ${W.panel('passport', 'Passport', h`${W.facts([['Nationality', g.nationality], ['Number', g.passport.no ? (shown ? g.passport.no : '•••• ' + g.passport.no.slice(-3)) : ''], ['Expires', g.passport.expiry ? W.date(g.passport.expiry) : ''], ['Check', W.badge(p.text)]])}<p class="hint">Showing or editing the number is recorded in the audit log.</p>`, g.passport.no ? W.btn(shown ? 'Hide number' : 'Show number', 'reveal', {}, 'small') : '')}
          ${W.panel('health', 'Food and health', W.facts([['Meals', g.meal], ['Allergies', g.allergies || h`<span class="late">Not recorded</span>`], ['Medical, staff only', g.medical], ['Mobility', g.mobility], ['Body weight', g.weight ? g.weight + ' kg' : '']]))}
          ${W.panel('room', 'Room', W.facts([['Room type', g.room], ['Travels with', partner ? W.guestLink(partner) : ''], ['Room requests', g.roomNote]]))}
          ${W.panel('emergency', 'Emergency contact', W.facts([['Name', em.name || none], ['Relationship', em.relation], ['Phone', em.phone || none]]))}
          ${W.panel('notes', 'Personal touches', g.notes ? h`<p>${g.notes}</p>` : h`<p class="muted">Nothing noted yet. Add what they love, how they take their tea, what to avoid.</p>`)}</div>
          <section><h2>Tours with us</h2>${trips.length ? W.table(['Tour', 'Dates', 'Status', 'Visa', 'Spent'], trips.map(({ seat, tour }) => h`<tr><th scope="row"><a href="tour.html?id=${tour.id}">${tour.name}</a></th><td>${W.range(tour.start, tour.end)}</td><td>${W.badge(W.status(tour))}</td><td>${W.badge(seat.visa.status)}</td><td class="num">${W.usd(seat.price)}</td></tr>`)) : h`<p class="muted">Not booked on a tour yet.</p>`}${fb.map((f) => h`<blockquote class="single"><p>${f.quote}</p><footer>${W.get('tours', f.tourId).name}, ${f.overall} of 5</footer></blockquote>`)}</section></div>
        <aside>${W.recentChanges(hist)}</aside></div>`;
    },
  });
})();
