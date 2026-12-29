/* Audit log: read-only. There is deliberately no way to edit or delete an entry. */
(function () {
  const W = window.W, { h } = W;
  const f = { q: '', by: '', tour: W.param('tour') };
  const list = () => W.all('audit').filter((a) => (!f.by || a.by === f.by) && (!f.tour || a.tourId === f.tour) && (!f.q || `${a.summary} ${a.action} ${a.changes.map((c) => `${c.field} ${c.from} ${c.to}`).join(' ')}`.toLowerCase().includes(f.q.toLowerCase()))).reverse();
  const rows = () => { const l = list(); return h`<p class="muted" role="status">${W.plural(l.length, 'entry', 'entries')}</p>${l.length ? W.table(['When', 'Who', 'What', 'Before and after', 'No.'], l.slice(0, 200).map((a) => h`<tr><td>${W.short(a.at)}, ${W.time(a.at)}</td><td>${W.userName(a.by)}</td><th scope="row">${a.summary}${a.tourId && W.get('tours', a.tourId) ? h`<small><a href="tour.html?id=${a.tourId}">${W.get('tours', a.tourId).name}</a></small>` : ''}</th><td>${a.changes.length ? h`<ul class="diffs">${a.changes.map((c) => h`<li>${W.fieldLabel(c.field)}: <del>${W.fieldValue(c.field, c.from)}</del> → <ins>${W.fieldValue(c.field, c.to)}</ins></li>`)}</ul>` : '–'}</td><td title="Request ${a.opId}">${a.seq}</td></tr>`)) : W.empty('Nothing matches', 'Try fewer filters.')}`; };
  W.on('csv', () => W.csv('audit-log.csv', [['No.', 'Request ID', 'When', 'Who', 'Action', 'What', 'Before and after'], ...list().map((a) => [a.seq, a.opId, a.at, W.userName(a.by), a.action, a.summary, a.changes.map((c) => `${W.fieldLabel(c.field)}: ${W.fieldValue(c.field, c.from)} > ${W.fieldValue(c.field, c.to)}`).join('; ')])]));
  W.page({
    nav: 'audit', title: 'Audit log',
    render: () => h`${W.head('Audit log', 'Who changed what, and when. Entries cannot be edited or deleted, and a repeated request is recorded once.', W.btn('Download', 'csv'))}
      <div class="filters"><div class="field"><label for="q">Search</label><input id="q" type="search" value="${f.q}"></div><div class="field"><label for="by">Who</label><select id="by"><option value="">Everyone</option>${W.all('users').map((u) => h`<option value="${u.id}">${u.name}</option>`)}</select></div><div class="field"><label for="tour">Tour</label><select id="tour"><option value="">All tours</option>${W.all('tours').map((t) => h`<option value="${t.id}" ${t.id === f.tour ? 'selected' : ''}>${t.name}</option>`)}</select></div></div><div id="rows">${rows()}</div>`,
    after: (m) => m.querySelector('.filters').addEventListener('input', () => { ['q', 'by', 'tour'].forEach((k) => { f[k] = m.querySelector('#' + k).value; }); m.querySelector('#rows').innerHTML = String(rows()); }),
  });
})();
