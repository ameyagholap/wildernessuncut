/* Vendor list (vendors.html) and one vendor (vendor.html). */
(function () {
  const W = window.W, { h } = W, one = document.body.dataset.kind === 'one';
  const TYPES = { Hotel: 'Hotels and lodges', Flight: 'Airlines', Charter: 'Charter flights', Road: 'Buses, vans and cars', Boat: 'Boats and cruises', Safari: 'Safaris and permits' };
  const GROUPS = [
    { key: 'details', label: 'Vendor details', fields: [{ name: 'name', label: 'Name', required: true }, { name: 'type', label: 'Type', type: 'select', options: Object.entries(TYPES), required: true, half: true }, { name: 'place', label: 'Location', required: true, half: true }] },
    { key: 'contact', label: 'Contact', fields: [{ name: 'contact', label: 'Contact person', required: true, half: true }, { name: 'channel', label: 'Best reached by', type: 'select', options: ['Email', 'WhatsApp'], required: true, half: true }, { name: 'email', label: 'Email', type: 'email', required: true, half: true }, { name: 'phone', label: 'Phone', half: true }] },
    { key: 'notes', label: 'Good to know', fields: [{ name: 'notes', label: 'What to remember', type: 'textarea', hint: 'Notice they need, what they can and cannot do, the best time to reach them' }] },
  ];
  const add = () => W.form({
    title: 'Add a vendor', submit: 'Add vendor', record: { type: 'Hotel', channel: 'Email' }, fields: GROUPS.flatMap((x) => x.fields),
    onSave: (x, opId) => { W.insert('vendors', { id: W.uid('v'), ...x }, { opId, summary: `Added vendor ${x.name}` }); },
  });
  const edit = (v, key) => {
    const { label, fields } = GROUPS.find((x) => x.key === key), what = label.toLowerCase();
    W.form({
      title: `Edit ${what}`, intro: v.name, record: v, fields,
      onSave: (x, opId) => { const r = W.update('vendors', v.id, x, { opId, summary: `Edited ${what} for ${x.name || v.name}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); },
    });
  };
  W.on('add', add);
  W.on('edit', (el) => edit(W.get('vendors', W.param('id')), el.dataset.group));
  const active = (id) => W.all('bookings').filter((b) => b.vendorId === id && W.get('tours', b.tourId).end >= W.TODAY);
  if (one) {
    W.init();
    W.page({
      nav: 'vendors', title: (W.get('vendors', W.param('id')) || { name: 'Vendor' }).name,
      render: () => {
        const v = W.get('vendors', W.param('id'));
        if (!v) return W.empty('Vendor not found', 'It may have been removed when the sample data was reset.', h`<a class="btn primary" href="vendors.html">All vendors</a>`);
        const bk = W.all('bookings').filter((b) => b.vendorId === v.id).sort((a, b) => (W.dayDate(W.get('tours', a.tourId), a.from) < W.dayDate(W.get('tours', b.tourId), b.from) ? -1 : 1)), ms = W.all('messages').filter((m) => m.vendorId === v.id).reverse();
        return h`<p class="crumb"><a href="vendors.html">Vendors</a></p>${W.head(v.name, `${TYPES[v.type]}, ${v.place}`)}
          <div class="columns"><div><div class="panels">
            ${W.panel('details', 'Vendor details', W.facts([['Name', v.name], ['Type', TYPES[v.type]], ['Location', v.place]]))}
            ${W.panel('contact', 'Contact', W.facts([['Person', v.contact], ['Email', v.email], ['Phone', v.phone], ['Best reached by', v.channel]]))}
            ${W.panel('notes', 'Good to know', v.notes ? h`<p>${v.notes}</p>` : h`<p class="muted">Nothing noted yet. Add the notice they need, what they can and cannot do, the best time to reach them.</p>`)}</div>
            <h2>Bookings</h2>${bk.length ? W.table(['Booking', 'Dates', 'Status', 'Roster', 'Cost', ''], bk.map((b) => { const t = W.get('tours', b.tourId), r = W.rosterState(b), over = t.end < W.TODAY; return h`<tr><th scope="row"><a href="tour-bookings.html?id=${t.id}&open=${b.id}">${b.title}</a><small>${t.name}</small></th><td>${b.from === b.to ? W.date(W.dayDate(t, b.from)) : W.range(W.dayDate(t, b.from), W.dayDate(t, b.to))}</td><td>${W.badge(b.status)}</td><td>${over ? '–' : W.badge(r.state)}</td><td class="num">${W.usd(b.cost)}</td><td>${over ? '' : W.btn(r.last ? 'Send update' : 'Send roster', 'send-roster', { id: b.id }, 'small')}</td></tr>`; })) : h`<p class="muted">Not used on a tour yet.</p>`}
            <h2>Messages sent</h2>${ms.length ? h`<ul class="rows">${ms.map((m) => h`<li><span><button type="button" class="link" data-act="view-message" data-id="${m.id}">${m.subject}</button><small>${m.channel}, ${W.short(m.at)} ${W.time(m.at)} by ${W.userName(m.by)}</small></span></li>`)}</ul>` : h`<p class="muted">Nothing sent yet.</p>`}</div>
          <aside>${W.recentChanges(W.all('audit').filter((a) => a.entityId === v.id).slice(-6).reverse())}</aside></div>`;
      },
    });
    return;
  }

  let q = '', type = '';
  const { sort, order } = W.sortable([(x) => x.v.name, (x) => TYPES[x.v.type], (x) => x.v.place, (x) => x.v.contact, (x) => x.v.channel, (x) => x.bookings], () => rows());
  const rows = () => {
    const list = W.all('vendors').filter((v) => (!type || v.type === type) && `${v.name} ${TYPES[v.type]} ${v.place} ${v.contact}`.toLowerCase().includes(q.toLowerCase().trim())).map((v) => ({ v, bookings: active(v.id).length })).sort(order);
    return list.length ? W.table(['Vendor', 'Type', 'Location', 'Contact', 'Best reached by', 'Bookings'], list.map(({ v, bookings }) => h`<tr><th scope="row"><a href="vendor.html?id=${v.id}">${v.name}</a></th><td>${TYPES[v.type]}</td><td>${v.place}</td><td>${v.contact}</td><td>${v.channel}</td><td class="num">${bookings}</td></tr>`), '', sort) : W.empty('No vendors match', 'Try a different name or choose all types.');
  };
  W.page({
    nav: 'vendors', title: 'Vendors',
    render: () => h`${W.head('Vendors', `${W.all('vendors').length} partners who help deliver a tour`, W.btn('Add vendor', 'add', {}, 'primary'))}
      <div class="filters"><div class="field"><label for="q">Search</label><input id="q" type="search" value="${q}" placeholder="Name, location or contact"></div><div class="field"><label for="type">Type of vendor</label><select id="type"><option value="">All types</option>${Object.entries(TYPES).map(([k, l]) => h`<option value="${k}" ${k === type ? 'selected' : ''}>${l}</option>`)}</select></div></div><div id="rows">${rows()}</div>`,
    after: (m) => { const up = () => { q = m.querySelector('#q').value; type = m.querySelector('#type').value; m.querySelector('#rows').innerHTML = String(rows()); }; m.querySelector('#q').addEventListener('input', up); m.querySelector('#type').addEventListener('change', up); },
  });
})();
