/* Help centre and the TravelHere assistant. Answers come from the site's own rules and data. */
(function () {
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, esc = TE.esc, tk = TE.tk;

  var SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 4.8 2.7 8.2 8 10-5.3 1.8-7.4 5.2-8 10-.6-4.8-2.7-8.2-8-10 5.3-1.8 7.4-5.2 8-10z"/></svg>';
  S.help = { q: '', cat: 'flights', sub: 'cancel', openCats: { flights: true }, open: {}, ref: '', phone: '', found: null };
  S.chat = { msgs: [], typing: false, draft: '' };

  /* ---------- help topics (every answer matches how the prototype really works) ---------- */
  var REFUND = ['After a booking is cancelled, the refund passes through three steps: the request is recorded, the agency approves it, and the amount is sent to the payment method used for the booking.', 'You can follow each step under My trips. If the booking was non-refundable, no refund request is created. The time taken for the funds to appear in your account depends on your payment provider.'];
  var TAX = ['The prices shown while you search are before tax. A tax of 5% is added at checkout.', 'The tax amount and the final total are displayed on the checkout page before you make a payment.'];
  var WHY = ['TravelHere is a marketplace in which several travel agencies sell the same flight, hotel or holiday package. Each agency sets its own price, offers and cancellation terms.', 'For this reason the same item can appear at different prices. All sellers are shown side by side so that you can compare them before you decide.'];
  var CANCEL = function (what) { return ['To cancel ' + what + ', sign in, open My trips, select the booking and choose Cancel. Before you confirm, the amount you will receive is shown on the screen.', 'The refund depends on the cancellation label that was displayed on the price at the time of booking.', 'Free cancellation: 100% of the booking total is refunded.', 'Partly refundable: 80% of the booking total is refunded.', 'Non-refundable: no refund is made.', 'The label is shown on every price, so please review it before you pay.']; };
  var CATS = [
    ['flights', 'Flights', [
      ['book', 'Booking and seats', [
        ['Can I choose my seat?', ['You can select a seat for each flight during the traveller details step, before payment is made.', 'Seats that are already taken are marked on the seat map and cannot be selected. If your booking includes more than one flight, you choose seats separately for each flight.']],
        ['How do round trips and multi-city trips work?', ['TravelHere supports one way, round trip and multi-city searches. Select the trip type on the Flights tab before you search.', 'For a round trip or a multi-city trip, you select each flight in turn. After the last flight is chosen, you are shown the sellers that offer all of the selected flights, with a total price per person, and you choose where to book.', 'If no seller offers every flight in your selection, you will need to change one of the flights.']],
        ['How long is my price held?', ['When you begin checkout, the price is held for 10 minutes so that it does not change while you enter your details.', 'If the hold expires, a message is displayed and you will need to search again. The price and availability shown at that time will apply.']]]],
      ['cancel', 'Cancellation and refunds', [
        ['How do I cancel a flight booking?', CANCEL('a flight booking')],
        ['How long does a refund take?', REFUND]]],
      ['fares', 'Fares and prices', [
        ['What is the difference between Saver and Flexible fares?', ['The fare type is selected when you choose where to book a flight.', 'A Saver fare is the lower price and follows the cancellation terms set by the selling agency, which may be partly refundable or non-refundable.', 'A Flexible fare costs more and includes free cancellation.']],
        ['Why do prices differ for the same flight?', WHY],
        ['Are taxes included in the price?', TAX]]]]],
    ['hotels', 'Hotels', [
      ['rates', 'Rates and prices', [
        ['Why do prices differ for the same hotel?', WHY],
        ['What do Room only, Breakfast included and Flexible mean?', ['Each room can be offered under three rate types. You can switch between them on the hotel page, and the price of every seller updates accordingly.', 'Room only includes the room without meals. Breakfast included adds breakfast to the room price. Flexible, free cancellation allows you to cancel without charge.']],
        ['Are taxes included in the price?', TAX]]],
      ['hcancel', 'Cancellation', [
        ['How do I cancel a hotel booking?', CANCEL('a hotel booking')],
        ['How long does a refund take?', REFUND]]]]],
    ['holidays', 'Holiday packages', [
      ['about', 'About packages', [
        ['Who sells a holiday package?', ['Every holiday package is sold by a single travel agency. The name of the agency appears next to the price, and it is repeated on the checkout page and on your booking confirmation.', 'If the same package is offered by more than one agency, each price is listed separately.']],
        ['Can I plan the trip after I book?', ['When a booking is confirmed, a Plan this trip option is shown on the confirmation page. It opens a day-by-day planner in which you can arrange your days and add places to visit.']]]],
      ['pcancel', 'Cancellation', [
        ['How do I cancel a holiday package?', CANCEL('a holiday package')],
        ['How long does a refund take?', REFUND]]]]],
    ['payments', 'Payments', [
      ['methods', 'Payment methods', [
        ['Which payment methods can I use?', ['TravelHere accepts four payment methods: bKash, Nagad, credit or debit card, and bank transfer.', 'You select the method on the payment page. For bKash and Nagad, you enter your account number and the one-time code that you receive.']],
        ['What does Reserve, pay later do?', ['The Reserve, pay later option keeps your booking with the status Pending payment instead of charging you immediately.', 'Please complete the payment before the price hold ends. If the hold has ended, search again to obtain a current price.']]]],
      ['failed', 'Failed payments', [
        ['What should I do if my payment fails?', ['If a payment is not successful, the booking is not confirmed. You may try again or select a different payment method while the price hold is still running.', 'If the hold has ended, search again to obtain a current price and repeat the booking.']],
        ['How long is my price held?', ['When you begin checkout, the price is held for 10 minutes so that it does not change while you enter your details.']]]]]],
    ['mybooking', 'My booking', [
      ['find', 'Find my booking', null],
      ['contact', 'Contact support', null]]]
  ];
  function subOf(cat, sub) { var c = CATS.filter(function (x) { return x[0] === cat; })[0] || CATS[0]; return { c: c, s: c[2].filter(function (x) { return x[0] === sub; })[0] || c[2][0] }; }

  /* ---------- help page ---------- */
  function findResult() {
    var f = S.help.found;
    if (f === null) { return ''; }
    if (f === 0) { return '<div class="alert bad small" role="alert">We could not find a booking with that reference and mobile number. Check both and try again.</div>'; }
    return '<div class="found"><div class="row between"><b>' + esc(f.ref) + '</b>' + TE.pill(f.status) + '</div><div>' + esc(TE.title(f)) + '</div><div class="small muted">' + TE.dshort(f.date) + ' · ' + f.pax + ' traveller' + (f.pax > 1 ? 's' : '') + ' · ' + tk(f.total) + '</div><div class="small muted">Sold by ' + esc(TE.agency(f.a).name) + '</div></div>';
  }
  V.support = function () {
    var h = S.help, traveller = S.role === 'traveller', cur = subOf(h.cat, h.sub), content;
    var side = CATS.map(function (c) {
      var on = h.openCats[c[0]];
      return '<div class="scat"><button class="scat-h" data-a="helpcat" data-c="' + c[0] + '" aria-expanded="' + !!on + '"><span>' + c[1] + '</span><span class="chev">' + (on ? '⌃' : '⌄') + '</span></button>' +
        (on ? '<ul>' + c[2].map(function (x) { return '<li><button class="ssub" data-a="helpsub" data-c="' + c[0] + '" data-s="' + x[0] + '" aria-current="' + (cur.c[0] === c[0] && cur.s[0] === x[0]) + '">' + x[1] + '</button></li>'; }).join('') + '</ul>' : '') + '</div>';
    }).join('');
    if (cur.s[0] === 'find') {
      content = '<div class="card pad-l stack"><p class="muted small" style="margin:0">Enter the booking reference from your confirmation and the mobile number you booked with.</p><div class="fgrid2"><label class="fld"><span>Booking reference</span><input class="in" data-bind="help.ref" value="' + esc(h.ref) + '" placeholder="TH-12345"></label><label class="fld"><span>Mobile number</span><input class="in" data-bind="help.phone" value="' + esc(h.phone) + '" inputmode="tel" placeholder="01XXXXXXXXX"></label></div><div><button class="btn" data-a="findbooking">Find booking</button></div>' + findResult() + '</div>' +
        '<div class="card pad-l stack-s" style="margin-top:14px"><b>Prefer to see all your trips?</b><p class="muted small" style="margin:0">Log in to view, cancel and track every booking in one place.</p><div><button class="btn line" data-a="nav" data-to="mytrips">' + (traveller ? 'Open My trips' : 'Log in to My trips') + '</button></div></div>';
    } else if (cur.s[0] === 'contact') {
      var tickets = traveller ? S.tickets.filter(function (x) { return x.user === (S.uid || 'u1'); }).map(function (x) { return '<div class="card pad stack-s"><div class="row between"><b>' + esc(x.subject) + '</b>' + TE.pill(x.status) + '</div><p class="small">' + esc(x.message) + '</p>' + (x.reply ? '<div class="alert info small"><b>TravelHere support:</b> ' + esc(x.reply) + '</div>' : '<span class="small muted">Waiting for a reply</span>') + '</div>'; }).join('') : '';
      content = traveller ? '<div class="card formcard"><h3>Contact support</h3><div class="formbody"><label class="fld"><span>Subject</span><input class="in" data-bind="tkf.subject" value="' + esc(S.tkf.subject) + '"></label><label class="fld"><span>Message</span><textarea class="in" rows="4" data-bind="tkf.message">' + esc(S.tkf.message) + '</textarea></label><div><button class="btn" data-a="sendticket">Send message</button></div></div></div>' + (tickets ? '<h3 style="margin:18px 0 8px">Your messages</h3><div class="stack">' + tickets + '</div>' : '')
        : '<div class="card pad-l stack"><b>Log in to contact support</b><p class="muted">Sign in to send a message about a booking or a refund.</p><div><button class="btn" data-a="go" data-to="login">Log in</button></div></div>';
    } else {
      content = '<div class="card qcard">' + cur.s[2].map(function (x, i) { var k = cur.c[0] + cur.s[0] + i, on = h.open[k]; return '<div class="qa"><button class="qrow" data-a="helpq" data-k="' + k + '" aria-expanded="' + !!on + '"><span>' + esc(x[0]) + '</span><span class="pm2">' + (on ? '−' : '+') + '</span></button>' + (on ? '<div class="ans">' + x[1].map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' : '') + '</div>'; }).join('') + '</div>';
    }
    return '<div class="helphero"><div class="wrap"><h1>How can we help you?</h1><div class="hsearch"><span class="hs-ic">' + TE.ic('search') + '</span><input id="hq" class="in" data-bind="help.q" value="' + esc(h.q) + '" placeholder="Ask a question, for example: how do I cancel a booking?" aria-label="Ask a question"><button class="btn" data-a="helpsearch">Ask</button></div></div></div>' +
      '<div class="wrap helpbody"><div class="hlayout"><aside class="hside"><div class="card scats">' + side + '</div><div class="card pad stack-s needhelp"><b>Need more help?</b><p class="muted small" style="margin:0">Ask the assistant or send a message to our team.</p><button class="btn line sm" data-a="openasst">Ask the assistant</button><button class="btn line sm" data-a="helpsub" data-c="mybooking" data-s="contact">Contact us</button></div></aside>' +
      '<div class="hmain"><div class="crumb2"><button class="link" data-a="nav" data-to="home">Home</button> › <span>Help centre</span> › <span>' + esc(cur.c[1]) + '</span></div><h2 class="htitle">' + esc(cur.s[1]) + '</h2>' + content + '</div></div><div style="height:50px"></div></div>';
  };
  A.helpcat = function (d) { var h = S.help, on = !h.openCats[d.c]; h.openCats = {}; h.openCats[d.c] = on || true; var c = subOf(d.c, ''); h.cat = d.c; h.sub = c.s[0]; TE.render(true); };
  A.helpsub = function (d) { var h = S.help; h.cat = d.c; h.sub = d.s; h.openCats = {}; h.openCats[d.c] = true; TE.render(true); window.scrollTo(0, 0); };
  A.openasst = function () { S.chat.msgs = []; S.chat.typing = false; TE.go('assistant'); };
  A.helpq = function (d) { S.help.open[d.k] = !S.help.open[d.k]; TE.render(true); };
  A.findbooking = function () {
    var h = S.help, ref = h.ref.trim().toUpperCase(), ph = h.phone.replace(/\D/g, ''), b = TE.booking(ref);
    if (b && b.phone.replace(/\D/g, '') === ph && ph) { h.found = b; } else { h.found = 0; }
    TE.render(true);
  };
  A.helpsearch = function () { var q = S.help.q.trim(); if (!q) { TE.toast('Type your question first'); return; } A.ask({ q: q }); };

  /* ---------- assistant: reads the question, answers from the site's rules and data ---------- */
  var NAMES = [['cxb', ['cox']], ['cgp', ['chittagong', 'chattogram', 'ctg']], ['zyl', ['sylhet']], ['sun', ['sundarban']], ['ban', ['bandarban']], ['stm', ['saint martin', 'st martin', 'st. martin']], ['ccu', ['kolkata', 'calcutta']], ['dxb', ['dubai']], ['dac', ['dhaka']]];
  function destIn(q) { var out = []; NAMES.forEach(function (n) { n[1].forEach(function (w) { if (q.indexOf(w) >= 0 && out.indexOf(n[0]) < 0) { out.push(n[0]); } }); }); return out; }
  function has(q, words) { return words.some(function (w) { return q.indexOf(w) >= 0; }); }
  function act(label, a, attrs) { return { l: label, a: a, at: attrs || {} }; }
  function cityActs(kind) {
    var list = kind === 'hotels' ? ['dac', 'cxb', 'cgp', 'zyl', 'sun', 'ban'] : kind === 'flights' ? ['cxb', 'cgp', 'zyl', 'ccu', 'dxb'] : ['cxb', 'cgp', 'zyl', 'sun', 'stm', 'ban', 'dxb'];
    return list.map(function (k) { return kind === 'flights' ? act('Dhaka to ' + D.DEST[k].name, 'flightdeal', { to: k }) : act(D.DEST[k].name, kind === 'hotels' ? 'hotelsin' : 'dest', { d: k }); });
  }
  function routeLines() {
    var rows = ['cxb', 'cgp', 'zyl', 'ccu', 'dxb'].map(function (k) {
      var p = S.flights.filter(function (f) { return !f.rev && f.to === k; }).map(TE.minPrice).filter(Boolean); return p.length ? { k: k, p: Math.min.apply(null, p) } : null;
    }).filter(Boolean).sort(function (a, b) { return a.p - b.p; }).slice(0, 4);
    return rows;
  }
  function reply(raw) {
    var q = raw.toLowerCase(), m = raw.match(/TH-\d{5}/i), ds = destIn(q);
    if (m) {
      var b = TE.booking(m[0].toUpperCase());
      if (!b) { return { t: 'I could not find ' + m[0].toUpperCase() + '. Check the reference on your confirmation, or look it up with your mobile number.', acts: [act('Find my booking', 'findhelp')] }; }
      return { t: b.ref + ' is ' + b.status.toLowerCase() + '. It is ' + TE.title(b) + ' on ' + TE.dshort(b.date) + ' for ' + b.pax + ' traveller' + (b.pax > 1 ? 's' : '') + ', total ' + tk(b.total) + '. For the full details, open My trips.', acts: [act('Open My trips', 'nav', { to: 'mytrips' })] };
    }
    if (has(q, ['refund', 'money back'])) { return { t: 'After you cancel, the agency approves the refund and TravelHere sends it to the same payment method you used. You can follow the three steps (requested, approved, sent) under My trips. The amount depends on the cancellation label: Free cancellation returns 100%, Partly refundable 80%, Non-refundable nothing.', acts: [act('Open My trips', 'nav', { to: 'mytrips' })] }; }
    if (has(q, ['cancel'])) { return { t: 'Open My trips, choose the booking and select Cancel. You see the exact amount you will get back before you confirm. Free cancellation returns 100%, Partly refundable returns 80%, and Non-refundable returns nothing.', acts: [act('Open My trips', 'nav', { to: 'mytrips' })] }; }
    if (has(q, ['change', 'reschedule', 'modify', 'edit my booking', 'different date'])) { return { t: 'Bookings cannot be edited online yet. To change a date, cancel the booking (the refund follows its cancellation label) and book again, or send a message to support.', acts: [act('Contact support', 'scrollhelp'), act('Open My trips', 'nav', { to: 'mytrips' })] }; }
    if (has(q, ['tax', 'vat', 'fee', 'included'])) { return { t: 'Listed prices are before tax. A 5% tax is added at checkout and shown in your total before you pay.', acts: [] }; }
    if (has(q, ['payment', 'pay ', 'bkash', 'nagad', 'card', 'bank', 'rocket'])) { return { t: 'You can pay with bKash, Nagad, a credit or debit card, or bank transfer. If a payment fails, your booking is not confirmed and you can try again or pick another method before the price hold ends. Reserve, pay later keeps the booking as Pending payment until you pay.', acts: [] }; }
    if (has(q, ['seat'])) { return { t: 'You choose a seat for each flight on the traveller details step, before payment.', acts: [] }; }
    if (has(q, ['ticket', 'voucher', 'confirmation', 'qr'])) { return { t: 'Once a booking is confirmed, its reference and QR code appear on the confirmation page and under My trips.', acts: [act('Open My trips', 'nav', { to: 'mytrips' })] }; }
    if (has(q, ['hold', 'expire', 'timer', 'time out'])) { return { t: 'We hold your price for 10 minutes once you start checkout. If it runs out, search again to see a current price.', acts: [] }; }
    if (has(q, ['agency', 'agencies', 'why do prices', 'price differ', 'sold by'])) { return { t: 'Each agency sets its own price and terms for the same hotel, flight or package. TravelHere lists them side by side so you can compare and pick one.', acts: [] }; }
    if (has(q, ['contact', 'human', 'agent', 'support', 'complain', 'call'])) { return { t: 'You can send a message to the support team from the Help page. Log in first so we can link it to your bookings.', acts: [act('Contact support', 'scrollhelp')] }; }
    if (has(q, ['register', 'sign up', 'account', 'log in', 'login'])) { return { t: 'Create a free account with your name, mobile number and email. Logging in lets you see all your trips and cancel them.', acts: [act('Register', 'go', { to: 'register' }), act('Log in', 'go', { to: 'login' })] }; }
    if (has(q, ['offer', 'deal', 'discount', 'cheap', 'save'])) {
      var items = TE.offerItems().slice(0, 3);
      return { t: 'Here are the biggest price cuts right now: ' + items.map(function (o) { return o.name + ' (' + o.s.off + '% off)'; }).join(', ') + '.', acts: [act('See all offers', 'nav', { to: 'offers' })] };
    }
    if (has(q, ['flight', 'fly', 'ticket price', 'airfare', 'plane'])) {
      if (ds.length) { var d = ds.filter(function (x) { return x !== 'dac'; })[0] || ds[0]; var p = S.flights.filter(function (f) { return !f.rev && f.to === d; }).map(TE.minPrice).filter(Boolean); return { t: p.length ? 'Flights from Dhaka to ' + D.DEST[d].name + ' start at ' + tk(Math.min.apply(null, p)) + ' per person.' : 'There are no flights to ' + D.DEST[d].name + ' in this version.', acts: p.length ? [act('See flights to ' + D.DEST[d].name, 'flightdeal', { to: d })] : [] }; }
      var rl = routeLines(); return { t: 'The lowest fares from Dhaka right now: ' + rl.map(function (r) { return D.DEST[r.k].name + ' from ' + tk(r.p); }).join(', ') + '. Pick a route to see the flights.', acts: cityActs('flights') };
    }
    if (has(q, ['hotel', 'stay', 'room', 'resort'])) {
      if (ds.length) { var h = ds[0], hs = S.hotels.filter(function (x) { return x.dest === h; }); if (hs.length) { return { t: D.DEST[h].name + ' has ' + hs.length + ' hotel' + (hs.length > 1 ? 's' : '') + ', from ' + tk(Math.min.apply(null, hs.map(TE.minPrice).filter(Boolean))) + ' per night.', acts: [act('See hotels in ' + D.DEST[h].name, 'hotelsin', { d: h })] }; } return { t: 'There are no hotels listed in ' + D.DEST[h].name + ' yet, but you can book a holiday package there.', acts: [act('See packages', 'dest', { d: h })] }; }
      return { t: 'Which city are you staying in? We have hotels in these places:', acts: cityActs('hotels') };
    }
    if (has(q, ['package', 'holiday', 'tour', 'plan a new trip', 'plan a trip', 'trip idea', 'getaway'])) {
      if (ds.length && ds[0] !== 'dac') { var pk = S.packs.filter(function (x) { return x.dest === ds[0]; }); if (pk.length) { return { t: D.DEST[ds[0]].name + ' has ' + pk.length + ' holiday package' + (pk.length > 1 ? 's' : '') + ', from ' + tk(Math.min.apply(null, pk.map(TE.minPrice).filter(Boolean))) + ' per person.', acts: [act('See packages', 'dest', { d: ds[0] })] }; } }
      return { t: 'Where would you like to go? Pick a destination to see holiday packages:', acts: cityActs('packages') };
    }
    if (ds.length) {
      var k = ds[0], hs2 = S.hotels.filter(function (x) { return x.dest === k; }), pk2 = S.packs.filter(function (x) { return x.dest === k; }), fl = S.flights.filter(function (f) { return !f.rev && f.to === k; });
      var bits = []; if (hs2.length) { bits.push(hs2.length + ' hotel' + (hs2.length > 1 ? 's' : '') + ' from ' + tk(Math.min.apply(null, hs2.map(TE.minPrice).filter(Boolean))) + ' a night'); } if (pk2.length) { bits.push(pk2.length + ' holiday package' + (pk2.length > 1 ? 's' : '') + ' from ' + tk(Math.min.apply(null, pk2.map(TE.minPrice).filter(Boolean)))); } if (fl.length) { bits.push('flights from ' + tk(Math.min.apply(null, fl.map(TE.minPrice).filter(Boolean)))); }
      var ac = []; if (hs2.length) { ac.push(act('Hotels in ' + D.DEST[k].name, 'hotelsin', { d: k })); } if (pk2.length) { ac.push(act('Packages', 'dest', { d: k })); } if (fl.length) { ac.push(act('Flights', 'flightdeal', { to: k })); }
      return { t: bits.length ? 'For ' + D.DEST[k].name + ' we have ' + bits.join(', ') + '.' : 'I do not have anything listed for ' + D.DEST[k].name + ' yet.', acts: ac };
    }
    if (has(q, ['hi', 'hello', 'hey', 'salam', 'assalam'])) { return { t: 'Hello! I can help with bookings, cancellations, refunds, payments and finding flights, hotels or packages. What would you like to know?', acts: [] }; }
    if (has(q, ['thank'])) { return { t: 'You are welcome. Ask me anything else about your trip.', acts: [] }; }
    return { t: 'I am not sure about that one. Try asking about a booking, a cancellation, a refund, payments or a destination, or send a message to the support team.', acts: [act('Browse help topics', 'nav', { to: 'support' }), act('Contact support', 'scrollhelp')] };
  }

  var CHIPS = [['plane', 'Find flight deals', 'Find flight deals'], ['bed', 'Search hotels', 'Search hotels'], ['tag', 'Top offers', 'Show me the top offers'], ['box', 'Plan a new trip', 'Plan a new trip'], ['chat', 'Booking support', 'I need help with my booking']];
  function bookingHelp() { return { t: 'What do you need help with?', acts: [act('Find my booking', 'findhelp'), act('Cancel a booking', 'askq', { q: 'How do I cancel a booking?' }), act('Refund status', 'askq', { q: 'Where is my refund?' }), act('Payment help', 'askq', { q: 'Which payment methods can I use?' })] }; }
  function send(text) {
    var c = S.chat; text = (text || '').trim(); if (!text || c.typing) { return; }
    c.msgs.push({ r: 'u', t: text }); c.typing = true; c.draft = '';
    TE.render(true); scrollEnd();
    setTimeout(function () {
      var rep = /help with my booking/i.test(text) ? bookingHelp() : reply(text);
      c.typing = false; c.msgs.push({ r: 'a', t: rep.t, acts: rep.acts || [] });
      TE.render(true); scrollEnd();
    }, 650);
  }
  function scrollEnd() { var f = document.getElementById('chatq'); if (f && location.hash === '#assistant') { f.focus({ preventScroll: true }); } var el = document.getElementById('chatend'); if (el) { el.scrollIntoView({ block: 'end' }); } }
  A.ask = function (d) { S.chat.msgs = []; S.chat.typing = false; TE.go('assistant'); setTimeout(function () { send(d.q); }, 60); };
  A.askq = function (d) { send(d.q); };
  A.chatsend = function () { var f = document.getElementById('chatq'); send(f ? f.value : S.chat.draft); };
  A.chatclear = function () { S.chat.msgs = []; S.chat.typing = false; TE.render(true); };
  A.hotelsin = function (d) { S.q.to = d.d; S.q.tab = 'hotels'; S.open = {}; TE.go('hotels'); };
  A.scrollhelp = function () { S.help.cat = 'mybooking'; S.help.sub = 'contact'; S.help.openCats = { mybooking: true }; TE.go('support'); window.scrollTo(0, 0); };
  A.findhelp = function () { S.help.cat = 'mybooking'; S.help.sub = 'find'; S.help.openCats = { mybooking: true }; TE.go('support'); window.scrollTo(0, 0); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'chatq') { e.preventDefault(); A.chatsend(); } if (e.key === 'Enter' && e.target && e.target.id === 'hq') { e.preventDefault(); A.helpsearch(); } });

  function actBtn(x) { var at = ''; Object.keys(x.at).forEach(function (k) { at += ' data-' + k + '="' + esc(x.at[k]) + '"'; }); return '<button class="qbtn" data-a="' + x.a + '"' + at + '>' + esc(x.l) + '</button>'; }
  V.assistant = function () {
    var c = S.chat, empty = !c.msgs.length;
    var chips = CHIPS.map(function (x) { return '<button class="achip" data-a="askq" data-q="' + esc(x[2]) + '">' + TE.ic(x[0]) + esc(x[1]) + '</button>'; }).join('');
    var log = c.msgs.map(function (m) {
      return m.r === 'u' ? '<div class="msg u"><div class="bub">' + esc(m.t) + '</div></div>' : '<div class="msg a"><span class="av">' + SPARK + '</span><div><div class="bub">' + esc(m.t) + '</div>' + (m.acts.length ? '<div class="qrow2">' + m.acts.map(actBtn).join('') + '</div>' : '') + '</div></div>';
    }).join('') + (c.typing ? '<div class="msg a"><span class="av">' + SPARK + '</span><div class="bub typing"><i></i><i></i><i></i></div></div>' : '');
    return '<div class="asst"><div class="asst-top"><button class="link" data-a="nav" data-to="support">‹ Help centre</button><span class="abrand">' + SPARK + 'TravelHere <b>Assistant</b></span>' + (empty ? '<span></span>' : '<button class="link" data-a="chatclear">New chat</button>') + '</div>' +
      '<div class="asst-main">' + (empty ? '<div class="agreet"><span class="ico big">' + SPARK + '</span><h1>Hi, how can I help?</h1><p>Ask me about a booking, a cancellation, a refund or a price. I can also find flights, hotels and holiday packages for you.</p><div class="achips">' + chips + '</div></div>' : '<div class="alog">' + log + '<div id="chatend"></div></div>') + '</div>' +
      '<div class="asst-bar"><div class="abox"><input id="chatq" class="in" placeholder="Ask TravelHere a question…" autocomplete="off" aria-label="Your question"><button class="send" data-a="chatsend" aria-label="Send">' + TE.ic('arrow') + '</button></div><p class="anote">The assistant answers from TravelHere help topics and listings. For account problems, contact support.</p></div></div>';
  };
})();
