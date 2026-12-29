/* Money for one tour (tour-money.html) and across all tours (payments.html). */
(function () {
  const W = window.W, { h } = W;
  const state = (p, due) => (p.paidOn ? 'Paid' : p[due] < W.TODAY ? 'Overdue' : p[due] <= W.addDays(W.TODAY, 14) ? 'Due soon' : 'Not due yet');
  W.on('pay-in', (el) => {
    const p = W.get('payments', el.dataset.id), s = W.get('tourGuests', p.seatId), g = W.get('guests', s.guestId);
    W.form({ title: `${p.label} from ${W.name(g)}`, submit: 'Record payment', intro: `${W.usd(p.amount)}, due ${W.date(p.due)}`, record: { paidOn: W.TODAY, method: 'Bank transfer' }, fields: [{ name: 'paidOn', label: 'Received on', type: 'date', max: W.TODAY, required: true, half: true }, { name: 'method', label: 'Method', type: 'select', options: ['Bank transfer', 'Card', 'Cheque'], required: true, half: true }, { name: 'ref', label: 'Reference', half: true }], onSave: (v, opId) => { W.update('payments', p.id, v, { opId, tourId: s.tourId, summary: `Recorded ${p.label.toLowerCase()} of ${W.usd(p.amount)} from ${W.name(g)}` }); W.toast('Payment recorded'); } });
  });
  W.on('pay-out', (el) => {
    const b = W.get('bookings', el.dataset.id);
    W.form({ title: `Pay ${W.get('vendors', b.vendorId).name}`, submit: 'Record payment', intro: `${W.usd(b.cost)} for ${b.title}`, record: { paidOn: W.TODAY }, fields: [{ name: 'paidOn', label: 'Paid on', type: 'date', max: W.TODAY, required: true, half: true }], onSave: (v, opId) => { W.update('bookings', b.id, v, { opId, tourId: b.tourId, summary: `Recorded ${W.usd(b.cost)} paid for ${b.title}` }); W.toast('Payment recorded'); } });
  });
  const guestRows = (list, tour) => list.map((p) => { const s = W.get('tourGuests', p.seatId), st = state(p, 'due'); return h`<tr><th scope="row">${W.guestLink(W.get('guests', s.guestId))}${tour ? h`<small>${W.get('tours', s.tourId).name}</small>` : ''}</th><td>${p.label}</td><td>${W.date(p.due)}</td><td>${W.badge(st)}${p.paidOn ? h`<small>${W.short(p.paidOn)}</small>` : ''}</td><td class="num">${W.usd(p.amount)}</td><td>${p.paidOn ? '' : W.btn('Record payment', 'pay-in', { id: p.id }, 'small')}</td></tr>`; });
  const vendorRows = (list, tour) => list.map((b) => h`<tr><th scope="row">${W.get('vendors', b.vendorId).name}<small>${b.title}${tour ? ', ' + W.get('tours', b.tourId).name : ''}</small></th><td>${W.date(b.payDue)}</td><td>${W.badge(state(b, 'payDue'))}${b.paidOn ? h`<small>${W.short(b.paidOn)}</small>` : ''}</td><td class="num">${W.usd(b.cost)}</td><td>${b.paidOn ? '' : W.btn('Record payment', 'pay-out', { id: b.id }, 'small')}</td></tr>`);
  const order = (k) => (a, b) => (!a.paidOn !== !b.paidOn ? (a.paidOn ? 1 : -1) : a[k] < b[k] ? -1 : 1);
  const GH = ['Guest', 'Payment', 'Due', 'Status', 'Amount', ''], VH = ['Vendor', 'Due', 'Status', 'Amount', ''];
  if (document.body.dataset.kind === 'tour') {
    W.tourPage({
      tab: 'tour-money',
      render: (t) => {
        const m = W.money(t);
        return h`${W.head('Money', 'In US dollars. Costs are what has been entered on bookings so far.', '', 2)}
          <dl class="sums"><div><dt>Tour sales</dt><dd>${W.usd(m.revenue)}</dd><dd class="muted">${W.usd(m.received)} received</dd></div><div><dt>Vendor costs</dt><dd>${W.usd(m.cost)}</dd><dd class="muted">${W.usd(m.vendorPaid)} paid</dd></div><div><dt>Left over</dt><dd>${W.usd(m.margin)}</dd><dd class="muted">${m.revenue ? Math.round(m.margin / m.revenue * 100) + '% of sales' : 'No sales yet'}</dd></div><div><dt>Overdue from guests</dt><dd class="${m.overdue ? 'late' : ''}">${W.usd(m.overdue)}</dd></div></dl>
          <h3>From guests</h3>${m.payments.length ? W.table(GH, guestRows([...m.payments].sort(order('due')))) : h`<p class="muted">No guests booked yet.</p>`}
          <h3>To vendors</h3>${m.bookings.length ? W.table(VH, vendorRows([...m.bookings].sort(order('payDue')))) : h`<p class="muted">No bookings yet.</p>`}`;
      },
    });
  } else {
    W.page({
      nav: 'payments', title: 'Payments',
      render: () => {
        const active = new Set(W.all('tourGuests').filter((s) => s.status === 'Confirmed').map((s) => s.id)), pay = W.all('payments').filter((p) => active.has(p.seatId) && !p.paidOn).sort(order('due')), out = W.all('bookings').filter((b) => !b.paidOn && b.cost).sort(order('payDue')), late = pay.filter((p) => p.due < W.TODAY), tours = [...W.all('tours')].sort((a, b) => (a.start < b.start ? -1 : 1));
        return h`${W.head('Payments', 'In US dollars, across every tour')}
          <dl class="sums"><div><dt>Overdue from guests</dt><dd class="${late.length ? 'late' : ''}">${W.usd(W.sum(late, (p) => p.amount))}</dd></div><div><dt>Still to come from guests</dt><dd>${W.usd(W.sum(pay, (p) => p.amount))}</dd></div><div><dt>Still to pay vendors</dt><dd>${W.usd(W.sum(out, (b) => b.cost))}</dd></div></dl>
          <h2>By tour</h2>${W.table(['Tour', 'Sales', 'Received', 'Vendor costs', 'Left over'], tours.map((t) => { const m = W.money(t); return h`<tr><th scope="row"><a href="tour-money.html?id=${t.id}">${t.name}</a><small>${W.range(t.start, t.end)}</small></th><td>${W.usd(m.revenue)}</td><td>${W.usd(m.received)}</td><td>${W.usd(m.cost)}</td><td>${W.usd(m.margin)}</td></tr>`; }))}
          <h2>Due from guests</h2>${W.table(GH, guestRows(pay.slice(0, 20), true))}${pay.length > 20 ? h`<p class="muted">Showing the 20 due soonest of ${pay.length}.</p>` : ''}
          <h2>Due to vendors</h2>${W.table(VH, vendorRows(out.slice(0, 20), true))}${out.length > 20 ? h`<p class="muted">Showing the 20 due soonest of ${out.length}.</p>` : ''}`;
      },
    });
  }
})();
