/* Bookings against tour days: a day-by-day chart, then the detail. */
(function () {
  const W = window.W, { h } = W;
  const form = (t, b) => {
    const payDue = (b && b.payDue) || W.addDays(t.start, -15);
    const days = t.days.map((d) => [d.n, `Day ${d.n}, ${W.date(W.dayDate(t, d.n), { dow: 1, year: false })}`]);
    W.form({
      title: b ? b.title : 'Add a booking', wide: true, record: b || { type: 'Hotel', status: 'To book', from: 1, to: 2, cost: 0 }, submit: b ? 'Save' : 'Add booking',
      fields: [{ name: 'title', label: 'What is it', required: true, half: true }, { name: 'type', label: 'Type', type: 'select', options: [['Hotel', 'Hotel or lodge'], ['Flight', 'Flight'], ['Charter', 'Charter flight'], ['Road', 'Road transfer'], ['Boat', 'Boat or cruise'], ['Safari', 'Safari and permits']], required: true, half: true },
        { name: 'vendorId', label: 'Vendor', type: 'select', options: [['', 'Choose a vendor'], ...W.all('vendors').map((v) => [v.id, `${v.name}, ${v.place}`])], required: true }, { name: 'from', label: 'From (check-in)', type: 'select', options: days, required: true, half: true }, { name: 'to', label: 'To (check-out)', type: 'select', options: days, required: true, half: true },
        { name: 'times', label: 'Times or flight number', half: true }, { name: 'meets', label: 'Meets guest flights', type: 'select', options: [['', 'No'], ['arrival', 'Arrivals'], ['departure', 'Departures']], half: true, hint: 'Checks pick-ups against flight times' }, { name: 'status', label: 'Status', type: 'select', options: ['To book', 'Requested', 'Confirmed'], required: true, half: true }, { name: 'ref', label: 'Vendor’s reference', half: true }, { name: 'hold', label: 'Hold expires', type: 'date', half: true }, { name: 'cost', label: 'Cost, USD', type: 'number', min: 0, half: true }, { name: 'payDue', label: 'Payment due', type: 'date', required: true, half: true, value: payDue, hint: b ? '' : 'Starts at 15 days before the tour' }, { name: 'notes', label: 'Notes', type: 'textarea' }],
      extra: b ? h`<button type="button" class="link danger-text" data-act="remove" data-id="${b.id}">Remove this booking</button>` : '',
      validate: (v) => (+v.to < +v.from ? 'The last day is before the first day.' : v.type === 'Hotel' && +v.to === +v.from ? 'A stay needs at least one night.' : v.status === 'Confirmed' && !v.ref ? 'Add the vendor’s reference to mark this confirmed.' : ''),
      onSave: (v, opId) => {
        v.from = +v.from; v.to = +v.to; if (v.status === 'Confirmed') v.hold = '';
        if (b) { const r = W.update('bookings', b.id, v, { opId, tourId: t.id, summary: `Edited booking ${v.title}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); }
        else W.insert('bookings', { id: W.uid('bk'), tourId: t.id, paidOn: '', ...v }, { opId, tourId: t.id, summary: `Added booking ${v.title}` });
      },
    });
  };
  W.on('add', (el) => form(W.get('tours', el.dataset.id)));
  W.on('edit', (el) => { const b = W.get('bookings', el.dataset.id); form(W.get('tours', b.tourId), b); });
  W.on('remove', (el) => {
    const b = W.get('bookings', el.dataset.id); el.closest('dialog').close();
    W.confirm({ title: `Remove ${b.title}?`, text: 'Its room or vehicle plan goes too. This does not cancel it with the vendor; tell them separately.', yes: 'Remove booking', danger: true, onYes: () => { W.commit({ action: 'Removed', entity: 'bookings', id: b.id, tourId: b.tourId, summary: `Removed booking ${b.title}` }, (d) => { d.bookings = d.bookings.filter((x) => x.id !== b.id); d.groups = d.groups.filter((x) => x.bookingId !== b.id); }); W.refresh(); } });
  });
  W.tourPage({
    tab: 'tour-bookings',
    render: (t) => {
      const bk = W.bookingsOf(t.id), N = t.days.length;
      return h`${W.head('Bookings', 'Every hotel, flight, vehicle and permit, against the days it covers', W.btn('Add booking', 'add', { id: t.id }, 'primary'), 2)}
        ${bk.length ? h`<div class="legend"><span class="ok">Confirmed</span><span class="warn">Requested</span><span class="bad">To book</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Bookings by day"><div class="gantt" style="--n:${N}"><div class="g-head"><span></span>${t.days.map((d) => { const x = W.date(W.dayDate(t, d.n), { dow: 1, year: false }).split(' '); return h`<span class="${W.dayDate(t, d.n) === W.TODAY ? 'now' : ''}"><b>${d.n}</b>${x[0]}<br>${x[1]} ${x[2]}</span>`; })}</div>
          ${bk.map((b) => { const c = b.type === 'Hotel'; return h`<div class="g-row"><button type="button" class="g-label" data-act="edit" data-id="${b.id}">${W.icon(b.type)}<span>${b.title}</span></button><button type="button" tabindex="-1" aria-hidden="true" class="g-bar ${{ Confirmed: 'ok', Requested: 'warn', 'To book': 'bad' }[b.status]} ${c ? 'stay' : ''}" data-act="edit" data-id="${b.id}" style="grid-column:${b.from + 1}/${b.to + 2}"></button></div>`; })}</div></div>
        ${W.table(['Booking', 'Vendor', 'Days', 'Status', 'Reference', 'Cost', ''], bk.map((b) => h`<tr><th scope="row">${b.title}${b.times ? h`<small>${b.times}</small>` : ''}</th><td><a href="vendor.html?id=${b.vendorId}">${W.get('vendors', b.vendorId).name}</a></td><td>${b.from === b.to ? `Day ${b.from}` : `Day ${b.from} to ${b.to}`}<small>${W.short(W.dayDate(t, b.from))}${b.to > b.from ? ' – ' + W.short(W.dayDate(t, b.to)) : ''}</small></td><td>${W.badge(b.status)}${b.hold ? h`<small class="${b.hold <= W.addDays(W.TODAY, 3) ? 'late' : ''}">Hold ends ${W.short(b.hold)}</small>` : ''}</td><td>${b.ref || '–'}</td><td class="num">${W.usd(b.cost)}</td><td>${W.btn('Edit', 'edit', { id: b.id }, 'small')}</td></tr>`))}` : W.empty('Nothing booked yet', 'Start with the lodges; flights and vehicles follow from them.', W.btn('Add booking', 'add', { id: t.id }, 'primary'))}`;
    },
  });
  const o = W.param('open'); if (W.me() && o && W.get('bookings', o)) { const b = W.get('bookings', o); form(W.get('tours', b.tourId), b); }
})();
