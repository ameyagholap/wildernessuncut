/* Money for one tour (tour-money.html) and across all tours (payments.html). */
(function () {
  const W = window.W, { h } = W;
  const state = (p, due) => (p.paidOn ? 'Paid' : !p[due] ? 'No due date' : p[due] < W.TODAY ? 'Overdue' : p[due] <= W.addDays(W.TODAY, 14) ? 'Due soon' : 'Not due yet');
  W.on('pay-in', (el) => {
    const p = W.get('payments', el.dataset.id), s = W.get('tourGuests', p.seatId), g = W.get('guests', s.guestId);
    W.form({ title: `${p.label} from ${W.name(g)}`, submit: 'Record payment', intro: `${W.usd(p.amount)}, due ${W.date(p.due)}`, record: { paidOn: W.TODAY, method: 'Bank transfer' }, fields: [{ name: 'paidOn', label: 'Received on', type: 'date', max: W.TODAY, required: true, half: true }, { name: 'method', label: 'Method', type: 'select', options: ['Bank transfer', 'Card', 'Cheque'], required: true, half: true }, { name: 'ref', label: 'Reference', half: true }], onSave: (v, opId) => { W.update('payments', p.id, v, { opId, tourId: s.tourId, summary: `Recorded ${p.label.toLowerCase()} of ${W.usd(p.amount)} from ${W.name(g)}` }); W.toast('Payment recorded'); } });
  });
  W.on('pay-out', (el) => {
    const b = W.get('bookings', el.dataset.id);
    W.form({ title: `Pay ${W.get('vendors', b.vendorId).name}`, submit: 'Record payment', intro: `${W.usd(b.cost)} for ${b.title}`, record: { paidOn: W.TODAY }, fields: [{ name: 'paidOn', label: 'Paid on', type: 'date', max: W.TODAY, required: true, half: true }], onSave: (v, opId) => { W.update('bookings', b.id, v, { opId, tourId: b.tourId, summary: `Recorded ${W.usd(b.cost)} paid for ${b.title}` }); W.toast('Payment recorded'); } });
  });
  const tourCell = (id) => { const t = W.get('tours', id); return h`<td><a href="tour-money.html?id=${id}">${t.name}</a><small>${W.range(t.start, t.end)}</small></td>`; };
  const guestRows = (list, tour) => list.map((p) => { const s = W.get('tourGuests', p.seatId), st = state(p, 'due'); return h`<tr><th scope="row">${W.guestLink(W.get('guests', s.guestId))}</th>${tour ? tourCell(s.tourId) : ''}<td>${p.label}</td><td>${W.date(p.due)}</td><td>${W.badge(st)}${p.paidOn ? h`<small>${W.short(p.paidOn)}</small>` : ''}</td><td class="num">${W.usd(p.amount)}</td><td>${p.paidOn ? '' : W.btn('Record payment', 'pay-in', { id: p.id }, 'small')}</td></tr>`; });
  const vendorRows = (list, tour) => list.map((b) => h`<tr><th scope="row"><a href="vendor.html?id=${b.vendorId}">${W.get('vendors', b.vendorId).name}</a><small>${b.title}</small></th>${tour ? tourCell(b.tourId) : ''}<td>${W.date(b.payDue)}</td><td>${W.badge(state(b, 'payDue'))}${b.paidOn ? h`<small>${W.short(b.paidOn)}</small>` : ''}</td><td class="num">${W.usd(b.cost)}</td><td>${b.paidOn ? '' : W.btn('Record payment', 'pay-out', { id: b.id }, 'small')}</td></tr>`);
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
    return;
  }

  /* Payments: one tab per table, each with its own link. */
  const RANK = ['Overdue', 'Due soon', 'Not due yet', 'No due date', 'Paid'];
  const seat = (p) => W.get('tourGuests', p.seatId), guest = (p) => W.get('guests', seat(p).guestId), tourName = (id) => W.get('tours', id).name;
  const byStatus = (due) => (x) => RANK.indexOf(state(x, due)) + (x[due] || '');
  const receivable = () => W.all('payments').filter((p) => seat(p).status === 'Confirmed'), payable = () => W.all('bookings').filter((b) => b.cost);
  const LISTS = {
    guests: { due: 'due', amount: 'amount', all: receivable, heads: ['Guest', 'Tour', ...GH.slice(1)], rows: guestRows, find: 'Guest or tour', open: 'Still to come', paid: 'Received',
      text: (p) => `${W.name(guest(p))} ${tourName(seat(p).tourId)}`, keys: [(p) => guest(p).last + ' ' + guest(p).first, (p) => tourName(seat(p).tourId), (p) => p.label, (p) => p.due, byStatus('due'), (p) => p.amount], start: 3 },
    vendors: { due: 'payDue', amount: 'cost', all: payable, heads: ['Vendor', 'Tour', ...VH.slice(1)], rows: vendorRows, find: 'Vendor, booking or tour', open: 'Still to pay', paid: 'Paid',
      text: (b) => `${W.get('vendors', b.vendorId).name} ${b.title} ${tourName(b.tourId)}`, keys: [(b) => W.get('vendors', b.vendorId).name, (b) => tourName(b.tourId), (b) => b.payDue, byStatus('payDue'), (b) => b.cost], start: 2 },
  };
  const TABS = [['guests', 'Receivable from guests'], ['vendors', 'Payable to vendors'], ['tours', 'By tour']];
  const tab = TABS.some(([k]) => k === W.param('tab')) ? W.param('tab') : 'guests', L = LISTS[tab];
  let q = '', show = 'open';
  const { sort, order: sorted } = L ? W.sortable(L.keys, () => rows(), L.start) : {};
  const rows = () => {
    const list = L.all().filter((x) => (show === 'open' ? !x.paidOn : show === 'late' ? state(x, L.due) === 'Overdue' : show === 'paid' ? x.paidOn : true) && L.text(x).toLowerCase().includes(q.toLowerCase().trim())).sort(sorted);
    return h`<p class="muted" role="status">${W.plural(list.length, 'payment')}, ${W.usd(W.sum(list, (x) => x[L.amount]))}</p>${list.length ? W.table(L.heads, L.rows(list, true), '', sort) : W.empty('No payments match', 'Try a different name or change the filter.')}`;
  };
  const byTour = () => W.table(['Tour', 'Sales', 'Received', 'Vendor costs', 'Left over'], [...W.all('tours')].sort((a, b) => (a.start < b.start ? -1 : 1)).map((t) => { const m = W.money(t); return h`<tr><th scope="row"><a href="tour-money.html?id=${t.id}">${t.name}</a><small>${W.range(t.start, t.end)}</small></th><td>${W.usd(m.revenue)}</td><td>${W.usd(m.received)}</td><td>${W.usd(m.cost)}</td><td>${W.usd(m.margin)}</td></tr>`; }));
  W.page({
    nav: 'payments', title: `${TABS.find(([k]) => k === tab)[1]}, Payments`,
    render: () => {
      const pay = receivable().filter((p) => !p.paidOn), late = pay.filter((p) => state(p, 'due') === 'Overdue'), out = payable().filter((b) => !b.paidOn);
      return h`${W.head('Payments', 'In US dollars, across every tour')}
        <dl class="sums"><div><dt>Overdue from guests</dt><dd class="${late.length ? 'late' : ''}">${W.usd(W.sum(late, (p) => p.amount))}</dd></div><div><dt>Still to come from guests</dt><dd>${W.usd(W.sum(pay, (p) => p.amount))}</dd></div><div><dt>Still to pay vendors</dt><dd>${W.usd(W.sum(out, (b) => b.cost))}</dd></div></dl>
        <nav class="tabs" aria-label="Payment lists">${TABS.map(([k, l]) => h`<a href="payments.html?tab=${k}" ${k === tab ? W.raw('aria-current="page"') : ''}>${l}</a>`)}</nav>
        ${L ? h`<div class="filters"><div class="field"><label for="q">Search</label><input id="q" type="search" value="${q}" placeholder="${L.find}"></div><div class="field"><label for="show">Show</label><select id="show">${[['open', L.open], ['late', 'Overdue'], ['paid', L.paid], ['', 'All payments']].map(([v, l]) => h`<option value="${v}" ${v === show ? 'selected' : ''}>${l}</option>`)}</select></div></div><div id="rows">${rows()}</div>` : byTour()}`;
    },
    after: (m) => {
      if (!L) return;
      const up = () => { q = m.querySelector('#q').value; show = m.querySelector('#show').value; m.querySelector('#rows').innerHTML = String(rows()); };
      m.querySelector('#q').addEventListener('input', up); m.querySelector('#show').addEventListener('change', up);
    },
  });
})();
