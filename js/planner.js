/* Trip planner: bookings pinned on a timeline, your own stops under each day, a map, a budget and notes. */
(function () {
  'use strict';
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, esc = TE.esc, tk = TE.tk, G = TE.guards;
  G.planner = ['traveller'];

  var CATS = [['sight', 'Sights', '#5e35b1'], ['food', 'Food', '#ef6c00'], ['move', 'Getting around', '#0277bd'], ['shop', 'Shopping', '#c2185b'], ['other', 'Other', '#607d8b']];
  function cat(k) { return CATS.filter(function (c) { return c[0] === k; })[0] || CATS[4]; }

  function startDate(b) { return b.legs ? b.legs[0].date : b.date; }
  function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); }
  function tripDays(b) {
    if (b.kind === 'hotel') { return Math.max(1, (b.nights || 1) + 1); }
    if (b.kind === 'package') { return TE.pack(b.eid).days; }
    return Math.max(1, diff(b.legs[0].date, b.legs[b.legs.length - 1].date) + 1);
  }
  function dest(b) { var e = TE.ent(b.kind, b.eid); return b.kind === 'flight' ? (e.to === 'dac' ? e.from : e.to) : e.dest; }
  function photoKey(b) { return b.kind === 'flight' ? 'dest-' + dest(b) : b.eid; }

  /* what the traveller has already booked, placed on the right day */
  function booked(b, n) {
    var out = [], e = TE.ent(b.kind, b.eid);
    if (b.kind === 'flight') {
      b.legs.forEach(function (L, i) {
        var f = TE.flight(L.fid), seats = (L.seats || []).length ? ' · Seats ' + L.seats.join(', ') : '';
        out.push({ day: diff(b.legs[0].date, L.date) + 1, time: f.dep, icon: 'plane', title: f.no + ' · ' + D.DEST[f.from].name + ' to ' + D.DEST[f.to].name, sub: 'Departs ' + f.dep + ', arrives ' + f.arr + ' · ' + f.dur + seats });
      });
    } else if (b.kind === 'hotel') {
      out.push({ day: 1, time: '14:00', icon: 'bed', title: 'Check in at ' + e.name, sub: e.rooms[b.room][0] + ' · ' + b.nights + ' night' + (b.nights > 1 ? 's' : '') });
      out.push({ day: n, time: '12:00', icon: 'bed', title: 'Check out of ' + e.name, sub: e.addr });
    } else {
      out.push({ day: 1, time: '', icon: 'tag', title: e.name + ' starts', sub: e.days + ' days · ' + b.pax + ' traveller' + (b.pax > 1 ? 's' : '') });
      out.push({ day: n, time: '', icon: 'tag', title: e.name + ' ends', sub: '' });
    }
    return out;
  }

  function stopHtml(x, ref, idx) {
    var c = cat(x.cat);
    return '<div class="pl-stop"><span class="pl-dot" style="background:' + c[2] + '" title="' + c[1] + '"></span><div class="pl-time">' + (x.time ? esc(x.time) : '<span class="muted">Any time</span>') + '</div><div class="pl-what"><b>' + esc(x.title) + '</b>' +
      (x.place ? '<div class="small muted">' + TE.ic('pin') + ' ' + esc(x.place) + '</div>' : '') + (x.note ? '<div class="small">' + esc(x.note) + '</div>' : '') + '<div class="small muted">' + c[1] + (x.cost ? ' · ' + tk(x.cost) : '') + '</div></div>' +
      '<div class="pl-act"><button class="pl-ib" data-a="delitem" data-ref="' + ref + '" data-i="' + idx + '" aria-label="Remove ' + esc(x.title) + '">&times;</button></div></div>';
  }

  function form(ref, d) {
    var f = S.pf;
    return '<div class="pl-form"><label class="fld"><span>Place or activity</span><input class="in" data-bind="pf.title" value="' + esc(f.title) + '" placeholder="Where to, or what to do"></label>' +
      '<div class="pl-fr"><label class="fld"><span>Time (optional)</span><input class="in" type="time" data-bind="pf.time" value="' + esc(f.time) + '"></label><label class="fld"><span>Cost in ৳ (optional)</span><input class="in" inputmode="numeric" data-bind="pf.cost" value="' + esc(f.cost) + '" placeholder="0"></label></div>' +
      '<label class="fld"><span>Address or area (optional)</span><input class="in" data-bind="pf.place" value="' + esc(f.place) + '"></label>' +
      '<label class="fld"><span>Note (optional)</span><input class="in" data-bind="pf.note" value="' + esc(f.note) + '"></label>' +
      '<div class="pl-cats">' + CATS.map(function (c) { return '<button type="button" data-a="pcat" data-k="' + c[0] + '" aria-pressed="' + (f.cat === c[0]) + '"><i style="background:' + c[2] + '"></i>' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="row"><button class="btn" data-a="additem" data-ref="' + ref + '" data-day="' + d + '">Add to Day ' + d + '</button><button class="btn line" data-a="padd" data-day="0">Cancel</button></div></div>';
  }

  function seedPlan(b, ref) {
    if (b.kind !== 'flight') { return TE.planDefault(dest(b), tripDays(b)); }
    var n = Math.max(tripDays(b), 3);
    return TE.planDefault(dest(b), n - 1).map(function (x) { x.day += 1; return x; });
  }
  V.planner = function () {
    var conf = S.bookings.filter(function (b) { return b.traveller === (S.uid || 'u1') && b.status === 'Confirmed'; });
    if (!conf.length) { return '<div class="wrap narrow" style="padding-top:40px;padding-bottom:60px"><div class="card pad-l stack"><h2>Trip planner</h2><p class="muted">When a booking is confirmed, it appears here and you can plan each day around it.</p><div><button class="btn" data-a="nav" data-to="hotels">Find a trip</button></div></div></div>'; }
    var ref = S.plannerRef && TE.booking(S.plannerRef) && TE.booking(S.plannerRef).status === 'Confirmed' ? S.plannerRef : conf[0].ref, b = TE.booking(ref), plan = S.plans[ref] = S.plans[ref] || seedPlan(b, ref);
    S.pnotes = S.pnotes || {};
    var n = Math.max(tripDays(b), plan.reduce(function (m, x) { return Math.max(m, x.day); }, 0)), s0 = startDate(b), end = addDays(s0, n - 1), bk = booked(b, tripDays(b)), dst = dest(b);
    var extras = plan.reduce(function (s, x) { return s + (Number(x.cost) || 0); }, 0);

    var sel = conf.length > 1 ? '<div class="pl-sel"><span class="small">Trip</span><select class="in" data-bind="plannerRef" data-re>' + conf.map(function (x) { return '<option value="' + x.ref + '" ' + (x.ref === ref ? 'selected' : '') + '>' + esc(TE.title(x)) + ' · ' + TE.dshort(startDate(x)) + '</option>'; }).join('') + '</select></div>' : '';
    var cover = '<div class="pl-cover">' + TE.photo(TE.tone(b), photoKey(b), 'pl-img') + '<div class="pl-shade"></div><div class="pl-ct"><span class="pl-badge">Confirmed · ' + esc(b.ref) + '</span><h1>' + esc(TE.title(b)) + '</h1><div>' + TE.dshort(s0) + ' to ' + TE.dshort(end) + ' · ' + n + ' day' + (n > 1 ? 's' : '') + ' · ' + bk.length + ' booked · ' + plan.length + ' place' + (plan.length === 1 ? '' : 's') + ' planned</div></div></div>';

    var chips = '<nav class="pl-jump" aria-label="Days">' + Array.apply(null, Array(n)).map(function (_, i) { return '<button data-a="pjump" data-day="' + (i + 1) + '"><b>Day ' + (i + 1) + '</b><span>' + TE.dshort(addDays(s0, i)).replace(/^[A-Za-z]+, /, '') + '</span></button>'; }).join('') + '</nav>';

    var nsamp = plan.filter(function (x) { return x.sample; }).length;
    var note = nsamp ? '<div class="pl-note"><span>A few starter stops are added. Keep or remove them.</span><button class="btn line sm" data-a="pclear" data-ref="' + ref + '">Clear suggestions</button></div>' : '';
    var days = '';
    for (var d = 1; d <= n; d++) {
      var bi = bk.filter(function (x) { return x.day === d; }).sort(function (x, y) { return (x.time || '').localeCompare(y.time || ''); });
      var mine = plan.map(function (x, idx) { return { x: x, idx: idx }; }).filter(function (o) { return o.x.day === d; }).sort(function (p, q) { return (p.x.time || '99:99').localeCompare(q.x.time || '99:99') || p.idx - q.idx; });
      var rowsB = bi.map(function (x) { return '<div class="pl-book"><span class="pl-bic">' + TE.ic(x.icon) + '</span><div class="pl-time">' + (x.time ? esc(x.time) : '') + '</div><div class="pl-what"><b>' + esc(x.title) + '</b>' + (x.sub ? '<div class="small muted">' + esc(x.sub) + '</div>' : '') + '</div><span class="tag good">Booked</span></div>'; }).join('');
      var rowsM = mine.map(function (o) { return stopHtml(o.x, ref, o.idx); }).join('');
      var empty = (!bi.length && !mine.length) ? '<div class="pl-empty">Nothing planned for this day yet.</div>' : '';
      days += '<section class="pl-day" id="pday' + d + '"><div class="pl-dh"><div><h2>Day ' + d + '</h2><span class="muted">' + TE.dshort(addDays(s0, d - 1)) + '</span></div><span class="small muted">' + (bi.length + mine.length) + ' item' + (bi.length + mine.length === 1 ? '' : 's') + '</span></div>' + rowsB + rowsM + empty +
        (S.padd === d ? form(ref, d) : '<button class="pl-add" data-a="padd" data-day="' + d + '">+ Add a place or activity</button>') + '</section>';
    }

    var mapq = encodeURIComponent(D.DEST[dst].name + ', Bangladesh');
    var f0 = b.kind === 'flight' ? TE.flight(b.legs[0].fid) : null, mapHtml = f0 ? TE.routeMap(f0.from, f0.to) : '<div class="card pl-map"><div class="pl-mapbox">' + (TE.cityMapSvg ? TE.cityMapSvg(dst, 420, 240) : '') + '</div><div class="pl-mapbar"><b>' + esc(D.DEST[dst].name) + '</b><a class="btn line sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + mapq + '">Open in Google Maps</a></div></div>';
    var side = '<aside class="pl-side">' + mapHtml +
      '<div class="card pl-sum"><h3>Trip budget</h3><div class="sl"><span>Booked and paid</span><span>' + tk(b.total) + '</span></div><div class="sl"><span>Planned extras (' + plan.filter(function (x) { return Number(x.cost) > 0; }).length + ')</span><span>' + tk(extras) + '</span></div><div class="sl tot"><span>Total</span><span>' + tk(b.total + extras) + '</span></div></div>' +
      '<div class="card pl-sum"><h3>Notes</h3><textarea class="in" rows="5" data-bind="pnotes.' + ref + '" placeholder="Write your notes here">' + esc((S.pnotes && S.pnotes[ref]) || '') + '</textarea></div></aside>';

    return '<div class="wrap pl-wrap">' + sel + cover + chips + '<div class="pl-cols"><div class="pl-main">' + note + days + '</div>' + side + '</div></div>';
  };

  S.pf = { time: '', title: '', place: '', cost: '', note: '', cat: 'sight' }; S.padd = 0; S.pnotes = S.pnotes || {};
  A.plan = function (d) { S.plannerRef = d.ref; S.padd = 0; TE.go('planner'); };
  A.padd = function (d) { S.padd = Number(d.day); if (S.padd) { S.pf = { time: '', title: '', place: '', cost: '', note: '', cat: 'sight' }; } TE.render(true); };
  A.pcat = function (d) { S.pf.cat = d.k; TE.render(true); };
  A.pjump = function (d) { var el = document.getElementById('pday' + d.day); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  A.additem = function (d) {
    var f = S.pf; if (!f.title.trim()) { TE.toast('Write what you plan to do'); return; }
    var cost = parseInt(String(f.cost).replace(/[^0-9]/g, ''), 10) || 0;
    (S.plans[d.ref] = S.plans[d.ref] || []).push({ day: Number(d.day) || 1, time: f.time || '', title: f.title.trim(), place: f.place.trim(), note: f.note.trim(), cat: f.cat, cost: cost }); S.padd = 0; TE.render(true);
  };
  A.pclear = function (d) { S.plans[d.ref] = S.plans[d.ref].filter(function (x) { return !x.sample; }); TE.render(true); TE.toast('Suggestions cleared'); };
  A.delitem = function (d) { S.plans[d.ref].splice(Number(d.i), 1); TE.render(true); };
})();
