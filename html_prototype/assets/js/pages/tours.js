(function () {
  const W = window.W, { h } = W;
  W.on('add', () => W.tourForm());
  W.page({
    nav: 'tours', title: 'Tours',
    render: () => {
      const by = (st) => W.all('tours').filter((t) => W.status(t) === st).sort((a, b) => (a.start < b.start ? -1 : 1));
      const card = (t) => { const c = W.checks(t), o = W.open(t), held = W.held(t); return h`<a class="tour-card" href="tour.html?id=${t.id}"><img src="${W.photo(t.cover)}" alt="" loading="lazy"><div><h3>${t.name}</h3><p>${W.range(t.start, t.end)}<br>${t.place}</p><p>${W.seats(t.id).length} guests${held ? `, ${held} held` : ''}, ${o > 0 ? `${W.plural(o, 'place')} open` : 'full'}<br>${W.usd(t.price)} per person</p>${c.length ? h`<p class="card-check ${c[0].level}">${W.plural(c.length, 'item')} to sort out</p>` : h`<p class="card-check ok">Nothing outstanding</p>`}</div></a>`; };
      return h`${W.head('Tours', '', W.btn('Add tour', 'add', {}, 'primary'))}${[['On tour', 'On tour now'], ['Upcoming', 'Upcoming'], ['Completed', 'Completed']].map(([k, l]) => (by(k).length ? h`<h2>${l}</h2><div class="tour-grid">${by(k).map(card)}</div>` : ''))}`;
    },
  });
})();
