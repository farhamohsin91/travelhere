/* Public pages: home, hotels, hotel detail, flights, holiday packages. */
(function () {
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, t = TE.t, esc = TE.esc, tk = TE.tk;
  var HOTEL_DEST = ['dac', 'cxb', 'cgp', 'zyl', 'sun', 'ban'], FLY_TO = ['cxb', 'cgp', 'zyl', 'ccu', 'dxb', 'ktm', 'bkk', 'sin', 'kul', 'del', 'cmb', 'mle'], PACK_DEST = ['cxb', 'cgp', 'zyl', 'sun', 'stm', 'ban', 'rgm', 'kua', 'saj', 'dxb'];

  function opts(list, cur) { return list.map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(D.DEST[k] ? D.DEST[k].name : k) + '</option>'; }).join(''); }
  function airOpts(list, cur) { return list.map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc((D.DEST[k] ? D.DEST[k].name : k) + ' (' + k.toUpperCase() + ')') + '</option>'; }).join(''); }
  function fld(label, inner) { return '<label class="fld"><span>' + label + '</span>' + inner + '</label>'; }
  function num(bind, lo, hi) { var o = '', i; for (i = lo; i <= hi; i += 1) { o += '<option' + (S.q[bind] === i ? ' selected' : '') + '>' + i + '</option>'; } return '<select class="in" data-bind="q.' + bind + '" data-re>' + o + '</select>'; }
  function mins(d) { var h = /(\d+)h/.exec(d), m = /(\d+)m/.exec(d); return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0); }
  function nightsNow() { return TE.nights(S.q.checkin, S.q.checkout); }
  function polTag(p) { var P = D.POLICY[p]; return '<span class="tag ' + (p === 'free' ? 'good' : p === 'none' ? 'bad' : '') + '">' + esc(P.label) + '</span>'; }
  function ag(a) { var x = TE.agency(a); return '<b>' + esc(x.short) + '</b>'; }

  /* ---------- finder (home) ---------- */
  var AIRPORTS = ['dac', 'cxb', 'cgp', 'zyl', 'ccu', 'dxb', 'ktm', 'bkk', 'sin', 'kul', 'del', 'cmb', 'mle'];
  function legsDef() {
    var q = S.q, from = q.from, to = q.to;
    if (q.trip === 'mc') { return q.legs.map(function (l) { return { from: l.from, to: l.to, date: l.date }; }); }
    if (from === to) { to = from === 'dac' ? 'cxb' : 'dac'; }
    return q.trip === 'rt' ? [{ from: from, to: to, date: q.date }, { from: to, to: from, date: q.ret }] : [{ from: from, to: to, date: q.date }];
  }
  function finder() {
    var q = S.q, tab = q.tab, body, extra = '';
    if (tab === 'hotels') {
      body = '<div class="fgrid h">' + fld(t('destination', 'Destination'), '<select class="in" data-bind="q.to">' + opts(HOTEL_DEST, HOTEL_DEST.indexOf(q.to) < 0 ? 'cxb' : q.to) + '</select>') + fld(t('checkin', 'Check-in'), '<input class="in" type="date" data-bind="q.checkin" value="' + q.checkin + '">') +
        fld(t('checkout', 'Check-out'), '<input class="in" type="date" data-bind="q.checkout" value="' + q.checkout + '">') + fld(t('guests', 'Guests'), num('guests', 1, 8)) + fld(t('rooms', 'Rooms'), num('rooms', 1, 4)) +
        '<button class="btn lg" data-a="search">' + t('search', 'Search') + '</button></div>';
    } else if (tab === 'flights') {
      extra = '<div class="tripbar" role="radiogroup" aria-label="Trip type">' + [['rt', 'Round trip'], ['ow', 'One way'], ['mc', 'Multi-city']].map(function (x) { return '<button data-a="trip" data-k="' + x[0] + '" role="radio" aria-checked="' + (q.trip === x[0]) + '"><i></i>' + x[1] + '</button>'; }).join('') + '</div>';
      if (q.trip === 'mc') {
        body = '<div class="mc">' + q.legs.map(function (l, i) {
          return '<div class="mcl"><span class="n">Flight ' + (i + 1) + '</span>' + fld(t('from', 'From'), '<select class="in" data-bind="q.legs.' + i + '.from">' + airOpts(AIRPORTS, l.from) + '</select>') + fld(t('to', 'To'), '<select class="in" data-bind="q.legs.' + i + '.to">' + airOpts(AIRPORTS, l.to) + '</select>') + fld(t('depart', 'Date'), '<input class="in" type="date" data-bind="q.legs.' + i + '.date" value="' + l.date + '">') + (q.legs.length > 2 ? '<button class="btn ghost sm" data-a="rmleg" data-i="' + i + '">Remove</button>' : '<span></span>') + '</div>';
        }).join('') + '<div class="mcl last"><span></span>' + (q.legs.length < 4 ? '<button class="btn line sm" data-a="addleg">+ Add another flight</button>' : '<span></span>') + fld(t('travellers', 'Travellers'), num('pax', 1, 6)) + '<button class="btn lg" data-a="search">' + t('search', 'Search') + '</button></div></div>';
      } else {
        body = '<div class="fgrid ' + (q.trip === 'rt' ? 'f6' : 'f') + '">' + fld(t('from', 'From'), '<select class="in" data-bind="q.from">' + airOpts(AIRPORTS, q.from) + '</select>') + fld(t('to', 'To'), '<select class="in" data-bind="q.to">' + airOpts(AIRPORTS, q.to) + '</select>') +
          fld(t('depart', 'Depart'), '<input class="in" type="date" data-bind="q.date" value="' + q.date + '">') + (q.trip === 'rt' ? fld('Return', '<input class="in" type="date" data-bind="q.ret" value="' + q.ret + '">') : '') + fld(t('travellers', 'Travellers'), num('pax', 1, 6)) + '<button class="btn lg" data-a="search">' + t('search', 'Search') + '</button></div>';
      }
    } else {
      body = '<div class="fgrid p">' + fld(t('destination', 'Destination'), '<select class="in" data-bind="q.to">' + opts(PACK_DEST, PACK_DEST.indexOf(q.to) < 0 ? 'cxb' : q.to) + '</select>') + fld('Start date', '<input class="in" type="date" data-bind="q.date" value="' + q.date + '">') +
        fld(t('travellers', 'Travellers'), num('pax', 1, 8)) + '<button class="btn lg" data-a="search">' + t('search', 'Search') + '</button></div>';
    }
    var tabs = [['hotels', 'bed', 'hotels', 'Hotels'], ['flights', 'plane', 'flights', 'Flights'], ['holidays', 'box', 'holidays', 'Holiday packages']].map(function (x) { return '<button data-a="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + TE.ic(x[1]) + t(x[2], x[3]) + '</button>'; }).join('');
    return '<div class="card"><div class="tabs" role="tablist">' + tabs + '</div>' + extra + body + '</div>';
  }

  function offerItems() {
    var items = [];
    S.hotels.forEach(function (h) { TE.liveSellers(h).forEach(function (s) { if (s.off) { items.push({ k: 'hotel', e: h, s: s, name: h.name, sub: D.DEST[h.dest].name + ' · per night', tone: h.tone, key: h.id }); } }); });
    S.flights.forEach(function (f) { if (f.rev) { return; } TE.liveSellers(f).forEach(function (s) { if (s.off) { items.push({ k: 'flight', e: f, s: s, name: D.DEST[f.from].name + ' to ' + D.DEST[f.to].name, sub: D.AIRLINE[f.code] + ' · per person', tone: D.DEST[f.to].tone, key: 'dest-' + f.to }); } }); });
    S.packs.forEach(function (pk) { TE.liveSellers(pk).forEach(function (s) { if (s.off) { items.push({ k: 'package', e: pk, s: s, name: pk.name, sub: pk.days + ' days · per person', tone: pk.tone, key: pk.id }); } }); });
    return items.sort(function (a, b) { return b.s.off - a.s.off; });
  }
  function offerCard(o) {
    var act = o.k === 'hotel' ? 'openhotel' : o.k === 'package' ? 'openpack' : 'flightdeal', data = o.k === 'flight' ? 'data-to="' + o.e.to + '"' : 'data-id="' + o.e.id + '"';
    var l1, l3, chip = '';
    if (o.k === 'hotel') { l1 = o.e.area; l3 = TE.stars(o.e.stars); }
    else if (o.k === 'package') { l1 = D.DEST[o.e.dest].name; l3 = o.e.days + ' days'; }
    else { l1 = D.AIRLINE[o.e.code]; l3 = 'Non-stop · ' + o.e.dur; }
    var unit = o.k === 'hotel' ? 'per night' : 'per person';
    return '<button class="card deal" data-a="' + act + '" ' + data + '>' + TE.photo(o.tone, o.key, '', TE.disc(o.s.off) + chip) + '<div class="body"><span class="l1"><b class="dk">' + (o.k === 'hotel' ? 'Hotel' : o.k === 'flight' ? 'Flight' : 'Holiday package') + '</b> · ' + esc(l1) + '</span><b class="dn">' + esc(o.name) + '</b><span class="l3">' + l3 + '</span>' +
      '<div class="dprice"><span class="was">' + tk(o.s.price) + '</span><b>' + tk(TE.px(o.s)) + '</b><span class="unit">' + unit + '</span></div></div></button>';
  }
  TE.offerItems = offerItems;
  var REGION = { cxb: 'Chittagong Division', cgp: 'Chittagong Division', zyl: 'Sylhet Division', sun: 'Khulna Division', ban: 'Chittagong Division', stm: 'Chittagong Division', rgm: 'Chittagong Division', kua: 'Barishal Division', saj: 'Chittagong Division' };
  var COUNTRY = { ccu: 'India', del: 'India', ktm: 'Nepal', cmb: 'Sri Lanka', bkk: 'Thailand', sin: 'Singapore', kul: 'Malaysia', mle: 'Maldives', dxb: 'United Arab Emirates' };
  function flightFrom(k) { var m = S.flights.filter(function (f) { return f.to === k && !f.rev; }).map(TE.minPrice).filter(Boolean); return m.length ? Math.min.apply(null, m) : 0; }
  V.home = function () {
    var cat = S.homeCat || 'all', keys = ['cxb', 'cgp', 'zyl', 'sun', 'ban', 'stm'];
    var cats = [['all', 'All'], ['hotel', 'Hotels'], ['flight', 'Flights'], ['package', 'Holiday packages']];
    var items = offerItems().filter(function (o) { return cat === 'all' || o.k === cat; });
    if (cat === 'all') { var seen = {}, mix = []; items.forEach(function (o) { if (!seen[o.k] || seen[o.k] < 2) { seen[o.k] = (seen[o.k] || 0) + 1; mix.push(o); } }); items = mix; }
    var deals = items.slice(0, 4).map(offerCard).join('') || '<p class="muted">No offers in this category right now.</p>';
    function tile(k) {
      var hs = S.hotels.filter(function (h) { return h.dest === k; }).map(TE.minPrice).filter(Boolean), ps = S.packs.filter(function (x) { return x.dest === k; }).map(TE.minPrice).filter(Boolean);
      var price = hs.length ? 'Hotels from <b>' + tk(Math.min.apply(null, hs)) + '</b> per night' : ps.length ? 'Packages from <b>' + tk(Math.min.apply(null, ps)) + '</b> per person' : '';
      return '<button class="vt" data-a="dest" data-d="' + k + '">' + TE.photo(D.DEST[k].tone, 'dest-' + k, 'vph') + '<span class="vcap"><span class="vr">' + REGION[k] + '</span><b class="vn">' + esc(D.DEST[k].name) + '</b><span class="vp">' + price + '</span></span></button>';
    }
    var tiles = keys.map(tile).join(''), more = ['rgm', 'kua', 'saj'].map(tile).join('');
    var asia = ['ccu', 'del', 'ktm', 'cmb', 'bkk', 'sin', 'kul', 'mle'].map(function (k) {
      var pr = flightFrom(k);
      return '<button class="card deal acity" data-a="flightdeal" data-to="' + k + '">' + TE.photo(D.DEST[k].tone, 'dest-' + k, '') + '<div class="body"><span class="l1">' + COUNTRY[k] + '</span><h3 class="dn">' + esc(D.DEST[k].name) + '</h3><div class="dprice"><span class="unit" style="flex-basis:auto;margin:0">Flights from</span><b>' + tk(pr) + '</b></div></div></button>';
    }).join('');

    var trust = [['wallet', 'Compare agency prices', 'The same hotel, flight or package is listed by several agencies, so you can pick the price that suits you.'], ['shield', 'Clear cancellation terms', 'Every price shows its refund policy before you pay: free, 80% back, or non-refundable.'], ['card', 'Pay the way you prefer', 'Pay with bKash, Nagad, card or bank transfer. Your price is held for 10 minutes while you check out.']].map(function (x) { return '<div class="tr3">' + TE.ic(x[0]) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></div>'; }).join('');
    var lt = S.linkTab || 'flights';
    var sets = {
      flights: [['cxb', "Cox's Bazar"], ['cgp', 'Chittagong'], ['zyl', 'Sylhet'], ['ccu', 'Kolkata'], ['ktm', 'Kathmandu'], ['bkk', 'Bangkok'], ['sin', 'Singapore'], ['kul', 'Kuala Lumpur'], ['dxb', 'Dubai']].map(function (g) { return ['Dhaka to ' + g[1] + ' flights', 'flightdeal', 'data-to="' + g[0] + '"']; }),
      hotels: HOTEL_DEST.map(function (k) { return ['Hotels in ' + D.DEST[k].name, 'dest', 'data-d="' + k + '"']; }),
      packages: PACK_DEST.map(function (k) { return [D.DEST[k].name + ' holiday packages', 'dest', 'data-d="' + k + '"']; })
    };
    var links = sets[lt].map(function (x) { return '<li><button class="tlink" data-a="' + x[1] + '" ' + x[2] + '>' + esc(x[0]) + '</button></li>'; }).join('');
    var ltabs = [['flights', 'Popular flights'], ['hotels', 'Popular hotels'], ['packages', 'Holiday packages']].map(function (x) { return '<button class="ltab" data-a="linktab" data-k="' + x[0] + '" aria-selected="' + (lt === x[0]) + '">' + x[1] + '</button>'; }).join('');
    return TE.photo('sea', 'hero', 'hero', '<div class="shade"></div><div class="wrap"><h1>' + t('hero', 'Find your next trip') + '</h1><p>' + t('hero_sub', 'Search flights, hotels and holiday packages in one place.') + '</p></div>') +
      '<div class="wrap finder">' + finder() + '</div>' +
      '<div class="wrap"><section class="blk"><div class="sec-h"><h2>Offers</h2><button class="btn line sm" data-a="nav" data-to="offers">See all offers</button></div>' +
      '<div class="cats">' + cats.map(function (c) { return '<button class="chip" data-a="homecat" data-k="' + c[0] + '" aria-pressed="' + (cat === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div><div class="g4">' + deals + '</div></section>' +
      '<section class="blk"><div class="sec-h"><h2>Pick your destination</h2></div><div class="vibe">' + tiles + '</div></section>' +
      '<section class="blk"><div class="sec-h"><h2>More places in Bangladesh</h2></div><div class="vibe v3">' + more + '</div></section>' +
      '<section class="blk"><div class="sec-h"><h2>Fly from Dhaka across Asia</h2></div><div class="g4">' + asia + '</div><div class="trust">' + trust + '</div></section>' +
      '<section class="blk"><div class="sec-h"><h2>Explore Bangladesh with TravelHere</h2></div><div class="ltabs">' + ltabs + '</div><ul class="tlist">' + links + '</ul></section><div style="height:44px"></div></div>';
  };
  A.linktab = function (d) { S.linkTab = d.k; TE.render(true); };
  A.homecat = function (d) { S.homeCat = d.k; TE.render(true); };
  A.flightdeal = function (d) { S.q.tab = 'flights'; S.q.to = d.to; S.open = {}; TE.go('flights'); };

  /* ---------- summary bar + steps ---------- */
  function sumbar(kind) {
    var q = S.q, segs;
    if (kind === 'hotels') { segs = [TE.ic('pin') + esc(D.DEST[q.to].name), TE.ic('cal') + TE.dshort(q.checkin) + ' – ' + TE.dshort(q.checkout) + ' (' + nightsNow() + 'n)', TE.ic('user') + q.guests + ' guests, ' + q.rooms + ' room' + (q.rooms > 1 ? 's' : '')]; }
    else if (kind === 'flights') { var Ls = legsDef(); segs = [TE.ic('plane') + (q.trip === 'rt' ? 'Round trip' : q.trip === 'mc' ? 'Multi-city' : 'One way'), Ls.length > 2 || q.trip === 'mc' ? Ls.length + ' flights' : esc(D.DEST[Ls[0].from].name) + ' (' + Ls[0].from.toUpperCase() + ')' + (Ls.length === 2 ? ' ⇄ ' : ' → ') + esc(D.DEST[Ls[0].to].name) + ' (' + Ls[0].to.toUpperCase() + ')', TE.ic('cal') + TE.dshort(Ls[0].date) + (Ls.length > 1 ? ' – ' + TE.dshort(Ls[Ls.length - 1].date) : ''), TE.ic('user') + q.pax + ' traveller' + (q.pax > 1 ? 's' : '')]; }
    else { segs = [TE.ic('pin') + esc(D.DEST[q.to].name), TE.ic('cal') + TE.dshort(q.date), TE.ic('user') + q.pax + ' traveller' + (q.pax > 1 ? 's' : '')]; }
    return '<div class="sumbar"><div class="wrap">' + segs.map(function (s) { return '<span class="seg">' + s + '</span>'; }).join('') + '<span class="grow"></span><button class="btn line sm" data-a="go" data-to="home">' + t('modify', 'Modify search') + '</button></div></div>';
  }
  TE.steps = function (cur) {
    var L = [t('step1', 'Select'), t('step2', 'Your details'), t('step3', 'Payment'), t('step4', 'Confirmation')];
    return '<div class="steps">' + L.map(function (l, i) { return (i ? '<span class="step-line"></span>' : '') + '<span class="step ' + (i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : '') + '"><i>' + (i + 1 < cur ? '✓' : i + 1) + '</i><span>' + l + '</span></span>'; }).join('') + '</div>';
  };

  /* ---------- hotels ---------- */
  function hotelFiltered() {
    var f = S.f.h, list = S.hotels.filter(function (h) { return h.dest === S.q.to; });
    list = list.filter(function (h) { var live = TE.liveSellers(h); if (!live.length) { return false; } if (TE.minPrice(h) > f.max) { return false; } var sk = Object.keys(f.stars).filter(function (k) { return f.stars[k]; }); if (sk.length && sk.indexOf(String(h.stars)) < 0) { return false; } var ak = Object.keys(f.amen).filter(function (k) { return f.amen[k]; }); return ak.every(function (a) { return h.amen.indexOf(a) >= 0; }); });
    list.sort(function (a, b) { return f.sort === 'stars' ? b.stars - a.stars : TE.minPrice(a) - TE.minPrice(b); });
    return list;
  }
  function chk(group, key, label, on) { return '<label><input type="checkbox" data-a="chk" data-g="' + group + '" data-k="' + esc(key) + '" ' + (on ? 'checked' : '') + '> ' + esc(label) + '</label>'; }
  V.hotels = function () {
    var f = S.f.h, list = hotelFiltered(), n = nightsNow();
    var side = '<aside class="filters card">' + (TE.hotelThumb ? TE.hotelThumb(S.q.to) : '') + '<div class="grp"><h4>' + t('price', 'Price') + ' (per night)</h4><div class="row between small"><span>৳2,000</span><b>Up to ' + tk(f.max) + '</b></div><input type="range" min="2000" max="30000" step="500" value="' + f.max + '" data-a="hmax" aria-label="Maximum price"></div>' +
      '<div class="grp"><h4>' + t('stars', 'Star rating') + '</h4><div class="checks">' + [5, 4, 3].map(function (s) { return chk('hs', String(s), s + ' star', f.stars[s]); }).join('') + '</div></div>' +
      '<div class="grp"><h4>' + t('amenities', 'Amenities') + '</h4><div class="checks">' + ['Breakfast', 'Pool', 'Gym', 'Wi-Fi', 'Airport pickup'].map(function (a) { return chk('ha', a, a, f.amen[a]); }).join('') + '</div></div></aside>';
    var cards = list.map(function (h) {
      var live = TE.liveSellers(h), best = TE.minPrice(h), freeOk = live.some(function (s) { return s.pol === 'free'; });
      var offMax = Math.max.apply(null, live.map(function (s) { return s.off || 0; }));
      var cheap = live.slice().sort(function (a, b) { return TE.px(a) - TE.px(b); })[0], rm = h.rooms[0], left = cheap.left <= 5 ? cheap.left : 0;
      return '<article class="card hcard">' + TE.photo(h.tone, h.id, '') + '<div class="mid"><div class="hrow"><div><h3><button class="hname" data-a="openhotel" data-id="' + h.id + '">' + esc(h.name) + '</button></h3><div class="row small muted">' + TE.stars(h.stars) + '</div></div></div><div class="small hloc">' + TE.ic('pin') + esc(h.area) + ', ' + esc(D.DEST[h.dest].name) + '</div>' + TE.amen(h.amen, 4) +
        '<div class="hroom"><b>' + esc(rm[0]) + '</b><span class="small muted">' + esc(rm[2]) + (rm[1] ? ' · ' + rm[1] + ' m²' : '') + '</span></div>' + (freeOk ? '<span class="ctext good">' + TE.ic('check') + 'Free cancellation available</span>' : '') + (left ? '<span class="ctext bad">Only ' + left + ' left at this price</span>' : '') + '</div>' +
        '<div class="buy"><div class="bprice">' + (offMax ? '<span class="tag off">' + TE.ic('disc') + 'Save ' + offMax + '%</span>' : '') + '<div class="price-big">' + tk(best) + '</div><div class="small muted">per night</div><div class="small muted">' + tk(best * n * S.q.rooms) + ' for ' + n + ' night' + (n > 1 ? 's' : '') + '</div></div><button class="btn" data-a="openhotel" data-id="' + h.id + '">' + t('view_rooms', 'View rooms') + '</button></div></article>';
    }).join('') || '<div class="card pad">No hotels match these filters in ' + esc(D.DEST[S.q.to].name) + '. Try a higher price limit or another destination.</div>';
    return sumbar('hotels') + '<div class="wrap" style="padding-top:20px"><div class="cols">' + side + '<div><div class="listhead"><h2>' + esc(D.DEST[S.q.to].name) + ': ' + list.length + ' stay' + (list.length === 1 ? '' : 's') + '</h2><label class="row small nowrap">' + t('sort', 'Sort by') + ' <select class="in" style="width:auto" data-bind="f.h.sort" data-re><option value="price"' + (f.sort === 'price' ? ' selected' : '') + '>Lowest price</option><option value="stars"' + (f.sort === 'stars' ? ' selected' : '') + '>Star rating</option></select></label></div>' + cards + '</div></div><div style="height:50px"></div></div>';
  };

  /* ---------- hotel detail ---------- */
  function polText(p) { var P = D.POLICY[p]; return '<span class="ctext ' + (p === 'free' ? 'good' : p === 'none' ? 'bad' : 'warn') + '">' + esc(P.label) + '</span>'; }
  V.hotel = function () {
    var h = TE.hotel(S.view.hotel), n = nightsNow(), plan = S.rtype, live = TE.liveSellers(h), have = D.IMAGES, best = TE.minPrice(h);
    var hg = (D.HGALLERY && D.HGALLERY[h.id]) || [[h.id, h.name]];
    var gal = '<div class="gallery g' + hg.length + '">' + hg.map(function (x) { return TE.photo(h.tone, x[0], ''); }).join('') + '</div>';
    var freeOk = live.some(function (s) { return s.pol === 'free'; });
    var rooms = h.rooms.map(function (r, i) {
      var rows = live.map(function (s) { var q = TE.hotelRate(h, { a: s.a, room: i, plan: plan }); return { s: s, night: q.night, pol: q.pol }; }).sort(function (a, b) { return a.night - b.night; });
      var show = S.more['r' + i] ? rows : rows.slice(0, 3);
      var opts = show.map(function (x, k) {
        return '<div class="opt' + (k === 0 ? ' lowest' : '') + '">' + (k === 0 ? '<span class="olow">Lowest price</span>' : '') + '<div class="oh"><b>' + esc(TE.agency(x.s.a).short) + '</b></div>' +
          '<ul class="ol"><li>' + TE.ic('check') + TE.PLAN[plan].name + '</li><li class="' + (x.pol === 'free' ? 'good' : x.pol === 'none' ? 'bad' : 'warn') + '">' + TE.ic(x.pol === 'none' ? 'info' : 'shield') + esc(D.POLICY[x.pol].label) + '</li>' + (x.s.left <= 3 ? '<li class="bad">' + TE.ic('clock') + 'Only ' + x.s.left + ' left at this price</li>' : '') + '</ul>' +
          '<div class="op">' + (x.s.off ? '<span class="tag off">' + TE.ic('disc') + 'Save ' + x.s.off + '%</span>' : '') + '<div class="price-big">' + tk(x.night) + '</div><div class="small muted">per night</div><div class="small muted">' + tk(x.night * n * S.q.rooms) + ' for ' + n + ' night' + (n > 1 ? 's' : '') + '</div></div>' +
          '<button class="btn" data-a="choose" data-kind="hotel" data-id="' + h.id + '" data-ag="' + x.s.a + '" data-room="' + i + '" data-plan="' + plan + '">Select</button></div>';
      }).join('');
      var more = rows.length > 3 ? '<div class="omore"><button class="link" data-a="more" data-k="r' + i + '">' + (S.more['r' + i] ? 'Show fewer prices' : 'See ' + (rows.length - 3) + ' more price' + (rows.length - 3 > 1 ? 's' : '')) + '</button></div>' : '';
      var rk = h.id + '-r' + i, ph = have.indexOf(rk) >= 0 ? TE.photo(h.tone, rk, '') : '';
      return '<div class="card room2' + (ph ? '' : ' nophoto') + '"><div class="info">' + ph + '<h3>' + esc(r[0]) + '</h3><ul class="spec"><li>' + TE.ic('bed') + esc(r[2]) + '</li><li>' + TE.ic('user') + 'Sleeps ' + r[3] + '</li>' + (r[1] ? '<li>' + TE.ic('size') + r[1] + ' m²</li>' : '') + '<li>' + TE.ic('pin') + esc(r[4]) + '</li></ul></div><div class="optwrap"><div class="opts">' + opts + '</div>' + more + '</div></div>';
    }).join('');
    var seg = '<div class="seg-ctl" role="group" aria-label="Rate type">' + ['room', 'bf', 'flex'].map(function (k) { return '<button data-a="rtype" data-k="' + k + '" aria-pressed="' + (plan === k) + '">' + TE.PLAN[k].name + '</button>'; }).join('') + '</div>';
    var panel = '<aside class="card bestp"><div class="bp-h">Best price</div><div class="pad stack"><div><div class="price-big">' + tk(best) + '</div><div class="small muted">per night · taxes added at checkout</div></div>' + (freeOk ? '<div class="ctext good">' + TE.ic('shield') + ' Free cancellation available</div>' : '') +
      '<div class="stack-s"><b>' + TE.dshort(S.q.checkin) + ' – ' + TE.dshort(S.q.checkout) + '</b><span class="small muted">' + n + ' night' + (n > 1 ? 's' : '') + ', ' + S.q.guests + ' guest' + (S.q.guests > 1 ? 's' : '') + ', ' + S.q.rooms + ' room' + (S.q.rooms > 1 ? 's' : '') + '</span></div><button class="btn lg" data-a="scrollrooms">Choose a room</button><button class="btn line" data-a="go" data-to="home">Change search</button></div></aside>';
    var amg = '<div class="amgrid">' + h.amen.map(function (a) { return '<div class="am">' + TE.ic(TE.AMEN_IC[a] || 'check') + '<span>' + esc(a) + '</span></div>'; }).join('') + '</div>';
    var pols = ['free', 'mid', 'none'].map(function (k) { return '<li>' + TE.ic('check') + '<span><b>' + esc(D.POLICY[k].label) + '</b>' + (k === 'free' ? ': full refund.' : k === 'mid' ? ': 80% of the price is refunded.' : ': no refund.') + '</span></li>'; }).join('');
    var has = function (a) { return h.amen.indexOf(a) >= 0; };
    var agNames = live.map(function (s) { return TE.agency(s.a).short; }).join(', ');
    var faq = [
      ['How much does a stay at ' + h.name + ' cost?', 'Prices start from ' + tk(best) + ' per night for the lowest rate. The final price depends on the room, the rate type and the agency you book with. Taxes and fees of 5% are added at checkout.'],
      ['Does ' + h.name + ' offer breakfast?', has('Breakfast') ? 'Yes, breakfast is listed for this property. Choose the Breakfast included rate to add it to your booking.' : 'Breakfast is not listed for this property.'],
      ['Does ' + h.name + ' have a pool?', has('Pool') ? 'Yes, a pool is listed among the amenities.' : 'A pool is not listed for this property.']
    ];
    if (has('Airport pickup') || has('Pickup')) { faq.push(['Is a pickup available?', 'Yes, pickup is listed among the amenities. Ask the agency for the details after you book.']); }
    faq.push(['What is the cancellation policy?', 'It depends on the agency and the rate. Each price shows its own policy before you book: free cancellation, an 80% refund, or non-refundable.']);
    faq.push(['Which agencies sell rooms here?', agNames + (live.length > 1 ? ' sell' : ' sells') + ' rooms at this property. You can compare their prices in the room list above.']);
    var faqh = faq.map(function (f) { return '<details class="faq"><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('');
    var sim = S.hotels.filter(function (x) { return x.dest === h.dest && x.id !== h.id && TE.liveSellers(x).length; }).slice(0, 3).map(function (x) {
      var s = TE.liveSellers(x).slice().sort(function (a, b) { return TE.px(a) - TE.px(b); })[0];
      return '<button class="card deal" data-a="openhotel" data-id="' + x.id + '">' + TE.photo(x.tone, x.id, '', s.off ? TE.disc(s.off) : '') + '<div class="body"><span class="l1">' + esc(x.area) + '</span><b class="dn">' + esc(x.name) + '</b><span class="l3">' + TE.stars(x.stars) + '</span><div class="dprice">' + (s.off ? '<span class="was">' + tk(s.price) + '</span>' : '') + '<b>' + tk(TE.px(s)) + '</b><span class="unit">per night</span></div></div></button>';
    }).join('');
    return sumbar('hotels') + '<div class="wrap"><div class="crumb"><button class="link" data-a="nav" data-to="hotels">' + esc(D.DEST[h.dest].name) + ' hotels</button> › ' + esc(h.name) + '</div>' +
      '<div class="dhead"><div><h1>' + esc(h.name) + '</h1><div class="row small muted" style="margin-top:4px">' + TE.stars(h.stars) + '</div><div class="small" style="margin-top:4px">' + TE.ic('pin') + esc(h.area) + ', ' + esc(D.DEST[h.dest].name) + '</div></div></div>' +
      '<div class="dtop">' + gal + panel + '</div>' +
      '<section class="dsec"><h2 class="sh">Popular amenities</h2>' + amg + '<h2 class="sh" style="margin-top:22px">About this property</h2><p class="dtxt">' + esc(h.desc) + '</p></section>' +
      TE.hotelMap(h) + '<section class="dsec" id="rooms"><div class="row between" style="margin-bottom:12px"><h2 class="sh" style="margin:0">Choose your room</h2>' + seg + '</div>' + rooms + '</section>' +
      '<section class="dsec"><h2 class="sh">Policies</h2><div class="pgrid"><div class="card pad"><h3>Cancellation</h3><ul class="plist">' + pols + '</ul></div><div class="card pad"><h3>Payment and taxes</h3><ul class="plist"><li>' + TE.ic('card') + 'Pay with bKash, Nagad, card or bank transfer.</li><li>' + TE.ic('tag') + 'Taxes and fees of 5% are added at checkout.</li><li>' + TE.ic('clock') + 'Your price is held for 10 minutes once you start booking.</li></ul></div></div></section>' +
      '<section class="dsec"><h2 class="sh">You might be wondering</h2><div class="card faqs">' + faqh + '</div></section>' +
      (sim ? '<section class="dsec"><h2 class="sh">Other stays in ' + esc(D.DEST[h.dest].name) + '</h2><div class="g4 g3">' + sim + '</div></section>' : '') + '<div style="height:50px"></div></div>';
  };
  A.pgal = function (d) { var p = TE.pack(S.view.pack); S.lbi = Number(d.i || 0); TE.modal(lbHtml(p, S.lbi)); };
  A.pgnav = function (d) { var p = TE.pack(S.view.pack), n = pgImgs(p).length; S.lbi = (S.lbi + Number(d.d) + n) % n; TE.modal(lbHtml(p, S.lbi)); };
  A.jump = function (d) { var el = document.getElementById(d.id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  A.hmap = function (d) { TE.modal(TE.hotelsMapModal(d.d)); };
  A.scrollrooms = function () { var el = document.getElementById('rooms'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };

  /* ---------- flights ---------- */
  var BANDS = [['early', 'Early', '00:00 – 06:00'], ['morning', 'Morning', '06:00 – 12:00'], ['afternoon', 'Afternoon', '12:00 – 18:00'], ['night', 'Night', '18:00 – 24:00']];
  var ALOGO = { BG: '#c8202f', BS: '#1f7a45', VQ: '#1d63b8', FZ: '#d9631c', EK: '#a3162a' };
  var DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function bandOf(dep) { var h = parseInt(dep.slice(0, 2), 10); return h < 6 ? 'early' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'night'; }
  function isoOf(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function flightsFor(L) { return S.flights.filter(function (x) { return x.from === L.from && x.to === L.to && TE.liveSellers(x).length; }); }
  function hasFree(x) { return TE.liveSellers(x).some(function (s) { return s.pol === 'free'; }); }
  function maxOff(x) { return Math.max.apply(null, TE.liveSellers(x).map(function (s) { return s.off || 0; })); }
  function flightFiltered(L) {
    var f = S.f.f, all = flightsFor(L), air = Object.keys(f.air).filter(function (k) { return f.air[k]; }), tm = Object.keys(f.time).filter(function (k) { return f.time[k]; });
    var list = all.filter(function (x) { return (!air.length || air.indexOf(x.code) >= 0) && (!tm.length || tm.indexOf(bandOf(x.dep)) >= 0) && (!f.free || hasFree(x)) && (!f.offer || maxOff(x) > 0); });
    var lo = all.length ? Math.min.apply(null, all.map(TE.minPrice)) : 1, fa = all.length ? Math.min.apply(null, all.map(function (x) { return mins(x.dur); })) : 1;
    function score(x) { return TE.minPrice(x) / lo + mins(x.dur) / fa; }
    list.sort(function (a, b) { return f.sort === 'fast' ? mins(a.dur) - mins(b.dur) || TE.minPrice(a) - TE.minPrice(b) : f.sort === 'cheap' ? TE.minPrice(a) - TE.minPrice(b) : score(a) - score(b); });
    return list;
  }
  function offTag(s) { return s && s.off ? '<span class="tag off">' + TE.ic('disc') + s.off + '% off</span>' : ''; }
  function strike(v, s) { return s && s.off ? '<span class="was">' + tk(v) + '</span>' : ''; }
  function legCard(x, L, multi, picked) {
    var live = TE.liveSellers(x), best = TE.minPrice(x), open = S.open[x.id], rows = '', offMax = maxOff(x);
    if (open && !multi) {
      var fare = S.rtype2();
      rows = '<div class="rates"><div class="rates-h"><b>Book with</b><div class="seg-ctl" role="group" aria-label="Fare">' + ['saver', 'flex'].map(function (k) { return '<button data-a="fare" data-k="' + k + '" aria-pressed="' + (fare === k) + '">' + (k === 'flex' ? 'Flexible' : 'Saver') + '</button>'; }).join('') + '</div></div>' +
        live.slice().sort(function (a, b) { return TE.px(a) - TE.px(b); }).map(function (s) {
          var pr = Math.round(TE.px(s) * TE.FARE[fare].mult), pol = fare === 'flex' ? 'free' : s.pol;
          return '<div class="drate"><div>' + ag(s.a) + ' ' + offTag(s) + '</div><div>' + polTag(pol) + '</div><div class="pr">' + strike(Math.round(s.price * TE.FARE[fare].mult), s) + '<b>' + tk(pr) + '</b></div><button class="btn sm" data-a="choose" data-kind="flight" data-id="' + x.id + '" data-ag="' + s.a + '" data-fare="' + fare + '">Book</button></div>';
        }).join('') + '</div>';
    }
    var action = multi ? '<button class="btn sm" data-a="pickleg" data-id="' + x.id + '">Select</button>' : '<button class="btn sm' + (open ? ' line' : '') + '" data-a="fopen" data-id="' + x.id + '">' + (open ? 'Close' : 'Select') + '</button>';
    return '<article class="card flight' + (picked ? ' picked' : '') + '"><div class="fr"><div class="fa"><span class="alogo" style="background:' + (ALOGO[x.code] || '#44546a') + '">' + esc(x.code) + '</span><div><b>' + esc(D.AIRLINE[x.code] || x.code) + '</b><span class="small muted">' + esc(x.no) + ' · ' + esc(x.aircraft) + '</span></div></div>' +
      '<div class="fl"><div><div class="t">' + x.dep + '</div><div class="ap">' + x.from.toUpperCase() + '</div></div><div class="line"><span>' + x.dur + '</span><i></i><span class="ns">Non-stop</span></div><div><div class="t">' + x.arr + (x.plus ? '<sup class="small">+' + x.plus + '</sup>' : '') + '</div><div class="ap">' + x.to.toUpperCase() + '</div></div></div>' +
      '<div class="fp">' + (offMax ? '<span class="tag off">' + TE.ic('disc') + 'Save ' + offMax + '%</span>' : '') + '<div class="price-big">' + tk(best) + '</div><div class="small muted">per person</div>' + action + '</div></div>' +
      '<div class="ff"><span>' + live.length + ' agenc' + (live.length > 1 ? 'ies' : 'y') + '</span><span>Baggage ' + esc(x.bags) + '</span>' + (hasFree(x) ? '<span class="good">Free cancellation available</span>' : '') + '</div>' + rows + '</article>';
  }
  function legTabs(Ls, i) {
    return '<div class="legtabs">' + Ls.map(function (l, k) {
      var pk = S.fl.picks[k] ? TE.flight(S.fl.picks[k]) : null, on = k === i, can = !on && (pk || k < i);
      return '<' + (can ? 'button data-a="legi" data-i="' + k + '"' : 'div') + ' class="legtab' + (on ? ' on' : '') + (pk ? ' done' : '') + '"><span class="n">' + (pk ? '✓' : k + 1) + '</span><span><b>' + l.from.toUpperCase() + ' to ' + l.to.toUpperCase() + '</b><small>' + TE.dshort(l.date) + (pk ? ' · ' + esc(pk.no) + ', ' + pk.dep + '. Change' : '') + '</small></span></' + (can ? 'button' : 'div') + '>';
    }).join('') + '</div>';
  }
  function dateStrip(Ls, i, L, cheapest) {
    var base = new Date(L.date + 'T00:00:00'), today = new Date(); today.setHours(0, 0, 0, 0);
    var min = i > 0 ? Ls[i - 1].date : isoOf(today), cells = '', k, d, v;
    for (k = -3; k <= 3; k += 1) {
      d = new Date(base); d.setDate(base.getDate() + k); v = isoOf(d);
      cells += '<button data-a="fdate" data-d="' + v + '" aria-pressed="' + (k === 0) + '"' + (v < min ? ' disabled' : '') + '>' + DOWS[d.getDay()] + ', ' + d.getDate() + ' ' + MONS[d.getMonth()] + '<small>' + (k === 0 && cheapest ? tk(cheapest) : 'View') + '</small></button>';
    }
    var prev = new Date(base); prev.setDate(base.getDate() - 1); var next = new Date(base); next.setDate(base.getDate() + 1);
    return '<div class="card dstrip"><button class="arr" data-a="fdate" data-d="' + isoOf(prev) + '" aria-label="Previous day"' + (isoOf(prev) < min ? ' disabled' : '') + '>‹</button>' + cells + '<button class="arr" data-a="fdate" data-d="' + isoOf(next) + '" aria-label="Next day">›</button></div>';
  }
  function chkp(group, key, label, on, price) { return '<label><input type="checkbox" data-a="chk" data-g="' + group + '" data-k="' + esc(key) + '" ' + (on ? 'checked' : '') + '> <span>' + esc(label) + '</span>' + (price ? '<em>' + price + '</em>' : '') + '</label>'; }
  function flightSide(all) {
    var f = S.f.f, air = {};
    all.forEach(function (x) { var p = TE.minPrice(x); if (!air[x.code] || p < air[x.code]) { air[x.code] = p; } });
    return '<aside class="filters card' + (S.fl.showf ? ' fopen' : '') + '"><div class="grp fhead"><b>Filters</b><button class="link" data-a="freset">Reset all</button></div>' +
      '<div class="grp"><h4>Departure time</h4><div class="tband">' + BANDS.map(function (b) { return '<button data-a="ftime" data-k="' + b[0] + '" aria-pressed="' + !!f.time[b[0]] + '">' + b[1] + '<small>' + b[2] + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="grp"><h4>Airlines</h4><div class="checks">' + Object.keys(air).sort().map(function (c) { return chkp('fa', c, D.AIRLINE[c] || c, f.air[c], tk(air[c])); }).join('') + '</div></div>' +
      '<div class="grp"><h4>Fares</h4><div class="checks">' + chkp('ff', 'free', 'Free cancellation', f.free) + chkp('fo', 'offer', 'Offers only', f.offer) + '</div></div></aside>';
  }
  function hotelStrip(L) {
    var hs = S.hotels.filter(function (h) { return h.dest === L.to && TE.liveSellers(h).length; });
    if (!hs.length) { return ''; }
    hs.sort(function (a, b) { return TE.minPrice(a) - TE.minPrice(b); });
    return '<div class="card fpromo">' + TE.photo(hs[0].tone, hs[0].id, '') + '<div><b>Need a place to stay in ' + esc(D.DEST[L.to].name) + '?</b><div class="small muted">Hotels from ' + tk(TE.minPrice(hs[0])) + ' per night, from agencies you can compare.</div></div><button class="btn line sm" data-a="hotelsin" data-d="' + L.to + '">See hotels</button></div>';
  }
  V.flights = function () {
    var f = S.f.f, Ls = legsDef(), multi = Ls.length > 1, i = multi ? Math.min(S.fl.i, Ls.length) : 0, L = Ls[Math.min(i, Ls.length - 1)], main;
    if (multi && i === Ls.length) {
      var picks = S.fl.picks.map(TE.flight), fare = S.rtype2(), rank = { free: 0, mid: 1, none: 2 };
      var ags = S.agencies.filter(function (a) { return a.status === 'Active' && picks.every(function (fe) { var s = TE.sellerOf(fe, a.id); return s && s.on; }); });
      var rows = ags.map(function (a) {
        var tot = 0, worst = 'free', anyOff = 0;
        picks.forEach(function (fe) { var s = TE.sellerOf(fe, a.id); tot += Math.round(TE.px(s) * TE.FARE[fare].mult); var pl = fare === 'flex' ? 'free' : s.pol; if (rank[pl] > rank[worst]) { worst = pl; } anyOff = Math.max(anyOff, s.off || 0); });
        return { a: a, tot: tot, pol: worst, off: anyOff };
      }).sort(function (x, y) { return x.tot - y.tot; });
      main = legTabs(Ls, i) + '<div class="listhead"><h2>Choose where to book</h2></div><div class="card"><div class="rates-h" style="border-top:0"><span class="muted small">Total per person for all ' + Ls.length + ' flights</span><div class="seg-ctl" role="group" aria-label="Fare">' + ['saver', 'flex'].map(function (k) { return '<button data-a="fare" data-k="' + k + '" aria-pressed="' + (fare === k) + '">' + (k === 'flex' ? 'Flexible' : 'Saver') + '</button>'; }).join('') + '</div></div>' +
        (rows.map(function (r) { return '<div class="drate"><div>' + ag(r.a.id) + ' ' + (r.off ? '<span class="tag off">Offer</span>' : '') + '</div><div>' + polTag(r.pol) + '</div><div class="pr"><b>' + tk(r.tot) + '</b></div><button class="btn sm" data-a="choosecombo" data-ag="' + r.a.id + '" data-fare="' + fare + '">Book</button></div>'; }).join('') || '<div class="pad muted">No agency sells all of these flights. Change one of them.</div>') + '</div>';
      return sumbar('flights') + '<div class="wrap narrow" style="padding-top:20px;padding-bottom:50px">' + main + '</div>';
    }
    var list = flightFiltered(L), all = flightsFor(L), cheapest = all.length ? Math.min.apply(null, all.map(TE.minPrice)) : 0, fastest = all.length ? all.slice().sort(function (a, b) { return mins(a.dur) - mins(b.dur); })[0] : null;
    var title = multi ? (S.q.trip === 'rt' ? (i === 0 ? 'Choose your flight to ' + D.DEST[L.to].name : 'Choose your flight back to ' + D.DEST[L.to].name) : 'Flight ' + (i + 1) + ' of ' + Ls.length + ': ' + D.DEST[L.from].name + ' to ' + D.DEST[L.to].name) : D.DEST[L.from].name + ' to ' + D.DEST[L.to].name;
        var recTop = all.length ? (function () { var s = f.sort; f.sort = 'rec'; var r = flightFiltered(L); f.sort = s; return r[0] ? TE.minPrice(r[0]) : 0; })() : 0;
    var tabs = '<div class="card ftabs" role="group" aria-label="Sort">' + [['rec', 'Recommended', recTop ? tk(recTop) : ''], ['cheap', 'Cheapest', cheapest ? tk(cheapest) : ''], ['fast', 'Fastest', fastest ? fastest.dur : '']].map(function (x) { return '<button data-a="fsort" data-k="' + x[0] + '" aria-pressed="' + (f.sort === x[0]) + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></button>'; }).join('') + '</div>';
    var cards = list.map(function (x, n) { return legCard(x, L, multi, S.fl.picks[i] === x.id) + (n === 2 && (!multi || i === 0) && L.to !== 'dac' && HOTEL_DEST.indexOf(L.to) >= 0 ? hotelStrip(L) : ''); }).join('') ||
      '<div class="card pad"><b>' + (all.length ? 'No flights match these filters.' : 'There are no flights listed on this route yet.') + '</b><p class="muted small" style="margin:6px 0 12px">' + (all.length ? 'Remove a filter to see more flights.' : 'Try Dhaka to Cox\'s Bazar, Chittagong, Sylhet, Kolkata or Dubai.') + '</p>' + (all.length ? '<button class="btn line sm" data-a="freset">Reset filters</button>' : '') + '</div>';
    main = (multi ? legTabs(Ls, i) : '') + '<button class="btn line sm fbtn" data-a="ftoggle">' + (S.fl.showf ? 'Hide filters' : 'Filters') + '</button>' + dateStrip(Ls, i, L, cheapest) + (TE.routeMap ? TE.routeMap(L.from, L.to) : '') + '<div class="listhead"><h2>' + esc(title) + '</h2><span class="muted small">' + list.length + ' of ' + all.length + ' flight' + (all.length === 1 ? '' : 's') + '</span></div>' + tabs + cards;
    return sumbar('flights') + '<div class="wrap"><div class="cols fcols">' + flightSide(all) + '<div>' + main + '</div></div><div style="height:50px"></div></div>';
  };
  S.rtype2 = function () { return S.fareSel || 'saver'; };

  /* ---------- holiday packages ---------- */
  V.holidays = function () {
    var f = S.f.p, dest = PACK_DEST.indexOf(S.q.to) < 0 ? null : S.q.to;
    var list = S.packs.filter(function (p) { return (!dest || p.dest === dest) && TE.liveSellers(p).length; }); if (!list.length) { list = S.packs.filter(function (p) { return TE.liveSellers(p).length; }); }
    list.sort(function (a, b) { return f.sort === 'days' ? a.days - b.days : TE.minPrice(a) - TE.minPrice(b); });
    var cards = list.map(function (p) {
      var live = TE.liveSellers(p);
      return '<article class="card hcard">' + TE.photo(p.tone, p.id, '', '<span class="badge tag">' + p.days + ' days</span>') + '<div class="mid"><h3>' + esc(p.name) + '</h3><div class="small muted">' + TE.ic('pin') + esc(D.DEST[p.dest].name) + '</div><p class="small">' + esc(p.hl) + '</p><div class="chips">' + p.inc.slice(0, 4).map(function (i) { return '<span>' + TE.ic('check') + esc(i) + '</span>'; }).join('') + '</div></div><div class="buy"><span class="small muted">' + live.length + ' ' + t('agencies_n', 'agencies') + '</span><div><div class="small muted">' + t('from_price', 'from') + '</div><div class="price-big">' + tk(TE.minPrice(p)) + '</div><div class="small muted">' + t('per_person', 'per person') + '</div></div><button class="btn" data-a="openpack" data-id="' + p.id + '">View package</button></div></article>';
    }).join('');
    return sumbar('holidays') + '<div class="wrap"><div style="padding-top:20px"><div class="listhead"><h2>Holiday packages' + (dest ? ' in ' + esc(D.DEST[dest].name) : '') + '</h2><label class="row small nowrap">' + t('sort', 'Sort by') + ' <select class="in" style="width:auto" data-bind="f.p.sort" data-re><option value="price">Lowest price</option><option value="days"' + (f.sort === 'days' ? ' selected' : '') + '>Shortest trip</option></select></label></div>' + cards + '</div><div style="height:50px"></div></div>';
  };
  function pgImgs(p) { return (D.GALLERY && D.GALLERY[p.id]) || [[p.id, p.name]]; }
  function lbHtml(p, i) {
    var L = pgImgs(p), n = L.length;
    return '<div class="lb"><div class="lbtop"><div><b>' + esc(p.name) + '</b><span class="small muted"> · ' + (i + 1) + ' of ' + n + '</span></div><button class="btn line sm" data-a="closemodal">Close</button></div>' +
      '<div class="lbimg">' + TE.photo(p.tone, L[i][0], '') + (n > 1 ? '<button class="lbn prev" data-a="pgnav" data-d="-1" aria-label="Previous photo">‹</button><button class="lbn next" data-a="pgnav" data-d="1" aria-label="Next photo">›</button>' : '') + '</div>' +
      '<p class="lbcap">' + esc(L[i][1]) + '</p><div class="lbth">' + L.map(function (x, k) { return '<button class="' + (k === i ? 'on' : '') + '" data-a="pgal" data-i="' + k + '" aria-label="Photo ' + (k + 1) + '">' + TE.photo(p.tone, x[0], '') + '</button>'; }).join('') + '</div></div>';
  }
  V.holiday = function () {
    var p = TE.pack(S.view.pack), live = TE.liveSellers(p).sort(function (a, b) { return a.price - b.price; }), best = live.length ? live[0].price : 0;
    var L = pgImgs(p), n = L.length, top = L.slice(0, 5);
    var mos = '<div class="pmos g' + Math.min(n, 5) + '" id="pgal">' + top.map(function (x, k) { return '<button class="pt" data-a="pgal" data-i="' + k + '" aria-label="' + esc(x[1]) + '">' + TE.photo(p.tone, x[0], '') + '</button>'; }).join('') + '<button class="btn sm pall" data-a="pgal" data-i="0">' + TE.ic('size') + 'See all ' + n + ' photos</button></div>';
    var freeOk = live.some(function (x) { return x.pol === 'free'; }), dn = D.DEST[p.dest].name, nights = Math.max(p.days - 1, 0);
    var hd = '<div class="phead"><div><h1>' + esc(p.name) + '</h1><div class="small" style="margin-top:4px">' + TE.ic('pin') + esc(dn) + ' · ' + p.days + ' days' + (nights ? ', ' + nights + ' night' + (nights > 1 ? 's' : '') : '') + '</div></div>' +
      '<div class="pprice"><div class="small muted">Package price</div><div><span class="price-big">' + tk(best) + '</span><span class="small muted"> /person</span></div><div class="small muted">Twin share · taxes added at checkout</div><button class="btn" data-a="scrollrooms">Choose your agency</button></div></div>';
    var tabs = '<nav class="ptabs" aria-label="Page sections">' + [['ov', 'Overview'], ['pgal', 'Photos'], ['stay', 'Your stay'], ['loc', 'Location'], ['rooms', 'Agencies'], ['pol', 'Policies']].map(function (t2) { return '<button data-a="jump" data-id="' + t2[0] + '">' + t2[1] + '</button>'; }).join('') + '</nav>';
    var reasons = '<ul class="plist"><li>' + TE.ic('check') + '<span>' + live.length + ' agenc' + (live.length === 1 ? 'y sells' : 'ies sell') + ' this package, so you can compare prices</span></li>' + (freeOk ? '<li>' + TE.ic('check') + '<span>Free cancellation available with some agencies</span></li>' : '') + '</ul>';
    var good = '<ul class="plist"><li>' + TE.ic('clock') + '<span>' + p.days + ' days' + (nights ? ', ' + nights + ' night' + (nights > 1 ? 's' : '') : '') + '</span></li><li>' + TE.ic('user') + '<span>Price is per person, twin share</span></li><li>' + TE.ic('card') + '<span>Pay with bKash, Nagad, card or bank transfer</span></li></ul>';
    var topinc = '<ul class="plist">' + p.inc.map(function (i) { return '<li>' + TE.ic('check') + '<span>' + esc(i) + '</span></li>'; }).join('') + '</ul>';
    var ov = '<section class="dsec" id="ov"><div class="p3c"><div class="card pad"><h3>Top reasons to book</h3>' + reasons + '</div><div class="card pad"><h3>Included</h3>' + topinc + '</div><div class="card pad"><h3>Good to know</h3>' + good + '</div></div><h2 class="sh" style="margin-top:22px">About this package</h2><p class="dtxt">' + esc(p.hl) + '.</p></section>';
        var exc = p.exc.map(function (i) { return '<li>' + TE.ic('info') + '<span>' + esc(i) + '</span></li>'; }).join('');
    var hs = p.stay ? TE.hotel(p.stay) : null, hk = hs ? ((D.HGALLERY && D.HGALLERY[hs.id]) || [[hs.id, '']]).slice(0, 3).map(function (x) { return x[0]; }) : [];
    var stay = hs ? '<section class="dsec" id="stay"><h2 class="sh">Where you will stay</h2><div class="card staycard"><div class="sgal g' + hk.length + '">' + hk.map(function (k) { return TE.photo(hs.tone, k, ''); }).join('') + '</div><div class="sinfo"><div><h3>' + esc(hs.name) + '</h3><div class="row small muted" style="margin:4px 0">' + TE.stars(hs.stars) + '</div><div class="small">' + TE.ic('pin') + esc(hs.addr) + '</div></div><p class="dtxt">' + esc(hs.desc) + '</p><div class="amgrid">' + hs.amen.slice(0, 6).map(function (a) { return '<div class="am">' + TE.ic(TE.AMEN_IC[a] || 'check') + '<span>' + esc(a) + '</span></div>'; }).join('') + '</div><div><button class="btn line sm" data-a="openhotel" data-id="' + hs.id + '">See this hotel</button></div></div></div></section>' : '';
    var days = '<ol class="tline">' + p.it.map(function (d) { return '<li><span class="dn2">' + esc(d[0]) + '</span><div><b>' + esc(d[1]) + '</b><p class="small muted">' + esc(d[2]) + '</p></div></li>'; }).join('') + '</ol>';
    var cards = live.map(function (x, k) {
      return '<div class="card agrow' + (k === 0 ? ' lowest' : '') + '"><div class="agp">' + TE.photo(p.tone, L[0][0], '') + '</div><div class="agn">' + (k === 0 ? '<span class="olow">Lowest price</span>' : '') + '<b>' + esc(TE.agency(x.a).name) + '</b><span class="small muted">' + esc(p.inc.slice(0, 3).join(' · ')) + '</span></div>' +
        '<ul class="ol"><li class="' + (x.pol === 'free' ? 'good' : x.pol === 'none' ? 'bad' : 'warn') + '">' + TE.ic(x.pol === 'none' ? 'info' : 'shield') + esc(D.POLICY[x.pol].label) + '</li>' + (x.left <= 6 ? '<li class="bad">' + TE.ic('clock') + 'Only ' + x.left + ' left at this price</li>' : '') + '</ul>' +
        '<div class="op">' + (x.off ? '<span class="tag off">' + TE.ic('disc') + 'Save ' + x.off + '%</span>' : '') + '<div class="price-big">' + tk(x.price) + '</div><div class="small muted">per person</div></div>' +
        '<button class="btn" data-a="choose" data-kind="package" data-id="' + p.id + '" data-ag="' + x.a + '">Select</button></div>';
    }).join('');
    var pols = ['free', 'mid', 'none'].map(function (k) { return '<li>' + TE.ic('check') + '<span><b>' + esc(D.POLICY[k].label) + '</b>' + (k === 'free' ? ': full refund.' : k === 'mid' ? ': 80% of the price is refunded.' : ': no refund.') + '</span></li>'; }).join('');
    var agNames = live.map(function (x) { return TE.agency(x.a).short; }).join(', ');
    var faq = [
      ['How much does this package cost?', 'Prices start from ' + tk(best) + ' per person, twin share. The final price depends on the agency you book with. Taxes of 5% are added at checkout.'],
      ['What is included?', p.inc.join(', ') + '.'],
      ['What is not included?', p.exc.join(', ') + '.'],
      ['What is the cancellation policy?', 'It depends on the agency. Each price shows its own policy before you book: free cancellation, an 80% refund, or non-refundable.'],
      ['Which agencies sell this package?', agNames + (live.length > 1 ? ' sell' : ' sells') + ' it. You can compare their prices in the list above.']
    ];
    var faqh = faq.map(function (f) { return '<details class="faq"><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('');
    var sim = S.packs.filter(function (x) { return x.id !== p.id && TE.liveSellers(x).length; }).slice(0, 3).map(function (x) {
      var s0 = TE.liveSellers(x).slice().sort(function (a, b) { return a.price - b.price; })[0];
      return '<button class="card deal" data-a="openpack" data-id="' + x.id + '">' + TE.photo(x.tone, x.id, '', s0.off ? TE.disc(s0.off) : '') + '<div class="body"><span class="l1">' + esc(D.DEST[x.dest].name) + '</span><b class="dn">' + esc(x.name) + '</b><span class="l3">' + x.days + ' days</span><div class="l4"><span class="small muted">from</span> <b>' + tk(s0.price) + '</b> <span class="small muted">per person</span></div></div></button>';
    }).join('');
    return sumbar('holidays') + '<div class="wrap"><div class="crumb"><button class="link" data-a="nav" data-to="holidays">Holiday packages</button> › ' + esc(p.name) + '</div>' + hd + mos + tabs + ov +
      stay + 
      (TE.destMap ? TE.destMap(p) : '') +
      '<section class="dsec" id="rooms"><h2 class="sh">Choose your agency</h2>' + cards + '</section>' +
      '<section class="dsec" id="pol"><h2 class="sh">Policies</h2><div class="pgrid"><div class="card pad"><h3>Cancellation</h3><ul class="plist">' + pols + '</ul></div><div class="card pad"><h3>Not included</h3><ul class="plist">' + exc + '</ul></div></div></section>' +
      '<section class="dsec"><h2 class="sh">You might be wondering</h2><div class="card faqs">' + faqh + '</div></section>' +
      (sim ? '<section class="dsec"><h2 class="sh">More holiday packages</h2><div class="g4 g3">' + sim + '</div></section>' : '') + '<div style="height:50px"></div></div>';
  };

  /* ---------- actions ---------- */
  A.tab = function (d) { S.q.tab = d.tab; if (d.tab === 'flights' && FLY_TO.indexOf(S.q.to) < 0) { S.q.to = 'cxb'; } if (d.tab === 'hotels' && HOTEL_DEST.indexOf(S.q.to) < 0) { S.q.to = 'cxb'; } TE.render(true); };
  A.search = function () {
    var q = S.q; if (q.checkout <= q.checkin) { var d = new Date(q.checkin + 'T00:00:00'); d.setDate(d.getDate() + 1); q.checkout = d.toISOString().slice(0, 10); }
    if (q.ret < q.date) { q.ret = q.date; }
    S.open = {}; S.more = {}; S.fl = { i: 0, picks: [] }; TE.go(q.tab === 'hotels' ? 'hotels' : q.tab === 'flights' ? 'flights' : 'holidays');
  };
  A.trip = function (d) { S.q.trip = d.k; TE.render(true); };
  A.addleg = function () { var l = S.q.legs[S.q.legs.length - 1], dt = new Date(l.date + 'T00:00:00'); dt.setDate(dt.getDate() + 3); S.q.legs.push({ from: l.to, to: l.to === 'dac' ? 'cgp' : 'dac', date: dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2) }); TE.render(true); };
  A.rmleg = function (d) { S.q.legs.splice(Number(d.i), 1); TE.render(true); };
  A.legi = function (d) { S.fl.i = Number(d.i); TE.render(true); window.scrollTo(0, 0); };
  A.pickleg = function (d) { var n = legsDef().length; S.fl.picks[S.fl.i] = d.id; S.fl.i = Math.min(S.fl.i + 1, n); while (S.fl.i < n && S.fl.picks[S.fl.i]) { S.fl.i += 1; } TE.render(true); window.scrollTo(0, 0); };
  A.dest = function (d) {
    var k = d.d, hasH = HOTEL_DEST.indexOf(k) >= 0, hasP = PACK_DEST.indexOf(k) >= 0; S.q.to = k; S.open = {};
    if (hasH) { S.q.tab = 'hotels'; TE.go('hotels'); } else if (hasP) { S.q.tab = 'holidays'; TE.go('holidays'); } else { S.q.tab = 'flights'; TE.go('flights'); }
  };
  A.openhotel = function (d) { S.view.hotel = d.id; S.more = {}; TE.go('hotel'); };
  A.openpack = function (d) { S.view.pack = d.id; TE.go('holiday'); };
  A.rtype = function (d) { S.rtype = d.k; TE.render(true); };
  A.more = function (d) { S.more[d.k] = !S.more[d.k]; TE.render(true); };
  A.fopen = function (d) { S.open[d.id] = !S.open[d.id]; TE.render(true); };
  A.fare = function (d) { S.fareSel = d.k; TE.render(true); };
  A.fsort = function (d) { S.f.f.sort = d.k; TE.render(true); };
  A.ftime = function (d) { S.f.f.time[d.k] = !S.f.f.time[d.k]; TE.render(true); };
  A.ftoggle = function () { S.fl.showf = !S.fl.showf; TE.render(true); };
  A.freset = function () { S.f.f.air = {}; S.f.f.time = {}; S.f.f.free = false; S.f.f.offer = false; TE.render(true); };
  A.fdate = function (d) {
    var q = S.q, i = Math.min(S.fl.i, legsDef().length - 1), v = d.d, j;
    if (q.trip === 'mc') { q.legs[i].date = v; for (j = i + 1; j < q.legs.length; j += 1) { if (q.legs[j].date < v) { q.legs[j].date = v; } } }
    else if (q.trip === 'rt' && i === 1) { q.ret = v; } else { q.date = v; if (q.ret < v) { q.ret = v; } }
    S.open = {}; TE.render(true);
  };
  A.hmax = function (d, e) { S.f.h.max = Number(e.target.value); TE.render(true); };
  A.chk = function (d, e) {
    var on = e.target.checked, g = d.g, k = d.k;
    if (g === 'hs') { S.f.h.stars[k] = on; } else if (g === 'ha') { S.f.h.amen[k] = on; } else if (g === 'fs') { S.f.f.stops[k] = on; } else if (g === 'fa') { S.f.f.air[k] = on; } else if (g === 'ff') { S.f.f.free = on; } else if (g === 'fo') { S.f.f.offer = on; }
    TE.render(true);
  };
  function begin(sel, first) {
    var q = S.q, kind = sel.kind;
    S.sel = sel;
    S.pick = { pax: kind === 'hotel' ? q.guests : q.pax, rooms: kind === 'hotel' ? q.rooms : 1, nights: kind === 'hotel' ? nightsNow() : 1, date: first, checkout: q.checkout };
    S.hold = { until: Date.now() + 10 * 60 * 1000, expired: false }; S.form = null; S.err = ''; S.pay.ref = ''; S.processing = false; S.paying = null;
    TE.go('checkout');
  }
  A.choose = function (d) {
    var q = S.q, kind = d.kind, sel = { kind: kind, id: d.id, a: d.ag, room: Number(d.room || 0), plan: d.plan || 'room', fare: d.fare || 'saver' };
    if (kind === 'flight') { var L0 = legsDef()[0]; sel.legs = [{ fid: d.id, date: L0.date }]; }
    begin(sel, kind === 'hotel' ? q.checkin : kind === 'flight' ? sel.legs[0].date : q.date);
  };
  A.choosecombo = function (d) {
    var Ls = legsDef(), legs = S.fl.picks.map(function (fid, k) { return { fid: fid, date: Ls[k].date }; });
    begin({ kind: 'flight', id: legs[0].fid, a: d.ag, room: 0, plan: 'room', fare: d.fare || 'saver', legs: legs }, legs[0].date);
  };

  /* ---------- offers ---------- */
  V.offers = function () {
    var all = offerItems(), k = S.offk || 'all', n = function (x) { return all.filter(function (o) { return o.k === x; }).length; };
    var tabs = [['all', 'All offers', all.length], ['hotel', 'Hotels', n('hotel')], ['flight', 'Flights', n('flight')], ['package', 'Holiday packages', n('package')]];
    var list = all.filter(function (o) { return k === 'all' || o.k === k; });
    return '<div class="wrap" style="padding-top:26px;padding-bottom:50px"><h1 style="margin-bottom:14px">Travel offers</h1><div class="bo-tabs">' + tabs.map(function (t) { return '<button data-a="offerk" data-k="' + t[0] + '" ' + (k === t[0] ? 'aria-current="true"' : '') + '>' + t[1] + '<i>' + t[2] + '</i></button>'; }).join('') + '</div><div class="g4">' + list.map(offerCard).join('') + '</div></div>';
  };
  TE.A.offerk = function (d) { S.offk = d.k; TE.render(true); };
})();
