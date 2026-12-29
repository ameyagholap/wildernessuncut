(function () {
  const W = window.W, { h } = W, VISA = ['Not needed', 'To apply', 'Applied', 'Granted'];
  W.on('trip', (el) => {
    const s = W.get('tourGuests', el.dataset.id), g = W.get('guests', s.guestId), t = W.get('tours', s.tourId);
    W.form({
      title: `${W.name(g)} on ${t.name}`, record: s,
      fields: [{ type: 'heading', label: 'Visa' }, { name: 'visa.status', label: 'Status', type: 'select', options: VISA, required: true, half: true }, { name: 'visa.no', label: 'Visa number', half: true }, { name: 'visa.expiry', label: 'Visa expiry', type: 'date', half: true },
        { type: 'heading', label: 'Paperwork received' }, { name: 'docs.insurance', label: 'Travel insurance', type: 'check' }, { name: 'docs.waiver', label: 'Signed waiver', type: 'check' }, { name: 'docs.medical', label: t.medical ? 'Medical form (needed for this tour)' : 'Medical form (not needed for this tour)', type: 'check' },
        { type: 'heading', label: 'Something to celebrate' }, { name: 'occasion', label: 'Occasion', half: true, hint: 'Birthdays on tour appear by themselves' }, { name: 'occasionDate', label: 'Date', type: 'date', min: t.start, max: t.end, half: true }, { name: 'price', label: 'Agreed price, USD', type: 'number', min: 0, required: true, half: true, hint: 'Changes the unpaid balance to match' }],
      extra: W.status(t) === 'Completed' ? '' : h`<button type="button" class="link danger-text" data-act="cancel-seat" data-id="${s.id}">Take ${g.first} off this tour</button>`,
      validate: (v) => {
        if (v['visa.status'] === 'Granted' && v['visa.expiry'] && v['visa.expiry'] < t.end) return 'That visa expires before the tour ends.';
        const paid = W.sum(W.all('payments').filter((p) => p.seatId === s.id && p.paidOn), (p) => p.amount), open = W.all('payments').some((p) => p.seatId === s.id && !p.paidOn);
        return v.price !== s.price && (!open || v.price < paid) ? `${W.usd(paid)} is already paid and there is no open balance to adjust.` : '';
      },
      onSave: (v, opId) => {
        const delta = v.price - s.price, r = W.update('tourGuests', s.id, v, { opId, tourId: t.id, summary: `Edited trip details for ${W.name(g)}` });
        if (r.ok && delta) W.quiet((d) => { const p = d.payments.filter((x) => x.seatId === s.id && !x.paidOn).pop(); if (p) p.amount += delta; });
        W.toast(r.ok ? 'Saved' : 'Nothing changed');
      },
    });
  });
  W.on('cancel-seat', (el) => {
    const s = W.get('tourGuests', el.dataset.id), g = W.get('guests', s.guestId), t = W.get('tours', s.tourId);
    el.closest('dialog').close();
    W.confirm({
      title: `Take ${W.name(g)} off ${t.name}?`, text: 'Their room and vehicle places are freed and unpaid amounts are dropped. Payments already received stay on record for a refund decision. Their guest profile is kept.', yes: 'Take off tour', danger: true,
      onYes: () => {
        W.commit({ action: 'Cancelled', entity: 'tourGuests', id: s.id, tourId: t.id, summary: `Took ${W.name(g)} off ${t.name}` }, (d) => {
          d.tourGuests.find((x) => x.id === s.id).status = 'Cancelled';
          const ids = new Set(d.bookings.filter((b) => b.tourId === t.id).map((b) => b.id));
          d.groups.forEach((x) => { if (ids.has(x.bookingId)) x.people = x.people.filter((p) => p !== g.id); });
          d.payments = d.payments.filter((p) => p.seatId !== s.id || p.paidOn);
          return [{ field: 'status', from: 'Confirmed', to: 'Cancelled' }];
        });
        W.toast(`${W.name(g)} taken off. Vendor rosters now need an update.`, { href: `tour-messages.html?id=${t.id}`, label: 'Review rosters' }); W.refresh();
      },
    });
  });
  const addSeat = (t, guestId, single, opId) => {
    const g = W.get('guests', guestId);
    return W.commit({ action: 'Added', entity: 'tourGuests', id: guestId, tourId: t.id, opId, summary: `Added ${W.name(g)} to ${t.name}` }, (d) => { const s = W.newSeat(t, guestId, single); d.tourGuests.push(s); d.payments.push(...W.schedule(s, t));
      const x = d.guests.find((y) => y.id === guestId);
      if (single && x.room === W.UNKNOWN) { x.room = 'Single'; return [{ field: 'room', from: W.UNKNOWN, to: 'Single' }]; }
    });
  };
  W.on('add-seat', (el) => {
    const t = W.get('tours', el.dataset.id);
    if (W.open(t) < 1) { W.toast(`${t.name} is full${W.held(t) ? ', counting held spaces' : ''}.`); return; }
    const on = new Set(W.seats(t.id).map((s) => s.guestId)), free = W.all('guests').filter((g) => !on.has(g.id)).sort((a, b) => (a.last < b.last ? -1 : 1));
    W.form({
      title: `Add a guest to ${t.name}`, submit: 'Add to tour', intro: 'Someone new? Create their profile first, then add them here.', record: { guest: el.dataset.guest },
      fields: [{ name: 'guest', label: 'Guest', type: 'select', options: [['', 'Choose a guest'], ...free.map((g) => [g.id, `${g.last}, ${g.first}${g.home || g.nationality ? ` (${g.home || g.nationality})` : ''}`])], required: true }, { name: 'single', label: `Single room (adds ${W.usd(t.supplement)})`, type: 'check' }],
      extra: h`<button type="button" class="link" data-act="new-guest" data-id="${t.id}">Create a new guest profile</button>`,
      onSave: (v, opId) => { if (addSeat(t, v.guest, v.single, opId).ok) W.toast('Added to the tour'); },
    });
  });
  W.on('new-guest', (el) => {
    el.closest('dialog').close();
    // Back to the add form with the new guest chosen, so the room and its price are still a decision.
    W.guestForm(null, (id) => setTimeout(() => W.acts['add-seat']({ dataset: { id: el.dataset.id, guest: id } })));
  });
  W.tourPage({
    tab: 'tour-guests',
    render: (t) => {
      const seats = W.seats(t.id), gone = W.all('tourGuests').filter((s) => s.tourId === t.id && s.status === 'Cancelled');
      const papers = (s) => { const miss = [!s.docs.insurance && 'insurance', !s.docs.waiver && 'waiver', t.medical && !s.docs.medical && 'medical form'].filter(Boolean); return miss.length ? h`${W.badge('Incomplete')}<small>Needs ${miss.join(', ')}</small>` : W.badge('Complete'); };
      return h`${W.head('Guests', `${seats.length} confirmed, ${Math.max(0, W.open(t))} open`, h`${W.btn('Print', 'print')}${W.btn('Add guest', 'add-seat', { id: t.id }, 'primary')}`, 2)}
        ${seats.length ? W.table(['Guest', 'Passport', 'Visa', 'Paperwork', 'Meals and allergies', 'Room', ''], seats.map((s) => {
          const g = W.get('guests', s.guestId), p = W.passportState(g, t);
          return h`<tr><th scope="row">${W.guestLink(g)}<small>${g.nationality ? g.nationality + ', ' : ''}${W.age(g, t.start)}</small></th><td>${W.badge(p.text)}${g.passport.expiry ? h`<small>to ${W.date(g.passport.expiry)}</small>` : ''}</td><td>${W.badge(s.visa.status)}</td><td>${papers(s)}</td><td>${g.meal}${W.hasAllergy(g) ? h`<small class="late">Allergy: ${g.allergies}</small>` : ''}</td><td>${g.room}${g.partnerId && seats.some((x) => x.guestId === g.partnerId) ? h`<small>with ${W.get('guests', g.partnerId).first}</small>` : ''}</td><td>${W.btn('Trip details', 'trip', { id: s.id }, 'small')}</td></tr>`;
        })) : W.empty('No guests yet', 'Confirm an enquiry, or add someone who has travelled with you before.', W.btn('Add guest', 'add-seat', { id: t.id }, 'primary'))}
        ${gone.length ? h`<h3>Taken off this tour</h3><p>${gone.map((s) => W.name(W.get('guests', s.guestId))).join(', ')}</p>` : ''}`;
    },
  });
})();
