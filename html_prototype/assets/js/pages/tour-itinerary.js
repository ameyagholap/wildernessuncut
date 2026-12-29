(function () {
  const W = window.W, { h } = W;
  W.on('edit-day', (el) => {
    const t = W.get('tours', el.dataset.id), n = +el.dataset.n, d = t.days[n - 1], p = `days.${n - 1}.`;
    W.form({
      title: `Day ${n}, ${W.date(W.dayDate(t, n), { dow: 1 })}`, wide: true, record: t,
      fields: [{ name: p + 'title', label: 'Title', required: true, half: true }, { name: p + 'route', label: 'Place or route', required: true, half: true }, { name: p + 'text', label: 'What guests read', type: 'textarea' }, { name: p + 'plan', label: 'Timings', type: 'textarea', rows: 6, hint: 'One per line, starting with the time: 06:15 Morning safari' }, { name: p + 'meals', label: 'Meals included', half: true }, { name: p + 'photo', label: 'Photo', type: 'photo' }],
      validate: (v) => { const bad = v[p + 'plan'].split('\n').filter((x) => x.trim() && !/^\d\d:\d\d \S/.test(x)); return bad.length ? `Start this line with a time such as 06:15: “${bad[0]}”` : ''; },
      onSave: (v, opId) => {
        const news = Object.keys(v).some((k) => k !== p + 'photo' && v[k] !== (W.getPath(t, k) || '')); // a new photo alone is not news for guests
        const r = W.update('tours', t.id, v, { opId, tourId: t.id, summary: `Edited day ${n} of ${t.name}` });
        if (!r.ok) { W.toast('Nothing changed'); return; }
        if (!news) { W.toast(`Day ${n} saved`); return; }
        W.quiet((x) => { x.tours.find((y) => y.id === t.id).itineraryChangedAt = W.now(); });
        W.toast(`Day ${n} saved. Guests have not been told.`, { href: `tour-messages.html?id=${t.id}&compose=change`, label: 'Write to guests' });
      },
    });
  });
  W.tourPage({
    tab: 'tour-itinerary',
    render: (t) => {
      const bk = W.bookingsOf(t.id);
      return h`${W.head('Itinerary', `${W.plural(t.days.length, 'day')}, with what is booked on each`, h`${W.btn('Print', 'print')}${W.btn('Write to guests', 'send-update', { id: t.id }, 'primary')}`, 2)}
        <ol class="itinerary">${t.days.map((d) => {
          const on = bk.filter((b) => (b.type === 'Hotel' ? b.from <= d.n && b.to > d.n : b.from <= d.n && b.to >= d.n)), date = W.dayDate(t, d.n), stay = on.find((b) => b.type === 'Hotel');
          const occ = W.seats(t.id).flatMap((s) => W.occasions(t, s).filter((o) => o.date === date).map((o) => `${W.personName(t, s.guestId)}: ${o.text}`));
          return h`<li class="${date === W.TODAY ? 'today' : ''}"><div class="day-mark"><b>Day ${d.n}</b><span>${W.date(date, { dow: 1, year: false })}</span></div><article class="day"><header><div><h3>${d.title}</h3><p class="muted">${d.route}</p></div>${W.btn('Edit', 'edit-day', { id: t.id, n: d.n }, 'small')}</header>
            ${d.photo ? h`<img class="day-photo" src="${W.photo(d.photo)}" alt="${(W.get('photos', d.photo) || {}).name || ''}" loading="lazy">` : ''}<p>${d.text}</p>${d.plan ? h`<ol class="plan">${d.plan.split('\n').filter(Boolean).map((x) => h`<li><time>${x.slice(0, 5)}</time>${x.slice(6)}</li>`)}</ol>` : ''}
            ${occ.map((o) => h`<p class="note">${o}</p>`)}
            <dl class="day-facts"><div><dt>Overnight</dt><dd>${stay ? W.get('vendors', stay.vendorId).name : d.n === t.days.length ? 'Tour ends' : h`<span class="late">No stay booked</span>`}</dd></div><div><dt>Meals</dt><dd>${d.meals || '–'}</dd></div></dl>
            ${on.length ? h`<ul class="day-bookings">${on.map((b) => h`<li>${W.icon(b.type)}<a href="tour-bookings.html?id=${t.id}&open=${b.id}">${b.title}</a>${b.times ? h`<span class="muted">${b.times}</span>` : ''}${W.badge(b.status)}</li>`)}</ul>` : ''}</article></li>`;
        })}</ol>`;
    },
  });
})();
