/* TravelHere data. Hotels, airports, airlines and flight schedules follow public sources. Seller prices and stock are set in the app. */
(function () {
  var AGENCIES = [
    { id: 'a1', name: 'Skyline Tours & Travels', short: 'Skyline', city: 'Dhaka', status: 'Active', joined: '2026-03-04' },
    { id: 'a2', name: 'Padma Voyages', short: 'Padma Voyages', city: 'Dhaka', status: 'Active', joined: '2026-03-18' },
    { id: 'a3', name: 'Sundarban Escapes', short: 'Sundarban Escapes', city: 'Khulna', status: 'Active', joined: '2026-04-02' },
    { id: 'a4', name: 'Bengal Wings Travel', short: 'Bengal Wings', city: 'Chittagong', status: 'Active', joined: '2026-05-09' },
    { id: 'a5', name: 'Cox Holiday Hub', short: 'Cox Holiday Hub', city: "Cox's Bazar", status: 'Active', joined: '2026-06-21' },
    { id: 'a6', name: 'Surma Journeys', short: 'Surma Journeys', city: 'Sylhet', status: 'Pending', joined: '2026-11-28' },
    { id: 'a7', name: 'Hill Track Adventures', short: 'Hill Track', city: 'Bandarban', status: 'Pending', joined: '2026-11-30' }
  ];

  var POLICY = {
    free: { label: 'Free cancellation', pct: 100 },
    mid: { label: '80% refund if cancelled', pct: 80 },
    none: { label: 'Non-refundable', pct: 0 }
  };

  var DEST = {
    cxb: { name: "Cox's Bazar", tone: 'sea' }, cgp: { name: 'Chittagong', tone: 'port' }, zyl: { name: 'Sylhet', tone: 'tea' },
    sun: { name: 'Sundarbans', tone: 'green' }, ban: { name: 'Bandarban', tone: 'hill' }, stm: { name: "Saint Martin's Island", tone: 'sea' },
    ccu: { name: 'Kolkata', tone: 'city' }, dxb: { name: 'Dubai', tone: 'city' }, dac: { name: 'Dhaka', tone: 'city' },
    rgm: { name: 'Rangamati', tone: 'green' }, kua: { name: 'Kuakata', tone: 'sea' }, saj: { name: 'Sajek Valley', tone: 'hill' },
    ktm: { name: 'Kathmandu', tone: 'city' }, bkk: { name: 'Bangkok', tone: 'city' }, sin: { name: 'Singapore', tone: 'city' }, kul: { name: 'Kuala Lumpur', tone: 'city' },
    del: { name: 'Delhi', tone: 'city' }, cmb: { name: 'Colombo', tone: 'sea' }, mle: { name: 'Maldives', tone: 'sea' }
  };
  var AIRPORT = { dac: 'DAC', cxb: 'CXB', cgp: 'CGP', zyl: 'ZYL', ccu: 'CCU', dxb: 'DXB', ktm: 'KTM', bkk: 'BKK', sin: 'SIN', kul: 'KUL', del: 'DEL', cmb: 'CMB', mle: 'MLE' };
  var AIRLINE = { BG: 'Biman Bangladesh Airlines', BS: 'US-Bangla Airlines', VQ: 'Novoair', FZ: 'flydubai', EK: 'Emirates', TG: 'Thai Airways', SQ: 'Singapore Airlines', MH: 'Malaysia Airlines', AI: 'Air India', UL: 'SriLankan Airlines' };

  var APT = { dac: [23.8433, 90.3978], cxb: [21.4522, 91.9639], cgp: [22.2496, 91.8133], zyl: [24.9632, 91.8668], ccu: [22.6547, 88.4467], dxb: [25.2532, 55.3657], ktm: [27.6966, 85.3591], bkk: [13.69, 100.7501], sin: [1.3644, 103.9915], kul: [2.7456, 101.7099], del: [28.5562, 77.1], cmb: [7.1808, 79.8841], mle: [4.1918, 73.529] };

  function S(a, price, pol, left) { return { a: a, price: price, pol: pol, left: left, on: true }; }

  var HOTELS = [
    { id: 'h1', name: 'Long Beach Hotel', dest: 'cxb', area: 'Kolatoli, Hotel-Motel Zone', addr: '14 Kolatoli Road, Hotel-Motel Zone, Cox\'s Bazar 4700', stars: 4, tone: 'sea', near: [['Laboni Beach','0.4 km'],['Burmese Market','1.0 km'],['Sugandha Beach','1.3 km'],['Cox\'s Bazar Lighthouse','1.3 km'],['Cox\'s Bazar Airport','3.3 km']],
      desc: 'A four-star hotel at 14 Kolatoli Road in the Hotel-Motel Zone. It has an indoor pool, a 24-hour health club and two restaurants, and Laboni Beach is about a kilometre away. The airport shuttle is free.',
      amen: ['Breakfast', 'Pool', 'Gym', 'Wi-Fi', 'Parking', 'Airport pickup'], rooms: [['Premier Room', 0, '1 double bed', 2, 'City view', 1]],
      sellers: [S('a5', 9500, 'free', 6), S('a1', 9900, 'mid', 9), S('a2', 10300, 'none', 12)] },
    { id: 'h2', name: 'Seagull Hotel', dest: 'cxb', area: 'Soghundha Point, Hotel-Motel Zone', addr: 'Plot 6, 7 & 8, Hotel-Motel Zone, Sea Beach, Cox\'s Bazar 4701', stars: 4, tone: 'sea', near: [['Sugandha Beach','0.2 km'],['Laboni Beach','0.2 km'],['Burmese Market','0.5 km'],['Cox\'s Bazar Lighthouse','1.2 km'],['Cox\'s Bazar Airport','3.7 km']],
      desc: 'A beachfront hotel with 181 rooms, an outdoor pool, a sauna and a fitness centre. Sugandha and Laboni beaches are a two-minute walk away, and breakfast is served as a buffet.',
      amen: ['Breakfast', 'Pool', 'Gym', 'Wi-Fi', 'Restaurant', 'Airport pickup'], rooms: [['Standard Double Room', 16, '1 double bed', 2, 'City view', 1], ['Presidential Suite', 82, '2 king beds', 6, 'Bay view', 2.6]],
      sellers: [S('a1', 7500, 'mid', 14), S('a5', 7300, 'free', 8), S('a4', 7800, 'none', 10)] },
    { id: 'h3', name: 'Rose View Hotel', dest: 'zyl', area: 'Shahjalal Uposhohor, Sylhet', addr: 'Plot 2, Block D, Shahjalal Uposhohor, Sylhet 3100', stars: 5, tone: 'tea', near: [['Osmani International Airport','about 11 km']],
      desc: 'A five-star hotel in Shahjalal Uposhohor with 140 rooms, a rooftop pool, a spa and sauna, a fitness centre and three restaurants.',
      amen: ['Breakfast', 'Pool', 'Gym', 'Wi-Fi', 'Restaurant', 'Spa'], rooms: [['Standard Room', 0, '1 double bed', 2, 'City view', 1], ['Deluxe Room', 0, '1 queen bed', 2, 'City view', 1.2], ['Executive Room', 0, '1 king bed', 3, 'City view', 1.5]],
      sellers: [S('a2', 8200, 'free', 8), S('a1', 7900, 'mid', 5), S('a3', 8700, 'free', 10)] },
    { id: 'h4', name: 'Hotel Castle Salam', dest: 'sun', area: 'KDA Avenue, Khulna', addr: 'G-8, Taltola Lane, KDA Avenue, Khulna 9000', stars: 3, tone: 'green', near: [['Centre of Khulna','about 2 km']],
      desc: 'A city hotel on KDA Avenue in Khulna, the usual starting point for Sundarbans trips. It has an outdoor pool, a gym, a restaurant and free parking.',
      amen: ['Pool', 'Gym', 'Restaurant', 'Parking'], rooms: [['Standard Room', 0, '1 double bed', 2, 'City view', 1], ['Superior Room', 0, '1 double bed', 2, 'City view', 1.25]],
      sellers: [S('a3', 6200, 'mid', 7), S('a4', 6500, 'none', 11)] },
    { id: 'h5', name: 'The Westin Dhaka', dest: 'dac', area: 'Gulshan-2, Dhaka', addr: 'Main Gulshan Avenue, Plot 01, Road 45, Gulshan-2, Dhaka 1212', stars: 5, tone: 'city', near: [['US Embassy','10 min walk'],['Gulshan Lake','15 min walk'],['Hazrat Shahjalal Airport','8 to 9 km']],
      desc: 'A five-star hotel on Gulshan Avenue with 235 rooms, five restaurants, an outdoor pool, the Westin Spa and a WestinWORKOUT fitness studio. Check-in is from 2:00 pm and check-out is by 12:00 pm.',
      amen: ['Pool', 'Gym', 'Spa', 'Restaurant', 'Wi-Fi', 'Airport pickup'], rooms: [['King Deluxe Room', 0, '1 king bed', 2, 'City view', 1], ['Junior Suite', 0, '1 king bed', 3, 'City view', 1.6], ['King Executive Suite', 0, '1 king bed', 3, 'City view', 2]],
      sellers: [S('a1', 17800, 'free', 10), S('a2', 17400, 'mid', 14), S('a5', 18500, 'none', 6)] },
    { id: 'h6', name: 'The Peninsula Chittagong', dest: 'cgp', area: 'CDA Avenue, Chittagong', addr: 'Bulbul Center, 486/B O.R. Nizam Road, CDA Avenue, Chittagong 4100', stars: 4, tone: 'port', near: [['Wali Khan Mosque','5 min drive'],['Chatteshwari Temple','5 min drive'],['Mini Bangladesh','4.2 km']],
      desc: 'A four-star hotel on CDA Avenue with 144 rooms over 15 floors, two restaurants, the Tarrarom Spa, an outdoor pool and a rooftop terrace. Parking and Wi-Fi are free.',
      amen: ['Pool', 'Gym', 'Spa', 'Restaurant', 'Wi-Fi', 'Parking'], rooms: [['Superior Double Room', 0, '1 double bed', 2, 'City view', 1], ['Suite', 0, '1 king bed', 3, 'City view', 1.8]],
      sellers: [S('a4', 11500, 'free', 13), S('a1', 11900, 'mid', 8)] },
    { id: 'h7', name: 'Nilambori Resort', dest: 'ban', area: 'Nilachal Road, Bandarban', addr: 'Nilachal Road, Bandarban 4600', stars: 3, tone: 'hill', near: [['Centre of Bandarban','3.2 km']],
      desc: 'A small resort of six rooms on Nilachal Road, about three kilometres from the centre of Bandarban. A full breakfast is served from 8:00 to 10:00 am, and Wi-Fi and parking are free.',
      amen: ['Breakfast', 'Wi-Fi', 'Parking', 'Restaurant', 'Garden'], rooms: [['Standard Double Room, Hill View', 18, '1 double bed', 3, 'Hill view', 1]],
      sellers: [S('a4', 8800, 'mid', 6), S('a1', 9200, 'mid', 9)] }
  ];

  var FLIGHTS = [];
  /* Outbound flight numbers and times follow public timetables. RET holds the real return flight where known: [number, departs, arrives, duration]. */
  var RET = {
    f1: ['BS 142', '09:05', '10:10'], f2: ['BG 436', '11:55', '13:00'], f3: ['BS 150', '15:25', '16:30'], f4: ['VQ 936', '20:05', '21:10'],
    f5: ['BS 102', '08:25', '09:20'], f6: ['BG 122', '15:20', '16:15'], f8: ['BS 532', '08:45', '09:30', '45m'], f9: ['BG 248', '08:20', '09:10', '50m'],
    f11: ['BS 202', '11:30', '13:00', '1h 00m'], f12: ['BG 396', '18:30', '19:55', '55m'], f16: ['BG 374', '12:20', '13:55', '1h 25m'], f17: ['TG 321', '20:05', '22:40', '2h 35m'], f18: ['SQ 446', '20:40', '22:40', '4h 00m'], f21: ['UL 189', '21:30', '23:50', '3h 15m'], f22: ['BS 338', '13:25', '18:30', '4h 05m'], f13: ['BS 342', '02:25', '09:40', '5h 15m'], f15: ['EK 582', '02:05', '08:40', '4h 35m']
  };
  function F(id, no, from, to, dep, arr, dur, stops, aircraft, sellers, via, plus) { FLIGHTS.push({ id: id, no: no, code: no.slice(0, 2), from: from, to: to, dep: dep, arr: arr, dur: dur, stops: stops, via: via || '', plus: plus || 0, aircraft: aircraft, bags: ['dxb', 'ccu', 'ktm', 'bkk', 'sin', 'kul', 'del', 'cmb', 'mle'].indexOf(to) >= 0 ? '30 kg' : '20 kg', sellers: sellers }); }
  F('f1', 'BS 141', 'dac', 'cxb', '07:30', '08:35', '1h 05m', 0, 'ATR 72', [S('a1', 5400, 'free', 18), S('a5', 5650, 'free', 7), S('a2', 5750, 'mid', 12)]);
  F('f2', 'BG 435', 'dac', 'cxb', '10:15', '11:20', '1h 05m', 0, 'Dash 8', [S('a2', 5900, 'mid', 9), S('a1', 6050, 'mid', 14), S('a4', 6200, 'none', 22)]);
  F('f3', 'BS 151', 'dac', 'cxb', '14:10', '15:15', '1h 05m', 0, 'ATR 72', [S('a1', 5500, 'mid', 10), S('a5', 5650, 'free', 4)]);
  F('f4', 'VQ 935', 'dac', 'cxb', '18:30', '19:35', '1h 05m', 0, 'ATR 72', [S('a2', 5300, 'free', 6), S('a4', 5450, 'none', 22)]);
  F('f5', 'BS 105', 'dac', 'cgp', '07:00', '07:55', '55m', 0, 'ATR 72', [S('a1', 4600, 'mid', 14), S('a2', 4950, 'free', 7)]);
  F('f6', 'BG 127', 'dac', 'cgp', '18:55', '19:50', '55m', 0, 'Boeing 737-800', [S('a4', 4400, 'none', 20), S('a1', 4650, 'mid', 9)]);
  F('f7', 'VQ 909', 'dac', 'cgp', '12:30', '13:25', '55m', 0, 'ATR 72', [S('a2', 4800, 'free', 8), S('a4', 4550, 'none', 16)]);
  F('f8', 'BS 531', 'dac', 'zyl', '07:00', '07:50', '50m', 0, 'ATR 72', [S('a2', 5100, 'free', 11), S('a1', 5300, 'mid', 16)]);
  F('f9', 'BG 201', 'dac', 'zyl', '08:50', '09:45', '55m', 0, 'Boeing 787-8', [S('a1', 5300, 'mid', 16), S('a3', 5600, 'free', 6)]);
  F('f10', 'BG 605', 'dac', 'zyl', '19:00', '19:55', '55m', 0, 'Boeing 737-800', [S('a3', 5700, 'none', 6), S('a2', 5450, 'mid', 9)]);
  F('f11', 'BS 201', 'dac', 'ccu', '10:00', '10:30', '1h 00m', 0, 'Boeing 737-800', [S('a1', 9800, 'mid', 12), S('a2', 10100, 'free', 8)]);
  F('f12', 'BG 395', 'dac', 'ccu', '17:15', '17:45', '1h 00m', 0, 'Boeing 737-800', [S('a2', 8900, 'free', 10), S('a4', 9200, 'none', 19)]);
  F('f13', 'BS 341', 'dac', 'dxb', '16:55', '20:45', '5h 50m', 0, 'Boeing 737-800', [S('a2', 34900, 'mid', 8), S('a4', 33900, 'none', 15), S('a1', 36200, 'free', 6)]);
  F('f14', 'FZ 502', 'dac', 'dxb', '08:10', '11:15', '5h 05m', 0, 'Boeing 737-800', [S('a1', 42900, 'free', 5), S('a2', 43800, 'mid', 9)]);
  F('f15', 'EK 585', 'dac', 'dxb', '01:40', '04:30', '4h 50m', 0, 'Boeing 777', [S('a4', 46500, 'none', 11), S('a2', 47900, 'mid', 4)]);

  /* Asia routes. Numbers and times follow published timetables; local times at each airport. */
  F('f16', 'BG 373', 'dac', 'ktm', '10:05', '11:35', '1h 45m', 0, 'Boeing 737-800', [S('a1', 18900, 'mid', 9), S('a2', 19800, 'free', 6)]);
  F('f17', 'TG 322', 'dac', 'bkk', '13:35', '17:00', '2h 25m', 0, 'Airbus A330-300', [S('a2', 25400, 'free', 8), S('a4', 24300, 'none', 14)]);
  F('f18', 'SQ 447', 'dac', 'sin', '23:55', '06:00', '4h 05m', 0, 'Boeing 787-10', [S('a1', 39800, 'free', 7), S('a2', 38200, 'mid', 10)]);
  F('f19', 'MH 197', 'dac', 'kul', '00:50', '06:50', '4h 00m', 0, 'Boeing 737 MAX 8', [S('a2', 30900, 'mid', 11), S('a1', 32400, 'free', 5)]);
  F('f20', 'AI 228', 'dac', 'del', '15:00', '17:25', '2h 55m', 0, 'Airbus A320', [S('a1', 15800, 'mid', 12), S('a4', 14900, 'none', 18)]);
  F('f21', 'UL 190', 'dac', 'cmb', '12:55', '15:40', '3h 15m', 0, 'Airbus A320', [S('a2', 28500, 'free', 9), S('a1', 29200, 'mid', 6)]);
  F('f22', 'BS 337', 'dac', 'mle', '09:40', '12:50', '4h 10m', 0, 'Boeing 737-800', [S('a1', 41500, 'mid', 8), S('a2', 43900, 'free', 5)]);

  var PACKAGES = [
    { id: 'p1', name: "Cox's Bazar beach break", dest: 'cxb', days: 3, tone: 'sea', hl: 'Two nights by the beach, airport transfer and an Inani day trip',
      stay: 'h1', inc: ['2 nights at Long Beach Hotel (twin share)', 'Daily breakfast', 'Airport transfers', 'Inani beach day trip'], exc: ['Flights', 'Lunch and dinner', 'Personal expenses'],
      it: [['Day 1', 'Arrive and check in', 'Airport pickup, hotel check-in, free evening on the beach.'], ['Day 2', 'Inani and Himchari', 'Drive along the marine drive to Inani, stop at Himchari waterfall, back by sunset.'], ['Day 3', 'Check-out', 'Breakfast, late check-out until noon, transfer to the airport.']],
      sellers: [S('a5', 13900, 'free', 6), S('a1', 14800, 'mid', 14), S('a2', 15600, 'free', 20)] },
    { id: 'p2', name: 'Sundarbans three-day cruise', dest: 'sun', days: 3, tone: 'green', hl: 'Cabin on a river boat, all meals, forest permit and guide',
      inc: ['2 nights on board', 'All meals', 'Forest permit and entry fees', 'Licensed guide'], exc: ['Transport to Khulna', 'Drinks', 'Camera fees'],
      it: [['Day 1', 'Khulna to Mongla', 'Board in Khulna, cruise to the forest edge, evening on deck.'], ['Day 2', 'Karamjal and Harbaria', 'Walks with the guide, crocodile breeding centre, creek cruise at dusk.'], ['Day 3', 'Return', 'Early creek cruise, breakfast, back in Khulna by afternoon.']],
      sellers: [S('a3', 16500, 'mid', 12), S('a1', 17200, 'none', 18)] },
    { id: 'p3', name: 'Sylhet tea gardens and Ratargul', dest: 'zyl', days: 3, tone: 'tea', hl: 'Tea estate stay, swamp forest by boat, car with driver',
      stay: 'h3', inc: ['2 nights at Rose View Hotel', 'Daily breakfast', 'Ratargul boat ride', 'Car with driver'], exc: ['Flights', 'Lunch and dinner'],
      it: [['Day 1', 'Srimangal tea estate', 'Pickup, drive to the estate, guided walk and tea tasting.'], ['Day 2', 'Ratargul and Jaflong', 'Morning boat ride through the swamp forest, afternoon at Jaflong.'], ['Day 3', 'Check-out', 'Breakfast and transfer to the airport.']],
      sellers: [S('a1', 12200, 'mid', 4), S('a2', 12800, 'free', 10), S('a3', 13400, 'free', 16)] },
    { id: 'p4', name: 'Bandarban hills and Nilgiri', dest: 'ban', days: 3, tone: 'hill', hl: 'Resort stay, Chander Gari jeep ride and a local guide',
      stay: 'h7', inc: ['2 nights at Nilambori Resort', 'Meals', 'Jeep (Chander Gari)', 'Local guide'], exc: ['Transport to Bandarban', 'Permit fees at checkpoints'],
      it: [['Day 1', 'Arrive in Bandarban', 'Check in, evening at the view deck.'], ['Day 2', 'Nilgiri and Nilachal', 'Early start for the sunrise at Nilgiri, jeep ride back through the hills.'], ['Day 3', 'Depart', 'Breakfast and return drive.']],
      sellers: [S('a4', 11800, 'mid', 9), S('a1', 12400, 'mid', 13)] },
    { id: 'p6', name: 'Rangamati lake and hill stay', dest: 'rgm', days: 3, tone: 'green', hl: 'Lake boat rides, a hill-view stay and a local guide',
      inc: ['2 nights hotel (twin share)', 'Daily breakfast', 'Kaptai Lake boat ride', 'Local guide'], exc: ['Transport to Rangamati', 'Lunch and dinner', 'Entry fees'],
      it: [['Day 1', 'Arrive in Rangamati', 'Check in, evening walk along the lakeside.'], ['Day 2', 'Lake and waterfalls', 'Boat ride on Kaptai Lake, Shuvolong waterfall and the Hanging Bridge.'], ['Day 3', 'Check-out', 'Breakfast and the drive back.']],
      sellers: [S('a4', 10800, 'mid', 10), S('a1', 11400, 'free', 7)] },
    { id: 'p7', name: 'Kuakata sunrise and sunset', dest: 'kua', days: 3, tone: 'sea', hl: 'Beachfront stay with sunrise and sunset viewing and a local tour',
      inc: ['2 nights hotel (twin share)', 'Daily breakfast', 'Beach and Gangamati forest tour'], exc: ['Transport to Kuakata', 'Lunch and dinner'],
      it: [['Day 1', 'Arrive in Kuakata', 'Check in and watch the sunset from the beach.'], ['Day 2', 'Sunrise and sightseeing', 'Sunrise on the sea, Gangamati forest and the local temples.'], ['Day 3', 'Check-out', 'Breakfast and the journey back.']],
      sellers: [S('a2', 9400, 'free', 12), S('a1', 9900, 'none', 16)] },
    { id: 'p8', name: 'Sajek Valley weekend', dest: 'saj', days: 2, tone: 'hill', hl: 'Hill cottage, sunrise above the clouds and a local guide',
      inc: ['1 night cottage', 'Breakfast and dinner', 'Local guide', 'Jeep from Khagrachhari'], exc: ['Transport to Khagrachhari', 'Permit fees'],
      it: [['Day 1', 'Drive up to Sajek', 'Jeep ride up, check in at the cottage, sunset from the view deck.'], ['Day 2', 'Sunrise and return', 'Early start for the clouds at sunrise, breakfast and the jeep back down.']],
      sellers: [S('a4', 8600, 'mid', 8), S('a1', 9100, 'mid', 13)] },
    { id: 'p5', name: "Saint Martin's Island weekend", dest: 'stm', days: 2, tone: 'sea', hl: 'Ship ticket, cottage stay, meals and snorkelling',
      inc: ['Ship ticket both ways', '1 night cottage', 'All meals', 'Snorkelling'], exc: ['Transport to Teknaf', 'Island tax'],
      it: [['Day 1', 'Teknaf to the island', 'Board the morning ship, cottage check-in, evening walk to the south point.'], ['Day 2', 'Snorkelling and return', 'Snorkelling at the coral beach, afternoon ship back.']],
      sellers: [S('a5', 9700, 'none', 24), S('a2', 10100, 'free', 11), S('a1', 10500, 'mid', 15)] }
  ];

  var SEED = [
    ['TH-48213', 'flight', 'f13', 'a2', 'u1', 'Rafiq Ahmed', '01711 000 111', 2, '2026-12-26', 'Confirmed', 'bKash', '2026-11-24', 'BK7H2L9QX1', null, { seats: ['3A', '3B'] }],
    ['TH-48377', 'flight', 'f1', 'a1', 'u1', 'Rafiq Ahmed', '01711 000 111', 1, '2026-12-18', 'Pending payment', '', '2026-12-01', '', null, { seats: ['4B'] }],
    ['TH-47990', 'package', 'p1', 'a5', 'u1', 'Rafiq Ahmed', '01711 000 111', 2, '2026-11-30', 'Cancelled', 'Card', '2026-11-12', 'CD55A0021', 1, {}],
    ['TH-48402', 'flight', 'f3', 'a5', 'u2', 'Nusrat Jahan', '01822 345 678', 3, '2026-12-20', 'Confirmed', 'Nagad', '2026-12-01', 'NG3341K0P', null, { seats: ['5A', '5B', '5C'] }],
    ['TH-48411', 'flight', 'f2', 'a2', 'u3', 'Tanvir Hossain', '01933 222 909', 1, '2026-12-22', 'Confirmed', 'bKash', '2026-12-02', 'BK1X0Q55AA', null, { seats: ['2E'] }],
    ['TH-48420', 'flight', 'f1', 'a1', 'u4', 'Sabina Akter', '01644 556 770', 2, '2026-12-19', 'Confirmed', 'Card', '2026-12-02', 'CD90E8812', null, { seats: ['6A', '6B'] }],
    ['TH-48425', 'package', 'p1', 'a1', 'u5', 'Imran Khan', '01555 100 200', 4, '2026-12-27', 'Pending payment', '', '2026-12-02', '', null, {}],
    ['TH-48431', 'hotel', 'h5', 'a1', 'u6', 'Mitu Rahman', '01788 912 334', 2, '2026-12-24', 'Confirmed', 'bKash', '2026-12-02', 'BK88AB20ZZ', null, { room: 0, plan: 'bf', rooms: 1, nights: 2 }],
    ['TH-48120', 'package', 'p3', 'a1', 'u7', 'Hasan Mahmud', '01877 600 410', 1, '2026-12-05', 'Cancelled', 'Nagad', '2026-11-18', 'NG0012A9C', 3, {}]
  ];

  var TICKETS = [
    { id: 'T-1021', user: 'u1', name: 'Rafiq Ahmed', subject: 'Refund status for booking TH-47990', message: "I cancelled the Cox's Bazar package on 28 November 2026. Kindly advise when the refund will be credited to my card.", priority: 'High', status: 'Open', created: '2026-11-29', reply: '' },
    { id: 'T-1018', user: 'u3', name: 'Tanvir Hossain', subject: 'Request to change flight date', message: 'I would like to move booking TH-48411 to the following day. Please advise whether this is possible and whether any fare difference applies.', priority: 'Medium', status: 'Open', created: '2026-12-02', reply: '' },
    { id: 'T-1009', user: 'u2', name: 'Nusrat Jahan', subject: 'Payment receipt not received by email', message: 'My payment through Nagad was completed successfully. However, I received an SMS confirmation only and no receipt by email.', priority: 'Low', status: 'Resolved', created: '2026-11-30', reply: 'The receipt has been resent to your registered email address. Please check your spam folder if it does not appear in your inbox.' }
  ];
  var PLANS = { 'TH-48213': [{ day: 1, time: '10:00', title: 'Hotel check-in', place: 'Deira' }, { day: 1, time: '19:30', title: 'Dinner at the creek', place: 'Dubai Creek' }, { day: 2, time: '09:00', title: 'Old Dubai walk', place: 'Al Fahidi' }] };
  var WEEKS = [{ l: '19 Oct', v: 14, r: 310 }, { l: '26 Oct', v: 19, r: 402 }, { l: '2 Nov', v: 17, r: 366 }, { l: '9 Nov', v: 24, r: 520 }, { l: '16 Nov', v: 27, r: 585 }, { l: '23 Nov', v: 31, r: 668 }];

  var I18N = {
    en: {}, bn: {
      hotels: 'হোটেল', flights: 'ফ্লাইট', holidays: 'হলিডে প্যাকেজ', offers: 'অফার', manage: 'বুকিং দেখুন', login: 'লগ ইন', join: 'নিবন্ধন', logout: 'লগ আউট',
      help: 'সহায়তা', search: 'খুঁজুন', modify: 'পরিবর্তন', select: 'বেছে নিন', from: 'কোথা থেকে', to: 'কোথায়', depart: 'যাত্রার তারিখ', checkin: 'চেক-ইন', checkout: 'চেক-আউট',
      guests: 'অতিথি', rooms: 'রুম', travellers: 'যাত্রী', destination: 'গন্তব্য', hero: 'আপনার পরের ট্রিপ খুঁজুন', hero_sub: 'ফ্লাইট, হোটেল ও হলিডে প্যাকেজ এক জায়গায় খুঁজুন।',
      popular: 'জনপ্রিয় গন্তব্য', why: 'কেন TravelHere', per_night: 'প্রতি রাত', per_person: 'প্রতি জন', from_price: 'শুরু', agencies_n: 'এজেন্সি', sort: 'সাজান', filters: 'ফিল্টার',
      price: 'দাম', stars: 'স্টার', agency: 'এজেন্সি', amenities: 'সুবিধা', cheapest: 'সবচেয়ে সস্তা', fastest: 'সবচেয়ে দ্রুত', earliest: 'সবচেয়ে আগে', nonstop: 'নন-স্টপ', stops: 'স্টপ',
      view_rooms: 'রুম ও দাম দেখুন', view_prices: 'এজেন্সির দাম দেখুন', your_stay: 'আপনার থাকা', your_trip: 'আপনার ট্রিপ', total: 'মোট', taxes: 'কর ও ফি', continue: 'চালিয়ে যান',
      step1: 'নির্বাচন', step2: 'তথ্য', step3: 'পেমেন্ট', step4: 'নিশ্চিতকরণ', details: 'যাত্রীর তথ্য', pay: 'পেমেন্ট', pay_now: 'এখনই পরিশোধ করুন', confirmed: 'বুকিং নিশ্চিত হয়েছে',
      my_trips: 'আমার ভ্রমণ', cancel: 'বাতিল', refund: 'রিফান্ড', support: 'সহায়তা', planner: 'ভ্রমণ পরিকল্পনা', dashboard: 'ড্যাশবোর্ড', bookings: 'বুকিং', listings: 'লিস্টিং', billing: 'প্ল্যান ও বিল',
      overview: 'সারসংক্ষেপ', agencies: 'এজেন্সি', payments: 'পেমেন্ট', role: 'দেখুন হিসেবে', language: 'ভাষা', fail_next: 'পরের পেমেন্ট ব্যর্থ হবে', reset: 'ডেমো রিসেট', guest: 'অতিথি',
      traveller: 'ভ্রমণকারী', agency_role: 'এজেন্সি', admin: 'অ্যাডমিন', free_cancel: 'বিনা খরচে বাতিল', non_refund: 'রিফান্ড নেই', left: 'টি বাকি', sold_out: 'শেষ', full_name: 'পূর্ণ নাম',
      phone: 'মোবাইল', email: 'ইমেইল', status: 'অবস্থা', amount: 'পরিমাণ', action: 'কাজ', approve: 'অনুমোদন', suspend: 'স্থগিত', save: 'সংরক্ষণ', close: 'বন্ধ করুন'
    }
  };


  var GALLERY = {
    p1: [['p1', 'A quiet stretch of beach under a blue sky'], ['cxb-him', 'Himchari waterfall'], ['bf-1', 'Breakfast buffet and restaurant'], ['rm-6', 'Room with a balcony facing the sea']],
    p2: [['p2', 'The river winding through the mangroves'], ['sun-1', 'A river bend through the mangroves'], ['cr-1', 'Dining room on board with city views'], ['rm-10', 'Cabin with bunk beds on the boat']],
    p3: [['p3', 'Rolling tea hills'], ['pl-tea2', 'Tea garden under tall shade trees'], ['rm-9', 'Twin room with a sitting area'], ['lb-2', 'Reception desk in the lobby']],
    p4: [['p4', 'A hill road with distant ridges'], ['pl-ban2', 'Benches at a hilltop view point above the clouds'], ['rm-7', 'Twin room with a balcony and a view'], ['rm-3', 'Soft bed linen and striped pillows']],
    p5: [['p5', 'Rocks and sun on the shore'], ['stm-3', 'Coconut palms along the shore'], ['rm-5', 'Room opening onto a deck over the water'], ['po-2', 'Sun loungers on the deck by the sea']],
    p6: [['p6', 'A boat on the green lake'], ['rgm-1', 'The hanging bridge over the lake'], ['rm-8', 'Sitting area by a large window with a sea view'], ['rm-7', 'Twin room with a balcony and a view']],
    p7: [['p7', 'A silhouette on the shore at sunset'], ['kua-3', 'Coconut palms on the beach'], ['rm-6', 'Room with a balcony facing the sea'], ['po-1', 'Terrace restaurant facing the sea']],
    p8: [['p8', 'Mist below the hills at sunrise'], ['pl-saj1', 'Red-roofed houses above a misty valley'], ['rm-3', 'Soft bed linen and striped pillows'], ['rm-7', 'Twin room with a balcony and a view']]
  };
  var HGALLERY = {
    h1: [['h1', 'A beach with palms and white sand'], ['cxb-inani', 'Coral stones on Inani beach'], ['rm-1', 'Double room with a dark wood headboard'], ['po-5', 'Indoor swimming pool']],
    h2: [['h2', 'Umbrellas along a busy stretch of beach'], ['pl-cxb2', 'Pine-lined beach with the tide coming in'], ['po-3', 'The outdoor pool'], ['rm-4', 'Bed with a reading lamp and bedside controls']],
    h3: [['h3', 'Tea garden in the green hills'], ['pl-tea1', 'Rows of tea bushes on the hillside'], ['rm-9', 'Twin room with a sitting area'], ['lb-2', 'Reception desk in the lobby']],
    h4: [['h4', 'The river and forest from above'], ['kh-1', 'A long rail bridge over the river and fish ponds'], ['rm-2', 'Double room with a window and fresh towels'], ['po-4', 'Pool surrounded by palms']],
    h5: [['h5', 'A room at The Westin Dhaka'], ['dhaka-1', 'Hatirjheel lake and its arched bridge'], ['dhaka-2', 'Dhaka skyline on a clear day'], ['lb-3', 'The main lobby']],
    h6: [['h6', 'Fishing boats at sunset'], ['ctg-1', 'Sunset over the bay with ships at anchor'], ['rm-8', 'Sitting area by a large window with a sea view'], ['lb-1', 'Hotel lobby bar']],
    h7: [['h7', 'The lake beside Nilambori Resort'], ['pl-ban1', 'A house among the green hills'], ['rm-7', 'Twin room with a balcony and a view'], ['rm-3', 'Soft bed linen and striped pillows']]
  };
  var IMAGES = ['h1','h2','h3','h4','h5','h6','h7','h1-2','h1-3','h2-2','h2-3','h3-2','h3-3','h4-2','h5-2','h5-3','h6-2','h7-2','p1','p2','p3','p4','p5','p6','p7','p8','p2-2','p3-2','p4-2','pl-ban1','pl-ban2','pl-tea1','pl-tea2','pl-saj1','pl-saj2','pl-cxb1','pl-cxb2','rm-1','rm-2','rm-3','rm-4','rm-5','rm-6','rm-7','rm-8','lb-4','po-1','po-2','po-3','po-4','cr-1','cr-2','kua-1','cxb-3','kua-2','stm-1','stm-2','bt-1','sun-1','riv-1','nt-1','dhaka-1','dhaka-2','ctg-1','ctg-2','kh-1','stm-3','rgm-1','rgm-2','kua-3','rm-9','rm-10','bf-1','po-5','cxb-inani','cxb-him','stm-4'];
  window.TE_DATA = { GALLERY: GALLERY, HGALLERY: HGALLERY, APT: APT, IMAGES: IMAGES, AGENCIES: AGENCIES, POLICY: POLICY, DEST: DEST, AIRPORT: AIRPORT, AIRLINE: AIRLINE, HOTELS: HOTELS, FLIGHTS: FLIGHTS, RET: RET, PACKAGES: PACKAGES, SEED: SEED, TICKETS: TICKETS, PLANS: PLANS, WEEKS: WEEKS, I18N: I18N };
})();
