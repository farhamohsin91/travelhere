/* Starter plans for the trip planner: a few stops per destination, written like a traveller's own list.
   Each stop: [day, time, title, place, note, category]. No prices. */
(function () {
  'use strict';
  var P = {
    cxb: [[1, '17:00', 'Sunset at Laboni beach', 'Laboni Point', 'just walk and relax after check-in', 'sight'], [2, '09:00', 'Himchari', 'Himchari', 'waterfall and the viewpoint', 'sight'], [2, '15:00', 'Inani beach', 'Inani', 'go when the tide is low', 'sight']],
    cgp: [[1, '17:30', 'Patenga beach', 'Patenga', 'evening, watch the ships', 'sight'], [2, '10:00', 'Foy\'s Lake', 'Pahartali', '', 'sight']],
    zyl: [[1, '08:00', 'Ratargul swamp forest', 'Gowainghat', 'go early for the boat ride', 'sight'], [2, '10:00', 'Malnicherra tea garden', 'Sylhet city', 'and try the seven-layer tea', 'sight']],
    sun: [[2, '06:30', 'Hiron Point', 'Hiron Point', 'early morning walk with the guide', 'sight'], [2, '15:00', 'Karamjal', 'Karamjal', '', 'sight']],
    dac: [[1, '10:00', 'Lalbagh Fort', 'Old Dhaka', '', 'sight'], [1, '15:00', 'Ahsan Manzil', 'Kumartuli', 'then Sadarghat if there is time', 'sight']],
    ban: [[1, '09:00', 'Nilgiri', 'Bandarban', 'morning is clearer', 'sight'], [2, '08:30', 'Nafakhum waterfall', 'Thanchi road', 'need a local guide', 'sight'], [3, '10:00', 'Buddha Dhatu Jadi', 'Balaghata', '', 'sight']],
    stm: [[1, '17:00', 'Sunset on the beach', '', '', 'sight'], [2, '09:00', 'Chera Dwip', 'South end', 'low tide only', 'sight']],
    rgm: [[1, '10:00', 'Boat ride on Kaptai lake', 'Rangamati', '', 'sight'], [2, '09:00', 'Hanging bridge', 'Rangamati', '', 'sight']],
    kua: [[1, '17:30', 'Sunset at the beach', 'Kuakata', '', 'sight'], [2, '05:30', 'Sunrise', 'Kuakata', 'set an alarm', 'sight'], [2, '15:00', 'Buy shutki', 'Kuakata market', 'for home', 'shop']],
    saj: [[1, '17:30', 'Sunset at Konglak Para', 'Konglak Para', '', 'sight'], [2, '09:00', 'Ruilui Para', 'Ruilui Para', 'on the way down', 'sight']],
    dxb: [[1, '10:00', 'Burj Khalifa', 'Downtown', 'book the morning slot', 'sight'], [2, '14:00', 'Gold Souk', 'Deira', '', 'shop'], [3, '16:00', 'Desert safari', '', 'book with a licensed operator', 'other']],
    ccu: [[1, '10:00', 'Victoria Memorial', 'Maidan', '', 'sight'], [1, '19:00', 'Dinner on Park Street', 'Park Street', '', 'food']],
    ktm: [[1, '10:00', 'Boudhanath', 'Boudha', '', 'sight'], [2, '15:00', 'Walk around Thamel', 'Thamel', 'momo for lunch', 'food']],
    bkk: [[1, '09:00', 'Grand Palace', 'Phra Nakhon', 'cover shoulders and knees', 'sight'], [1, '16:30', 'Wat Arun', 'Chao Phraya river', 'take the ferry', 'sight'], [2, '10:00', 'Chatuchak market', 'Chatuchak', 'weekends only', 'shop']],
    sin: [[1, '10:00', 'Gardens by the Bay', 'Marina Bay', '', 'sight'], [1, '19:00', 'Dinner at a hawker centre', 'Maxwell', 'chicken rice', 'food']],
    kul: [[1, '10:00', 'Petronas Towers', 'KLCC', '', 'sight'], [2, '09:00', 'Batu Caves', 'Gombak', '', 'sight']],
    del: [[1, '09:30', 'Red Fort', 'Old Delhi', '', 'sight'], [2, '10:00', 'Humayun\'s Tomb', 'Nizamuddin', '', 'sight']],
    cmb: [[1, '17:00', 'Galle Face Green', 'Colombo 3', 'sunset by the sea', 'sight']],
    mle: [[1, '09:00', 'Snorkelling', '', 'ask for a life vest', 'other']]
  };
  TE.planDefault = function (dst, days) {
    return (P[dst] || []).filter(function (s) { return s[0] <= days; }).map(function (s) { return { day: s[0], time: s[1], title: s[2], place: s[3], note: s[4], cat: s[5], cost: 0, sample: true }; });
  };
})();
