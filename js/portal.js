/* Agency and admin back office: sidebar, tabs, filters, sortable tables, details drawer. */
(function () {
  'use strict';
  var TE = window.TE, S = TE.S, D = TE.D, V = TE.V, A = TE.A, esc = TE.esc, tk = TE.tk, G = TE.guards;
  ['agency', 'agency-bookings', 'agency-customers', 'agency-listings', 'agency-plan'].forEach(function (k) { G[k] = ['agency']; });
  ['admin', 'admin-bookings', 'admin-agencies', 'admin-payments', 'admin-support'].forEach(function (k) { G[k] = ['admin']; });
  var ME = 'a1', TODAY = '2026-12-02';
  S.bo = S.bo || {};

  /* ---------- small helpers ---------- */
  function st(id, d) { var o = S.bo[id] = S.bo[id] || { sort: '', dir: 1, page: 1, per: 10, sel: {}, q: '', f1: 'all', f2: 'all', tab: 'all' }; if (d) { Object.keys(d).forEach(function (k) { if (o[k] === undefined) { o[k] = d[k]; } }); } return o; }
  function initials(s) { return s.split(/\s+/).filter(function (w) { return /[A-Za-z]/.test(w.charAt(0)); }).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
  var GR = {};

  function shell(role, cur, title, sub, body, actions, crumb) {
    var groups = role === 'agency'
      ? [['Main', [['agency', 'grid', 'Dashboard']]], ['Sales', [['agency-bookings', 'list', 'Bookings', pendingRefunds()], ['agency-customers', 'people', 'Customers']]], ['Catalogue', [['agency-listings', 'box', 'Listings and prices']]], ['Account', [['agency-plan', 'wallet', 'Plan and billing']]]]
      : [['Main', [['admin', 'grid', 'Overview']]], ['Operations', [['admin-bookings', 'list', 'Bookings'], ['admin-agencies', 'people', 'Agencies', S.agencies.filter(function (a) { return a.status === 'Pending'; }).length], ['admin-payments', 'card', 'Payments and refunds', S.bookings.filter(function (b) { return b.refund && b.refund.step === 2; }).length], ['admin-support', 'chat', 'Support tickets', S.tickets.filter(function (x) { return x.status === 'Open'; }).length]]]];
    var who = role === 'agency' ? '<b>Skyline Tours &amp; Travels</b><small>Agency portal · Dhaka</small>' : '<b>TravelHere Admin</b><small>Platform operations</small>';
    var nav = groups.map(function (g) { return '<div class="bo-grp"><span>' + g[0] + '</span>' + g[1].map(function (i) { return '<button data-a="nav" data-to="' + i[0] + '" ' + (i[0] === cur ? 'aria-current="page"' : '') + '>' + TE.ic(i[1]) + '<em>' + i[2] + '</em>' + (i[3] ? '<i class="bo-n">' + i[3] + '</i>' : '') + '</button>'; }).join('') + '</div>'; }).join('');
    return '<div class="portal bo' + (S.sbc ? ' collapsed' : '') + '"><nav class="side" id="bo-side" aria-label="Portal"><div class="who">' + who + '</div>' + nav + '</nav><div class="main"><div class="bo-top"><button class="bo-tog" data-a="sbtoggle" aria-controls="bo-side" aria-expanded="' + (!S.sbc) + '" aria-label="' + (S.sbc ? 'Show navigation menu' : 'Hide navigation menu') + '" title="' + (S.sbc ? 'Show menu' : 'Hide menu') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><div class="bo-crumb">' + (role === 'agency' ? 'Agency portal' : 'Admin') + ' / ' + esc(crumb || title) + '</div></div><div class="ph"><div><h1>' + title + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div><div class="row">' + (actions || '') + '</div></div>' + body + '</div></div>';
  }
  function pendingRefunds() { return S.bookings.filter(function (b) { return b.a === ME && b.refund && b.refund.step === 1; }).length; }
  function kpi(l, v, d, tone) { return '<div class="card kpi"><span class="l">' + l + '</span><span class="v">' + v + '</span>' + (d ? '<span class="d ' + (tone || '') + '">' + d + '</span>' : '') + '</div>'; }
  function chart(key, title, fmt) {
    var W = D.WEEKS, w = 900, h = 250, p = 40, max = Math.max.apply(null, W.map(function (x) { return x[key]; })) * 1.15, pts = W.map(function (x, i) { return [p + i * (w - p * 2) / (W.length - 1), h - p - (x[key] / max) * (h - p * 2)]; });
    var grid = [0, 0.5, 1].map(function (g) { var y = h - p - g * (h - p * 2); return '<line x1="' + p + '" x2="' + (w - p) + '" y1="' + y + '" y2="' + y + '" stroke="#e3e8ee"/><text x="' + (p - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#6b7a8c">' + fmt(max * g / 1.15) + '</text>'; }).join('');
    var line = pts.map(function (q, i) { return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ');
    var lab = W.map(function (x, i) { return '<text x="' + pts[i][0] + '" y="' + (h - 14) + '" text-anchor="middle" font-size="11" fill="#6b7a8c">' + x.l + '</text>'; }).join('');
    var dots = pts.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="#fff" stroke="#689f38" stroke-width="2"/>'; }).join('');
    return '<div class="card chartbox"><b>' + title + '</b><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + title + '">' + grid + '<path d="' + line + ' L' + pts[pts.length - 1][0] + ' ' + (h - p) + ' L' + pts[0][0] + ' ' + (h - p) + 'Z" fill="#689f38" opacity=".10"/><path d="' + line + '" fill="none" stroke="#689f38" stroke-width="2.5"/>' + dots + lab + '</svg></div>';
  }
  function mine() { return S.bookings.filter(function (b) { return b.a === ME; }); }

  /* ---------- tabs, filter bar and the table ---------- */
  function tabs(id, list, cur) { return '<div class="bo-tabs">' + list.map(function (t) { return '<button data-a="botab" data-t="' + id + '" data-k="' + t[0] + '" ' + (cur === t[0] ? 'aria-current="true"' : '') + '>' + t[1] + '<i>' + t[2] + '</i></button>'; }).join('') + '</div>'; }
  function fsel(path, label, opts, cur) { return '<label class="bo-f"><span>' + label + '</span><select class="in" data-bind="' + path + '" data-re>' + opts.map(function (o) { return '<option value="' + o[0] + '" ' + (String(cur) === String(o[0]) ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function ftxt(path, label, ph, cur) { return '<label class="bo-f wide"><span>' + label + '</span><input class="in" data-bind="' + path + '" data-re value="' + esc(cur) + '" placeholder="' + ph + '"></label>'; }
  function fbar(inner, id) { return '<div class="bo-filters">' + inner + '<button class="btn line sm" data-a="boclear" data-t="' + id + '">Clear filters</button></div>'; }

  /* cols: [{k, h, v: row => value used for sorting and CSV, r: row => html (optional), num, w}] */
  function grid(id, cols, rows, o) {
    o = o || {}; var s = st(id), list = rows.slice();
    GR[id] = { cols: cols, rows: list };
    if (s.sort) { var c = cols.filter(function (x) { return x.k === s.sort; })[0]; if (c) { list.sort(function (a, b) { var x = c.v(a), y = c.v(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * s.dir; }); } }
    var per = Number(s.per) || 10, pages = Math.max(1, Math.ceil(list.length / per)); if (s.page > pages) { s.page = pages; } if (s.page < 1) { s.page = 1; }
    var slice = list.slice((s.page - 1) * per, s.page * per), key = o.key || function (r) { return r.ref || r.id; };
    var allOn = slice.length && slice.every(function (r) { return s.sel[key(r)]; });
    var head = '<tr>' + (o.check === false ? '' : '<th class="bo-ck"><input type="checkbox" data-a="bosall" data-t="' + id + '" ' + (allOn ? 'checked' : '') + ' aria-label="Select all on this page"></th>') + cols.map(function (c) { var on = s.sort === c.k; return '<th class="' + (c.num ? 'num ' : '') + (on ? 'sorted' : '') + '"><button data-a="bosort" data-t="' + id + '" data-k="' + c.k + '">' + c.h + '<span class="bo-ar">' + (on ? (s.dir > 0 ? '&#9650;' : '&#9660;') : '&#8693;') + '</span></button></th>'; }).join('') + (o.act ? '<th></th>' : '') + '</tr>';
    var body = slice.map(function (r) {
      var k = key(r);
      return '<tr class="' + (o.click ? 'click ' : '') + (s.sel[k] ? 'picked' : '') + '"' + (o.click ? ' data-a="' + o.click + '" data-ref="' + k + '" data-id="' + k + '"' : '') + '>' + (o.check === false ? '' : '<td class="bo-ck" data-stop="1"><input type="checkbox" data-a="bosel" data-t="' + id + '" data-k="' + esc(k) + '" ' + (s.sel[k] ? 'checked' : '') + ' aria-label="Select row"></td>') +
        cols.map(function (c) { return '<td class="' + (c.num ? 'num' : '') + '">' + (c.r ? c.r(r) : esc(c.v(r))) + '</td>'; }).join('') + (o.act ? '<td class="bo-act" data-stop="1">' + o.act(r) + '</td>' : '') + '</tr>';
    }).join('') || '<tr><td colspan="' + (cols.length + 2) + '" class="bo-none">' + (o.empty || 'Nothing to show.') + '</td></tr>';
    var nsel = Object.keys(s.sel).filter(function (k) { return s.sel[k] && list.some(function (r) { return key(r) === k; }); }).length;
    var pg = ''; for (var p = 1; p <= pages; p++) { if (pages > 7 && p > 3 && p < pages - 1 && Math.abs(p - s.page) > 1) { if (pg.slice(-4) !== '</i>') { pg += '<i>…</i>'; } continue; } pg += '<button data-a="bopage" data-t="' + id + '" data-p="' + p + '" ' + (p === s.page ? 'aria-current="true"' : '') + '>' + p + '</button>'; }
    var bar = nsel ? '<div class="bo-sel"><b>' + nsel + ' selected</b><button class="btn line sm" data-a="boexport" data-t="' + id + '" data-sel="1">Export selected</button><button class="btn ghost sm" data-a="boclearsel" data-t="' + id + '">Clear selection</button></div>' : '';
    return '<div class="card bo-card">' + bar + '<div class="scroll"><table class="bo-t"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div><div class="bo-foot"><span class="muted">' + list.length + ' ' + (o.noun || 'rows') + '</span><div class="bo-pg"><button data-a="bopage" data-t="' + id + '" data-p="' + (s.page - 1) + '" ' + (s.page <= 1 ? 'disabled' : '') + ' aria-label="Previous page">&lsaquo;</button>' + pg + '<button data-a="bopage" data-t="' + id + '" data-p="' + (s.page + 1) + '" ' + (s.page >= pages ? 'disabled' : '') + ' aria-label="Next page">&rsaquo;</button></div><label class="bo-per"><span class="muted">Rows per page</span><select class="in" data-bind="bo.' + id + '.per" data-re>' + [10, 25, 50].map(function (n) { return '<option ' + (per === n ? 'selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div></div>';
  }
  A.bosort = function (d) { var s = st(d.t); if (s.sort === d.k) { s.dir = -s.dir; } else { s.sort = d.k; s.dir = 1; } TE.render(true); };
  A.bopage = function (d) { st(d.t).page = Number(d.p); TE.render(true); };
  A.botab = function (d) { var s = st(d.t); s.tab = d.k; s.page = 1; TE.render(true); };
  A.bosel = function (d, e) { st(d.t).sel[d.k] = e.target.checked; TE.render(true); };
  A.bosall = function (d, e) { var s = st(d.t), g = GR[d.t]; var per = Number(s.per) || 10, key = function (r) { return r.ref || r.id; }; g.rows.slice((s.page - 1) * per, s.page * per).forEach(function (r) { s.sel[key(r)] = e.target.checked; }); TE.render(true); };
  A.boclearsel = function (d) { st(d.t).sel = {}; TE.render(true); };
  A.boclear = function (d) { var s = st(d.t); s.q = ''; s.f1 = 'all'; s.f2 = 'all'; s.page = 1; TE.render(true); };
  A.boexport = function (d) {
    var g = GR[d.t], s = st(d.t), key = function (r) { return r.ref || r.id; }, rows = d.sel ? g.rows.filter(function (r) { return s.sel[key(r)]; }) : g.rows;
    function cell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var csv = [g.cols.map(function (c) { return cell(c.h); }).join(',')].concat(rows.map(function (r) { return g.cols.map(function (c) { return cell(c.v(r)); }).join(','); })).join('\n'), name = d.t + '.csv', n = rows.length + ' row' + (rows.length === 1 ? '' : 's');
    function fallback() {
      S.csvText = csv;
      TE.modal('<div class="pad-l stack"><h3>Export ' + esc(name) + '</h3><p class="small muted">Direct file download is not available in this view. Select the text below, copy it and paste it into a spreadsheet or a text file saved as ' + esc(name) + '.</p><textarea class="in" rows="10" readonly style="font-family:monospace;font-size:12px" onfocus="this.select()">' + esc(csv) + '</textarea><div class="row" style="gap:10px"><button class="btn" data-a="csvcopy">Copy to clipboard</button><button class="btn line" data-a="closemodal">Close</button></div></div>');
    }
    if (!window.claude) {
      try { var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); TE.toast(n + ' exported to ' + name + '.'); } catch (x) { fallback(); }
      return;
    }
    var use = window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(null);
    Promise.resolve(use).then(function (dl) {
      if (!dl) { fallback(); return; }
      return dl.save({ filename: name, data: csv }).then(function () { TE.toast(n + ' exported to ' + name + '.'); }, function (err) { if (err && err.code === 'declined') { return; } fallback(); });
    }, fallback);
  };
  A.csvcopy = function () {
    var t = S.csvText || '';
    function ok() { TE.toast('The CSV data has been copied to the clipboard.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, function () { var x = document.querySelector('.modal textarea, textarea[readonly]'); if (x) { x.select(); document.execCommand('copy'); ok(); } }); }
    else { var x = document.querySelector('textarea[readonly]'); if (x) { x.select(); document.execCommand('copy'); ok(); } }
  };
  A.applyq = function () { TE.render(true); };

  /* ---------- booking table, shared by agency and admin ---------- */
  function refState(b) { return b.refund ? (b.refund.step === 1 ? 'Waiting for agency' : b.refund.step === 2 ? 'Ready to send' : 'Refund sent') : ''; }
  function bookCols(admin) {
    var c = [
      { k: 'ref', h: 'Booking', v: function (b) { return b.ref; }, r: function (b) { return '<b>' + b.ref + '</b>'; } },
      { k: 'who', h: 'Customer', v: function (b) { return b.name; }, r: function (b) { return '<b>' + esc(b.name) + '</b><div class="small muted">' + esc(b.phone) + '</div>'; } },
      { k: 'what', h: 'Booking details', v: function (b) { return TE.title(b); }, r: function (b) { return '<div class="wr">' + esc(TE.title(b)) + '<div class="small muted" style="white-space:normal">' + esc(TE.sub(b)) + '</div></div>'; } },
      { k: 'type', h: 'Type', v: function (b) { return b.kind.charAt(0).toUpperCase() + b.kind.slice(1); } },
      { k: 'date', h: 'Travel date', v: function (b) { return b.legs ? b.legs[0].date : b.date; }, r: function (b) { return TE.dt(b.legs ? b.legs[0].date : b.date); } },
      { k: 'created', h: 'Booked on', v: function (b) { return b.created; }, r: function (b) { return TE.dt(b.created); } }
    ];
    if (admin) { c.splice(3, 0, { k: 'ag', h: 'Agency', v: function (b) { return TE.agency(b.a).short; } }); }
    c.push({ k: 'total', h: 'Total', num: true, v: function (b) { return b.total; }, r: function (b) { return tk(b.total); } });
    c.push({ k: 'pay', h: 'Payment', v: function (b) { return b.method === '-' ? 'Not paid' : b.method; }, r: function (b) { return b.method === '-' ? '<span class="muted">Not paid</span>' : esc(b.method) + '<div class="small muted">' + esc(b.txn) + '</div>'; } });
    c.push({ k: 'status', h: 'Status', v: function (b) { return b.status; }, r: function (b) { return '<span class="bo-st ' + (b.status === 'Confirmed' ? 'good' : b.status === 'Cancelled' ? 'bad' : 'warn') + '">' + esc(TE.stat(b.status)) + '</span>' + (b.refund ? '<div class="small muted">' + refState(b) + '</div>' : ''); } });
    return c;
  }
  function bookingList(id, base, admin, title) {
    var s = st(id), cnt = function (f) { return base.filter(f).length; };
    var tb = [['all', 'All', base.length], ['Confirmed', 'Confirmed', cnt(function (b) { return b.status === 'Confirmed'; })], ['Pending payment', 'Pending payment', cnt(function (b) { return b.status === 'Pending payment'; })], ['Cancelled', 'Cancelled', cnt(function (b) { return b.status === 'Cancelled'; })], ['refund', 'Refunds', cnt(function (b) { return !!b.refund; })]];
    var q = s.q.toLowerCase().trim();
    var rows = base.filter(function (b) {
      if (s.tab === 'refund' ? !b.refund : (s.tab !== 'all' && b.status !== s.tab)) { return false; }
      if (s.f1 !== 'all' && b.kind !== s.f1) { return false; }
      var dd = b.legs ? b.legs[0].date : b.date; if (s.f2 === 'upcoming' && dd < TODAY) { return false; } if (s.f2 === 'past' && dd >= TODAY) { return false; }
      if (admin && s.ag !== undefined && s.ag !== 'all' && b.a !== s.ag) { return false; }
      return !q || (b.ref + ' ' + b.name + ' ' + b.phone + ' ' + TE.title(b)).toLowerCase().indexOf(q) >= 0;
    });
    var filters = ftxt('bo.' + id + '.q', 'Booking, customer or phone', 'Type and press Enter', s.q) + fsel('bo.' + id + '.f1', 'Type', [['all', 'All types'], ['hotel', 'Hotel'], ['flight', 'Flight'], ['package', 'Package']], s.f1) + fsel('bo.' + id + '.f2', 'Travel date', [['all', 'Any time'], ['upcoming', 'Upcoming'], ['past', 'Past']], s.f2) + (admin ? fsel('bo.' + id + '.ag', 'Agency', [['all', 'All agencies']].concat(S.agencies.map(function (a) { return [a.id, a.short]; })), s.ag || 'all') : '');
    return tabs(id, tb, s.tab) + fbar(filters, id) + grid(id, bookCols(admin), rows, { click: 'openbk', noun: 'bookings', empty: 'No bookings match these filters.' });
  }
  function exportBtn(id) { return '<button class="btn line" data-a="boexport" data-t="' + id + '">Export to CSV</button>'; }

  /* ---------- drawer ---------- */
  function drawer(b) {
    var P = D.POLICY[b.pol], acts = '';
    if (S.role === 'agency' && b.refund && b.refund.step === 1) { acts = '<button class="btn" data-a="approverefund" data-ref="' + b.ref + '">Approve refund of ' + tk(b.refund.amount) + '</button>'; }
    if (S.role === 'admin' && b.refund && b.refund.step === 2) { acts = '<button class="btn" data-a="release" data-ref="' + b.ref + '">Send refund of ' + tk(b.refund.amount) + '</button>'; }
    return '<div class="row between"><h3>' + b.ref + '</h3><button class="btn ghost sm" data-a="closedrawer">Close</button></div><div style="margin:8px 0">' + TE.pill(b.status) + '</div><div class="dl"><span>Trip</span><b>' + esc(TE.title(b)) + '</b><span>Details</span><b>' + esc(TE.sub(b)) + '</b><span>Traveller</span><b>' + esc(b.name) + '</b><span>Phone</span><b>' + esc(b.phone) + '</b>' + (TE.seatsOf(b).length ? '<span>Seats</span><b>' + TE.seatsOf(b).join(', ') + '</b>' : '') + '<span>Sold by</span><b>' + esc(TE.agency(b.a).name) + '</b><span>Booked on</span><b>' + TE.dt(b.created) + '</b><span>Payment</span><b>' + esc(b.method === '-' ? 'Not paid' : b.method) + (b.txn ? ' · ' + b.txn : '') + '</b><span>Total</span><b>' + tk(b.total) + '</b><span>Cancellation</span><b>' + esc(P.label) + '</b>' + (b.refund ? '<span>Refund</span><b>' + tk(b.refund.amount) + ' · ' + refState(b) + '</b>' : '') + '</div><div style="margin-top:18px">' + acts + '</div>';
  }
  A.openbk = function (d) { S.drawerRef = d.ref; S.drawer = drawer(TE.booking(d.ref)); TE.render(true); };
  A.approverefund = function (d) { var b = TE.booking(d.ref); b.refund.step = 2; S.drawer = drawer(b); TE.render(true); TE.toast('Refund approved. The platform administrator will now release the payment to the traveller.'); };

  /* ---------- agency ---------- */
  function recent(list, n, admin) {
    var rows = list.slice().sort(function (a, b) { return b.created.localeCompare(a.created); }).slice(0, n);
    return '<div class="card bo-card"><div class="bo-ch"><b>Latest bookings</b><button class="btn ghost sm" data-a="nav" data-to="' + (admin ? 'admin-bookings' : 'agency-bookings') + '">View all</button></div><div class="scroll"><table class="bo-t"><thead><tr><th>Booking</th><th>Customer</th><th>Details</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>' + rows.map(function (b) { return '<tr class="click" data-a="openbk" data-ref="' + b.ref + '"><td><b>' + b.ref + '</b></td><td>' + esc(b.name) + '</td><td><div class="wr">' + esc(TE.title(b)) + '</div></td><td class="num">' + tk(b.total) + '</td><td><span class="bo-st ' + (b.status === 'Confirmed' ? 'good' : b.status === 'Cancelled' ? 'bad' : 'warn') + '">' + esc(TE.stat(b.status)) + '</span></td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  function attention(items) {
    items = items.filter(function (i) { return i[0] > 0; });
    return '<div class="card bo-att"><div class="bo-ch"><b>Items requiring attention</b></div>' + (items.length ? items.map(function (i) { return '<div class="bo-ar2"><span class="bo-bub">' + i[0] + '</span><span>' + i[1] + '</span><button class="btn line sm" data-a="' + i[2] + '" data-to="' + i[3] + '"' + (i[4] ? ' data-t="' + i[4] + '" data-k="' + i[5] + '"' : '') + '>' + i[6] + '</button></div>'; }).join('') : '<div class="bo-none">There are no items requiring attention.</div>') + '</div>';
  }
  A.sbtoggle = function () { S.sbc = !S.sbc; TE.render(true); };
  A.gotab = function (d) { st(d.t).tab = d.k; TE.go(d.to); };

  V.agency = function () {
    var m = mine(), conf = m.filter(function (b) { return b.status === 'Confirmed'; }), rev = conf.reduce(function (s, b) { return s + b.total; }, 0), live = 0, paused = 0;
    [S.hotels, S.flights, S.packs].forEach(function (L) { L.forEach(function (e) { var s = TE.sellerOf(e, ME); if (s) { if (s.on) { live += 1; } else { paused += 1; } } }); });
    var pend = pendingRefunds(), unpaid = m.filter(function (b) { return b.status === 'Pending payment'; }).length;
    var body = '<div class="kpis">' + kpi('Bookings', m.length, conf.length + ' confirmed') + kpi('Revenue (confirmed)', tk(rev)) + kpi('Active listings', live, paused ? paused + ' inactive' : 'None inactive') + kpi('Refunds to approve', pend, pend ? 'Action required' : 'No action required', pend ? 'warn' : '') + '</div>' +
      '<div class="bo-two">' + chart('v', 'Bookings per week', function (n) { return Math.round(n); }) + attention([[pend, 'Refund requests awaiting your approval', 'gotab', 'agency-bookings', 'agency-bookings', 'refund', 'Review'], [unpaid, 'Bookings with payment pending', 'gotab', 'agency-bookings', 'agency-bookings', 'Pending payment', 'View'], [paused, 'Inactive listings are not visible to travellers', 'nav', 'agency-listings', '', '', 'Open']]) + '</div>' + recent(m, 6, false);
    return shell('agency', 'agency', 'Dashboard', 'Performance summary for Skyline Tours & Travels', body);
  };
  V['agency-bookings'] = function () { return shell('agency', 'agency-bookings', 'Bookings', 'All bookings made with Skyline Tours & Travels. Select a row to view its details.', bookingList('agency-bookings', mine(), false), exportBtn('agency-bookings')); };

  V['agency-customers'] = function () {
    var s = st('agency-customers'), map = {};
    mine().forEach(function (b) { var k = b.name + '|' + b.phone, c = map[k] = map[k] || { id: k, name: b.name, phone: b.phone, n: 0, last: '', spent: 0 }; c.n += 1; if (b.created > c.last) { c.last = b.created; } if (b.status === 'Confirmed') { c.spent += b.total; } });
    var q = s.q.toLowerCase().trim(), rows = Object.keys(map).map(function (k) { return map[k]; }).filter(function (c) { return !q || (c.name + c.phone).toLowerCase().indexOf(q) >= 0; });
    var cols = [{ k: 'name', h: 'Customer', v: function (c) { return c.name; }, r: function (c) { return '<span class="bo-av">' + initials(c.name) + '</span><b>' + esc(c.name) + '</b>'; } }, { k: 'phone', h: 'Phone', v: function (c) { return c.phone; } }, { k: 'n', h: 'Bookings', num: true, v: function (c) { return c.n; } }, { k: 'last', h: 'Last booking', v: function (c) { return c.last; }, r: function (c) { return TE.dt(c.last); } }, { k: 'spent', h: 'Paid', num: true, v: function (c) { return c.spent; }, r: function (c) { return tk(c.spent); } }];
    return shell('agency', 'agency-customers', 'Customers', 'Customers who have booked with your agency', fbar(ftxt('bo.agency-customers.q', 'Search customers', 'Name or phone, then Enter', s.q), 'agency-customers') + grid('agency-customers', cols, rows, { noun: 'customers', key: function (c) { return c.id; }, check: false, empty: 'No customers yet.' }), exportBtn('agency-customers'));
  };

  function ent(kind, id) { return kind === 'Hotel' ? TE.hotel(id) : kind === 'Flight' ? TE.flight(id) : TE.pack(id); }
  V['agency-listings'] = function () {
    var s = st('agency-listings'), all = [];
    function add(kind, L, nm, unit) { L.forEach(function (e) { var x = TE.sellerOf(e, ME); if (x) { all.push({ id: kind + '|' + e.id, kind: kind, eid: e.id, name: nm(e), price: x.price, pol: x.pol, left: x.left, on: x.on, unit: unit, step: kind === 'Package' ? 500 : 100 }); } }); }
    add('Hotel', S.hotels, function (e) { return e.name; }, 'per night'); add('Flight', S.flights.filter(function (f) { return !f.rev; }), function (e) { return e.no + ' · DAC to ' + e.to.toUpperCase(); }, 'per person'); add('Package', S.packs, function (e) { return e.name; }, 'per person');
    var cnt = function (f) { return all.filter(f).length; }, q = s.q.toLowerCase().trim();
    var rows = all.filter(function (r) { return (s.tab === 'all' || (s.tab === 'live' ? r.on : s.tab === 'paused' ? !r.on : r.kind === s.tab)) && (!q || r.name.toLowerCase().indexOf(q) >= 0); });
    var cols = [{ k: 'kind', h: 'Type', v: function (r) { return r.kind; } }, { k: 'name', h: 'Listing', v: function (r) { return r.name; }, r: function (r) { return '<b>' + esc(r.name) + '</b>'; } },
      { k: 'price', h: 'Price', num: true, v: function (r) { return r.price; }, r: function (r) { return '<div class="stepper"><button data-a="price" data-kind="' + r.kind + '" data-id="' + r.eid + '" data-d="-' + r.step + '" aria-label="Lower price">−</button><span>' + tk(r.price) + '</span><button data-a="price" data-kind="' + r.kind + '" data-id="' + r.eid + '" data-d="' + r.step + '" aria-label="Raise price">+</button></div><div class="small muted">' + r.unit + '</div>'; } },
      { k: 'pol', h: 'Cancellation', v: function (r) { return D.POLICY[r.pol].label; } }, { k: 'left', h: 'Left', num: true, v: function (r) { return r.left; } },
      { k: 'on', h: 'Status', v: function (r) { return r.on ? 'Active' : 'Inactive'; }, r: function (r) { return '<span class="bo-st ' + (r.on ? 'good' : '') + '">' + (r.on ? 'Active' : 'Inactive') + '</span>'; } }];
    return shell('agency', 'agency-listings', 'Listings and prices', 'Update prices and manage the availability of your listings. Changes are visible to travellers immediately.',
      tabs('agency-listings', [['all', 'All', all.length], ['live', 'Active', cnt(function (r) { return r.on; })], ['paused', 'Inactive', cnt(function (r) { return !r.on; })], ['Hotel', 'Hotels', cnt(function (r) { return r.kind === 'Hotel'; })], ['Flight', 'Flights', cnt(function (r) { return r.kind === 'Flight'; })], ['Package', 'Packages', cnt(function (r) { return r.kind === 'Package'; })]], s.tab) + fbar(ftxt('bo.agency-listings.q', 'Search listings', 'Name, then Enter', s.q), 'agency-listings') +
      grid('agency-listings', cols, rows, { noun: 'listings', key: function (r) { return r.id; }, check: false, empty: 'You have no listings yet.', act: function (r) { return '<button class="sw' + (r.on ? ' on' : '') + '" role="switch" aria-checked="' + r.on + '" aria-label="' + (r.on ? 'Deactivate' : 'Activate') + ' this listing" data-a="toggle" data-kind="' + r.kind + '" data-id="' + r.eid + '"><i></i></button>'; } }), exportBtn('agency-listings'));
  };
  A.price = function (d) { var s = TE.sellerOf(ent(d.kind, d.id), ME); s.price = Math.max(500, s.price + Number(d.d)); TE.render(true); };
  A.toggle = function (d) { var s = TE.sellerOf(ent(d.kind, d.id), ME); s.on = !s.on; TE.render(true); TE.toast(s.on ? 'The listing has been activated.' : 'The listing has been deactivated.'); };

  V['agency-plan'] = function () {
    var paid = !!S.invPaid;
    var inv = [{ id: 'December 2026', due: '5 December 2026', pay: paid ? 'bKash, 2 December 2026' : 'Not yet paid', st: paid ? 'Paid' : 'Unpaid' }, { id: 'November 2026', due: '5 November 2026', pay: 'bKash, 4 November 2026', st: 'Paid' }, { id: 'October 2026', due: '5 October 2026', pay: 'bKash, 3 October 2026', st: 'Paid' }, { id: 'September 2026', due: '5 September 2026', pay: 'Bank transfer, 4 September 2026', st: 'Paid' }];
    var cols = [{ k: 'id', h: 'Invoice', v: function (r) { return r.id; }, r: function (r) { return '<b>' + r.id + '</b>'; } }, { k: 'due', h: 'Due date', v: function (r) { return r.due; } }, { k: 'amt', h: 'Amount', num: true, v: function () { return 5000; }, r: function () { return tk(5000); } }, { k: 'pay', h: 'Payment', v: function (r) { return r.pay; } }, { k: 'st', h: 'Status', v: function (r) { return r.st; }, r: function (r) { return '<span class="bo-st ' + (r.st === 'Paid' ? 'good' : 'warn') + '">' + r.st + '</span>'; } }];
    var body = '<div class="bo-sum"><div class="card pad-l"><span class="small muted">Current plan</span><div class="bo-big">Agency plan</div><div>' + tk(5000) + ' per month</div><div style="margin-top:8px"><span class="bo-st good">Active</span></div></div>' +
      '<div class="card pad-l"><span class="small muted">Amount due</span><div class="bo-big">' + (paid ? tk(0) : tk(5000)) + '</div><div>' + (paid ? 'There is no outstanding invoice.' : 'December 2026 invoice, due on 5 December 2026') + '</div>' + (paid ? '' : '<div style="margin-top:8px"><button class="btn" data-a="payinv">Pay now</button></div>') + '</div>' +
      '<div class="card pad-l"><span class="small muted">Billing cycle</span><div class="bo-big">Monthly</div><div>Invoiced on the 5th of each month</div><div class="small muted" style="margin-top:8px">The subscription may be cancelled at any time before the next invoice date.</div></div></div>' +
      '<h2 class="bo-h2">Invoice history</h2>' + grid('agency-plan', cols, inv, { noun: 'invoices', key: function (r) { return r.id; }, check: false, act: function (r) { return r.st === 'Unpaid' ? '<button class="btn line sm" data-a="payinv">Pay</button>' : ''; } });
    return shell('agency', 'agency-plan', 'Plan and billing', 'Subscription details and invoice history', body);
  };
  A.payinv = function () { S.invPaid = true; TE.render(true); TE.toast('Payment for the December 2026 invoice has been recorded.'); };

  /* ---------- admin ---------- */
  V.admin = function () {
    var act = S.agencies.filter(function (a) { return a.status === 'Active'; }).length, conf = S.bookings.filter(function (b) { return b.status === 'Confirmed'; }), gmv = conf.reduce(function (s, b) { return s + b.total; }, 0), open = S.tickets.filter(function (x) { return x.status === 'Open'; }).length;
    var wait = S.agencies.filter(function (a) { return a.status === 'Pending'; }).length, rdy = S.bookings.filter(function (b) { return b.refund && b.refund.step === 2; }).length;
    var body = '<div class="kpis">' + kpi('Active agencies', act, (S.agencies.length - act) + ' waiting or suspended') + kpi('Bookings', S.bookings.length, conf.length + ' confirmed') + kpi('Booking value', tk(gmv)) + kpi('Open tickets', open, 'Failed payments: ' + S.failures, open ? 'warn' : '') + '</div>' +
      '<div class="bo-two">' + chart('r', 'Booking value per week (৳ thousand)', function (n) { return Math.round(n); }) + attention([[wait, 'Agencies are waiting for approval', 'gotab', 'admin-agencies', 'admin-agencies', 'Pending', 'Review'], [rdy, 'Refunds are approved and ready to send', 'nav', 'admin-payments', '', '', 'Send'], [open, 'Support tickets are open', 'gotab', 'admin-support', 'admin-support', 'Open', 'Reply']]) + '</div>' + recent(S.bookings, 6, true);
    return shell('admin', 'admin', 'Overview', 'Platform summary', body);
  };
  V['admin-bookings'] = function () { return shell('admin', 'admin-bookings', 'Bookings', 'All bookings from every agency. Select a row to view its details.', bookingList('admin-bookings', S.bookings, true), exportBtn('admin-bookings')); };

  V['admin-agencies'] = function () {
    var s = st('admin-agencies'), q = s.q.toLowerCase().trim(), cnt = function (x) { return S.agencies.filter(function (a) { return a.status === x; }).length; };
    var rows = S.agencies.filter(function (a) { return (s.tab === 'all' || a.status === s.tab) && (!q || (a.name + a.city).toLowerCase().indexOf(q) >= 0); });
    function nb(a) { return S.bookings.filter(function (b) { return b.a === a.id; }); }
    var cols = [{ k: 'name', h: 'Agency', v: function (a) { return a.name; }, r: function (a) { return '<div style="display:flex;align-items:center"><span class="bo-av">' + initials(a.short) + '</span><span><b>' + esc(a.name) + '</b><div class="small muted">Agency ID ' + esc(a.id.toUpperCase()) + '</div></span></div>'; } }, { k: 'city', h: 'City', v: function (a) { return a.city; } }, { k: 'joined', h: 'Joined', v: function (a) { return a.joined; }, r: function (a) { return TE.dt(a.joined); } },
      { k: 'bk', h: 'Bookings', num: true, v: function (a) { return nb(a).length; } }, { k: 'rev', h: 'Confirmed value', num: true, v: function (a) { return nb(a).filter(function (b) { return b.status === 'Confirmed'; }).reduce(function (t, b) { return t + b.total; }, 0); }, r: function (a) { return tk(nb(a).filter(function (b) { return b.status === 'Confirmed'; }).reduce(function (t, b) { return t + b.total; }, 0)); } },
      { k: 'status', h: 'Status', v: function (a) { return a.status; }, r: function (a) { return '<span class="bo-st ' + (a.status === 'Active' ? 'good' : a.status === 'Suspended' ? 'bad' : 'warn') + '">' + (a.status === 'Pending' ? 'Awaiting approval' : a.status) + '</span>'; } }];
    return shell('admin', 'admin-agencies', 'Agencies', 'Approve new agencies and suspend agencies that breach the platform terms',
      tabs('admin-agencies', [['all', 'All agencies', S.agencies.length], ['Active', 'Active', cnt('Active')], ['Pending', 'Waiting for approval', cnt('Pending')], ['Suspended', 'Suspended', cnt('Suspended')]], s.tab) + fbar(ftxt('bo.admin-agencies.q', 'Search agencies', 'Name or city, then Enter', s.q), 'admin-agencies') +
      grid('admin-agencies', cols, rows, { noun: 'agencies', key: function (a) { return a.id; }, check: false, act: function (a) { return a.status === 'Pending' ? '<button class="btn sm" data-a="agstatus" data-id="' + a.id + '" data-s="Active">Approve</button>' : a.status === 'Active' ? '<button class="btn danger sm" data-a="agstatus" data-id="' + a.id + '" data-s="Suspended">Suspend</button>' : '<button class="btn line sm" data-a="agstatus" data-id="' + a.id + '" data-s="Active">Reinstate</button>'; } }), exportBtn('admin-agencies'));
  };
  A.agstatus = function (d) { var a = TE.agency(d.id); a.status = d.s; TE.render(true); TE.toast('Agency status changed to ' + d.s + '.' + (d.s === 'Suspended' ? ' Its listings are no longer visible to travellers.' : '')); };

  V['admin-payments'] = function () {
    var s = st('admin-payments', { tab: 'refund' }), paid = S.bookings.filter(function (b) { return b.txn; }), ref = S.bookings.filter(function (b) { return b.refund; }), q = s.q.toLowerCase().trim();
    var f = function (b) { return !q || (b.ref + b.name + b.method + (b.txn || '')).toLowerCase().indexOf(q) >= 0; };
    var inner;
    if (s.tab === 'refund' || s.tab === 'all') {
      var cols = [{ k: 'ref', h: 'Booking', v: function (b) { return b.ref; }, r: function (b) { return '<b>' + b.ref + '</b>'; } }, { k: 'who', h: 'Traveller', v: function (b) { return b.name; } }, { k: 'amt', h: 'Refund', num: true, v: function (b) { return b.refund.amount; }, r: function (b) { return tk(b.refund.amount); } }, { k: 'to', h: 'Goes to', v: function (b) { return b.method; } }, { k: 'ag', h: 'Agency', v: function (b) { return TE.agency(b.a).short; } },
        { k: 'st', h: 'Status', v: function (b) { return refState(b); }, r: function (b) { return '<span class="bo-txt ' + (b.refund.step === 3 ? 'good' : 'warn') + '">' + refState(b).toUpperCase() + '</span>'; } }];
      inner = grid('admin-payments', cols, ref.filter(f), { noun: 'refunds', check: false, empty: 'No refunds yet.', click: 'openbk', act: function (b) { return b.refund.step === 2 ? '<button class="btn sm" data-a="release" data-ref="' + b.ref + '">Send refund</button>' : ''; } });
    } else {
      var c2 = [{ k: 'ref', h: 'Booking', v: function (b) { return b.ref; }, r: function (b) { return '<b>' + b.ref + '</b>'; } }, { k: 'who', h: 'Traveller', v: function (b) { return b.name; } }, { k: 'm', h: 'Method', v: function (b) { return b.method; } }, { k: 'tx', h: 'Transaction', v: function (b) { return b.txn; } }, { k: 'amt', h: 'Amount', num: true, v: function (b) { return b.total; }, r: function (b) { return tk(b.total); } }, { k: 'st', h: 'Booking', v: function (b) { return b.status === 'Cancelled' ? 'Cancelled' : 'Confirmed'; }, r: function (b) { return '<span class="bo-st ' + (b.status === 'Cancelled' ? 'bad' : 'good') + '">' + (b.status === 'Cancelled' ? 'Cancelled' : 'Confirmed') + '</span>'; } }];
      inner = grid('admin-payments', c2, paid.filter(f), { noun: 'payments', check: false, click: 'openbk' });
    }
    return shell('admin', 'admin-payments', 'Payments and refunds', 'Refunds are released only after the agency has approved them',
      tabs('admin-payments', [['refund', 'Refund queue', ref.length], ['pay', 'Payments received', paid.length]], s.tab === 'all' ? 'refund' : s.tab) + fbar(ftxt('bo.admin-payments.q', 'Search', 'Booking, name or transaction, then Enter', s.q), 'admin-payments') + inner, exportBtn('admin-payments'));
  };
  A.release = function (d) { var b = TE.booking(d.ref); b.refund.step = 3; var em = TE.mailRefund ? TE.mailRefund(b) : ''; if (S.drawer) { S.drawer = drawer(b); } TE.render(true); TE.toast('Refund of ' + tk(b.refund.amount) + ' sent to ' + b.name + ' via ' + b.method + (em ? '. ' + em : '')); };

  V['admin-support'] = function () {
    var s = st('admin-support'), q = s.q.toLowerCase().trim(), cnt = function (x) { return S.tickets.filter(function (t) { return t.status === x; }).length; };
    var rows = S.tickets.filter(function (t) { return (s.tab === 'all' || t.status === s.tab) && (!q || (t.id + t.name + t.subject).toLowerCase().indexOf(q) >= 0); });
    var cols = [{ k: 'id', h: 'Ticket', v: function (t) { return t.id; }, r: function (t) { return '<b>' + t.id + '</b>'; } }, { k: 'name', h: 'From', v: function (t) { return t.name; } }, { k: 'sub', h: 'Subject', v: function (t) { return t.subject; } }, { k: 'pr', h: 'Priority', v: function (t) { return t.priority; }, r: function (t) { return '<span class="bo-st ' + (t.priority === 'High' ? 'bad' : t.priority === 'Medium' ? 'warn' : '') + '">' + t.priority + '</span>'; } }, { k: 'cr', h: 'Created', v: function (t) { return t.created; }, r: function (t) { return TE.dt(t.created); } },
      { k: 'st', h: 'Status', v: function (t) { return t.status; }, r: function (t) { return '<span class="bo-st ' + (t.status === 'Resolved' ? 'good' : 'warn') + '">' + t.status + '</span>'; } }];
    return shell('admin', 'admin-support', 'Support tickets', 'Select a ticket to review the request and respond',
      tabs('admin-support', [['all', 'All', S.tickets.length], ['Open', 'Open', cnt('Open')], ['Resolved', 'Resolved', cnt('Resolved')]], s.tab) + fbar(ftxt('bo.admin-support.q', 'Search tickets', 'Ticket, name or subject, then Enter', s.q), 'admin-support') +
      grid('admin-support', cols, rows, { noun: 'tickets', click: 'openticket', check: false, act: function (t) { return '<button class="btn line sm" data-a="openticket" data-id="' + t.id + '">Open</button>'; } }), exportBtn('admin-support'));
  };
  function tdrawer(x) { return '<div class="row between"><h3>' + x.id + '</h3><button class="btn ghost sm" data-a="closedrawer">Close</button></div><div style="margin:8px 0" class="row">' + TE.pill(x.priority) + TE.pill(x.status) + '</div><b>' + esc(x.subject) + '</b><p class="small muted">' + esc(x.name) + ' · ' + TE.dt(x.created) + '</p><p style="margin:12px 0">' + esc(x.message) + '</p>' + (x.reply ? '<div class="alert good"><b>Response</b><br>' + esc(x.reply) + '</div>' : '<label class="fld"><span>Response to the traveller</span><textarea class="in" rows="5" data-bind="reply" placeholder="Type your response here">' + esc(S.reply || '') + '</textarea></label><div style="margin-top:12px"><button class="btn" data-a="sendreply" data-id="' + x.id + '">Send response</button></div>'); }
  A.openticket = function (d) { S.reply = ''; S.drawer = tdrawer(S.tickets.filter(function (x) { return x.id === d.id; })[0]); TE.render(true); };
  A.sendreply = function (d) {
    var x = S.tickets.filter(function (y) { return y.id === d.id; })[0]; if (!String(S.reply || '').trim()) { TE.toast('Please enter a response before sending.'); return; }
    x.reply = S.reply.trim(); x.status = 'Resolved'; S.drawer = tdrawer(x); TE.render(true); TE.toast('The response has been sent to the traveller.');
  };
})();
