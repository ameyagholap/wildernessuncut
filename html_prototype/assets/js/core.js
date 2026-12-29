/* core.js — data access, audit log, and the business rules every page shares.
   In the real build this is the .NET service layer; here it runs on localStorage. */
(function () {
  'use strict';
  const W = (window.W = {});
  const KEY = 'wu-prototype-v1';
  const USER_KEY = 'wu-prototype-user';
  const PHOTO_KEY = 'wu-prototype-photo:';

  // The sample data is pinned to one date so the demo always tells the same story.
  W.TODAY = '2027-01-18';

  /* ---------- html: auto-escaping templates ---------- */
  class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
  W.Raw = Raw;
  W.raw = (s) => new Raw(String(s));
  W.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const part = (v) => v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(part).join('') : W.esc(v);
  W.h = (strings, ...vals) => new Raw(strings.reduce((out, s, i) => out + s + (i < vals.length ? part(vals[i]) : ''), ''));

  /* ---------- dates & numbers ---------- */
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const toDate = (iso) => new Date((iso.length === 10 ? iso + 'T00:00' : iso.slice(0, 16)) + ':00Z');
  W.addDays = (iso, n) => new Date(toDate(iso.slice(0, 10)).getTime() + n * 864e5).toISOString().slice(0, 10);
  W.daysBetween = (a, b) => Math.round((toDate(b.slice(0, 10)) - toDate(a.slice(0, 10))) / 864e5);
  W.minutesBetween = (a, b) => (toDate(b) - toDate(a)) / 6e4;
  W.date = (iso, o = {}) => {
    if (!iso) return '–';
    const d = toDate(iso);
    return (o.dow ? DOW[d.getUTCDay()] + ' ' : '') + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + (o.year === false ? '' : ' ' + d.getUTCFullYear());
  };
  W.short = (iso) => W.date(iso, { year: false });
  W.time = (iso) => (iso && iso.length > 10 ? iso.slice(11, 16) : '');
  W.range = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? toDate(a).getUTCDate() : a.slice(0, 4) === b.slice(0, 4) ? W.short(a) : W.date(a)) + ' – ' + W.date(b);
  W.now = () => {
    const n = new Date(), p = (x) => String(x).padStart(2, '0');
    return `${W.TODAY}T${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
  };
  W.usd = (n) => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  W.plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  W.uid = (p) => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  W.sum = (arr, f) => arr.reduce((t, x) => t + (f(x) || 0), 0);

  /* ---------- storage ---------- */
  let db = null;
  const load = () => {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked: stay in memory */ }
    if (raw) { try { db = JSON.parse(raw); db.photos = db.photos || W.starterPhotos(); return db; } catch (e) { /* fall through and reseed */ } }
    if (!db) { db = {}; db = W.seed(); save(); }
    return db;
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* memory only */ } };
  W.useDb = (next) => { db = next; };           // the seed computes rosters while it builds
  W.init = () => load();
  W.reset = () => { try { photoKeys().forEach((k) => localStorage.removeItem(k)); localStorage.removeItem(KEY); } catch (e) { /* ignore */ } db = null; load(); };
  W.all = (coll) => db[coll];
  W.get = (coll, id) => db[coll].find((x) => x.id === id);

  /* ---------- photo library ----------
     Starter photos are files. Uploaded ones are data URLs, each under its own key so that ordinary
     saves stay small. Their total size is capped to leave room in localStorage for everything else. */
  const PHOTO_ROOM = 3.5e6;
  const photoKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(PHOTO_KEY));
  W.photo = (id) => {
    const p = W.get('photos', id);
    if (!p) return '';
    if (p.file) return 'assets/img/' + p.file;
    try { return localStorage.getItem(PHOTO_KEY + id) || ''; } catch (e) { return ''; }
  };
  W.photoUses = (id) => db.tours.flatMap((t) => [
    ...(t.cover === id ? [{ text: `${t.name}, cover`, href: `tour.html?id=${t.id}` }] : []),
    ...t.days.filter((d) => d.photo === id).map((d) => ({ text: `${t.name}, day ${d.n}`, href: `tour-itinerary.html?id=${t.id}` })),
  ]);
  // Returns an error to show, or nothing when the photo was added.
  W.addPhoto = (name, image, opId) => {
    if (!W.isAdmin()) return 'Only the admin can add photos.';
    const id = W.uid('photo'), full = 'There is no room for more photos in this browser. Remove one that is not used, then try again.';
    try {
      if (W.sum(photoKeys(), (k) => localStorage.getItem(k).length) + image.length > PHOTO_ROOM) return full;
      localStorage.setItem(PHOTO_KEY + id, image);
    } catch (e) { return full; }
    const r = W.insert('photos', { id, name }, { opId, summary: `Added photo ${name}` });
    if (!r.ok) localStorage.removeItem(PHOTO_KEY + id);
  };
  W.removePhoto = (id) => {
    const p = W.get('photos', id);
    if (!W.isAdmin() || !p || W.photoUses(id).length) return;
    W.commit({ action: 'Removed', entity: 'photos', id, summary: `Removed photo ${p.name}` }, (d) => { d.photos = d.photos.filter((x) => x.id !== id); });
    try { localStorage.removeItem(PHOTO_KEY + id); } catch (e) { /* ignore */ }
  };

  /* ---------- session ---------- */
  let memUser = null;
  W.me = () => {
    let id = memUser;
    try { id = localStorage.getItem(USER_KEY) || id; } catch (e) { /* memory only */ }
    const u = id && W.get('users', id);
    return u && u.active ? u : null;
  };
  W.signIn = (id) => { memUser = id; try { localStorage.setItem(USER_KEY, id); } catch (e) { /* memory only */ } };
  W.signOut = () => { memUser = null; try { localStorage.removeItem(USER_KEY); } catch (e) { /* memory only */ } };
  W.isAdmin = () => !!W.me() && W.me().role === 'admin';

  /* ---------- writes + audit log ----------
     Every write goes through commit(). It is idempotent: a request carries an opId, and an
     opId that is already in the log is ignored, so a double click or a retry changes nothing
     and logs nothing. Entries are only ever appended. */
  W.getPath = (o, p) => p.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
  W.setPath = (o, p, v) => {
    const ks = p.split('.'), last = ks.pop();
    ks.reduce((x, k) => (x[k] == null ? (x[k] = {}) : x[k]), o)[last] = v;
  };
  W.commit = (meta, fn) => {
    load();
    const opId = meta.opId || W.uid('op');
    if (db.audit.some((a) => a.opId === opId)) return { ok: false, duplicate: true };
    const changes = fn ? fn(db) : [];
    if (changes === false) return { ok: false, unchanged: true };
    const me = W.me();
    db.audit.push({
      seq: db.audit.length + 1, opId, at: W.now(), by: meta.by || (me && me.id) || 'system',
      action: meta.action, entity: meta.entity, entityId: meta.id || null, tourId: meta.tourId || null,
      summary: typeof meta.summary === 'function' ? meta.summary() : meta.summary,
      changes: Array.isArray(changes) ? changes : [],
    });
    save();
    return { ok: true };
  };
  // Keeps derived data in step with a change that has just been logged.
  W.quiet = (fn) => { fn(db); save(); };
  const PRIVATE = /passport\.no|visa\.no/;
  const same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
  W.update = (coll, id, patch, meta) => W.commit({ action: 'Updated', entity: coll, id, ...meta }, (d) => {
    const obj = d[coll].find((x) => x.id === id);
    const changes = [];
    Object.entries(patch).forEach(([path, to]) => {
      const from = W.getPath(obj, path);
      if (same(from, to)) return;
      changes.push(PRIVATE.test(path) ? { field: path, from: from ? 'hidden' : '', to: to ? 'hidden' : '' } : { field: path, from: from ?? '', to: to ?? '' });
      W.setPath(obj, path, to);
    });
    if (meta.also) meta.also(d, changes); // linked records saved and logged with this one
    return changes.length ? changes : false;
  });
  W.insert = (coll, obj, meta) => W.commit({ action: 'Added', entity: coll, id: obj.id, ...meta }, (d) => { d[coll].push(obj); });

  /* ---------- lookups ---------- */
  W.name = (g) => (g ? `${g.first} ${g.last}` : 'Unknown guest');
  W.userName = (id) => { const u = W.get('users', id); return u ? u.name : 'System'; };
  W.seats = (tourId) => db.tourGuests.filter((x) => x.tourId === tourId && x.status === 'Confirmed');
  W.guestsOf = (tourId) => W.seats(tourId).map((x) => W.get('guests', x.guestId));
  W.bookingsOf = (tourId) => db.bookings.filter((b) => b.tourId === tourId).sort((a, b) => a.from - b.from || a.to - b.to);
  W.groupsOf = (bookingId) => db.groups.filter((g) => g.bookingId === bookingId);
  W.blankDay = (n) => ({ n, route: 'To be planned', title: `Day ${n}`, text: '', plan: '', meals: 'Breakfast, lunch, dinner' });
  W.dayDate = (t, n) => W.addDays(t.start, n - 1);
  W.status = (t) => (W.TODAY > t.end ? 'Completed' : W.TODAY >= t.start ? 'On tour' : 'Upcoming');
  W.held = (t) => W.sum(db.enquiries.filter((e) => e.tourId === t.id && e.stage === 'Space held'), (e) => e.party);
  W.open = (t) => t.cap - W.seats(t.id).length - W.held(t);
  W.personName = (t, id) => (id === 'leader' ? W.userName(t.leaderId) : W.name(W.get('guests', id)));
  W.people = (t) => ['leader', ...W.seats(t.id).map((s) => s.guestId)];
  W.unassigned = (t, b) => {
    const placed = new Set(W.groupsOf(b.id).flatMap((g) => g.people));
    return W.people(t).filter((p) => !placed.has(p));
  };
  W.hasGroups = (b) => ['Hotel', 'Road', 'Safari', 'Boat'].includes(b.type);
  W.trips = (guestId) => db.tourGuests.filter((x) => x.guestId === guestId && x.status === 'Confirmed').map((x) => ({ seat: x, tour: W.get('tours', x.tourId) })).sort((a, b) => (a.tour.start < b.tour.start ? 1 : -1));
  W.age = (g, on = W.TODAY) => +on.slice(0, 4) - +g.dob.slice(0, 4) - (on.slice(5) < g.dob.slice(5) ? 1 : 0);
  W.UNKNOWN = 'Not recorded';
  W.hasAllergy = (g) => !!g.allergies && g.allergies !== 'None';

  /* Birthdays that fall on tour, plus anything the team has noted. */
  W.occasions = (t, seat) => {
    const g = W.get('guests', seat.guestId), out = [];
    [t.start.slice(0, 4), t.end.slice(0, 4)].filter((y, i, a) => a.indexOf(y) === i).forEach((y) => {
      const d = `${y}-${g.dob.slice(5)}`;
      if (d >= t.start && d <= t.end) out.push({ date: d, text: `Birthday (turns ${+y - +g.dob.slice(0, 4)})` });
    });
    if (seat.occasion) out.push({ date: seat.occasionDate || null, text: seat.occasion });
    return out;
  };

  /* Passport must be valid six months beyond the last day of the tour. */
  W.passportState = (g, t) => {
    if (!g.passport || !g.passport.no) return { level: 'bad', text: 'Missing' };
    const until = t ? W.addDays(t.end, 182) : W.addDays(W.TODAY, 182);
    if (g.passport.expiry < (t ? t.end : W.TODAY)) return { level: 'bad', text: 'Expires before return' };
    if (g.passport.expiry < until) return { level: 'bad', text: 'Under 6 months left' };
    return { level: 'ok', text: 'Valid' };
  };

  /* ---------- rosters ----------
     Each vendor gets only the fields they need to do their part of the job. Column 0 is
     always the person's name, which is what the change comparison is keyed on. */
  W.roster = (b) => {
    const t = W.get('tours', b.tourId), groups = W.groupsOf(b.id);
    const inGroup = (p) => groups.find((g) => g.people.includes(p));
    const row = (p) => {
      const lead = p === 'leader', g = lead ? null : W.get('guests', p), s = lead ? null : W.seats(t.id).find((x) => x.guestId === p);
      const nm = W.personName(t, p) + (lead ? ' (tour leader)' : ''), gr = inGroup(p);
      const meal = lead ? 'No restrictions' : g.meal, allergy = lead ? 'None' : g.allergies || W.UNKNOWN;
      if (b.type === 'Hotel') {
        const occ = lead ? '' : W.occasions(t, s).filter((o) => !o.date || (o.date >= W.dayDate(t, b.from) && o.date <= W.dayDate(t, b.to))).map((o) => o.text + (o.date ? ' ' + W.short(o.date) : '')).join('; ');
        return [nm, gr ? gr.name : 'To be advised', gr ? gr.bed : '–', meal, allergy, [lead ? '' : g.roomNote, occ].filter(Boolean).join('; ') || '–'];
      }
      if (b.type === 'Flight' || b.type === 'Charter') {
        const base = lead ? [nm, 'On file', 'On file', 'On file', 'On file'] : [nm, W.date(g.dob), g.nationality || 'To follow', g.passport.no || 'To follow', g.passport.no ? W.date(g.passport.expiry) : 'To follow'];
        return b.type === 'Charter' ? [...base, lead ? 'On file' : g.weight ? g.weight + ' kg' : 'To follow'] : [...base, meal];
      }
      if (b.type === 'Safari') return [nm, gr ? gr.name : 'To be advised', lead ? 'On file' : String(W.age(g, t.start)), lead ? 'On file' : g.nationality || 'To follow', lead ? 'On file' : g.passport.no || 'To follow', lead ? '–' : g.mobility || '–'];
      const fl = !lead && b.meets ? s[b.meets] : null;
      return [nm, gr ? gr.name : 'To be advised', gr && gr.time ? gr.time : 'To be advised', lead ? W.get('users', t.leaderId).phone : g.phone, fl && fl.flight ? `${fl.flight}, ${b.meets === 'arrival' ? 'lands' : 'departs'} ${W.short(fl.at)} ${W.time(fl.at)}` : '–', lead ? '–' : g.mobility || '–'];
    };
    const cols = {
      Hotel: ['Guest', 'Room', 'Bed', 'Meals', 'Allergies', 'Please note'],
      Flight: ['Name as on passport', 'Date of birth', 'Nationality', 'Passport', 'Expiry', 'Meal'],
      Charter: ['Name as on passport', 'Date of birth', 'Nationality', 'Passport', 'Expiry', 'Body weight'],
      Safari: ['Guest', 'Vehicle', 'Age', 'Nationality', 'Passport for permit', 'Mobility'],
    }[b.type] || ['Guest', 'Vehicle', 'Pick-up', 'Phone', 'Flight', 'Mobility'];
    const rows = W.people(t).map(row);
    const order = (r) => (b.type === 'Flight' || b.type === 'Charter' ? '' : r[1]);
    rows.sort((x, y) => (order(x) < order(y) ? -1 : order(x) > order(y) ? 1 : 0));
    const when = b.type === 'Hotel'
      ? `Check in ${W.date(W.dayDate(t, b.from), { dow: 1 })}, check out ${W.date(W.dayDate(t, b.to), { dow: 1 })}`
      : (b.from === b.to ? W.date(W.dayDate(t, b.from), { dow: 1 }) : W.range(W.dayDate(t, b.from), W.dayDate(t, b.to))) + (b.times ? `, ${b.times}` : '');
    return { cols, rows, when };
  };
  W.rosterState = (b) => {
    const last = db.messages.filter((m) => m.kind === 'Roster' && m.bookingId === b.id).pop();
    if (!last) return { state: 'Not sent', diffs: [] };
    const now = W.roster(b), was = last.snapshot, diffs = [];
    const key = (r) => r[0];
    now.rows.forEach((r) => {
      const o = was.rows.find((x) => key(x) === key(r));
      if (!o) return diffs.push(`${r[0]}: added`);
      r.forEach((v, i) => { if (i && v !== o[i]) diffs.push(`${r[0]}: ${now.cols[i].toLowerCase()} ${o[i]} → ${v}`); });
    });
    was.rows.forEach((o) => { if (!now.rows.some((r) => key(r) === key(o))) diffs.push(`${o[0]}: removed`); });
    if (was.when !== now.when) diffs.unshift(`Dates or times: ${was.when} → ${now.when}`);
    return { state: diffs.length ? 'Changed since sent' : 'Up to date', diffs, last };
  };

  /* ---------- rooming and seating warnings ---------- */
  W.groupWarnings = (t, b) => {
    const out = [], groups = W.groupsOf(b.id), first = (id) => W.personName(t, id);
    groups.forEach((g) => {
      if (g.people.length > g.cap) out.push(`${g.name} has ${g.people.length} people for ${W.plural(g.cap, b.type === 'Hotel' ? 'bed' : 'seat')}`);
      const guests = g.people.filter((p) => p !== 'leader').map((p) => W.get('guests', p));
      if (b.type === 'Hotel' && g.people.length > 1) {
        const couple = guests.length === 2 && guests[0].partnerId === guests[1].id;
        guests.filter((x) => x.room === 'Single').forEach((x) => out.push(`${W.name(x)} asked for a single room but is sharing ${g.name}`));
        if (g.bed === 'Double' && !couple) out.push(`${g.name} has one double bed for guests who are not a couple`);
      }
      if (b.meets && g.time) guests.forEach((x) => {
        const s = W.seats(t.id).find((y) => y.guestId === x.id), f = s && s[b.meets];
        if (!f || !f.at) return;
        const pick = `${W.dayDate(t, b.from)}T${g.time}`, mins = W.minutesBetween(f.at, pick);
        if (b.meets === 'arrival' && mins < 30) out.push(`${g.name} picks up at ${g.time}, but ${W.name(x)} lands ${f.at.slice(0, 10) === W.dayDate(t, b.from) ? 'at ' + W.time(f.at) : W.short(f.at) + ' ' + W.time(f.at)}`);
        if (b.meets === 'departure' && mins > -180) out.push(`${g.name} leaves at ${g.time}, under 3 hours before ${W.name(x)} flies at ${W.time(f.at)}`);
      });
    });
    if (b.type === 'Hotel') W.guestsOf(t.id).forEach((g) => {
      if (!g.partnerId || g.id > g.partnerId) return;
      const a = groups.find((x) => x.people.includes(g.id)), c = groups.find((x) => x.people.includes(g.partnerId));
      if (a && c && a !== c) out.push(`${first(g.id)} and ${first(g.partnerId)} travel together but are in different rooms`);
    });
    return out;
  };

  /* ---------- readiness: what still needs someone's attention ---------- */
  W.checks = (t) => {
    const out = [], left = W.daysBetween(W.TODAY, t.start), st = W.status(t), seats = W.seats(t.id);
    const add = (level, text, page, detail) => out.push({ level, text, detail: detail || '', href: `${page}.html?id=${t.id}`, tour: t });
    const names = (arr) => arr.map((s) => W.name(W.get('guests', s.guestId || s.id))).join(', ');
    const seatIds = new Set(seats.map((s) => s.id));
    const late = db.payments.filter((p) => seatIds.has(p.seatId) && !p.paidOn && p.due < W.TODAY);
    if (late.length) add('bad', `${W.usd(W.sum(late, (p) => p.amount))} overdue from guests`, 'tour-money', names(late.map((p) => seats.find((s) => s.id === p.seatId))));
    if (st === 'Completed') {
      const miss = seats.filter((s) => !db.feedback.some((f) => f.tourId === t.id && f.guestId === s.guestId));
      if (miss.length) add('warn', `Feedback still to collect from ${W.plural(miss.length, 'guest')}`, 'tour-feedback', names(miss));
      return out;
    }
    if (st === 'Upcoming') {
      const pass = seats.filter((s) => W.passportState(W.get('guests', s.guestId), t).level === 'bad');
      if (pass.length) add(left < 60 ? 'bad' : 'warn', `${W.plural(pass.length, 'passport')} missing or expiring too soon`, 'tour-guests', names(pass));
      if (left <= 75) {
        const visa = seats.filter((s) => ['To apply', 'Applied'].includes(s.visa.status));
        if (visa.length) add(left <= 21 ? 'bad' : 'warn', `${W.plural(visa.length, 'visa')} not granted yet`, 'tour-guests', names(visa));
      }
      if (left <= 45) {
        const fl = seats.filter((s) => !s.arrival.at);
        if (fl.length) add('bad', `No arrival flight for ${W.plural(fl.length, 'guest')}`, 'tour-arrivals', names(fl));
        const ins = seats.filter((s) => !s.docs.insurance || !s.docs.waiver || (t.medical && !s.docs.medical));
        if (ins.length) add('warn', `Paperwork incomplete for ${W.plural(ins.length, 'guest')}`, 'tour-guests', names(ins));
      }
    }
    W.bookingsOf(t.id).filter((b) => W.dayDate(t, b.to) >= W.TODAY).forEach((b) => {
      const page = b.type === 'Hotel' ? 'tour-rooming' : 'tour-transport';
      if (b.status !== 'Confirmed' && (left <= 90 || (b.hold && b.hold <= W.addDays(W.TODAY, 14)))) add(left <= 30 || (b.hold && b.hold <= W.addDays(W.TODAY, 3)) ? 'bad' : 'warn', `${b.title} is not confirmed`, 'tour-bookings', b.hold ? `Hold expires ${W.date(b.hold)}` : b.status);
      if (left <= 45 && W.hasGroups(b)) {
        const un = W.unassigned(t, b), groups = W.groupsOf(b.id);
        if (un.length) add('warn', `${b.title}: ${groups.length ? W.plural(un.length, 'person', 'people') + (b.type === 'Hotel' ? ' without a room' : ' without a seat') : b.type === 'Hotel' ? 'no rooms set up' : 'no vehicles set up'}`, page, groups.length ? un.map((p) => W.personName(t, p)).join(', ') : '');
        W.groupWarnings(t, b).forEach((w) => add('bad', w, page, b.title));
      }
      if (left <= 30) {
        const r = W.rosterState(b);
        if (r.state === 'Changed since sent') add('bad', `${W.get('vendors', b.vendorId).name} has an out-of-date roster`, 'tour-messages', r.diffs.slice(0, 2).join('; ') + (r.diffs.length > 2 ? ` and ${r.diffs.length - 2} more` : ''));
        if (r.state === 'Not sent' && left <= 14) add('warn', `Roster not sent for ${b.title}`, 'tour-messages');
      }
    });
    const told = db.messages.filter((m) => m.kind === 'Update' && m.tourId === t.id).pop();
    if (t.itineraryChangedAt && seats.length && (!told || told.at < t.itineraryChangedAt)) add('warn', 'Itinerary changed, guests not told yet', 'tour-messages', `Changed ${W.short(t.itineraryChangedAt)} ${W.time(t.itineraryChangedAt)}`);
    return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'bad' ? -1 : 1));
  };

  /* ---------- money ---------- */
  W.money = (t) => {
    const seats = W.seats(t.id), ids = new Set(seats.map((s) => s.id)), pay = db.payments.filter((p) => ids.has(p.seatId)), bk = W.bookingsOf(t.id);
    const revenue = W.sum(seats, (s) => s.price), cost = W.sum(bk, (b) => b.cost);
    return {
      revenue, cost, margin: revenue - cost, received: W.sum(pay.filter((p) => p.paidOn), (p) => p.amount),
      overdue: W.sum(pay.filter((p) => !p.paidOn && p.due < W.TODAY), (p) => p.amount),
      vendorPaid: W.sum(bk.filter((b) => b.paidOn), (b) => b.cost), payments: pay, bookings: bk,
    };
  };
  /* Payment terms are agreed per guest: a deposit and a balance, as percentages that add up to 100, each with
     a due date. Suggested: 25% in 7 days, the rest 60 days before departure (or with the deposit if that has passed). */
  W.defaultTerms = (t) => {
    const soon = W.addDays(W.TODAY, 7), bal = W.addDays(t.start, -60);
    return { pct1: 25, due1: soon, pct2: 75, due2: bal > soon ? bal : soon };
  };
  // What each payment comes to. paid holds the amounts already received (null if not); those never change.
  W.termAmounts = (price, pct1, paid = [null, null]) => {
    if (paid[0] != null) return [paid[0], paid[1] != null ? paid[1] : price - paid[0]];
    if (paid[1] != null) return [price - paid[1], paid[1]];
    const first = Math.round(price * pct1 / 100);
    return [first, price - first];
  };
  W.schedule = (seat, terms) => W.termAmounts(seat.price, terms.pct1).map((amount, i) => ({ id: W.uid('pay'), seatId: seat.id, label: i ? 'Balance' : 'Deposit', due: i ? terms.due2 : terms.due1, amount, paidOn: '' }));
  W.newSeat = (t, guestId, price) => ({
    id: W.uid('seat'), tourId: t.id, guestId, status: 'Confirmed', price,
    visa: { status: 'To apply', no: '', expiry: '' }, docs: { insurance: false, waiver: false, medical: false },
    arrival: { flight: '', from: '', at: '' }, departure: { flight: '', from: '', at: '' }, occasion: '',
  });
})();
