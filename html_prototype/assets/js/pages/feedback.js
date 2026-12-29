/* Feedback for one tour (tour-feedback.html) and overall (feedback.html). Staff record it. */
(function () {
  const W = window.W, { h } = W, one = document.body.dataset.kind === 'tour';
  W.on('add-fb', (el) => {
    const t = W.get('tours', el.dataset.tour), g = W.get('guests', el.dataset.guest), sc = [5, 4, 3, 2, 1].map((n) => [n, `${n} of 5`]);
    W.form({
      title: `Feedback from ${W.name(g)}`, submit: 'Save feedback', record: { overall: 5, leader: 5, stay: 5, food: 5, again: 'Yes' },
      fields: [...[['overall', 'Overall'], ['leader', 'Tour leader'], ['stay', 'Lodges'], ['food', 'Food']].map(([name, label]) => ({ name, label, type: 'select', options: sc, required: true, half: true })), { name: 'again', label: 'Would travel with us again', type: 'select', options: ['Yes', 'Maybe', 'No'], required: true, half: true }, { name: 'quote', label: 'In their words', type: 'textarea' }, { name: 'followUp', label: 'Something to put right' }],
      onSave: (v, opId) => { ['overall', 'leader', 'stay', 'food'].forEach((k) => { v[k] = +v[k]; }); W.insert('feedback', { id: W.uid('fb'), tourId: t.id, guestId: g.id, followUpDone: false, at: W.TODAY, ...v }, { opId, tourId: t.id, summary: `Recorded feedback from ${W.name(g)}` }); W.toast('Feedback saved'); },
    });
  });
  W.on('fb-done', (el) => { const f = W.get('feedback', el.dataset.id); W.update('feedback', f.id, { followUpDone: true }, { tourId: f.tourId, summary: `Closed follow-up for ${W.name(W.get('guests', f.guestId))}` }); W.toast('Marked as done'); W.refresh(); });
  const avg = (list, k) => (list.length ? (W.sum(list, (f) => f[k]) / list.length).toFixed(1) : '–');
  const view = (list, waiting) => h`${list.length ? h`<dl class="sums"><div><dt>Overall</dt><dd>${avg(list, 'overall')}</dd><dd class="muted">of 5, ${W.plural(list.length, 'reply', 'replies')}</dd></div><div><dt>Tour leader</dt><dd>${avg(list, 'leader')}</dd></div><div><dt>Lodges</dt><dd>${avg(list, 'stay')}</dd></div><div><dt>Food</dt><dd>${avg(list, 'food')}</dd></div><div><dt>Would come again</dt><dd>${list.filter((f) => f.again === 'Yes').length} of ${list.length}</dd></div></dl>` : ''}
    ${waiting.length ? h`<h3>Still to hear from</h3><ul class="rows">${waiting.map((s) => h`<li><span>${W.guestLink(W.get('guests', s.guestId))}${one ? '' : h`<small>${W.get('tours', s.tourId).name}</small>`}</span>${W.btn('Record feedback', 'add-fb', { tour: s.tourId, guest: s.guestId }, 'small')}</li>`)}</ul>` : ''}
    ${list.some((f) => f.followUp && !f.followUpDone) ? h`<h3>To put right</h3><ul class="rows">${list.filter((f) => f.followUp && !f.followUpDone).map((f) => h`<li><span>${f.followUp}<small>${W.name(W.get('guests', f.guestId))}</small></span>${W.btn('Mark done', 'fb-done', { id: f.id }, 'small')}</li>`)}</ul>` : ''}
    ${list.length ? h`<h3>What guests said</h3><div class="quotes">${list.map((f) => h`<blockquote><p>${f.quote || 'No comment left.'}</p><footer>${W.guestLink(W.get('guests', f.guestId))}, ${f.overall} of 5${one ? '' : h`<small>${W.get('tours', f.tourId).name}</small>`}</footer></blockquote>`)}</div>` : ''}`;
  const waitingFor = (tours) => tours.filter((t) => W.status(t) === 'Completed').flatMap((t) => W.seats(t.id).filter((s) => !W.all('feedback').some((f) => f.tourId === t.id && f.guestId === s.guestId)));
  if (one) W.tourPage({ tab: 'tour-feedback', render: (t) => h`${W.head('Feedback', '', '', 2)}${W.status(t) === 'Completed' ? view(W.all('feedback').filter((f) => f.tourId === t.id), waitingFor([t])) : W.empty('Not yet', `Feedback opens when the tour ends on ${W.date(t.end)}.`)}` });
  else W.page({
    nav: 'feedback', title: 'Feedback',
    render: () => { const trav = W.all('guests').filter((g) => W.trips(g.id).length), rep = trav.filter((g) => W.trips(g.id).length > 1); return h`${W.head('Feedback', `${rep.length} of ${trav.length} guests have booked more than one tour`)}${view(W.all('feedback'), waitingFor(W.all('tours')))}`; },
  });
})();
