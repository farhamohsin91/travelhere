/* Accounts, permissions, notifications and the mailbox, and the cancellation rule. */
(function () {
  'use strict';
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, esc = TE.esc, tk = TE.tk, G = TE.guards;
  var TODAY = '2026-12-02';

  /* ---------- accounts ---------- */
  var ACCT = {
    traveller: { name: 'Rafiq Ahmed', email: 'rafiq.ahmed@example.com', label: 'Traveller' },
    agency: { name: 'Skyline Tours & Travels', email: 'bookings@skyline-tours.example.com', label: 'Agency' },
    admin: { name: 'TravelHere Admin', email: 'admin@travelhere.example.com', label: 'Admin' }
  };
  TE.ACCT = ACCT;

  /* ---------- who can do what ---------- */
  var PERMS = [
    ['browse', 'Search and view hotels, flights, packages and offers', { guest: 1, traveller: 1, agency: 0, admin: 0 }],
    ['book', 'Book and pay', { guest: 0, traveller: 1, agency: 0, admin: 0 }],
    ['trips', 'See My trips, plan a trip, view tickets', { guest: 0, traveller: 1, agency: 0, admin: 0 }],
    ['cancel', 'Cancel own booking', { guest: 0, traveller: 1, agency: 0, admin: 0 }],
    ['ticket', 'Send a message to support', { guest: 0, traveller: 1, agency: 0, admin: 0 }],
    ['agencywork', 'Manage own listings and prices, see own bookings, approve refunds', { guest: 0, traveller: 0, agency: 1, admin: 0 }],
    ['adminwork', 'Approve or suspend agencies, send refunds, answer support tickets', { guest: 0, traveller: 0, agency: 0, admin: 1 }],
    ['mailbox', 'Mailbox and notification settings', { guest: 0, traveller: 1, agency: 1, admin: 1 }]
  ];
  var ACTIONS = {
    book: ['todetails', 'pm', 'chgpm', 'pay', 'paylater', 'paypending', 'seat', 'toggleguest'],
    trips: ['plan', 'padd', 'additem', 'delitem', 'viewtrip', 'triptab'],
    cancel: ['cancelask', 'cancelgo'],
    ticket: ['sendticket'],
    agencywork: ['applyq', 'openbk', 'approverefund', 'price', 'toggle', 'payinv'],
    adminwork: ['agstatus', 'release', 'openticket', 'sendreply']
  };
  TE.can = function (perm, role) {
    var row = PERMS.filter(function (p) { return p[0] === perm; })[0];
    return !!(row && row[2][role || S.role]);
  };
  Object.keys(ACTIONS).forEach(function (perm) {
    ACTIONS[perm].forEach(function (name) {
      var fn = A[name]; if (!fn) { return; }
      A[name] = function (d, e) {
        if (TE.can(perm)) { return fn(d, e); }
        if (S.role === 'guest') { S.afterLogin = null; TE.toast('Log in as a traveller to do this.'); TE.go('login'); return undefined; }
        TE.toast('A ' + (ACCT[S.role] ? ACCT[S.role].label.toLowerCase() : 'guest') + ' account cannot do this.');
        return undefined;
      };
    });
  });
  A.access = function () {
    var roles = ['guest', 'traveller', 'agency', 'admin'], head = '<tr><th>What it allows</th>' + roles.map(function (r) { return '<th>' + r.charAt(0).toUpperCase() + r.slice(1) + '</th>'; }).join('') + '</tr>';
    var rows = PERMS.map(function (p) { return '<tr><td>' + esc(p[1]) + '</td>' + roles.map(function (r) { return '<td class="ctr ' + (S.role === r ? 'me' : '') + '">' + (p[2][r] ? '<span class="yes">Yes</span>' : '<span class="no">No</span>') + '</td>'; }).join('') + '</tr>'; }).join('');
    TE.modal('<div class="row between"><h3>Who can do what</h3><button class="btn ghost sm" data-a="closemodal">Close</button></div><p class="small muted" style="margin:8px 0 12px">You are viewing the site as <b>' + S.role + '</b>. Switch the account type in Quick controls and the site follows this table.</p><div class="tablewrap"><table class="acc-t">' + head + rows + '</table></div>');
  };

  /* ---------- notifications ---------- */
  var KINDS = {
    traveller: [['payment', 'Payment confirmations', 'An email when a payment goes through'], ['reserve', 'Reservation notices', 'An email when you reserve a booking and pay later'], ['cancel', 'Cancellation confirmations', 'An email when you cancel a booking'], ['refund', 'Refund updates', 'An email when your refund is sent']],
    agency: [['order', 'New bookings', 'An email when a traveller books one of your listings'], ['cancel', 'Cancelled bookings', 'An email when a traveller cancels one of your bookings']],
    admin: [['refund', 'Refund requests', 'An email when a cancelled booking needs a refund']]
  };
  TE.notifDefaults = function () { var o = {}; Object.keys(KINDS).forEach(function (r) { o[r] = {}; KINDS[r].forEach(function (k) { o[r][k[0]] = true; }); }); return o; };
  function ensure() { if (!S.notif) { S.notif = TE.notifDefaults(); } if (!S.mail) { S.mail = []; } if (!S.mbTab) { S.mbTab = 'inbox'; } }
  function stamp(d) { return d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }

  /* send(role, kind, subject, lines): puts the email in that account's mailbox if the setting is on */
  TE.sendMail = function (role, kind, subject, lines) {
    ensure(); var a = ACCT[role]; if (!a || !S.notif[role] || S.notif[role][kind] === false) { return null; }
    var m = { id: 'm' + (S.mail.length + 1), to: role, addr: a.email, kind: kind, subject: subject, lines: lines, time: stamp(new Date()), read: false };
    S.mail.unshift(m); return m;
  };
  function hi(role) { return 'Dear ' + ACCT[role].name + ','; }
  var CLOSE = ['Kind regards,\nTravelHere Customer Care'];
  function money(n) { return tk(n); }

  /* A welcome email is sent once, when a new account is created. Signing in to an existing account sends nothing. */
  TE.mailWelcome = function (reg) {
    var m = TE.sendMail('traveller', 'welcome', 'Welcome to TravelHere', [hi('traveller'), 'Thank you for creating a TravelHere account. Your registration is complete.', [['Name', reg.name], ['Email', reg.email], ['Mobile number', reg.phone]], 'You can now search and book hotels, flights and holiday packages, pay for your bookings and manage your trips from your account.', 'If you did not create this account, please contact TravelHere Support.'].concat(CLOSE));
    return m ? 'A welcome email has been sent to ' + m.addr + '.' : '';
  };
  var BASE = { id: 'u1', name: ACCT.traveller.name, email: ACCT.traveller.email, phone: '01711 000 111', pwd: 'demo1234' };
  TE.members = function () { if (!S.members) { S.members = {}; S.members[BASE.email] = BASE; } return S.members; };
  TE.setMember = function (m) { S.uid = m.id; ACCT.traveller.name = m.name; ACCT.traveller.email = m.email; if (TE.PERSON) { TE.PERSON.traveller = m.name; } S.form = null; };

  function when(b) { return TE.dt(b.date); }
  TE.mailPaid = function (b) {
    var info = TE.cancelInfo(b), n = 0;
    var tm = TE.sendMail('traveller', 'payment', 'Your booking is confirmed: ' + b.ref, [hi('traveller'), 'Thank you for booking with TravelHere. We have received your payment and your booking is now confirmed.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Travel date', when(b)], ['Amount paid', money(b.total)], ['Payment method', b.method + (b.txn ? ' (transaction ' + b.txn + ')' : '')], ['Booked with', TE.agency(b.a).name]], 'Cancellation policy: ' + info.text, 'Your ticket is available at any time under My trips on TravelHere.'].concat(CLOSE));
    var am = b.a === 'a1' ? TE.sendMail('agency', 'order', 'New booking received: ' + b.ref, [hi('agency'), 'A new booking has been confirmed for one of your listings.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Travel date', when(b)], ['Traveller', b.name], ['Contact number', b.phone], ['Total amount', money(b.total)]], 'Please review the booking in the agency portal.'].concat(CLOSE)) : null;
    n = (tm ? 1 : 0) + (am ? 1 : 0);
    return tm ? 'Confirmation email sent to ' + tm.addr : (n ? 'Email sent' : '');
  };
  TE.mailReserved = function (b) {
    var tm = TE.sendMail('traveller', 'reserve', 'Reservation received, payment pending: ' + b.ref, [hi('traveller'), 'Thank you for choosing TravelHere. Your reservation has been received. It will not be confirmed until payment has been completed.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Amount due', money(b.total)]], 'To complete the booking, please sign in, open My trips and select Pay now.'].concat(CLOSE));
    if (b.a === 'a1') { TE.sendMail('agency', 'order', 'New reservation, payment pending: ' + b.ref, [hi('agency'), 'A traveller has reserved one of your listings. Payment has not yet been received.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Traveller', b.name]], 'You will be notified once the booking has been paid and confirmed.'].concat(CLOSE)); }
    return tm ? 'Reservation email sent to ' + tm.addr : '';
  };
  TE.mailCancelled = function (b, info) {
    var how = info.paid ? (info.refund > 0 ? 'A refund of ' + money(info.refund) + ' will be returned to your ' + b.method + ' account. The refund must first be approved by the agency, after which TravelHere will release the payment. You will receive a further email once it has been sent.' : 'This booking is non-refundable, therefore no amount will be returned.') : 'As no payment had been made for this booking, no charge has been applied and no refund is due.';
    var rows = [['Booking reference', b.ref], ['Trip', TE.title(b)]];
    if (info.paid) { rows.push(['Amount paid', money(b.total)], ['Cancellation charge', money(info.fee)], ['Refund amount', money(info.refund)]); }
    var tm = TE.sendMail('traveller', 'cancel', 'Cancellation confirmation: ' + b.ref, [hi('traveller'), 'We confirm that the following booking has been cancelled as requested.', rows, how].concat(CLOSE));
    if (b.a === 'a1') { TE.sendMail('agency', 'cancel', 'Booking cancelled: ' + b.ref, [hi('agency'), 'A traveller has cancelled the following booking.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Traveller', b.name]], info.paid && info.refund > 0 ? 'A refund of ' + money(info.refund) + ' is awaiting your approval in the agency portal.' : 'No refund is due for this booking.'].concat(CLOSE)); }
    if (info.paid && info.refund > 0) { TE.sendMail('admin', 'refund', 'Refund request awaiting processing: ' + b.ref, [hi('admin'), 'A cancelled booking has a refund request on record.', [['Booking reference', b.ref], ['Refund amount', money(info.refund)], ['Payment method', b.method]], 'The refund can be released once the agency has approved it.'].concat(CLOSE)); }
    return tm ? 'Cancellation email sent to ' + tm.addr : '';
  };
  TE.mailRefund = function (b) {
    var tm = TE.sendMail('traveller', 'refund', 'Your refund has been processed: ' + b.ref, [hi('traveller'), 'We have released your refund to the original payment method.', [['Booking reference', b.ref], ['Trip', TE.title(b)], ['Refund amount', money(b.refund.amount)], ['Refunded to', b.method]], 'Depending on your payment provider, it may take some time for the amount to appear in your account.'].concat(CLOSE));
    return tm ? 'Refund email sent to ' + tm.addr : '';
  };

  /* ---------- the cancellation rule ---------- */
  /* Refund applies until 48 hours before the start (hotel and package 12:00 on the start date, flight at departure). After that nothing is refunded. */
  TE.cancelStart = function (kind, date, dep) { return new Date(date + 'T' + (dep || '12:00') + ':00'); };
  TE.cancelCalc = function (kind, date, dep, pol, total, paid, method) {
    var P = D.POLICY[pol], dl = new Date(TE.cancelStart(kind, date, dep).getTime() - 48 * 3600 * 1000), now = new Date(TODAY + 'T12:00:00'), within = now <= dl;
    var pct = within ? P.pct : 0, refund = paid ? Math.round(total * pct / 100) : 0, ds = dl.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), text;
    if (pol === 'none') { text = 'Non-refundable. If you cancel, you do not get your money back.'; }
    else if (!within) { text = 'The refund period ended on ' + ds + '. If you cancel now, you do not get your money back.'; }
    else if (P.pct === 100) { text = 'Free cancellation until ' + ds + '. You get all your money back.'; }
    else { text = 'Cancel until ' + ds + ' and get ' + P.pct + '% of your money back. After that you get nothing back.'; }
    return { pol: pol, pct: pct, within: within, deadline: dl, deadlineText: ds, paid: paid, refund: refund, fee: paid ? total - refund : 0, total: total, text: text, method: method };
  };
  TE.cancelInfo = function (b) {
    var dep = b.kind === 'flight' && b.legs ? TE.flight(b.legs[0].fid).dep : null, date = b.kind === 'flight' && b.legs ? b.legs[0].date : b.date;
    return TE.cancelCalc(b.kind, date, dep, b.pol, b.total, b.status === 'Confirmed', b.method);
  };

  /* ---------- mailbox ---------- */
  V.mailbox = function () {
    ensure(); var role = S.role, a = ACCT[role], mine = S.mail.filter(function (m) { return m.to === role && (role !== 'traveller' || m.addr === a.email); }), tab = S.mbTab;
    var tabs = '<div class="subtabs">' + [['inbox', 'Inbox' + (mine.filter(function (m) { return !m.read; }).length ? ' (' + mine.filter(function (m) { return !m.read; }).length + ')' : '')], ['settings', 'Notification settings']].map(function (x) { return '<button data-a="mbtab" data-k="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var body;
    if (tab === 'settings') {
      body = '<div class="card pad-l mb-set"><h3>Emails we send to ' + esc(a.email) + '</h3><p class="small muted" style="margin:6px 0 12px">Turn an email off and it will no longer be sent to this account.</p>' + KINDS[role].map(function (k) { return '<label class="mb-row"><span><b>' + k[1] + '</b><br><span class="small muted">' + k[2] + '</span></span><input type="checkbox" data-a="ntoggle" data-k="' + k[0] + '" ' + (S.notif[role][k[0]] !== false ? 'checked' : '') + '></label>'; }).join('') + '</div>';
    } else {
      var open = mine.filter(function (m) { return m.id === S.mbOpen; })[0] || mine[0];
      if (open && !open.read && S.mbOpen) { open.read = true; }
      var list = mine.map(function (m) { var pv = (m.lines.filter(function (l) { return typeof l === 'string'; })[1]) || ''; return '<button class="mb-item ' + (open && open.id === m.id ? 'on' : '') + (m.read ? '' : ' unread') + '" data-a="mbopen" data-id="' + m.id + '"><span class="mb-from">TravelHere</span><b>' + esc(m.subject) + '</b><span class="mb-pv">' + esc(pv) + '</span><span class="small muted">' + esc(m.time) + '</span></button>'; }).join('');
      var bodyHtml = function (m) { return m.lines.map(function (l) { return typeof l === 'string' ? '<p>' + esc(l).replace(/\n/g, '<br>') + '</p>' : '<p class="mb-det">' + l.map(function (r) { return esc(r[0]) + ': ' + esc(r[1]); }).join('<br>') + '</p>'; }).join(''); };
      var msg = open ? '<div class="mb-msg"><div class="mb-brand">Travel<b>Here</b></div><h3 class="mb-sub">' + esc(open.subject) + '</h3><dl class="mb-hd"><dt>From</dt><dd>TravelHere &lt;no-reply@travelhere.example.com&gt;</dd><dt>To</dt><dd>' + esc(open.addr) + '</dd><dt>Date</dt><dd>' + esc(open.time) + '</dd></dl><div class="mb-body">' + bodyHtml(open) + '</div><div class="mb-foot">This is an automated message from TravelHere. Please do not reply to this email.</div></div>' : '<div class="mb-msg muted">No email selected.</div>';
      body = mine.length ? '<div class="mb-grid card"><div class="mb-list">' + list + '</div>' + msg + '</div>' : '<div class="card pad-l muted">No emails yet. An email arrives here as soon as something happens on this account, for example a sign-in, a payment or a cancellation.</div>';
    }
    return '<div class="wrap" style="padding-top:24px;padding-bottom:50px"><h1 style="margin-bottom:4px">Mailbox</h1><p class="muted" style="margin-bottom:14px">' + esc(a.name) + ' · ' + esc(a.email) + '</p>' + tabs + body + '</div>';
  };
  G.mailbox = ['traveller', 'agency', 'admin'];
  A.mbtab = function (d) { S.mbTab = d.k; TE.render(true); };
  A.mbopen = function (d) { S.mbOpen = d.id; var m = S.mail.filter(function (x) { return x.id === d.id; })[0]; if (m) { m.read = true; } TE.render(true); };
  A.ntoggle = function (d, e) { ensure(); S.notif[S.role][d.k] = e.target.checked; TE.toast(e.target.checked ? 'Turned on' : 'Turned off'); };
  TE.mailBtn = function () {
    ensure(); if (S.role === 'guest') { return ''; }
    var n = S.mail.filter(function (m) { return m.to === S.role && (S.role !== 'traveller' || m.addr === ACCT.traveller.email) && !m.read; }).length;
    return '<button class="mbbtn" data-a="go" data-to="mailbox" aria-label="Mailbox">Mailbox' + (n ? '<i>' + n + '</i>' : '') + '</button>';
  };
})();
