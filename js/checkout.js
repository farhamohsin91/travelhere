/* Checkout, payment, confirmation, my trips, planner, support, login. */
(function () {
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, t = TE.t, esc = TE.esc, tk = TE.tk, G = TE.guards;
  G.checkout = G.payment = G.confirmation = G.mytrips = G.planner = ['traveller'];
  var TODAY = '2026-12-02';

  function routeOf(b) {
    var L = b.legs, f0 = TE.flight(L[0].fid), f1 = TE.flight(L[L.length - 1].fid);
    if (L.length === 1) { return D.DEST[f0.from].name + ' to ' + D.DEST[f0.to].name + ' · ' + f0.no; }
    if (L.length === 2 && f0.from === f1.to && f0.to === f1.from) { return D.DEST[f0.from].name + ' ⇄ ' + D.DEST[f0.to].name + ' · round trip'; }
    return L.map(function (x) { return D.DEST[TE.flight(x.fid).from].name; }).concat([D.DEST[f1.to].name]).join(' → ');
  }
  TE.title = function (b) {
    var e = TE.ent(b.kind, b.eid);
    if (b.kind === 'flight') { return routeOf(b); }
    return e.name;
  };
  TE.tone = function (b) { var e = TE.ent(b.kind, b.eid); if (b.kind === 'flight') { var k = e.to === 'dac' ? e.from : e.to; return D.DEST[k].tone; } return e.tone; };
  function sub(b) {
    var e = TE.ent(b.kind, b.eid);
    if (b.kind === 'hotel') { return TE.dt(b.date) + ' · ' + b.nights + ' night' + (b.nights > 1 ? 's' : '') + ' · ' + e.rooms[b.room][0]; }
    if (b.kind === 'flight') { var n = b.legs.length, pax = b.pax + ' traveller' + (b.pax > 1 ? 's' : ''); return n === 1 ? TE.dshort(b.date) + ' · ' + e.dep + ' → ' + e.arr + ' · ' + pax : TE.dshort(b.legs[0].date) + ' – ' + TE.dshort(b.legs[n - 1].date) + ' · ' + n + ' flights · ' + pax; }
    return TE.dt(b.date) + ' · ' + e.days + ' days · ' + b.pax + ' traveller' + (b.pax > 1 ? 's' : '');
  }
  TE.sub = sub;
  function holdBox(big) {
    if (!S.hold) { return ''; }
    if (S.hold.expired || S.hold.until <= Date.now()) { S.hold.expired = true; return '<div class="hold exp"><span>Your price hold has ended</span><button class="btn sm" data-a="nav" data-to="home">Search again</button></div>'; }
    var left = Math.max(0, S.hold.until - Date.now());
    if (big) { return '<div class="hold payhold">' + TE.ic('clock') + '<span>Complete your payment in <b id="holdt">' + Math.floor(left / 60000) + ':' + ('0' + Math.floor(left / 1000) % 60).slice(-2) + '</b></span></div>'; }
    return '<div class="hold"><span>' + TE.ic('clock') + ' Price held for</span><span id="holdt">' + Math.floor(left / 60000) + ':' + ('0' + Math.floor(left / 1000) % 60).slice(-2) + '</span></div>';
  }
  function photoKey(sel, e) {
    if (sel.kind === 'flight') { var f0 = TE.flight(sel.legs[sel.legs.length - 1].fid), k = f0.to === 'dac' ? TE.flight(sel.legs[0].fid).to : f0.to; return 'dest-' + k; }
    if (sel.kind === 'hotel' && D.IMAGES.indexOf(e.id + '-2') >= 0) { return e.id + '-2'; }
    return e.id;
  }
  function paySummary() {
    var sel = S.sel, e = TE.ent(sel.kind, sel.id), q = TE.quote(sel, S.pick), ln = q.lines.map(function (l) { return '<div class="sl"><span>' + esc(l[0]) + '</span><span>' + tk(l[1]) + '</span></div>'; }).join(''), name, rows;
    if (sel.kind === 'hotel') { name = e.name; rows = '<div class="kv"><span>Check-in</span><b>' + TE.dshort(S.pick.date) + '</b></div><div class="kv"><span>Check-out</span><b>' + TE.dshort(S.pick.checkout) + '</b></div>'; }
    else if (sel.kind === 'flight') { name = routeOf({ legs: sel.legs }); rows = sel.legs.map(function (L) { var f = TE.flight(L.fid); return '<div class="kv"><span>' + esc(f.no) + '</span><b>' + TE.dshort(L.date) + ', ' + f.dep + '</b></div>'; }).join(''); }
    else { name = e.name; rows = '<div class="kv"><span>Starts</span><b>' + TE.dshort(S.pick.date) + '</b></div><div class="kv"><span>Duration</span><b>' + e.days + ' days</b></div>'; }
    return '<aside class="co-sum co-psum"><div class="card co-box co-stat"><div class="sl"><span>Payment status</span><span class="pill-need">Need payment</span></div></div>' +
      '<div class="card co-box"><h4>Price detail</h4>' + ln + '<div class="sl"><span>' + t('taxes', 'Taxes and fees') + ' (5%)</span><span>' + tk(q.tax) + '</span></div><div class="sl tot"><span>Amount to pay</span><span>' + tk(q.total) + '</span></div></div>' +
      '<div class="card co-box"><h4>' + (sel.kind === 'flight' ? 'Flight summary' : sel.kind === 'hotel' ? 'Property summary' : 'Package summary') + '</h4><div class="small" style="font-weight:700;margin-bottom:6px">' + esc(name) + '</div>' + rows + '</div></aside>';
  }
  function summary(showPhoto, paying) {
    if (paying) { return paySummary(); }
    var sel = S.sel, e = TE.ent(sel.kind, sel.id), q = TE.quote(sel, S.pick), P = D.POLICY[q.pol], tone = sel.kind === 'flight' ? D.DEST[(TE.flight(sel.legs[sel.legs.length - 1].fid).to)].tone : e.tone;
    var ln = q.lines.map(function (l) { return '<div class="sl"><span>' + esc(l[0]) + '</span><span>' + tk(l[1]) + '</span></div>'; }).join('');
    var cinfo = TE.cancelCalc(sel.kind, sel.kind === 'flight' ? sel.legs[0].date : S.pick.date, sel.kind === 'flight' ? TE.flight(sel.legs[0].fid).dep : null, q.pol, q.total, true, '');
    var head = '', rows = '';
    if (sel.kind === 'hotel') {
      head = '<h3>' + esc(e.name) + '</h3><div class="small">' + TE.stars(e.stars) + '</div><div class="small muted">' + esc(e.addr) + '</div>';
      rows = '<div class="kv"><span>Check-in</span><b>' + TE.dshort(S.pick.date) + '</b></div><div class="kv"><span>Check-out</span><b>' + TE.dshort(S.pick.checkout) + '</b></div><div class="kv"><span>Stay</span><b>' + S.pick.nights + ' night' + (S.pick.nights > 1 ? 's' : '') + ', ' + S.pick.rooms + ' room' + (S.pick.rooms > 1 ? 's' : '') + '</b></div><div class="kv"><span>Room</span><b>' + esc(e.rooms[sel.room][0]) + '</b></div><div class="kv"><span>Meals</span><b>' + esc(TE.PLAN[sel.plan].name) + '</b></div>';
    } else if (sel.kind === 'flight') {
      head = '<h3>' + esc(routeOf({ legs: sel.legs })) + '</h3><div class="small muted">' + esc(TE.FARE[sel.fare].name) + ' fare · ' + e.bags + ' bag per flight · ' + S.pick.pax + ' traveller' + (S.pick.pax > 1 ? 's' : '') + '</div>';
      rows = sel.legs.map(function (L) { var f = TE.flight(L.fid); return '<div class="colleg"><b>' + esc(D.DEST[f.from].name) + ' to ' + esc(D.DEST[f.to].name) + '</b><span class="small muted">' + esc(f.no) + ' · ' + TE.dshort(L.date) + ' · ' + f.dep + ' to ' + f.arr + '</span></div>'; }).join('');
    } else {
      head = '<h3>' + esc(e.name) + '</h3><div class="small muted">' + esc(D.DEST[e.dest].name) + ' · ' + e.days + ' days</div>';
      rows = '<div class="kv"><span>Starts</span><b>' + TE.dshort(S.pick.date) + '</b></div><div class="kv"><span>Travellers</span><b>' + S.pick.pax + ' (twin share)</b></div>' + (e.stay ? '<div class="kv"><span>Stay</span><b>' + esc(TE.hotel(e.stay).name) + '</b></div>' : '');
    }
    return '<aside class="co-sum">' + (paying ? '<div class="card co-box co-stat"><div class="sl"><span>Payment status</span><span class="pill-need">Need payment</span></div><div class="sl"><span>Payment currency</span><span>BDT, Bangladeshi taka</span></div></div>' : '') + '<div class="card co-prop">' + (showPhoto === false ? '' : '<div class="co-ph">' + TE.photo(tone, photoKey(sel, e), '') + '</div>') + '<div class="co-pi">' + head + '<div class="small" style="margin-top:6px">Sold by <b>' + esc(TE.agency(sel.a).name) + '</b></div></div></div>' +
      '<div class="card co-box"><h4>Your booking</h4>' + rows + '<button class="link small" data-a="back">Change your selection</button></div>' +
      '<div class="card co-box"><h4>Price summary</h4>' + ln + '<div class="sl"><span>' + t('taxes', 'Taxes and fees') + ' (5%)</span><span>' + tk(q.tax) + '</span></div><div class="sl tot"><span>' + t('total', 'Total') + '</span><span>' + tk(q.total) + '</span></div><div class="small muted">Prices are in Bangladeshi taka (৳).</div></div>' +
      '<div class="card co-box"><h4>Cancellation</h4><div class="ctext ' + (q.pol === 'free' ? 'good' : q.pol === 'none' ? 'bad' : 'warn') + '">' + TE.ic(q.pol === 'none' ? 'info' : 'shield') + '<span>' + esc(cinfo.text) + '</span></div></div></aside>';
  }
  function pageHead(title, note) {
    return '<div class="co-head"><div><h1>' + title + '</h1>' + (note ? '<p class="muted">' + note + '</p>' : '') + '</div>' + holdBox() + '</div>';
  }
  function guard() {
    if (!S.sel) { return '<div class="wrap" style="padding-top:60px;padding-bottom:60px"><div class="card pad-l stack" style="max-width:520px"><h2>Nothing selected yet</h2><p class="muted">Search for a hotel, flight or package and pick an agency to start a booking.</p><div><button class="btn" data-a="nav" data-to="home">Start a search</button></div></div></div>'; }
    return '';
  }
  function initForm() {
    if (!S.form || S.form.first === undefined) { var mb = TE.members()[TE.ACCT.traveller.email] || {}, nm = TE.ACCT.traveller.name.split(' '); S.form = { first: nm[0], last: nm.slice(1).join(' '), title: 'Mr', name: TE.ACCT.traveller.name, phone: mb.phone || '', email: TE.ACCT.traveller.email, seats: [], note: '', other: false, gfirst: '', glast: '' }; }
    if (S.sel.kind === 'flight') { while (S.form.seats.length < S.sel.legs.length) { S.form.seats.push([]); } }
  }

  /* ---------- details ---------- */
  function seatMap(f, li) {
    var taken = TE.taken(f), chosen = S.form.seats[li], rows = '', r, c, s;
    for (r = 1; r <= 8; r += 1) {
      rows += '<div class="srow"><span class="lab">' + r + '</span>';
      for (c = 0; c < 6; c += 1) { s = r + 'ABCDEF'.charAt(c); if (c === 3) { rows += '<span style="width:22px"></span>'; } rows += '<button class="seat ' + (taken[s] ? 'taken' : '') + '" ' + (taken[s] ? 'disabled' : '') + ' data-a="seat" data-l="' + li + '" data-s="' + s + '" aria-pressed="' + (chosen.indexOf(s) >= 0) + '" aria-label="Seat ' + s + (taken[s] ? ', taken' : '') + '">' + s + '</button>'; }
      rows += '</div>';
    }
    return '<div class="seatmap">' + rows + '</div><div class="legend"><span><i></i>Free</span><span><i style="background:var(--blue);border-color:var(--blue)"></i>Yours</span><span><i style="background:#dfe4ea"></i>Taken</span></div>';
  }
  function payStrip() {
    return '<div class="co-accept"><b>Accepted payment methods</b><div>' + ['bkash', 'nagad', 'rocket', 'visa', 'mastercard', 'amex'].map(function (n) { return '<img src="images/pay/' + n + '.png" alt="' + n + '">'; }).join('') + '</div></div>';
  }
  V.checkout = function () {
    var g = guard(); if (g) { return g; }
    initForm(); var sel = S.sel, f = S.form, isH = sel.kind === 'hotel', who = isH ? 'guest' : 'traveller';
    var contact = '<div class="card co-card"><h3>Contact information</h3><p class="small muted">This is where your confirmation will be sent. Fields marked * are required.</p>' +
      '<div class="g-2"><label class="fld"><span>First name *</span><input class="in" data-bind="form.first" value="' + esc(f.first) + '" autocomplete="given-name"></label><label class="fld"><span>Last name *</span><input class="in" data-bind="form.last" value="' + esc(f.last) + '" autocomplete="family-name"></label>' +
      '<label class="fld"><span>Title *</span><select class="in" data-bind="form.title">' + ['Mr', 'Ms', 'Mrs'].map(function (x) { return '<option' + (f.title === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="fld"><span>Email *</span><input class="in" type="email" data-bind="form.email" value="' + esc(f.email) + '" autocomplete="email"></label>' +
      '<label class="fld"><span>Mobile number *</span><input class="in" data-bind="form.phone" value="' + esc(f.phone) + '" inputmode="tel" autocomplete="tel"></label></div></div>';
    var guest = '<div class="card co-row"><div class="co-rowh"><h3>' + (isH ? 'Guest details' : 'Traveller details') + '</h3><label class="co-chk"><input type="checkbox" data-a="toggleguest" ' + (f.other ? '' : 'checked') + '> I am the ' + who + '</label></div>' +
      (f.other ? '<div class="g-2" style="margin-top:14px"><label class="fld"><span>' + (isH ? 'Guest' : 'Traveller') + ' first name *</span><input class="in" data-bind="form.gfirst" value="' + esc(f.gfirst) + '"></label><label class="fld"><span>' + (isH ? 'Guest' : 'Traveller') + ' last name *</span><input class="in" data-bind="form.glast" value="' + esc(f.glast) + '"></label></div><p class="small muted" style="margin-top:8px">Use the name exactly as it appears on the ID.</p>' : '') + '</div>';
    var req = isH ? '<details class="card co-row co-det"' + (f.note ? ' open' : '') + '><summary><h3>Special request <span class="muted small" style="font-weight:400">(optional)</span></h3></summary><p class="small muted">The hotel will do its best, but cannot guarantee every request.</p><textarea class="in" rows="3" data-bind="form.note" placeholder="For example: late check-in, quiet room">' + esc(f.note) + '</textarea></details>' : '';
    var seats = sel.kind === 'flight' ? sel.legs.map(function (L, li) { var fe = TE.flight(L.fid); return '<div class="card co-card"><h3>Choose seats: ' + esc(D.DEST[fe.from].name) + ' to ' + esc(D.DEST[fe.to].name) + '</h3><p class="small muted">' + esc(fe.no) + ' · ' + TE.dshort(L.date) + ' · ' + f.seats[li].length + ' of ' + S.pick.pax + ' selected</p>' + seatMap(fe, li) + '</div>'; }).join('') : '';
    return '<div class="co-bg"><div class="wrap">' + TE.steps(2) + '<div class="cols p co-cols"><div><div class="co-top">' + holdBox() + '</div>' + (S.err ? '<div class="alert bad" role="alert" style="margin-bottom:14px">' + esc(S.err) + '</div>' : '') + contact + guest + req + seats +
      '<p class="co-agree small">By clicking Continue, you agree to the cancellation policy shown for this booking and the TravelHere terms of use.</p><div class="co-act"><button class="btn line lg" data-a="back">Back</button><button class="btn lg" data-a="todetails" ' + (S.hold.expired ? 'disabled' : '') + '>' + t('continue', 'Continue') + '</button></div>' + payStrip() + '</div>' + summary() + '</div><div style="height:40px"></div></div></div>';
  };
  A.toggleguest = function () { S.form.other = !S.form.other; TE.render(true); };
  A.back = function () { var s = S.sel; TE.go(s ? (s.kind === 'hotel' ? 'hotel' : s.kind === 'flight' ? 'flights' : 'holiday') : 'home'); };
  A.seat = function (d) {
    var a = S.form.seats[Number(d.l)], i = a.indexOf(d.s);
    if (i >= 0) { a.splice(i, 1); } else if (a.length < S.pick.pax) { a.push(d.s); } else { a.shift(); a.push(d.s); }
    TE.render(true);
  };
  A.todetails = function () {
    var f = S.form, ph = String(f.phone).replace(/[\s-]/g, '');
    if (S.hold.expired) { return; }
    f.name = (f.other ? f.gfirst + ' ' + f.glast : f.first + ' ' + f.last).replace(/\s+/g, ' ').trim();
    if (f.name.length < 3 || (f.other ? !(f.gfirst.trim() && f.glast.trim()) : !(f.first.trim() && f.last.trim()))) { S.err = 'Enter the traveller name as it appears on the ID.'; }
    else if (!/^(\+?88)?01\d{9}$/.test(ph)) { S.err = 'Enter a valid Bangladeshi mobile number, for example 01711 000 111.'; }
    else if (!/^\S+@\S+\.\S+$/.test(f.email)) { S.err = 'Enter a valid email address.'; }
    else if (S.sel.kind === 'flight' && f.seats.some(function (x) { return x.length !== S.pick.pax; })) { S.err = 'Choose ' + S.pick.pax + ' seat' + (S.pick.pax > 1 ? 's' : '') + ' on every flight to continue.'; }
    else { S.err = ''; S.pay.open = false; TE.go('payment'); return; }
    TE.render(true); window.scrollTo(0, 0);
  };

  /* ---------- payment ---------- */
  var PM = [['bkash', 'bKash', ['bkash']], ['nagad', 'Nagad', ['nagad']], ['card', 'Credit/Debit Card', ['visa', 'mastercard', 'amex']], ['bank', 'Bank transfer', []]];
  var PG = [['Mobile banking', ['bkash', 'nagad']], ['Cards', ['card']], ['Bank', ['bank']]];
  function pmBody(k) {
    var p = S.pay;
    if (k === 'bkash' || k === 'nagad') { return '<label class="fld"><span>' + (k === 'bkash' ? 'bKash' : 'Nagad') + ' account number</span><input class="in" data-bind="pay.num" value="' + esc(p.num) + '" inputmode="tel" placeholder="01XXXXXXXXX"></label><label class="fld"><span>One-time code</span><input class="in" data-bind="pay.otp" value="' + esc(p.otp) + '" inputmode="numeric" maxlength="6" placeholder="6 digits"></label>'; }
    if (k === 'card') { return '<label class="fld"><span>Card number</span><input class="in" data-bind="pay.card" value="' + esc(p.card) + '" inputmode="numeric" placeholder="1234 5678 9012 3456" autocomplete="cc-number"></label><label class="fld"><span>Name on card</span><input class="in" data-bind="pay.holder" value="' + esc(p.holder || '') + '" autocomplete="cc-name"></label><div class="g-2"><label class="fld"><span>Expiry date (MM/YY)</span><input class="in" data-bind="pay.exp" value="' + esc(p.exp) + '" placeholder="08/28" autocomplete="cc-exp"></label><label class="fld"><span>Security code (CVV)</span><input class="in" data-bind="pay.cvv" value="' + esc(p.cvv) + '" maxlength="3" inputmode="numeric" autocomplete="cc-csc"></label></div>'; }
    return '<p class="small">Transfer the total to <b>TravelHere Ltd., A/C 2050 1180 0042</b> and enter your transaction reference below.</p><label class="fld"><span>Transfer reference</span><input class="in" data-bind="pay.ref" value="' + esc(p.ref) + '"></label>';
  }
  var HOWTO = {
    bkash: ['Enter the bKash account number that is registered in your name.', 'bKash will send a one-time code to that number. Enter it to authorise the payment.', 'Do not close or refresh this page until the booking status is displayed.', 'Any charges applied to your bKash account are determined by bKash.', 'Refunds are returned to the same bKash account, subject to the cancellation policy of the booking.'],
    nagad: ['Enter the Nagad account number that is registered in your name.', 'Nagad will send a one-time code to that number. Enter it to authorise the payment.', 'Do not close or refresh this page until the booking status is displayed.', 'Any charges applied to your Nagad account are determined by Nagad.', 'Refunds are returned to the same Nagad account, subject to the cancellation policy of the booking.'],
    card: ['The card must be enabled for online transactions by the issuing bank.', 'The name on the card must match the name of the cardholder.', 'Your bank may ask you to verify the payment with a one-time password.', 'Your bank may apply a currency conversion fee to payments made in another currency.', 'Refunds are returned to the original card. The time taken depends on your bank.'],
    bank: ['Transfer the exact total amount to the account shown above.', 'Enter the transfer reference issued by your bank and select Pay.', 'The booking is confirmed once the transfer has been received and verified.', 'A transfer received after the price hold has ended may not secure the booking.', 'Refunds are returned to the originating account, subject to the cancellation policy of the booking.']
  };
  V.payment = function () {
    var g = guard(); if (g) { return g; }
    var q = TE.quote(S.sel, S.pick), m = S.pay.m;
    function row(x) { return '<div class="pmeth"><button data-a="pm" data-m="' + x[0] + '"><span class="pmn">' + x[1] + '</span><span class="pml">' + x[2].map(function (n) { return '<img src="images/pay/' + n + '.png" alt="' + n + '">'; }).join('') + '</span><span class="chev"></span></button></div>'; }
    var err = S.err ? '<div class="alert bad" role="alert" style="margin-bottom:14px">' + esc(S.err) + '</div>' : '', left;
    if (!S.pay.open) {
      left = holdBox(true) + err + '<h2 class="co-pt">Payment methods</h2>' + PG.map(function (g) { return '<div class="card co-pg"><div class="pgt">' + g[0] + '</div>' + g[1].map(function (k) { return row(PM.filter(function (x) { return x[0] === k; })[0]); }).join('') + '</div>'; }).join('') +
        '<div class="co-act"><button class="btn line lg" data-a="go" data-to="checkout">Back</button>' + (S.paying ? '' : '<button class="btn line lg" data-a="paylater" ' + (S.hold.expired ? 'disabled' : '') + '>Reserve, pay later</button>') + '</div>';
    } else {
      var x = PM.filter(function (y) { return y[0] === m; })[0];
      left = holdBox(true) + err + '<div class="card co-card co-mdet"><h3>' + x[1] + '</h3>' + (x[2].length ? '<div class="pml">' + x[2].map(function (n) { return '<img src="images/pay/' + n + '.png" alt="' + n + '">'; }).join('') + '</div>' : '') + '<p class="small muted" style="margin:8px 0 14px">Processing fee: ' + tk(0) + '</p><div class="co-form">' + pmBody(m) + '</div></div>' +
        '<div class="card co-card co-how"><h4>Payment terms and instructions</h4><ol>' + HOWTO[m].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>' +
        '<p class="co-agree small">By clicking Pay, you agree to the cancellation policy shown for this booking and the TravelHere terms of use.</p>' +
        '<div class="co-act co-pact"><button class="link co-chg" data-a="chgpm">&lsaquo; Change payment method</button><div class="row">' + (S.paying ? '' : '<button class="btn line lg" data-a="paylater" ' + (S.hold.expired ? 'disabled' : '') + '>Reserve, pay later</button>') + '<button class="btn lg" data-a="pay" ' + (S.processing || S.hold.expired ? 'disabled' : '') + '>' + (S.processing ? 'Processing…' : t('pay_now', 'Pay') + ' ' + tk(q.total)) + '</button></div></div>';
    }
    return '<div class="co-bg"><div class="wrap">' + TE.steps(3) + '<div class="cols p co-cols"><div>' + left + '</div>' + summary(true, true) + '</div><div style="height:40px"></div></div></div>';
  };
  A.pm = function (d) { S.pay.m = d.m; S.pay.open = true; S.err = ''; TE.render(true); window.scrollTo(0, 0); };
  A.chgpm = function () { S.pay.open = false; S.err = ''; TE.render(true); };
  function validPay() {
    var p = S.pay, m = p.m;
    if ((m === 'bkash' || m === 'nagad') && !/^01\d{9}$/.test(p.num.replace(/[\s-]/g, ''))) { return 'Enter your ' + (m === 'bkash' ? 'bKash' : 'Nagad') + ' number (11 digits starting 01).'; }
    if ((m === 'bkash' || m === 'nagad') && !/^\d{6}$/.test(p.otp)) { return 'Enter the 6-digit code.'; }
    if (m === 'card' && !/^\d{16}$/.test(p.card.replace(/\s/g, ''))) { return 'Enter a 16-digit card number.'; }
    if (m === 'card' && (!/^\d{2}\/\d{2}$/.test(p.exp) || !/^\d{3}$/.test(p.cvv))) { return 'Check the expiry date (MM/YY) and the 3-digit CVV.'; }
    if (m === 'bank' && p.ref.trim().length < 4) { return 'Enter the transfer reference.'; }
    return '';
  }
  function makeBooking(status, method) {
    var sel = S.sel, q = TE.quote(sel, S.pick), f = S.form; S.counter += 1;
    var b = { ref: 'TH-' + (49100 + S.counter), kind: sel.kind, eid: sel.id, a: sel.a, traveller: (S.uid || 'u1'), name: f.name, phone: f.phone, pax: S.pick.pax, date: S.pick.date, status: status, method: method, created: TODAY, txn: status === 'Confirmed' ? 'TX' + (730000 + S.counter * 37) : '', refund: null, legs: sel.kind === 'flight' ? sel.legs.map(function (L, i) { return { fid: L.fid, date: L.date, seats: f.seats[i].slice() }; }) : null, rooms: S.pick.rooms, nights: S.pick.nights, room: sel.room, plan: sel.plan, fare: sel.fare, total: q.total, pol: q.pol };
    S.bookings.unshift(b); S.lastRef = b.ref; return b;
  }
  A.pay = function () {
    if (S.processing || S.hold.expired) { return; }
    var e = validPay(); if (e) { S.err = e; TE.render(true); window.scrollTo(0, 0); return; }
    S.err = ''; S.processing = true; TE.render(true);
    setTimeout(function () {
      S.processing = false;
      if (S.failNext) { S.failNext = false; S.failures += 1; S.err = 'The payment was declined by ' + (S.pay.m === 'card' ? 'the card issuer' : S.pay.m === 'bank' ? 'the bank' : S.pay.m === 'bkash' ? 'bKash' : 'Nagad') + '. You have not been charged. Try again or use another method.'; TE.render(true); window.scrollTo(0, 0); return; }
      var name = { bkash: 'bKash', nagad: 'Nagad', card: 'Card', bank: 'Bank' }[S.pay.m], b;
      if (S.paying) { b = TE.booking(S.paying); b.status = 'Confirmed'; b.method = name; b.txn = 'TX' + (730000 + (S.counter += 1) * 37); S.lastRef = b.ref; S.paying = null; }
      else { b = makeBooking('Confirmed', name); }
      S.hold = null; S.pay = TE.payDefaults(); var em = TE.mailPaid(b); TE.go('confirmation'); if (em) { TE.toast(em); }
    }, 1300);
  };
  A.paylater = function () {
    if (S.hold.expired) { return; }
    var b = makeBooking('Pending payment', '-'); S.hold = null; S.lastRef = b.ref; var em = TE.mailReserved(b); TE.go('confirmation'); if (em) { TE.toast(em); }
  };

  /* ---------- confirmation ---------- */
  V.confirmation = function () {
    var b = TE.booking(S.lastRef); if (!b) { return '<div class="wrap" style="padding-top:60px;padding-bottom:60px"><div class="card pad-l">No recent booking.</div></div>'; }
    var ok = b.status === 'Confirmed', e = TE.ent(b.kind, b.eid), P = D.POLICY[b.pol];
    return '<div class="wrap">' + TE.steps(4) + '<div style="max-width:760px;margin:16px auto 50px"><div class="alert ' + (ok ? 'good' : 'warn') + '" style="margin-bottom:14px">' + (ok ? t('confirmed', 'Booking confirmed') + '. A confirmation was sent to your email and phone.' : 'Reserved. Pay before the hold ends to confirm this booking.') + '</div><div class="card ticket"><div class="row between" style="align-items:flex-start"><div class="stack-s"><span class="small muted">Booking reference</span><h1>' + esc(b.ref) + '</h1><span>' + TE.pill(b.status) + '</span></div>' + TE.qr(b.ref) + '</div><div class="hr"></div><div class="dl"><span>Trip</span><b>' + esc(TE.title(b)) + '</b><span>Details</span><b>' + esc(sub(b)) + '</b><span>Traveller</span><b>' + esc(b.name) + ' · ' + esc(b.phone) + '</b>' + (b.legs ? '<span>Seats</span><b>' + b.legs.map(function (L) { var f = TE.flight(L.fid); return esc(f.from.toUpperCase() + '→' + f.to.toUpperCase() + ': ' + L.seats.join(', ')); }).join(' · ') + '</b>' : '') + '<span>Sold by</span><b>' + esc(TE.agency(b.a).name) + '</b><span>Paid with</span><b>' + esc(b.method) + (b.txn ? ' · ' + esc(b.txn) : '') + '</b><span>Total</span><b>' + tk(b.total) + '</b><span>Cancellation</span><b>' + esc(P.label) + (P.pct ? ' (' + P.pct + '% refund)' : '') + '</b></div></div><div class="row" style="margin-top:16px"><button class="btn" data-a="nav" data-to="mytrips">' + t('my_trips', 'My trips') + '</button>' + (ok ? '<button class="btn line" data-a="plan" data-ref="' + b.ref + '">Plan this trip</button>' : '') + '<button class="btn ghost" data-a="nav" data-to="home">Book another</button></div></div></div>';
  };

  /* ---------- my trips ---------- */
  function track(b) {
    var st = b.refund.step, L = ['Refund requested', 'Approved by agency', 'Sent to ' + (b.method === '-' ? 'your account' : b.method)];
    return '<div class="track">' + L.map(function (l, i) { return '<div class="' + (i < st ? 'done' : '') + '">' + l + '</div>'; }).join('') + '</div>';
  }
  V.mytrips = function () {
    var mine = S.bookings.filter(function (b) { return b.traveller === (S.uid || 'u1'); }), tab = S.tripTab;
    var list = mine.filter(function (b) { return tab === 'cancelled' ? b.status === 'Cancelled' : b.status !== 'Cancelled'; });
    var cards = list.map(function (b) {
      var acts = '';
      if (b.status === 'Pending payment') { acts += '<button class="btn sm" data-a="paypending" data-ref="' + b.ref + '">Pay now</button>'; }
      if (b.status === 'Confirmed') { acts += '<button class="btn line sm" data-a="plan" data-ref="' + b.ref + '">Plan trip</button><button class="btn line sm" data-a="viewtrip" data-ref="' + b.ref + '">View ticket</button>'; }
      if (b.status !== 'Cancelled') { acts += '<button class="btn danger sm" data-a="cancelask" data-ref="' + b.ref + '">' + t('cancel', 'Cancel') + '</button>'; }
      var rf = b.status === 'Cancelled' ? (b.refund ? '<div style="grid-column:2/4"><div class="small"><b>Refund of ' + tk(b.refund.amount) + '</b> to your ' + esc(b.method) + (b.cancelFee ? '. Cancellation fee ' + tk(b.cancelFee) + '.' : '') + '</div>' + track(b) + '</div>' : '<div class="small muted" style="grid-column:2/4">' + (b.method && b.method !== '-' ? 'No refund for this booking.' : 'You had not paid, so nothing was charged.') + '</div>') : '';
      return '<article class="card trip">' + TE.photo(TE.tone(b), '', '') + '<div class="stack-s"><div class="row"><b style="font-size:17px">' + esc(TE.title(b)) + '</b>' + TE.pill(b.status) + '</div><div class="small muted">' + esc(sub(b)) + '</div><div class="small">' + esc(b.ref) + ' · ' + esc(TE.agency(b.a).short) + ' · ' + tk(b.total) + '</div></div><div class="stack-s right">' + acts + '</div>' + rf + '</article>';
    }).join('') || '<div class="card pad-l muted">Nothing here yet.</div>';
    return '<div class="wrap" style="padding-top:24px;padding-bottom:50px"><h1 style="margin-bottom:14px">' + t('my_trips', 'My trips') + '</h1><div class="subtabs">' + [['upcoming', 'Upcoming'], ['cancelled', 'Cancelled']].map(function (x) { return '<button data-a="triptab" data-k="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + cards + '</div>';
  };
  A.triptab = function (d) { S.tripTab = d.k; TE.render(true); };
  A.viewtrip = function (d) { S.lastRef = d.ref; TE.go('confirmation'); };
  A.paypending = function (d) {
    var b = TE.booking(d.ref); S.sel = { kind: b.kind, id: b.eid, a: b.a, room: b.room, plan: b.plan, fare: b.fare, legs: b.legs ? b.legs.map(function (L) { return { fid: L.fid, date: L.date }; }) : undefined }; S.pick = { pax: b.pax, rooms: b.rooms, nights: b.nights, date: b.date, checkout: b.date };
    S.form = { name: b.name, phone: b.phone, email: TE.ACCT.traveller.email, seats: b.legs ? b.legs.map(function (L) { return L.seats.slice(); }) : [], note: '' }; S.paying = b.ref; S.hold = { until: Date.now() + 10 * 60 * 1000, expired: false }; S.err = ''; TE.go('payment');
  };
  A.cancelask = function (d) {
    var b = TE.booking(d.ref), i = TE.cancelInfo(b), tone = !i.paid ? 'warn' : i.refund === i.total ? 'good' : i.refund ? 'warn' : 'bad';
    var money = i.paid ? '<div class="cx-t"><div class="sl"><span>You paid</span><span>' + tk(i.total) + '</span></div><div class="sl"><span>Cancellation fee</span><span>' + tk(i.fee) + '</span></div><div class="sl tot"><span>You get back</span><span>' + tk(i.refund) + '</span></div>' + (i.refund ? '<div class="small muted">Refunded to your ' + esc(b.method) + '.</div>' : '') + '</div>' : '<p class="small">You have not paid for this booking, so nothing is charged and nothing needs to be refunded.</p>';
    TE.modal('<h3>Cancel booking ' + esc(b.ref) + '?</h3><p style="margin:8px 0 12px"><b>' + esc(TE.title(b)) + '</b><br><span class="muted small">' + esc(sub(b)) + '</span></p>' + money + (i.paid ? '<div class="alert ' + tone + '" style="margin-top:12px">' + esc(i.text) + '</div>' : '') + '<div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn line" data-a="closemodal">Keep booking</button><button class="btn danger" data-a="cancelgo" data-ref="' + b.ref + '">Yes, cancel booking</button></div>');
  };
  A.cancelgo = function (d) {
    var b = TE.booking(d.ref), i = TE.cancelInfo(b);
    b.status = 'Cancelled'; S.modal = null; b.refund = (i.paid && i.refund > 0) ? { amount: i.refund, step: 1 } : null; b.cancelFee = i.fee; S.tripTab = 'cancelled';
    var em = TE.mailCancelled(b, i); TE.render(true); TE.toast((b.refund ? 'Cancelled. Refund of ' + tk(i.refund) + ' requested.' : 'Booking cancelled.') + (em ? ' ' + em + '.' : ''));
  };

  /* ---------- support ---------- */
  S.tkf = { subject: '', message: '' }; TE.tkf = S.tkf;
  A.sendticket = function () {
    var f = S.tkf; if (f.subject.trim().length < 3 || f.message.trim().length < 5) { TE.toast('Add a subject and a message'); return; }
    S.tickets.unshift({ id: 'T-' + (1030 + S.tickets.length), user: (S.uid || 'u1'), name: TE.ACCT.traveller.name, subject: f.subject.trim(), message: f.message.trim(), priority: 'Medium', status: 'Open', created: TODAY, reply: '' }); f.subject = ''; f.message = ''; TE.render(true); TE.toast('Message sent to support');
  };

  /* ---------- auth + misc ---------- */
  V.login = function () {
    return '<div class="wrap" style="padding-top:40px;padding-bottom:60px"><div class="card formcard" style="max-width:440px;margin:0 auto"><h3>' + t('login', 'Log in') + '</h3><div class="formbody"><label class="fld"><span>Email</span><input class="in" id="lg-email" type="email" value="rafiq.ahmed@example.com"></label><label class="fld"><span>Password</span><input class="in" id="lg-pwd" type="password" value="demo1234"></label><button class="btn lg" data-a="dologin" data-r="traveller">Log in</button><p class="small">New here? <button class="link" data-a="go" data-to="register">Create an account</button></p></div></div></div>';
  };
  V.register = function () {
    return '<div class="wrap" style="padding-top:40px;padding-bottom:60px"><div class="card formcard" style="max-width:440px;margin:0 auto"><h3>Create your account</h3><div class="formbody"><label class="fld"><span>Full name</span><input class="in" id="rg-name"></label><label class="fld"><span>Mobile number</span><input class="in" id="rg-phone" inputmode="tel"></label><label class="fld"><span>Email</span><input class="in" id="rg-email" type="email"></label><label class="fld"><span>Password</span><input class="in" id="rg-pwd" type="password"></label><button class="btn lg" data-a="doregister">Create account</button><p class="small">Already a member? <button class="link" data-a="go" data-to="login">Log in</button></p></div></div></div>';
  };
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function enter() { var next = S.afterLogin; S.afterLogin = null; TE.go(next && TE.V[next] ? next : 'home'); TE.render(); }
  /* Existing members sign in without any email. */
  A.dologin = function (d) {
    if (d.r !== 'traveller') { S.role = d.r; TE.go(TE.homeOf(d.r)); TE.render(); return; }
    var em = val('lg-email').toLowerCase(), pw = val('lg-pwd'), mb = TE.members()[em];
    if (!mb) { TE.toast('No account was found for this email address. Please check it or create an account.'); return; }
    if (mb.pwd !== pw) { TE.toast('The password is incorrect. Please try again.'); return; }
    TE.setMember(mb); S.role = 'traveller'; enter();
  };
  /* A new account receives a welcome email once. */
  A.doregister = function () {
    var name = val('rg-name').replace(/\s+/g, ' '), phone = val('rg-phone'), email = val('rg-email').toLowerCase(), pwd = val('rg-pwd');
    if (name.length < 3) { TE.toast('Please enter your full name.'); return; }
    if (phone.replace(/\D/g, '').length < 10) { TE.toast('Please enter a valid mobile number.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { TE.toast('Please enter a valid email address.'); return; }
    if (pwd.length < 8) { TE.toast('The password must contain at least 8 characters.'); return; }
    if (TE.members()[email]) { TE.toast('An account already exists for this email address. Please log in.'); return; }
    var mb = { id: 'u' + (Object.keys(TE.members()).length + 1), name: name, email: email, phone: phone, pwd: pwd };
    TE.members()[email] = mb; TE.setMember(mb); S.role = 'traveller';
    var msg = TE.mailWelcome({ name: name, email: email, phone: phone }); enter(); if (msg) { TE.toast(msg); }
  };
  V.denied = function () { return '<div class="wrap" style="padding-top:60px;padding-bottom:60px"><div class="card pad-l stack" style="max-width:520px"><h2>You do not have access to this page</h2><p class="muted">This page is only available to a different type of account. Switch role from the prototype controls to look at it.</p><div><button class="btn" data-a="go" data-to="' + TE.homeOf(S.role) + '">Go to your home page</button></div></div></div>'; };
  V.notfound = function () { return '<div class="wrap" style="padding-top:60px;padding-bottom:60px"><div class="card pad-l stack" style="max-width:520px"><h2>Page not found</h2><div><button class="btn" data-a="go" data-to="home">Back to home</button></div></div></div>'; };
})();
