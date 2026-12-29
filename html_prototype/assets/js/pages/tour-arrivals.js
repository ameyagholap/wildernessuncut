/* Guest flights from home and back, matched with the vehicle that meets each one. */
(function () {
  const W = window.W, { h } = W;
  W.on('flight', (el) => {
    const s = W.get('tourGuests', el.dataset.id), k = el.dataset.leg, g = W.get('guests', s.guestId), t = W.get('tours', s.tourId), arr = k === 'arrival', mate = g.partnerId && W.seats(t.id).find((x) => x.guestId === g.partnerId);
    W.form({
      title: `${W.name(g)}: flight ${arr ? 'in' : 'home'}`, record: s,
      fields: [{ name: `${k}.flight`, label: 'Flight number', required: true, half: true }, { name: `${k}.from`, label: arr ? 'Flying from' : 'Flying to', half: true, value: s[k].from || g.airport }, { name: `${k}.at`, label: arr ? 'Lands, local time' : 'Departs, local time', type: 'datetime-local', required: true, half: true }, ...(mate ? [{ name: 'both', label: `Same flight for ${W.get('guests', mate.guestId).first}`, type: 'check', value: true }] : [])],
      validate: (v) => { const d = v[`${k}.at`].slice(0, 10); return arr ? (d > W.addDays(t.start, 1) || d < W.addDays(t.start, -7) ? `That is not close to the first day, ${W.date(t.start)}.` : '') : d < t.start || d > W.addDays(t.end, 7) ? `That is not close to the last day, ${W.date(t.end)}.` : ''; },
      onSave: (v, opId) => {
        const both = v.both; delete v.both;
        const res = W.update('tourGuests', s.id, v, { opId, tourId: t.id, summary: `Changed ${k} flight for ${W.name(g)}` });
        const r2 = both && W.update('tourGuests', mate.id, v, { opId: opId + '-mate', tourId: t.id, summary: `Changed ${k} flight for ${W.name(W.get('guests', mate.guestId))}` });
        const b = W.bookingsOf(t.id).find((x) => x.meets === k), w = b ? W.groupWarnings(t, b) : [];
        W.toast(res.ok || (r2 && r2.ok) ? (w.length ? `Saved. Check the pick-up: ${w[0]}` : 'Saved') : 'Nothing changed', w.length ? { href: `tour-transport.html?id=${t.id}`, label: 'Open vehicles' } : null);
      },
    });
  });
  const leg = (t, k) => {
    const arr = k === 'arrival', seats = W.seats(t.id), done = seats.filter((s) => s[k].at).sort((a, b) => (a[k].at < b[k].at ? -1 : 1)), miss = seats.filter((s) => !s[k].at), b = W.bookingsOf(t.id).find((x) => x.meets === k), warns = b ? W.groupWarnings(t, b) : [];
    const pickup = (s) => { const g = b && W.groupsOf(b.id).find((x) => x.people.includes(s.guestId)); return g ? { g, at: g.time ? `${W.dayDate(t, b.from)}T${g.time}` : '' } : null; };
    const times = done.flatMap((s) => [s[k].at, (pickup(s) || {}).at]).filter(Boolean).sort();
    let strip = '';
    if (times.length > 1) {
      const lo = times[0].slice(0, 13) + ':00', span = Math.max(120, Math.ceil(W.minutesBetween(lo, times[times.length - 1]) / 60 + 0.5) * 60), pos = (x) => (W.minutesBetween(lo, x) / span * 100).toFixed(2), hours = span / 60, step = Math.ceil(hours / 8);
      const lbl = (i) => { const m = +lo.slice(11, 13) + i; return String(m % 24).padStart(2, '0') + ':00'; };
      strip = h`<div class="table-wrap" tabindex="0" role="region" aria-label="${arr ? 'Arrival' : 'Departure'} timeline"><div class="strip"><div class="strip-axis">${Array.from({ length: Math.floor(hours / step) + 1 }, (_, i) => h`<span style="left:${(i * step / hours * 100).toFixed(2)}%">${lbl(i * step)}</span>`)}</div>
        ${done.map((s) => { const p = pickup(s), f = s[k].at, bad = p && p.at && (arr ? W.minutesBetween(f, p.at) < 30 : W.minutesBetween(p.at, f) < 180); const [x, y] = p && p.at ? [f, p.at].sort() : [f, f]; return h`<div class="strip-row"><span>${W.personName(t, s.guestId)}</span><div>${p && p.at ? h`<i class="${bad ? 'bad' : ''}" style="left:${pos(x)}%;width:${(pos(y) - pos(x)).toFixed(2)}%"></i><em class="car ${bad ? 'bad' : ''}" style="left:${pos(p.at)}%" title="${p.g.name} ${p.g.time}"></em>` : ''}<em class="fly" style="left:${pos(f)}%" title="${s[k].flight} ${W.time(f)}"></em></div></div>`; })}</div></div>
        <div class="legend strip-key"><span class="fly">${arr ? 'Lands' : 'Flies'}</span><span class="car">Vehicle leaves</span><span class="bad">Too tight</span></div>`;
    }
    return h`${W.head(arr ? 'Flying in' : 'Flying home', `${done.length} of ${seats.length} flights recorded`, b ? h`<a class="btn" href="tour-transport.html?id=${t.id}#${b.id}">${arr ? 'Arrival' : 'Departure'} vehicles</a>` : '', 2)}
      ${warns.length ? h`<ul class="checks boxed">${warns.map((w) => h`<li class="bad"><span class="check-text">${w}</span></li>`)}</ul>` : ''}${strip}
      ${seats.length ? W.table(['Guest', 'Flight', arr ? 'From' : 'To', arr ? 'Lands' : 'Departs', 'Vehicle', ''], [...miss, ...done].map((s) => { const p = pickup(s); return h`<tr><th scope="row">${W.guestLink(W.get('guests', s.guestId))}</th><td>${s[k].flight || W.badge('Missing')}</td><td>${s[k].from || W.get('guests', s.guestId).airport || '–'}</td><td>${s[k].at ? `${W.date(s[k].at, { dow: 1, year: false })}, ${W.time(s[k].at)}` : '–'}</td><td>${p ? `${p.g.name}${p.g.time ? ', ' + p.g.time : ''}` : h`<span class="muted">Not assigned</span>`}</td><td>${W.btn(s[k].at ? 'Change' : 'Add flight', 'flight', { id: s.id, leg: k }, 'small')}</td></tr>`; })) : W.empty('No guests yet', 'Flights appear here once guests are confirmed.')}`;
  };
  W.tourPage({ tab: 'tour-arrivals', render: (t) => h`${leg(t, 'arrival')}${leg(t, 'departure')}` });
})();
