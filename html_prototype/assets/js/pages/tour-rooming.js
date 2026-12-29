(function () {
  const W = window.W, { h } = W;
  const make = (hotel) => (t) => {
    const bk = W.bookingsOf(t.id).filter((b) => (hotel ? b.type === 'Hotel' : b.type !== 'Hotel' && W.hasGroups(b)));
    return h`${W.head(hotel ? 'Rooms' : 'Vehicles', hotel ? 'Who sleeps where, at every stay. Drag a name, or click it to move.' : 'Who rides in what, with which driver. Drag a name, or click it to move.', '', 2)}
      ${bk.length ? h`<nav class="jump" aria-label="${hotel ? 'Stays' : 'Journeys'}">${bk.map((b) => { const n = W.unassigned(t, b).length + W.groupWarnings(t, b).length; return h`<a href="#${b.id}">${b.title}${n ? h` <span class="count" aria-label="${n} to fix">${n}</span>` : ''}</a>`; })}</nav>` : W.empty(hotel ? 'No stays booked' : 'No vehicles booked', 'Add a booking first, then plan who goes where.', h`<a class="btn primary" href="tour-bookings.html?id=${t.id}">Open bookings</a>`)}
      ${bk.map((b) => { const r = W.rosterState(b), v = W.get('vendors', b.vendorId); return h`<section class="stay" id="${b.id}"><header><div><h3>${b.title}</h3><p class="muted">${W.roster(b).when}. ${v.name}. ${W.badge(b.status)} Roster: ${W.badge(r.state)}</p></div><div class="actions">${W.btn('Copy a plan', 'copy-groups', { id: b.id }, 'small')}${W.btn(hotel ? 'Add room' : 'Add vehicle', 'add-group', { id: b.id }, 'small')}${W.btn(r.last ? 'Send update' : 'Send roster', 'send-roster', { id: b.id }, 'small ' + (r.state === 'Up to date' ? '' : 'primary'))}</div></header>${W.board(t, b)}</section>`; })}`;
  };
  const hotel = document.body.dataset.kind === 'rooms';
  let bound = false;
  W.tourPage({ tab: hotel ? 'tour-rooming' : 'tour-transport', render: make(hotel), after: (m) => { if (!bound) { bound = true; W.boardEvents(m); if (location.hash) { const x = document.getElementById(location.hash.slice(1)); if (x) x.scrollIntoView(); } } } });
})();
