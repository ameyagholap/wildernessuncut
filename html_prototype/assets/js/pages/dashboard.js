/* Today: who is travelling now, and what needs attention, soonest departure first. */
(function () {
  const W = window.W, { h } = W;
  W.page({
    nav: 'dashboard', title: 'Today',
    render: () => {
      const tours = [...W.all('tours')].sort((a, b) => (a.start < b.start ? -1 : 1));
      const live = tours.filter((t) => W.status(t) === 'On tour'), next = tours.filter((t) => W.status(t) === 'Upcoming');
      const todo = [...live, ...next, ...tours.filter((t) => W.status(t) === 'Completed')].map((t) => ({ t, c: W.checks(t) })).filter((x) => x.c.length);
      const calls = W.all('enquiries').filter((e) => !['Won', 'Lost'].includes(e.stage) && e.nextOn && e.nextOn <= W.TODAY).sort((a, b) => (a.nextOn < b.nextOn ? -1 : 1));
      const soon = next.filter((t) => W.daysBetween(W.TODAY, t.end) <= 60 || t === next[0]);
      const occ = [...live, ...soon].flatMap((t) => W.seats(t.id).flatMap((s) => W.occasions(t, s).filter((o) => !o.date || o.date >= W.TODAY).map((o) => ({ ...o, t, g: W.get('guests', s.guestId) })))).sort((a, b) => ((a.date || '9') < (b.date || '9') ? -1 : 1));
      return h`${W.head('Today', W.date(W.TODAY, { dow: 1 }))}
        ${live.map((t) => {
          const n = W.daysBetween(t.start, W.TODAY) + 1, d = t.days[n - 1], stay = W.bookingsOf(t.id).find((b) => b.type === 'Hotel' && b.from <= n && b.to > n);
          return h`<section class="live" style="background-image:linear-gradient(90deg,rgba(38,47,41,.95) 0%,rgba(38,47,41,.86) 55%,rgba(38,47,41,.3) 100%),url('assets/img/${t.cover}.jpg')">
            <div><p class="live-tag">On tour, day ${n} of ${t.days.length}</p><h2><a href="tour.html?id=${t.id}">${t.name}</a></h2><p>${d.title}, ${d.route}. ${W.seats(t.id).length} guests with ${W.userName(t.leaderId)}${stay ? h`, tonight at ${W.get('vendors', stay.vendorId).name}` : ''}.</p></div>
            <ol class="plan">${d.plan.split('\n').filter(Boolean).map((x) => h`<li><time>${x.slice(0, 5)}</time>${x.slice(6)}</li>`)}</ol></section>`;
        })}
        <div class="columns"><section><h2>Needs attention</h2>
          ${todo.length ? todo.map(({ t, c }) => h`<div class="todo"><header><h3><a href="tour.html?id=${t.id}">${t.name}</a></h3><span>${W.status(t) === 'Upcoming' ? `leaves in ${W.plural(W.daysBetween(W.TODAY, t.start), 'day')}` : W.status(t).toLowerCase()}</span></header>${W.checkList(c.slice(0, 5))}${c.length > 5 ? h`<a class="more" href="tour.html?id=${t.id}">All ${c.length} items</a>` : ''}</div>`) : W.empty('All clear', 'Every tour is ready for its date.')}</section>
        <aside>
          <section class="card"><h2>Next departures</h2><ul class="plain">${next.map((t) => h`<li><a href="tour.html?id=${t.id}">${t.name}</a><span>${W.short(t.start)} · ${W.seats(t.id).length} of ${t.cap} guests</span></li>`)}</ul></section>
          <section class="card"><h2>Enquiries to follow up</h2>${calls.length ? h`<ul class="plain">${calls.map((e) => h`<li><a href="enquiries.html?open=${e.id}">${e.name}</a><span>${e.next}${e.nextOn < W.TODAY ? h` <b class="late">due ${W.short(e.nextOn)}</b>` : ''}</span></li>`)}</ul>` : h`<p class="muted">Nothing due today.</p>`}</section>
          <section class="card"><h2>Moments to mark</h2>${occ.length ? h`<ul class="plain">${occ.map((o) => h`<li>${W.guestLink(o.g)}<span>${o.text}${o.date ? ', ' + W.short(o.date) : ''} · ${o.t.name}</span></li>`)}</ul>` : h`<p class="muted">No birthdays or anniversaries on the next tours.</p>`}</section>
        </aside></div>`;
    },
  });
})();
