/* Vendor list (vendors.html) and one vendor (vendor.html). */
(function () {
  const W = window.W, { h } = W, one = document.body.dataset.kind === 'one';
  const TYPES = { Hotel: 'Hotels and lodges', Flight: 'Airlines', Charter: 'Charter flights', Road: 'Buses, vans and cars', Boat: 'Boats and cruises', Safari: 'Safaris and permits' };
  const form = (v) => W.form({
    title: v ? `Edit ${v.name}` : 'Add a vendor', record: v || { type: 'Hotel', channel: 'Email' }, submit: v ? 'Save' : 'Add vendor',
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'type', label: 'Type', type: 'select', options: Object.entries(TYPES), required: true, half: true }, { name: 'place', label: 'Location', required: true, half: true }, { name: 'contact', label: 'Contact person', required: true, half: true }, { name: 'channel', label: 'Best reached by', type: 'select', options: ['Email', 'WhatsApp'], required: true, half: true }, { name: 'email', label: 'Email', type: 'email', required: true, half: true }, { name: 'phone', label: 'Phone', half: true }, { name: 'notes', label: 'Good to know', type: 'textarea' }],
    onSave: (x, opId) => { if (v) { const r = W.update('vendors', v.id, x, { opId, summary: `Edited vendor ${x.name}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); } else W.insert('vendors', { id: W.uid('v'), ...x }, { opId, summary: `Added vendor ${x.name}` }); },
  });
  W.on('add', () => form());
  W.on('edit', () => form(W.get('vendors', W.param('id'))));
  const active = (id) => W.all('bookings').filter((b) => b.vendorId === id && W.get('tours', b.tourId).end >= W.TODAY);
  if (one) {
    W.init();
    W.page({
      nav: 'vendors', title: (W.get('vendors', W.param('id')) || { name: 'Vendor' }).name,
      render: () => {
        const v = W.get('vendors', W.param('id'));
        if (!v) return W.empty('Vendor not found', 'It may have been removed when the sample data was reset.', h`<a class="btn primary" href="vendors.html">All vendors</a>`);
        const bk = W.all('bookings').filter((b) => b.vendorId === v.id).sort((a, b) => (W.dayDate(W.get('tours', a.tourId), a.from) < W.dayDate(W.get('tours', b.tourId), b.from) ? -1 : 1)), ms = W.all('messages').filter((m) => m.vendorId === v.id).reverse();
        return h`<p class="crumb"><a href="vendors.html">Vendors</a></p>${W.head(v.name, `${TYPES[v.type]}, ${v.place}`, W.btn('Edit', 'edit', {}, 'primary'))}
          <div class="columns"><div><h2>Bookings</h2>${bk.length ? W.table(['Booking', 'Dates', 'Status', 'Roster', 'Cost', ''], bk.map((b) => { const t = W.get('tours', b.tourId), r = W.rosterState(b), over = t.end < W.TODAY; return h`<tr><th scope="row"><a href="tour-bookings.html?id=${t.id}&open=${b.id}">${b.title}</a><small>${t.name}</small></th><td>${b.from === b.to ? W.date(W.dayDate(t, b.from)) : W.range(W.dayDate(t, b.from), W.dayDate(t, b.to))}</td><td>${W.badge(b.status)}</td><td>${over ? '–' : W.badge(r.state)}</td><td class="num">${W.usd(b.cost)}</td><td>${over ? '' : W.btn(r.last ? 'Send update' : 'Send roster', 'send-roster', { id: b.id }, 'small')}</td></tr>`; })) : h`<p class="muted">Not used on a tour yet.</p>`}
            <h2>Messages sent</h2>${ms.length ? h`<ul class="rows">${ms.map((m) => h`<li><span><button type="button" class="link" data-act="view-message" data-id="${m.id}">${m.subject}</button><small>${m.channel}, ${W.short(m.at)} ${W.time(m.at)} by ${W.userName(m.by)}</small></span></li>`)}</ul>` : h`<p class="muted">Nothing sent yet.</p>`}</div>
          <aside><section class="card"><h2>Contact</h2><dl class="facts">${[['Person', v.contact], ['Email', v.email], ['Phone', v.phone], ['Best reached by', v.channel]].map(([k, x]) => h`<div><dt>${k}</dt><dd>${x || '–'}</dd></div>`)}</dl></section>${v.notes ? h`<section class="card"><h2>Good to know</h2><p>${v.notes}</p></section>` : ''}</aside></div>`;
      },
    });
  } else W.page({
    nav: 'vendors', title: 'Vendors',
    render: () => h`${W.head('Vendors', 'Everyone who helps deliver a tour', W.btn('Add vendor', 'add', {}, 'primary'))}${Object.entries(TYPES).map(([k, l]) => { const list = W.all('vendors').filter((v) => v.type === k); return list.length ? h`<h2>${l}</h2>${W.table(['Name', 'Location', 'Contact', 'Best reached by', 'Bookings'], list.map((v) => h`<tr><th scope="row"><a href="vendor.html?id=${v.id}">${v.name}</a></th><td>${v.place}</td><td>${v.contact}</td><td>${v.channel}</td><td class="num">${active(v.id).length}</td></tr>`), 'fixed')}` : ''; })}`,
  });
})();
