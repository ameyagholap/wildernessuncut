/* seed.js — sample data. Expeditions and lodge names marked on wildernessuncut.com are real;
   every person, passport, phone number, flight, price paid and booking reference is invented. */
(function () {
  'use strict';
  const W = window.W;

  W.starterPhotos = () => [['bandhavgarh', 'Tigers'], ['leopards', 'Leopard'], ['satpura', 'Sloth bear'], ['mosaic', 'Tiger at rest'], ['botswana', 'Delta'], ['kafue', 'Giraffe at sunset']].map(([id, name]) => ({ id, name, file: id + '.jpg' }));
  W.seed = function () {
    const db = { photos: W.starterPhotos(), users: [], guests: [], tours: [], tourGuests: [], vendors: [], bookings: [], groups: [], payments: [], enquiries: [], messages: [], feedback: [], audit: [] };
    W.useDb(db);
    let n = 0;
    const id = (p) => `${p}${String(++n).padStart(3, '0')}`;

    /* ---------- team ---------- */
    db.users = [
      ['u1', 'Nandini Rao', 'admin', 'Founder', true],
      ['u2', 'Kabir Mehta', 'user', 'Tour leader', true],
      ['u3', 'Tara Iyer', 'user', 'Operations', true],
      ['u4', 'Owen Blake', 'user', 'Tour leader', true],
      ['u5', 'Zoya Shaikh', 'user', 'Guest relations', true],
      ['u6', 'Dev Malhotra', 'user', 'Operations', false],
    ].map(([i, name, role, job, active], k) => ({ id: i, name, role, job, active, email: name.split(' ')[0].toLowerCase() + '@example.com', phone: `+91 00000 0010${k}` }));

    /* ---------- guests ---------- */
    const G = (i, title, first, last, dob, nationality, home, airport, phone, no, expiry, meal, allergies, room, partnerId, weight, extra) =>
      db.guests.push({
        id: i, title, first, last, dob, nationality, home, airport, phone, email: `${first}.${last}@example.com`.toLowerCase().replace(/[^a-z@.]/g, ''),
        passport: { no, expiry, country: nationality }, meal, allergies, medical: '', mobility: '', room, roomNote: '', partnerId, weight, notes: '',
        emergency: { name: '', relation: '', phone: '' }, ...extra,
      });
    const em = (name, relation, phone) => ({ name, relation, phone });
    G('g01', 'Mrs', 'Eleanor', 'Whitcombe', '1961-04-18', 'British', 'Bath, UK', 'LHR', '+44 7700 900101', 'X1000101', '2031-08-14', 'Pescatarian', 'None', 'Double', 'g02', 61, { notes: 'Third journey with us. Photographs birds; likes a front-row seat on drives. Earl Grey with cold milk.', emergency: em('Sophie Whitcombe', 'Daughter', '+44 7700 900191') });
    G('g02', 'Mr', 'Thomas', 'Whitcombe', '1958-11-02', 'British', 'Bath, UK', 'LHR', '+44 7700 900102', 'X1000102', '2030-02-20', 'No restrictions', 'Penicillin', 'Double', 'g01', 84, { mobility: 'Needs a step to board vehicles', roomNote: 'Ground floor or lift', medical: 'Takes blood pressure medication', emergency: em('Sophie Whitcombe', 'Daughter', '+44 7700 900191') });
    G('g03', 'Mr', 'Marcus', 'Lindqvist', '1970-07-25', 'Swedish', 'Gothenburg, Sweden', 'GOT', '+46 70 000 0103', 'X1000103', '2027-06-10', 'No restrictions', 'None', 'Double', 'g04', 88, { emergency: em('Elsa Lindqvist', 'Sister', '+46 70 000 0193') });
    G('g04', 'Mrs', 'Anneli', 'Lindqvist', '1973-01-30', 'Swedish', 'Gothenburg, Sweden', 'GOT', '+46 70 000 0104', 'X1000104', '2032-03-09', 'Vegetarian', 'None', 'Double', 'g03', 64, { emergency: em('Elsa Lindqvist', 'Sister', '+46 70 000 0193') });
    G('g05', 'Ms', 'Harriet', 'Osei', '1977-02-09', 'American', 'Chicago, USA', 'ORD', '+1 312 555 0105', 'X1000105', '2033-05-21', 'Gluten free', 'Shellfish', 'Single', '', 70, { roomNote: 'Quiet room, away from generator', notes: 'Early riser. Brings a 600mm lens; allow a spare seat for camera gear.', emergency: em('James Osei', 'Brother', '+1 312 555 0195') });
    G('g06', 'Mr', 'Daniel', 'Reyes', '1968-09-14', 'American', 'Austin, USA', 'AUS', '+1 512 555 0106', 'X1000106', '2029-12-02', 'No restrictions', 'None', 'Single', '', 92, { emergency: em('Lucia Reyes', 'Daughter', '+1 512 555 0196') });
    G('g07', 'Mrs', 'Kavita', 'Deshpande', '1972-06-03', 'Indian', 'Pune, India', 'PNQ', '+91 00000 00107', 'X1000107', '2030-10-11', 'Jain', 'None', 'Double', 'g08', 58, { notes: 'No root vegetables. Kitchen to be briefed at every property.', emergency: em('Aarav Deshpande', 'Son', '+91 00000 00197') });
    G('g08', 'Mr', 'Rohan', 'Deshpande', '1969-12-19', 'Indian', 'Pune, India', 'PNQ', '+91 00000 00108', 'X1000108', '2030-10-11', 'Vegetarian', 'None', 'Double', 'g07', 78, { emergency: em('Aarav Deshpande', 'Son', '+91 00000 00197') });
    G('g09', 'Dr', 'Ingrid', 'Falk', '1964-03-27', 'German', 'Munich, Germany', 'MUC', '+49 170 000 0109', 'X1000109', '2031-01-17', 'No restrictions', 'None', 'Twin', '', 66, { emergency: em('Jonas Falk', 'Husband', '+49 170 000 0199') });
    G('g10', 'Ms', 'Miriam', 'Stein', '1966-08-08', 'German', 'Munich, Germany', 'MUC', '+49 170 000 0110', 'X1000110', '2028-09-30', 'Lactose free', 'Bee stings', 'Twin', '', 63, { medical: 'Carries an adrenaline pen', emergency: em('Lena Stein', 'Sister', '+49 170 000 0198') });
    G('g11', 'Mr', 'Callum', 'Fraser', '1962-05-12', 'Australian', 'Melbourne, Australia', 'MEL', '+61 491 570 111', 'X1000111', '2031-11-05', 'No restrictions', 'None', 'Double', 'g12', 86);
    G('g12', 'Mrs', 'Joanna', 'Fraser', '1965-01-28', 'Australian', 'Melbourne, Australia', 'MEL', '+61 491 570 112', 'X1000112', '2031-11-05', 'Vegetarian', 'Tree nuts', 'Double', 'g11', 62);
    G('g13', 'Mr', 'Vikram', 'Sethna', '1959-10-06', 'Indian', 'Mumbai, India', 'BOM', '+91 00000 00113', 'X1000113', '2029-07-19', 'No restrictions', 'None', 'Double', 'g14', 81);
    G('g14', 'Mrs', 'Roshni', 'Sethna', '1963-02-22', 'Indian', 'Mumbai, India', 'BOM', '+91 00000 00114', 'X1000114', '2029-07-19', 'No restrictions', 'None', 'Double', 'g13', 60);
    G('g15', 'Ms', 'Beatrice', 'Moreau', '1975-07-17', 'French', 'Lyon, France', 'LYS', '+33 6 00 00 01 15', 'X1000115', '2032-04-01', 'No restrictions', 'None', 'Single', '', 59);
    G('g16', 'Mr', 'Samuel', 'Adeyemi', '1980-04-29', 'British', 'London, UK', 'LHR', '+44 7700 900116', 'X1000116', '2030-12-12', 'Halal', 'None', 'Single', '', 79);
    G('g17', 'Ms', 'Claire', 'Donnelly', '1971-09-30', 'Irish', 'Dublin, Ireland', 'DUB', '+353 85 000 0117', 'X1000117', '2029-08-08', 'No restrictions', 'None', 'Twin', '', 65);
    G('g18', 'Ms', 'Fiona', 'Keane', '1970-12-11', 'Irish', 'Cork, Ireland', 'DUB', '+353 85 000 0118', 'X1000118', '2030-05-26', 'Vegan', 'Soy', 'Twin', '', 61);
    G('g19', 'Mr', 'Graham', 'Pell', '1957-06-21', 'British', 'York, UK', 'MAN', '+44 7700 900119', 'X1000119', '2031-02-15', 'No restrictions', 'None', 'Double', 'g20', 90, { mobility: 'Prefers to avoid long walks' });
    G('g20', 'Mrs', 'Susan', 'Pell', '1960-01-20', 'British', 'York, UK', 'MAN', '+44 7700 900120', 'X1000120', '2031-02-15', 'Pescatarian', 'None', 'Double', 'g19', 67);
    G('g21', 'Mr', 'Anthony', 'Marchetti', '1966-11-13', 'American', 'Boston, USA', 'BOS', '+1 617 555 0121', 'X1000121', '2030-03-03', 'No restrictions', 'None', 'Double', 'g22', 85);
    G('g22', 'Mrs', 'Grace', 'Marchetti', '1968-05-05', 'American', 'Boston, USA', 'BOS', '+1 617 555 0122', 'X1000122', '2030-03-03', 'Gluten free', 'None', 'Double', 'g21', 63);
    G('g23', 'Dr', 'Neel', 'Banerjee', '1974-08-24', 'Indian', 'Kolkata, India', 'CCU', '+91 00000 00123', 'X1000123', '2031-09-09', 'No restrictions', 'Prawns', 'Single', '', 76);
    G('g24', 'Ms', 'Yuki', 'Tanabe', '1979-03-16', 'Japanese', 'Kyoto, Japan', 'KIX', '+81 90 0000 0124', 'X1000124', '2032-06-28', 'No restrictions', 'None', 'Single', '', 52);
    G('g25', 'Ms', 'Laura', 'Benning', '1969-10-10', 'Canadian', 'Toronto, Canada', 'YYZ', '+1 416 555 0125', 'X1000125', '2030-01-31', 'Vegetarian', 'None', 'Twin', '', 64);
    G('g26', 'Ms', 'Denise', 'Archer', '1967-02-02', 'Canadian', 'Toronto, Canada', 'YYZ', '+1 416 555 0126', 'X1000126', '2029-05-14', 'No restrictions', 'None', 'Twin', '', 69);
    G('g27', 'Mr', 'Piers', 'Hollis', '1963-07-07', 'British', 'Edinburgh, UK', 'EDI', '+44 7700 900127', 'X1000127', '2027-09-01', 'No restrictions', 'None', 'Double', 'g28', 82);
    G('g28', 'Mrs', 'Alice', 'Hollis', '1965-04-15', 'British', 'Edinburgh, UK', 'EDI', '+44 7700 900128', 'X1000128', '2031-04-04', 'No restrictions', 'Eggs', 'Double', 'g27', 60);
    G('g29', 'Mr', 'Arjun', 'Nair', '1982-12-01', 'Indian', 'Bengaluru, India', 'BLR', '+91 00000 00129', 'X1000129', '2033-01-12', 'Vegetarian', 'None', 'Single', '', 74);
    G('g30', 'Ms', 'Helena', 'Voss', '1976-06-18', 'Dutch', 'Utrecht, Netherlands', 'AMS', '+31 6 0000 0130', '', '', 'Vegan', 'None', 'Single', '', 0);
    G('g31', 'Mr', 'Farhan', 'Qureshi', '1971-05-26', 'Indian', 'Hyderabad, India', 'HYD', '+91 00000 00131', 'X1000131', '2030-08-20', 'Halal', 'None', 'Double', 'g32', 83);
    G('g32', 'Mrs', 'Sana', 'Qureshi', '1974-09-04', 'Indian', 'Hyderabad, India', 'HYD', '+91 00000 00132', 'X1000132', '2030-08-20', 'Halal', 'Peanuts', 'Double', 'g31', 0);
    const twin = { g09: 'g10', g17: 'g18', g25: 'g26' };

    /* ---------- vendors ---------- */
    const V = (i, name, type, place, contact, extra) => db.vendors.push({ id: i, name, type, place, contact, email: `${i}@example.com`, phone: `+00 0000 0${i.slice(1).padStart(4, '0')}`, notes: '', channel: 'Email', ...extra });
    V('v01', 'Roseate House', 'Hotel', 'New Delhi, India', 'Reservations desk', { notes: 'Early check-in for overnight arrivals has to be requested 7 days ahead.' });
    V('v02', 'Bera Safari Lodge', 'Hotel', 'Jawai, Rajasthan', 'Lodge manager', { notes: 'Kitchen can do Jain meals with 48 hours’ notice.' });
    V('v03', 'The Grand Dragon Ladakh', 'Hotel', 'Leh, Ladakh', 'Reservations desk', { notes: 'Oxygen available in rooms on request.' });
    V('v04', 'Snow Leopard Lodge', 'Hotel', 'Ulley, Ladakh', 'Lodge manager', { channel: 'WhatsApp', notes: 'Patchy email in winter. WhatsApp gets a faster answer.' });
    V('v05', 'Aravalli Air (sample)', 'Flight', 'New Delhi, India', 'Group desk');
    V('v06', 'Capital Chauffeurs (sample)', 'Road', 'New Delhi, India', 'Fleet manager', { channel: 'WhatsApp' });
    V('v07', 'Marwar Road Company (sample)', 'Road', 'Udaipur, Rajasthan', 'Fleet manager', { channel: 'WhatsApp' });
    V('v08', 'Indus Valley Drivers (sample)', 'Road', 'Leh, Ladakh', 'Owner', { channel: 'WhatsApp', notes: 'Winter tyres and chains confirmed each November.' });
    V('v09', 'Jawai Tracker Collective (sample)', 'Safari', 'Jawai, Rajasthan', 'Head tracker', { channel: 'WhatsApp' });
    V('v10', 'Denwa River House (sample)', 'Hotel', 'Satpura, Madhya Pradesh', 'Lodge manager');
    V('v11', 'Central Highlands Transport (sample)', 'Road', 'Bhopal, Madhya Pradesh', 'Fleet manager', { channel: 'WhatsApp' });
    V('v12', 'Forest Gate Permits (sample)', 'Safari', 'Madhya Pradesh', 'Permit desk', { notes: 'Park permits are issued against passport or ID number. A name change means a new permit.' });
    V('v13', 'Sal Forest Lodge (sample)', 'Hotel', 'Kanha, Madhya Pradesh', 'Lodge manager');
    V('v14', 'Teak House Tadoba (sample)', 'Hotel', 'Tadoba, Maharashtra', 'Lodge manager');
    V('v15', 'Bandhav Meadows (sample)', 'Hotel', 'Bandhavgarh, Madhya Pradesh', 'Lodge manager');
    V('v16', 'Selinda Camp', 'Hotel', 'Selinda Spillway, Botswana', 'Camp reservations');
    V('v17', 'Duba Plains Camp', 'Hotel', 'Okavango Delta, Botswana', 'Camp reservations');
    V('v18', 'Delta Wings Charter (sample)', 'Charter', 'Maun, Botswana', 'Operations', { notes: 'Soft bags only, 20 kg including camera gear. Needs body weights 14 days ahead.' });
    V('v19', 'Mokoro Polers Trust (sample)', 'Boat', 'Okavango Delta, Botswana', 'Coordinator');
    V('v20', 'Wilddog Lodge', 'Hotel', 'Lusaka, Zambia', 'Reservations desk');
    V('v21', 'Lwenge River Camp', 'Hotel', 'Kafue, Zambia', 'Camp reservations');
    V('v22', 'Ntemwa-Busanga Camp', 'Hotel', 'Busanga Plains, Zambia', 'Camp reservations');
    V('v23', 'Kafue Air Charter (sample)', 'Charter', 'Lusaka, Zambia', 'Operations');

    /* ---------- tours ---------- */
    const T = (o) => db.tours.push({ cap: 12, medical: false, packing: '', visaNote: '', itineraryChangedAt: '', ...o, days: o.days.map(([route, title, text, plan, meals], i) => ({ n: i + 1, route, title, text, plan: plan || '', meals: meals || 'Breakfast, lunch, dinner' })) });
    const safariPlan = '05:45 Tea and coffee\n06:15 Morning safari\n12:30 Lunch at the lodge\n15:30 Evening safari\n20:00 Dinner';
    const ulley = '07:30 Breakfast\n08:30 Out with the spotters and scopes\n13:00 Hot lunch in the field\n17:00 Back at the lodge\n19:30 Dinner and sightings review';

    T({
      id: 'leopards', name: 'Leopards of India', place: 'Jawai and Ladakh, India', start: '2027-02-06', end: '2027-02-21', leaderId: 'u2', price: 11000, supplement: 2200, cover: 'leopards', medical: true,
      visaNote: 'Foreign guests need an Indian e-Visa. Indian guests carry photo ID for domestic flights.', packing: 'Two climates: light layers for Jawai, then down jacket, thermals and insulated boots for Ladakh (nights to −20°C).', itineraryChangedAt: '2027-01-16T11:20:00',
      days: [
        ['Arrive in Delhi', 'Welcome to India', 'Met on arrival and transferred to Roseate House. The rest of the day is free to settle in.', '00:00 Meet and assist for each arrival\n19:30 Welcome dinner with the tour leader', 'Dinner'],
        ['Delhi → Udaipur → Jawai', 'Into leopard country', 'Fly to Udaipur, then continue by road to Jawai: granite hills, open scrub and old villages where leopards live beside people.', '07:30 Leave for Delhi Airport\n10:40 Flight to Udaipur\n12:30 Lunch in Udaipur\n14:00 Drive to Jawai\n17:30 Check in at Bera Safari Lodge'],
        ['Jawai', 'The leopards of Jawai', 'Morning and evening leopard safaris with local trackers among the granite outcrops.', safariPlan],
        ['Jawai', 'Rabari country', 'Two more drives, with a walk through a Rabari herding village between them.', '06:15 Morning safari\n11:00 Village walk with a Rabari herder\n15:30 Evening safari\n20:00 Dinner on the rocks'],
        ['Jawai', 'A last day on the rocks', 'A slower day: one long morning drive, then birds at Jawai Dam in the afternoon.', '06:15 Morning safari\n15:30 Jawai Dam for birds and crocodiles\n20:00 Dinner'],
        ['Jawai → Udaipur → Delhi', 'Back to Delhi', 'By road to Udaipur for the flight back to Delhi and one night at Roseate House.', '09:00 Check out and drive to Udaipur\n14:50 Flight to Delhi\n17:30 Check in at Roseate House'],
        ['Delhi → Leh', 'Into the Himalayas', 'Fly to Leh, above 3,500 metres. Rest is the only plan today.', '04:45 Leave for Delhi Airport\n07:10 Flight to Leh\n09:00 Check in, rest and fluids\n17:00 Doctor’s altitude check'],
        ['Leh', 'Acclimatisation', 'Nearby valleys and villages at a gentle pace while bodies adjust.', '10:00 Shey and Thiksey monasteries\n13:00 Lunch\n16:00 Free time\n18:00 Second altitude check'],
        ['Leh → Ulley', 'Into snow leopard country', 'Leave Leh behind for the Snow Leopard Lodge at Ulley, base for the next six nights.', '09:30 Drive to Ulley\n13:00 Lunch at the lodge\n15:00 Scope orientation with the spotters'],
        ['Ulley', 'Searching for the ghost', 'The first full day with local spotters, scanning distant ridges with shared scopes.', ulley],
        ['Ulley', 'Ibex and blue sheep', 'Follow the prey: ibex and blue sheep on the higher slopes, eagles overhead.', ulley],
        ['Ulley', 'The next valley', 'A longer drive to a neighbouring valley if the spotters report movement.', ulley],
        ['Ulley', 'Patience', 'Watching, waiting and letting the mountains reveal themselves.', ulley],
        ['Ulley', 'Final day in the field', 'One last full day out, then a farewell dinner with the spotters.', ulley],
        ['Ulley → Leh → Delhi', 'From the mountains to the city', 'By road to Leh Airport and back to Delhi for the final night.', '06:30 Leave Ulley\n11:20 Flight to Delhi\n14:30 Check in at Roseate House\n19:30 Farewell dinner'],
        ['Delhi', 'Until next time', 'Transfers to Delhi International Airport for onward journeys.', '00:00 Individual airport transfers', 'Breakfast'],
      ],
    });
    T({
      id: 'satpura', name: 'Soul of Satpura', place: 'Satpura, India', start: '2027-01-24', end: '2027-01-31', leaderId: 'u4', price: 22000, supplement: 3500, cover: 'satpura', visaNote: 'Foreign guests need an Indian e-Visa.', packing: 'Warm layers for dawn drives, walking shoes with grip, muted colours.',
      days: [
        ['Arrive in Bhopal', 'Into the highlands', 'Met at Bhopal and driven to the Denwa river.', '14:00 Transfers to the lodge\n19:30 Welcome dinner'],
        ['Satpura', 'First tracks', 'Boat across the Denwa and the first drives in sloth bear country.', safariPlan],
        ['Satpura', 'On foot', 'A guided walk in the core forest, one of the few parks where it is allowed.', '06:15 Walking safari\n15:30 Evening safari'],
        ['Satpura', 'The river', 'A morning by canoe on the backwaters, then an evening drive.', '06:30 Canoe safari\n15:30 Evening safari'],
        ['Satpura', 'Sloth bear country', 'Two long drives on the Churna side.', safariPlan],
        ['Satpura', 'Leopard and wild dog', 'Two drives, following the trackers’ reports.', safariPlan],
        ['Satpura', 'A last full day', 'Morning walk, evening drive and dinner by the river.', '06:15 Walking safari\n15:30 Evening safari\n20:00 Farewell dinner by the river'],
        ['Satpura → Bhopal', 'Homeward', 'By road to Bhopal for flights home.', '09:00 Drive to Bhopal', 'Breakfast'],
      ],
    });
    T({
      id: 'mosaic', name: 'Wild Mosaic', place: 'Tadoba and Kanha, India', start: '2027-01-14', end: '2027-01-23', leaderId: 'u2', price: 13000, supplement: 2000, cover: 'mosaic', visaNote: 'Foreign guests need an Indian e-Visa.', packing: 'Warm layers for dawn drives. Muted colours.',
      days: [
        ['Arrive in Nagpur', 'Gathering', 'Met at Nagpur and driven to Tadoba.', '14:00 Transfers to the lodge\n19:30 Welcome dinner'],
        ['Tadoba', 'Bamboo and tigers', 'First drives in the Moharli zone.', safariPlan], ['Tadoba', 'Lakeside', 'Drives around the central lakes.', safariPlan],
        ['Tadoba → Kanha', 'Across the highlands', 'A day on the road, with lunch on the way.', '09:00 Drive to Kanha\n13:00 Lunch on the way\n17:00 Check in'],
        ['Kanha', 'Sal forest and meadows', 'Morning and evening drives in search of tiger and barasingha.', safariPlan], ['Kanha', 'Barasingha', 'The meadows at first light.', safariPlan], ['Kanha', 'With the naturalists', 'Two drives in the buffer and core.', safariPlan],
        ['Kanha', 'Slow morning', 'A birding walk, then an evening drive.', '07:00 Birding walk\n15:30 Evening safari'], ['Kanha', 'Last light', 'Two final drives and a farewell dinner.', safariPlan],
        ['Kanha → Nagpur', 'Homeward', 'By road to Nagpur for flights home.', '08:00 Drive to Nagpur', 'Breakfast'],
      ],
    });
    T({
      id: 'bandhavgarh', name: 'Magical Bandhavgarh (Summer Edition)', place: 'Bandhavgarh, India', start: '2027-04-12', end: '2027-04-18', leaderId: 'u4', price: 10000, supplement: 1500, cover: 'bandhavgarh', visaNote: 'Foreign guests need an Indian e-Visa.', packing: 'Light cotton in muted colours. Afternoons reach 40°C.',
      days: [['Arrive in Jabalpur', 'Into tiger country', 'Met at Jabalpur and driven to Bandhavgarh.', '14:00 Transfers to the lodge'], ...['Tala zone', 'Magadhi zone', 'Khitauli zone', 'Waterholes', 'The fort'].map((x) => ['Bandhavgarh', x, 'Morning and evening tiger safaris.', safariPlan]), ['Bandhavgarh → Jabalpur', 'Homeward', 'By road to Jabalpur for flights home.', '09:00 Drive to Jabalpur', 'Breakfast']],
    });
    T({
      id: 'botswana', name: 'Botswana Expedition', place: 'Okavango Delta and Selinda, Botswana', start: '2027-05-22', end: '2027-05-30', leaderId: 'u2', price: 13000, supplement: 1500, cap: 8, cover: 'botswana', visaNote: 'Check each nationality. Allow at least 6 weeks for guests who need a visa.', packing: 'Soft bags only for light aircraft, 20 kg including camera gear.',
      days: [
        ['Arrive in Maun', 'Into the Delta', 'Light aircraft from Maun to the Okavango Delta.', '12:30 Meet at Maun Airport\n13:30 Charter to Duba'],
        ['Okavango Delta', 'The Big Five', 'Game drives on the floodplains.', safariPlan], ['Okavango Delta', 'Water safari', 'By mokoro through the lily channels, poled by local guides.', '06:30 Mokoro safari\n15:30 Boat and sundowner'], ['Okavango Delta', 'Lion country', 'Tracking the resident prides.', safariPlan],
        ['Delta → Selinda', 'To the spillway', 'A short flight north to the private Selinda Reserve.', '10:00 Charter to Selinda\n15:30 Evening drive'],
        ['Selinda', 'Elephant herds', 'Herds of elephant and buffalo along the water.', safariPlan], ['Selinda', 'Wild dogs', 'Looking for the reserve’s wild dog packs.', safariPlan], ['Selinda', 'Last light', 'A final full day on the spillway.', safariPlan],
        ['Selinda → Maun', 'Homeward', 'Light aircraft back to Maun.', '09:30 Charter to Maun', 'Breakfast'],
      ],
    });
    T({
      id: 'kafue', name: 'Best of Kafue', place: 'Kafue, Zambia', start: '2027-07-04', end: '2027-07-13', leaderId: 'u4', price: 12500, supplement: 1800, cover: 'kafue', visaNote: 'Check each nationality before booking flights.', packing: 'Soft bags only for light aircraft. Warm layers for dawn drives in July.',
      days: [
        ['Arrive in Lusaka', 'Welcome to Lusaka', 'Transfer from Lusaka Airport to Wilddog Lodge.', '14:00 Airport transfers\n19:30 Welcome dinner'],
        ['Lusaka → Lufupa', 'Welcome to Kafue', 'Fly to Lufupa airstrip and drive to Lwenge River Camp.', '09:00 Leave for Lusaka Airport\n10:30 Charter to Lufupa\n12:30 Check in at Lwenge River Camp'],
        ...['Along the river', 'Leopard and roan', 'Night drive'].map((x) => ['North Kafue', x, 'Morning and evening game drives.', safariPlan]),
        ['Lufupa → Busanga Plains', 'To the plains', 'Fly to Busanga Plains airstrip and on to Ntemwa-Busanga Camp.', '09:30 Leave for Lufupa airstrip\n10:30 Charter to Busanga\n12:00 Check in at Ntemwa-Busanga'],
        ...['Lions of Busanga', 'Red lechwe', 'Dawn on the plains'].map((x) => ['Busanga Plains', x, 'Morning and evening game drives on the Busanga Plains.', safariPlan]),
        ['Busanga → Lusaka', 'Homeward', 'Fly back to Lusaka for onward flights.', '09:00 Transfer to the airstrip\n10:00 Charter to Lusaka', 'Breakfast'],
      ],
    });
    T({
      id: 'winter26', name: 'Magical Bandhavgarh (Winter Edition)', place: 'Bandhavgarh, India', start: '2026-11-16', end: '2026-11-22', leaderId: 'u4', price: 9500, supplement: 1500, cap: 10, cover: 'bandhavgarh', visaNote: 'Foreign guests need an Indian e-Visa.',
      days: [['Arrive in Jabalpur', 'Into tiger country', 'Met at Jabalpur and driven to Bandhavgarh.'], ...['Tala zone', 'Magadhi zone', 'Khitauli zone', 'Grasslands', 'The fort'].map((x) => ['Bandhavgarh', x, 'Morning and evening tiger safaris.', safariPlan]), ['Bandhavgarh → Jabalpur', 'Homeward', 'By road to Jabalpur.', '', 'Breakfast']],
    });

    /* ---------- who is on which tour ---------- */
    const seat = (tourId, guestId, o = {}) => {
      const t = W.get('tours', tourId), g = W.get('guests', guestId), india = t.place.includes('India');
      const s = {
        id: `${tourId}-${guestId}`, tourId, guestId, status: 'Confirmed', price: t.price + (g.room === 'Single' ? t.supplement : 0),
        visa: { status: india && g.nationality === 'Indian' ? 'Not needed' : o.far ? 'To apply' : 'Granted', no: '', expiry: '' },
        docs: { insurance: !o.far, waiver: !o.far, medical: !!t.medical }, arrival: { flight: '', from: '', at: '' }, departure: { flight: '', from: '', at: '' }, occasion: '',
      };
      if (s.visa.status === 'Granted') { s.visa.no = 'V' + guestId.slice(1) + '27001'; s.visa.expiry = W.addDays(t.end, 30); }
      if (o.arr) s.arrival = { flight: o.arr[0], from: g.airport, at: o.arr[1] };
      if (o.dep) s.departure = { flight: o.dep[0], from: g.airport, at: o.dep[1] };
      Object.entries(o.set || {}).forEach(([k, v]) => W.setPath(s, k, v));
      db.tourGuests.push(s);
      const dep = Math.round(s.price * 0.25), bal = W.addDays(t.start, -60);
      db.payments.push({ id: id('pay'), seatId: s.id, label: 'Deposit', due: W.addDays(t.start, -190), amount: dep, paidOn: o.newDeposit ? '' : W.addDays(t.start, -194) });
      db.payments.push({ id: id('pay'), seatId: s.id, label: 'Balance', due: bal, amount: s.price - dep, paidOn: bal < W.TODAY && !o.owes ? W.addDays(bal, -3) : '' });
      return s;
    };
    const L = (g, arr, dep, set, extra) => seat('leopards', g, { arr, dep, set, ...extra });
    L('g01', ['XA 257', '2027-02-06T10:25'], ['XA 256', '2027-02-21T14:10'], { occasion: '35th wedding anniversary', occasionDate: '2027-02-14' });
    L('g02', ['XA 257', '2027-02-06T10:25'], ['XA 256', '2027-02-21T14:10']);
    L('g03', ['XA 761', '2027-02-06T06:50'], ['XA 762', '2027-02-21T09:30']);
    L('g04', ['XA 761', '2027-02-06T06:50'], ['XA 762', '2027-02-21T09:30'], { 'visa.status': 'Applied', 'visa.no': '', 'visa.expiry': '' });
    L('g05', ['XA 292', '2027-02-06T13:15'], ['XA 293', '2027-02-21T23:55'], { 'docs.insurance': false });
    L('g06', ['XA 104', '2027-02-06T13:40'], ['XA 105', '2027-02-21T23:10'], { 'visa.status': 'To apply', 'visa.no': '', 'visa.expiry': '' }, { owes: true });
    L('g07', ['XD 411', '2027-02-06T11:05'], ['XD 412', '2027-02-21T16:30']);
    L('g08', ['XD 411', '2027-02-06T11:05'], ['XD 412', '2027-02-21T16:30']);
    L('g09', ['XA 762', '2027-02-06T07:20'], ['XA 763', '2027-02-21T10:45']);
    L('g10', null, null, { 'docs.medical': false });
    const many = (tour, list, arr, dep, o) => list.forEach((g, i) => seat(tour, g, { arr: arr && [arr[0], arr[1 + (i % (arr.length - 1))]], dep: dep && [dep[0], dep[1]], ...o }));
    many('satpura', ['g11', 'g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18'], ['XD 633', '2027-01-24T11:50'], ['XD 634', '2027-01-31T17:20']);
    Object.assign(W.get('tourGuests', 'satpura-g14'), { occasion: '40th wedding anniversary', occasionDate: '2027-01-30' });
    W.get('tourGuests', 'satpura-g16').docs.insurance = false;
    many('mosaic', ['g19', 'g20', 'g21', 'g22', 'g23', 'g24', 'g25', 'g26'], ['XD 518', '2027-01-14T11:30'], ['XD 519', '2027-01-23T18:15']);
    many('bandhavgarh', ['g05', 'g11', 'g12', 'g27', 'g28', 'g29', 'g30'], null, null, { far: true });
    many('botswana', ['g01', 'g02', 'g09', 'g10', 'g19', 'g20', 'g31', 'g32'], null, null, { far: true });
    many('kafue', ['g06', 'g13', 'g14'], null, null, { far: true });
    many('winter26', ['g07', 'g08', 'g15', 'g21', 'g22', 'g23', 'g24', 'g29'], ['XD 301', '2026-11-16T10:40'], ['XD 302', '2026-11-22T17:00']);

    /* ---------- vendor bookings ---------- */
    const B = (key, tourId, type, vendorId, title, from, to, status, cost, o = {}) => {
      const t = W.get('tours', tourId);
      db.bookings.push({ id: key, tourId, type, vendorId, title, from, to, status, cost, ref: status === 'Confirmed' ? 'WU-' + String(4100 + db.bookings.length * 7) : '', hold: '', times: '', meets: '', payDue: W.addDays(t.start, -14 + from), paidOn: W.addDays(t.start, -14 + from) < '2027-01-15' && status === 'Confirmed' ? W.addDays(t.start, -16 + from) : '', notes: '', ...o });
      return W.get('bookings', key);
    };
    const rooms = (bookingId, { skip = [], prefix = 'Room' } = {}) => {
      const b = W.get('bookings', bookingId), used = new Set(skip); let k = 1;
      const push = (bed, cap, people) => { people.forEach((p) => used.add(p)); db.groups.push({ id: id('grp'), bookingId, name: `${prefix} ${k++}`, bed, cap, people }); };
      W.guestsOf(b.tourId).forEach((g) => {
        if (used.has(g.id)) return;
        const mate = g.partnerId || twin[g.id];
        if (mate && W.guestsOf(b.tourId).some((x) => x.id === mate) && !used.has(mate)) push(g.partnerId ? 'Double' : 'Twin', 2, [g.id, mate]);
        else push('Single', 1, [g.id]);
      });
      push('Single', 1, ['leader']);
    };
    let plate = 1000;
    const cars = (bookingId, list) => list.forEach(([name, cap, people, driver, time]) => db.groups.push({ id: id('grp'), bookingId, name, cap, people, driver: driver || '', phone: driver ? `+91 00000 0${++plate}` : '', plate: driver ? `SAMPLE ${plate}` : '', time: time || '' }));
    const all = (tourId) => ['leader', ...W.guestsOf(tourId).map((g) => g.id)];
    const split = (tourId, names, cap, drivers, time) => { const p = all(tourId), size = Math.ceil(p.length / names.length); return names.map((nm, i) => [nm, cap, p.slice(i * size, (i + 1) * size), drivers[i], time]); };

    // Leopards of India
    B('l01', 'leopards', 'Road', 'v06', 'Airport meet and assist, Delhi', 1, 1, 'Confirmed', 900, { meets: 'arrival' });
    cars('l01', [['Car 1', 3, ['g03', 'g04'], 'Suresh', '07:45'], ['Car 2', 3, ['g09'], 'Imran', '08:15'], ['Car 3', 3, ['g01', 'g02'], 'Balbir', '11:30'], ['Car 4', 3, ['g07', 'g08'], 'Joseph', '11:50'], ['Car 5', 3, ['g05', 'g06', 'leader'], 'Suresh', '14:30']]);
    B('l02', 'leopards', 'Hotel', 'v01', 'Roseate House, arrival night', 1, 2, 'Confirmed', 3900); rooms('l02');
    B('l03', 'leopards', 'Road', 'v06', 'Hotel to Delhi Airport', 2, 2, 'Confirmed', 420, { times: 'leave 07:30' }); cars('l03', split('leopards', ['Van 1', 'Van 2'], 7, ['Balbir', 'Joseph'], '07:30'));
    B('l04', 'leopards', 'Flight', 'v05', 'Delhi to Udaipur', 2, 2, 'Confirmed', 1980, { times: 'XD 471, dep 10:40, arr 11:55' });
    B('l05', 'leopards', 'Road', 'v07', 'Udaipur to Jawai', 2, 2, 'Confirmed', 760, { times: 'leave 14:00' }); cars('l05', split('leopards', ['SUV 1', 'SUV 2', 'SUV 3'], 5, ['Mahendra', 'Girish', 'Lakhan'], '14:00'));
    B('l06', 'leopards', 'Hotel', 'v02', 'Bera Safari Lodge', 2, 6, 'Confirmed', 14800); rooms('l06', { prefix: 'Suite cottage' });
    B('l07', 'leopards', 'Safari', 'v09', 'Jawai leopard drives', 3, 5, 'Confirmed', 4300); cars('l07', split('leopards', ['Jeep A', 'Jeep B', 'Jeep C'], 5, ['Hari', 'Pema Ram', 'Sakaram'], '06:15'));
    B('l08', 'leopards', 'Road', 'v07', 'Jawai to Udaipur', 6, 6, 'Confirmed', 760, { times: 'leave 09:00' }); cars('l08', split('leopards', ['SUV 1', 'SUV 2', 'SUV 3'], 5, ['Mahendra', 'Girish', 'Lakhan'], '09:00'));
    B('l09', 'leopards', 'Flight', 'v05', 'Udaipur to Delhi', 6, 6, 'Confirmed', 1980, { times: 'XD 474, dep 14:50, arr 16:10' });
    B('l10', 'leopards', 'Hotel', 'v01', 'Roseate House, mid-tour night', 6, 7, 'Confirmed', 3900); rooms('l10');
    B('l11', 'leopards', 'Flight', 'v05', 'Delhi to Leh', 7, 7, 'Confirmed', 2600, { times: 'XD 118, dep 07:10, arr 08:35' });
    B('l12', 'leopards', 'Hotel', 'v03', 'The Grand Dragon, Leh', 7, 9, 'Confirmed', 5200); rooms('l12', { skip: ['g05', 'g06'] });
    db.groups.push({ id: id('grp'), bookingId: 'l12', name: 'Room 6', bed: 'Twin', cap: 2, people: ['g05'] }, { id: id('grp'), bookingId: 'l12', name: 'Room 7', bed: 'Single', cap: 1, people: ['g06'] });
    B('l13', 'leopards', 'Road', 'v08', 'Leh to Ulley, and vehicles at the lodge', 9, 15, 'Requested', 5400, { times: 'leave 09:30' });
    B('l14', 'leopards', 'Hotel', 'v04', 'Snow Leopard Lodge, Ulley', 9, 15, 'Requested', 21500, { hold: '2027-01-20', notes: 'All suites held for us until 20 Jan.' }); rooms('l14', { skip: ['g09', 'g10'], prefix: 'Suite' });
    B('l15', 'leopards', 'Flight', 'v05', 'Leh to Delhi', 15, 15, 'Requested', 2600, { times: 'XD 121, dep 11:20, arr 12:45' });
    B('l16', 'leopards', 'Hotel', 'v01', 'Roseate House, final night', 15, 16, 'Confirmed', 3900); rooms('l16');
    B('l17', 'leopards', 'Road', 'v06', 'Departure transfers, Delhi', 16, 16, 'To book', 900, { meets: 'departure' });

    // Soul of Satpura
    B('s01', 'satpura', 'Road', 'v11', 'Bhopal to the lodge', 1, 1, 'Confirmed', 700, { meets: 'arrival' }); cars('s01', split('satpura', ['SUV 1', 'SUV 2'], 5, ['Ramesh', 'Anil'], '12:45'));
    B('s02', 'satpura', 'Hotel', 'v10', 'Denwa River House', 1, 8, 'Confirmed', 46000); rooms('s02', { prefix: 'Cottage' });
    B('s03', 'satpura', 'Safari', 'v12', 'Satpura drives and walks', 2, 7, 'Confirmed', 16800); cars('s03', split('satpura', ['Jeep A', 'Jeep B', 'Jeep C'], 4, ['Naturalist Meena', 'Naturalist Arif', 'Naturalist Joy'], '06:15'));
    B('s04', 'satpura', 'Boat', 'v10', 'Canoes on the backwaters', 4, 4, 'Confirmed', 1200, { times: '06:30' }); cars('s04', split('satpura', ['Canoe group 1', 'Canoe group 2'], 6, ['Guide Sunil', 'Guide Ravi'], '06:30'));
    B('s05', 'satpura', 'Road', 'v11', 'Lodge to Bhopal Airport', 8, 8, 'Confirmed', 700, { meets: 'departure' }); cars('s05', split('satpura', ['SUV 1', 'SUV 2'], 5, ['Ramesh', 'Anil'], '09:00'));

    // Wild Mosaic
    B('m01', 'mosaic', 'Road', 'v11', 'Nagpur to Tadoba', 1, 1, 'Confirmed', 600, { meets: 'arrival' }); cars('m01', split('mosaic', ['SUV 1', 'SUV 2'], 5, ['Dinesh', 'Wasim'], '12:30'));
    B('m02', 'mosaic', 'Hotel', 'v14', 'Teak House Tadoba', 1, 4, 'Confirmed', 11200); rooms('m02');
    B('m03', 'mosaic', 'Safari', 'v12', 'Tadoba drives', 2, 3, 'Confirmed', 3900); cars('m03', split('mosaic', ['Jeep A', 'Jeep B'], 5, ['Naturalist Meena', 'Naturalist Arif'], '06:15'));
    B('m04', 'mosaic', 'Road', 'v11', 'Tadoba to Kanha', 4, 4, 'Confirmed', 900, { times: 'leave 09:00' }); cars('m04', split('mosaic', ['SUV 1', 'SUV 2'], 5, ['Dinesh', 'Wasim'], '09:00'));
    B('m05', 'mosaic', 'Hotel', 'v13', 'Sal Forest Lodge, Kanha', 4, 10, 'Confirmed', 23400); rooms('m05', { prefix: 'Cottage' });
    B('m06', 'mosaic', 'Safari', 'v12', 'Kanha drives', 5, 9, 'Confirmed', 9800); cars('m06', split('mosaic', ['Jeep A', 'Jeep B'], 5, ['Naturalist Kiran', 'Naturalist Arif'], '06:15'));
    B('m07', 'mosaic', 'Road', 'v11', 'Kanha to Nagpur Airport', 10, 10, 'Confirmed', 600, { meets: 'departure' }); cars('m07', split('mosaic', ['SUV 1', 'SUV 2'], 5, ['Dinesh', 'Wasim'], '08:00'));

    // Later departures
    B('b01', 'bandhavgarh', 'Hotel', 'v15', 'Bandhav Meadows', 1, 7, 'Confirmed', 24500);
    B('b02', 'bandhavgarh', 'Safari', 'v12', 'Bandhavgarh permits and jeeps', 2, 6, 'Requested', 9200, { notes: 'Permits open 120 days ahead and sell out in summer.' });
    B('b03', 'bandhavgarh', 'Road', 'v11', 'Jabalpur transfers', 1, 7, 'To book', 1100);
    B('o01', 'botswana', 'Charter', 'v18', 'Maun to Duba', 1, 1, 'Confirmed', 4800, { times: '13:30' });
    B('o02', 'botswana', 'Hotel', 'v17', 'Duba Plains Camp', 1, 5, 'Confirmed', 31000);
    B('o03', 'botswana', 'Boat', 'v19', 'Mokoro safari', 3, 3, 'Requested', 900);
    B('o04', 'botswana', 'Charter', 'v18', 'Duba to Selinda', 5, 5, 'Confirmed', 3900, { times: '10:00' });
    B('o05', 'botswana', 'Hotel', 'v16', 'Selinda Camp', 5, 9, 'Confirmed', 29000);
    B('o06', 'botswana', 'Charter', 'v18', 'Selinda to Maun', 9, 9, 'Requested', 4800, { times: '09:30' });
    B('k01', 'kafue', 'Hotel', 'v20', 'Wilddog Lodge', 1, 2, 'To book', 1400);
    B('k02', 'kafue', 'Charter', 'v23', 'Lusaka to Lufupa', 2, 2, 'To book', 4200);
    B('k03', 'kafue', 'Hotel', 'v21', 'Lwenge River Camp', 2, 6, 'Requested', 14200, { hold: '2027-01-29' });
    B('k04', 'kafue', 'Charter', 'v23', 'Lufupa to Busanga Plains', 6, 6, 'To book', 3100);
    B('k05', 'kafue', 'Hotel', 'v22', 'Ntemwa-Busanga Camp', 6, 10, 'Requested', 16800, { hold: '2027-01-29' });
    B('w01', 'winter26', 'Hotel', 'v15', 'Bandhav Meadows', 1, 7, 'Confirmed', 25200); rooms('w01');
    B('w02', 'winter26', 'Safari', 'v12', 'Bandhavgarh permits and jeeps', 2, 6, 'Confirmed', 10400);
    B('w03', 'winter26', 'Road', 'v11', 'Jabalpur transfers', 1, 7, 'Confirmed', 1300);

    /* ---------- history: messages and audit ---------- */
    const log = (at, by, action, entity, entityId, tourId, summary, changes) => db.audit.push({ at, by, action, entity, entityId, tourId: tourId || null, summary, changes: changes || [] });
    const sendRoster = (bookingId, at, by) => {
      const b = W.get('bookings', bookingId), t = W.get('tours', b.tourId), v = W.get('vendors', b.vendorId), r = W.roster(b);
      db.messages.push({ id: id('msg'), kind: 'Roster', tourId: t.id, bookingId, to: v.name, vendorId: v.id, channel: v.channel, subject: `${t.name}: guest roster for ${b.title}`, body: `Dear ${v.contact},\n\nPlease find our guest roster below. ${r.when}.\nKindly confirm by reply with your booking reference.`, snapshot: r, at, by });
      log(at, by, 'Sent', 'messages', bookingId, t.id, `Sent roster for ${b.title} to ${v.name}`);
    };
    const update = (tourId, at, by, subject, body, channel = 'Email') => {
      const list = W.seats(tourId).map((s) => s.guestId);
      db.messages.push({ id: id('msg'), kind: 'Update', tourId, guestIds: list, to: W.plural(list.length, 'guest'), channel, subject, body, at, by });
      log(at, by, 'Sent', 'messages', tourId, tourId, `Sent “${subject}” to ${W.plural(list.length, 'guest')}`);
    };
    ['w01', 'w02', 'w03'].forEach((b, i) => sendRoster(b, `2026-11-02T10:1${i}:00`, 'u3'));
    ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07'].forEach((b, i) => sendRoster(b, `2027-01-04T15:0${i}:00`, 'u3'));
    update('leopards', '2027-01-05T10:00:00', 'u5', 'Your Leopards of India packing list', 'Dear {first_name},\n\nWe leave in a month. You will need two sets of clothing: light layers for Jawai, and a down jacket, thermals and insulated boots for Ladakh.\n\nWarm regards,\nZoya');
    ['s01', 's02', 's03', 's05'].forEach((b, i) => sendRoster(b, `2027-01-08T12:0${i}:00`, 'u3'));
    ['l01', 'l02', 'l04', 'l05', 'l06', 'l07'].forEach((b, i) => sendRoster(b, `2027-01-11T16:2${i}:00`, 'u3'));
    update('mosaic', '2027-01-13T09:00:00', 'u2', 'See you tomorrow in Nagpur', 'Dear {first_name},\n\nYour driver will be waiting outside arrivals with a Wilderness Uncut board. Call me on any number in your travel brief if anything changes.\n\nKabir', 'WhatsApp');
    log('2027-01-13T11:32:00', 'u1', 'Updated', 'bookings', 'b01', 'bandhavgarh', 'Confirmed Bandhav Meadows', [{ field: 'status', from: 'Requested', to: 'Confirmed' }]);

    // Things that changed after those rosters went out
    W.get('guests', 'g04').allergies = 'Peanuts';
    log('2027-01-15T14:05:00', 'u5', 'Updated', 'guests', 'g04', null, 'Edited Anneli Lindqvist', [{ field: 'allergies', from: 'None', to: 'Peanuts' }]);
    log('2027-01-16T11:20:00', 'u2', 'Updated', 'tours', 'leopards', 'leopards', 'Edited day 5 of Leopards of India', [{ field: 'plan', from: '15:30 Evening safari', to: '15:30 Jawai Dam for birds and crocodiles' }]);
    const late = W.get('tourGuests', 'leopards-g06'); late.arrival.at = '2027-02-06T15:55';
    log('2027-01-17T18:42:00', 'u3', 'Updated', 'tourGuests', 'leopards-g06', 'leopards', 'Changed arrival flight for Daniel Reyes', [{ field: 'arrival.at', from: '2027-02-06T13:40', to: '2027-02-06T15:55' }]);
    log('2027-01-18T08:10:00', 'u3', 'Updated', 'bookings', 'l14', 'leopards', 'Edited booking Snow Leopard Lodge, Ulley', [{ field: 'hold', from: '2027-01-15', to: '2027-01-20' }]);

    /* ---------- enquiries ---------- */
    const E = (name, party, tourId, stage, source, next, nextOn, owner, notes, created) => db.enquiries.push({ id: id('enq'), name, party, tourId, stage, source, next, nextOn, ownerId: owner, notes, created, email: name.split(' ')[0].toLowerCase() + '.enquiry@example.com', phone: '+00 0000 00000', lostReason: '' });
    E('Rosalind Hart', 1, 'leopards', 'Space held', 'Past guest referral', 'Ask for deposit, hold ends today', '2027-01-18', 'u5', 'Sister of a past guest. Experienced at altitude.', '2027-01-06');
    E('Peter and Jan Novak', 2, 'bandhavgarh', 'Proposal sent', 'Website', 'Call about April heat', '2027-01-19', 'u5', 'First safari. Asked twice about vehicle comfort.', '2027-01-09');
    E('Meher Contractor', 2, 'kafue', 'Proposal sent', 'Instagram', 'Send sample day at Busanga', '2027-01-16', 'u1', 'Celebrating a 50th birthday.', '2027-01-07');
    E('Lars Holm', 1, 'satpura', 'Talking', 'WhatsApp', 'Confirm he can travel within a week', '2027-01-18', 'u3', 'Already in India. Needs an answer quickly.', '2027-01-15');
    E('Amelia Grant', 4, 'kafue', 'Talking', 'Travel agent', 'Check two adjoining tents', '2027-01-21', 'u1', 'Family of four, two teenagers.', '2027-01-12');
    E('Joaquin Vidal', 2, 'botswana', 'New', 'Website', 'First reply', '2027-01-18', '', 'Tour is full; offer the waitlist or Kafue.', '2027-01-17');
    E('Shalini Menon', 1, 'bandhavgarh', 'New', 'Google', 'First reply', '2027-01-19', '', 'Asked about single supplement.', '2027-01-18');
    E('Edward Lyle', 2, 'botswana', 'Lost', 'Website', '', '', 'u5', 'Dates did not work.', '2026-12-11');

    /* ---------- feedback ---------- */
    const F = (guestId, overall, leader, stay, food, again, quote, followUp) => db.feedback.push({ id: id('fb'), tourId: 'winter26', guestId, overall, leader, stay, food, again, quote, followUp: followUp || '', followUpDone: false, at: '2026-11-28' });
    F('g07', 5, 5, 5, 5, 'Yes', 'The kitchen understood Jain food without us explaining it once.');
    F('g08', 5, 5, 4, 5, 'Yes', 'Owen found us the cubs on the last morning. We are already planning the next one.');
    F('g15', 4, 5, 3, 4, 'Maybe', 'Superb guiding. My cottage was noisy at night.', 'Ask Bandhav Meadows to move solo guests away from the kitchen side');
    F('g21', 5, 5, 5, 4, 'Yes', 'Every transfer was exactly on time.');
    F('g23', 5, 4, 5, 5, 'Yes', 'A small group makes all the difference.');
    F('g24', 4, 5, 4, 3, 'Yes', 'Would love lighter lunches between drives.', 'Offer a light lunch option on all India tours');

    db.audit.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).forEach((a, i) => { a.seq = i + 1; a.opId = 'seed_' + (i + 1); });
    db.messages.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    return db;
  };
})();
