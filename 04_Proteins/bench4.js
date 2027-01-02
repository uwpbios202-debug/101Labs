/* Lab 4 step pages: one action on the screen, the way Labs 2, 3 and 5 work. On top of ../02_Eukaryotes/prelab/mastery.js (load that first, then
 * manual4.js, then protein-models.js if the page has a molecule, then this). Raise ?v= in the pages when this changes.
 * Bench4.init({key, steps, next, look, fix, changed}); step fields besides mastery.js's: seq:[...], mol:'glycine', view:0, molTitle, side (html or function), doneMsg, end.
 * help:[[what I see, what to do, manual quote or null],..] = "Something looks wrong?" beside the step (as in Lab 2). null = a station tip, and it says so.
 * seq items {id,type,lead,...}; any item may have view:n (the molecule glides there) and hi:'amino' (that group glows):
 *   act    quotes[], more, btn              one thing to do with your hands
 *   timer  quotes[], btn, set(S)            the same, and it starts the lipase clock (it shows on every Lab 4 In-Lab page)
 *   find   ok:'amino', ask, hint, quote     tap that group on the 3D molecule
 *   make   kind:'glycine', r:['–H', hint], guide  the student decides which atom comes next, left to right; only then it flies in. guide:true = hints, and "It is on mine" after each atom
 *   read   parts[[group,word],..], end, quote   tap the groups in order, left to right; the words build up the name (fade:true = the hint shows only after a miss)
 *   text   label, ph, hints[], key(html), line   write; key = compare with it; line = one-line box
 *   ask    q, opts, hints[], why            any choice is saved: the manual does not print the answer (why:false = a guess or what you saw)
 *          with a, x: checked; most:true = a lab result: "Most groups find…", any answer is kept
 *   pick   q, opts, a, quote, hint          the manual states the answer: checked, then its sentence shows
 *   num    label, unit, check(v)            a number that is checked
 *   draw   lens, quote, list[[id,label]]    drawing pad (Lab 1 sketch-pad.js) and the labels to tick
 *   grid   boxes[[id,label,quote or ''],..] several short boxes on one screen
 *   row    rows[[label,[ids],width],..], check(get)   small blanks on one line, like the manual's ___ ___ ___
 *   cmp    of                               did your guess match?
 */
(function () {
'use strict';
var esc = Mastery.esc, quote = Mastery.quote, S, A, C, flash = {}, said = {}, wantFocus = false, pads = {}, mols = {}, molAt = '';
var LIP = 'lab4.lipase.v1', ROOT = '/101Labs/04_Proteins/', TIMES = [0, 5, 10, 15, 20, 25, 30];
function el(id) { return document.getElementById(id); }
function o(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function att(s) { return esc(s).replace(/"/g, '&quot;'); }
function val(id) { var v = S.v[id]; return v === undefined || v === null ? '' : String(v); }
function num(id) { var t = val(id).trim().replace(',', '.').replace(/\s/g, ''); return /^(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN; }
function cur(st) { return st.seq.filter(function (x) { return x.id === S.at; })[0] || st.seq.filter(function (x) { return !S.done[x.id]; })[0] || null; }
function stepDone(st) {
  if (st.seq) return st.seq.every(function (x) { return S.done[x.id]; });
  if (st.items) return st.items.every(function (x) { return S.ans[x.id] && S.ans[x.id].done; });
  return st.full ? st.full(S) : false;
}
// the names of atoms in the colors of the model kit
function tint(h) { return h.replace(/\b(nitrogen|hydrogens?|oxygens?|carbon)\b/gi, function (w) { return '<b class="at-' + w.charAt(0).toLowerCase() + '">' + w + '</b>'; }); }
function idsOf(it) { return it.rows.reduce(function (a, r) { return a.concat(r[1]); }, []); }
// ---- building an amino acid: decide, see it, add it to your own model. The right choice is first here; the page moves it around ----
var RS = ['–H', '–CH₃', '–CH(CH₃)₂', '–CH(OH)CH₃'];
var PLAN = [
  ['Start on the left. Which atom starts the amino group?', ['nitrogen', 'oxygen', 'carbon'], 'It is the red one.'],
  ['Nitrogen has 3 bonds. One is for the alpha carbon. What goes on the other two?', ['two hydrogens', 'two oxygens', 'two carbons'], 'The amino group is –NH₂.'],
  ['The amino group is done. Move right. What comes next?', ['the alpha carbon', 'the carboxyl group', 'a second nitrogen'], 'It sits in the center and holds everything together.'],
  ['The alpha carbon has 4 bonds. One small atom is there in every amino acid. Which one?', ['hydrogen', 'oxygen', 'nitrogen'], 'It has only 1 bond.'],
  null,
  ['One bond is left, on the right. Which atom starts the carboxyl group?', ['carbon', 'nitrogen', 'hydrogen'], 'The word starts the same way: carbo-.'],
  ['Which atom joins this carbon with a double bond?', ['oxygen', 'hydrogen', 'nitrogen'], 'It needs exactly 2 bonds.'],
  ['The carboxyl carbon has one bond left. What finishes –COOH?', ['the hydroxyl group, –OH', 'two hydrogens', 'nitrogen with a hydrogen'], 'You have C and O. What is still missing from –COOH?']];
function ask4(it, n) {
  var p = PLAN[n] || (it.kind ? ['What is the R group of ' + it.kind + '?', [it.r[0]].concat(RS.filter(function (x) { return x !== it.r[0]; })), it.r[1]] : ['One bond points down. What goes there, and is different in each amino acid?', ['the R group', 'a water molecule', 'a phosphate group'], it.r[1]]);
  var k = p[1].length, turn = (n * 2 + (it.kind || 'any').length) % k;   // not always in the same place
  return { q: p[0], hint: p[2], opts: p[1].map(function (_, i) { return (i + turn) % k; }).map(function (i) { return [i, p[1][i]]; }) };
}
function missed(it) { return String(S.v[it.id + '_m'] || '').split(',').filter(Boolean); }
function readAt(it) { return Math.min(it.parts.length, +S.v[it.id] || 0); }
function brief(it) {
  if (it.type === 'text' || it.type === 'cmp') return val(it.id) || '(left blank)';
  if (it.type === 'num') return val(it.id) + ' ' + it.unit;
  if (it.type === 'spot') return S.v[it.id] === 'shown' ? 'shown to me' : it.name;
  if (it.type === 'pick' || it.type === 'ask') return it.opts[+S.v[it.id]] || '';
  if (it.type === 'make') return (PLAN.length - missed(it).length) + ' of ' + PLAN.length + ' right on the first try';
  if (it.type === 'read') return it.parts.map(function (p) { return p[1]; }).join(' – ');
  if (it.type === 'draw') { var got = it.list.filter(function (k) { return S.ticks[k[0]]; }).length; return got ? got + ' of ' + it.list.length + ' labels' : 'labels not checked yet'; }
  if (it.type === 'grid') return it.boxes.filter(function (b) { return val(b[0]).trim(); }).length + ' of ' + it.boxes.length + ' written';
  if (it.type === 'row') return idsOf(it).map(val).filter(Boolean).join(', ') || '(left blank)';
  return '';
}
function hintsHtml(it) {
  return (it.hints || []).slice(0, S.hint[it.id] | 0).map(function (x, i) { return '<p class="msg">Hint ' + (i + 1) + (typeof x === 'string' ? ': ' + x + '</p>' : ':</p>' + quote(x)); }).join('');
}
function hintBtn(it) { var n = S.hint[it.id] | 0; return it.hints && n < it.hints.length ? '<button type="button" data-bhint>' + (n ? 'Another hint' : 'Give me a hint') + '</button>' : ''; }
function go(t) { return '<div class="row"><button type="button" class="go" data-ok4>' + esc(t || 'Go on') + '</button></div>'; }
function options(it, name, on) { return '<div class="row">' + it.opts.map(function (x, i) { return '<button type="button" class="opt' + (on && i === it.a ? ' yes' : '') + '" data-' + name + '="' + i + '" aria-pressed="' + (val(it.id) === String(i) && (on || it.a === undefined)) + '"' + (on && !it.most ? ' disabled' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>'; }
function open(it) {
  var h = '<p class="q" id="nowLead" tabindex="-1">' + esc(it.lead) + '</p>', f = flash[it.id] || '';
  if (it.type === 'act' || it.type === 'timer') {
    h += (it.quotes || []).map(quote).join('') + (it.more ? '<p>' + it.more + '</p>' : '') + go(it.btn || 'Done');
  } else if (it.type === 'find' || it.type === 'spot') {   // spot: tap a place in a photo. The page gives it.hit(x, y, near), 0 to 1 across the photo
    h += '<p>' + it.ask + '</p>';
    if (f === 'yes' || (S.done[it.id] && f !== 'no')) h += '<p class="msg ok">' + (it.type === 'spot' ? (S.v[it.id] === 'shown' ? (it.here || 'Here is one.') + ' ' : 'Yes. ') + esc(it.why) : S.v[it.id] === 'shown' ? 'There it is, glowing.' : 'Yes. That is it.') + '</p>' + (it.quote ? quote(it.quote) : '') + go();
    else h += (f === 'no' ? '<p class="msg bad" role="alert">' + (it.type === 'spot' ? '' : 'That is ') + esc(said[it.id]) + '. ' + esc(it.hint) + '</p>' : '<p class="msg">' + esc(it.hint) + '</p>') + '<div class="row"><button type="button" data-showme>Show me</button></div>';
  } else if (it.type === 'make') {
    var at = Math.min(PLAN.length, +S.v[it.id] || 0), wait = S.v[it.id + '_c'], full = at >= PLAN.length && !wait, k = full ? null : ask4(it, at);
    if (!at) h += (it.quotes || []).map(quote).join('') + '<p>' + it.more + '</p>';
    h += '<p class="reads small" aria-label="' + at + ' of ' + PLAN.length + ' placed">' + PLAN.map(function (_, i) { return '<span class="' + (i < at ? 'in' : i === at ? 'due' : '') + '">' + (i < at ? '✓' : i + 1) + '</span>'; }).join('') + '</p>';
    if (wait) h += '<p class="msg ok">Yes. ' + tint(esc(mols[A.STEPS[S.step].mol] ? mols[A.STEPS[S.step].mol].views.says[at] : '')) + '</p><p class="q">Now add it to your own model.</p><div class="row"><button type="button" class="go" data-onmine>It is on mine</button></div>';
    else if (!full) h += '<p class="q">' + tint(esc(k.q)) + '</p>' + (f === 'no' ? '<p class="msg bad" role="alert">Not that one. ' + tint(esc(k.hint)) + '</p>' : '') + '<div class="row">' + k.opts.map(function (x) { return '<button type="button" class="opt" data-add="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
    else h += '<p class="msg ok">It is built. ' + brief(it) + '.</p><p>Read it once more, out loud: <b>amino group – alpha carbon – carboxylic acid</b>. Then the side: hydrogen and R.</p><p class="q">Could you build it again with no help?</p><div class="row"><button type="button" class="go" data-rate="Yes">Yes</button><button type="button" data-rate="Almost">Almost</button><button type="button" data-rate="Not yet">Not yet, show me again later</button></div>';
  } else if (it.type === 'read') {
    var n = readAt(it), all = n >= it.parts.length;
    h += '<p>' + it.ask + '</p><p class="reads" aria-live="polite">' + it.parts.map(function (p, i) { return '<span class="' + (i < n ? 'in' : i === n ? 'due' : '') + '">' + (i < n ? esc(p[1]) : i + 1) + '</span>'; }).join('<b aria-hidden="true">–</b>') + '</p>';
    if (all) h += '<p class="msg ok">' + it.end + '</p>' + (it.quote ? quote(it.quote) : '') + go();
    else h += '<p class="msg' + (f === 'no' ? ' bad" role="alert">That is ' + esc(said[it.id]) + '. ' : '">') + 'Now tap the <b>' + esc(it.parts[n][1]) + '</b>.' + (it.fade && f !== 'no' ? '' : ' ' + tint(esc(it.parts[n][2]))) + '</p><div class="row"><button type="button" data-showread>Show me</button></div>';
  } else if (it.type === 'text') {
    var keyed = it.key && f === 'key';
    if (it.quote) h += quote(it.quote);
    h += '<label class="t" for="b_' + it.id + '">' + esc(it.label) + '</label><div class="ans">' + (it.line
      ? '<input class="line" type="text" autocomplete="off" id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + att(it.ph || '') + '" value="' + att(val(it.id)) + '">'
      : '<textarea id="b_' + it.id + '" data-v="' + it.id + '" placeholder="' + att(it.ph || '') + '">' + esc(val(it.id)) + '</textarea>') +
      (keyed ? '' : '<div class="ansb"><button type="button" class="go" data-text>' + (it.key ? 'Check mine' : 'Save and go on') + '</button>' + hintBtn(it) + '</div>') + '</div>' + hintsHtml(it);
    if (keyed) h += '<div class="key"><p><b>Compare it with yours:</b></p>' + it.key + '</div><p class="q">Does yours say the same thing?</p><div class="row"><button type="button" class="go" data-rate="Same idea">Same idea</button><button type="button" data-rate="Fixed it">I fixed mine</button><button type="button" data-rate="Not yet">Not yet, show me again later</button></div>';
    else if (f === 'blank') h += '<p class="msg bad" role="alert">Write something first, even a rough idea. Or tap again to go on.</p>';
  } else if (it.type === 'ask' && it.a !== undefined) {
    var mine = S.v[it.id], good = +mine === it.a, over = mine !== undefined && f !== 'no' && (f === 'yes' || S.done[it.id]) && (good || it.most);
    h += '<p>' + esc(it.q) + '</p>' + options(it, 'ask', over);
    if (over) h += (good ? '<p class="msg ok">Yes. ' + esc(it.x) + '</p>' : '<p class="msg">You saw something different, and that can happen. Most groups find: <b>' + esc(it.opts[it.a]) + '</b>. ' + esc(it.x) + ' Show your instructor.</p>') + go();
    else h += (f === 'no' ? '<p class="msg bad" role="alert">Not yet. ' + (it.hints ? 'Use the hint and try again.' : 'Try again.') + '</p>' : '') + hintsHtml(it) + (it.hints ? '<div class="row">' + hintBtn(it) + '</div>' : '');
  } else if (it.type === 'ask') {
    h += '<p>' + esc(it.q) + '</p>' + options(it, 'ask', false) + hintsHtml(it) + (it.hints ? '<div class="row">' + hintBtn(it) + '</div>' : '');
    if (it.why !== false) h += '<p class="tiny">Your manual asks this but does not print the answer. Your choice is saved so you can check it with your instructor.</p>';
  } else if (it.type === 'pick') {
    var got = f === 'yes' || (S.done[it.id] && f !== 'no');
    h += '<p>' + esc(it.q) + '</p>' + options(it, 'pick', got);
    if (got) h += '<p class="msg ok">Yes. Here is where the manual says it:</p>' + quote(it.quote) + (it.quote2 ? quote(it.quote2) : '') + go();
    else if (f === 'no') h += '<p class="msg bad" role="alert">Not yet. Hint: ' + esc(it.hint) + '</p>';
  } else if (it.type === 'num') {
    h += (it.quotes || []).map(quote).join('') + '<label class="t" for="b_' + it.id + '">' + esc(it.label) + '</label><div class="row numrow"><input type="text" inputmode="numeric" autocomplete="off" id="b_' + it.id + '" data-v="' + it.id + '" value="' + att(val(it.id)) + '"><span>' + esc(it.unit) + '</span><button type="button" class="go" data-num>Check</button></div>';
    if (f) h += '<p class="msg bad" role="alert">' + esc(f) + '</p>';
  } else if (it.type === 'row') {
    if (it.quote) h += quote(it.quote);
    h += (it.more ? '<p>' + it.more + '</p>' : '') + '<div class="rows">' + it.rows.map(function (r) {
      return '<div class="rw"><span>' + esc(r[0]) + '</span><span class="cells">' + r[1].map(function (id, i) { return '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-v="' + id + '" id="b_' + id + '" style="width:' + (r[2] || 7) + 'em" aria-label="' + att(r[0] + (r[1].length > 1 ? ', blank ' + (i + 1) : '')) + '" value="' + att(val(id)) + '">'; }).join('') + '</span></div>';
    }).join('') + '</div>' + hintsHtml(it) + (f ? '<p class="msg bad" role="alert">' + esc(f) + '</p>' : '') + '<div class="row"><button type="button" class="go" data-rowok>' + (it.check ? 'Check' : 'Save and go on') + '</button>' + hintBtn(it) + '</div>';
  } else if (it.type === 'draw') {
    h += '<div class="sk"><div>' + (it.quotes || [it.quote]).map(quote).join('') + (it.more ? '<p>' + it.more + '</p>' : '') + '</div><div class="sk-pad"></div><div><p class="q">Tick each label once it is on your sketch:</p>' +
      it.list.map(function (k) { return '<label class="tick"><input type="checkbox" data-bk="' + k[0] + '"' + (S.ticks[k[0]] ? ' checked' : '') + '><span>' + esc(k[1]) + '</span></label>'; }).join('') +
      '<p class="tiny">Draw here or on paper' + (it.photo ? ', or add a photo and label it' : '') + '. Leave a box empty if you cannot find it: it comes back on the last step.</p>' + go('My sketch is done') + '</div></div>';
  } else if (it.type === 'grid') {
    h += (it.more ? '<p>' + it.more + '</p>' : '') + '<div class="defs">' + it.boxes.map(function (b) {
      return '<div class="def"><label class="t" for="b_' + b[0] + '">' + esc(b[1]) + '</label><textarea id="b_' + b[0] + '" data-v="' + b[0] + '" placeholder="' + att(b[3] || it.ph || '') + '">' + esc(val(b[0])) + '</textarea>' +
        (b[2] || it.look ? '<details class="more"><summary>' + (b[2] ? 'Check with the manual' : 'Where to look') + '</summary>' + (b[2] ? quote(b[2]) : '<p>' + it.look + '</p>') + '</details>' : '') + '</div>';
    }).join('') + '</div>' + go('Save and go on');
  } else if (it.type === 'cmp') {
    h += '<p><b>Your guess was:</b> ' + (val(it.of) ? esc(it.opts ? it.opts[+val(it.of)] : val(it.of)) : '(no guess written)') + '</p><p>There is no wrong answer here.</p><div class="row">';
    ['It matched', 'Partly', 'It surprised me'].forEach(function (x) { h += '<button type="button" data-cmp="' + x + '">' + x + '</button>'; }); h += '</div>';
  }
  return h;
}
function seqCard(st) {
  var c = cur(st), left = 0, h = '<section class="card bench"><ol class="seq">';
  st.seq.forEach(function (it) {
    if (c && it.id === c.id) h += '<li class="now">' + open(it) + '</li>';
    else if (S.done[it.id]) { var b = brief(it); h += '<li class="done"><button type="button" data-re="' + it.id + '" aria-label="Open again: ' + att(it.lead) + '"><i aria-hidden="true">✓</i><span>' + esc(it.lead) + (b ? ': <em>' + esc(b.length > 110 ? b.slice(0, 110) + '…' : b) + '</em>' : '') + '</span></button></li>'; }
    else left++;
  });
  h += '</ol>';
  if (left) h += '<p class="tiny">' + left + ' more after this.</p>';
  if (!c) h += '<p class="msg ok">' + (st.doneMsg || 'This step is done.') + '</p><div class="row"><button type="button" class="go" data-nextnow>Next step</button></div>';
  return h + '</section>';
}
// ---- the column beside the task: the molecule, then the step's own card ----
var KEY = '<p class="kit"><span><i style="background:#222"></i>carbon</span><span><i style="background:#d3222a"></i>nitrogen</span><span><i style="background:#1f6fdb"></i>oxygen</span><span><i style="background:#fff"></i>hydrogen</span></p>';
var BALLS = /^(denature|hemoglobin)$/, MORE = KEY.replace('</p>', '<span><i style="background:#f2c230"></i>R group</span><span><i style="background:#b59a00"></i>sulfur</span><span><i style="background:#0a8f3c;width:20px;height:8px;border-radius:4px"></i>hydrogen bond</span><span><i style="background:#9a4fa3;border-radius:3px"></i>ribbon = the shape of the backbone</span></p>');
function wideItem(st) { var c = st.seq && cur(st); return !!c && (c.type === 'draw' || (c.type === 'grid' && !st.mol)); }
function sideHtml(st) { return typeof st.side === 'function' ? st.side(api4) : st.side || ''; }   // a side that is empty for now leaves the task the whole width
function helpOn(st) { return !!st.help && (!st.seq || !!cur(st)); }
function helpCard(st) {
  return '<section class="card helpc"><h2>Something looks wrong?</h2><p>Tap what you see.</p>' + st.help.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary>' + (x[1] ? '<p>' + esc(x[1]) + '</p>' : '') + (x[2] ? quote(x[2]) : '<p class="tiny">Station tip. Not in your lab manual.</p>') + '</details>'; }).join('') + '</section>';
}
function sideOn(st) { return !!(st.mol || sideHtml(st) || helpOn(st)) && !(S && S.prac) && !wideItem(st); }
function aside(st) {
  var h = '<div class="aside' + (st.mol ? ' has-mol' : '') + '">';
  if (st.mol) h += '<section class="card mol"><h2>' + esc(st.molTitle || '') + ' </h2><p id="molWords" class="reads" aria-live="polite" hidden></p><div id="molSlot"></div>' + (st.items ? '' : '<div class="mol-ctrl"><button type="button" id="molPrev">← Previous view</button><p id="molSay" aria-live="polite"></p><button type="button" id="molNext" class="view">Next view →</button></div>') + (BALLS.test(st.mol) ? '<p class="tiny">' + (st.molNote || '') + '</p>' : st.mol === 'fold' ? MORE : KEY) + '</section>';
  if (st.mol && st.side) h += '</div><div class="aside under">';   // on a computer: under the task, beside the molecule, so nothing needs scrolling
  return h + sideHtml(st) + (helpOn(st) ? helpCard(st) : '') + '</div>';
}
function molecule(st) {
  var slot = el('molSlot'); if (!slot || !window.ProteinModel) return;
  var m = mols[st.mol] || (mols[st.mol] = ProteinModel(st.mol)), it = st.seq && cur(st), last = st.seq && st.seq.filter(function (x) { return x.view !== undefined && S.done[x.id]; }).pop();
  slot.appendChild(m.el);
  var rest = st.view !== undefined ? st.view : m.views.rest || 0, mk = it && it.type === 'make', v = mk ? Math.min(PLAN.length, +S.v[it.id] || 0) : it && it.view !== undefined ? it.view : last ? last.view : rest, here = S.step + '|' + (it ? it.id : '') + (mk ? '|' + v : '');
  if (it && (mk || it.type === 'read') && molAt.split('|')[1] !== it.id) m.front();   // left to right, whatever way it was turned
  if (molAt !== here || m.cur() < 0) { if (m.cur() !== v) m.show(v, m.cur() < 0); molAt = here; }   // a hint or a wrong tap leaves the view alone
  var rd = it && it.type === 'read' ? readAt(it) : -1, want = rd < 0 ? it && it.ok : rd < it.parts.length ? it.parts[rd][0] : '', lit = rd < 0 ? '' : it.parts.slice(0, rd).map(function (p) { return p[0]; }).join(' ');
  var words = el('molWords'); words.hidden = !mk;
  if (mk) {   // the word appears when its group is finished
    words.innerHTML = [[2, 'amino', 'n'], [3, 'alpha carbon', 'c'], [8, 'carboxylic acid', 'o']].map(function (w) { return v >= w[0] ? '<span class="in at-' + w[2] + (v === w[0] ? ' pop' : '') + '">' + w[1] + '</span>' : '<span aria-hidden="true">?</span>'; }).join('<b aria-hidden="true">–</b>') + (v >= 8 ? '<b>=</b><span class="in all pop">amino acid</span>' : '');
  }
  var aim = rd >= 0 ? !!want : it && it.type === 'find' && !(flash[it.id] === 'yes' || S.done[it.id]);
  function paint() {   // which view, what it says, what glows
    var i = m.cur(), n = m.views.length, say = (m.views.says || st.views || [])[i] || '', a = el('molPrev'), b = el('molNext');
    if (a) document.querySelector('.mol-ctrl').style.display = aim || rd >= 0 ? 'none' : ''; if (a) a.style.display = b.style.display = mk ? 'none' : '';   // reading, finding or building: nothing else to press
    m.light(rd >= 0 ? lit : aim ? '' : it && it.type === 'find' ? it.ok : it && it.hi || (mk ? m.views[i].fresh : '') || '');
    m.el.firstChild.setAttribute('aria-label', '3D model: ' + (st.molTitle || '') + ' ' + say + '. Drag to turn it.');
    if (!a) return;
    el('molSay').innerHTML = (mk ? '' : '<b>View ' + (i + 1) + ' of ' + n + '</b>') + (say ? '<br>' + tint(esc(say)) : ''); a.disabled = i === 0; b.disabled = i === n - 1;
    if (i === n - 1) m.seenAll = true; b.classList.toggle('nudge', !m.seenAll);
  }
  if (el('molPrev')) { el('molPrev').onclick = function () { m.show(m.cur() - 1); paint(); }; el('molNext').onclick = function () { m.show(m.cur() + 1); paint(); }; }
  paint();
  m.still(!!aim || rd >= 0 || mk);
  m.find(aim ? want : null, aim ? function (yes, name) {
    if (rd >= 0) { if (yes) { S.v[it.id] = rd + 1; delete flash[it.id]; } else { flash[it.id] = 'no'; said[it.id] = name; } wantFocus = true; A.save(); redraw(); return; }
    if (yes) { flash[it.id] = 'yes'; S.v[it.id] = 'found'; } else { flash[it.id] = 'no'; said[it.id] = name; }
    wantFocus = true; A.save(); redraw();
  } : null, rd >= 0);
  window.__mol = m;   // for the tests
}
function finish(id) { S.done[id] = 1; if (S.at === id) S.at = ''; delete flash[id]; wantFocus = true; A.save(); redraw(); }
function redraw() { var y = window.scrollY, w = wantFocus; wantFocus = false; A.render(); window.scrollTo(0, y); if (w) { wantFocus = true; focusNow(); } }   // the page stays where it is
// Clear: the work as it was is kept until the student leaves the page, so one tap brings it back. Not in localStorage: the next student on this computer must not find it
var undo = null;
function cleared(snap, what) {
  undo = snap; var b = el('undoClear'); b.disabled = false; el('clearedBar').textContent = what + ' Undo brings it back.';
  b.onclick = function () { var x = JSON.parse(undo); pads = {}; flash = {}; molAt = ''; Object.keys(S).forEach(function (k) { delete S[k]; }); Object.keys(x).forEach(function (k) { S[k] = x[k]; }); undo = null; b.disabled = true; el('clearedBar').textContent = 'Your work is back.'; A.save(); A.render(); window.scrollTo(0, 0); };
}
function clearAll() { var snap = JSON.stringify(S); pads = {}; flash = {}; molAt = ''; A.reset(); A.save(); window.scrollTo(0, 0); cleared(snap, 'All ' + A.STEPS.length + ' steps are empty. You are back at step 1.'); }
// "Clear this step": only the open step goes back to empty
function clearStep(st) {
  function no(k) { [S.v, S.done, S.ticks, S.hint, S.sk || {}, S.ans, flash, pads].forEach(function (m) { delete m[k]; }); }
  (st.seq || []).forEach(function (it) {
    no(it.id); no(it.id + '_r'); no(it.id + '_m'); no(it.id + '_c'); (it.list || it.boxes || []).forEach(function (k) { no(k[0]); }); if (it.rows) idsOf(it).forEach(no);
    if (it.id === 'w2' && C.key === LIP) S.bath = 0; if (it.id === 'z2' && C.key === LIP) S.t0 = 0;
  });
  (st.items || []).forEach(function (x) { no(x.id); no('P:' + x.id); });
  if (st.full) Object.keys(S.v).forEach(function (k) { if (/^c\d/.test(k)) S.v[k] = ''; });
  S.ord[S.step] = 0; delete S.seen[S.step]; S.retry = null; S.sub = 0; S.at = ''; molAt = ''; A.save(); redraw();
}
// has the student done anything on this step? "Clear this step" shows only then
function stepHolds(st) {
  var ids = [];
  (st.seq || []).forEach(function (it) {
    ids.push(it.id, it.id + '_r', it.id + '_m', it.id + '_c'); (it.list || it.boxes || []).forEach(function (k) { ids.push(k[0]); }); if (it.rows) ids = ids.concat(idsOf(it));
  });
  (st.items || []).forEach(function (x) { ids.push(x.id, 'P:' + x.id); });
  function filled(v) { if (v === undefined || v === null || v === '' || v === false) return false; return typeof v !== 'object' || Object.keys(v).some(function (k) { return filled(v[k]); }); }
  return [S.v, S.done, S.ticks, S.hint, S.sk, S.ans].some(function (m) { return ids.some(function (k) { return filled(o(m)[k]); }); }) || !!(st.full && Object.keys(S.v).some(function (k) { return /^c\d/.test(k) && S.v[k]; }));
}
var openStep = null;
function seeStep() { var b = el('clearStep'); if (b && openStep) b.hidden = !!(S.prac || openStep.back) || !stepHolds(openStep); }
function drawOn(k, slot, colors, photo) {
  S.sk = o(S.sk); if (!window.SketchPad) return;
  if (!pads[k]) {
    var d = document.createElement('div'); slot.appendChild(d);
    var pad = window.SketchPad(d, { colors: colors, onChange: function () { S.sk = o(S.sk); S.sk[k] = pad.data(); A.save(); if (d.photo) d.photo(); } });
    pad.load(S.sk[k]); pads[k] = d; if (photo && window.LabPhoto) d.photo = window.LabPhoto(d, pad, photo);   // photo.js
  } else slot.appendChild(pads[k]);
  if (SketchPad.beside) SketchPad.beside(slot.closest('.sk'), pads[k]);
}
// ---- the lipase clock, on every Lab 4 In-Lab page: the 10-minute bath, then a color every 5 minutes ----
// Lipase is the first In-Lab step. While its clock runs, the bar on that page leads to the first page that is not finished (r3 = the last question of every one)
var WAIT = [['models', 'lab4.models.v1', 'Amino Acids'], ['peptidebonds', 'lab4.dipeptide.v1', 'Dipeptide'], ['polypeptide', 'lab4.polypeptide.v1', 'Polypeptide'], ['CatTongue', 'lab4.tongue.v1', 'Cat Tongue'], ['Hemoglobin', 'lab4.hemoglobin.v1', 'Hemoglobin']];
function waitFor() {
  return WAIT.filter(function (w) { var x = {}; try { x = o(JSON.parse(localStorage.getItem(w[1]))); } catch (e) { /* damaged: not finished */ } return !o(o(x.ans).r3).done; })[0];
}
function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
function clockSays() {
  var L = C.key === LIP && S ? S : null; if (!L) { try { L = o(JSON.parse(localStorage.getItem(LIP))); } catch (e) { L = {}; } }
  var v = o(L.v), now = Date.now(), t0 = +L.t0 || 0, bath = +L.bath || 0, i;
  if (t0) {
    var min = (now - t0) / 6e4, due = -1; if (min > 180) return null;
    function blank(t) { return ['z', 'r', 'i'].some(function (k) { return !String(v['c' + t + k] === undefined ? '' : v['c' + t + k]).trim(); }); }
    for (i = 0; i < TIMES.length; i++) if (TIMES[i] <= min) due = blank(TIMES[i]) ? TIMES[i] : -1;   // only the newest: a missed reading stays empty and the clock goes on
    if (due >= 0) return { up: 1, now: due, t: 'Record the ' + due + ' min color now.' };
    for (i = 0; i < TIMES.length; i++) if (TIMES[i] > min) return { t: 'Lipase: ' + TIMES[i] + ' min color in ' + mmss(t0 + TIMES[i] * 6e4 - now) + '. ' + (C.key === LIP ? '' : 'You can do other steps while you wait.') };
    return null;
  }
  if (bath && now - bath < 72e5) return now < bath ? { t: 'Tubes in the baths: ' + mmss(bath - now) + ' left.' } : { up: 1, t: 'The 10 minutes are up. Pour the enzyme.' };
  return null;
}
function clock() {
  var b = el('hour'); if (!b || C.noClock) return;
  var c = clockSays(); b.hidden = !c; if (!c) return;
  b.className = c.up ? 'up' : ''; if (el('hourMsg').textContent !== c.t) el('hourMsg').textContent = c.t;
  el('hourGo').hidden = !c.up || C.key === LIP;
  var a = el('hourWait'), w = C.key === LIP && !c.up && waitFor(); a.hidden = !w;
  if (w) { a.href = ROOT + 'during_lab/' + w[0] + '.html'; a.textContent = 'While you wait: ' + w[2]; }
  document.querySelectorAll('[data-min]').forEach(function (r) { r.classList.toggle('due', +r.getAttribute('data-min') === c.now); });
}
function menu() {
  el('stepsList').innerHTML = A.STEPS.map(function (st, i) { return '<button type="button" data-go="' + i + '"' + (i === S.step ? ' aria-current="step"' : '') + '><b>' + (stepDone(st) ? '✓' : i + 1) + '</b> ' + esc(st.name) + '</button>'; }).join('');
  el('stepsList').querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { el('stepsMenu').open = false; S.at = ''; A.go(+b.getAttribute('data-go')); }; });
  var bar = el('pills'); if (!bar) return;   // cfg.pills: every step is a button under the title
  bar.innerHTML = A.STEPS.map(function (st, i) { var n = i === S.step, d = stepDone(st); return '<li class="' + (d ? 'done' : '') + (n ? ' now' : '') + '"><button type="button" data-p="' + i + '"' + (n ? ' aria-current="step"' : '') + ' aria-label="Step ' + (i + 1) + ', ' + esc(st.name) + (d ? ', finished' : '') + '"><b>' + (d && !n ? '✓' : i + 1) + '</b><span>' + esc(st.short || st.name) + '</span></button></li>'; }).join('');
  bar.querySelectorAll('button').forEach(function (b) { b.onclick = function () { S.at = ''; A.go(+b.getAttribute('data-p')); var x = document.querySelector('#pills [aria-current]'); if (x) x.focus({ preventScroll: true }); }; });
}
function after(s, api) {
  S = s; A = api; var st = A.STEPS[S.step], stage = el('stage'), side = sideOn(st);
  document.body.classList.toggle('two', side);
  if (side) { stage.insertAdjacentHTML('beforeend', aside(st)); if (st.mol) molecule(st); }
  var ci = !S.prac && st.seq && cur(st); document.body.classList.toggle('onmol', !!ci && /^(make|read|find)$/.test(ci.type));   // working on the molecule: a phone shows only it and the question
  menu(); clock();
  function again(id) { A.STEPS.forEach(function (t) { (t.seq || []).forEach(function (x) { if (x.id === id && x.type === 'make') { delete S.v[id]; delete S.v[id + '_c']; delete S.v[id + '_m']; delete S.v[id + '_r']; } }); }); }   // built again from the start
  function on(sel, fn) { stage.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { fn(b); }; }); }
  on('[data-go]', function (b) { S.at = b.getAttribute('data-item') || ''; again(S.at); wantFocus = true; A.go(+b.getAttribute('data-go')); });
  stage.querySelectorAll('[data-bk]').forEach(function (c) { c.onchange = function () { S.ticks[c.getAttribute('data-bk')] = c.checked; A.save(); }; });
  stage.querySelectorAll('[data-v]').forEach(function (t) {
    t.oninput = function () { var id = t.getAttribute('data-v'); S.v[id] = t.value; if (C.changed) C.changed(id, S); A.save(); };
    if (t.tagName === 'INPUT') t.onkeydown = function (e) { if (e.key !== 'Enter') return; e.preventDefault(); var all = [].slice.call(stage.querySelectorAll('input[data-v]')), n = all[all.indexOf(t) + 1], g = stage.querySelector('[data-num],[data-text],[data-rowok]'); if (n) n.focus(); else if (g) g.click(); };
  });
  if (C.shown) C.shown(S, stage);
  var prt = el('prt'); if (prt) { prt.textContent = 'See or print My Lab 4 Sheet'; prt.onclick = function () { location.href = ROOT + 'postlab/sheet.html'; }; }
  var over = el('startOver'), armed = 0;
  if (over) over.onclick = function () {
    if (!armed) { over.textContent = 'Tap again to erase this page'; armed = setTimeout(function () { armed = 0; over.textContent = 'Start this page over'; }, 5000); return; }
    clearTimeout(armed); clearAll();
  };
  var clr = el('clearStep'), sure = 0; clr.textContent = 'Clear this step';
  if (!openStep) setInterval(seeStep, 400);
  openStep = st; seeStep();
  clr.onclick = function () { if (!sure) { clr.textContent = 'Tap again to clear'; sure = setTimeout(function () { sure = 0; clr.textContent = 'Clear this step'; }, 5000); return; } clearTimeout(sure); var snap = JSON.stringify(S); clearStep(st); cleared(snap, 'This step is empty.'); };
  var all = el('clearAll'), sure2 = 0, name2 = 'Clear all ' + A.STEPS.length + ' steps'; all.hidden = !!S.prac; all.textContent = name2;
  all.onclick = function () { if (!sure2) { all.textContent = 'Tap again to clear all ' + A.STEPS.length; sure2 = setTimeout(function () { sure2 = 0; all.textContent = name2; }, 5000); return; } clearTimeout(sure2); clearAll(); };
  document.body.classList.toggle('inseq', !!st.seq && !S.prac);
  if (!st.seq || S.prac) return;
  on('[data-nextnow]', function () { el('next').click(); });
  var it = cur(st); on('[data-re]', function (b) { S.at = b.getAttribute('data-re'); again(S.at); delete flash[S.at]; wantFocus = true; A.save(); A.render(); });
  if (!it) { focusNow(); return; }
  if (it.type === 'draw') drawOn(it.id, stage.querySelector('.sk-pad'), it.colors, it.photo);
  on('[data-ok4]', function () { if (it.set) it.set(S); finish(it.id); });
  if (it.type === 'spot') { var spot = stage.querySelector('[data-spot]'); if (spot && flash[it.id] !== 'yes') { spot.classList.add('aim'); spot.onclick = function (e) {
    var b = spot.getBoundingClientRect(), k = it.hit((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, 1 / b.width);
    if (k.ok) { S.v[it.id] = k.v; flash[it.id] = 'yes'; } else { flash[it.id] = 'no'; said[it.id] = k.said; }
    wantFocus = true; A.save(); redraw();
  }; } }
  on('[data-showme]', function () { S.v[it.id] = 'shown'; flash[it.id] = 'yes'; wantFocus = true; A.save(); redraw(); });
  on('[data-add]', function (b) {
    var n = +S.v[it.id] || 0;
    if (b.getAttribute('data-add') === '0') { S.v[it.id] = n + 1; delete flash[it.id]; if (it.guide) S.v[it.id + '_c'] = 1; }
    else { flash[it.id] = 'no'; var l = missed(it); if (l.indexOf(String(n)) < 0) l.push(n); S.v[it.id + '_m'] = l.join(','); }
    wantFocus = true; A.save(); redraw();
  });
  on('[data-onmine]', function () { delete S.v[it.id + '_c']; wantFocus = true; A.save(); redraw(); });
  on('[data-showread]', function () { S.v[it.id] = readAt(it) + 1; delete flash[it.id]; wantFocus = true; A.save(); redraw(); });
  on('[data-text]', function () {
    if (!val(it.id).trim() && flash[it.id] !== 'blank') { flash[it.id] = 'blank'; redraw(); return; }
    if (it.key) { flash[it.id] = 'key'; redraw(); return; }
    finish(it.id);
  });
  on('[data-rate]', function (b) { S.v[it.id + '_r'] = b.getAttribute('data-rate'); finish(it.id); });
  on('[data-bhint]', function () { S.hint[it.id] = (S.hint[it.id] | 0) + 1; A.save(); redraw(); });
  on('[data-ask]', function (b) {
    var i = +b.getAttribute('data-ask');
    if (it.a === undefined) { S.v[it.id] = i; finish(it.id); return; }
    if (i === it.a || it.most) { S.v[it.id] = i; flash[it.id] = 'yes'; } else { flash[it.id] = 'no'; if (it.hints && !S.hint[it.id]) S.hint[it.id] = 1; }
    A.save(); redraw(); var g = stage.querySelector('[data-ok4]'); if (g) g.focus({ preventScroll: true });
  });
  on('[data-pick]', function (b) { var i = +b.getAttribute('data-pick'); if (i === it.a) { S.v[it.id] = i; flash[it.id] = 'yes'; } else flash[it.id] = 'no'; A.save(); redraw(); });
  on('[data-num]', function () {
    var n = num(it.id), m = isNaN(n) ? 'Type a number, for example 2.' : it.check(n);
    if (m) { flash[it.id] = m; A.save(); redraw(); var t = el('b_' + it.id); if (t) t.focus(); } else finish(it.id);
  });
  on('[data-rowok]', function () {
    var m = '', some = idsOf(it).some(function (x) { return val(x).trim(); });
    if (!some && flash[it.id] !== 'Write something first, even a guess. Or tap again to go on.') m = 'Write something first, even a guess. Or tap again to go on.';
    else if (some && it.check) m = it.check(function (x) { return val(x).trim().toLowerCase(); });
    if (m) { flash[it.id] = m; A.save(); redraw(); } else finish(it.id);
  });
  on('[data-cmp]', function (b) { S.v[it.id] = b.getAttribute('data-cmp'); finish(it.id); });
  focusNow();
}
function focusNow() {
  if (!wantFocus) return; wantFocus = false;
  var q = el('nowLead') || document.querySelector('[data-nextnow]'); if (!q) return;
  q.focus({ preventScroll: true });
  // move only when the task is off the screen, and only as far as needed
  var nav = document.querySelector('.bios-nav'), top = (nav ? nav.getBoundingClientRect().bottom : 0) + 8, slot = innerWidth < 900 && document.querySelector('.has-mol'), box = q.closest('li') || q, r = (slot || box).getBoundingClientRect(), end = box.getBoundingClientRect().bottom, by = 0;
  if (r.top < top && (!slot || box.getBoundingClientRect().top < top)) by = r.top - top; else if (end > innerHeight - 8) by = Math.max(0, Math.min(end - innerHeight + 8, box.getBoundingClientRect().top - top));
  if (by) window.scrollTo(0, Math.max(0, window.scrollY + by));
}
// ---- last step: what to go back to ----
function review() {
  var miss = [], notyet = [], sur = [], asks = [], differ = [], shown = [], h = '';
  A.STEPS.forEach(function (st, i) { (st.seq || []).forEach(function (it) {
    var v = S.v[it.id];
    if (it.type === 'draw') it.list.forEach(function (k) { if (!S.ticks[k[0]]) miss.push([k, it]); });
    if (S.v[it.id + '_r'] === 'Not yet') notyet.push([it, i]);
    if ((it.type === 'find' || it.type === 'spot') && v === 'shown') shown.push([it, i]);
    if (it.type === 'cmp' && (v === 'Partly' || v === 'It surprised me')) sur.push(it);
    if (it.type === 'ask' && v !== undefined) { if (it.most && +v !== it.a) differ.push(it); else if (it.a === undefined && it.why !== false) asks.push(it); }
  }); });
  function again(l) { return '<div class="row">' + l.map(function (m) { return '<button type="button" data-go="' + m[1] + '" data-item="' + m[0].id + '">' + esc(m[0].lead) + '</button>'; }).join('') + '</div>'; }
  function lines(l) { return '<ul class="back">' + l.map(function (it) { return '<li>' + esc(it.q) + ' <mark>' + esc(it.opts[+S.v[it.id]]) + '</mark></li>'; }).join('') + '</ul>'; }
  if (shown.length) h += '<p class="q">You looked these up on the molecule. Try to find them yourself now:</p>' + again(shown);
  if (miss.length) h += '<p class="q">Not on your sketch yet. Find it, or ask the instructor:</p>' + miss.map(function (m) { return '<label class="tick"><input type="checkbox" data-bk="' + m[0][0] + '"><span>' + esc(m[0][1]) + ' (' + esc(m[1].lens) + ')</span></label>'; }).join('');
  if (notyet.length) h += '<p class="q">You said “not yet”. Try these again:</p>' + again(notyet);
  sur.forEach(function (it) { h += '<p><b>' + (S.v[it.id] === 'Partly' ? 'Partly matched your guess' : 'This surprised you') + ':</b> ' + esc(it.about || it.lead) + '</p>'; });
  if (differ.length) h += '<p class="q">Your result was different from most groups. Show your instructor:</p>' + lines(differ);
  if (asks.length) h += '<p class="q">Check these with your instructor. The manual does not print the answers:</p>' + lines(asks);
  return '<section class="card"><h2>Before you go on</h2>' + (h || '<p class="msg ok">Nothing left open on this page.</p>');
}
// the 30-second laugh in the title area (as in Lab 2 bench.js): outside #stage, so a redraw never stops it
function laugh() {
  var b = document.querySelector('.laugh button[data-audio]'); if (!b) return;
  var au = null, idle = b.textContent;
  var d = document.querySelector('.laugh details'), box = d.querySelector('.words');   // the words open where there is room: never past the right edge
  d.addEventListener('toggle', function () { box.style.left = '0'; if (d.open) box.style.left = Math.min(0, document.documentElement.clientWidth - 8 - box.getBoundingClientRect().right) + 'px'; });
  function show(on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '\u275A\u275A Pause' : idle; }
  b.onclick = function () {
    if (!au) {
      au = new Audio(b.getAttribute('data-audio')); au.onended = au.onpause = function () { show(false); }; au.onplay = function () { show(true); };
      au.onerror = function () { show(false); b.textContent = 'Sound did not load. Read it instead.'; };
    }
    if (au.paused) au.play().catch(function () { show(false); }); else au.pause();
  };
}
var api4 = { val: function (id) { return val(id); }, num: num, S: function () { return S; }, esc: esc, quote: quote };
function linked(cfg) { var m = /^#step-(\d+)$/.exec(location.hash); if (!m || m[1] < 1 || m[1] > cfg.steps.length) return -1; history.replaceState(null, '', location.pathname + location.search); return m[1] - 1; }
function init(cfg) {
  C = cfg;
  document.querySelector('.prog').insertAdjacentHTML('afterend', '<div id="hour" role="status" hidden><span id="hourMsg"></span> <a id="hourGo" class="btn" href="' + ROOT + 'during_lab/Lipase.html" hidden>Open Lipase</a><a id="hourWait" class="btn" href="#" hidden></a></div>');
  el('stepsMenu').insertAdjacentHTML('beforebegin', '<button type="button" id="undoClear" title="Bring the cleared work back" disabled>↶ Undo</button><button type="button" id="clearStep">Clear this step</button><button type="button" id="clearAll">Clear all steps</button>');
  document.querySelector('.prog').insertAdjacentHTML('afterend', '<div id="clearedBar" role="status"></div>');
  if (cfg.pills) { document.body.classList.add('haspills'); document.querySelector('.prog').insertAdjacentHTML('afterbegin', '<ol id="pills" class="pills" aria-label="Steps"></ol>'); }
  window.addEventListener('hashchange', function () { var n = linked(cfg); if (n > -1 && A && A.go) { S.at = ''; A.go(n); } });   // the page is already open
  cfg.steps.forEach(function (st) {
    if (st.seq) st.ready = function () { return stepDone(st); };
    var own = st.custom;
    st.custom = function (s) {
      S = s; A = A || { STEPS: cfg.steps };
      if (S.prac) return '';
      return (st.seq ? seqCard(st) : '') + (own ? own(s) : '') + (st.back ? review() + (st.end || '') + '<div class="row"><button type="button" id="startOver">Start this page over</button></div></section>' : '');
    };
  });
  var fix0 = cfg.fix;
  cfg.fix = function (s) { S = s; s.done = o(s.done); s.v = o(s.v); s.at = typeof s.at === 'string' ? s.at : ''; if (fix0) fix0(s);
    var n = linked(cfg); if (n > -1) { s.step = n; s.at = ''; } };   // CatTongue.html#step-8 opens step 8
  cfg.after = after;
  Mastery.init(cfg);
  laugh();
  setInterval(clock, 1000); document.addEventListener('visibilitychange', clock);
}
window.Bench4 = { init: init, TIMES: TIMES, ask4: ask4, ATOMS: PLAN.length };   // ask4, ATOMS: postlab/study.js
})();
