/* TravelHere core: state, helpers, pricing, page shell, router, events. */
(function () {
  var D = window.TE_DATA;
  var TE = window.TE = { D: D, V: {}, A: {}, guards: {}, S: null };
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* ---------- state ---------- */
  TE.payDefaults = function () { return { m: 'bkash', num: '01711000111', otp: '123456', card: '4242 4242 4242 4242', holder: 'Rafiq Ahmed', exp: '08/28', cvv: '123', ref: 'BANK-48201', terms: true, open: false }; };
  function fresh() {
    var s = {
      role: 'guest', lang: 'en', failNext: false, failures: 1, counter: 0, demoOpen: false,
      q: { tab: 'hotels', to: 'cxb', from: 'dac', checkin: '2026-12-20', checkout: '2026-12-22', date: '2026-12-20', ret: '2026-12-27', trip: 'rt', legs: [{ from: 'dac', to: 'cxb', date: '2026-12-20' }, { from: 'cxb', to: 'dac', date: '2026-12-23' }], guests: 2, rooms: 1, pax: 1 },
      f: { h: { max: 30000, stars: {}, amen: {}, ag: {}, sort: 'price' }, f: { sort: 'rec', stops: {}, air: {}, time: {}, free: false, offer: false, ag: {} }, p: { sort: 'price', ag: {} } },
      view: { hotel: 'h1', pack: 'p1' }, open: {}, more: {}, rtype: 'room',
      sel: null, pick: null, hold: null, form: null, pay: TE.payDefaults(),
      err: '', processing: false, paying: null, fareSel: 'saver', afterLogin: null, lastRef: null, modal: null, drawer: null, toast: '', tripTab: 'upcoming', plannerRef: null, chat: [], statusFilter: 'all', qtext: '',
      hotels: clone(D.HOTELS), flights: clone(D.FLIGHTS), packs: clone(D.PACKAGES), agencies: clone(D.AGENCIES), tickets: clone(D.TICKETS), plans: {}, bookings: [], fl: { i: 0, picks: [] }
    };
    mirrorFlights(s); applyOffers(s);
    return s;
  }

  /* return-direction flights share the seller list with their outbound twin, so a price edit applies to both */
  function mins(d) { var h = /(\d+)h/.exec(d), m = /(\d+)m/.exec(d); return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0); }
  function hm(t) { var a = t.split(':'); return parseInt(a[0], 10) * 60 + parseInt(a[1], 10); }
  function fm(m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function mirrorFlights(s) {
    var out = [];
    s.flights.forEach(function (f) {
      var r = D.RET[f.id], dur = mins(f.dur), dep = hm(f.dep) + 600, no = f.no.split(' ');
      if (r) { out.push({ id: f.id + 'r', rev: true, no: r[0], code: r[0].slice(0, 2), from: f.to, to: f.from, dep: r[1], arr: r[2], dur: r[3] || f.dur, stops: f.stops, via: f.via, plus: r[2] < r[1] ? 1 : 0, aircraft: f.aircraft, bags: f.bags, sellers: f.sellers }); }
      else { out.push({ id: f.id + 'r', rev: true, no: no[0] + ' ' + (parseInt(no[1], 10) + 1), code: f.code, from: f.to, to: f.from, dep: fm(dep), arr: fm(dep + dur), dur: f.dur, stops: f.stops, via: f.via, plus: Math.floor((dep % 1440 + dur) / 1440), aircraft: f.aircraft, bags: f.bags, sellers: f.sellers }); }
    });
    s.flights = s.flights.concat(out);
  }
  var OFFERS = [['h1', 0, 15], ['h3', 0, 12], ['h6', 0, 10], ['h7', 1, 8], ['f1', 1, 8], ['f5', 0, 7], ['f12', 0, 6], ['f13', 0, 9], ['p1', 0, 10], ['p3', 0, 12], ['p5', 0, 8]];
  function applyOffers(s) {
    OFFERS.forEach(function (o) {
      var e = s.hotels.concat(s.flights, s.packs).filter(function (x) { return x.id === o[0]; })[0];
      if (e && e.sellers[o[1]]) { e.sellers[o[1]].off = o[2]; }
    });
  }
  TE.px = function (s) { return s.off ? Math.round(s.price * (100 - s.off) / 100) : s.price; };
  var S = TE.S = fresh();
  TE.fresh = fresh;
  try { var lg = localStorage.getItem('te-lang'); if (lg === 'bn') { S.lang = 'bn'; } } catch (e) { /* storage may be blocked */ }

  /* ---------- helpers ---------- */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  TE.t = function (k, en) { var L = D.I18N.bn; return (S.lang === 'bn' && L[k]) ? L[k] : (en !== undefined ? en : k); };
  TE.esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  TE.tk = function (n) { return '৳' + Math.round(n).toLocaleString('en-US'); };
  TE.dt = function (d) { if (!d) { return ''; } var p = d.split('-'); return parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0]; };
  TE.dshort = function (d) { var x = new Date(d + 'T00:00:00'); return DOW[x.getDay()] + ', ' + x.getDate() + ' ' + MON[x.getMonth()]; };
  TE.nights = function (a, b) { return Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5)); };
  TE.agency = function (id) { return S.agencies.filter(function (a) { return a.id === id; })[0]; };
  TE.hotel = function (id) { return S.hotels.filter(function (h) { return h.id === id; })[0]; };
  TE.flight = function (id) { return S.flights.filter(function (f) { return f.id === id; })[0]; };
  TE.pack = function (id) { return S.packs.filter(function (p) { return p.id === id; })[0]; };
  TE.ent = function (kind, id) { return kind === 'hotel' ? TE.hotel(id) : kind === 'flight' ? TE.flight(id) : TE.pack(id); };
  TE.sellerOf = function (e, a) { return e.sellers.filter(function (s) { return s.a === a; })[0]; };
  TE.booking = function (ref) { return S.bookings.filter(function (b) { return b.ref === ref; })[0]; };
  TE.liveSellers = function (e) { return e.sellers.filter(function (s) { return s.on && TE.agency(s.a).status === 'Active'; }); };
  TE.minPrice = function (e) { var l = TE.liveSellers(e); return l.length ? Math.min.apply(null, l.map(function (s) { return TE.px(s); })) : 0; };
  TE.stars = function (n) { return '<span class="stars" aria-label="' + n + ' stars">' + '★'.repeat(n) + '</span>'; };
  TE.rate = function (r) { return r ? '<span class="stars">★</span> <b>' + r.toFixed(1) + '</b>' : '<span class="muted small">New</span>'; };

  var IC = {
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>', user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6"/>',
    size: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9h5M9 4v5"/>', pin: '<path d="M12 21s7-6 7-11.5A7 7 0 0 0 5 9.5C5 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    plane: '<path d="M21 15.5 13.5 12V6a1.5 1.5 0 0 0-3 0v6L3 15.5V17l7.5-2v3.5L9 20v1.5l3-.8 3 .8V20l-1.5-1.5V15L21 17z"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    check: '<path d="M5 12.5 10 17.5 19 7.5"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9.5 16.5a3.5 3.5 0 0 1 5 0"/><circle cx="12" cy="19.5" r=".6"/>', food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2.5 6 0 8v10"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2.2 2.2L15 10"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>', refresh: '<path d="M20 11A8 8 0 0 0 5.5 7M4 13a8 8 0 0 0 14.5 4M5 3v4.5h4.5M19 21v-4.5h-4.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
    disc: '<path d="M3 4h8.5l9 9a2 2 0 0 1 0 2.8l-5.7 5.7a2 2 0 0 1-2.8 0L3 12.5z"/><path d="m10.5 15.5 4-4"/><circle cx="10.6" cy="11.8" r=".9"/><circle cx="14.4" cy="15.2" r=".9"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.5-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5M17.5 14.5c2 .6 3.5 2.2 3.5 4.5"/>', box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>', car: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3"/>',
    pool: '<path d="M3 17c2 0 2 1.5 4.5 1.5S10 17 12 17s2.5 1.5 4.5 1.5S19 17 21 17M7 14V6a2 2 0 0 1 4 0M13 14V6a2 2 0 0 1 4 0M7 9h6"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>'
  };
  TE._dc = 0;
  TE.disc = function (n) {
    var v = TE._dc % 5, pts = [], i, r, a, shape;
    TE._dc += 1;
    for (i = 0; i < 24; i += 1) { r = i % 2 ? 19.5 : 23.5; a = Math.PI * 2 * i / 24; pts.push((24 + r * Math.sin(a)).toFixed(1) + ',' + (24 - r * Math.cos(a)).toFixed(1)); }
    shape = '<polygon points="' + pts.join(' ') + '"/>';
    return '<span class="badge disc v' + v + '" role="img" aria-label="Save ' + n + ' percent"><svg viewBox="0 0 48 48" aria-hidden="true">' + shape + '</svg><b>' + n + '%<small>OFF</small></b></span>';
  };
  TE.ic = function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };
  var AMEN_IC = { 'Breakfast': 'food', 'All meals': 'food', 'Wi-Fi': 'wifi', 'Pool': 'pool', 'Airport pickup': 'car', 'Pickup': 'car', 'Parking': 'car', 'Sea view': 'pin', 'Garden': 'pin', 'View deck': 'pin', 'Guide': 'user' };
  TE.AMEN_IC = AMEN_IC;
  TE.amen = function (list, n) { return '<div class="chips">' + list.slice(0, n || 99).map(function (a) { return '<span>' + TE.ic(AMEN_IC[a] || 'check') + TE.esc(a) + '</span>'; }).join('') + '</div>'; };

  /* ---------- photos: a real file from /images when present, otherwise a quiet illustration ---------- */
  var MOTIF = {
    sea: '<circle cx="150" cy="30" r="6" fill="#fff6d8" opacity=".9"/><path d="M0 62 Q25 55 50 62 T100 62 T150 62 T200 62 V100H0Z" fill="#fff" opacity=".28"/><path d="M0 76 Q25 69 50 76 T100 76 T150 76 T200 76 V100H0Z" fill="#fff" opacity=".4"/>',
    hill: '<path d="M0 100V58Q40 28 80 58T160 48T200 62V100Z" fill="#244f3d" opacity=".55"/><path d="M0 100V76Q50 52 100 76T200 72V100Z" fill="#163528" opacity=".6"/>',
    tea: '<path d="M0 58Q50 44 100 58T200 54V100H0Z" fill="#2b5a24" opacity=".45"/><path d="M0 72Q50 58 100 72T200 68" stroke="#fff" stroke-opacity=".3" fill="none" stroke-width="2"/><path d="M0 86Q50 72 100 86T200 82" stroke="#fff" stroke-opacity=".25" fill="none" stroke-width="2"/>',
    green: '<path d="M0 76H200V100H0Z" fill="#0e3626" opacity=".5"/><g stroke="#0e3626" stroke-width="3" opacity=".6"><path d="M22 76V56M22 64l-7-7M22 64l7-7"/><path d="M72 76V48M72 60l-9-9M72 60l9-9"/><path d="M132 76V54M132 64l-7-7M132 64l7-7"/><path d="M176 76V58M176 66l-6-6M176 66l6-6"/></g>',
    city: '<g fill="#4a2c1d" opacity=".5"><rect x="12" y="52" width="22" height="48"/><rect x="40" y="38" width="20" height="62"/><rect x="66" y="58" width="26" height="42"/><rect x="98" y="30" width="18" height="70"/><rect x="122" y="50" width="24" height="50"/><rect x="152" y="44" width="22" height="56"/></g>',
    port: '<path d="M0 70H200V100H0Z" fill="#1b4560" opacity=".45"/><g fill="#26323f" opacity=".55"><rect x="30" y="46" width="4" height="24"/><rect x="30" y="46" width="34" height="4"/><rect x="60" y="46" width="4" height="24"/><rect x="110" y="56" width="40" height="14"/><rect x="118" y="48" width="14" height="8"/></g>'
  };
  var SKY = { sea: 'linear-gradient(#a7d3e8,#3f89ad)', hill: 'linear-gradient(#cfe3d0,#5f8f77)', tea: 'linear-gradient(#e5efc6,#6f9a52)', green: 'linear-gradient(#bddfc9,#3d7a5c)', city: 'linear-gradient(#f4d9b3,#c07a52)', port: 'linear-gradient(#c9dbe7,#5f86a1)' };
  TE.photo = function (tone, key, cls, inner) {
    return '<div class="photo ' + tone + ' ' + (cls || '') + '" style="background-image:' + (SKY[tone] || 'none') + '"><svg class="bg" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (MOTIF[tone] || '') + '</svg>' +
      (key ? '<img src="images/' + key + '.jpg" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="' + (/^[hp]\d+-/.test(key) ? 'if(!this.dataset.f){this.dataset.f=1;this.src=\'images/' + key.split('-')[0] + '.jpg\'}else{this.remove()}' : 'this.remove()') + '">' : '') + (inner || '') + '</div>';
  };
  TE.qr = function (ref) {
    var q = window.qrcode(0, 'M'), n, r, c, d = '', m = 2;
    q.addData('TRAVELHERE ' + ref); q.make(); n = q.getModuleCount();
    for (r = 0; r < n; r += 1) { for (c = 0; c < n; c += 1) { if (q.isDark(r, c)) { d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z'; } } }
    return '<svg class="qr" viewBox="0 0 ' + (n + m * 2) + ' ' + (n + m * 2) + '" shape-rendering="crispEdges" role="img" aria-label="Booking code ' + TE.esc(ref) + '"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#111"/></svg>';
  };

  /* ---------- pricing ---------- */
  var PLAN = { room: { name: 'Room only', add: 0, mult: 1 }, bf: { name: 'Breakfast included', add: 650, mult: 1 }, flex: { name: 'Flexible, free cancellation', add: 0, mult: 1.1 } };
  var FARE = { saver: { name: 'Saver', mult: 1 }, flex: { name: 'Flex', mult: 1.18 } };
  TE.PLAN = PLAN; TE.FARE = FARE;
  TE.hotelRate = function (h, sel) {
    var s = TE.sellerOf(h, sel.a), r = h.rooms[sel.room || 0], plan = PLAN[sel.plan || 'room'];
    return { night: Math.round((Math.round((sel.raw ? s.price : TE.px(s)) * r[5]) + plan.add) * plan.mult), pol: sel.plan === 'flex' ? 'free' : s.pol };
  };
  TE.quote = function (sel, pick) {
    var e = TE.ent(sel.kind, sel.id), s = TE.sellerOf(e, sel.a), base, pol = s ? s.pol : 'free', lines = [];
    if (sel.kind === 'hotel') { var r = TE.hotelRate(e, sel); base = r.night * pick.nights * pick.rooms; pol = r.pol; lines.push([pick.rooms + ' room × ' + pick.nights + ' night' + (pick.nights > 1 ? 's' : ''), base]); }
    else if (sel.kind === 'flight') {
      var legs = sel.legs || [{ fid: sel.id }], mult = FARE[sel.fare || 'saver'].mult, rank = { free: 0, mid: 1, none: 2 }, worst = 'free'; base = 0;
      legs.forEach(function (L) {
        var fe = TE.flight(L.fid), fs = TE.sellerOf(fe, sel.a), each = Math.round(TE.px(fs) * mult), lp = sel.fare === 'flex' ? 'free' : fs.pol;
        base += each * pick.pax; if (rank[lp] > rank[worst]) { worst = lp; }
        lines.push([D.DEST[fe.from].name + ' to ' + D.DEST[fe.to].name + ': ' + pick.pax + ' × ' + TE.tk(each), each * pick.pax]);
      });
      pol = worst;
    }
    else { var pp = TE.px(s); base = pp * pick.pax; lines.push([pick.pax + ' traveller' + (pick.pax > 1 ? 's' : '') + ' × ' + TE.tk(pp), base]); }
    var tax = Math.round(base * 0.05);
    return { lines: lines, base: base, tax: tax, total: base + tax, pol: pol };
  };
  TE.seatsOf = function (b) { return b.legs ? b.legs.reduce(function (a, L) { return a.concat(L.seats || []); }, []) : []; };
  TE.units = function (kind, b) { return kind === 'hotel' ? b.rooms : b.pax; };

  function seedBookings() {
    S.bookings = D.SEED.map(function (r) {
      var kind = r[1], x = r[14], pick = { pax: r[7], rooms: x.rooms || 1, nights: x.nights || 1 }, sel = { kind: kind, id: r[2], a: r[3], room: x.room || 0, plan: x.plan || 'room', fare: 'saver' };
      if (kind === 'flight') { sel.legs = [{ fid: r[2], date: r[8] }]; }
      var q = TE.quote(sel, pick), refund = null;
      if (r[13] !== null) { refund = { amount: Math.round(q.total * D.POLICY[q.pol].pct / 100), step: r[13] }; }
      return { ref: r[0], kind: kind, eid: r[2], a: r[3], traveller: r[4], name: r[5], phone: r[6], pax: r[7], date: r[8], status: r[9], method: r[10], created: r[11], txn: r[12], refund: refund, legs: kind === 'flight' ? [{ fid: r[2], date: r[8], seats: x.seats || [] }] : null, rooms: pick.rooms, nights: pick.nights, room: sel.room, plan: sel.plan, fare: 'saver', total: q.total, pol: q.pol };
    });
  }
  seedBookings(); TE.seed = seedBookings;

  TE.taken = function (f) {
    var set = {}, r, c, seat, i, h;
    for (r = 1; r <= 8; r += 1) { for (c = 0; c < 6; c += 1) { seat = r + 'ABCDEF'.charAt(c); h = 0; for (i = 0; i < (f.id + seat).length; i += 1) { h = (h * 31 + (f.id + seat).charCodeAt(i)) % 97; } if (h % 6 === 0) { set[seat] = 1; } } }
    S.bookings.forEach(function (b) { if (b.kind === 'flight' && b.status !== 'Cancelled') { b.legs.forEach(function (L) { if (L.fid === f.id) { L.seats.forEach(function (x) { set[x] = 1; }); } }); } });
    return set;
  };

  TE.stat = function (s) { var m = { 'Confirmed': 'নিশ্চিত', 'Pending payment': 'পেমেন্ট বাকি', 'Cancelled': 'বাতিল', 'Active': 'সক্রিয়', 'Pending': 'অপেক্ষমাণ', 'Suspended': 'স্থগিত', 'Open': 'খোলা', 'Resolved': 'সমাধান হয়েছে' }; return S.lang === 'bn' && m[s] ? m[s] : s; };
  TE.pill = function (s) { var c = { 'Confirmed': 'good', 'Active': 'good', 'Resolved': 'good', 'Pending payment': 'warn', 'Pending': 'warn', 'Open': 'warn', 'Medium': 'warn', 'Cancelled': 'bad', 'Suspended': 'bad', 'High': 'bad' }[s] || ''; return '<span class="tag ' + c + '">' + TE.esc(TE.stat(s)) + '</span>'; };

  TE.toast = function (m) { S.toast = m; TE.render(true); clearTimeout(TE._tt); TE._tt = setTimeout(function () { S.toast = ''; TE.render(true); }, 2600); };
  TE.modal = function (h) { S.modal = h; TE.render(true); };
  var HOME = { guest: 'home', traveller: 'home', agency: 'agency', admin: 'admin' };
  TE.homeOf = function (r) { return HOME[r]; };
  TE.go = function (n) { if (location.hash === '#' + n) { TE.render(); } else { location.hash = n; } };
  TE.cur = function () { var h = (location.hash || '').replace('#', ''); return TE.V[h] ? h : (h ? 'notfound' : 'home'); };

  /* ---------- shell ---------- */
  var PERSON = { traveller: 'Rafiq Ahmed', agency: 'Skyline Tours & Travels', admin: 'TravelHere Admin' }; TE.PERSON = PERSON;
  TE.PERSON = PERSON;
  var PORTAL = { agency: 1, 'agency-bookings': 1, 'agency-listings': 1, 'agency-plan': 1, admin: 1, 'admin-bookings': 1, 'agency-customers': 1, 'admin-agencies': 1, 'admin-payments': 1, 'admin-support': 1 };

  function header(name) {
    var t = TE.t, nav = '';
    if (S.role === 'guest' || S.role === 'traveller') {
      nav = [['hotels', 'hotels', 'Hotels'], ['flights', 'flights', 'Flights'], ['holidays', 'holidays', 'Holiday packages'], ['offers', 'offers', 'Offers'], [S.role === 'traveller' ? 'mytrips' : 'login', 'manage', 'Manage booking'], ['support', 'help', 'Help']].map(function (n) {
        var on = name === n[0] || (n[0] === 'hotels' && name === 'hotel') || (n[0] === 'holidays' && name === 'holiday');
        return '<button data-a="nav" data-to="' + n[0] + '" ' + (on ? 'aria-current="page"' : '') + '>' + t(n[1], n[2]) + '</button>';
      }).join('');
    }
    if (S.role === 'agency' || S.role === 'admin') { nav = '<button data-a="go" data-to="' + HOME[S.role] + '">' + (S.role === 'admin' ? 'Admin dashboard' : 'Dashboard') + '</button>'; }
    var acct = S.role === 'guest' ? '<button class="btn line sm" data-a="go" data-to="login">' + t('login', 'Log in') + '</button><button class="btn sm" data-a="go" data-to="register">' + t('join', 'Register') + '</button>'
      : '<span class="avatar">' + TE.esc(PERSON[S.role].charAt(0)) + '</span><span class="whoami"><b>' + TE.esc(PERSON[S.role]) + '</b>' + (S.role === 'agency' ? '<small>Agency account</small>' : S.role === 'admin' ? '<small>Administrator</small>' : '') + '</span>' + (TE.mailBtn ? TE.mailBtn() : '') + '<button class="btn ghost sm" data-a="logout">' + t('logout', 'Log out') + '</button>';
    var logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 15 14 11v22L3 37zM14 11l12 4v22l-12-4zM26 15l11-4v22l-11 4z" fill="#fff" opacity=".95"/><path d="M14 11l12 4v22M26 15 14 11" fill="none" stroke="#388E3C" stroke-width="1.2"/><path d="M20 3c-4.2 0-7 2.9-7 6.5C13 14 20 21 20 21s7-7 7-11.5C27 5.9 24.2 3 20 3z" fill="#dce775" stroke="#388E3C" stroke-width="1.4"/><circle cx="20" cy="9.5" r="2.4" fill="#388E3C"/></svg>';
    var langs = '<span class="langs"><button data-a="lang" data-l="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button data-a="lang" data-l="bn" aria-pressed="' + (S.lang === 'bn') + '">বাংলা</button></span>';
    var tag = '';
    return '<header class="hdr"><div class="wrap"><button class="logo" data-a="go" data-to="' + HOME[S.role] + '">' + logo + '<span class="wm">Travel<b>Here</b></span></button><nav class="nav" aria-label="Main">' + nav + '</nav><div class="acct">' + tag + langs + acct + '</div></div></header>';
  }
  function footer() {
    function lk(label, a, extra) { return '<li><button class="flink" data-a="' + (a || 'soon') + '" ' + (extra || '') + '>' + label + '</button></li>'; }
    function col(h, items) { return '<div><h4>' + h + '</h4><ul>' + items.join('') + '</ul></div>'; }
    var pay = ['bkash', 'nagad', 'rocket', 'mastercard', 'visa', 'amex'].map(function (n) { return '<span class="pm"><img src="images/pay/' + n + '.png" alt="' + n + '" loading="lazy"></span>'; }).join('');
    var soc = [['Facebook', '#1877f2', '<path fill="#fff" d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8V13.5h2.7V21z"/>'], ['Instagram', 'url(#igg)', '<rect x="6" y="6" width="12" height="12" rx="3.6" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="15.7" cy="8.3" r=".9" fill="#fff"/>'], ['YouTube', '#ff0000', '<path fill="#fff" d="M10 8.8v6.4l5.6-3.2z"/>']].map(function (x) { return '<button class="soc" data-a="soon" aria-label="' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="' + x[1] + '"/>' + x[2] + '</svg></button>'; }).join('');
    return '<footer class="foot"><div class="wrap fgrid4">' +
      col('About TravelHere', [lk('About us'), lk('Careers'), lk('News and press'), lk('Blog')]) +
      col('Customer support', [lk('Contact us', 'nav', 'data-to="support"'), lk('Cancellation and refunds'), lk('Payment help'), lk('Accessibility')]) +
      col('Legal', [lk('Terms and conditions'), lk('Privacy policy'), lk('Cookie policy'), lk('Sitemap')]) +
      '<div><h4>Payment methods</h4><div class="paylogos">' + pay + '</div><h4 class="h4b">Follow us</h4><div class="socs">' + soc + '</div></div></div>' +
      '<div class="fbar"><div class="wrap"><span>© 2026 TravelHere. All rights reserved.</span></div></div></footer>';
  }
  function demo() {
    var t = TE.t, roles = [['guest', 'guest', 'Guest'], ['traveller', 'traveller', 'Traveller'], ['agency', 'agency_role', 'Agency'], ['admin', 'admin', 'Admin']];
    return '<div class="demo"><button data-a="demotoggle" aria-expanded="' + S.demoOpen + '">Quick controls</button>' + (S.demoOpen ? '<div class="box"><div class="lbl">' + t('role', 'View as') + '<div class="seg-ctl">' + roles.map(function (r) { return '<button data-a="role" data-r="' + r[0] + '" aria-pressed="' + (S.role === r[0]) + '">' + t(r[1], r[2]) + '</button>'; }).join('') + '</div></div>' +
      '<label class="row nowrap small"><input type="checkbox" data-a="fail" ' + (S.failNext ? 'checked' : '') + '> ' + t('fail_next', 'Make the next payment fail') + '</label><button class="btn ghost sm" data-a="access">Who can do what</button><button class="btn ghost sm" data-a="reset">' + t('reset', 'Reset demo data') + '</button><p class="muted small">Sample data only. Payments are simulated.</p></div>' : '') + '</div>';
  }

  var lastName = '';
  TE.render = function (keep) {
    TE._dc = 0;
    var name = TE.cur(), need = TE.guards[name], y = window.scrollY, v;
    if (need && need.indexOf(S.role) < 0) { if (S.role === 'guest') { S.afterLogin = name; name = 'login'; } else { name = 'denied'; } }
    v = TE.V[name];
    document.documentElement.lang = S.lang === 'bn' ? 'bn' : 'en';
    var body = v();
    var html = header(name) + (PORTAL[name] ? body : '<main>' + body + '</main>' + footer()) + demo() +
      (S.modal ? '<div class="scrim" data-a="scrim"><div class="modal" role="dialog" aria-modal="true">' + S.modal + '</div></div>' : '') +
      (S.drawer ? '<aside class="drawer" aria-label="Details">' + S.drawer + '</aside>' : '') + (S.toast ? '<div class="toast" role="status">' + TE.esc(S.toast) + '</div>' : '');
    document.getElementById('app').innerHTML = html;
    if (keep || name === lastName) { window.scrollTo(0, y); } else { window.scrollTo(0, 0); }
    lastName = name;
  };

  /* ---------- events ---------- */
  function setPath(p, v) { var a = p.split('.'), o = S, i; for (i = 0; i < a.length - 1; i += 1) { o = o[a[i]]; } o[a[a.length - 1]] = v; }
  /* External links (maps) open normally on a published site. Inside an embedded preview they cannot open, so a plain notice is shown. */
  document.addEventListener('click', function (e) {
    var ext = e.target.closest && e.target.closest('a[href^="http"]'), framed = false;
    try { framed = window.self !== window.top; } catch (x) { framed = true; }
    if (ext && framed) { e.preventDefault(); TE.toast('This link is not available at the moment.'); }
  }, true);
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]');
    if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'range'))) { return; }
    var fn = TE.A[el.getAttribute('data-a')];
    if (el.tagName === 'TR' && e.target.closest('[data-stop]')) { return; }
    if (fn) { if (el.tagName === 'A') { e.preventDefault(); } fn(el.dataset, e); }
  });
  document.addEventListener('input', function (e) { var el = e.target; if (el.getAttribute && el.getAttribute('data-bind')) { setPath(el.getAttribute('data-bind'), el.type === 'number' ? Number(el.value) : el.value); } });
  document.addEventListener('change', function (e) {
    var el = e.target, a = el.getAttribute && el.getAttribute('data-a');
    if (el.getAttribute && el.getAttribute('data-bind')) { setPath(el.getAttribute('data-bind'), el.type === 'checkbox' ? el.checked : (el.type === 'number' || el.type === 'range' ? Number(el.value) : el.value)); if (el.getAttribute('data-re') !== null) { TE.render(true); } }
    if (a && TE.A[a] && (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'range')) { TE.A[a](el.dataset, e); }
  });
  window.addEventListener('hashchange', function () { S.drawer = null; TE.render(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (S.modal || S.drawer)) { S.modal = null; S.drawer = null; TE.render(true); } });
  setInterval(function () {
    var el = document.getElementById('holdt'); if (!S.hold) { return; }
    var left = Math.max(0, S.hold.until - Date.now());
    if (el) { el.textContent = Math.floor(left / 60000) + ':' + ('0' + Math.floor(left / 1000) % 60).slice(-2); }
    if (left === 0 && !S.hold.expired) { S.hold.expired = true; var c = TE.cur(); if (c === 'checkout' || c === 'payment') { TE.render(true); } }
  }, 1000);

  var A = TE.A;
  A.soon = function () { TE.toast('This page is not available at the moment.'); };
  A.go = function (d) { S.modal = null; S.drawer = null; TE.go(d.to); };
  A.nav = function (d) { TE.go(d.to); };
  A.role = function (d) { S.role = d.r; S.modal = null; S.drawer = null; S.err = ''; S.demoOpen = false; TE.go(HOME[d.r]); TE.render(); };
  A.lang = function (d) { S.lang = d.l; try { localStorage.setItem('te-lang', d.l); } catch (e) { /* ignore */ } TE.render(true); };
  A.fail = function (d, e) { S.failNext = e.target.checked; };
  A.demotoggle = function () { S.demoOpen = !S.demoOpen; TE.render(true); };
  A.reset = function () { var l = S.lang; var f = fresh(); Object.keys(f).forEach(function (k) { S[k] = f[k]; }); S.lang = l; S.mail = []; S.notif = TE.notifDefaults ? TE.notifDefaults() : null; seedBookings(); TE.go('home'); TE.render(); TE.toast('Demo data reset'); };
  A.logout = function () { S.role = 'guest'; TE.go('home'); TE.render(); };
  A.scrim = function (d, e) { if (e && e.target && !e.target.classList.contains('scrim')) { return; } S.modal = null; TE.render(true); };
  A.closemodal = function () { S.modal = null; TE.render(true); };
  A.closedrawer = function () { S.drawer = null; TE.render(true); };
})();
