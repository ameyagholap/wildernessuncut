(function () {
  const W = window.W, { h } = W;
  let kind = '', tour = '';
  const rows = () => { const list = W.all('messages').filter((m) => (!kind || m.kind === kind) && (!tour || m.tourId === tour)).reverse(); return list.length ? W.table(['Subject', 'Type', 'To', 'By', 'Sent'], list.map((m) => h`<tr><th scope="row"><button type="button" class="link" data-act="view-message" data-id="${m.id}">${m.subject}</button></th><td>${m.kind === 'Roster' ? 'Vendor roster' : 'Guest update'}</td><td>${m.to}</td><td>${m.channel}</td><td>${W.short(m.at)}, ${W.time(m.at)}<small>${W.userName(m.by)}</small></td></tr>`)) : W.empty('No messages match', 'Change the filters to see more.'); };
  W.page({
    nav: 'messages', title: 'Messages',
    render: () => {
      const stale = W.all('bookings').filter((b) => W.get('tours', b.tourId).end >= W.TODAY).map((b) => ({ b, r: W.rosterState(b) })).filter((x) => x.r.state === 'Changed since sent');
      return h`${W.head('Messages', 'Everything sent to vendors and guests. To write one, open a tour.')}
        ${stale.length ? h`${W.head('Vendors who need an updated guest list', 'Guest details changed after these vendors were sent their list.', '', 2)}<ul class="rows">${stale.map(({ b, r }) => { const t = W.get('tours', b.tourId); return h`<li><span><b>${W.get('vendors', b.vendorId).name}</b>, ${b.title}<small><a href="tour-messages.html?id=${t.id}">${t.name}</a>, ${t.start > W.TODAY ? 'starts' : 'started'} ${W.date(t.start)}</small><small>${r.diffs.slice(0, 2).join('; ')}</small></span>${W.btn('Send update', 'send-roster', { id: b.id }, 'small primary')}</li>`; })}</ul>` : ''}
        <h2>Sent</h2><div class="filters"><div class="field"><label for="kind">Type</label><select id="kind">${[['', 'All'], ['Roster', 'Vendor rosters'], ['Update', 'Guest updates']].map(([v, l]) => h`<option value="${v}" ${v === kind ? 'selected' : ''}>${l}</option>`)}</select></div><div class="field"><label for="tour">Tour</label><select id="tour"><option value="">All tours</option>${W.all('tours').map((t) => h`<option value="${t.id}" ${t.id === tour ? 'selected' : ''}>${t.name}</option>`)}</select></div></div><div id="rows">${rows()}</div>`;
    },
    after: (m) => m.querySelectorAll('.filters select').forEach((s) => s.addEventListener('change', () => { kind = m.querySelector('#kind').value; tour = m.querySelector('#tour').value; m.querySelector('#rows').innerHTML = String(rows()); })),
  });
})();
