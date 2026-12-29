(function () {
  const W = window.W, { h } = W;
  W.on('confirm-vendor', (el) => {
    const b = W.get('bookings', el.dataset.id);
    W.form({ title: `Confirm ${b.title}`, record: b, submit: 'Mark confirmed', intro: `Record the reply from ${W.get('vendors', b.vendorId).name}.`, fields: [{ name: 'ref', label: 'Vendor’s reference', required: true }], onSave: (v, opId) => { W.update('bookings', b.id, { ...v, status: 'Confirmed', hold: '' }, { opId, tourId: b.tourId, summary: `Confirmed ${b.title}` }); W.toast(`${b.title} confirmed`); } });
  });
  W.tourPage({
    tab: 'tour-messages',
    render: (t) => {
      const bk = W.bookingsOf(t.id), up = W.all('messages').filter((m) => m.kind === 'Update' && m.tourId === t.id).reverse(), last = up[0], stale = t.itineraryChangedAt && (!last || last.at < t.itineraryChangedAt) && W.seats(t.id).length;
      const rank = { 'Changed since sent': 0, 'Not sent': 1, 'Up to date': 2 }, rows = bk.map((b) => ({ b, r: W.rosterState(b) })).sort((a, b) => rank[a.r.state] - rank[b.r.state]);
      return h`${W.head('Vendor rosters', 'Each vendor gets only what they need. If anything changes after sending, it is flagged here.', '', 2)}
        ${rows.length ? W.table(['Booking', 'Roster', 'What changed', 'Vendor', ''], rows.map(({ b, r }) => { const v = W.get('vendors', b.vendorId); return h`<tr><th scope="row">${b.title}<small>${v.name}</small></th><td>${W.badge(r.state)}${r.last ? h`<small>Sent ${W.short(r.last.at)} by ${W.userName(r.last.by).split(' ')[0]}</small>` : ''}</td><td>${r.diffs.length ? h`<ul class="diffs">${r.diffs.slice(0, 4).map((x) => h`<li>${x}</li>`)}${r.diffs.length > 4 ? h`<li>and ${r.diffs.length - 4} more</li>` : ''}</ul>` : '–'}</td><td>${W.badge(b.status)}</td><td class="row-actions">${W.btn(r.last ? 'Send update' : 'Send roster', 'send-roster', { id: b.id }, 'small ' + (r.state === 'Up to date' ? '' : 'primary'))}${W.btn('Download', 'csv-roster', { id: b.id }, 'small')}${b.status === 'Confirmed' ? '' : W.btn('Mark confirmed', 'confirm-vendor', { id: b.id }, 'small')}</td></tr>`; })) : W.empty('No vendors booked', 'Rosters are built from bookings.', h`<a class="btn primary" href="tour-bookings.html?id=${t.id}">Open bookings</a>`)}
        ${W.head('Updates to guests', '', W.btn('Write an update', 'send-update', { id: t.id }, 'primary'), 2)}
        ${stale ? h`<p class="note warn">The itinerary changed on ${W.short(t.itineraryChangedAt)} at ${W.time(t.itineraryChangedAt)} and guests have not been told. ${W.btn('Tell guests', 'send-update', { id: t.id, template: 'Itinerary has changed' }, 'small')}</p>` : ''}
        ${up.length ? W.table(['Subject', 'To', 'By', 'Sent'], up.map((m) => h`<tr><th scope="row"><button type="button" class="link" data-act="view-message" data-id="${m.id}">${m.subject}</button></th><td>${m.to}</td><td>${m.channel}</td><td>${W.short(m.at)}, ${W.time(m.at)}<small>${W.userName(m.by)}</small></td></tr>`)) : W.empty('No updates sent', 'Packing lists, pick-up details and changes all go from here.')}`;
    },
  });
  if (W.me() && W.param('compose') === 'change' && W.get('tours', W.param('id'))) W.acts['send-update']({ dataset: { id: W.param('id'), template: 'Itinerary has changed' } });
})();
