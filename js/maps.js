/* TravelHere maps: inline SVG maps drawn from Natural Earth country outlines and real airport and city coordinates. */
(function () {
  var TE = window.TE, D = window.TE_DATA, GEO = window.TE_GEO || [];
  var CITY = { dac: [23.8103, 90.4125, 'Dhaka'], cxb: [21.4272, 92.0058, "Cox's Bazar"], cgp: [22.3569, 91.7832, 'Chittagong'], zyl: [24.8949, 91.8687, 'Sylhet'], rgm: [22.6533, 92.1732, 'Rangamati'], kua: [21.8189, 90.1205, 'Kuakata'], saj: [23.3817, 92.2933, 'Sajek Valley'], stm: [20.6272, 92.3227, "Saint Martin's Island"], sun: [22.8456, 89.5403, 'Khulna'], ban: [22.1953, 92.2184, 'Bandarban'] };
  var polys = null;
  function parsed() {
    if (polys) { return polys; }
    polys = GEO.map(function (s) { var a = s.split(' '), out = []; for (var i = 0; i < a.length; i += 2) { out.push([+a[i], +a[i + 1]]); } return out; });
    return polys;
  }
  function rad(x) { return x * Math.PI / 180; }
  TE.km = function (a, b) {
    var dl = rad(b[1] - a[1]), d1 = rad(a[0]), d2 = rad(b[0]), h = Math.pow(Math.sin((d2 - d1) / 2), 2) + Math.cos(d1) * Math.cos(d2) * Math.pow(Math.sin(dl / 2), 2);
    return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
  };
  /* box = [lon0, lat0, lon1, lat1]; marks = [{ll:[lat,lon], label, anchor}]; route = [[lat,lon],[lat,lon]] */
  function draw(box, W, H, marks, route) {
    var k = Math.cos(rad((box[1] + box[3]) / 2)), sx = W / ((box[2] - box[0]) * k), sy = H / (box[3] - box[1]), sc = Math.min(sx, sy);
    var ox = (W - (box[2] - box[0]) * k * sc) / 2, oy = (H - (box[3] - box[1]) * sc) / 2;
    function px(lon, lat) { return [ox + (lon - box[0]) * k * sc, oy + (box[3] - lat) * sc]; }
    var land = '';
    parsed().forEach(function (r) {
      var hit = false, i;
      for (i = 0; i < r.length; i++) { if (r[i][0] >= box[0] - 3 && r[i][0] <= box[2] + 3 && r[i][1] >= box[1] - 3 && r[i][1] <= box[3] + 3) { hit = true; break; } }
      if (!hit) { return; }
      land += 'M' + r.map(function (p) { var q = px(p[0], p[1]); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z';
    });
    var svg = '<svg class="mapsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Map"><rect width="' + W + '" height="' + H + '" fill="#d3e9f7"/>';
    var steps = [0.05, 0.1, 0.25, 0.5, 1, 2, 5], st = 5, j;
    for (j = 0; j < steps.length; j++) { if ((box[3] - box[1]) / steps[j] <= 5) { st = steps[j]; break; } }
    var g = '', t;
    for (t = Math.ceil(box[1] / st) * st; t < box[3]; t += st) { var yy = px(box[0], t)[1]; g += '<path d="M0 ' + yy.toFixed(1) + 'H' + W + '"/><text x="4" y="' + (yy - 3).toFixed(1) + '">' + t.toFixed(2).replace(/\.?0+$/, '') + '°N</text>'; }
    for (t = Math.ceil(box[0] / st) * st; t < box[2]; t += st) { var xx = px(t, box[1])[0]; g += '<path d="M' + xx.toFixed(1) + ' 0V' + H + '"/><text x="' + (xx + 3).toFixed(1) + '" y="' + (H - 5) + '">' + t.toFixed(2).replace(/\.?0+$/, '') + '°E</text>'; }
    if (W < 400) { g = ''; }
    svg += '<g class="grat" stroke="#fff" stroke-opacity=".7" stroke-width="1" fill="#6b8ba0" font-size="9" font-family="Lato,sans-serif" stroke-dasharray="2 4">' + g.replace(/<text/g, '<text stroke="none"') + '</g>';
    svg += '<path d="' + land + '" fill="none" stroke="#b9dcf1" stroke-width="6" stroke-linejoin="round"/><path d="' + land + '" fill="#f6f3e9" stroke="#a9c2cf" stroke-width=".9" stroke-linejoin="round"/>';
    Object.keys(CITY).forEach(function (key) {
      var c = CITY[key];
      if (c[1] < box[0] || c[1] > box[2] || c[0] < box[1] || c[0] > box[3]) { return; }
      if (marks.some(function (m) { return Math.abs(m.ll[0] - c[0]) < 0.06 && Math.abs(m.ll[1] - c[1]) < 0.06; })) { return; }
      var q = px(c[1], c[0]);
      svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.2" fill="#78909c" stroke="#fff" stroke-width="1.5"/><text x="' + (q[0] + 7).toFixed(1) + '" y="' + (q[1] + 3.5).toFixed(1) + '" font-size="10" font-family="Lato,sans-serif" fill="#455a64" stroke="#fff" stroke-width="2.5" paint-order="stroke">' + c[2] + '</text>';
    });
    if (route) {
      var a = px(route[0][1], route[0][0]), b = px(route[1][1], route[1][0]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, bend = Math.min(60, len * 0.18);
      var cx = mx - dy / len * bend, cy = my + dx / len * bend;
      svg += '<path d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + '" fill="none" stroke="#5e35b1" stroke-width="2" stroke-dasharray="6 5"/>';
    }
    marks.forEach(function (m) {
      var q = px(m.ll[1], m.ll[0]), right = m.anchor !== 'l', tx = q[0] + (right ? 10 : -10);
      if (m.ring) { svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="30" fill="#5e35b1" fill-opacity=".12" stroke="#5e35b1" stroke-width="1.5"/>'; }
      svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5.5" fill="' + (m.c || '#689f38') + '" stroke="#fff" stroke-width="2"/><text x="' + tx.toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="' + (right ? 'start' : 'end') + '" font-size="12.5" font-weight="700" fill="#263238" stroke="#fff" stroke-width="3" paint-order="stroke">' + TE.esc(m.label) + '</text>';
    });
    var pxkm = sc / 111.32, nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], km = 1, n;
    for (n = 0; n < nice.length; n++) { if (nice[n] * pxkm <= W * 0.28) { km = nice[n]; } }
    var bw = km * pxkm, by = H - 20;
    svg += '<g font-size="10" font-family="Lato,sans-serif" fill="#37474f"><rect x="' + (W - bw - 22).toFixed(1) + '" y="' + (by - 14) + '" width="' + (bw + 16).toFixed(1) + '" height="28" rx="3" fill="#fff" fill-opacity=".85"/><path d="M' + (W - bw - 14).toFixed(1) + ' ' + (by + 4) + 'V' + (by + 8) + 'H' + (W - 14) + 'V' + (by + 4) + '" fill="none" stroke="#37474f" stroke-width="1.5"/><text x="' + (W - bw - 14).toFixed(1) + '" y="' + (by - 2) + '">' + km + ' km</text></g>';
    if (W >= 400) svg += '<g transform="translate(' + (W - 26) + ' 8)"><circle cx="0" cy="12" r="13" fill="#fff" fill-opacity=".85"/><path d="M0 2L5 16L0 13L-5 16Z" fill="#455a64"/><text x="0" y="29" text-anchor="middle" font-size="9" font-family="Lato,sans-serif" fill="#455a64" display="none">N</text></g>';
    return svg + '</svg>';
  }
  TE.routeMap = function (from, to) {
    var A = D.APT[from], B = D.APT[to]; if (!A || !B) { return ''; }
    var padLat = Math.max(1.2, Math.abs(A[0] - B[0]) * 0.25), padLon = Math.max(1.5, Math.abs(A[1] - B[1]) * 0.2);
    var box = [Math.min(A[1], B[1]) - padLon, Math.min(A[0], B[0]) - padLat, Math.max(A[1], B[1]) + padLon, Math.max(A[0], B[0]) + padLat];
    var left = A[1] > B[1];
    var svg = draw(box, 640, 300, [{ ll: A, label: D.AIRPORT[from] + ' ' + D.DEST[from].name, anchor: left ? 'r' : 'l', c: '#689f38' }, { ll: B, label: D.AIRPORT[to] + ' ' + D.DEST[to].name, anchor: left ? 'l' : 'r', c: '#5e35b1' }], [A, B]);
    return '<section class="card mapcard"><div class="mapbox">' + svg + '</div><div class="mapinfo"><b>' + esc2(D.DEST[from].name) + ' to ' + esc2(D.DEST[to].name) + '</b><span class="small muted">Straight-line distance ' + TE.km(A, B).toLocaleString('en-US') + ' km between ' + D.AIRPORT[from] + ' and ' + D.AIRPORT[to] + '</span>' +
      '<a class="btn line sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(D.AIRPORT[from] + ' airport') + '&destination=' + encodeURIComponent(D.AIRPORT[to] + ' airport') + '">Open in Google Maps</a></div></section>';
  };
  function esc2(s) { return TE.esc(s); }
  function cityBox(c, W, H, span) {
    var k = Math.cos(rad(c[0])), lat = span, lon = span * (W / H) / k;
    return [c[1] - lon / 2, c[0] - lat / 2, c[1] + lon / 2, c[0] + lat / 2];
  }
  TE.hotelThumb = function (dest) {
    var c = CITY[dest]; if (!c) { return ''; }
    var hs = D.HOTELS.filter(function (h) { return h.dest === dest; });
    return '<div class="mthumb">' + draw(cityBox(c, 280, 130, 1.4), 280, 130, [{ ll: [c[0], c[1]], label: '', c: '#5e35b1' }], null) + '<button class="btn sm mview" data-a="hmap" data-d="' + dest + '">' + TE.ic('pin') + 'View map</button></div>';
  };
  TE.hotelsMapModal = function (dest) {
    var c = CITY[dest]; if (!c) { return ''; }
    var hs = D.HOTELS.filter(function (h) { return h.dest === dest; });
    var rows = hs.map(function (h) { var q = encodeURIComponent(h.name + ', ' + h.addr); return '<li><div><b>' + esc2(h.name) + '</b><span class="small muted">' + esc2(h.addr) + '</span></div><a class="btn line sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">Directions</a></li>'; }).join('');
    return '<h3>Stays in ' + esc2(D.DEST[dest].name) + '</h3><div class="mbig">' + draw(cityBox(c, 640, 300, 1.3), 640, 300, [{ ll: [c[0], c[1]], label: c[2], c: '#5e35b1' }], null) + '</div><ul class="mlist">' + rows + '</ul><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn line" data-a="closemodal">Close</button></div>';
  };
  TE.destMap = function (p) {
    var c = CITY[p.dest]; if (!c) { return ''; }
    var nm = D.DEST[p.dest].name, q = encodeURIComponent(nm + ', Bangladesh');
    var svg = draw(cityBox(c, 900, 300, 1.1), 900, 300, [{ ll: [c[0], c[1]], label: c[2], c: '#5e35b1', ring: 1 }], null);
    return '<section class="dsec" id="loc"><h2 class="sh">Location</h2><div class="locname">' + TE.ic('pin') + '<div><b>' + esc2(nm) + '</b><span class="small muted">Bangladesh</span></div></div><div class="card hmap2"><div class="mapbox">' + svg + '</div>' +
      '<div class="mapbar"><div class="row"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">Open in Google Maps</a><a class="btn line sm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query=' + q + '">OpenStreetMap</a></div></div></div></section>';
  };
  TE.cityMapSvg = function (dest, W, H) { var c = CITY[dest]; if (!c) { return ''; } return draw(cityBox(c, W, H, 1.1), W, H, [{ ll: [c[0], c[1]], label: c[2], c: '#5e35b1', ring: 1 }], null); };
  TE.hotelMap = function (h) {
    var c = CITY[h.dest]; if (!c) { return ''; }
    var q = encodeURIComponent(h.name + ', ' + h.addr);
    var near = (h.near || []).map(function (n) { return '<li><span>' + esc2(n[0]) + '</span><b>' + esc2(n[1]) + '</b></li>'; }).join('');
    var svg = draw(cityBox(c, 900, 300, 1.1), 900, 300, [{ ll: [c[0], c[1]], label: c[2], c: '#5e35b1', ring: 1 }], null);
    return '<section class="dsec"><h2 class="sh">Location</h2><div class="locname">' + TE.ic('pin') + '<div><b>' + esc2(h.name) + '</b><span class="small muted">' + esc2(h.addr) + '</span></div></div><div class="card hmap2"><div class="mapbox">' + svg + '</div>' +
      '<div class="mapbar"><div class="row"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">Open in Google Maps</a><a class="btn line sm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query=' + q + '">OpenStreetMap</a></div>' + (near ? '<ul class="near">' + near + '</ul>' : '') + '</div></div></section>';
  };
})();
