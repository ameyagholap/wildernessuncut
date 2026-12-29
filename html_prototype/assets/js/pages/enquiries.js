/* Enquiries: from first contact to a confirmed place on a tour. */
(function () {
  const W = window.W, { h } = W, STAGES = ['New', 'Talking', 'Proposal sent', 'Space held'];
  const label = (id) => (W.get('tours', id) || { name: 'No tour chosen' }).name;
  const form = (e) => {
    const tours = W.all('tours').filter((t) => W.status(t) === 'Upcoming');
    W.form({
      title: e ? e.name : 'Add an enquiry', record: e || { party: 2, stage: 'New', source: 'Website', nextOn: W.TODAY, next: 'First reply', ownerId: W.me().id }, submit: e ? 'Save' : 'Add enquiry',
      fields: [{ name: 'name', label: 'Name', required: true }, { name: 'email', label: 'Email', type: 'email', required: true, half: true }, { name: 'phone', label: 'Phone', half: true },
        { name: 'tourId', label: 'Interested in', type: 'select', options: [['', 'Not sure yet'], ...tours.map((t) => [t.id, `${t.name}, ${W.short(t.start)} (${Math.max(0, W.open(t))} open)`])] }, { name: 'party', label: 'Party size', type: 'number', min: 1, max: 12, required: true, half: true }, { name: 'source', label: 'Came from', type: 'select', options: ['Website', 'WhatsApp', 'Instagram', 'Google', 'Travel agent', 'Past guest', 'Past guest referral'], half: true },
        { name: 'stage', label: 'Stage', type: 'select', options: [...STAGES, 'Lost'], required: true, half: true, hint: 'Space held takes places off sale' }, { name: 'ownerId', label: 'Owner', type: 'select', options: [['', 'No one yet'], ...W.all('users').filter((u) => u.active).map((u) => [u.id, u.name])], half: true },
        { name: 'next', label: 'Next step', half: true }, { name: 'nextOn', label: 'Next step date', type: 'date', half: true }, { name: 'notes', label: 'Notes', type: 'textarea' }, { name: 'lostReason', label: 'If lost, why', half: true }],
      validate: (v) => {
        if (v.stage !== 'Space held') return '';
        if (!v.tourId) return 'Choose a tour before holding a space.';
        const t = W.get('tours', v.tourId), mine = e && e.stage === 'Space held' && e.tourId === v.tourId ? e.party : 0, free = W.open(t) + mine;
        return v.party > free ? `${t.name} has ${W.plural(Math.max(0, free), 'space')} open, not ${v.party}.` : '';
      },
      onSave: (v, opId) => {
        if (e) { const r = W.update('enquiries', e.id, v, { opId, tourId: v.tourId || null, summary: `Edited enquiry from ${v.name}` }); W.toast(r.ok ? 'Saved' : 'Nothing changed'); }
        else W.insert('enquiries', { id: W.uid('enq'), created: W.TODAY, ...v }, { opId, tourId: v.tourId || null, summary: `Added enquiry from ${v.name}` });
      },
    });
  };
  const confirm = (e) => {
    const t = W.get('tours', e.tourId);
    if (!t) { W.toast('Choose a tour on this enquiry first.'); return; }
    const free = W.open(t) + (e.stage === 'Space held' ? e.party : 0);
    if (e.party > free) { W.toast(`${t.name} has ${W.plural(Math.max(0, free), 'space')} open, not ${e.party}.`); return; }
    const words = e.name.split(' ');
    const fields = [];
    for (let i = 0; i < e.party; i++) fields.push({ type: 'heading', label: e.party > 1 ? `Guest ${i + 1}` : 'Guest' }, { name: `f${i}`, label: 'First name, as on passport', required: true, half: true, value: i ? '' : words[0] }, { name: `l${i}`, label: 'Last name, as on passport', required: true, half: true, value: words[words.length - 1] }, { name: `d${i}`, label: 'Date of birth', type: 'date', max: W.TODAY, required: true, half: true }, { name: `n${i}`, label: 'Nationality', required: true, half: true });
    const d = W.form({
      title: `Confirm ${e.name} on ${t.name}`, wide: true, submit: 'Confirm booking', intro: `Creates ${W.plural(e.party, 'guest profile')}, ${e.party > 1 ? 'each with' : 'with'} these payment terms.`,
      fields: [...fields, { type: 'heading', label: 'Room' }, { name: 'room', label: 'Room type', type: 'select', options: e.party > 1 ? ['Double', 'Twin', 'Single'] : ['Single', 'Twin'], required: true, half: true, hint: `Single adds ${W.usd(t.supplement)} per person` },
        ...W.termFields({ price: t.price + (e.party > 1 ? 0 : t.supplement), ...W.defaultTerms(t) }, e.party > 1 ? 'Price per person, USD' : 'Total price, USD', 'Starts at the tour price for the room chosen. Change it if you agreed something else.')],
      validate: (v) => W.checkTerms(v),
      onSave: (v, opId) => {
        const res = W.commit({ action: 'Confirmed', entity: 'enquiries', id: e.id, tourId: t.id, opId, summary: `Confirmed ${e.name} (${W.plural(e.party, 'guest')}) on ${t.name}` }, (d) => {
          const ids = [];
          for (let i = 0; i < e.party; i++) {
            const id = W.uid('g'); ids.push(id);
            d.guests.push({ id, title: '', first: v[`f${i}`], last: v[`l${i}`], dob: v[`d${i}`], nationality: v[`n${i}`], home: '', airport: '', phone: i ? '' : e.phone, email: i ? '' : e.email, passport: { no: '', expiry: '' }, meal: W.UNKNOWN, allergies: '', medical: '', mobility: '', room: v.room, roomNote: '', partnerId: '', weight: 0, notes: e.notes || '', emergency: {} });
            const s = W.newSeat(t, id, v.price); d.tourGuests.push(s); d.payments.push(...W.schedule(s, v));
          }
          if (e.party === 2 && v.room === 'Double') { d.guests.find((g) => g.id === ids[0]).partnerId = ids[1]; d.guests.find((g) => g.id === ids[1]).partnerId = ids[0]; }
          const x = d.enquiries.find((y) => y.id === e.id), from = x.stage; x.stage = 'Won';
          return [{ field: 'stage', from, to: 'Won' }];
        });
        if (res.ok) W.toast(`${e.name} confirmed`, { href: `tour-guests.html?id=${t.id}`, label: 'Open guest list' });
      },
    });
    const addToPrice = W.linkTerms(d), room = d.querySelector('[name=room]');
    let was = room.value;
    room.addEventListener('change', () => { addToPrice(((room.value === 'Single') - (was === 'Single')) * t.supplement); was = room.value; });
  };
  W.on('add', () => form());
  W.on('edit', (el) => form(W.get('enquiries', el.dataset.id)));
  W.on('confirm', (el) => confirm(W.get('enquiries', el.dataset.id)));
  W.page({
    nav: 'enquiries', title: 'Enquiries',
    render: () => {
      const all = W.all('enquiries'), done = all.filter((e) => ['Won', 'Lost'].includes(e.stage));
      return h`${W.head('Enquiries', 'From first contact to a confirmed place.', W.btn('Add enquiry', 'add', {}, 'primary'))}
        <div class="kanban">${STAGES.map((s) => { const list = all.filter((e) => e.stage === s); return h`<section><header><h2>${s}</h2><span>${list.length}</span></header>${list.map((e) => h`<article class="enq"><h3><button type="button" class="link" data-act="edit" data-id="${e.id}">${e.name}</button></h3><p>${label(e.tourId)}, party of ${e.party}</p><p class="muted">${e.next || 'No next step'}${e.nextOn ? h`, <span class="${e.nextOn < W.TODAY ? 'late' : ''}">${W.short(e.nextOn)}</span>` : ''}<br>${e.ownerId ? W.userName(e.ownerId) : 'No owner yet'} · ${e.source}</p>${['Proposal sent', 'Space held'].includes(s) ? W.btn('Confirm booking', 'confirm', { id: e.id }, 'small') : ''}</article>`)}${list.length ? '' : h`<p class="muted">None right now.</p>`}</section>`; })}</div>
        ${done.length ? h`<h2>Closed</h2>${W.table(['Name', 'Tour', 'Guests', 'Outcome', 'Reason'], done.map((e) => h`<tr><th scope="row"><button type="button" class="link" data-act="${e.stage === 'Lost' ? 'edit' : ''}" data-id="${e.id}">${e.name}</button></th><td>${label(e.tourId)}</td><td class="num">${e.party}</td><td>${W.badge(e.stage, e.stage === 'Won' ? 'ok' : 'mute')}</td><td>${e.lostReason || e.notes || '–'}</td></tr>`))}` : ''}`;
    },
  });
  const open = W.param('open'); if (W.me() && open && W.get('enquiries', open)) form(W.get('enquiries', open));
})();
