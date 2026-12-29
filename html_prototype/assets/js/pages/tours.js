(function () {
  const W = window.W, { h } = W;
  W.on('add', () => W.form({
    title: 'Add a tour', submit: 'Add tour', record: { cap: 12, days: 8, leaderId: 'u2', cover: 'bandhavgarh' },
    fields: [{ name: 'name', label: 'Tour name', required: true }, { name: 'place', label: 'Destination', required: true, half: true }, { name: 'leaderId', label: 'Tour leader', type: 'select', options: W.all('users').filter((u) => u.active).map((u) => [u.id, u.name]), required: true, half: true }, { name: 'start', label: 'First day', type: 'date', min: W.TODAY, required: true, half: true }, { name: 'days', label: 'Number of days', type: 'number', min: 2, max: 40, required: true, half: true }, { name: 'price', label: 'Price per person, USD', type: 'number', min: 1, required: true, half: true }, { name: 'supplement', label: 'Single supplement, USD', type: 'number', min: 0, half: true }, { name: 'cap', label: 'Places', type: 'number', min: 1, max: 12, required: true, half: true, hint: 'Groups are kept to 12' }, { name: 'cover', label: 'Photo', type: 'select', options: [['bandhavgarh', 'Tigers'], ['leopards', 'Leopard'], ['satpura', 'Sloth bear'], ['mosaic', 'Tiger at rest'], ['botswana', 'Delta'], ['kafue', 'Giraffe at sunset']], required: true, half: true }],
    onSave: (v, opId) => {
      const id = W.uid('tour'), days = Array.from({ length: v.days }, (_, i) => ({ n: i + 1, route: i ? 'To be planned' : `Arrive, ${v.place}`, title: i ? `Day ${i + 1}` : 'Welcome', text: '', plan: '', meals: 'Breakfast, lunch, dinner' }));
      W.insert('tours', { id, ...v, days, end: W.addDays(v.start, v.days - 1), medical: false, packing: '', visaNote: '', itineraryChangedAt: '' }, { opId, tourId: id, summary: `Added tour ${v.name}` });
      W.toast(`${v.name} added`, { href: `tour-itinerary.html?id=${id}`, label: 'Plan the days' });
    },
  }));
  W.page({
    nav: 'tours', title: 'Tours',
    render: () => {
      const by = (st) => W.all('tours').filter((t) => W.status(t) === st).sort((a, b) => (a.start < b.start ? -1 : 1));
      const card = (t) => { const c = W.checks(t), o = W.open(t), held = W.held(t); return h`<a class="tour-card" href="tour.html?id=${t.id}"><img src="assets/img/${t.cover}.jpg" alt="" loading="lazy"><div><h3>${t.name}</h3><p>${W.range(t.start, t.end)}<br>${t.place}</p><p>${W.seats(t.id).length} guests${held ? `, ${held} held` : ''}, ${o > 0 ? `${W.plural(o, 'place')} open` : 'full'}<br>${W.usd(t.price)} per person</p>${c.length ? h`<p class="card-check ${c[0].level}">${W.plural(c.length, 'item')} to sort out</p>` : h`<p class="card-check ok">Nothing outstanding</p>`}</div></a>`; };
      return h`${W.head('Tours', '', W.btn('Add tour', 'add', {}, 'primary'))}${[['On tour', 'On tour now'], ['Upcoming', 'Upcoming'], ['Completed', 'Completed']].map(([k, l]) => (by(k).length ? h`<h2>${l}</h2><div class="tour-grid">${by(k).map(card)}</div>` : ''))}`;
    },
  });
})();
