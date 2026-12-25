/* Lab 6 Pigments: light, absorption and action spectra. Textbook pictures (Campbell Biology, Figures 10.7 to 10.10, 10.13); the curves are traced from them. Light6.x is the make of a { type: 'model', show: true } item. Raise ?v= in prelab.html when this changes. */
(function () {
'use strict';
var CURVE = {'a': 'M228 316 280 286 296 278 299 277 307 277 310 280 315 284 317 287 321 286 327 280 332 272 341 252 363 184 370 167 377 155 380 152 384 150 390 154 396 165 402 184 409 216 415 227 416 254 418 251 419 254 421 304 434 386 442 420 446 433 454 450 460 458 471 464 487 471 510 478 557 487 604 492 679 492 684 494 720 486 746 486 772 482 803 479 846 480 859 478 872 486 886 484 912 485 926 484 939 482 955 481 965 471 977 471 987 467 990 467 999 464 1014 462 1026 462 1042 464 1048 463 1057 472 1060 470 1064 470 1079 473 1091 473 1103 468 1116 456 1130 434 1142 404 1145 404 1148 374 1151 372 1153 366 1177 270 1183 252 1188 242 1192 238 1196 235 1199 235 1203 237 1209 245 1216 261 1226 298 1249 403 1258 432 1269 456 1278 470 1288 480 1293 484 1304 488 1321 489 1347 495', 'b': 'M228 468 245 455 269 434 293 408 328 360 338 352 339 340 342 336 347 333 352 326 357 322 365 318 384 317 391 313 393 310 407 258 410 250 421 225 425 210 442 110 449 79 456 63 460 58 463 57 466 57 472 64 475 70 484 96 498 159 511 233 517 247 518 286 521 296 531 360 540 406 547 428 556 444 566 454 580 463 589 467 610 473 672 483 678 487 689 483 698 488 703 489 720 492 724 492 748 494 783 494 826 492 831 492 832 491 847 488 878 478 881 478 890 475 907 472 943 473 961 476 978 481 992 483 1019 482 1034 478 1041 474 1051 468 1061 459 1071 446 1079 432 1102 378 1108 367 1115 360 1118 358 1126 358 1131 360 1137 368 1145 386 1156 418 1165 440 1173 452 1184 466 1200 478 1211 483 1225 488 1239 492 1271 494', 'c': 'M228 388 238 387 250 383 270 374 272 374 277 371 279 371 293 364 295 364 312 355 319 353 330 348 340 346 341 345 353 347 371 362 379 365 384 365 391 362 398 349 407 318 412 294 420 264 427 248 440 200 445 190 450 186 454 184 461 184 468 192 473 204 490 253 496 262 503 266 512 265 518 258 525 242 534 216 542 202 552 195 561 195 565 196 575 202 582 210 591 226 598 242 610 280 641 398 649 422 657 442 672 470 688 490 697 494', 's': 'M206 119 233 104 284 68 297 62 306 59 322 56 344 56 357 59 379 68 418 88 446 104 513 149 534 165 553 182 570 199 579 210 634 290 669 339 688 362 705 378 748 408 778 424 796 430 813 434 843 434 860 431 867 428 875 421 882 412 909 368 927 348 944 334 979 310 982 310 995 300 998 300 1056 264 1074 251 1090 238 1117 210 1138 186 1154 165 1178 131 1193 114 1205 102 1214 96 1226 90 1232 88 1238 89 1242 91 1247 96 1254 108 1259 122 1263 140 1270 179 1310 452 1319 491 1322 498 1327 502 1337 504 1349 504'};
// height of each curve, 390 to 700 nm in steps of 5, in percent of the plot
var H = {'a':[42,45,47,49,50,49,55,68,77,78,64,35,16,9,7,5,4,3,3,2,2,1,1,1,1,1,1,2,3,3,3,3,4,4,4,4,4,3,3,3,3,4,6,7,8,8,8,6,6,5,8,13,21,37,53,60,56,41,22,11,5,2,2],'b':[8,11,15,19,24,29,36,40,41,43,56,68,92,100,95,78,58,30,15,10,7,6,5,4,4,3,3,2,1,1,1,1,1,1,1,2,3,4,5,6,6,5,4,3,3,4,5,8,13,21,30,32,26,15,9,5,3,2,1,1,0,0,0],'c':[25,26,28,30,32,33,35,34,31,31,44,57,70,71,62,54,54,63,69,69,65,56,41,26,14,6,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],'s':[86,89,91,94,97,99,100,100,99,98,96,94,92,90,87,85,82,79,76,73,69,64,59,53,47,42,37,32,29,26,23,21,19,18,17,17,17,19,23,30,35,38,41,43,46,48,51,53,56,59,62,66,71,76,81,86,90,92,92,84,60,33,9]};
var INK = { a: '#008f83', b: '#5c9130', c: '#e07b00', s: '#000' }, count = 0;
function box4(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z'; }
// one stop: the rest of the picture gets pale, its place stays bright and a line draws itself
function layer(c, s, i, id) {
  var v = c.veil || [0, 0, c.w, c.h], r = '<rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '"', h = '<g class="sd" data-i="' + i + '">';
  if (s.hole) h += '<mask id="' + id + i + '" maskUnits="userSpaceOnUse" x="0" y="0" width="' + c.w + '" height="' + c.h + '">' + r + ' fill="#fff"/><path d="' + s.hole + '" fill="#000"/></mask>' + r + ' class="veil" mask="url(#' + id + i + ')"/>';
  if (s.curve) h += '<path class="fillc" d="' + CURVE[s.curve] + 'V497H226Z" fill="' + INK[s.curve] + '"/><path class="line" pathLength="1" d="' + CURVE[s.curve] + '" style="stroke:' + INK[s.curve] + ';stroke-width:13"/>';
  if (s.line) h += '<path class="line edge" pathLength="1" d="' + s.line + '"/><path class="line" pathLength="1" d="' + s.line + '"/>';
  (s.go || []).forEach(function (g, n) { h += '<circle class="mv" r="13" fill="' + g[1] + '"><animateMotion dur="' + (g[2] || 2.4) + 's" begin="-' + n * .8 + 's" repeatCount="indefinite" path="' + g[0] + '"/></circle>'; });
  return h + '</g>';
}
function stops(l) { return '<ol>' + l.map(function (s, i) { return '<li><button type="button" data-look="' + i + '"><b class="n">' + (i + 1) + '</b><span><b>' + s.t + '</b><br>' + s.x + '</span></button></li>'; }).join('') + '</ol>'; }
function look(c) {
  return function (box) {
    var id = 'lt' + (++count) + '_';
    box.innerHTML = '<div class="lt' + (c.cls ? ' ' + c.cls : '') + '"><figure><svg class="big" viewBox="0 0 ' + c.w + ' ' + c.h + '" role="img" aria-label="' + c.alt + '">' + c.pics.map(function (p) { return '<image href="../images/' + p[0] + '.webp" x="' + p[1] + '" y="' + p[2] + '" width="' + p[3] + '" height="' + p[4] + '"/>'; }).join('') + c.stops.map(function (s, i) { return layer(c, s, i, id); }).join('') + (c.over || '') + '</svg><figcaption>' + c.credit + '</figcaption></figure><div class="lts">' + stops(c.stops) + (c.more || '') + '</div></div>';
    var root = box.firstChild;
    function show(i) {
      root.setAttribute('data-at', i);
      root.querySelectorAll('.sd').forEach(function (g) { g.classList.toggle('on', +g.getAttribute('data-i') === i); });
      root.querySelectorAll('[data-look]').forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (i > -1 && c.on) c.on(root, i);
    }
    box.onclick = function (e) { var b = e.target.closest('[data-look]'); if (b) show(+b.getAttribute('data-look')); };
    if (c.bind) c.bind(root, show);
    show(0);
    return { data: function () { return 1; }, check: function () { return { ok: true }; } };
  };
}
// ---- a wave: the wavelength goes from crest to crest ----
var WAVE = [[90, '#555', ''], [90, '#2f9e5f', 'green'], [52, '#6d3fa8', 'violet'], [140, '#d8322f', 'red']];
function wave(root, i) {
  var w = WAVE[i], p = w[0], d = 'M0 62', x; for (x = 0; x < 420; x += p / 2) d += 'q' + p / 4 + ' ' + (Math.round(x / (p / 2)) % 2 ? 56 : -56) + ' ' + p / 2 + ' 0';
  // the distance grows from one crest to the next: a ball rides the wave, the bar above it keeps pace, then it rests and starts again
  var c1 = p / 4 + p * Math.floor(120 / p), n = 24, X = [], Y = [], B = [], k, t, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (k = 0; k <= n; k++) { x = k / n * p; t = (p / 4 + x) % (p / 2) / (p / 2); X.push((c1 + x).toFixed(1)); B.push(x.toFixed(1)); Y.push((62 + (x < p / 4 || x >= 3 * p / 4 ? -1 : 1) * 112 * t * (1 - t)).toFixed(1)); }
  function an(a, l) { return still ? '' : '<animate attributeName="' + a + '" dur="4s" repeatCount="indefinite" values="' + l.concat(Array(17).fill(l[n])).join(';') + '"/>'; }
  function fx(l) { return l.map(function (v) { return 'M' + c1 + ' 14H' + v; }); }
  root.querySelector('.wv').innerHTML = '<svg viewBox="0 -22 420 118" role="img" aria-label="A ' + w[2] + ' wave. The wavelength is the distance from one crest to the next."><defs><clipPath id="wvc"><rect x="' + c1 + '" y="-22" width="' + p + '" height="118">' + an('width', B) + '</rect></clipPath></defs>' +
    '<path d="' + d + '" fill="none" stroke="#FFD100" stroke-width="16" clip-path="url(#wvc)"/><path d="' + d + '" fill="none" stroke="' + w[1] + '" stroke-width="6"/><path d="M' + c1 + ' 28V0" stroke="#000" stroke-width="3"/>' +
    '<path d="' + fx([X[n]])[0] + '" stroke="#000" stroke-width="4" fill="none">' + an('d', fx(X)) + '</path><path d="M' + X[n] + ' 28V0" stroke="#000" stroke-width="3">' + an('d', X.map(function (v) { return 'M' + v + ' 28V0'; })) + '</path>' +
    '<circle r="8" cx="' + X[n] + '" cy="' + Y[n] + '" fill="#fff" stroke="#000" stroke-width="3">' + an('cx', X) + an('cy', Y) + '</circle><text x="' + (c1 + p / 2) + '" y="-6" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="700" font-size="17">wavelength</text></svg><p><b>Wavelength</b> = the distance from one crest to the next.</p>';
}
var em = look({ w: 1402, h: 1003, alt: 'The electromagnetic spectrum, from gamma rays to radio waves. Visible light is the small range from 380 to 750 nanometers.', credit: 'Campbell Biology, Figure 10.7', pics: [['light-spectrum', 0, 0, 1402, 1003]], more: '<div class="wv"></div>', on: wave, stops: [
  { t: 'Light is energy', x: 'It travels in waves. Some waves are very short, some are very long.', hole: box4(30, 10, 1345, 278), line: box4(116, 125, 1248, 160) },
  { t: 'Visible light', x: '380 to 750 nm. This small range is the light we see. Plants use it.', hole: 'M624 125H652V284L1237 645V758H1350V828H80V758H118V645L624 284Z', line: 'M624 125H652V284L1237 645V758H118V645L624 284Z' },
  { t: 'Violet and blue', x: 'Short wavelength, <b>high</b> energy.', hole: box4(80, 645, 405, 183) + box4(100, 860, 372, 110), line: box4(118, 645, 332, 113) },
  { t: 'Red', x: 'Long wavelength, <b>lower</b> energy.', hole: box4(885, 645, 465, 183) + box4(950, 860, 365, 110), line: box4(885, 645, 352, 113) }] });
// ---- what a pigment does with light ----
var IN = 'M425 150L556 555', green = look({ w: 1087, h: 1010, alt: 'Light shines on a chloroplast. Violet, blue and red light is absorbed. Green light is reflected and transmitted.', credit: 'Campbell Biology, Figure 10.8', pics: [['light-green', 0, 0, 1087, 1010]], stops: [
  { t: 'Light comes in', x: 'White light holds all the colors.', hole: 'M425 130m-120 0a120 120 0 1 0 240 0a120 120 0 1 0 -240 0M428 160L500 380 530 556H582L510 340Z', line: 'M428 155L484 358 532 554H581L508 352Z', go: [[IN, '#fff'], [IN, '#fff'], [IN, '#fff']] },
  { t: 'Absorbed', x: 'The pigment takes in violet, blue and red light. This energy can drive photosynthesis.', hole: 'M530 550H584L662 770H598Z' + box4(180, 720, 188, 85), line: 'M530 550H584L662 770H598Z', go: [['M541 555L610 760', '#e0322f'], ['M556 555L626 760', '#2f6fe0'], ['M570 555L642 760', '#8a3fc0']] },
  { t: 'Reflected', x: 'Green light comes back out. It reaches your eye, so the leaf looks green.', hole: 'M552 546L580 558 915 218 922 236 938 170 868 190 888 200Z' + box4(700, 155, 185, 82), line: 'M552 546L580 558 912 214 924 232 936 172 872 190 890 202Z', go: [['M565 548L920 188', '#35b060'], ['M565 548L920 188', '#35b060'], ['M565 548L920 188', '#35b060']] },
  { t: 'Transmitted', x: 'Some green light goes through the pigment and out the other side.', hole: 'M604 700L628 694 688 958 708 956 695 996 666 966 680 962Z' + box4(422, 890, 230, 85), line: 'M604 700L628 694 688 958 708 956 695 996 666 966 676 962Z', go: [['M612 700L690 985', '#35b060'], ['M612 700L690 985', '#35b060'], ['M612 700L690 985', '#35b060']] }] });
// ---- which pigment absorbs which light ----
var A = '<i>a</i>', absorb = look({ w: 1402, h: 668, veil: [228, 6, 1168, 488], alt: 'Absorption spectra of chlorophyll a, chlorophyll b and carotenoids', credit: 'Campbell Biology, Figure 10.10', cls: 'flat', pics: [['light-absorption', 0, 0, 1402, 668]], more: '<p class="pass"><b>Accessory</b> pigments (also called auxiliary pigments) pass the energy they absorb on to chlorophyll ' + A + '.</p>', stops: [
  { t: 'Chlorophyll ' + A, x: 'The main pigment. It absorbs violet-blue and red light the most.', hole: box4(232, 14, 190, 190), curve: 'a' },
  { t: 'Chlorophyll <i>b</i>', x: 'An accessory pigment. It absorbs blue and orange-red light that chlorophyll ' + A + ' absorbs poorly.', hole: box4(488, 88, 395, 60), curve: 'b' },
  { t: 'Carotenoids', x: 'Accessory pigments: carotene and xanthophyll. They absorb blue and blue-green light.', hole: box4(612, 272, 350, 58), curve: 'c' },
  { t: 'Green light', x: 'All of them absorb very little green light. It is reflected. That is why leaves look green.', hole: box4(672, 6, 170, 488), line: box4(672, 8, 170, 568) }] });
// ---- the same wavelength in both graphs ----
var K = .9813, OX = 28.6, OY = 584;   // the action spectrum is moved and scaled so that both axes stand above each other
function xOf(nm) { return 270 + (nm - 400) * 1048 / 300; }
function at(k, nm) { var i = (nm - 390) / 5, a = Math.floor(i), b = Math.min(H[k].length - 1, a + 1); return H[k][a] + (H[k][b] - H[k][a]) * (i - a); }
function yOf(k, nm) { return k === 's' ? OY + K * (511 - at(k, nm) / 100 * 456) : 497 - at(k, nm) / 100 * 437; }
function tint(nm) { return nm < 445 ? 'violet' : nm < 500 ? 'blue' : nm < 565 ? 'green' : nm < 590 ? 'yellow' : nm < 625 ? 'orange' : 'red'; }
var NM = [430, 455, 480, 560, 670], NAMES = [['a', 'Chlorophyll ' + A], ['b', 'Chlorophyll <i>b</i>'], ['c', 'Carotenoids'], ['s', 'Photosynthesis']];
function setNm(root, nm) {
  root.querySelector('.cur').setAttribute('d', 'M' + xOf(nm) + ' 6V' + (OY + 580));
  NAMES.forEach(function (n) { var c = root.querySelector('.pt-' + n[0]); c.setAttribute('cx', xOf(nm)); c.setAttribute('cy', yOf(n[0], nm)); root.querySelector('.b-' + n[0]).style.width = Math.max(1, at(n[0], nm)) + '%'; });
  root.querySelector('.lt-nm').textContent = nm + ' nm, ' + tint(nm); var r = root.querySelector('input'); r.value = nm; r.setAttribute('aria-valuetext', nm + ' nanometers, ' + tint(nm));
}
var action = look({ w: 1402, h: 1166, alt: 'Two graphs above each other: the absorption spectra of the pigments, and the action spectrum, the rate of photosynthesis at each wavelength', credit: 'Campbell Biology, Figure 10.10', cls: 'tall', pics: [['light-absorption', 0, 0, 1402, 668], ['light-action', OX, OY, 1402 * K, 592 * K]],
  over: '<path class="cur"/>' + NAMES.map(function (n) { return '<circle class="pt pt-' + n[0] + '" r="15" fill="' + INK[n[0]] + '"/>'; }).join(''),
  more: '<div class="mv2"><label>Move the line: <b class="lt-nm"></b><input type="range" min="390" max="700" step="5" value="430"></label><div class="bars">' + NAMES.map(function (n) { return '<span>' + n[1] + '</span><span class="tr"><i class="b-' + n[0] + '" style="background:' + INK[n[0]] + '"></i></span>'; }).join('') + '</div></div>',
  on: function (root, i) { setNm(root, NM[i]); }, bind: function (root, show) { root.querySelector('input').oninput = function () { var v = +this.value; show(NM.indexOf(v)); setNm(root, v); }; },
  stops: [
  { t: 'Violet, 430 nm', x: 'Chlorophyll ' + A + ' absorbs a lot. Photosynthesis is fast.' },
  { t: 'Blue, 455 nm', x: '<b>Chlorophyll <i>b</i></b> absorbs the most here. It passes the energy to chlorophyll ' + A + '. Photosynthesis is fast.' },
  { t: 'Blue, 480 nm', x: 'Chlorophyll ' + A + ' absorbs little. The carotenoids absorb a lot and pass the energy on. Photosynthesis is still fast.' },
  { t: 'Green, 560 nm', x: 'All of them absorb little. Photosynthesis is slow.' },
  { t: 'Red, 670 nm', x: 'Chlorophyll ' + A + ' absorbs a lot again. Chlorophyll <i>b</i> absorbs red light too, near 645 nm. Photosynthesis is fast.' }] });
// ---- Engelmann: bacteria show where the alga makes oxygen (Figure 10.10c). The last stop lays the action spectrum over the bacteria ----
function nmX(nm) { return 42 + (nm - 400) * 3.343; }
var RATE = 'M' + H.s.map(function (v, i) { return nmX(390 + i * 5).toFixed(0) + ' ' + (200 - v * 1.85).toFixed(0); }).slice(0, 63).join('L');
var CROWD1 = 'M2 88L40 40 90 12 140 2 200 8 252 30 325 82 383 104 427 170 474 202H2Z', CROWD2 = 'M600 202L640 180 720 140 780 118 865 68 923 32 957 14 992 62 1028 142 1058 202Z';
var proof = look({ w: 1123, h: 418, alt: 'A thread of alga lies in a spectrum of light. Bacteria crowd around it in the violet-blue and in the red light, and only a few are in the green.', credit: 'Campbell Biology, Figure 10.10', cls: 'flat', pics: [['light-engelmann', 0, 0, 1123, 418]], stops: [
  { t: 'One thread of alga', x: 'Engelmann, 1883: he shone the colors on it. Each place gets a different color.', hole: box4(0, 196, 1123, 134), line: box4(3, 199, 1117, 128) },
  { t: 'Violet-blue: a crowd', x: 'These bacteria need oxygen. A crowd means the alga makes <b>a lot of oxygen</b> here. Photosynthesis is fast.', hole: CROWD1, line: CROWD1 },
  { t: 'Red: a crowd too', x: 'Again a lot of oxygen. Photosynthesis is fast.', hole: CROWD2, line: CROWD2 },
  { t: 'Green: only a few', x: 'Little oxygen. Photosynthesis is slow.', hole: box4(478, 128, 128, 74), line: box4(478, 128, 128, 74) },
  { t: 'The same shape', x: 'The line is the <b>action spectrum</b>. The bacteria follow it.', hole: box4(0, 0, 1123, 204), line: RATE }] });
// ---- a real strip: one green extract, four pigments (the places are read from the photo) ----
function band(y0, y1) { return 'M' + (y0 < 200 ? 10 : 30) + ' ' + y0 + 'H220V' + y1 + 'H' + (y0 < 200 ? 12 : 31) + 'Z'; }
var real = look({ w: 687, h: 566, alt: 'Photo of a real paper strip. From top to bottom: solvent front, a thin orange-yellow line, a light yellow band, a wide green band, the origin.', credit: 'Photo of a real strip', cls: 'thin', pics: [['strip-photo', 0, 0, 687, 566]],
  more: '<p class="pass"><b>The leaf looks only green. The strip shows four pigments in it.</b></p><p class="pass">On this strip the two green bands touch. Look for two different greens on yours.</p>', stops: [
  { t: 'Carotene', x: 'Orange or dark yellow. It moved the farthest, close to the solvent front.', hole: band(94, 116), line: band(85, 125) },
  { t: 'Xanthophyll', x: 'Light yellow. It moved about one third of the way.', hole: band(318, 354), line: band(309, 363) },
  { t: 'Chlorophyll ' + A, x: 'Bluish-green. It stayed low, just under the yellow.', hole: band(355, 390), line: band(346, 399) },
  { t: 'Chlorophyll <i>b</i>', x: 'Yellow-green. It moved the least, so it is the closest to the origin.', hole: band(390, 424), line: band(381, 433) }] });
// ---- how the instrument sees it: green gets through, blue does not (Figure 10.9) ----
var meter = look({ w: 1300, h: 1052, alt: 'How a spectrophotometer works. Green light passes through the chlorophyll solution and the needle is near 100. Blue light is absorbed and the needle is near 0.', credit: 'Campbell Biology, Figure 10.9', pics: [['light-meter', 0, 0, 1300, 1052]], stops: [
  { t: 'Split the light', x: 'White light goes through a prism. It spreads into all its colors.', hole: box4(80, 5, 402, 360), line: 'M325 193L298 306L410 273Z' },
  { t: 'Pick one wavelength', x: 'A slit lets one color through. The instrument does this again and again, from 400 to 700 nm.', hole: box4(480, 112, 28, 240) + box4(2, 412, 428, 84), line: box4(482, 114, 23, 234) },
  { t: 'Green light: discarded', x: 'Almost all of it gets through the chlorophyll. <b>Low absorption.</b>', hole: box4(480, 112, 716, 258) + box4(508, 412, 125, 84) + box4(764, 385, 536, 170), line: box4(890, 163, 300, 199), go: [['M506 230H750', '#35b060'], ['M506 230H750', '#35b060'], ['M506 230H750', '#35b060']] },
  { t: 'Blue light: used', x: 'Very little gets through. The chlorophyll absorbed it. <b>High absorption.</b>', hole: box4(480, 610, 716, 258) + box4(515, 940, 105, 88) + box4(764, 880, 536, 172), line: box4(890, 661, 300, 199), go: [['M506 747H628', '#2f6fe0', 1.6], ['M506 747H628', '#2f6fe0', 1.6]] }] });
// ---- the energy goes from pigment to pigment (Figure 10.13) ----
var HOP = 'M405 368Q352 385 358 462Q425 465 426 530Q362 530 357 597Q405 595 425 630Q470 560 535 610';
var pass = look({ w: 967, h: 985, alt: 'A photosystem in the thylakoid membrane. Light hits a pigment molecule. The energy goes from pigment to pigment to a special pair of chlorophyll a molecules.', credit: 'Campbell Biology, Figure 10.13', pics: [['light-harvest', 0, 0, 967, 985]], stops: [
  { t: 'Light hits a pigment', x: 'It can be chlorophyll ' + A + ', chlorophyll <i>b</i> or a carotenoid.', hole: box4(100, 78, 140, 40) + 'M170 115L240 130 400 330 440 370 405 400 340 350Z', line: 'M405 368m-28 0a28 28 0 1 0 56 0a28 28 0 1 0 -56 0', go: [['M182 125L388 350', '#fff'], ['M182 125L388 350', '#fff']] },
  { t: 'The energy is passed on', x: 'From pigment to pigment, like a ball in a team.', hole: 'M320 325H460V560H475V670H320Z' + box4(128, 776, 175, 80), line: HOP, go: [[HOP, '#fff', 3], [HOP, '#fff', 3], [HOP, '#fff', 3]] },
  { t: 'Chlorophyll ' + A + ' gets it', x: 'Now this energy can start the light reactions. The accessory pigments made the catch bigger.', hole: box4(500, 575, 105, 80) + box4(340, 776, 402, 80) + box4(505, 450, 90, 130), line: 'M505 614a29 29 0 0 1 47 -20a29 29 0 1 1 0 40a29 29 0 0 1 -47 -20Z' }] });
// ---- one pigment more, more of the light used. Bars: the highest of the chosen curves at each wavelength ----
var TINT = [[390, 125, 60, 150], [430, 105, 70, 180], [460, 60, 95, 200], [485, 30, 140, 215], [505, 25, 160, 150], [530, 50, 175, 85], [555, 125, 195, 65], [575, 240, 220, 60], [595, 248, 185, 55], [620, 240, 120, 50], [650, 225, 65, 45], [700, 190, 35, 40]];
function rgb(nm) { var i = 1; while (TINT[i][0] < nm) i++; var a = TINT[i - 1], b = TINT[i], k = (nm - a[0]) / (b[0] - a[0]); return 'rgb(' + [1, 2, 3].map(function (n) { return Math.round(a[n] + (b[n] - a[n]) * k); }).join() + ')'; }
function bars() {
  var h = '<rect width="760" height="440" fill="#fff"/>', nm, x;
  for (nm = 390; nm <= 700; nm += 5) { x = 90 + (nm - 390) / 5 * 10; h += '<rect x="' + x + '" y="30" width="10.4" height="330" fill="' + rgb(nm) + '" opacity=".2"/><rect class="ub" data-nm="' + nm + '" x="' + x + '" y="30" width="10.4" height="330" fill="' + rgb(nm) + '"/>'; }
  for (nm = 400; nm <= 700; nm += 50) { x = 95 + (nm - 390) * 2; h += '<path d="M' + x + ' 360v8" stroke="#000" stroke-width="2"/><text x="' + x + '" y="388" text-anchor="middle">' + nm + '</text>'; }
  return h + '<path d="M90 30V360H720" fill="none" stroke="#000" stroke-width="2.5"/><text x="405" y="430" text-anchor="middle" font-weight="700">Wavelength of light (nm)</text><text transform="translate(60 195) rotate(-90)" text-anchor="middle" font-weight="700">Light absorbed</text><g class="gaps"></g>';
}
var SETS = ['a', 'ab', 'abc', 'abc'];
var GAPS = [[['not used', 545, 200]], [['not used', 555, 200]], [['not used', 565, 200]], [['green: discarded', 560, 150]]];
function use(root, i) {
  root.querySelectorAll('.ub').forEach(function (r) { var n = +r.getAttribute('data-nm'), m = Math.max.apply(null, SETS[i].split('').map(function (k) { return at(k, n); })); r.style.transform = 'scaleY(' + Math.max(.004, m / 100).toFixed(3) + ')'; });
  root.querySelector('.gaps').innerHTML = GAPS[i].map(function (g) { return '<text x="' + (95 + (g[1] - 390) * 2) + '" y="' + g[2] + '" text-anchor="middle" font-weight="700" font-size="24">' + g[0] + '</text>'; }).join('') + (i === 3 ? '<path class="line edge" pathLength="1" d="' + box4(335, 34, 170, 322) + '"/><path class="line" pathLength="1" d="' + box4(335, 34, 170, 322) + '"/>' : '');
}
var more = look({ w: 760, h: 440, cls: 'lt-add', alt: 'A bar for each wavelength from 390 to 700 nanometers. The bars get higher where the chosen pigments absorb the light.', credit: 'Drawn from the curves in Campbell Biology, Figure 10.10. Strong color = used. Pale color = not used.', pics: [], over: bars(), on: use, stops: [
  { t: 'Only chlorophyll ' + A, x: 'It uses violet-blue and red light. Between them, most of the light is lost.' },
  { t: '+ chlorophyll <i>b</i>', x: 'Now the leaf also uses more blue and orange-red light.' },
  { t: '+ carotenoids', x: 'Now it uses blue-green light too. <b>More pigments, more of the light used.</b>' },
  { t: 'What is left?', x: 'Green light. The leaf uses little of it. It is reflected or goes through, so the leaf looks green.' }] });
window.Light6 = { proof: proof, meter: meter, pass: pass, more: more, strip: real, em: em, green: green, absorb: absorb, action: action };
})();
