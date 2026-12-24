/* Reads a number the way a student types it: 0.0048, 4.8e-3, 4.8 x 10^-3, 4.8 × 10⁻³, 7,090 mm. NaN if it is not a number. Used by tap-sets.js and recall.js. */
window.readNumber = function (t) {
  var UP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; t = String(t).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return UP.indexOf(c); }).replace(/[⁻−–]/g, '-').replace(/[\s,]/g, '').replace(/[a-zµμ]+$/i, function (u) { return /^e$/i.test(u) ? u : ''; });
  var m = t.match(/^(\d*\.?\d+|\d+\.)(?:(?:[x×*·]10\^?|e)([-+]?\d+))?$/i); return m ? +m[1] * Math.pow(10, +(m[2] || 0)) : NaN;
};
