(function () {
  const W = window.W, { h } = W, VISA = ['Not needed', 'To apply', 'Applied', 'Granted'];
  W.on('trip', (el) => {
    const s = W.get('tourGuests', el.dataset.id), g = W.get('guests', s.guestId), t = W.get('tours', s.tourId);
    const pays = W.all('payments').filter((p) => p.seatId === s.id), paid = pays.map((p) => (p.paidOn ? p.amount : null)), pct1 = s.price ? Math.round(pays[0].amount / s.price * 100) : 25;
    const d = W.form({
      title: `${W.name(g)} on ${t.name}`, record: s,
      fields: [{ type: 'heading', label: 'Visa' }, { name: 'visa.status', label: 'Status', type: 'select', options: VISA, required: true, half: true }, { name: 'visa.no', label: 'Visa number', half: true }, { name: 'visa.expiry', label: 'Visa expiry', type: 'date', half: true },
        { type: 'heading', label: 'Paperwork received' }, { name: 'docs.insurance', label: 'Travel insurance', type: 'check' }, { name: 'docs.waiver', label: 'Signed waiver', type: 'check' }, { name: 'docs.medical', label: t.medical ? 'Medical form (needed for this tour)' : 'Medical form (not needed for this tour)', type: 'check' },
        { type: 'heading', label: 'Something to celebrate' }, { name: 'occasion', label: 'Occasion', half: true, hint: 'Birthdays on tour appear by themselves' }, { name: 'occasionDate', label: 'Date', type: 'date', min: t.start, max: t.end, half: true },
        ...W.termFields({ price: s.price, pct1, due1: pays[0].due, pct2: 100 - pct1, due2: pays[1].due, paid }, 'Total price, USD', `Tour price ${W.usd(t.price)}, single supplement ${W.usd(t.supplement)}`)],
      extra: W.status(t) === 'Completed' ? '' : h`<button type="button" class="link danger-text" data-act="cancel-seat" data-id="${s.id}">Take ${g.first} off this tour</button>`,
      validate: (v) => {
        if (v['visa.status'] === 'Granted' && v['visa.expiry'] && v['visa.expiry'] < t.end) return 'That visa expires before the tour ends.';
        const got = W.sum(paid, (x) => x);
        return v.price < got ? `${W.usd(got)} has already been received, so the price cannot be lower.` : W.checkTerms(v, paid);
      },
      onSave: (v, opId) => {
        const { pct1: p1, due1, pct2: p2, due2, ...seat } = v, sums = v.price !== s.price || p1 !== pct1 ? W.termAmounts(v.price, p1, paid) : pays.map((p) => p.amount);
        const also = (d, changes) => pays.forEach(({ id }, i) => {
          const p = d.payments.find((x) => x.id === id), next = { amount: sums[i], due: i ? due2 : due1 };
          Object.keys(next).forEach((k) => { if (p[k] !== next[k]) { changes.push({ field: `${p.label} ${k}`, from: p[k], to: next[k] }); p[k] = next[k]; } });
        });
        const r = W.update('tourGuests', s.id, seat, { opId, tourId: t.id, also, summary: `Edited trip details for ${W.name(g)}` });
        W.toast(r.ok ? 'Saved' : 'Nothing changed');
      },
    });
    W.linkTerms(d, paid);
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
  const addSeat = (t, guestId, single, terms, opId) => {
    const g = W.get('guests', guestId);
    return W.commit({ action: 'Added', entity: 'tourGuests', id: guestId, tourId: t.id, opId, summary: `Added ${W.name(g)} to ${t.name}` }, (d) => { const s = W.newSeat(t, guestId, terms.price), pays = W.schedule(s, terms); d.tourGuests.push(s); d.payments.push(...pays);
      const changes = [{ field: 'price', from: '', to: s.price }, ...pays.flatMap((p) => [{ field: `${p.label} amount`, from: '', to: p.amount }, { field: `${p.label} due`, from: '', to: p.due }])];
      const x = d.guests.find((y) => y.id === guestId);
      if (single && x.room === W.UNKNOWN) { x.room = 'Single'; changes.push({ field: 'room', from: W.UNKNOWN, to: 'Single' }); }
      return changes;
    });
  };
  W.on('add-seat', (el) => {
    const t = W.get('tours', el.dataset.id);
    if (W.open(t) < 1) { W.toast(`${t.name} is full${W.held(t) ? ', counting held spaces' : ''}.`); return; }
    const on = new Set(W.seats(t.id).map((s) => s.guestId)), free = W.all('guests').filter((g) => !on.has(g.id)).sort((a, b) => (a.last < b.last ? -1 : 1));
    const d = W.form({
      title: `Add a guest to ${t.name}`, submit: 'Add to tour', intro: 'Someone new? Create their profile first, then add them here.', record: { guest: el.dataset.guest },
      fields: [{ name: 'guest', label: 'Guest', type: 'select', options: [['', 'Choose a guest'], ...free.map((g) => [g.id, `${g.last}, ${g.first}${g.home || g.nationality ? ` (${g.home || g.nationality})` : ''}`])], required: true }, { name: 'single', label: `Single room (adds ${W.usd(t.supplement)})`, type: 'check' }, ...W.termFields({ price: t.price, ...W.defaultTerms(t) }, 'Total price, USD', 'Starts at the tour price. Change it if you agreed something else.')],
      extra: h`<button type="button" class="link" data-act="new-guest" data-id="${t.id}">Create a new guest profile</button>`,
      validate: (v) => W.checkTerms(v),
      onSave: (v, opId) => { if (addSeat(t, v.guest, v.single, v, opId).ok) W.toast('Added to the tour'); },
    });
    const addToPrice = W.linkTerms(d), single = d.querySelector('[name=single]');
    single.addEventListener('change', () => addToPrice(single.checked ? t.supplement : -t.supplement));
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
