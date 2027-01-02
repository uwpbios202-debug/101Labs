/* NOETUNI: the next four years at Parkside, as a sky. Courses come from the 2026–27 UW-Parkside catalog (read Dec 31, 2026).
   Saved to the account: the path, the week, what you like and are good at, and passed courses (noetuni.map.v1).
   Fears never leave this device (noetuni.fears.v1). Not official advising. */
(function () {
  'use strict';
  var COURSE = {"MATH 111":["College Algebra I",5,"Fall, Spring","MATH 100 with a grade of C- or better; or appropriate placement"],"CHEM 101":["General Chemistry I",5,"Fall, Spring","MATH 111 or concurrent enrollment; or CHEM 100 with a C or better"],"ENGL 101":["Composition and Reading",3,"Fall, Spring","Placement score or grade of C- or better in ENGL 100"],"BIOS 102":["Organismal Biology",4,"Fall, Spring","MATH 111 or concurrent enrollment; placement into ENGL 100 or higher"],"CHEM 102":["General Chemistry II",4,"Fall, Spring, Summer","CHEM 101, CHEM 103, CHEM 104 or concurrent enrollment"],"CHEM 104":["General Chemistry Lab II",1,"Fall, Spring, Summer","CHEM 103; CHEM 102 or concurrent enrollment"],"PSYC 101":["Introduction to Psychological Science",3,"Fall, Spring","ENGL 100 or concurrent registration"],"MATH 114":["College Algebra II/Trigonometry",5,"Fall, Spring","MATH 111 with C or better; or equivalent, or appropriate placement; not open to those wi…"],"BIOS 101":["Bioscience",4,"Fall, Spring","MATH 111 or concurrent enrollment; placement into ENGL 100 or higher"],"CHEM 321":["Organic Chemistry I",4,"Fall, Spring","CHEM 102, CHEM 104; or CHEM 114"],"SOCA 101":["Introduction to Sociology",3,"Fall, Spring, Summer",""],"CHEM 322":["Organic Chemistry II",4,"Fall, Spring","CHEM 321"],"BIOS 210":["Biostatistics",4,"Fall, Spring","BIOS 101, BIOS 102 and MATH 112, MATH 113 or equivalent"],"BIOS 260":["General Genetics",4,"Fall, Spring","BIOS 101, BIOS 102; BIOS 210 or concurrent registration and CHEM 102, CHEM 104"],"CHEM 323":["Organic Chemistry Lab",2,"Fall, Spring, Summer","CHEM 322 or concurrent registration or consent of instructor"],"BIOS 307":["Biochemical Metabolism",3,"Fall","BIOS 101, BIOS 102 and CHEM 322 or consent of instructor"],"PHYS 105":["College Physics I",5,"Fall","MATH 114 or equivalent"],"BIOS 300":["Human Functional Anatomy",4,"Fall, Spring","BIOS 101 and BIOS 102 or consent of instructor"],"PHYS 106":["College Physics II",5,"Spring","PHYS 105"],"BIOS 303":["Microbiology",4,"Spring","BIOS 260 or consent of instructor"],"BIOS 341":["Human Physiology",4,"Fall","BIOS 210, CHEM 321, or consent of instructor; BIOS 300 recommended"],"PSYC 210":["Introduction to Human Development",3,"Fall, Spring","PSYC 101"],"BIOS 435":["Experimental Methods/Biochemistry Laboratory",2,"Fall, Spring","CHEM 322 and consent of instructor"],"PSYC 360":["Psychopathology",3,"Spring","One of: PSYC 205, PSYC 210, PSYC 220 or PSYC 260"],"CHEM 115":["Chemical Science",4,"Fall","UW-Milwaukee math proficiency or UW-Parkside MATH 104 or MATH 111"],"CHEM 215":["Organic and Biochemistry",4,"Spring","CHEM 102 and CHEM 104 or CHEM 114 or CHEM 115"],"BIOS 105":["Human Physiology and Anatomy I",5,"Fall, Spring",""],"BIOS 106":["Human Physiology and Anatomy II",5,"Fall, Spring","BIOS 105"],"BIOS 202":["General Microbiology",4,"Fall","BIOS 101; BIOS 105 or BIOS 106; CHEM 102 and CHEM 104, or CHEM 115; or consent of instru…"],"NURS 101":["Cultural Diversity in Health Care",3,"Fall, Spring",""],"BIOS 190":["Fundamentals of Human Nutrition",2,"Spring","BIOS 106 and CHEM 215 or concurrent enrollment"],"ENGL 168":["Introduction to Professional Writing",3,"Fall, Spring","ENGL 100 with a C- or better"],"NURS 351":["Professional Role I: Foundations of Professional Practice",2,"Fall","Admission to nursing major"],"NURS 352":["Health and Illness Concepts 1: Introduction",3,"Fall","Admission to nursing major"],"NURS 353":["Clinical Practicum 1: Foundations",3,"Fall","Admission to nursing major"],"NURS 354":["Clinical Nursing Skills 1",1,"Fall, Spring","Advanced to the professional nursing major; NURS 353 or concurrent enrollment"],"NURS 398":["Health Assessment and Promotion in Nursing Practice",3,"Fall","Admission to nursing major"],"NURS 399":["Concepts of Pathophysiology and Pharmacotherapeutics",4,"Fall","Admission to nursing major"],"NURS 400":["Concepts of Pathophysiology and Pharmacotherapeutics II",4,"Spring","NURS 399"],"NURS 419":["Concepts of Evidence-Based Nursing Practice",3,"Spring","NURS 352"],"NURS 420":["Professional Role 2: Provider of Care",2,"Spring","NURS 351"],"NURS 421":["Health and Illness Concepts 2: Acute and Chronic Conditions",3,"Spring","NURS 352"],"NURS 422":["Clinical Practicum 2: Acute and Chronic Conditions",3,"Spring","Enroll in any section; clinical site; TBD"],"NURS 423":["Clinical Nursing Skills 2",1,"Fall, Spring","Advanced to the professional nursing major; NURS 422 or concurrent"],"NURS 431":["Health and Illness Concepts IV: Lifespan",3,"Fall","Admission to nursing major"],"NURS 432":["Health and Illness III: Population Health",3,"Fall","Admission to nursing major"],"NURS 433":["Clinical Practicum 3: Population Health",3,"Fall","Admission to nursing major"],"NURS 434":["Nursing Informatics and Technology",3,"Fall","Admission to nursing major"],"NURS 435":["Concepts of Pathophysiology and Pharmacotherapeutics III",3,"Fall, Spring","Advanced to the professional nursing major; NURS 399, NURS 400; or consent of instructor"],"NURS 476":["Professional Role IV: Leading in Complex Systems",3,"Spring","NURS 432"],"NURS 477":["Health and Illness Concepts V: Complex",3,"Spring","NURS 431, 432"],"NURS 478":["Clinical Practicum IV: Complex Care",6,"Spring","NURS 353, 422 and 433"],"NURS 480":["Transition Into Professional Nursing Practice",3,"Spring","NURS 432"]};
  var SCI = [["Y1 Fall","MATH 111,CHEM 101,ENGL 101"],["Y1 Spring","BIOS 102,CHEM 102,CHEM 104,PSYC 101"],["Y2 Fall","MATH 114,BIOS 101,CHEM 321,SOCA 101"],["Y2 Spring","CHEM 322,BIOS 210,BIOS 260"],["Y2 Summer","CHEM 323"],["Y3 Fall","BIOS 307,PHYS 105,BIOS 300"],["Y3 Spring","PHYS 106,BIOS 303,+"],["Y4 Fall","BIOS 341,PSYC 210,+"],["Y4 Spring","BIOS 435,PSYC 360,+"]], NUR = [["Y1 Fall","MATH 111,ENGL 101,PSYC 101,CHEM 115"],["Y1 Spring","CHEM 215,BIOS 105,PSYC 210,SOCA 101"],["Y2 Fall","BIOS 106,BIOS 202,NURS 101,+"],["Y2 Spring","BIOS 190,ENGL 168,+"],["Y3 Fall","NURS 351,NURS 352,NURS 353,NURS 354,NURS 398,NURS 399"],["Y3 Spring","NURS 400,NURS 419,NURS 420,NURS 421,NURS 422,NURS 423"],["Y4 Fall","NURS 431,NURS 432,NURS 433,NURS 434,NURS 435"],["Y4 Spring","NURS 476,NURS 477,NURS 478,NURS 480"]];
  var TRACKS = {
    med: { name: 'Doctor (pre-med)', plan: SCI, end: 'Medical school', extra: ['Join one club. Meet the pre-health advisor.', 'Volunteer in one place and stay. Shadow a doctor.', 'Research or lead. Take the MCAT in spring. Apply in early summer.', 'Interview. Keep volunteering. Rest before medical school.'], note: 'MCAT in spring of year 3.' },
    pa: { name: 'Physician assistant', plan: SCI, end: 'PA school', extra: ['Get a CNA, EMT or phlebotomy card so your hours are paid.', 'Work patient-care hours. Shadow a PA.', 'Count your hours: most programs want at least 500. Apply when ready.', 'Interview. Keep working patient care.'], note: 'Most PA programs want at least 500 healthcare hours.' },
    dent: { name: 'Dentist', plan: SCI, end: 'Dental school', extra: ['Meet the pre-health advisor. Join one club.', 'Shadow a local dentist. Practice fine hand work.', 'Take the DAT. Apply in early summer.', 'Interview. Keep shadowing.'], note: 'Anatomy, physiology and microbiology help for dental school.' },
    nurs: { name: 'Nurse (RN)', plan: NUR, end: 'Registered nurse', extra: ['Keep prerequisite and science GPA at 2.75 or higher. It is competitive.', 'Apply to the nursing major by January 2. Take medical terminology.', 'Clinicals begin. Get your CPR card first.', 'Finish clinicals. Prepare for the licensing exam.'], note: 'Shared with UW-Milwaukee: your degree is from UWM. Admission is not automatic.' },
    pharm: { name: 'Pharmacist', plan: SCI, end: 'Pharmacy school', extra: ['Meet the pre-health advisor about pharmacy.', 'List five pharmacy schools and their required courses.', 'Volunteer or work in a pharmacy. Apply when your courses match.', 'Interview. Keep your science grades up.'], note: 'Parkside publishes no pharmacy course list. This is the science core: check each school.' }
  };
  var MOVE = { 'Big vocabulary': 'Learn five word parts a day. Say each word aloud once.', 'Memorizing pathways': 'Draw it blank from memory, then check. Every other day.', 'Mole math': 'Do one conversion with units written out, every day.', 'Organic chemistry': 'Push the arrows by hand. Go to office hours in week one.', 'Physics word problems': 'Draw it, list what you know, then pick the equation.', 'Timed tests': 'Practice with a timer from week two. Ask Accessibility Services if you need more time.', 'Money': 'Call Financial Aid this week: 262-595-2574.', 'No time': 'Book study blocks like classes. Start with 25 minutes.', 'Not belonging': 'Go to one study group at PARC (Wyllie D110, 262-595-2044).' };
  var KEY = 'noetuni.map.v1', FEARS = 'noetuni.fears.v1', NS = 'http://www.w3.org/2000/svg';
  var stage = document.getElementById('stage'), ask = document.getElementById('ask'), hint = document.getElementById('hint');
  var S, view = 1, open = false;
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage is off */ } }
  function load() { S = read(KEY, {}); S.week = S.week || { job: 0, travel: 5, family: 0, sleep: 8, team: 0, play: 20 }; S.done = S.done || {}; }
  function save() { write(KEY, S); }
  function el(tag, text, at) { var e = document.createElement(tag); if (text) e.textContent = text; return Object.assign(e, at || {}); }
  function btn(text, go, cls) { return el('button', text, { type: 'button', onclick: go, className: cls || '' }); }
  function screen(title, sub) {
    stage.replaceChildren(); ask.innerHTML = title; hint.textContent = sub;
    stage.classList.remove('dive'); void stage.offsetWidth; stage.classList.add('dive');
    document.querySelector('footer').hidden = true; document.getElementById('dots').style.visibility = 'hidden';
    document.body.classList.remove('g1', 'g2', 'g3');
    var wrap = el('div', '', { className: 'map' }); stage.append(wrap); return wrap;
  }

  function path() {
    var box = screen('Where are you <em>headed</em>?', 'Pick one. You can change it any time.');
    box.classList.add('paths');
    Object.keys(TRACKS).forEach(function (k) { var b = btn(TRACKS[k].name, function () { S.track = k; save(); week(); }, 'path'); b.setAttribute('aria-pressed', String(S.track === k)); box.append(b); });
  }
  function week() {
    var box = screen('Your real <em>week</em>', 'All optional. It changes what your map tells you.');
    var W = S.week, bar = el('div', '', { className: 'bar' }), say = el('p', '', { className: 'say' }), panel = el('div', '', { className: 'panel' });
    function total() {
      var play = W.team ? +W.play : 0, parts = [['Class and lab', 15, '#5aa9ff'], ['Study', 30, '#2ceaa3'], ['Job', +W.job, '#f2a93b'], ['Team', play, '#c58bff'], ['Travel', +W.travel, '#7fd4ff'], ['Family', +W.family, '#ff7a68'], ['Sleep', W.sleep * 7, '#46607a']];
      var used = parts.reduce(function (a, p) { return a + p[1]; }, 0), free = 168 - used;
      bar.replaceChildren.apply(bar, parts.filter(function (p) { return p[1]; }).map(function (p) { var s = el('i', '', { title: p[0] + ': ' + p[1] + ' h' }); s.style.cssText = 'flex:' + p[1] + ';background:' + p[2]; s.append(el('b', p[0])); return s; }).concat([Object.assign(el('i'), { style: 'flex:' + Math.max(free, 0) })]));
      say.textContent = (free < 0 ? 'That is ' + -free + ' hours more than a week holds. Take one thing off: fewer work hours or a lighter term.' : free < 25 ? free + ' hours left for eating, errands and rest. That is tight: plan a lighter term.' : free + ' hours left for eating, errands, friends and rest.') + (W.team ? ' On a team: ask your athletics advisor about the credit minimum, and check game days against lab times.' : '');
    }
    [['job', 'Job, hours a week', 60], ['travel', 'Travel, hours a week', 30], ['family', 'Family care, hours a week', 60], ['sleep', 'Sleep, hours a night', 10]].forEach(function (f) {
      var l = el('label', f[1]), out = el('b', String(W[f[0]])), r = el('input', '', { type: 'range', min: 0, max: f[2], value: W[f[0]] });
      r.oninput = function () { W[f[0]] = +r.value; out.textContent = r.value; save(); total(); };
      l.append(out, r); panel.append(l);
    });
    var t = el('label', 'I am on a sports team'), c = el('input', '', { type: 'checkbox', checked: !!W.team }), pl = el('label', 'Practice, games and team travel, hours'), po = el('b', String(W.play)), pr = el('input', '', { type: 'range', min: 5, max: 40, value: W.play });
    pl.hidden = !W.team; c.onchange = function () { W.team = c.checked ? 1 : 0; pl.hidden = !W.team; save(); total(); };
    pr.oninput = function () { W.play = +pr.value; po.textContent = pr.value; save(); total(); };
    t.prepend(c); pl.append(po, pr); panel.append(t, pl);
    var row = el('div', '', { className: 'row' }); row.append(btn('← Path', path), btn('Open my sky →', function () { view = 1; sky(); }, 'go'));
    box.append(panel, bar, say, row); total();
  }
  function flank(n, w, h) {
    var out = [], rows = Math.ceil(n / 2), dx = Math.min(w / 2 - 60, 180);
    for (var i = 0; i < n; i++) { var row = Math.floor(i / 2), bow = rows > 2 && (row === 0 || row === rows - 1) ? -12 : 0; out.push([w / 2 + (i % 2 ? 1 : -1) * (dx + bow), h * (row + .5) / rows]); }
    return out;
  }
  var STAGE = [['Notice', 'I know how I learn, and what I reach for when it gets hard.'], ['Question', 'I ask better questions, and I know who helps me answer them.'], ['Test', 'I test what I think I know, and I change my mind when the evidence does.'], ['Create', 'I make something of my own, and I help someone coming behind me.']];
  /* the suggested plan, then the student's own moves: eight terms, Year 1 Fall to Year 4 Spring */
  function termOf(label) { var m = label.split(' '); return (+m[0].slice(1) - 1) * 2 + (m[1] === 'Fall' ? 0 : 1); }
  function myPlan() {
    var tr = TRACKS[S.track] || TRACKS.med, out = [[], [], [], [], [], [], [], []], moved = (S.moved || {})[S.track] || {};
    tr.plan.forEach(function (t) { t[1].split(',').forEach(function (c) { out[c !== '+' && moved[c] !== undefined ? moved[c] : termOf(t[0])].push(c); }); });
    return out;
  }
  function move(code, to) { S.moved = S.moved || {}; S.moved[S.track] = S.moved[S.track] || {}; S.moved[S.track][code] = to; save(); view = Math.floor(to / 2) + 1; sky(); card(code); }
  function grow(cv, depth) { window.NOETUNI_GROW(cv, [S.like || [], S.good || [], read(FEARS, [])].map(function (l) { var o = {}; l.forEach(function (w) { o[w] = 1; }); return o; }), depth); }
  function noetuni() {
    var box = screen('You are <em>Noetuni</em>', 'Noetic and unique. This grew from your own choices.');
    box.classList.add('paths');
    var cv = el('canvas', '', { className: 'me' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your organism, grown from your picks');
    box.append(cv, el('p', 'Take it with you into your next four years.', { className: 'say' }), btn('Open my four years →', function () { if (S.track) sky(); else path(); }, 'go'), cal('📅 My calendar'));
    grow(cv, 2);
  }
  var AFTER = { med: 'Next: medical school, if you are admitted.', pa: 'Next: PA school, if you are admitted.', dent: 'Next: dental school, if you are admitted.', nurs: 'Next: your licensing exam, then your first job as a nurse.', pharm: 'Next: pharmacy school, if you are admitted.' };
  function graduate() {
    var tr = TRACKS[S.track] || TRACKS.med;
    var box = screen('Graduation <em>day</em>', 'Four years. The same you, grown.');
    box.classList.add('paths', 'grad');
    var cv = el('canvas', '', { className: 'me' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your organism, fully grown');
    var ul = el('ul', '', { className: 'became' });
    STAGE.forEach(function (s, i) { var li = el('li'); li.append(el('b', 'Year ' + (i + 1) + ' · ' + s[0]), el('span', s[1])); ul.append(li); });
    var row = el('div', '', { className: 'row' }); row.append(btn('← Back to my years', function () { view = 4; sky(); }), cal('📅 My calendar'));
    box.append(cv, el('p', 'You are Noetuni.', { className: 'say big' }), ul, el('p', AFTER[S.track] || AFTER.med, { className: 'say' }), row, el('small', 'A possible ending, yours to reach. Your degree also needs general education, electives and its full credits: confirm with your advisor.'));
    grow(cv, 4);
  }
  function ray(svg, a, b, colour) {
    var p = document.createElementNS(NS, 'path'), mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .14, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .14, d = 'M' + a + ' Q' + mx + ' ' + my + ' ' + b;
    ['glow', 'ray'].forEach(function (c) { var q = p.cloneNode(); q.setAttribute('d', d); q.setAttribute('class', c); q.style.stroke = colour; svg.append(q); });
  }
  function card(code) {
    var c = COURSE[code], old = document.getElementById('card'); if (old) old.remove();
    var at = myPlan().findIndex(function (l) { return l.indexOf(code) > -1; }), term = at % 2 ? 'Spring' : 'Fall', off = c[2] && c[2].indexOf(term) < 0;
    var d = el('div', '', { id: 'card' }); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', code);
    d.append(el('h3', code + ' · ' + c[0]), el('p', c[1] + ' credits · offered ' + (c[2] || 'by permission') + (c[3] ? ' · needs: ' + c[3] : '')));
    var passed = btn(S.done[code] ? '✓ Passed (tap to undo)' : 'I passed this', function () { if (S.done[code]) delete S.done[code]; else S.done[code] = 1; save(); sky(); }, 'go');
    var shift = el('p', 'In your plan: Year ' + (Math.floor(at / 2) + 1) + ' ' + term + '. ' + (off ? 'Not offered in ' + term + ': move it again.' : 'Check what it needs first before you move it.'));
    if (off) shift.className = 'warn';
    var earlier = btn('← A term earlier', function () { move(code, at - 1); }), later = btn('A term later →', function () { move(code, at + 1); });
    earlier.disabled = at <= 0; later.disabled = at >= 7;
    d.append(shift, earlier, later, el('br'), passed, btn('Close', function () { d.remove(); })); stage.append(d); passed.focus();
  }
  function star(code, x, y) {
    var c = code === '+' ? null : COURSE[code], b = btn('', c ? function () { card(code); } : null, 'star' + (S.done[code] ? ' done' : '') + (c ? '' : ' any'));
    b.append(el('b', c ? code : '+'), el('span', c ? c[0] : 'Gen ed and electives'));
    b.style.left = x + 'px'; b.style.top = y + 'px'; return b;
  }
  function cal(text) { return el('a', text, { href: '/101Labs/student/planner.html', className: 'cal' }); }
  function tabs(box) {
    var t = el('div', '', { className: 'tabs' });
    [1, 2, 3, 4, 'Whole sky', 'Fears'].forEach(function (v) { var b = btn(typeof v === 'number' ? 'Year ' + v : v, function () { view = v; sky(); }); b.setAttribute('aria-pressed', String(view === v)); t.append(b); });
    t.append(btn('🎓 Graduation', graduate), btn('⚙ Path and week', path), cal('📅 My calendar')); box.append(t);
  }
  function sky() {
    var tr = TRACKS[S.track] || TRACKS.med, plan = myPlan();
    var box = screen(view === 'Fears' ? 'Each fear, <em>one move</em>' : view === 'Whole sky' ? 'Your <em>four years</em>' : 'Year ' + view + ': <em>' + STAGE[view - 1][0] + '</em>', view === 'Fears' ? 'Kept on this device only. Never saved to your account.' : view === 'Whole sky' ? 'A possible plan. You can do it, and you can change it. ' + tr.note : STAGE[view - 1][1]);
    tabs(box);
    if (view === 'Fears') return fears(box);
    var field = el('div', '', { className: 'field' }); box.append(field);
    if (view === 'Whole sky') field.classList.add('all');
    var W = field.clientWidth, H = field.clientHeight;
    if (view === 'Whole sky') {
      var svg = document.createElementNS(NS, 'svg'), wide = W >= 700, pts = [];
      field.append(svg);
      for (var i = 0; i < 9; i++) pts.push(wide ? [W * (.06 + .88 * i / 8), H * (.5 + .3 * Math.sin(i * 1.25))] : [W * (.5 + .3 * Math.sin(i * 1.25)), H * (.05 + .9 * i / 8)]);
      for (i = 0; i < 8; i++) ray(svg, pts[i], pts[i + 1], '#2ceaa3');
      plan.forEach(function (list, k) {
        var codes = list.filter(function (c) { return c !== '+'; }), got = codes.filter(function (c) { return S.done[c]; }).length;
        var b = btn('', function () { view = Math.floor(k / 2) + 1; sky(); }, 'sun' + (got === codes.length && got ? ' done' : ''));
        b.append(el('b', (k % 2 ? 'Spring ' : 'Fall ') + (Math.floor(k / 2) + 1)), el('span', codes.join(' · ') || 'Open')); b.style.left = pts[k][0] + 'px'; b.style.top = pts[k][1] + 'px'; field.append(b);
      });
      var end = btn('🎓 ' + tr.end, graduate, 'sun goal'); end.style.left = pts[8][0] + 'px'; end.style.top = pts[8][1] + 'px'; field.append(end);
      return;
    }
    var y = view - 1, terms = [['Fall', plan[y * 2]], ['Spring', plan[y * 2 + 1]]];
    var orbits = terms.map(function (t) { var o = el('div', '', { className: 'orbit' }); o.style.minHeight = Math.max(250, Math.ceil(t[1].length / 2) * 66 + 20) + 'px'; field.append(o); return o; });
    terms.forEach(function (t, j) {
      var n = t[1].length, orbit = orbits[j], svg = document.createElementNS(NS, 'svg');
      var w = orbit.clientWidth, h = orbit.clientHeight, cx = w / 2, cy = h / 2;
      orbit.append(svg);
      var spots = flank(n, w, h);
      spots.forEach(function (p, i) { ray(svg, [cx, cy], p, S.done[t[1][i]] ? '#ffd479' : t[0] === 'Fall' ? '#f2a93b' : '#2ceaa3'); });
      var cr = t[1].reduce(function (a, c) { return a + (COURSE[c] ? COURSE[c][1] : 0); }, 0);
      var sun = el('div', '', { className: 'core ' + t[0] }); sun.append(el('b', t[0]), el('span', cr + ' cr' + (t[1].indexOf('+') > -1 ? ' +' : ''))); sun.style.left = cx + 'px'; sun.style.top = cy + 'px'; orbit.append(sun);
      spots.forEach(function (p, i) { orbit.append(star(t[1][i], p[0], p[1])); });
    });
    var life = el('div', '', { className: 'life' }), me = el('canvas', '', { className: 'grow' }); me.setAttribute('role', 'img'); me.setAttribute('aria-label', 'Your organism in year ' + view);
    life.append(el('p', 'A possible plan, yours to change. Tap a course to move it.', { className: 'possible' }), me);
    life.append(el('p', tr.extra[y]));
    if (S.week.team && y === 0) life.append(el('p', 'Team: tell your professors your game days in week one.'));
    if (S.track === 'nurs' && y === 0) life.append(el('p', 'Nursing advisor: Tallent Hall L-180.'));
    else if (y === 0) life.append(el('p', 'Pre-health advising: Dr. Bryan Lewis, 262-595-2327.'));
    life.append(el('small', 'A preview, not official advising. Confirm every course with your advisor.'));
    if ((S.moved || {})[S.track] && Object.keys(S.moved[S.track]).length) life.append(btn('Back to the suggested plan', function () { delete S.moved[S.track]; save(); sky(); }));
    life.append(btn(view < 4 ? 'On to year ' + (view + 1) + ' →' : 'Walk to graduation →', function () { if (view < 4) { view++; sky(); } else graduate(); }, 'go'));
    box.append(life); grow(me, view);
  }
  function fears(box) {
    var list = read(FEARS, []), wrap = el('div', '', { className: 'moves' });
    if (!list.length) wrap.append(el('p', 'No fears picked. That is fine.'));
    list.forEach(function (f) { var d = el('div'); d.append(el('b', f), el('span', MOVE[f] || 'Tell one person this week.')); wrap.append(d); });
    if (list.length) wrap.append(btn('Forget my fears on this device', function () { try { localStorage.removeItem(FEARS); } catch (e) { /* storage is off */ } sky(); }));
    box.append(wrap);
  }
  window.NOETUNI = {
    isOpen: function () { return open; },
    start: function (picks) {
      open = true; load();
      if (picks) { S.like = Object.keys(picks[0]); S.good = Object.keys(picks[1]); write(FEARS, Object.keys(picks[2])); save(); }
      if (picks) noetuni(); else if (S.track) sky(); else path();
    }
  };
  addEventListener('resize', function () { if (open && stage.querySelector('.field')) sky(); });
})();
