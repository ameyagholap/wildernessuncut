(function () {
  const W = window.W, { h } = W;
  let q = W.param('q'), only = '';
  W.on('add', () => W.guestForm(null, (id) => { location.href = `guest.html?id=${id}`; }));
  const rows = () => {
    const list = W.all('guests').filter((g) => `${W.name(g)} ${g.nationality} ${g.home} ${g.meal} ${g.allergies}`.toLowerCase().includes(q.toLowerCase().trim())).filter((g) => (only === 'passport' ? W.passportState(g).level === 'bad' : only === 'allergy' ? W.hasAllergy(g) : only === 'repeat' ? W.trips(g.id).length > 1 : true)).sort((a, b) => (a.last + a.first < b.last + b.first ? -1 : 1));
    return list.length ? W.table(['Guest', 'Home', 'Passport', 'Meals and allergies', 'Next tour', 'Trips'], list.map((g) => { const tr = W.trips(g.id), next = tr.filter((x) => x.tour.end >= W.TODAY).pop(), p = W.passportState(g, next && next.tour); return h`<tr><th scope="row">${W.guestLink(g)}<small>${g.nationality}</small></th><td>${g.home || '–'}</td><td>${W.badge(p.text)}</td><td>${g.meal}${W.hasAllergy(g) ? h`<small class="late">Allergy: ${g.allergies}</small>` : ''}</td><td>${next ? h`<a href="tour.html?id=${next.tour.id}">${next.tour.name}</a><small>${W.short(next.tour.start)}</small>` : '–'}</td><td class="num">${tr.length}</td></tr>`; })) : W.empty('No guests match', 'Try a different name or clear the filter.');
  };
  W.page({
    nav: 'guests', title: 'Guests',
    render: () => h`${W.head('Guests', `${W.all('guests').length} people, with everything we know about looking after them`, W.btn('Add guest', 'add', {}, 'primary'))}
      <div class="filters"><div class="field"><label for="q">Search</label><input id="q" type="search" value="${q}" placeholder="Name, city, meal or allergy"></div><div class="field"><label for="only">Show</label><select id="only">${[['', 'Everyone'], ['passport', 'Passport problems'], ['allergy', 'Has an allergy'], ['repeat', 'More than one tour']].map(([v, l]) => h`<option value="${v}" ${v === only ? 'selected' : ''}>${l}</option>`)}</select></div></div><div id="rows">${rows()}</div>`,
    after: (m) => { const up = () => { q = m.querySelector('#q').value; only = m.querySelector('#only').value; m.querySelector('#rows').innerHTML = String(rows()); }; m.querySelector('#q').addEventListener('input', up); m.querySelector('#only').addEventListener('change', up); },
  });
})();
